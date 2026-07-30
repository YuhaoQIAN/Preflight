/**
 * Template Registry Types
 *
 * Template profiles reference immutable source assets (.potx files)
 * and define the layout families available for generation.
 * Source templates are NEVER modified — all work happens on copies.
 */

import type { ArtifactFamily } from "@/src/core/project/types";

// ─── Layout Family Profile ─────────────────────────────────────────

export interface LayoutFamilyProfile {
  /** Business-oriented layout family name */
  family: string;
  /** Source layout ID within the .potx template */
  sourceLayoutId: string;
  /** Maximum content blocks this layout supports */
  maxBlocks: number;
  /** Expected content density */
  density: "low" | "medium" | "high";
  /** Background type */
  background: "solid-neutral" | "solid-white" | "solid-dark" | "spectrum-frame" | "gradient";
  /** Limit on EY Yellow highlight elements (0 = no yellow) */
  yellowHighlightLimit: number;
  /** Whether this layout supports images */
  supportsImages: boolean;
  /** Whether slides using this layout require a unique title */
  requiresUniqueTitle: boolean;
  /** Whether Advanced palette colors are allowed */
  allowAdvancedTextColor: boolean;
  /** Accessibility constraints for this layout */
  accessibility: {
    colorCannotBeSoleSignal: boolean;
    minimumBodyFontSize?: string;
    requiresReadingOrderCheck: boolean;
  };
  /** Support status */
  status: "supported" | "manual-review" | "deferred";
}

// ─── Template Profile ──────────────────────────────────────────────

export interface TemplateProfile {
  /** Unique profile identifier (e.g., "ey-global-light-v2.5") */
  id: string;
  /** Organization this template belongs to */
  organizationId: string;
  /** Which artifact family this template serves */
  artifactFamily: ArtifactFamily;
  /** Human-readable template name */
  name: string;
  /** Template version (matches .potx version) */
  version: string;
  /** Path to the source .potx file (within private-assets/) */
  sourceAssetPath: string;
  /** SHA-256 hash of the source file for integrity checking */
  sourceHash?: string;
  /** Theme variant */
  theme?: "light" | "dark";
  /** Profile status */
  status: "active" | "deprecated" | "draft";
  /** Scenarios this template supports */
  supportedScenarios: string[];
  /** Available layout families mapped from the template */
  layoutFamilies: LayoutFamilyProfile[];
  /** Guidance-only slides/layouts to exclude from generation */
  excludedLayouts?: string[];
}

// ─── Template Registry ─────────────────────────────────────────────

export interface TemplateRegistry {
  /** Get a template profile by ID */
  getProfile(id: string): TemplateProfile | undefined;
  /** List profiles by artifact family */
  listByFamily(family: ArtifactFamily): TemplateProfile[];
  /** List all active profiles */
  listActive(): TemplateProfile[];
  /** Get layout map for a specific profile */
  getLayoutFamilies(profileId: string): LayoutFamilyProfile[];
}
