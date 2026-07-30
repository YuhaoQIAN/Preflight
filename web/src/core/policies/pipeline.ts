/**
 * Policy Pipeline
 *
 * Central orchestrator for the policy system:
 * 1. Select applicable rules by organization, artifact, locale, and scenario
 * 2. Convert rules to generation constraints (for AI prompt injection)
 * 3. Run deterministic validators
 * 4. Apply safe auto-fixes
 * 5. Return warnings requiring human judgment
 */

import type { PolicyRule, PolicyConstraint, PolicySelectionContext } from "@/src/core/policies/types";
import type { ValidationIssue, ValidationReport, Validator, ValidationContext } from "@/src/core/validation/types";
import type { GeneratedArtifact, MissingField } from "@/src/core/project/types";
import type { ArtifactOutline } from "@/src/core/outlines/types";

// ─── Policy Registry ───────────────────────────────────────────────

/** All registered policy rules, indexed by ID */
const policyRuleRegistry = new Map<string, PolicyRule>();

/** All registered validators, indexed by ID */
const validatorRegistry = new Map<string, Validator>();

export function registerPolicyRule(rule: PolicyRule): void {
  policyRuleRegistry.set(rule.id, rule);
}

export function registerValidator(validator: Validator): void {
  validatorRegistry.set(validator.id, validator);
}

export function getPolicyRule(id: string): PolicyRule | undefined {
  return policyRuleRegistry.get(id);
}

export function getAllPolicyRules(): PolicyRule[] {
  return Array.from(policyRuleRegistry.values());
}

// ─── Step 1: Select Applicable Policies ────────────────────────────

export function selectPolicies(context: PolicySelectionContext): PolicyRule[] {
  const allRules = getAllPolicyRules();

  return allRules.filter((rule) => {
    // Check scope: does this rule apply to the artifact family?
    if (!rule.scope.includes(context.artifactFamily)) {
      return false;
    }

    // Check region: if rule is region-specific, does it match?
    if (rule.region && rule.region !== "global" && rule.region !== context.locale) {
      return false;
    }

    return true;
  });
}

// ─── Step 2: Convert Rules to Generation Constraints ───────────────

export function rulesToConstraints(rules: PolicyRule[]): PolicyConstraint[] {
  return rules.map((rule) => ({
    ruleId: rule.id,
    instruction: rule.description,
    strictness: rule.severity === "hard" ? "hard" : "soft",
  }));
}

// ─── Step 3: Run Validators ────────────────────────────────────────

export function runValidators(context: ValidationContext): ValidationIssue[] {
  const allValidators = Array.from(validatorRegistry.values());
  const artifactKind = context.artifact.kind;

  const applicableValidators = allValidators.filter(
    (v) => v.scope.includes(artifactKind),
  );

  const issues: ValidationIssue[] = [];
  for (const validator of applicableValidators) {
    const validatorIssues = validator.validate(context);
    issues.push(...validatorIssues);
  }

  return issues;
}

// ─── Step 4: Apply Auto-fixes ──────────────────────────────────────

export interface AutoFixResult {
  fixedIssues: string[];
  modifiedArtifact: GeneratedArtifact;
}

/**
 * Apply safe auto-fixes for issues that have autoFixAvailable=true.
 * Returns the list of fixed issue IDs and the potentially modified artifact.
 *
 * V1 implementation: no auto-fixes are applied yet. This is a placeholder
 * for the auto-fix system to be built in a later phase.
 */
export function applyAutoFixes(
  issues: ValidationIssue[],
  artifact: GeneratedArtifact,
): AutoFixResult {
  // V1: no auto-fixes implemented yet
  return {
    fixedIssues: [],
    modifiedArtifact: artifact,
  };
}

// ─── Step 5: Generate Validation Report ────────────────────────────

export function generateReport(
  issues: ValidationIssue[],
  appliedFixes: string[],
): ValidationReport {
  const blocking = issues.filter((i) => i.severity === "blocking").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;
  const advisories = issues.filter((i) => i.severity === "advisory").length;

  let status: ValidationReport["status"];
  if (blocking > 0) {
    status = "blocked";
  } else if (warnings > 0) {
    status = "needs-confirmation";
  } else {
    status = "ready";
  }

  return {
    status,
    issues,
    appliedFixes,
    timestamp: new Date().toISOString(),
    summary: {
      blocking,
      warnings,
      advisories,
      autoFixed: appliedFixes.length,
    },
  };
}

// ─── Full Pipeline ─────────────────────────────────────────────────

export function runPolicyPipeline(
  artifact: GeneratedArtifact,
  outline: ArtifactOutline | null,
  missingFields: MissingField[],
  organizationProfileId: string,
  locale?: string,
): ValidationReport {
  // 1. Select applicable policies and build generation constraints
  const applicableRules = selectPolicies({
    organizationProfileId,
    artifactFamily: artifact.kind,
    locale,
  });

  // Constraints available for AI prompt injection (used in Phase 4)
  void rulesToConstraints(applicableRules);

  // 2. Build validation context
  const context: ValidationContext = {
    artifact,
    outline,
    missingFields,
    organizationProfileId,
    locale,
  };

  // 3. Run all applicable validators
  const issues = runValidators(context);

  // 4. Apply auto-fixes
  const fixResult = applyAutoFixes(issues, artifact);

  // 5. Generate report
  return generateReport(issues, fixResult.fixedIssues);
}
