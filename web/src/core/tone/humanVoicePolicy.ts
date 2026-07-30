/**
 * Human Voice Policy
 *
 * Governs the humanization pass that runs after content generation
 * but before final validation. Removes generic AI language while
 * preserving facts, names, dates, numbers, links, and official text.
 *
 * Inspired by:
 * - https://github.com/blader/humanizer (MIT)
 * - https://github.com/op7418/Humanizer-zh (MIT)
 *
 * Adapted for Preflight's enterprise context. No external calls at runtime.
 */

// ─── Strength Levels ───────────────────────────────────────────────

export type HumanVoiceStrength = "preserve" | "light" | "natural" | "strong";

export interface HumanVoiceConfig {
  /** Strength of the humanization pass */
  strength: HumanVoiceStrength;
  /** Language of the content */
  language: "English" | "Chinese" | "Bilingual";
  /** Whether to preserve the user's selected voice/tone exactly */
  preserveUserVoice: boolean;
  /** Domains where humanization should be skipped entirely */
  skipDomains: Array<"legal" | "boilerplate" | "accessibility" | "technical">;
}

export const DEFAULT_CONFIG: HumanVoiceConfig = {
  strength: "light",
  language: "English",
  preserveUserVoice: true,
  skipDomains: ["legal", "accessibility"],
};

// ─── AI Pattern Detection ──────────────────────────────────────────

