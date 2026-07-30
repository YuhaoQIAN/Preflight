/**
 * Tone Policy
 *
 * Encodes Preflight tone rules and banned phrases.
 * Source: PROJECT_BRIEF.md §4.6, 01_PRODUCT_TRUTH.md §9
 *
 * Preflight output should feel like a direct, thoughtful, busy corporate colleague:
 * polished but not robotic, professional but not stiff, concise but not cold.
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const tonePolicyRules: PolicyRule[] = [
  {
    id: "tone-no-banned-english-phrases",
    domain: "tone",
    scope: ["message", "document", "slides"],
    severity: "warning",
    description:
      "Avoid generic AI phrases: 'in today\\'s fast-paced world', 'delve into', 'testament to', 'furthermore', 'moreover', 'leverage synergies', 'unlock potential', 'seamless experience', 'transformative journey', 'in conclusion'.",
    rationale:
      "These phrases are hallmarks of AI-generated text and reduce credibility.",
    validator: "tone-banned-phrases-en",
    source: "Preflight tone rules — English",
  },
  {
    id: "tone-no-banned-chinese-phrases",
    domain: "tone",
    scope: ["message", "document", "slides"],
    severity: "warning",
    description:
      "避免中文AI套话：'打造闭环'、'赋能'、'深度融合'、'开启新篇章'、'共创未来'、'全方位提升'、'不容错过'。",
    rationale:
      "这些短语是AI生成文本的标志，降低内容的可信度和专业感。",
    validator: "tone-banned-phrases-zh",
    source: "Preflight tone rules — Chinese",
  },
  {
    id: "tone-no-moralizing",
    domain: "tone",
    scope: ["message", "document", "slides"],
    severity: "warning",
    description:
      "Do not moralize or lecture. Avoid framing suggestions as moral imperatives. The user should feel more capable, not corrected or judged.",
    rationale:
      "Preflight is a communication partner, not a compliance checker or tone police.",
    source: "Preflight product personality — 01_PRODUCT_TRUTH.md §9",
  },
  {
    id: "tone-human-voice",
    domain: "tone",
    scope: ["message", "document", "slides"],
    severity: "advisory",
    description:
      "Content should pass through the Human Voice layer to remove generic AI language while preserving facts, dates, numbers, links, and official text.",
    rationale:
      "Adapted from blader/humanizer (MIT) and op7418/Humanizer-zh (MIT). Local implementation with no external calls.",
    validator: "human-voice-patterns",
    source: "Human Voice Policy — src/core/tone/",
  },
];

/**
 * Banned phrases list for programmatic detection.
 */
export const bannedPhrasesEnglish: string[] = [
  "in today's fast-paced world",
  "delve into",
  "testament to",
  "furthermore",
  "moreover",
  "leverage synergies",
  "unlock potential",
  "seamless experience",
  "transformative journey",
  "in conclusion",
  "empower",
  "enable",
  "drive impact",
];

export const bannedPhrasesChinese: string[] = [
  "打造闭环",
  "赋能",
  "深度融合",
  "开启新篇章",
  "共创未来",
  "全方位提升",
  "不容错过",
];
