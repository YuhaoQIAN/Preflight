/**
 * Descriptive Links Validator
 *
 * Checks that all links use descriptive text, not "click here" or bare URLs.
 */

import type { Validator, ValidationIssue, ValidationContext } from "@/src/core/validation/types";
import type { MessageArtifact } from "@/src/core/deliverables/message";
import type { DocumentArtifact } from "@/src/core/deliverables/document";

const bannedLinkPatterns = [
  /^click\s+here$/i,
  /^here$/i,
  /^this\s+link$/i,
  /^link$/i,
  /^read\s+more$/i,
  /^more$/i,
];

function isBannedLinkText(text: string): boolean {
  return bannedLinkPatterns.some((p) => p.test(text.trim()));
}

function isBareUrl(text: string): boolean {
  return /^https?:\/\//.test(text.trim());
}

export const descriptiveLinksValidator: Validator = {
  id: "descriptive-links",
  domain: "accessibility",
  scope: ["message", "document", "slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    const { artifact } = context;
    const issues: ValidationIssue[] = [];

    switch (artifact.kind) {
      case "message": {
        const msg = artifact as MessageArtifact;
        for (let i = 0; i < msg.links.length; i++) {
          const link = msg.links[i];
          if (isBannedLinkText(link.label) || isBareUrl(link.label)) {
            issues.push({
              id: `link-non-descriptive-${i}`,
              domain: "accessibility",
              severity: "blocking",
              artifactLocation: `message:links[${i}]`,
              message: `Link "${link.label}" is not descriptive. Use text that describes the destination (e.g., "Submit your Q3 expense report").`,
              autoFixAvailable: false,
              policyRuleId: "a11y-slide-descriptive-links",
            });
          }
        }
        break;
      }
      case "document": {
        const doc = artifact as DocumentArtifact;
        // Check links in document sections (links are embedded in body text)
        for (let i = 0; i < doc.sections.length; i++) {
          const section = doc.sections[i];
          const linkRegex = /\[([^\]]+)\]\([^)]+\)/g;
          let match: RegExpExecArray | null;
          while ((match = linkRegex.exec(section.content)) !== null) {
            const linkText = match[1];
            if (isBannedLinkText(linkText) || isBareUrl(linkText)) {
              issues.push({
                id: `link-non-descriptive-doc-section-${i}-${match.index}`,
                domain: "accessibility",
                severity: "blocking",
                artifactLocation: `document:section[${i}]:body`,
                message: `Link "${linkText}" is not descriptive. Use text that describes the destination.`,
                autoFixAvailable: false,
                policyRuleId: "a11y-slide-descriptive-links",
              });
            }
          }
        }
        break;
      }
      case "slides": {
        // Slides links are checked via text content scanning
        // Full implementation would extract links from slide blocks
        break;
      }
    }

    return issues;
  },
};
