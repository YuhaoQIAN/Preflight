/**
 * PPTX Adapter Types
 *
 * The source .potx files are immutable. The adapter:
 * 1. Copies source template to a temporary working location
 * 2. Creates a new presentation based on the template
 * 3. Selects mapped layouts
 * 4. Populates native placeholders where possible
 * 5. Preserves master graphics, footer, logo, and theme
 * 6. Adds notes and alt text where supported
 * 7. Saves as .pptx (never overwrites .potx)
 */

import type { SlidesArtifact } from "@/src/core/deliverables/slides";
import type { TemplateProfile } from "@/src/core/templates/types";

export interface PPTXGenerationOptions {
  /** The slides artifact to render */
  artifact: SlidesArtifact;
  /** Template profile to use */
  templateProfile: TemplateProfile;
  /** Output directory for the generated .pptx */
  outputDir: string;
  /** Desired output filename (without extension) */
  outputName: string;
}

export interface PPTXGenerationResult {
  /** Path to the generated .pptx file */
  filePath: string;
  /** File size in bytes */
  fileSizeBytes: number;
  /** Number of slides generated */
  slideCount: number;
  /** Warnings encountered during generation */
  warnings: string[];
}

export interface PPTXAdapter {
  /** Generate a .pptx file from a SlidesArtifact */
  generate(options: PPTXGenerationOptions): Promise<PPTXGenerationResult>;
  /** Verify that the source .potx has not been modified */
  verifySourceIntegrity(templateProfile: TemplateProfile): Promise<boolean>;
}
