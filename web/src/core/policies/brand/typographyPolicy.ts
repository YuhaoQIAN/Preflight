/**
 * EY Typography Policy
 *
 * Encodes EY font hierarchy and multilingual fallback rules.
 * Source: 02_EY_BRAND_INCLUSION_RULES.md §10
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const typographyPolicyRules: PolicyRule[] = [
  {
    id: "brand-font-no-segoe-outside-powerbi",
    domain: "brand",
    scope: ["slides", "document", "message", "ui"],
    severity: "hard",
    description:
      "Segoe font must not be used outside of Power BI contexts. Use EY Interstate (or Noto Sans as web fallback) for all other deliverables.",
    rationale: "Segoe is a Power BI exception only.",
    source: "EY Brand Identity Guidelines — Typography",
  },
  {
    id: "brand-font-georgia-quotes-only",
    domain: "brand",
    scope: ["slides", "document"],
    severity: "warning",
    description:
      "Georgia Regular should only be used for quotes and standfirst paragraphs, not for body text or headings.",
    rationale: "Georgia has a specific decorative role in the EY type system.",
    source: "EY Brand Identity Guidelines — Typography",
  },
  {
    id: "brand-font-multilingual-fallback",
    domain: "brand",
    scope: ["slides", "document", "message"],
    severity: "warning",
    description:
      "Non-Latin text must have approved fallback fonts configured. Never assume EY Interstate covers all required characters.",
    rationale:
      "EY Interstate does not cover all character sets. Missing fallbacks cause rendering issues.",
    source: "EY Brand Identity Guidelines — Typography / Multilingual",
  },
];
