"use client";

import { useState } from "react";
import { usePreflightStore } from "@/src/store/preflightStore";
import { MessagePreview } from "./previews/MessagePreview";
import { DocumentPreview } from "./previews/DocumentPreview";
import { SlidesPreview } from "./previews/SlidesPreview";
import { ValidationPanel } from "./ValidationPanel";
import { MissingFieldsPanel } from "./MissingFieldsPanel";
import { RevisionInput } from "./RevisionInput";

export function PreviewPanel() {
  const { project, isLoadingExport, setExportLoading, setExportComplete, setError } =
    usePreflightStore();
  const [exportStatus, setExportStatus] = useState<string>("");

  if (!project?.artifact) return null;

  const { artifact } = project;
  const hasBlocking =
    project.validation?.summary?.blocking !== undefined
      ? project.validation.summary.blocking > 0
      : false;

  async function handleExport() {
    if (!project?.artifact) return;
    setExportLoading(true);
    setError(null);
    setExportStatus("");

    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artifact: project.artifact,
          validationReport: project.validation,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Export failed");
        return;
      }

      if (data.type === "pptx" && data.downloadData) {
        const byteChars = atob(data.downloadData);
        const byteArray = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteArray[i] = byteChars.charCodeAt(i);
        }
        const blob = new Blob([byteArray], {
          type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = data.fileName ?? "presentation.pptx";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setExportStatus(
          `Downloaded ${data.fileName} (${data.slideCount} slides, ${(data.fileSizeBytes / 1024).toFixed(0)} KB)`,
        );
        setExportComplete(data.filePath);
      } else if (data.type === "text") {
        setExportStatus("Use the copy button to copy content to clipboard.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExportLoading(false);
    }
  }

  return (
    <section className="space-y-4" aria-label="Preview and export">
      {/* Artifact preview card */}
      <div className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm">
        {/* Card header */}
        <div className="flex items-center justify-between border-b border-surface-border px-5 py-3">
          <h2 className="text-sm font-semibold">Preview</h2>
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-semibold text-accent-fg">
            {artifact.kind}
          </span>
        </div>

        {/* Card body */}
        <div className="p-5">
          {artifact.kind === "message" && <MessagePreview artifact={artifact} />}
          {artifact.kind === "document" && <DocumentPreview artifact={artifact} />}
          {artifact.kind === "slides" && <SlidesPreview artifact={artifact} />}
        </div>
      </div>

      {/* Export card */}
      <div className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm">
        <div className="flex items-center justify-between p-5">
          <div>
            <h3 className="text-sm font-semibold">Export</h3>
            {hasBlocking && (
              <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Resolve blocking issues before exporting.
              </p>
            )}
            {exportStatus && (
              <p className="mt-1 flex items-center gap-1 text-xs text-success">
                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {exportStatus}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={isLoadingExport || hasBlocking}
            className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoadingExport ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Exporting...
              </>
            ) : artifact.kind === "slides" ? (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download .pptx
              </>
            ) : (
              "Export"
            )}
          </button>
        </div>
      </div>

      {/* Validation issues */}
      {project.validation && project.validation.issues.length > 0 && (
        <ValidationPanel report={project.validation} />
      )}

      {/* Missing fields */}
      {project.missingFields.filter((f) => !f.value).length > 0 && (
        <MissingFieldsPanel />
      )}

      {/* Revision input */}
      <RevisionInput />
    </section>
  );
}
