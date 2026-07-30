/**
 * EY Brand Color Tokens
 *
 * Primary color tokens derived from EY Brand Identity Guidelines.
 * Verify actual values from the .potx theme before using in production.
 * Do not introduce arbitrary colors.
 */

export const eyBrandColors = {
  /** EY Yellow — primary brand accent. Use to highlight, not to decorate. */
  eyYellow: "#FFE600",
  /** White — primary background */
  white: "#FFFFFF",
  /** Off-white — secondary background */
  offWhite: "#F6F6FA",
  /** Gray 01 — secondary text, muted elements */
  gray01: "#747480",
  /** Gray 02 — borders, dividers */
  gray02: "#C4C4CD",
  /** Off-black — primary text */
  offBlack: "#2E2E38",
  /** Confident black — digital design primary dark */
  confidentBlack: "#1A1A24",
} as const;

/** Dark theme background (for dark template variant) */
export const eyDarkBackground = "#1A1A24";

/**
 * Color usage rules:
 *
 * - EY Yellow is for emphasis, not decoration
 * - Do not use yellow text on white background (contrast failure)
 * - Do not use multiple competing yellow highlights
 * - Content-heavy areas should use solid-fill backgrounds
 * - Spectrum colors must not be used independently (except EY Yellow)
 * - Advanced palette colors must not be applied to titles or body text
 * - Never communicate meaning through color alone
 */
export type EyBrandColor = keyof typeof eyBrandColors;
