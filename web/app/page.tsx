"use client";

import { usePreflightStore } from "@/src/store/preflightStore";
import { IntakePanel } from "@/components/workspace/IntakePanel";
import { OutlinePanel } from "@/components/workspace/OutlinePanel";
import { PreviewPanel } from "@/components/workspace/PreviewPanel";

export default function Home() {
  const { project, error, clearError, reset } = usePreflightStore();

  const hasOutline = project?.outline != null;
  const hasArtifact = project?.artifact != null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* ── Header ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-surface-border bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between px-6 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-accent-fg text-xs font-bold">
              P
            </div>
            <span className="text-sm font-semibold tracking-wide text-foreground">
              Preflight
            </span>
            <span className="hidden text-xs text-muted sm:inline">
              Signal. Shape. Ship.
            </span>
          </div>

          <nav className="flex items-center gap-3 text-xs">
            {project && (
              <>
                <span className="rounded-full border border-surface-border bg-surface-hover px-2.5 py-1 font-medium text-muted">
                  {project.stage}
                </span>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-md px-2.5 py-1 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  New project
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* ── Error Banner ────────────────────────────────────────── */}
      {error && (
        <div className="mx-auto mt-4 flex w-full max-w-[1440px] items-center gap-3 rounded-lg border border-danger/30 bg-danger-bg px-6 py-3 md:mx-8">
          <svg className="h-4 w-4 shrink-0 text-danger" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="flex-1 text-sm text-danger">{error}</p>
          <button
            type="button"
            onClick={clearError}
            className="rounded-md p-1 text-danger/60 transition-colors hover:bg-danger/10 hover:text-danger"
            aria-label="Dismiss error"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}

      {/* ── Main Workspace ──────────────────────────────────────── */}
      <main className="flex-1 mx-auto w-full max-w-[1440px] px-6 py-8 md:px-8">
        {!hasOutline && !hasArtifact && (
          /* Intake stage — centered, focused */
          <div className="mx-auto max-w-2xl">
            <div className="mb-10 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface px-3 py-1 text-xs text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                AI-powered content orchestration
              </div>
              <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                Turn rough ideas into
                <br />
                <span className="text-accent-muted">polished deliverables</span>
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
                Messages, documents, and slides — structured, validated against
                brand and accessibility rules, and export-ready.
              </p>
            </div>
            <IntakePanel key={project?.id ?? "new"} />
          </div>
        )}

        {hasOutline && !hasArtifact && (
          /* Outline stage — two-column */
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <IntakePanel key={project?.id ?? "new"} />
            <OutlinePanel />
          </div>
        )}

        {hasArtifact && (
          /* Preview stage — sidebar + main */
          <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
            <div className="space-y-4">
              <OutlinePanel />
            </div>
            <PreviewPanel />
          </div>
        )}
      </main>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="border-t border-surface-border py-4">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 text-xs text-muted md:px-8">
          <span>Preflight · Signal. Shape. Ship.</span>
          <span className="hidden sm:inline">EY Brand Rules Applied</span>
        </div>
      </footer>
    </div>
  );
}
