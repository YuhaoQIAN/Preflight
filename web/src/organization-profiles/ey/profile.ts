/**
 * EY Organization Profile
 *
 * Central configuration for EY as an organization within Preflight.
 * References brand, inclusion, and accessibility policy sets.
 */

import type { OrganizationProfile } from "./profileTypes";

export const eyOrganizationProfile: OrganizationProfile = {
  id: "ey",
  name: "Ernst & Young",
  brandPolicySetId: "ey-brand-v1",
  inclusionPolicySetId: "ey-inclusion-v1",
  accessibilityPolicySetId: "ey-accessibility-v1",
  templateRegistryId: "ey-templates-v1",
  localeDefaults: ["en", "zh"],
};

/**
 * EY Brand Identity Rules Summary:
 *
 * - EY is a Yellow brand
 * - Current tagline: "Shape the future with confidence"
 * - Default logo: center-stacked EY logo with current tagline
 * - EY Panel was retired — must not be used
 * - Pride logo variants are optional campaign profiles, never auto-applied
 * - Never redraw, recolor, distort, animate, or regenerate the EY logo with AI
 */
