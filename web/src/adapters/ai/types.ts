/**
 * AI Adapter Types
 *
 * Provider-independent AI service layer.
 * AI provider should return validated structured data, not arbitrary markdown.
 * No AI credentials in client code.
 */

import type {
  ArtifactFamily,
  ArtifactRequest,
  GeneratedArtifact,
  MissingField,
} from "@/src/core/project/types";
import type { ArtifactOutline } from "@/src/core/outlines/types";
import type { PolicyConstraint } from "@/src/core/policies/types";

// ─── Inferred Request ──────────────────────────────────────────────

export interface InferredRequest {
  /** Inferred artifact family */
  family: ArtifactFamily;
  /** Inferred scenario */
  scenario?: string;
  /** Inferred audience */
  audience?: string;
  /** Inferred language */
  language?: string;
  /** Confidence score (0-1) */
  confidence: number;
}

// ─── Outline Generation Input ──────────────────────────────────────

export interface OutlineGenerationInput {
  /** The artifact request */
  request: ArtifactRequest;
  /** Policy constraints to inject into generation */
  constraints: PolicyConstraint[];
}

// ─── Artifact Generation Input ─────────────────────────────────────

export interface ArtifactGenerationInput {
  /** The artifact request */
  request: ArtifactRequest;
  /** Confirmed outline */
  outline: ArtifactOutline;
  /** Template profile ID to use */
  templateProfileId?: string;
  /** Policy constraints to inject into generation */
  constraints: PolicyConstraint[];
}

// ─── Revision Input ────────────────────────────────────────────────

export interface RevisionInput {
  /** Current artifact */
  artifact: GeneratedArtifact;
  /** User's revision request */
  request: string;
  /** Confirmed outline (may be updated) */
  outline: ArtifactOutline;
  /** Policy constraints */
  constraints: PolicyConstraint[];
}

// ─── Generated Artifact Patch ──────────────────────────────────────

export interface GeneratedArtifactPatch {
  /** Updated artifact (full or partial) */
  artifact: GeneratedArtifact;
  /** Updated outline (if structure changed) */
  outline?: ArtifactOutline;
  /** Updated missing fields */
  missingFields?: MissingField[];
}

// ─── Alt Text Generation ───────────────────────────────────────────

export interface AltTextGenerationInput {
  /** Description of the visual element */
  visualDescription: string;
  /** Context within the artifact */
  context: string;
  /** Language for the alt text */
  language: string;
}

export interface AltTextResult {
  /** Generated alt text */
  altText: string;
  /** Whether the visual is determined to be decorative */
  isDecorative: boolean;
}

// ─── AI Provider Interface ───────────────────────────────────────────

export interface AIProvider {
  /** Infer the artifact family and scenario from raw input */
  inferRequest(input: ArtifactRequest): Promise<InferredRequest>;
  /** Generate a structured outline */
  generateOutline(input: OutlineGenerationInput): Promise<ArtifactOutline>;
  /** Generate the full artifact from outline */
  generateArtifact(input: ArtifactGenerationInput): Promise<{
    artifact: GeneratedArtifact;
    missingFields: MissingField[];
  }>;
  /** Revise an existing artifact based on conversational input */
  reviseArtifact(input: RevisionInput): Promise<GeneratedArtifactPatch>;
  /** Generate alt text for a visual element */
  generateAltText(input: AltTextGenerationInput): Promise<AltTextResult>;
}
