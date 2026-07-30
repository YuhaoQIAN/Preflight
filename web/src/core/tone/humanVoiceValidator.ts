/**
 * Human Voice Validator
 *
 * Integrates the Human Voice Layer into the Preflight validation pipeline.
 * Runs after generation and brand/inclusion policies, before final validation.
 *
 * Pipeline position:
 * Generate → Brand/Inclusion policies → Human Voice Pass → Fact regression → Preflight Validator
 */

import type { Validator, ValidationIssue, ValidationContext } from "@/src/core/validation/types";
import type { GeneratedArtifact } from "@/src/core/project/types";
import {
  type HumanVoiceStrength,
  type HumanVoiceResult,
  type HumanVoiceChange,
} from "./humanVoicePolicy";
import { humanizeBilingual } from "./bilingualConsistency";
import { PROTECTED_BOILERPLATE } from "./protectedContent";

// ─── Boilerplate Check ───────────────────────────────────────────

/**
 * Only skip official boilerplate text.
 * Unlike the old isProtectedContent(), this does NOT skip text just because
 * it contains a date, number, or link — those are handled by span-level
 * protection inside the humanizers.
 */
function isBoilerplate(text: string): boolean {
  for (const boilerplate of PROTECTED_BOILERPLATE) {
    if (text.includes(boilerplate)) return true;
  }
  return false;
}

// ─── Artifact Text Extraction ──────────────────────────────────────

interface TextLocation {
  path: string;
  text: string;
}

/**
 * Extract all humanizable text from an artifact with location paths.
 * Only extracts content text — never structure, metadata, or protected fields.
 */
function extractTextLocations(artifact: GeneratedArtifact): TextLocation[] {
  const locations: TextLocation[] = [];

  // Top-level title (slides and document artifacts)
  if ("title" in artifact && typeof artifact.title === "string") {
    locations.push({ path: "title", text: artifact.title });
  }

  if (artifact.kind === "message") {
    if (artifact.subject) locations.push({ path: "message:subject", text: artifact.subject });
    if (artifact.preheader) locations.push({ path: "message:preheader", text: artifact.preheader });
    for (let i = 0; i < artifact.sections.length; i++) {
      const section = artifact.sections[i];
      if (section.content) locations.push({ path: `message:section[${i}]:content`, text: section.content });
    }
    if (artifact.participationSupport) {
      locations.push({ path: "message:participationSupport", text: artifact.participationSupport });
    }
  }

  if (artifact.kind === "document") {
    if (artifact.executiveSummary) {
      locations.push({ path: "document:executiveSummary", text: artifact.executiveSummary });
    }
    extractDocumentSections(artifact.sections, "document", locations);
    if (artifact.actions) {
      for (let i = 0; i < artifact.actions.length; i++) {
        locations.push({ path: `document:action[${i}]:description`, text: artifact.actions[i].description });
      }
    }
  }

  if (artifact.kind === "slides") {
    for (let si = 0; si < artifact.slides.length; si++) {
      const slide = artifact.slides[si];
      locations.push({ path: `slide[${si}]:title`, text: slide.title });
      locations.push({ path: `slide[${si}]:keyMessage`, text: slide.keyMessage });
      for (let bi = 0; bi < slide.blocks.length; bi++) {
        const block = slide.blocks[bi];
        if (block.content) locations.push({ path: `slide[${si}]:block[${bi}]:content`, text: block.content });
        if (block.bulletItems) {
          for (let j = 0; j < block.bulletItems.length; j++) {
            locations.push({ path: `slide[${si}]:block[${bi}]:bulletItems[${j}]`, text: block.bulletItems[j] });
          }
        }
      }
      if (slide.speakerNotes) {
        locations.push({ path: `slide[${si}]:speakerNotes`, text: slide.speakerNotes });
      }
    }
  }

  return locations;
}

function extractDocumentSections(
  sections: Array<{ heading: string; content: string; subsections: Array<unknown>; hasUnresolvedFields: boolean }>,
  prefix: string,
  locations: TextLocation[],
): void {
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    locations.push({ path: `${prefix}:section[${i}]:heading`, text: section.heading });
    if (section.content) locations.push({ path: `${prefix}:section[${i}]:content`, text: section.content });
    if (section.subsections && section.subsections.length > 0) {
      extractDocumentSections(
        section.subsections as typeof sections,
        `${prefix}:section[${i}]`,
        locations,
      );
    }
  }
}

// ─── Apply Human Voice Pass ────────────────────────────────────────

/**
 * Apply the Human Voice pass to an artifact.
 * Returns the (potentially modified) artifact and a result summary.
 *
 * This is a non-mutating function — returns a new artifact if changes are made.
 */
