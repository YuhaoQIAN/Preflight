/**
 * EY Typography Configuration
 *
 * Font hierarchy per EY Brand Identity Guidelines.
 * Uses Noto Sans as the initial web-safe fallback.
 * Switch to EY Interstate when approved web font access is configured.
 */

export const eyTypography = {
  /** Primary brand typeface (requires approved access) */
  primary: "EY Interstate",
  /** Bold variant for statements and calls to action */
  primaryBold: "EY Interstate Bold",
  /** Quotes and standfirst paragraphs */
  serif: "Georgia Regular",
  /** Web and multilingual substitute */
  webFallback: "Noto Sans",
  /** Office-safe external fallback */
  officeFallback: "Arial",
  /** Chinese font fallback */
  chineseFallback: "Noto Sans SC",
} as const;

/**
 * Font stack for CSS usage:
 * "Noto Sans", "EY Interstate", Arial, "Noto Sans SC", sans-serif
 *
 * Note: EY Interstate is not yet available as a web font.
 * Use Noto Sans as the primary until approved access is configured.
 */
export const cssFontStack = `"Noto Sans", "EY Interstate", Arial, "Noto Sans SC", sans-serif`;

/**
 * Typography rules:
 *
 * - Never assume EY Interstate covers all required characters
 * - Test text metrics because fallback can change wrapping and overflow
 * - Keep language fallbacks in template and renderer configuration
 * - Segoe is for Power BI exception only
 */
