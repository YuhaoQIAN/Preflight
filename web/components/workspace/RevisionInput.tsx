"use client";

import { useState } from "react";
import { usePreflightStore } from "@/src/store/preflightStore";

export function RevisionInput() {
  const {
    project,
    isLoadingRevision,
    setArtifact,
    setValidationReport,
    addRevision,
    setRevisionLoading,
    setError,
  } = usePreflightStore();

  const [revisionText, setRevisionText] = useState("");

  if (!project?.artifact || !project?.outline) return null;

  async function handleRevise() {
    if (revisionText.trim().length === 0 || !project?.artifact || !project?.outline) return;

    setRevisionLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/revise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artifact: project.artifact,
          revisionRequest: revisionText,
          outline: project.outline,
          organizationProfileId: project.request.organizationProfileId,
          locale: project.request.language,
        }),
      });
      const data = await res.json();
      setRevisionLoading(false);

      if (data.artifact) {
        setArtifact(data.artifact, data.missingFields ?? project.missingFields);
        if (data.validation) setValidationReport(data.validation);
        addRevision({
          id: `rev-${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: "conversational",
          request: revisionText,
          summary: `Applied revision: "${revisionText.slice(0, 80)}"`,
        });
        setRevisionText("");
      }
    } catch (err) {
      setRevisionLoading(false);
      setError(err instanceof Error ? err.message : "Revision failed");
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm">
      <div className="flex gap-2 p-4">
        <input
          type="text"
          value={revisionText}
          onChange={(e) => setRevisionText(e.target.value)}
          placeholder="Describe what you'd like to change..."
          className="flex-1 rounded-lg border border-surface-border bg-background px-3 py-2 text-sm placeholder:text-muted/60 focus:border-ring focus:outline-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !isLoadingRevision) handleRevise();
          }}
        />
        <button
          type="button"
          onClick={handleRevise}
          disabled={isLoadingRevision || revisionText.trim().length === 0}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg transition-colors hover:brightness-95 disabled:opacity-50"
        >
          {isLoadingRevision ? "..." : "Revise"}
        </button>
      </div>
    </div>
  );
}
