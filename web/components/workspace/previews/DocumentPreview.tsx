"use client";

import type { DocumentArtifact } from "@/src/core/deliverables/document";

export function DocumentPreview({ artifact }: { artifact: DocumentArtifact }) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold">{artifact.title}</h3>

      {artifact.executiveSummary && (
        <div className="rounded-lg border-l-4 border-accent bg-surface-hover p-4">
          <p className="mb-1 text-[10px] uppercase tracking-wide text-muted font-medium">Executive Summary</p>
          <p className="text-sm leading-relaxed">{artifact.executiveSummary}</p>
        </div>
      )}

      <div className="space-y-4">
        {artifact.sections.map((section, i) => (
          <DocumentSectionView key={i} section={section} depth={0} />
        ))}
      </div>

      {artifact.tables && artifact.tables.length > 0 && (
        <div className="space-y-3">
          {artifact.tables.map((table, i) => (
            <div key={i} className="rounded-lg border border-surface-border overflow-hidden">
              {table.caption && (
                <p className="bg-surface-hover px-3 py-2 text-xs font-medium">{table.caption}</p>
              )}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-border bg-surface-hover">
                    {table.headers.map((h, j) => (
                      <th key={j} className="px-3 py-2 text-left text-xs font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, ri) => (
                    <tr key={ri} className="border-b border-surface-border last:border-0">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2 text-xs">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {artifact.actions && artifact.actions.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Action Items</p>
          <div className="space-y-2">
            {artifact.actions.map((action, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-surface-border p-3">
                <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                  action.priority === "high" ? "bg-danger" :
                  action.priority === "medium" ? "bg-warning" : "bg-success"
                }`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{action.description}</p>
                  <div className="mt-1 flex gap-3 text-[10px] text-muted">
                    {action.owner && <span>Owner: {action.owner}</span>}
                    {action.dueDate && <span>Due: {action.dueDate}</span>}
                    <span className={`font-medium ${action.status === "pending" ? "text-warning" : "text-success"}`}>
                      {action.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DocumentSectionView({ section, depth }: { section: DocumentArtifact["sections"][0]; depth: number }) {
  const headingSizes = ["text-lg", "text-base", "text-sm"];
  const headingSize = headingSizes[Math.min(section.headingLevel - 2, headingSizes.length - 1)];

  return (
    <div className={depth > 0 ? "ml-4 border-l border-surface-border pl-4" : ""}>
      <h4 className={`${headingSize} font-semibold`}>{section.heading}</h4>
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{section.content}</p>
      {section.hasUnresolvedFields && (
        <span className="mt-1 inline-block rounded bg-warning/10 px-1.5 py-0.5 text-[10px] font-medium text-warning">
          Unresolved
        </span>
      )}
      {section.subsections.map((sub, i) => (
        <DocumentSectionView key={i} section={sub} depth={depth + 1} />
      ))}
    </div>
  );
}
