/**
 * Slides-specific Artifact Policy
 *
 * Rules specific to slide deck deliverables (training decks, updates, briefings).
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const slidesPolicyRules: PolicyRule[] = [
  {
    id: "artifact-slides-one-key-message",
    domain: "artifact",
    scope: ["slides"],
    severity: "warning",
    description:
      "Each slide should communicate one key message. If a slide has multiple unrelated messages, consider splitting it.",
    rationale:
      "Multiple messages per slide dilute impact and overwhelm the audience.",
    source: "Preflight V1 PRD — Slides requirements",
  },
  {
    id: "artifact-slides-conclusion-titles",
    domain: "artifact",
    scope: ["slides"],
    severity: "advisory",
    description:
      "Use conclusion-style titles where appropriate (e.g., 'Revenue grew 15% in Q3' rather than 'Q3 Revenue Update').",
    rationale:
      "Conclusion titles communicate the key point even if the audience only reads titles.",
    source: "Preflight V1 PRD — Slides requirements",
  },
  {
    id: "artifact-slides-pacing-rhythm",
    domain: "artifact",
    scope: ["slides"],
    severity: "warning",
    description:
      "Plan color pacing across the whole deck. Do not overuse expressive/Spectrum backgrounds. Alternate between expressive and neutral slides.",
    rationale:
      "Visual pacing prevents fatigue and makes expressive moments more impactful.",
    validator: "slides-pacing-check",
    source: "EY Brand Identity Guidelines — Color pacing / 02 rules §6",
  },
  {
    id: "artifact-slides-no-excessive-consecutive-expressive",
    domain: "artifact",
    scope: ["slides"],
    severity: "warning",
    description:
      "Flag decks with more than 2 consecutive expressive slides. Expressive layouts should be used selectively.",
    rationale:
      "Too many expressive slides create visual noise and reduce the impact of key moments.",
    validator: "slides-consecutive-expressive",
    source: "EY Brand Identity Guidelines — Color pacing",
  },
  {
    id: "artifact-slides-narrative-flow",
    domain: "artifact",
    scope: ["slides"],
    severity: "advisory",
    description:
      "The deck should have a coherent narrative flow: opening → context → analysis → recommendations → close.",
    rationale:
      "Narrative structure helps the audience follow and retain the content.",
    source: "Preflight V1 PRD — Slides requirements",
  },
  {
    id: "artifact-slides-max-4-bullets",
    domain: "artifact",
    scope: ["slides"],
    severity: "advisory",
    description:
      "Limit each slide to 4 short bullet points maximum. Use sub-slides for additional detail.",
    rationale:
      "Too many bullets create dense slides that are hard to read when projected.",
    source: "Preflight V1 PRD / PROJECT_BRIEF — Deck rules",
  },
];