export function applyHumanVoicePass(
  artifact: GeneratedArtifact,
  strength: HumanVoiceStrength = "light",
  language: "English" | "Chinese" | "Bilingual" = "English",
): { artifact: GeneratedArtifact; result: HumanVoiceResult } {
  if (strength === "preserve") {
    return {
      artifact,
      result: { changed: false, changes: [], patternsDetected: 0, patternsFixed: 0, strength },
    };
  }

  const locations = extractTextLocations(artifact);
  const allChanges: HumanVoiceChange[] = [];
  let totalPatterns = 0;

  // Apply humanization to each text location
  const modifications = new Map<string, string>();
  for (const loc of locations) {
    // Only skip official boilerplate — never skip text just because it contains a date/number/link.
    // Span-level protection inside the humanizers preserves dates/numbers/links within text.
    if (isBoilerplate(loc.text)) continue;

    const { result, changes } = humanizeBilingual(loc.text, strength, loc.path, language);
    totalPatterns += changes.length;

    if (result !== loc.text) {
      modifications.set(loc.path, result);
      allChanges.push(...changes);
    }
  }

  // If no changes, return original artifact
  if (modifications.size === 0) {
    return {
      artifact,
      result: {
        changed: false,
        changes: [],
        patternsDetected: totalPatterns,
        patternsFixed: 0,
        strength,
      },
    };
  }

  // Apply modifications to a copy of the artifact
  const modified = applyModifications(artifact, modifications);

  return {
    artifact: modified,
    result: {
      changed: true,
      changes: allChanges,
      patternsDetected: totalPatterns,
      patternsFixed: modifications.size,
      strength,
    },
  };
}

/**
 * Apply text modifications to an artifact (deep clone + patch).
 * This preserves immutability of the original artifact.
 */
function applyModifications(
  artifact: GeneratedArtifact,
  modifications: Map<string, string>,
): GeneratedArtifact {
  // Deep clone
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clone = JSON.parse(JSON.stringify(artifact)) as any;

  for (const [path, newText] of modifications) {
    applyTextChange(clone, path, newText);
  }

  return clone as GeneratedArtifact;
}

/**
 * Map from extractTextLocations path format to actual object property access.
 *
 * Path formats:
 *   message:preheader            → artifact.preheader
 *   message:section[2]:content   → artifact.sections[2].content
 *   message:action[0]:description → artifact.actions[0].description
 *   document:executiveSummary    → artifact.executiveSummary
 *   document:section[0]:heading  → artifact.sections[0].heading
 *   slide[2]:title               → artifact.slides[2].title
 *   slide[2]:block[1]:bulletItems[0] → artifact.slides[2].blocks[1].bulletItems[0]
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyTextChange(artifact: any, path: string, value: string): void {
  const segments = path.split(":");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let target: any = artifact;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const isLast = i === segments.length - 1;
    const bracketMatch = seg.match(/^(\w+)\[(\d+)\]$/);

    if (bracketMatch) {
      const [, key, indexStr] = bracketMatch;
      const index = parseInt(indexStr, 10);

      // Resolve the actual array property name
      const arrayProp = resolveArrayProp(key);
      if (!target[arrayProp] || !Array.isArray(target[arrayProp])) return;

      if (isLast) {
        target[arrayProp][index] = value;
      } else {
        target = target[arrayProp][index];
        if (!target) return;
      }
    } else {
      // Direct property name — but skip kind identifiers
      if (seg === "message" || seg === "document") {
        // These are kind identifiers, not actual properties — skip
        continue;
      }
      if (isLast) {
        target[seg] = value;
      } else {
        target = target[seg];
        if (!target) return;
      }
    }
  }
}

/**
 * Resolve shorthand path keys to actual array property names.
 * e.g., "slide" → "slides", "section" → "sections", "block" → "blocks"
 */
function resolveArrayProp(key: string): string {
  const map: Record<string, string> = {
    slide: "slides",
    section: "sections",
    subsection: "subsections",
    block: "blocks",
    bulletItems: "bulletItems",
    action: "actions",
    keyNumbers: "keyNumbers",
  };
  return map[key] ?? key;
}

// ─── Validator Integration ─────────────────────────────────────────

/**
 * Human Voice Validator — reports remaining AI patterns as advisories.
 * Does NOT block export; only provides visibility.
 */
export const humanVoiceValidator: Validator = {
  id: "human-voice-patterns",
  domain: "tone",
  scope: ["message", "document", "slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const locations = extractTextLocations(context.artifact);

    for (const loc of locations) {
      if (isBoilerplate(loc.text)) continue;

      // Check for common AI patterns
      const { changes } = humanizeBilingual(loc.text, "light", loc.path, "Bilingual");
      if (changes.length > 0) {
        issues.push({
          id: `hv-${loc.path}-${changes.length}`,
          domain: "tone",
          severity: "advisory",
          artifactLocation: loc.path,
          message: `${changes.length} AI-generated phrase(s) detected. Consider revising for a more natural tone.`,
          autoFixAvailable: false,
          policyRuleId: "tone-human-voice",
        });
      }
    }

    return issues;
  },
};
