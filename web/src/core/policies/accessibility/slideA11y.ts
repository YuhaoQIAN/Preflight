/**
 * Slide Accessibility Policy
 *
 * Encodes accessibility rules specific to slide decks.
 * Source: 02_EY_BRAND_INCLUSION_RULES.md §13
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const slideA11yPolicyRules: PolicyRule[] = [
  {
    id: "a11y-slide-unique-title",
    domain: "accessibility",
    scope: ["slides"],
    severity: "hard",
    description:
      "Every slide must have a unique, meaningful title. Do not use generic titles like 'Slide 3' or 'Untitled'.",
    rationale:
      "Screen readers announce slide titles. Duplicate or generic titles prevent navigation.",
    validator: "slide-unique-title",
    source: "EY Slide accessibility rules",
  },
  {
    id: "a11y-slide-logical-reading-order",
    domain: "accessibility",
    scope: ["slides"],
    severity: "warning",
    description:
      "Slides must use a logical reading order. Title first, then content in intended sequence.",
    rationale:
      "Screen readers follow document order, not visual order.",
    source: "EY Slide accessibility rules",
  },
  {
    id: "a11y-slide-no-dense-paragraphs",
    domain: "accessibility",
    scope: ["slides"],
    severity: "warning",
    description:
      "Avoid dense paragraphs on slides. Use short lines, bullets, and ample negative space.",
    rationale:
      "Dense text is hard to read on projected slides and for screen magnifier users.",
    source: "EY Slide accessibility rules",
  },
  {
    id: "a11y-slide-alt-text",
    domain: "accessibility",
    scope: ["slides"],
    severity: "hard",
    description:
      "All meaningful images, charts, timelines, and graphics must have alt text or speaker notes descriptions. Mark purely decorative visuals appropriately.",
    rationale:
      "Alt text provides equivalent access to visual information for screen reader users.",
    validator: "slide-alt-text",
    source: "EY Slide accessibility rules",
  },
  {
    id: "a11y-slide-speaker-notes-complex",
    domain: "accessibility",
    scope: ["slides"],
    severity: "warning",
    description:
      "Complex visuals should have speaker notes or visible summaries explaining the content.",
    rationale:
      "Speaker notes provide context for presenters and can be shared as accessible handouts.",
    source: "EY Slide accessibility rules",
  },
  {
    id: "a11y-slide-descriptive-links",
    domain: "accessibility",
    scope: ["slides", "document", "message"],
    severity: "hard",
    description:
      "Use descriptive hyperlinks. Never use 'click here', 'here', or bare URLs as link text.",
    rationale:
      "Screen reader users navigate by links. Descriptive text provides context without surrounding content.",
    validator: "descriptive-links",
    source: "EY Accessibility rules / WCAG 2.4.4",
  },
  {
    id: "a11y-slide-footer-preserved",
    domain: "accessibility",
    scope: ["slides"],
    severity: "hard",
    description:
      "Preserve the official template footer and legal content on all generated slides.",
    rationale:
      "Footer contains legal disclaimers and organizational identification.",
    validator: "slide-footer-integrity",
    source: "EY Slide accessibility rules / Template integrity",
  },
];
