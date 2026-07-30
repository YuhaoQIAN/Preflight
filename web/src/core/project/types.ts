/**
 * Project Types
 *
 * Core domain types for the artifact project lifecycle:
 * request → outline → generation → validation → export.
 */

import type { MessageArtifact } from "@/src/core/deliverables/message";
import type { DocumentArtifact } from "@/src/core/deliverables/document";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";
import type { ArtifactOutline } from "@/src/core/outlines/types";
import type { ValidationReport } from "@/src/core/validation/types";

// ─── Artifact Family ───────────────────────────────────────────────

export type ArtifactFamily = "message" | "document" | "slides";

// ─── Uploaded Asset ────────────────────────────────────────────────

export interface UploadedAsset {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  /** Server-side storage path */
  storagePath?: string;
}

// ─── Artifact Request ──────────────────────────────────────────────

export interface ArtifactRequest {
  id: string;
  /** Inferred or user-selected artifact family */
  family?: ArtifactFamily;
  /** Scenario identifier (e.g., "training-invitation", "management-briefing") */
  scenario?: string;
  /** Raw user input (rough notes, AI draft, event info, etc.) */
  rawInput: string;
  /** Uploaded files */
  uploadedAssets: UploadedAsset[];
  /** Target audience */
  audience?: string;
  /** Output language */
  language?: string;
  /** Desired tone */
  tone?: string;
  /** Organization profile reference */
  organizationProfileId: string;
}

// ─── Generated Artifact (union type) ───────────────────────────────

export type GeneratedArtifact =
  | MessageArtifact
  | DocumentArtifact
  | SlidesArtifact;

// ─── Missing Field ─────────────────────────────────────────────────

export interface MissingField {
  id: string;
  /** Human-readable label (e.g., "Date and time") */
  label: string;
  /** Severity: blocking prevents export, warning shows advisory */
  severity: "blocking" | "warning";
  /** Location within the artifact (e.g., "slide:3:keyMessage") */
  artifactLocation: string;
  /** User-provided resolution value */
  value?: string;
  /** Suggested question to ask the user */
  suggestedQuestion?: string;
}

// ─── Revision Event ────────────────────────────────────────────────

export interface RevisionEvent {
  id: string;
  /** Timestamp of the revision */
  timestamp: string;
  /** Type of revision */
  type: "conversational" | "direct-edit" | "regenerate" | "structure-change";
  /** User's revision request (for conversational revisions) */
  request?: string;
  /** Summary of what changed */
  summary: string;
}

// ─── Artifact Project (top-level state container) ──────────────────

export interface ArtifactProject {
  id: string;
  /** The original request */
  request: ArtifactRequest;
  /** Current outline (null until generated) */
  outline: ArtifactOutline | null;
  /** Current generated artifact (null until generated) */
  artifact: GeneratedArtifact | null;
  /** Unresolved missing fields */
  missingFields: MissingField[];
  /** Latest validation report */
  validation: ValidationReport | null;
  /** History of revisions */
  revisionHistory: RevisionEvent[];
  /** Current workspace stage */
  stage: "intake" | "outline" | "preview" | "export";
}
