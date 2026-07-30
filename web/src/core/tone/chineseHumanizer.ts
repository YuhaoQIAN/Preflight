/**
 * Chinese Humanizer
 *
 * Applies humanization rules to Chinese text.
 * Removes generic AI patterns while preserving protected content.
 *
 * Rules adapted from https://github.com/op7418/Humanizer-zh (MIT).
 * Local implementation — no external calls.
 */

import {
  AI_PATTERNS_ZH,
  STRENGTH_BEHAVIORS,
  type HumanVoiceStrength,
  type HumanVoiceChange,
} from "./humanVoicePolicy";
import {
  extractProtectedSpans,
  isPositionProtected,
} from "./protectedContent";

// ─── Replacements Map ──────────────────────────────────────────────

interface ZhReplacement {
  pattern: RegExp;
  replacement: string;
  category: "generic" | "promotional" | "structural" | "filler";
  minStrength: HumanVoiceStrength;
}

const ZH_REPLACEMENTS: ZhReplacement[] = [
  // Generic → remove or simplify
  { pattern: /值得一提的是，?/g, replacement: "", category: "generic", minStrength: "light" },
  { pattern: /需要注意的是，?/g, replacement: "", category: "generic", minStrength: "light" },
  { pattern: /在当今(?:快速)?(?:发展|变化|演变)的(?:时代|世界|环境|背景)下，?/g, replacement: "目前，", category: "generic", minStrength: "light" },
  { pattern: /深入(?:探讨|了解|研究|分析)/g, replacement: "分析", category: "generic", minStrength: "natural" },
  { pattern: /赋能/g, replacement: "支持", category: "generic", minStrength: "natural" },
  { pattern: /全方位(?:的)?/g, replacement: "全面的", category: "generic", minStrength: "natural" },
  { pattern: /一站式/g, replacement: "完整的", category: "generic", minStrength: "natural" },

  // Promotional → tone down (natural+ only)
  { pattern: /引领(?:行业|潮流|变革)/g, replacement: "推动", category: "promotional", minStrength: "natural" },
  { pattern: /颠覆性(?:的)?/g, replacement: "创新的", category: "promotional", minStrength: "natural" },
  { pattern: /前所未有(?:的)?/g, replacement: "显著的", category: "promotional", minStrength: "natural" },
  { pattern: /卓越(?:的)?/g, replacement: "优秀的", category: "promotional", minStrength: "natural" },

  // Structural → simplify
  { pattern: /总而言之，?/g, replacement: "", category: "structural", minStrength: "light" },
  { pattern: /综上所述，?/g, replacement: "", category: "structural", minStrength: "light" },

  // Filler → remove
  { pattern: /众所周知，?/g, replacement: "", category: "filler", minStrength: "light" },
  { pattern: /不言而喻，?/g, replacement: "", category: "filler", minStrength: "light" },
];

// ─── Strength Order ────────────────────────────────────────────────

const STRENGTH_ORDER: HumanVoiceStrength[] = ["preserve", "light", "natural", "strong"];

function strengthIndex(s: HumanVoiceStrength): number {
  return STRENGTH_ORDER.indexOf(s);
}

// ─── Humanize Chinese Text ──────────────────────────────────────────

export function humanizeChinese(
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
  const minStrengthIdx = strengthIndex(strength);

  for (const replacement of ZH_REPLACEMENTS) {
    if (strengthIndex(replacement.minStrength) > minStrengthIdx) continue;

    if (replacement.category === "generic" && !behavior.removeGenericTransitions) continue;
    if (replacement.category === "promotional" && !behavior.reducePromotional) continue;
    if (replacement.category === "structural" && !behavior.removeGenericTransitions) continue;
    if (replacement.category === "filler" && !behavior.rewriteFiller) continue;

    const regex = new RegExp(replacement.pattern.source, replacement.pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(result)) !== null) {
      if (isPositionProtected(match.index, protectedSpans)) continue;

      const original = match[0];
      changes.push({
        location,
        original,
        revised: replacement.replacement,
        reason: `去除AI痕迹 (${replacement.category})`,
        category: replacement.category,
      });

      result = result.replace(regex, replacement.replacement);
      break;
    }
  }

  // Cap changes
  const maxChanges = Math.max(1, Math.ceil(text.length * (behavior.maxChangePercent / 100) / 10));
  const cappedChanges = changes.slice(0, maxChanges);

  if (cappedChanges.length < changes.length) {
    result = text;
    for (const change of cappedChanges) {
      result = result.replace(change.original, change.revised);
    }
  }

  return { result, changes: cappedChanges };
}

/**
 * Detect AI patterns in Chinese text without applying changes.
 */
export function detectAIPatternsChinese(
  text: string,
): Array<{ match: string; category: string }> {
  const detections: Array<{ match: string; category: string }> = [];

  for (const entry of AI_PATTERNS_ZH) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    const match = regex.exec(text);
    if (match) {
      detections.push({ match: match[0], category: entry.severity });
    }
  }

  return detections;
}
