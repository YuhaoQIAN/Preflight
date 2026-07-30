/**
 * Slides Artifact Schema
 *
 * Represents a slide deck deliverable: training deck, management update,
 * internal sharing, workshop, project update, or leadership briefing.
 */

export interface SlideBlock {
  /** Block type */
  blockType: "text" | "bullets" | "keyNumbers" | "image" | "chart" | "table" | "quote";
  /** Block content (text, bullet list, data reference, etc.) */
  content: string;
  /** For bullets: individual bullet items */
  bulletItems?: string[];
  /** For key numbers: structured number + label pairs */
  keyNumbers?: Array<{ value: string; label: string }>;
  /** Alt text for meaningful visuals */
  altText?: string;
}

export interface AltTextItem {
  /** Reference to the visual element */
  elementId: string;
  /** Description of the visual element */
  description: string;
  /** Whether this is purely decorative */
  isDecorative: boolean;
}

export interface GeneratedSlide {
  /** Unique slide identifier */
  id: string;
  /** Slide order position (1-based) */
  order: number;
  /** Layout family mapped from template profile */
  layoutFamily: string;
  /** Source layout ID from the .potx template */
  sourceLayoutId?: string;
  /** Slide title — must be unique and meaningful */
  title: string;
  /** Single key message for this slide */
  keyMessage: string;
  /** Content blocks within the slide */
  blocks: SlideBlock[];
  /** Speaker notes */
  speakerNotes?: string;
  /** Alt text items for meaningful visuals */
  altTextItems: AltTextItem[];
  /** Pacing role for color/visual planning */
  pacingRole: "expressive" | "neutral" | "data";
  /** Content density level */
  density: "low" | "medium" | "high";
  /** Whether this slide has unresolved content */
  hasUnresolvedFields: boolean;
}

export interface SlidesArtifact {
  kind: "slides";

  /** Deck title */
  title: string;

  /** Template profile ID used for generation */
  templateProfileId: string;

  /** Light or dark theme */
  theme: "light" | "dark";

  /** Ordered slide list */
  slides: GeneratedSlide[];

  /** Path to the generated PPTX file (after export) */
  exportPath?: string;

  /** Primary scenario for this deck */
  scenario?: string;
}
