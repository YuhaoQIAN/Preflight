/**
 * Slides Validators
 *
 * Deterministic checks for slide-specific rules:
 * - Unique titles
 * - Alt text for meaningful visuals
 * - Pacing (no excessive consecutive expressive slides)
 */

import type { Validator, ValidationIssue, ValidationContext } from "@/src/core/validation/types";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";

// ─── Unique Slide Titles ───────────────────────────────────────────

export const slideUniqueTitleValidator: Validator = {
  id: "slide-unique-title",
  domain: "accessibility",
  scope: ["slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    if (context.artifact.kind !== "slides") return [];
    const slides = (context.artifact as SlidesArtifact).slides;
    const issues: ValidationIssue[] = [];

    // Check for generic titles
    const genericPatterns = [/^slide\s*\d+$/i, /^untitled$/i, /^title\s*\d+$/i, /^$/];
    const titleCounts = new Map<string, number>();

    for (const slide of slides) {
      const title = slide.title.trim();

      // Check generic patterns
      for (const pattern of genericPatterns) {
        if (pattern.test(title)) {
          issues.push({
            id: `slide-generic-title-${slide.order}`,
            domain: "accessibility",
            severity: "blocking",
            artifactLocation: `slide:${slide.order}:title`,
            message: `Slide has a generic or empty title: "${title}". Use a unique, meaningful title.`,
            autoFixAvailable: false,
            policyRuleId: "a11y-slide-unique-title",
          });
        }
      }

      // Count duplicate titles
      const count = titleCounts.get(title) ?? 0;
      titleCounts.set(title, count + 1);
    }

    // Check for duplicates
    for (const [title, count] of titleCounts) {
      if (count > 1 && title.length > 0) {
        const duplicateSlides = slides.filter((s) => s.title.trim() === title);
        for (const slide of duplicateSlides) {
          issues.push({
            id: `slide-duplicate-title-${slide.order}`,
            domain: "accessibility",
            severity: "blocking",
            artifactLocation: `slide:${slide.order}:title`,
            message: `Duplicate title: "${title}" appears ${count} times. Each slide must have a unique title.`,
            autoFixAvailable: false,
            policyRuleId: "a11y-slide-unique-title",
          });
        }
      }
    }

    return issues;
  },
};

// ─── Alt Text for Visuals ──────────────────────────────────────────

export const slideAltTextValidator: Validator = {
  id: "slide-alt-text",
  domain: "accessibility",
  scope: ["slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    if (context.artifact.kind !== "slides") return [];
    const slides = (context.artifact as SlidesArtifact).slides;
    const issues: ValidationIssue[] = [];

    for (const slide of slides) {
      // Check image blocks that need alt text
      for (let b = 0; b < slide.blocks.length; b++) {
        const block = slide.blocks[b];
        if (block.blockType === "image" || block.blockType === "chart") {
          const hasAltText = block.altText && block.altText.trim().length > 0;
          const hasAltTextItem = slide.altTextItems.some(
            (item) => !item.isDecorative && item.description.trim().length > 0,
          );

          if (!hasAltText && !hasAltTextItem) {
            issues.push({
              id: `slide-alt-text-missing-${slide.order}-block-${b}`,
              domain: "accessibility",
              severity: "blocking",
              artifactLocation: `slide:${slide.order}:block[${b}]`,
              message: `Meaningful ${block.blockType} on slide ${slide.order} is missing alt text.`,
              autoFixAvailable: false,
              policyRuleId: "a11y-slide-alt-text",
            });
          }
        }
      }
    }

    return issues;
  },
};

// ─── Pacing: Consecutive Expressive Slides ─────────────────────────

export const slidesConsecutiveExpressiveValidator: Validator = {
  id: "slides-consecutive-expressive",
  domain: "layout",
  scope: ["slides"],

  validate(context: ValidationContext): ValidationIssue[] {
    if (context.artifact.kind !== "slides") return [];
    const slides = (context.artifact as SlidesArtifact).slides;
    const issues: ValidationIssue[] = [];

    let consecutiveExpressive = 0;
    let startOrder = 0;

    for (const slide of slides) {
      if (slide.pacingRole === "expressive") {
        if (consecutiveExpressive === 0) startOrder = slide.order;
        consecutiveExpressive++;

        if (consecutiveExpressive > 2) {
          issues.push({
            id: `slides-consecutive-expressive-${startOrder}-${slide.order}`,
            domain: "layout",
            severity: "warning",
            artifactLocation: `slide:${startOrder}-to-${slide.order}`,
            message: `${consecutiveExpressive} consecutive expressive slides (slides ${startOrder}–${slide.order}). Consider alternating with neutral or data slides for better visual pacing.`,
            autoFixAvailable: false,
            policyRuleId: "artifact-slides-no-excessive-consecutive-expressive",
          });
        }
      } else {
        consecutiveExpressive = 0;
      }
    }

    return issues;
  },
};
