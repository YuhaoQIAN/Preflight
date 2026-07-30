/**
 * Validation Runner
 *
 * High-level runner that orchestrates the full validation pipeline
 * for a given artifact project. This is the primary entry point
 * for the UI and API routes.
 */

import type { ArtifactProject } from "@/src/core/project/types";
import type { ValidationReport } from "@/src/core/validation/types";
import { runPolicyPipeline } from "@/src/core/policies/pipeline";

/**
 * Run full validation for an artifact project.
 *
 * @param project - The current artifact project state
 * @returns A validation report with all issues, fixes, and summary
 */
export function runValidation(project: ArtifactProject): ValidationReport {
  if (!project.artifact) {
    // No artifact to validate yet
    return {
      status: "ready",
      issues: [],
      appliedFixes: [],
      timestamp: new Date().toISOString(),
      summary: {
        blocking: 0,
        warnings: 0,
        advisories: 0,
        autoFixed: 0,
      },
    };
  }

  return runPolicyPipeline(
    project.artifact,
    project.outline,
    project.missingFields,
    project.request.organizationProfileId,
    project.request.language,
  );
}

/**
 * Check if a project is ready for export based on validation status.
 */
export function isReadyForExport(report: ValidationReport): boolean {
  return report.status === "ready" || report.status === "needs-confirmation";
}

/**
 * Get a human-readable summary of the validation status.
 */
export function summarizeReport(report: ValidationReport): string {
  const { summary, status } = report;

  if (status === "ready") {
    if (summary.advisories > 0) {
      return `Ready with ${summary.advisories} advisory note(s).`;
    }
    return "Ready for export. No issues found.";
  }

  if (status === "needs-confirmation") {
    return `${summary.warnings} warning(s) need your review before export.`;
  }

  // blocked
  return `${summary.blocking} issue(s) must be resolved before export. ${summary.warnings} additional warning(s).`;
}
