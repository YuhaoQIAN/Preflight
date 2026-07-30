/**
 * Document-specific Artifact Policy
 *
 * Rules specific to document deliverables (briefing notes, summaries, guidance).
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const documentPolicyRules: PolicyRule[] = [
  {
    id: "artifact-doc-heading-hierarchy",
    domain: "artifact",
    scope: ["document"],
    severity: "hard",
    description:
      "Documents must use a real heading hierarchy starting from h2 (h1 is the document title). Do not skip levels.",
    rationale:
      "Heading hierarchy enables navigation and comprehension for all readers.",
    validator: "doc-heading-check",
    source: "Preflight V1 PRD — Document requirements",
  },
  {
    id: "artifact-doc-executive-summary",
    domain: "artifact",
    scope: ["document"],
    severity: "warning",
    description:
      "Include a concise executive summary (3-5 lines) that captures the key message and recommendation.",
    rationale:
      "Leadership readers often only read the executive summary.",
    source: "Preflight V1 PRD — Document requirements",
  },
  {
    id: "artifact-doc-actions-structured",
    domain: "artifact",
    scope: ["document"],
    severity: "warning",
    description:
      "Actions, decisions, risks, and next steps should be clearly structured with ownership and dates where supplied.",
    rationale:
      "Structured actions improve follow-through and accountability.",
    source: "Preflight V1 PRD — Document requirements",
  },
  {
    id: "artifact-doc-coherent-reading-order",
    domain: "artifact",
    scope: ["document"],
    severity: "warning",
    description:
      "Sections must follow a coherent reading order. Context → Analysis → Recommendation → Actions is a common pattern.",
    rationale:
      "Logical flow improves comprehension for all readers.",
    source: "Preflight V1 PRD — Document requirements",
  },
];
