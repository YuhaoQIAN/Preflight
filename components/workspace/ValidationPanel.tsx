"use client";

import type { ValidationReport } from "@/src/core/validation/types";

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

/** Convert internal artifact paths to human-readable labels. */
function humanReadableLocation(location: string): string {
  if (!location) return "";
  // slide:N:block[M]:bullet[K] → Slide N, bullet K
  const slideMatch = location.match(/^slide:(\d+)(?::block\[\d+\])?(?::bullet\[(\d+)\])?/);
  if (slideMatch) {
    const slideNum = parseInt(slideMatch[1], 10);
    const bullet = slideMatch[2] ? parseInt(slideMatch[2], 10) + 1 : null;
    return bullet ? `Slide ${slideNum} · Bullet ${bullet}` : `Slide ${slideNum}`;
  }
  // slide:N:block[M]:content → Slide N
  const slideBlock = location.match(/^slide:(\d+)/);
  if (slideBlock) return `Slide ${slideBlock[1]}`;
  // message:section:TYPE → Message · Section
  const msgMatch = location.match(/^message:section:(\w+)/);
  if (msgMatch) return `Message · ${msgMatch[1].charAt(0).toUpperCase() + msgMatch[1].slice(1)}`;
  // document:section:NAME → Document · Section
  const docMatch = location.match(/^document:section:([^:]+)/);
  if (docMatch) return `Document · ${docMatch[1]}`;
  return location;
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

      <div className="max-h-64 overflow-y-auto p-3">
        <div className="space-y-2">
          {report.issues.map((issue) => (
            <div
              key={issue.id}
              className={`rounded-lg border p-3 text-sm ${severityStyles[issue.severity]}`}
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase">
                  {severityLabels[issue.severity]}
                </span>
                <span className="text-[10px] font-medium opacity-70">
                  {humanReadableLocation(issue.artifactLocation)}
                </span>
              </div>
              <p className="text-xs leading-relaxed">{issue.message}</p>
            </div>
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
