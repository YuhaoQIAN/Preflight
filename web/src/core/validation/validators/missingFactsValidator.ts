/**
 * Missing Facts Validator
 *
 * Checks that no artifact contains unresolved placeholders or missing fields
 * that should have been resolved before export.
 */

import type { Validator, ValidationIssue, ValidationContext } from "@/src/core/validation/types";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";
import type { MessageArtifact } from "@/src/core/deliverables/message";
import type { DocumentArtifact } from "@/src/core/deliverables/document";

export const missingFactsValidator: Validator = {
  id: "missing-facts-check",
  domain: "fact",
  scope: ["message", "document", "slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    const { artifact, missingFields } = context;
    const issues: ValidationIssue[] = [];

    // Check unresolved missing fields
    const unresolved = missingFields.filter(
      (f) => f.severity === "blocking" && !f.value,
    );

    for (const field of unresolved) {
      issues.push({
        id: `missing-fact-${field.id}`,
        domain: "fact",
        severity: "blocking",
        artifactLocation: field.artifactLocation,
        message: `Missing required information: "${field.label}". ${field.suggestedQuestion ?? "Please provide this value."}`,
        autoFixAvailable: false,
        policyRuleId: "artifact-message-no-invented-facts",
      });
    }

    // Check artifact-specific unresolved fields
    switch (artifact.kind) {
      case "slides": {
        const slidesArtifact = artifact as SlidesArtifact;
        for (const slide of slidesArtifact.slides) {
          if (slide.hasUnresolvedFields) {
            issues.push({
              id: `slide-unresolved-${slide.order}`,
              domain: "fact",
              severity: "blocking",
              artifactLocation: `slide:${slide.order}`,
              message: `Slide ${slide.order} ("${slide.title}") has unresolved fields that must be filled in before export.`,
              autoFixAvailable: false,
            });
          }
        }
        break;
      }
      case "message": {
        const messageArtifact = artifact as MessageArtifact;
        for (const section of messageArtifact.sections) {
          if (section.hasUnresolvedFields) {
            issues.push({
              id: `message-unresolved-${section.sectionType}`,
              domain: "fact",
              severity: "blocking",
              artifactLocation: `message:section:${section.sectionType}`,
              message: `Message section "${section.sectionType}" has unresolved fields.`,
              autoFixAvailable: false,
            });
          }
        }
        break;
      }
      case "document": {
        const docArtifact = artifact as DocumentArtifact;
        for (let i = 0; i < docArtifact.sections.length; i++) {
          const section = docArtifact.sections[i];
          if (section.hasUnresolvedFields) {
            issues.push({
              id: `document-unresolved-section-${i}`,
              domain: "fact",
              severity: "blocking",
              artifactLocation: `document:section[${i}]:${section.heading ?? "untitled"}`,
              message: `Document section "${section.heading ?? `[${i}]`}" has unresolved fields.`,
              autoFixAvailable: false,
            });
          }
        }
        break;
      }
    }

    return issues;
  },
};
