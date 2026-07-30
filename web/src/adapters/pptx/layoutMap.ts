/**
 * Layout Map
 *
 * Maps SlidesArtifact layoutFamily names to actual .potx layout indices.
 * Based on deep inspection of EY Light v2.5 (77 layouts) and Dark v2.5 (58 layouts).
 *
 * The Light template includes guidance/instructional duplicates (indices 24+).
 * The Dark template contains only clean usable layouts.
 *
 * For each layout family, we store the preferred index per template variant.
 */

export interface LayoutMapping {
  /** Layout family name (matches GeneratedSlide.layoutFamily) */
  family: string;
  /** Layout index in the Light .potx (77 layouts, first 24 are clean) */
  lightIndex: number;
  /** Layout index in the Dark .potx (58 layouts, all clean) */
  darkIndex: number;
  /** Available placeholder types for this layout */
  placeholders: string[];
  /** Maximum text content blocks */
  maxBlocks: number;
  /** Whether this layout has picture support */
  hasPicture: boolean;
}

/**
 * Primary layout mappings for content generation.
 * These are the layouts most commonly used for programmatic filling.
 */
export const PRIMARY_LAYOUTS: LayoutMapping[] = [
  {
    family: "Title and Content",
    lightIndex: 0,
    darkIndex: 1,
    placeholders: ["title", "body"],
    maxBlocks: 5,
    hasPicture: false,
  },
  {
    family: "Title Only",
    lightIndex: 1,
    darkIndex: 9,
    placeholders: ["title"],
    maxBlocks: 1,
    hasPicture: false,
  },
  {
    family: "Two Content",
    lightIndex: 3,
    darkIndex: 2,
    placeholders: ["title", "body", "body"],
    maxBlocks: 6,
    hasPicture: false,
  },
  {
    family: "Three Content",
    lightIndex: 4,
    darkIndex: 3,
    placeholders: ["title", "body", "body", "body"],
    maxBlocks: 7,
    hasPicture: false,
  },
  {
    family: "Three Content with Highlight",
    lightIndex: 7,
    darkIndex: 4,
    placeholders: ["title", "body", "body", "body", "dgm"],
    maxBlocks: 7,
    hasPicture: false,
  },
  {
    family: "Four Content",
    lightIndex: 5,
    darkIndex: 14,
    placeholders: ["title", "body", "body", "body", "body"],
    maxBlocks: 8,
    hasPicture: false,
  },
  {
    family: "Content and Image",
    lightIndex: 8,
    darkIndex: 5,
    placeholders: ["title", "body", "pic"],
    maxBlocks: 4,
    hasPicture: true,
  },
  {
    family: "Key Numbers",
    lightIndex: 21,
    darkIndex: 6,
    placeholders: ["title", "body", "body", "body", "body", "body", "body"],
    maxBlocks: 12,
    hasPicture: false,
  },
];

/**
 * Expressive / title slide layouts.
 */
export const EXPRESSIVE_LAYOUTS: LayoutMapping[] = [
  {
    family: "Title Slide",
    lightIndex: 17,
    darkIndex: 25,
    placeholders: ["title", "subTitle", "body"],
    maxBlocks: 2,
    hasPicture: true,
  },
  {
    family: "Title Slide Spectrum",
    lightIndex: 18,
    darkIndex: 26,
    placeholders: ["title", "subTitle", "body"],
    maxBlocks: 2,
    hasPicture: true,
  },
  {
    family: "Title Slide Frame Yellow",
    lightIndex: 20,
    darkIndex: 28,
    placeholders: ["title", "subTitle", "body"],
    maxBlocks: 2,
    hasPicture: false,
  },
  {
    family: "Section Header",
    lightIndex: 19,
    darkIndex: 38,
    placeholders: ["title", "body"],
    maxBlocks: 4,
    hasPicture: true,
  },
  {
    family: "Key Statement",
    lightIndex: 22,
    darkIndex: 47,
    placeholders: ["body"],
    maxBlocks: 3,
    hasPicture: true,
  },
];

/**
 * Special purpose layouts.
 */
export const SPECIAL_LAYOUTS: LayoutMapping[] = [
  {
    family: "Video and Caption",
    lightIndex: 12,
    darkIndex: 7,
    placeholders: ["title", "media", "body"],
    maxBlocks: 3,
    hasPicture: false,
  },
  {
    family: "Quote and Full Image",
    lightIndex: 23,
    darkIndex: 49,
    placeholders: ["body", "body", "body", "body"],
    maxBlocks: 4,
    hasPicture: false,
  },
  {
    family: "Contents",
    lightIndex: 13,
    darkIndex: 45,
    placeholders: ["title", "body", "body"],
    maxBlocks: 5,
    hasPicture: true,
  },
  {
    family: "Eight Content",
    lightIndex: 6,
    darkIndex: 15,
    placeholders: ["title", "body", "body", "body", "body", "body", "body", "body", "body"],
    maxBlocks: 16,
    hasPicture: false,
  },
];

/**
 * Layouts to exclude (guidance-only, boilerplate, team grid, blank).
 */
export const EXCLUDED_LAYOUT_NAMES = new Set([
  "Blank",
  "Boilerplate",
  "Team",
  "Teams",
  "Agenda",
  "1_Content and Image", // guidance-only variant
  "Video", // media-only, not suitable for AI generation
]);

/**
 * All supported layout mappings combined.
 */
export const ALL_SUPPORTED_LAYOUTS: LayoutMapping[] = [
  ...PRIMARY_LAYOUTS,
  ...EXPRESSIVE_LAYOUTS,
  ...SPECIAL_LAYOUTS,
];

/**
 * Find the correct layout index for a given family name and theme.
 * Falls back to "Title and Content" (index 0 for Light, 1 for Dark) if not found.
 */
export function resolveLayoutIndex(
  layoutFamily: string,
  theme: "light" | "dark",
): number {
  const mapping = ALL_SUPPORTED_LAYOUTS.find(
    (m) => m.family.toLowerCase() === layoutFamily.toLowerCase(),
  );

  if (!mapping) {
    // Fallback to "Title and Content"
    return theme === "light" ? 0 : 1;
  }

  return theme === "light" ? mapping.lightIndex : mapping.darkIndex;
}

/**
 * Get layout mapping metadata for a given family name.
 */
export function getLayoutMapping(layoutFamily: string): LayoutMapping | undefined {
  return ALL_SUPPORTED_LAYOUTS.find(
    (m) => m.family.toLowerCase() === layoutFamily.toLowerCase(),
  );
}
