/**
 * Validation Types
 *
 * Structured validation system for pre-export quality checks.
 * Replaces the prototype's window.confirm and string-based placeholder warnings.
 */

// ─── Validation Issue ──────────────────────────────────────────────

export interface ValidationIssue {
  /** Unique issue identifier */
  id: string;
  /** Domain this issue belongs to */
  domain:
    | "fact"
    | "brand"
    | "accessibility"
    | "inclusion"
    | "layout"
    | "template"
    | "tone"
    | "overflow";
  /** Severity level */
  severity: "blocking" | "warning" | "advisory";
  /** Location within the artifact (e.g., "slide:5:title", "section:executiveSummary") */
  artifactLocation: string;
  /** Human-readable description of the issue */
  message: string;
  /** Whether an automatic fix is available */
  autoFixAvailable: boolean;
  /** The policy rule ID that triggered this issue */
  policyRuleId?: string;
}

// ─── Validation Report ─────────────────────────────────────────────

export interface ValidationReport {
  /** Overall validation status */
  status: "ready" | "needs-confirmation" | "blocked";
  /** All detected issues */
  issues: ValidationIssue[];
  /** Fixes that were automatically applied */
  appliedFixes: string[];
  /** Timestamp of the validation run */
  timestamp: string;
  /** Summary counts */
  summary: {
    blocking: number;
    warnings: number;
    advisories: number;
    autoFixed: number;
  };
}

// ─── Validator Interface ───────────────────────────────────────────

/**
 * A validator checks a specific aspect of an artifact and returns issues.
 * Each validator should be deterministic and testable in isolation.
 */
export interface Validator {
  /** Unique validator identifier */
  id: string;
  /** Domain this validator operates on */
  domain: ValidationIssue["domain"];
  /** Artifact families this validator applies to */
  scope: Array<"message" | "document" | "slides">;
  /** Execute validation and return issues */
  validate(context: ValidationContext): ValidationIssue[];
}

// ─── Validation Context ────────────────────────────────────────────

export interface ValidationContext {
  /** The artifact being validated */
  artifact: import("@/src/core/project/types").GeneratedArtifact;
  /** The outline that guided generation */
  outline: import("@/src/core/outlines/types").ArtifactOutline | null;
  /** Current missing fields */
  missingFields: import("@/src/core/project/types").MissingField[];
  /** Organization profile ID */
  organizationProfileId: string;
  /** Locale for region-specific rules */
  locale?: string;
}
