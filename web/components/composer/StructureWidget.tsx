"use client";

import { motion } from "framer-motion";

interface StructureWidgetProps {
  structure: string[];
  onStructureChange: (value: string[]) => void;
  onGenerateNow: () => void;
  onAdjust: (action: "shorter" | "formal" | "less-ai" | "add-case" | "remove-section") => void;
  generating: boolean;
}

export function StructureWidget({
  structure,
  onStructureChange,
  onGenerateNow,
  onAdjust,
  generating,
}: StructureWidgetProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border border-surface-border bg-surface p-4 shadow-sm"
    >
      <h3 className="text-base font-semibold">Structure draft</h3>
      <p className="mb-3 text-sm text-muted">
        We drafted a structure to improve the final output. You can adjust it first, or generate
        directly.
      </p>

      <textarea
        className="min-h-52 w-full rounded-xl border border-surface-border bg-transparent p-3 text-sm outline-none"
        value={structure.join("\n")}
        onChange={(event) => {
          const sections = event.target.value
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line.length > 0);
          onStructureChange(sections);
        }}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onAdjust("shorter")}
          className="rounded-full border border-surface-border px-3 py-1 text-xs text-muted"
        >
          Make shorter
        </button>
        <button
          type="button"
          onClick={() => onAdjust("formal")}
          className="rounded-full border border-surface-border px-3 py-1 text-xs text-muted"
        >
          Make more formal
        </button>
        <button
          type="button"
          onClick={() => onAdjust("less-ai")}
          className="rounded-full border border-surface-border px-3 py-1 text-xs text-muted"
        >
          Make less AI-sounding
        </button>
        <button
          type="button"
          onClick={() => onAdjust("add-case")}
          className="rounded-full border border-surface-border px-3 py-1 text-xs text-muted"
        >
          Add a case study
        </button>
        <button
          type="button"
          onClick={() => onAdjust("remove-section")}
          className="rounded-full border border-surface-border px-3 py-1 text-xs text-muted"
        >
          Remove this section
        </button>
      </div>

      <button
        type="button"
        disabled={generating}
        onClick={onGenerateNow}
        className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {generating ? "Generating..." : "Generate now"}
      </button>
    </motion.section>
  );
}
