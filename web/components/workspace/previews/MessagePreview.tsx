"use client";

import type { MessageArtifact } from "@/src/core/deliverables/message";

export function MessagePreview({ artifact }: { artifact: MessageArtifact }) {
  return (
    <div className="space-y-4">
      {artifact.subject && (
        <div className="rounded-lg bg-accent/10 p-3">
          <p className="text-[10px] uppercase tracking-wide text-muted">Subject</p>
          <p className="text-sm font-semibold">{artifact.subject}</p>
        </div>
      )}

      {artifact.preheader && (
        <div className="border-l-2 border-accent pl-3">
          <p className="text-[10px] uppercase tracking-wide text-muted">Preview</p>
          <p className="text-xs text-muted">{artifact.preheader}</p>
        </div>
      )}

      <div className="space-y-3">
        {artifact.sections.map((section, i) => (
          <div key={i} className="rounded-lg border border-surface-border p-3">
            {section.heading && (
              <p className="mb-1 text-xs font-semibold text-foreground">{section.heading}</p>
            )}
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{section.content}</p>
            {section.hasUnresolvedFields && (
              <span className="mt-2 inline-block rounded bg-warning/10 px-1.5 py-0.5 text-[10px] font-medium text-warning">
                Has unresolved fields
              </span>
            )}
          </div>
        ))}
      </div>

      {artifact.links.length > 0 && (
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-wide text-muted">Links</p>
          <div className="space-y-1">
            {artifact.links.map((link, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className={link.isPlaceholder ? "text-warning" : "text-info"}>
                  {link.label}
                </span>
                {link.isPlaceholder && (
                  <span className="rounded bg-warning/10 px-1 py-0.5 text-[9px] text-warning">
                    placeholder
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {artifact.participationSupport && (
        <div className="rounded-lg border border-info/20 bg-info/5 p-3 text-xs text-info">
          {artifact.participationSupport}
        </div>
      )}
    </div>
  );
}