/** Common AI-generated phrases that should be flagged or rewritten */
export const AI_PATTERNS_EN = [
  // Overused transitions
  { pattern: /\bIt is important to note that\b/gi, severity: "generic" as const },
  { pattern: /\bIt's worth mentioning that\b/gi, severity: "generic" as const },
  { pattern: /\bIn today's (?:rapidly )?(?:evolving|changing|dynamic) (?:landscape|world|environment)\b/gi, severity: "generic" as const },
  { pattern: /\bIn the realm of\b/gi, severity: "generic" as const },
  { pattern: /\bDelve into\b/gi, severity: "generic" as const },
  { pattern: /\bLet's delve into\b/gi, severity: "generic" as const },
  { pattern: /\bLeverage(?:s|d)? (?:the power of|this)\b/gi, severity: "generic" as const },
  { pattern: /\bNavigate the (?:complexities|challenges|nuances)\b/gi, severity: "generic" as const },
  { pattern: /\bUnlock the (?:potential|power|secrets)\b/gi, severity: "generic" as const },
  { pattern: /\bEmpower(?:s|ed|ing)? (?:teams|organizations|individuals)\b/gi, severity: "generic" as const },
  { pattern: /\bFoster(?:s|ed|ing)? (?:a culture of|innovation|collaboration)\b/gi, severity: "generic" as const },
  { pattern: /\bDrive(?:s|d)? (?:meaningful|impactful|significant) (?:change|results|outcomes)\b/gi, severity: "generic" as const },
  { pattern: /\bStreamline(?:s|d)? (?:processes|operations|workflows)\b/gi, severity: "generic" as const },
  { pattern: /\bHarness(?:ing|ed)? the (?:power|potential)\b/gi, severity: "generic" as const },
  { pattern: /\bRobust (?:solution|framework|approach|strategy)\b/gi, severity: "generic" as const },
  { pattern: /\bSeamless(?:ly)?\b/gi, severity: "generic" as const },
  { pattern: /\bHolistic (?:approach|view|understanding)\b/gi, severity: "generic" as const },
  { pattern: /\bCutting-edge\b/gi, severity: "generic" as const },
  { pattern: /\bGame-changer\b/gi, severity: "generic" as const },
  { pattern: /\bMove the needle\b/gi, severity: "generic" as const },
  { pattern: /\bSynergy\b/gi, severity: "generic" as const },
  { pattern: /\bParadigm shift\b/gi, severity: "generic" as const },
  { pattern: /\bIn conclusion,?\b/gi, severity: "structural" as const },
  { pattern: /\bTo summarize,?\b/gi, severity: "structural" as const },
  // Over-promotion
  { pattern: /\bRevolutionary\b/gi, severity: "promotional" as const },
  { pattern: /\bGroundbreaking\b/gi, severity: "promotional" as const },
  { pattern: /\bIndustry-leading\b/gi, severity: "promotional" as const },
  { pattern: /\bWorld-class\b/gi, severity: "promotional" as const },
  { pattern: /\bBest-in-class\b/gi, severity: "promotional" as const },
  { pattern: /\bUnprecedented\b/gi, severity: "promotional" as const },
  { pattern: /\bExceptional(?:ly)?\b/gi, severity: "promotional" as const },
  { pattern: /\bRemarkable\b/gi, severity: "promotional" as const },
  // Empty significance claims
  { pattern: /\bIt should be noted that\b/gi, severity: "filler" as const },
  { pattern: /\bAs mentioned (?:earlier|above|previously)\b/gi, severity: "filler" as const },
  { pattern: /\bThis is (?:particularly|especially) (?:important|crucial|critical)\b/gi, severity: "filler" as const },
  { pattern: /\bAt the end of the day,?\b/gi, severity: "filler" as const },
  { pattern: /\bWhen all is said and done,?\b/gi, severity: "filler" as const },
];

export const AI_PATTERNS_ZH = [
  { pattern: /值得一提的是/g, severity: "generic" as const },
  { pattern: /需要注意的是/g, severity: "generic" as const },
  { pattern: /在当今(?:快速)?(?:发展|变化|演变)的(?:时代|世界|环境|背景)下/g, severity: "generic" as const },
  { pattern: /深入(?:探讨|了解|研究|分析)/g, severity: "generic" as const },
  { pattern: /赋能/g, severity: "generic" as const },
  { pattern: /全方位(?:的)?/g, severity: "generic" as const },
  { pattern: /一站式/g, severity: "generic" as const },
  { pattern: /引领(?:行业|潮流|变革)/g, severity: "promotional" as const },
  { pattern: /颠覆性(?:的)?/g, severity: "promotional" as const },
  { pattern: /前所未有(?:的)?/g, severity: "promotional" as const },
  { pattern: /卓越(?:的)?/g, severity: "promotional" as const },
  { pattern: /总而言之/g, severity: "structural" as const },
  { pattern: /综上所述/g, severity: "structural" as const },
  { pattern: /众所周知/g, severity: "filler" as const },
  { pattern: /不言而喻/g, severity: "filler" as const },
];

// ─── Strength Behavior ─────────────────────────────────────────────

export interface StrengthBehavior {
  /** Remove generic AI transitions and filler phrases */
  removeGenericTransitions: boolean;
  /** Reduce promotional language */
  reducePromotional: boolean;
  /** Adjust sentence rhythm (vary length, break run-ons) */
  adjustRhythm: boolean;
  /** Rewrite empty significance claims */
  rewriteFiller: boolean;
  /** Maximum percentage of content that can be changed */
  maxChangePercent: number;
}

export const STRENGTH_BEHAVIORS: Record<HumanVoiceStrength, StrengthBehavior> = {
  preserve: {
    removeGenericTransitions: false,
    reducePromotional: false,
    adjustRhythm: false,
    rewriteFiller: false,
    maxChangePercent: 0,
  },
  light: {
    removeGenericTransitions: true,
    reducePromotional: false,
    adjustRhythm: false,
    rewriteFiller: true,
    maxChangePercent: 10,
  },
  natural: {
    removeGenericTransitions: true,
    reducePromotional: true,
    adjustRhythm: true,
    rewriteFiller: true,
    maxChangePercent: 25,
  },
  strong: {
    removeGenericTransitions: true,
    reducePromotional: true,
    adjustRhythm: true,
    rewriteFiller: true,
    maxChangePercent: 50,
  },
};

// ─── Human Voice Pass Result ───────────────────────────────────────

export interface HumanVoiceChange {
  /** Location within the artifact */
  location: string;
  /** Original text */
  original: string;
  /** Revised text */
  revised: string;
  /** Why this change was made */
  reason: string;
  /** Pattern severity category */
  category: "generic" | "promotional" | "structural" | "filler";
}

export interface HumanVoiceResult {
  /** Whether any changes were made */
  changed: boolean;
  /** List of changes made */
  changes: HumanVoiceChange[];
  /** Total number of AI patterns detected */
  patternsDetected: number;
  /** Number of patterns that were actually fixed */
  patternsFixed: number;
  /** Strength level applied */
  strength: HumanVoiceStrength;
}
