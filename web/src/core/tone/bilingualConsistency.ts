/**
 * Bilingual Consistency
 *
 * Ensures consistent tone and terminology across English and Chinese
 * sections of bilingual artifacts. Detects language spans, checks
 * alignment, and applies appropriate humanizer per language.
 */

import { humanizeEnglish } from "./englishHumanizer";
import { humanizeChinese } from "./chineseHumanizer";
import { PROTECTED_BOILERPLATE } from "./protectedContent";
import type { HumanVoiceStrength, HumanVoiceChange } from "./humanVoicePolicy";

/**
 * Check if text is official boilerplate that must never be rewritten.
 * Unlike the old isProtectedContent(), this does NOT skip text just
 * because it contains a date, number, or link.
 */
function isBoilerplate(text: string): boolean {
  for (const boilerplate of PROTECTED_BOILERPLATE) {
    if (text.includes(boilerplate)) return true;
  }
  return false;
}

// ─── Language Detection ────────────────────────────────────────────
const CJK_DENSITY_THRESHOLD = 0.15; // 15% CJK chars = Chinese text

/** CJK Unicode ranges */

export type DetectedLanguage = "English" | "Chinese" | "Mixed";
export function detectLanguage(text: string): DetectedLanguage {
  if (!text || text.trim().length === 0) return "English";

  const cjkChars = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g) || []).length;
  const totalChars = text.replace(/\s/g, "").length;
  if (totalChars === 0) return "English";

  const density = cjkChars / totalChars;
  if (density > 0.5) return "Chinese";
  if (density > CJK_DENSITY_THRESHOLD) return "Mixed";
  return "English";
}

// ─── Bilingual Text Segmentation ────────────────────────────────────

export interface TextSegment {
  text: string;
  language: "English" | "Chinese";
  start: number;
  end: number;
}

/**
 * Split mixed-language text into segments by language.
 * Each segment is either predominantly English or Chinese.
 */
export function segmentByText(text: string): TextSegment[] {
  const sentences = text.split(/(?<=[.!?。！？\n])\s*/);
  const segments: TextSegment[] = [];
  let position = 0;

  for (const sentence of sentences) {
    if (sentence.trim().length === 0) {
      position += sentence.length;
      continue;
    }

    const lang = detectLanguage(sentence) === "Chinese" ? "Chinese" : "English";
    segments.push({
      text: sentence,
      language: lang,
      start: position,
      end: position + sentence.length,
    });
    position += sentence.length;
  }

  return segments;
}

// ─── Bilingual Humanization ──────────────────────────────────────────

/**
 * Apply humanization to bilingual or monolingual text.
 * Automatically detects language per segment and applies the correct humanizer.
 *
 * @param requestedLanguage - User's selected language. When "Bilingual",
 *   auto-detection runs per segment. When "English" or "Chinese",
 *   only that language's humanizer is used (fast path).
 */
export function humanizeBilingual(
  text: string,
  strength: HumanVoiceStrength,
  location: string,
  requestedLanguage: "English" | "Chinese" | "Bilingual" = "Bilingual",
): { result: string; changes: HumanVoiceChange[] } {
  if (strength === "preserve") {
    return { result: text, changes: [] };
  }

  // Only skip official boilerplate — never skip text just because it
  // contains a date/number/link. Span-level protection inside each
  // humanizer preserves dates/numbers/links within text.
  if (isBoilerplate(text)) {
    return { result: text, changes: [] };
  }

  // Language-specific fast paths: when user selected a single language,
  // use only that humanizer — no auto-detection needed.
  if (requestedLanguage === "English") {
    return humanizeEnglish(text, strength, location);
  }
  if (requestedLanguage === "Chinese") {
    return humanizeChinese(text, strength, location);
  }

  // Bilingual: auto-detect per segment
  const lang = detectLanguage(text);

  // Monolingual fast path
  if (lang === "English") {
    return humanizeEnglish(text, strength, location);
  }
  if (lang === "Chinese") {
    return humanizeChinese(text, strength, location);
  }

  // Mixed: segment and humanize each part
  const segments = segmentByText(text);
  const allChanges: HumanVoiceChange[] = [];
  let result = "";

  for (const segment of segments) {
    const segLocation = `${location}[${segment.language}]`;
    const humanized = segment.language === "Chinese"
      ? humanizeChinese(segment.text, strength, segLocation)
      : humanizeEnglish(segment.text, strength, segLocation);

    result += humanized.result;
    allChanges.push(...humanized.changes);
  }

  return { result, changes: allChanges };
}

// ─── Bilingual Consistency Check ──────────────────────────────────────

export interface ConsistencyIssue {
  type: "terminology" | "tone" | "completeness";
  message: string;
  location: string;
  severity: "warning" | "advisory";
}

/**
 * Check consistency between English and Chinese sections.
 * V1: basic structural check — both languages should have similar section counts.
 */
export function checkBilingualConsistency(
  englishSections: string[],
  chineseSections: string[],
  location: string,
): ConsistencyIssue[] {
  const issues: ConsistencyIssue[] = [];

  // Check section count alignment
  if (Math.abs(englishSections.length - chineseSections.length) > 2) {
    issues.push({
      type: "completeness",
      message: `English has ${englishSections.length} sections but Chinese has ${chineseSections.length}. Consider aligning bilingual content structure.`,
      location,
      severity: "advisory",
    });
  }

  // Check for significant length disparity (one version much shorter)
  const enTotal = englishSections.join("").length;
  const zhTotal = chineseSections.join("").length;
  if (enTotal > 0 && zhTotal > 0) {
    const ratio = Math.max(enTotal, zhTotal) / Math.min(enTotal, zhTotal);
    if (ratio > 3) {
      issues.push({
        type: "completeness",
        message: `One language version is ${ratio.toFixed(1)}x longer than the other. Verify both versions convey the same information.`,
        location,
        severity: "warning",
      });
    }
  }

  return issues;
}
