"use client";

import { useState } from "react";
import { usePreflightStore } from "@/src/store/preflightStore";
import type { ValidationReport, ValidationIssue } from "@/src/core/validation/types";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";

const severityStyles = {
  blocking: "border-danger/30 bg-danger-bg text-danger",
  warning: "border-warning/30 bg-warning-bg text-warning",
  advisory: "border-info/30 bg-info-bg text-info",
};

const severityLabels = {
  blocking: "Block",
  warning: "Warn",
  advisory: "Info",
};

/** Resolve a human-readable location label, including the slide's actual title. */
function humanReadableLocation(
  location: string,
  artifact?: {
    kind: string;
    slides?: SlidesArtifact["slides"];
    sections?: Array<{ heading?: string; sectionType?: string }>;
  },
): string {
  if (!location) return "";

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  // Slides: slide:N[:block[B]][:bullet[U]]
  const slideMatch = location.match(/^slide:(\d+)(?::block\[\d+\])?(?::bullet\[(\d+)\])?/);
  if (slideMatch) {
    const slideNum = parseInt(slideMatch[1], 10);
    const slideTitle =
      artifact?.kind === "slides"
        ? artifact.slides?.find((s) => s.order === slideNum)?.title
        : undefined;
    const name = slideTitle ? `"${slideTitle}"` : "";
    const bullet = slideMatch[2] ? parseInt(slideMatch[2], 10) + 1 : null;
    const parts = [`Slide ${slideNum}`, name, bullet ? `Bullet ${bullet}` : null].filter(Boolean);
    return parts.join(" · ");
  }

  // Message: message:section:TYPE (named section type)
  const msgTypeMatch = location.match(/^message:section:([^:]+)/);
  if (msgTypeMatch) return `Message · ${cap(msgTypeMatch[1])} section`;

  // Message: message:section[N]:field (indexed section)
  const msgIdxMatch = location.match(/^message:section\[(\d+)\]/);
  if (msgIdxMatch) {
    const idx = parseInt(msgIdxMatch[1], 10);
    const sectionType = artifact?.sections?.[idx]?.sectionType;
    return sectionType
      ? `Message · ${cap(sectionType)} section`
      : `Message · Section ${idx + 1}`;
  }

  // Document: document:section:NAME (named heading)
  const docNameMatch = location.match(/^document:section:([^:]+)/);
  if (docNameMatch) return `Document · "${docNameMatch[1].trim()}" section`;

  // Document: document:section[N]:field (indexed section)
  const docIdxMatch = location.match(/^document:section\[(\d+)\](?::(.+))?/);
  if (docIdxMatch) {
    const idx = parseInt(docIdxMatch[1], 10);
    const trailing = docIdxMatch[2]?.trim();
    // Prefer the real heading from the artifact; fall back to the trailing text
    // unless it is only a field descriptor (heading/body/content).
    const fromArtifact = artifact?.sections?.[idx]?.heading;
    const isFieldDescriptor = !!trailing && /^(heading|body|content)$/i.test(trailing);
    const heading = fromArtifact ?? (isFieldDescriptor ? undefined : trailing);
    return heading
      ? `Document · "${heading}" section`
      : `Document · Section ${idx + 1}`;
  }

  return location;
}

/** Why this issue blocks or warns, in plain language. */
function impactExplanation(issue: ValidationIssue): string {
  if (issue.severity === "blocking") {
    if (issue.domain === "fact") {
      return "Export is blocked until this information is provided — Preflight never invents facts.";
    }
    return "Export is blocked until this issue is fixed.";
  }
  if (issue.severity === "warning") {
    return "Does not block export, but should be reviewed before sending.";
  }
  return "Suggestion for improvement.";
}

function IssueCard({ issue }: { issue: ValidationIssue }) {
  const { project, resolveMissingField } = usePreflightStore();
  const [value, setValue] = useState("");

  // Find the missing field tied to this issue (missing-fact-<fieldId>)
  const tiedField = issue.id.startsWith("missing-fact-")
    ? project?.missingFields.find((f) => issue.id === `missing-fact-${f.id}` && !f.value)
    : undefined;

  function handleResolve() {
    if (tiedField && value.trim()) {
      resolveMissingField(tiedField.id, value.trim());
    }
  }

  return (
    <div className={`rounded-lg border p-3 text-sm ${severityStyles[issue.severity]}`}>
      <div className="mb-1 flex items-center gap-2">
        <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase">
          {severityLabels[issue.severity]}
        </span>
        <span className="text-[10px] font-medium opacity-70">
          {humanReadableLocation(issue.artifactLocation, project?.artifact ?? undefined)}
        </span>
      </div>

      {/* What is wrong / missing */}
      <p className="text-xs leading-relaxed">{issue.message}</p>

      {/* Why it matters */}
      <p className="mt-1 text-[10px] italic opacity-60">{impactExplanation(issue)}</p>

      {/* Inline resolution action for missing facts */}
      {tiedField && (
        <div className="mt-2 flex gap-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleResolve()}
            placeholder={tiedField.suggestedQuestion ?? "Enter value..."}
            className="flex-1 rounded-md border border-current/20 bg-background/80 px-2 py-1 text-[11px] text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-current/40"
            aria-label={`Resolve: ${tiedField.label}`}
          />
          <button
            type="button"
            onClick={handleResolve}
            disabled={!value.trim()}
            className="rounded-md bg-accent px-2.5 py-1 text-[10px] font-semibold text-accent-fg transition-opacity hover:brightness-95 disabled:opacity-40"
          >
            Resolve
          </button>
        </div>
      )}

      {/* Technical path — developer details only */}
      <details className="mt-1.5">
        <summary className="cursor-pointer text-[9px] opacity-40 hover:opacity-70">
          Technical details
        </summary>
        <code className="mt-0.5 block rounded bg-background/60 px-1.5 py-0.5 text-[9px] opacity-60">
          {issue.artifactLocation} · {issue.id}
          {issue.policyRuleId ? ` · ${issue.policyRuleId}` : ""}
        </code>
      </details>
    </div>
  );
}

export function ValidationPanel({ report }: { report: ValidationReport }) {
  const { summary, status } = report;

  return (
    <div className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm">
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-3">
        <h3 className="text-sm font-semibold">Quality Check</h3>
        <div className="flex gap-1.5 text-[10px]">
          {summary.blocking > 0 && (
            <span className="rounded-full bg-danger/10 px-2 py-0.5 font-semibold text-danger">
              {summary.blocking} blocking
            </span>
          )}
          {summary.warnings > 0 && (
            <span className="rounded-full bg-warning/10 px-2 py-0.5 font-semibold text-warning">
              {summary.warnings} warnings
            </span>
          )}
          {summary.advisories > 0 && (
            <span className="rounded-full bg-info/10 px-2 py-0.5 font-semibold text-info">
              {summary.advisories} advisories
            </span>
          )}
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto p-3">
        <div className="space-y-2">
          {report.issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </div>

      {status === "ready" && summary.blocking === 0 && summary.warnings === 0 && (
        <div className="border-t border-surface-border px-5 py-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-success">
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Ready for export
          </p>
        </div>
      )}
    </div>
  );
}
