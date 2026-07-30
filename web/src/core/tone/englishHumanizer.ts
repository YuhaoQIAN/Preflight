/**
 * English Humanizer
 *
 * Applies humanization rules to English text.
 * Removes generic AI patterns while preserving protected content.
 *
 * Rules adapted from https://github.com/blader/humanizer (MIT).
 * Local implementation — no external calls.
 */

import {
  AI_PATTERNS_EN,
  STRENGTH_BEHAVIORS,
  type HumanVoiceStrength,
  type HumanVoiceChange,
} from "./humanVoicePolicy";
import {
  extractProtectedSpans,
  isPositionProtected,
} from "./protectedContent";

// ─── Replacements Map ──────────────────────────────────────────────

interface Replacement {
  pattern: RegExp;
  replacement: string | ((match: string) => string);
  category: "generic" | "promotional" | "structural" | "filler";
  minStrength: HumanVoiceStrength;
}

const EN_REPLACEMENTS: Replacement[] = [
  // Generic transitions → remove or simplify
  { pattern: /\bIt is important to note that\s*/gi, replacement: "", category: "generic", minStrength: "light" },
  { pattern: /\bIt's worth mentioning that\s*/gi, replacement: "", category: "generic", minStrength: "light" },
  { pattern: /\bIn today's (?:rapidly )?(?:evolving|changing|dynamic) (?:landscape|world|environment),?\s*/gi, replacement: "Currently, ", category: "generic", minStrength: "light" },
  { pattern: /\bIn the realm of\b/gi, replacement: "In", category: "generic", minStrength: "light" },
  { pattern: /\bLet's delve into\b/gi, replacement: "Let's examine", category: "generic", minStrength: "light" },
  { pattern: /\bDelve into\b/gi, replacement: "Examine", category: "generic", minStrength: "light" },
  { pattern: /\bLeverage(?:s|d)? the power of\b/gi, replacement: "Use", category: "generic", minStrength: "natural" },
  { pattern: /\bNavigate the (?:complexities|challenges|nuances) of\b/gi, replacement: "Manage", category: "generic", minStrength: "natural" },
  { pattern: /\bUnlock the (?:potential|power|secrets) of\b/gi, replacement: "Enable", category: "generic", minStrength: "natural" },
  { pattern: /\bSeamless(?:ly)?\b/gi, replacement: "smooth", category: "generic", minStrength: "natural" },
  { pattern: /\bHolistic (approach|view|understanding)\b/gi, replacement: "comprehensive $1", category: "generic", minStrength: "natural" },
  { pattern: /\bCutting-edge\b/gi, replacement: "modern", category: "generic", minStrength: "natural" },
  { pattern: /\bRobust (solution|framework|approach|strategy)\b/gi, replacement: "reliable $1", category: "generic", minStrength: "natural" },
  { pattern: /\bGame-changer\b/gi, replacement: "significant improvement", category: "generic", minStrength: "natural" },
  { pattern: /\bMove the needle\b/gi, replacement: "make progress", category: "generic", minStrength: "natural" },
  { pattern: /\bSynergy\b/gi, replacement: "collaboration", category: "generic", minStrength: "natural" },
  { pattern: /\bParadigm shift\b/gi, replacement: "major change", category: "generic", minStrength: "natural" },

  // Structural → simplify
  { pattern: /\bIn conclusion,?\s*/gi, replacement: "", category: "structural", minStrength: "light" },
  { pattern: /\bTo summarize,?\s*/gi, replacement: "", category: "structural", minStrength: "light" },

  // Promotional → tone down (natural+ only)
  { pattern: /\bRevolutionary\b/gi, replacement: "significant", category: "promotional", minStrength: "natural" },
  { pattern: /\bGroundbreaking\b/gi, replacement: "notable", category: "promotional", minStrength: "natural" },
  { pattern: /\bIndustry-leading\b/gi, replacement: "leading", category: "promotional", minStrength: "natural" },
  { pattern: /\bWorld-class\b/gi, replacement: "high-quality", category: "promotional", minStrength: "natural" },
  { pattern: /\bBest-in-class\b/gi, replacement: "strong", category: "promotional", minStrength: "natural" },
  { pattern: /\bUnprecedented\b/gi, replacement: "notable", category: "promotional", minStrength: "natural" },
  { pattern: /\bExceptional(?:ly)?\b/gi, replacement: "strong", category: "promotional", minStrength: "natural" },
  { pattern: /\bRemarkable\b/gi, replacement: "notable", category: "promotional", minStrength: "natural" },

  // Filler → remove (light+)
  { pattern: /\bIt should be noted that\s*/gi, replacement: "", category: "filler", minStrength: "light" },
  { pattern: /\bAs mentioned (?:earlier|above|previously),?\s*/gi, replacement: "", category: "filler", minStrength: "light" },
  { pattern: /\bAt the end of the day,?\s*/gi, replacement: "", category: "filler", minStrength: "light" },
  { pattern: /\bWhen all is said and done,?\s*/gi, replacement: "", category: "filler", minStrength: "light" },
];

// ─── Strength Order ────────────────────────────────────────────────

const STRENGTH_ORDER: HumanVoiceStrength[] = ["preserve", "light", "natural", "strong"];

function strengthIndex(s: HumanVoiceStrength): number {
  return STRENGTH_ORDER.indexOf(s);
}

// ─── Humanize English Text ──────────────────────────────────────────

/**
 * Apply English humanization to a text string.
 * Protected spans (dates, numbers, links, placeholders) are preserved.
 */
export function humanizeEnglish(
  text: string,
  strength: HumanVoiceStrength,
  location: string,
): { result: string; changes: HumanVoiceChange[] } {
  if (strength === "preserve") {
    return { result: text, changes: [] };
  }

  const behavior = STRENGTH_BEHAVIORS[strength];
  const protectedSpans = extractProtectedSpans(text);
  const changes: HumanVoiceChange[] = [];
  let result = text;
  const currentStrengthIdx = strengthIndex(strength);

  for (const replacement of EN_REPLACEMENTS) {
    // Check if this replacement applies at the current strength
    if (strengthIndex(replacement.minStrength) > currentStrengthIdx) continue;

    // Check behavior flags
    if (replacement.category === "generic" && !behavior.removeGenericTransitions) continue;
    if (replacement.category === "promotional" && !behavior.reducePromotional) continue;
    if (replacement.category === "structural" && !behavior.removeGenericTransitions) continue;
    if (replacement.category === "filler" && !behavior.rewriteFiller) continue;

    const regex = new RegExp(replacement.pattern.source, replacement.pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(result)) !== null) {
      // Check if the match overlaps with a protected span
      if (isPositionProtected(match.index, protectedSpans)) continue;

      const original = match[0];
      const newStr = typeof replacement.replacement === "function"
        ? replacement.replacement(original)
        : replacement.replacement;

      changes.push({
        location,
        original,
        revised: newStr,
        reason: `Removed AI pattern (${replacement.category})`,
        category: replacement.category,
      });

      // Replace first occurrence only to avoid infinite loops
      result = result.replace(regex, newStr);
      break; // Move to next replacement pattern
    }
  }

  // Cap changes at maxChangePercent
  const maxChanges = Math.ceil(result.split(" ").length * (behavior.maxChangePercent / 100));
  const cappedChanges = changes.slice(0, maxChanges);

  // Re-apply only capped changes
  if (cappedChanges.length < changes.length) {
    result = text;
    for (const change of cappedChanges) {
      result = result.replace(change.original, change.revised);
    }
  }

  return { result, changes: cappedChanges };
}

/**
 * Detect AI patterns in English text without applying changes.
 * Useful for reporting what would change at a given strength level.
 */
export function detectAIPatternsEnglish(
  text: string,
  strength: HumanVoiceStrength,
): Array<{ match: string; category: string }> {
  const detections: Array<{ match: string; category: string }> = [];
  void strength; // reserved for future strength-based filtering

  for (const entry of AI_PATTERNS_EN) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    const match = regex.exec(text);
    if (match) {
      detections.push({ match: match[0], category: entry.severity });
    }
  }

  return detections;
}
