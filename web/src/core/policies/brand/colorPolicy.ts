/**
 * EY Color Policy
 *
 * Encodes EY brand color rules as executable PolicyRule objects.
 * Source: 02_EY_BRAND_INCLUSION_RULES.md §3-8
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const colorPolicyRules: PolicyRule[] = [
  {
    id: "brand-yellow-highlight-only",
    domain: "brand",
    scope: ["slides", "document", "message"],
    severity: "warning",
    description:
      "EY Yellow (#FFE600) must be used to highlight, not to decorate. Limit yellow to one primary emphasis per view.",
    rationale:
      "EY is a Yellow brand. Overuse of yellow dilutes brand impact and creates busy, distracting results.",
    validator: "color-yellow-usage",
    source: "EY Brand Identity Guidelines — Color",
  },
  {
    id: "brand-no-yellow-text-on-white",
    domain: "brand",
    scope: ["slides", "document", "message", "ui"],
    severity: "hard",
    description:
      "EY Yellow text on white background fails contrast requirements. Do not use yellow text on white or light backgrounds.",
    rationale: "WCAG contrast ratio requirements. Yellow on white is approximately 1.07:1.",
    validator: "color-contrast-yellow",
    source: "EY Brand Identity Guidelines — Color / WCAG AA",
  },
  {
    id: "brand-spectrum-no-independent-use",
    domain: "brand",
    scope: ["slides"],
    severity: "hard",
    description:
      "Spectrum source colors must not be used independently, except EY Yellow. Use only official Spectrum Frames and approved Breakthrough Frames.",
    rationale:
      "Spectrum colors are controlled assets. Independent use creates unapproved visual identity.",
    validator: "color-spectrum-usage",
    source: "EY Brand Identity Guidelines — Spectrum palette",
  },
  {
    id: "brand-advanced-no-text",
    domain: "brand",
    scope: ["slides", "document"],
    severity: "hard",
    description:
      "Advanced palette colors must not be applied to titles, headlines, subheadlines, body copy, or bullets.",
    rationale:
      "Advanced colors are for data visualization and diagrams only. Text should use primary palette.",
    validator: "color-advanced-text",
    source: "EY Brand Identity Guidelines — Advanced palette",
  },
  {
    id: "brand-color-not-sole-signal",
    domain: "brand",
    scope: ["slides", "document", "message", "ui"],
    severity: "hard",
    description:
      "Never communicate meaning through color alone. Use labels, patterns, symbols, or annotations as additional cues.",
    rationale:
      "Color-blind users and different display conditions may not distinguish colors. This is both a brand and accessibility requirement.",
    validator: "color-sole-signal",
    source: "EY Brand Identity Guidelines — Information design / Accessibility",
  },
  {
    id: "brand-solid-bg-for-content",
    domain: "brand",
    scope: ["slides"],
    severity: "warning",
    description:
      "Content-heavy slides should use solid-fill backgrounds. Do not combine colorful backgrounds with heavy content.",
    rationale:
      "Busy backgrounds reduce readability and create visual fatigue.",
    source: "EY Brand Identity Guidelines — Core brand principles",
  },
  {
    id: "brand-no-arbitrary-colors",
    domain: "brand",
    scope: ["slides", "document", "message", "ui"],
    severity: "hard",
    description:
      "Do not introduce arbitrary colors outside the approved EY palette (Primary, Spectrum, Advanced).",
    rationale: "Brand consistency requires strict color palette adherence.",
    validator: "color-palette-check",
    source: "EY Brand Identity Guidelines — Color tokens",
  },
];
