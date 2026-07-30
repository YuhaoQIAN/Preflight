/**
 * Message-specific Artifact Policy
 *
 * Rules specific to message deliverables (email, Teams, announcements).
 */

import type { PolicyRule } from "@/src/core/policies/types";

export const messagePolicyRules: PolicyRule[] = [
  {
    id: "artifact-message-purpose-first",
    domain: "artifact",
    scope: ["message"],
    severity: "warning",
    description:
      "State the purpose early in the message. The reader should understand why they received this within the first two sentences.",
    rationale:
      "Busy professionals scan emails. Purpose-first structure improves comprehension speed.",
    source: "Preflight V1 PRD — Message requirements",
  },
  {
    id: "artifact-message-explicit-action",
    domain: "artifact",
    scope: ["message"],
    severity: "hard",
    description:
      "Include an explicit next action: what to do, by when, and how. Use descriptive action links, not vague references.",
    rationale:
      "Messages without clear actions lead to confusion and follow-up overhead.",
    validator: "message-action-present",
    source: "Preflight V1 PRD — Message requirements",
  },
  {
    id: "artifact-message-no-invented-facts",
    domain: "artifact",
    scope: ["message"],
    severity: "hard",
    description:
      "Never invent dates, times, links, names, recording availability, or support arrangements. Mark unresolved facts as structured placeholders.",
    rationale:
      "Invented facts can cause real harm: wrong meeting times, broken links, false promises.",
    validator: "missing-facts-check",
    source: "Preflight V1 PRD — Missing information protocol",
  },
  {
    id: "artifact-message-participation-support",
    domain: "artifact",
    scope: ["message"],
    severity: "advisory",
    description:
      "Include participation support wording (recording, captions, access notes) only when relevant and factually safe. Do not promise support that has not been confirmed.",
    rationale:
      "False promises about accessibility support can exclude participants who rely on them.",
    source: "Preflight V1 PRD — Message requirements",
  },
];
