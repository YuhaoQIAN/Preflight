/**
 * EY Template Profiles
 *
 * Concrete template profile instances for EY Global Light and Dark .potx templates.
 * Layout families are based on the actual .potx layout extraction.
 *
 * Light template: 77 layouts (includes dark theme duplicates)
 * Dark template: 58 layouts
 *
 * Note: Many layouts appear in both light and dark theme variants.
 * The profile below maps the common layout families.
 */

import type { TemplateProfile, LayoutFamilyProfile } from "@/src/core/templates/types";

// ─── Common Layout Families ────────────────────────────────────────

/**
 * Core content layouts available in both Light and Dark templates.
 */
const coreLayoutFamilies: LayoutFamilyProfile[] = [
  {
    family: "Title and Content",
    sourceLayoutId: "layout-0",
    maxBlocks: 5,
    density: "medium",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Title Only",
    sourceLayoutId: "layout-15",
    maxBlocks: 1,
    density: "low",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Two Content",
    sourceLayoutId: "layout-11",
    maxBlocks: 6,
    density: "medium",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Three Content",
    sourceLayoutId: "layout-22",
    maxBlocks: 7,
    density: "high",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Four Content",
    sourceLayoutId: "layout-5",
    maxBlocks: 8,
    density: "high",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Content and Image",
    sourceLayoutId: "layout-44",
    maxBlocks: 7,
    density: "medium",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: true,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Key Numbers",
    sourceLayoutId: "layout-55",
    maxBlocks: 12,
    density: "high",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
];

/**
 * Expressive / title slide layouts.
 */
const expressiveLayoutFamilies: LayoutFamilyProfile[] = [
  {
    family: "Title Slide",
    sourceLayoutId: "layout-17",
    maxBlocks: 2,
    density: "low",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Title Slide Spectrum",
    sourceLayoutId: "layout-18",
    maxBlocks: 2,
    density: "low",
    background: "spectrum-frame",
    yellowHighlightLimit: 1,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Title Slide Frame Yellow",
    sourceLayoutId: "layout-20",
    maxBlocks: 2,
    density: "low",
    background: "spectrum-frame",
    yellowHighlightLimit: 1,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Section Header",
    sourceLayoutId: "layout-30",
    maxBlocks: 4,
    density: "low",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Key Statement",
    sourceLayoutId: "layout-39",
    maxBlocks: 3,
    density: "low",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
];

/**
 * Special purpose layouts (team, agenda, video, etc.)
 */
const specialLayoutFamilies: LayoutFamilyProfile[] = [
  {
    family: "Video and Caption",
    sourceLayoutId: "layout-12",
    maxBlocks: 5,
    density: "medium",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: true,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Quote and Full Image",
    sourceLayoutId: "layout-41",
    maxBlocks: 8,
    density: "low",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: true,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
  {
    family: "Contents",
    sourceLayoutId: "layout-37",
    maxBlocks: 5,
    density: "medium",
    background: "solid-white",
    yellowHighlightLimit: 0,
    supportsImages: false,
    requiresUniqueTitle: true,
    allowAdvancedTextColor: false,
    accessibility: {
      colorCannotBeSoleSignal: true,
      requiresReadingOrderCheck: true,
    },
    status: "supported",
  },
];

/**
 * Layouts to exclude from generation (guidance-only, boilerplate, team grid).
 */
const excludedLayouts = [
  "Blank",
  "Boilerplate",
  "Team",
  "Teams",
  "Agenda",
  "1_Content and Image", // guidance-only variant
];

// ─── Template Profile Instances ────────────────────────────────────

export const eyGlobalLightTemplate: TemplateProfile = {
  id: "ey-global-light-v2.5",
  organizationId: "ey",
  artifactFamily: "slides",
  name: "EY Global Widescreen Light",
  version: "2.5",
  sourceAssetPath: "private-assets/templates/ey/slides/light/EY_Global_Light_v2.5.potx",
  sourceHash: "BC09A5BD0265172DD973F0AFEEB7C5CF708F1ED111638052F5D865EEBD14D7BC",
  theme: "light",
  status: "active",
  supportedScenarios: [
    "training",
    "management-briefing",
    "project-update",
    "workshop",
    "leadership-briefing",
    "internal-sharing",
  ],
  layoutFamilies: [
    ...coreLayoutFamilies,
    ...expressiveLayoutFamilies,
    ...specialLayoutFamilies,
  ],
  excludedLayouts,
};

export const eyGlobalDarkTemplate: TemplateProfile = {
  id: "ey-global-dark-v2.5",
  organizationId: "ey",
  artifactFamily: "slides",
  name: "EY Global Widescreen Dark",
  version: "2.5",
  sourceAssetPath: "private-assets/templates/ey/slides/dark/EY_Global_Dark_v2.5.potx",
  sourceHash: "4263AF65D7468C18E18CBEBF314133AF70B18034E39DB4C356AAFCC4D5BD53B4",
  theme: "dark",
  status: "active",
  supportedScenarios: [
    "training",
    "management-briefing",
    "project-update",
    "workshop",
    "leadership-briefing",
    "internal-sharing",
  ],
  layoutFamilies: [
    ...coreLayoutFamilies.map((lf) => ({
      ...lf,
      background: "solid-dark" as const,
    })),
    ...expressiveLayoutFamilies.map((lf) => ({
      ...lf,
      background: (lf.background === "solid-white" ? "solid-dark" : lf.background) as LayoutFamilyProfile["background"],
    })),
    ...specialLayoutFamilies.map((lf) => ({
      ...lf,
      background: "solid-dark" as const,
    })),
  ],
  excludedLayouts,
};

/**
 * All EY template profiles.
 */
export const eyTemplateProfiles: TemplateProfile[] = [
  eyGlobalLightTemplate,
  eyGlobalDarkTemplate,
];
