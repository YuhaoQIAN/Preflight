"use client";

import { useState } from "react";
import { usePreflightStore } from "@/src/store/preflightStore";
import type { ArtifactFamily } from "@/src/core/project/types";

const familyOptions: {
  value: ArtifactFamily;
  label: string;
  description: string;
  icon: string;
}[] = [
  { value: "message", label: "Message", description: "Email, Teams, announcement", icon: "✉" },
  { value: "document", label: "Document", description: "Briefing, summary, report", icon: "📄" },
  { value: "slides", label: "Slides", description: "Training, briefing, update", icon: "📊" },
];

export function IntakePanel() {
  const {
    project,
    isLoadingInference,
    isLoadingOutline,
    startProject,
    updateRawInput,
    setInferredRequest,
    setInferenceLoading,
    setOutlineLoading,
    setOutline,
    setError,
  } = usePreflightStore();

  const [rawInput, setRawInput] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<ArtifactFamily | "auto">("auto");
  const [audience, setAudience] = useState("");
  const [language, setLanguage] = useState("English");

  async function handleInferAndGenerateOutline() {
    if (rawInput.trim().length === 0) return;

    setError(null);

    // Step 1: Start project (Zustand set is synchronous — state is available immediately)
    startProject({
      rawInput,
      family: selectedFamily === "auto" ? undefined : selectedFamily,
      audience,
      language,
    });

    // Read the canonical request from the store so every downstream call
    // uses the SAME requestId / rawInput / scenario identity.
    const projectRequest = usePreflightStore.getState().project?.request;

    // Step 2: Infer
    setInferenceLoading(true);
    try {
      const inferRes = await fetch("/api/infer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInput, audience, language }),
      });
      const inferData = await inferRes.json();
      setInferenceLoading(false);

      // User's explicit selection takes priority over inference
      const resolvedFamily =
        selectedFamily !== "auto"
          ? selectedFamily
          : (inferData.inference?.family ?? "slides");

      if (inferData.inference) {
        setInferredRequest({ ...inferData.inference, family: resolvedFamily });
      }

      // Step 3: Generate outline — use the store's canonical request identity
      const outlineRequest = {
        ...(usePreflightStore.getState().project?.request ?? projectRequest),
        family: resolvedFamily,
      };

      if (!outlineRequest?.id) {
        throw new Error("Project state lost — please try again.");
      }

      setOutlineLoading(true);
      const outlineRes = await fetch("/api/outline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: outlineRequest }),
      });
      const outlineData = await outlineRes.json();
      setOutlineLoading(false);

      if (outlineData.outline) {
        setOutline(outlineData.outline);
      }
    } catch (err) {
      setInferenceLoading(false);
      setOutlineLoading(false);
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  }

  const isLoading = isLoadingInference || isLoadingOutline;
  const hasProject = project !== null;

  return (
    <section
      className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm"
      aria-label="Content intake"
    >
      {/* Family selector — top bar */}
      <div className="flex items-center gap-2 border-b border-surface-border px-5 py-3">
        <span className="text-xs font-medium text-muted">Format</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedFamily("auto")}
            className={`rounded-md px-2.5 py-1 text-xs transition-all ${
              selectedFamily === "auto"
                ? "bg-accent text-accent-fg font-semibold shadow-sm"
                : "text-muted hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            Auto
          </button>
          {familyOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSelectedFamily(opt.value)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-all ${
                selectedFamily === opt.value
                  ? "bg-accent text-accent-fg font-semibold shadow-sm"
                  : "text-muted hover:bg-surface-hover hover:text-foreground"
              }`}
              title={opt.description}
            >
              <span className="text-sm">{opt.icon}</span>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Textarea */}
      <div className="p-5">
        <textarea
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            if (hasProject) updateRawInput(e.target.value);
          }}
          placeholder="Paste your rough notes, meeting notes, or describe what you need to communicate..."
          className="mb-4 h-44 w-full resize-y rounded-lg border border-surface-border bg-background p-4 text-sm leading-relaxed placeholder:text-muted/50 transition-colors focus:border-accent focus:ring-1 focus:ring-accent/30 focus:outline-none"
          aria-label="Your rough input"
        />

        {/* Metadata row */}
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="audience" className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-muted">
              Audience
            </label>
            <input
              id="audience"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g., leadership team"
              className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm placeholder:text-muted/50 transition-colors focus:border-accent focus:ring-1 focus:ring-accent/30 focus:outline-none"
            />
          </div>
          <div className="w-32">
            <label htmlFor="language" className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-muted">
              Language
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm transition-colors focus:border-accent focus:ring-1 focus:ring-accent/30 focus:outline-none"
            >
              <option value="English">English</option>
              <option value="Chinese">中文</option>
              <option value="Bilingual">Bilingual / 双语</option>
            </select>
          </div>
        </div>

        {/* Generate button */}
        <button
          type="button"
          onClick={handleInferAndGenerateOutline}
          disabled={isLoading || rawInput.trim().length === 0}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-accent-fg transition-all hover:brightness-95 active:brightness-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing...
            </>
          ) : (
            <>
              Generate Outline
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </button>

        {/* Hints */}
        <p className="mt-3 text-center text-[10px] text-muted/60">
          Start with rough notes — missing details will be flagged before export.
        </p>
      </div>
    </section>
  );
}
