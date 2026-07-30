"use client";

import { useMemo } from "react";
import type { DeliverableTab } from "@/types/ai";
import { PlaceholderWarning } from "@/components/composer/PlaceholderWarning";
import { PreflightTag } from "@/components/composer/PreflightTag";
import type { LanguageOption } from "@/types/deliverables";

interface OutputPanelProps {
  tabs: DeliverableTab[];
  activeTabKey: string;
  onTabChange: (key: string) => void;
  onRegenerate: () => void;
  onRewrite: (action: "shorter" | "warmer" | "executive" | "less-ai") => void;
  missingDetails: string[];
  language: LanguageOption;
  generating: boolean;
}

export function OutputPanel({
  tabs,
  activeTabKey,
  onTabChange,
  onRegenerate,
  onRewrite,
  missingDetails,
  language,
  generating,
}: OutputPanelProps) {
  const activeTab = useMemo(
    () => tabs.find((tab) => tab.key === activeTabKey) ?? tabs[0],
    [tabs, activeTabKey],
  );

  if (!activeTab) {
    return (
      <section className="rounded-2xl border border-surface-border bg-surface p-4 shadow-sm">
        <h3 className="text-base font-semibold">Output panel</h3>
        <p className="mt-2 text-sm text-muted">Generate to preview deliverables.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-surface-border bg-surface p-4 shadow-sm">
      <h3 className="text-base font-semibold">Output panel</h3>
      <p className="text-sm text-muted">Cleaner message. Clearer next step. Easier to receive.</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={`rounded-full px-3 py-1 text-xs ${
              tab.key === activeTab.key
                ? "bg-indigo-600 text-white"
                : "border border-surface-border text-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={async () => {
            if (missingDetails.length > 0) {
              const proceed = window.confirm(
                "This draft contains ⚠️ TO CONFIRM placeholders. Replace all placeholders before sending.",
              );
              if (!proceed) {
                return;
              }
            }
            await navigator.clipboard.writeText(activeTab.content);
          }}
          className="rounded-lg border border-surface-border px-3 py-1 text-xs"
        >
          Copy
        </button>
        <button
          type="button"
          disabled={generating}
          onClick={onRegenerate}
          className="rounded-lg border border-surface-border px-3 py-1 text-xs disabled:opacity-50"
        >
          {generating ? "Regenerating..." : "Regenerate"}
        </button>
        <button
          type="button"
          onClick={() => onRewrite("shorter")}
          className="rounded-lg border border-surface-border px-3 py-1 text-xs"
        >
          Make shorter
        </button>
        <button
          type="button"
          onClick={() => onRewrite("warmer")}
          className="rounded-lg border border-surface-border px-3 py-1 text-xs"
        >
          Make warmer
        </button>
        <button
          type="button"
          onClick={() => onRewrite("executive")}
          className="rounded-lg border border-surface-border px-3 py-1 text-xs"
        >
          Make more executive
        </button>
        <button
          type="button"
          onClick={() => onRewrite("less-ai")}
          className="rounded-lg border border-surface-border px-3 py-1 text-xs"
        >
          Make less AI-sounding
        </button>
      </div>

      <div className="mt-3 space-y-3">
        <PlaceholderWarning items={missingDetails} />
        <pre className="overflow-auto rounded-xl border border-surface-border bg-background/60 p-4 text-xs leading-6 whitespace-pre-wrap">
          {activeTab.content}
        </pre>
        <PreflightTag language={language} />
      </div>
    </section>
  );
}
