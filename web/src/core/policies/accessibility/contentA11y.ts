/**
 * Content Accessibility Policy
 *
 * Encodes accessibility rules for all content types (message, document, slides).
 * Source: 02_EY_BRAND_INCLUSION_RULES.md §13, §16
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const contentA11yPolicyRules: PolicyRule[] = [
  {
    id: "a11y-content-heading-hierarchy",
    domain: "accessibility",
    scope: ["document", "slides"],
    severity: "hard",
    description:
      "Use a real heading hierarchy (h1 → h2 → h3). Do not skip levels or use visual styling to fake headings.",
    rationale:
      "Screen readers use heading structure for navigation. Broken hierarchy causes confusion.",
    validator: "heading-hierarchy",
    source: "WCAG 1.3.1 / EY Accessibility rules",
  },
  {
    id: "a11y-content-table-headers",
    domain: "accessibility",
    scope: ["document", "slides"],
    severity: "hard",
    description:
      "All tables must have proper column headers. Header cells must be distinguishable from data cells.",
    rationale:
      "Table headers allow screen readers to announce column context for each data cell.",
    validator: "table-headers",
    source: "WCAG 1.3.1 / EY Accessibility rules",
  },
  {
    id: "a11y-content-short-paragraphs",
    domain: "accessibility",
    scope: ["message", "document"],
    severity: "advisory",
    description:
      "Prefer short paragraphs. Use bullets or numbered lists for sequential or parallel items.",
    rationale:
      "Short paragraphs improve scannability for all readers, especially those with cognitive disabilities.",
    source: "EY Accessibility rules / Plain language",
  },
  {
    id: "a11y-content-high-contrast",
    domain: "accessibility",
    scope: ["slides", "document", "message", "ui"],
    severity: "hard",
    description:
      "Use high contrast between text and background. Minimum WCAG AA ratio: 4.5:1 for normal text, 3:1 for large text.",
    rationale:
      "Low contrast makes text unreadable for users with low vision or in poor lighting conditions.",
    validator: "contrast-ratio",
    source: "WCAG 1.4.3 / EY Accessibility rules",
  },
  {
    id: "a11y-content-sufficient-size",
    domain: "accessibility",
    scope: ["slides"],
    severity: "warning",
    description:
      "Use sufficiently large type on slides. Body text should not fall below the template minimum.",
    rationale:
      "Small text is hard to read when projected and for users with low vision.",
    source: "EY Slide accessibility rules",
  },
];
