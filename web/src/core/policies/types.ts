/**
 * Policy Types
 *
 * Executable policy rules for brand, inclusion, accessibility, tone,
 * and artifact-specific validation. Policies exist outside prompts —
 * they are structured, testable, and selectable by context.
 */

// ─── Policy Rule ───────────────────────────────────────────────────

export interface PolicyRule {
  /** Unique rule identifier (e.g., "brand-yellow-highlight-only") */
  id: string;
  /** Policy domain */
  domain: "brand" | "inclusion" | "accessibility" | "tone" | "artifact";
  /** Which artifact families and UI this rule applies to */
  scope: Array<"message" | "document" | "slides" | "ui">;
  /** Geographic or organizational region (optional) */
  region?: "global" | "US" | "GreaterChina" | string;
  /** Severity: hard rules block export, warnings show advisory, advisories are informational */
  severity: "hard" | "warning" | "advisory";
  /** Human-readable description of the rule */
  description: string;
  /** Why this rule exists (for user-facing explanations) */
  rationale?: string;
  /** Validator function identifier (maps to a registered Validator) */
  validator?: string;
  /** Auto-fix function identifier (maps to a registered fixer) */
  autofix?: string;
  /** Source document or guideline this rule derives from */
  source: string;
}

// ─── Policy Set ────────────────────────────────────────────────────

export interface PolicySet {
  /** Policy set identifier */
  id: string;
  /** Organization this set belongs to */
  organizationId: string;
  /** Policy domain */
  domain: PolicyRule["domain"];
  /** All rules in this set */
  rules: PolicyRule[];
  /** Version for tracking updates */
  version: string;
}

// ─── Policy Selection Context ──────────────────────────────────────

export interface PolicySelectionContext {
  /** Organization profile ID */
  organizationProfileId: string;
  /** Artifact family being generated */
  artifactFamily: import("@/src/core/project/types").ArtifactFamily;
  /** Locale or region */
  locale?: string;
  /** Scenario identifier */
  scenario?: string;
}

// ─── Policy Constraint (for AI prompt injection) ───────────────────

export interface PolicyConstraint {
  /** The policy rule this constraint derives from */
  ruleId: string;
  /** Natural language instruction for the AI provider */
  instruction: string;
  /** Whether this is a hard constraint (must follow) or soft (should follow) */
  strictness: "hard" | "soft";
}
