/**
 * Outline Types
 *
 * Artifact-aware outline schemas. The outline is a skippable, editable
 * quality component — not a mandatory wizard step.
 */

import type { ArtifactFamily } from "@/src/core/project/types";

// ─── Slide Plan (for Slides artifact) ──────────────────────────────

export interface SlidePlan {
  /** Unique node identifier */
  id: string;
  /** Order position (1-based) */
  order: number;
  /** Purpose of this slide within the narrative */
  purpose: string;
  /** Proposed slide title (conclusion-style where appropriate) */
  title: string;
  /** Single key message for this slide */
  keyMessage: string;
  /** Content density level */
  density: "low" | "medium" | "high";
  /** Number of content blocks planned */
  contentBlocks: number;
  /** Visual intent description (optional) */
  visualIntent?: string;
  /** Recommended layout family (maps to template layout map) */
  recommendedLayoutFamily: string;
  /** Pacing role for color/visual rhythm */
  pacingRole: "expressive" | "neutral" | "data";
  /** Speaker notes intent (optional) */
  notesIntent?: string;
  /** Accessibility requirements for this slide */
  accessibilityRequirements: string[];
}

// ─── Document Section Plan (for Document artifact) ─────────────────

export interface DocumentSectionPlan {
  /** Unique node identifier */
  id: string;
  /** Section heading */
  heading: string;
  /** Heading level (2 = h2, 3 = h3) */
  headingLevel: number;
  /** Brief summary of section content */
  summary?: string;
  /** Estimated content length */
  estimatedLength: "short" | "medium" | "long";
  /** Nested subsection plans */
  subsections: DocumentSectionPlan[];
}

// ─── Message Section Plan (for Message artifact) ───────────────────

export interface MessageSectionPlan {
  /** Unique node identifier */
  id: string;
  /** Section type within the message structure */
  sectionType:
    | "subject"
    | "preheader"
    | "opening"
    | "keyDetails"
    | "action"
    | "participationSupport"
    | "closing";
  /** Section label for display */
  label: string;
  /** Brief content intent */
  contentIntent: string;
}

// ─── Generic Outline Node (union type) ─────────────────────────────

export type OutlineNode = SlidePlan | DocumentSectionPlan | MessageSectionPlan;

// ─── Artifact Outline (top-level container) ────────────────────────

export interface ArtifactOutline {
  /** Artifact family this outline belongs to */
  family: ArtifactFamily;
  /** Outline title */
  title: string;
  /** Ordered outline nodes */
  nodes: OutlineNode[];
  /** Whether the user has confirmed this outline */
  confirmed: boolean;
  /** Revision notes from conversational edits */
  revisionNotes?: string[];
}

// ─── Utility Functions ─────────────────────────────────────────────

export function isSlidePlan(node: OutlineNode): node is SlidePlan {
  return "keyMessage" in node && "pacingRole" in node;
}

export function isDocumentSectionPlan(
  node: OutlineNode,
): node is DocumentSectionPlan {
  return "headingLevel" in node && "estimatedLength" in node;
}

export function isMessageSectionPlan(
  node: OutlineNode,
): node is MessageSectionPlan {
  return "sectionType" in node && "contentIntent" in node;
}

export function reorderNodes<T extends { order?: number }>(
  nodes: T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  const result = [...nodes];
  const [moved] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, moved);
  return result.map((node, index) => ({
    ...node,
    ...(node.order !== undefined ? { order: index + 1 } : {}),
  }));
}
