/**
 * Document Artifact Schema
 *
 * Represents a document deliverable: briefing note, one-page summary,
 * project update, guidance document, training handout, or management paper.
 */

export interface DocumentSection {
  /** Unique section identifier */
  id: string;
  /** Section heading (real heading hierarchy: h2, h3, etc.) */
  heading: string;
  /** Heading level (2 = h2, 3 = h3, etc.) */
  headingLevel: number;
  /** Section body content */
  content: string;
  /** Nested subsections */
  subsections: DocumentSection[];
  /** Whether this section contains unresolved placeholders */
  hasUnresolvedFields: boolean;
}

export interface StructuredTable {
  /** Table caption or title */
  caption?: string;
  /** Column headers — must be present for accessibility */
  headers: string[];
  /** Table rows */
  rows: string[][];
  /** Summary for screen readers */
  summary?: string;
}

export interface FigureBlock {
  /** Figure identifier */
  id: string;
  /** Figure caption */
  caption: string;
  /** Alt text or meaningful visual description */
  altText: string;
  /** Figure type */
  figureType: "chart" | "diagram" | "image" | "infographic";
  /** Whether the figure relies on color alone to convey meaning */
  colorOnlyRisk: boolean;
}

export interface ActionItem {
  /** Action description */
  description: string;
  /** Owner or responsible party (may be placeholder) */
  owner?: string;
  /** Due date (may be placeholder) */
  dueDate?: string;
  /** Current status */
  status: "pending" | "in-progress" | "completed" | "placeholder";
  /** Priority level */
  priority: "high" | "medium" | "low";
}

export interface DocumentArtifact {
  kind: "document";

  /** Document title — decision-oriented */
  title: string;

  /** Executive summary (3-5 lines) */
  executiveSummary?: string;

  /** Ordered document sections with real heading hierarchy */
  sections: DocumentSection[];

  /** Structured tables with proper headers */
  tables?: StructuredTable[];

  /** Figures with alt text and descriptions */
  figures?: FigureBlock[];

  /** Actions, decisions, and next steps */
  actions?: ActionItem[];

  /** Primary scenario for this document */
  scenario?: string;
}
