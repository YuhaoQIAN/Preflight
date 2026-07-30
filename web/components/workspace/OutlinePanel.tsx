"use client";

import { usePreflightStore } from "@/src/store/preflightStore";
import {
  isSlidePlan,
  isDocumentSectionPlan,
  isMessageSectionPlan,
} from "@/src/core/outlines/types";
import type { OutlineNode } from "@/src/core/outlines/types";

export function OutlinePanel() {
  const {
    project,
    isLoadingGeneration,
    confirmOutline,
    removeOutlineNode,
    setArtifact,
    setGenerationLoading,
    setValidationReport,
    setError,
  } = usePreflightStore();

  if (!project?.outline) return null;

  const outline = project.outline;

  async function handleGenerate() {
    if (!project || !outline) return;

    setGenerationLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request: project.request,
          outline,
        }),
      });
      const data = await res.json();
      setGenerationLoading(false);

      if (data.artifact) {
        setArtifact(data.artifact, data.missingFields ?? []);
        if (data.validation) {
          setValidationReport(data.validation);
        }
      }
    } catch (err) {
      setGenerationLoading(false);
      setError(err instanceof Error ? err.message : "Failed to generate artifact");
    }
  }

  return (
    <section
      className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm"
      aria-label="Outline"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">Outline</h2>
          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent-fg">
            {outline.family}
          </span>
        </div>
        <span className="text-xs text-muted">{outline.nodes.length} items</span>
      </div>

      {/* Title */}
      <div className="border-b border-surface-border px-5 py-3">
        <p className="text-sm font-medium text-foreground">{outline.title}</p>
      </div>

      {/* Outline nodes */}
      <div className="max-h-[400px] overflow-y-auto p-3">
        <div className="space-y-1.5">
          {outline.nodes.map((node, index) => (
            <OutlineNodeCard
              key={node.id}
              node={node}
              index={index}
              onRemove={() => removeOutlineNode(node.id)}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 border-t border-surface-border p-4">
        <button
          type="button"
          onClick={confirmOutline}
          className="flex-1 rounded-lg border border-surface-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
        >
          Skip review
        </button>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isLoadingGeneration}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition-all hover:brightness-95 disabled:opacity-40"
        >
          {isLoadingGeneration ? (
            <>
              <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating...
            </>
          ) : (
            "Generate"
          )}
        </button>
      </div>
    </section>
  );
}

function OutlineNodeCard({
  node,
  index,
  onRemove,
}: {
  node: OutlineNode;
  index: number;
  onRemove: () => void;
}) {
  if (isSlidePlan(node)) {
    return (
      <div className="group flex items-start gap-2.5 rounded-lg border border-surface-border/60 p-2.5 transition-colors hover:border-surface-border hover:bg-surface-hover/50">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-border text-[10px] font-semibold text-muted">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-medium truncate">{node.title}</p>
            <span
              className={`shrink-0 rounded px-1 py-0 text-[9px] font-semibold uppercase tracking-wide ${
                node.pacingRole === "expressive"
                  ? "bg-warning/15 text-warning"
                  : node.pacingRole === "data"
                    ? "bg-info/15 text-info"
                    : "bg-surface-border text-muted"
              }`}
            >
              {node.pacingRole}
            </span>
          </div>
          <p className="mt-0.5 text-[10px] text-muted truncate">{node.keyMessage}</p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded p-0.5 text-muted/30 opacity-0 transition-all hover:bg-danger/10 hover:text-danger group-hover:opacity-100"
          aria-label={`Remove slide: ${node.title}`}
        >
          <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    );
  }

  if (isDocumentSectionPlan(node)) {
    return (
      <div className="group flex items-start gap-2.5 rounded-lg border border-surface-border/60 p-2.5 transition-colors hover:border-surface-border hover:bg-surface-hover/50">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-surface-border text-[9px] font-bold text-muted">
          H{node.headingLevel}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium truncate">{node.heading}</p>
          {node.summary && (
            <p className="mt-0.5 text-[10px] text-muted truncate">{node.summary}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded p-0.5 text-muted/30 opacity-0 transition-all hover:bg-danger/10 hover:text-danger group-hover:opacity-100"
          aria-label={`Remove section: ${node.heading}`}
        >
          <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    );
  }

  if (isMessageSectionPlan(node)) {
    return (
      <div className="group flex items-start gap-2.5 rounded-lg border border-surface-border/60 p-2.5 transition-colors hover:border-surface-border hover:bg-surface-hover/50">
        <span className="mt-0.5 shrink-0 rounded bg-surface-border px-1.5 py-0.5 text-[9px] font-bold text-muted uppercase">
          {node.sectionType}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium truncate">{node.label}</p>
          <p className="mt-0.5 text-[10px] text-muted truncate">{node.contentIntent}</p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded p-0.5 text-muted/30 opacity-0 transition-all hover:bg-danger/10 hover:text-danger group-hover:opacity-100"
          aria-label={`Remove section: ${node.label}`}
        >
          <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    );
  }

  return null;
}
