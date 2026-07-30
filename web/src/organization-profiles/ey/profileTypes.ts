/**
 * Organization Profile Types
 *
 * Shared interface for organization profiles across Preflight.
 */

export interface OrganizationProfile {
  /** Unique organization identifier */
  id: string;
  /** Display name */
  name: string;
  /** Reference to the brand policy set */
  brandPolicySetId: string;
  /** Reference to the inclusion policy set */
  inclusionPolicySetId: string;
  /** Reference to the accessibility policy set */
  accessibilityPolicySetId: string;
  /** Reference to the template registry */
  templateRegistryId: string;
  /** Default locale codes for this organization */
  localeDefaults: string[];
}
