/**
 * Inclusive Language Policy
 *
 * Encodes EY inclusive communication principles as executable rules.
 * Source: 02_EY_BRAND_INCLUSION_RULES.md §14
 *
 * Important: These rules help create globally agile, inclusive communication.
 * They should not become an automatic tone-policing system.
 * High-risk identity-related changes require careful explanation and may need human review.
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const languagePolicyRules: PolicyRule[] = [
  {
    id: "inclusion-no-identity-assumptions",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "global",
    severity: "warning",
    description:
      "Avoid assumptions about race, ethnicity, nationality, disability, gender, family structure, or other identities in content.",
    rationale:
      "Inclusive communication respects the diversity of the audience and avoids stereotyping.",
    source: "EY Inclusiveness guidance — Global principles",
  },
  {
    id: "inclusion-no-plural-noun-groups",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "global",
    severity: "warning",
    description:
      "Avoid turning identity groups into plural nouns (e.g., 'the disabled', 'the elderly'). Use person-first or identity-first language as appropriate.",
    rationale:
      "Plural noun constructions can dehumanize. Person-first language puts the person before the condition.",
    source: "EY Inclusiveness guidance — Key terms",
  },
  {
    id: "inclusion-no-defining-by-default",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "global",
    severity: "advisory",
    description:
      "Avoid defining groups only in relation to an assumed default (e.g., 'non-traditional backgrounds').",
    rationale:
      "Defining groups relative to a norm implies the norm is the standard.",
    source: "EY Inclusiveness guidance — Global principles",
  },
  {
    id: "inclusion-no-outdated-terms",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "global",
    severity: "warning",
    description:
      "Avoid outdated or potentially offensive terminology. Use current approved terms.",
    rationale:
      "Language evolves. Terms that were once acceptable may now be considered inappropriate.",
    source: "EY Inclusiveness guidance — Key terms",
  },
  {
    id: "inclusion-translation-ready",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "global",
    severity: "advisory",
    description:
      "Write in a way that can be translated clearly. Avoid idioms, colloquialisms, and culture-specific references that do not translate well.",
    rationale:
      "EY is a global organization. Content should be accessible across cultures and languages.",
    source: "EY Inclusiveness guidance — Global agility",
  },
  {
    id: "inclusion-no-geographic-cliches",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "global",
    severity: "advisory",
    description:
      "Avoid unnecessary geographic clichés or regional generalizations.",
    rationale:
      "Geographic assumptions can exclude or stereotype audiences from different regions.",
    source: "EY Inclusiveness guidance — Global principles",
  },
];

/**
 * Region-specific rules (Greater China)
 * These rules apply only when the locale/region is set to GreaterChina.
 */
export const languagePolicyRulesGreaterChina: PolicyRule[] = [
  {
    id: "inclusion-cn-appropriate-terms",
    domain: "inclusion",
    scope: ["message", "document", "slides"],
    region: "GreaterChina",
    severity: "warning",
    description:
      "Use approved Chinese terminology for inclusiveness terms. Some English terms do not have direct equivalents.",
    rationale:
      "Region-specific guidance ensures culturally appropriate language in Chinese contexts.",
    source: "EY Inclusiveness guidance — Greater China regional",
  },
];
