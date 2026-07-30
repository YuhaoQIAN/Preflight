/**
 * Tone Validator
 *
 * Detects banned AI-generated phrases in English and Chinese.
 * Deterministic string matching — no AI calls.
 */

import type { Validator, ValidationIssue, ValidationContext } from "@/src/core/validation/types";
import { bannedPhrasesEnglish, bannedPhrasesChinese } from "@/src/core/policies/tone/tonePolicy";

function extractAllText(context: ValidationContext): Array<{ text: string; location: string }> {
  const { artifact } = context;
  const results: Array<{ text: string; location: string }> = [];

  switch (artifact.kind) {
    case "message": {
      if (artifact.subject) results.push({ text: artifact.subject, location: "message:subject" });
      if (artifact.preheader) results.push({ text: artifact.preheader, location: "message:preheader" });
      for (const section of artifact.sections) {
        results.push({ text: section.content, location: `message:section:${section.sectionType}` });
      }
      break;
    }
    case "document": {
      if (artifact.title) results.push({ text: artifact.title, location: "document:title" });
      if (artifact.executiveSummary) results.push({ text: artifact.executiveSummary, location: "document:executiveSummary" });
      for (let i = 0; i < artifact.sections.length; i++) {
        const s = artifact.sections[i];
        results.push({ text: s.heading, location: `document:section[${i}]:heading` });
        results.push({ text: s.content, location: `document:section[${i}]:body` });
      }
      break;
    }
    case "slides": {
      if (artifact.title) results.push({ text: artifact.title, location: "slides:title" });
      for (const slide of artifact.slides) {
        results.push({ text: slide.title, location: `slide:${slide.order}:title` });
        results.push({ text: slide.keyMessage, location: `slide:${slide.order}:keyMessage` });
        for (let b = 0; b < slide.blocks.length; b++) {
          const block = slide.blocks[b];
          results.push({ text: block.content, location: `slide:${slide.order}:block[${b}]:content` });
          if (block.bulletItems) {
            for (let bi = 0; bi < block.bulletItems.length; bi++) {
              results.push({ text: block.bulletItems[bi], location: `slide:${slide.order}:block[${b}]:bullet[${bi}]` });
            }
          }
        }
      }
      break;
    }
  }

  return results;
}

export const toneBannedPhrasesEnValidator: Validator = {
  id: "tone-banned-phrases-en",
  domain: "tone",
  scope: ["message", "document", "slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const textParts = extractAllText(context);

    for (const part of textParts) {
      const lowerText = part.text.toLowerCase();
      for (const phrase of bannedPhrasesEnglish) {
        if (lowerText.includes(phrase.toLowerCase())) {
          issues.push({
            id: `tone-en-${phrase.replace(/\s+/g, "-")}-${part.location}`,
            domain: "tone",
            severity: "warning",
            artifactLocation: part.location,
            message: `Banned AI phrase detected: "${phrase}". Rewrite to sound more natural and specific.`,
            autoFixAvailable: false,
            policyRuleId: "tone-no-banned-english-phrases",
          });
        }
      }
    }

    return issues;
  },
};

export const toneBannedPhrasesZhValidator: Validator = {
  id: "tone-banned-phrases-zh",
  domain: "tone",
  scope: ["message", "document", "slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const textParts = extractAllText(context);

    for (const part of textParts) {
      for (const phrase of bannedPhrasesChinese) {
        if (part.text.includes(phrase)) {
          issues.push({
            id: `tone-zh-${phrase}-${part.location}`,
            domain: "tone",
            severity: "warning",
            artifactLocation: part.location,
            message: `检测到中文AI套话："${phrase}"。请改写为更自然、更具体的表达。`,
            autoFixAvailable: false,
            policyRuleId: "tone-no-banned-chinese-phrases",
          });
        }
      }
    }

    return issues;
  },
};
