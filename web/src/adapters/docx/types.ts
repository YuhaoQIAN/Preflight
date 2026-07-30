/**
 * DOCX Adapter Types (V1 placeholder)
 *
 * Document export to DOCX is planned for V1 but may land
 * slightly after the initial Slides PPTX implementation.
 * This interface is reserved for that adapter.
 */

import type { DocumentArtifact } from "@/src/core/deliverables/document";

export interface DOCXGenerationOptions {
  /** The document artifact to render */
  artifact: DocumentArtifact;
  /** Output directory */
  outputDir: string;
  /** Desired output filename (without extension) */
  outputName: string;
}

export interface DOCXGenerationResult {
  /** Path to the generated .docx file */
  filePath: string;
  /** File size in bytes */
  fileSizeBytes: number;
}

export interface DOCXAdapter {
  /** Generate a .docx file from a DocumentArtifact */
  generate(options: DOCXGenerationOptions): Promise<DOCXGenerationResult>;
}
