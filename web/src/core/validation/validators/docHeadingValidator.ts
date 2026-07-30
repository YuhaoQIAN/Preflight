/**
 * Document Heading Hierarchy Validator
 *
 * Checks that document sections follow a valid heading hierarchy:
 * - Start from h2 (h1 is the document title)
 * - No level skips (h2 → h4 is invalid)
 */

import type { Validator, ValidationIssue, ValidationContext } from "@/src/core/validation/types";
import type { DocumentArtifact } from "@/src/core/deliverables/document";

export const docHeadingHierarchyValidator: Validator = {
  id: "doc-heading-check",
  domain: "accessibility",
  scope: ["document"],

  validate(context: ValidationContext): ValidationIssue[] {
    if (context.artifact.kind !== "document") return [];
    const doc = context.artifact as DocumentArtifact;
    const issues: ValidationIssue[] = [];

    let lastLevel = 1; // h1 is the document title

    for (let i = 0; i < doc.sections.length; i++) {
      const section = doc.sections[i];
      const level = section.headingLevel ?? 2; // default to h2

      if (level - lastLevel > 1) {
        issues.push({
          id: `doc-heading-skip-${i}`,
          domain: "accessibility",
          severity: "blocking",
          artifactLocation: `document:section[${i}]:heading`,
          message: `Heading level skipped: h${lastLevel} → h${level}. Do not skip heading levels.`,
          autoFixAvailable: false,
          policyRuleId: "a11y-content-heading-hierarchy",
        });
      }

      lastLevel = level;
    }

    return issues;
  },
};
