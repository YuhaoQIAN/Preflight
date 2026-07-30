"use client";

import { useState } from "react";
import { usePreflightStore } from "@/src/store/preflightStore";

export function MissingFieldsPanel() {
  const { project, resolveMissingField } = usePreflightStore();
  const [values, setValues] = useState<Record<string, string>>({});

  if (!project) return null;

  const unresolved = project.missingFields.filter((f) => !f.value);
  if (unresolved.length === 0) return null;

  function handleResolve(fieldId: string) {
    const value = values[fieldId]?.trim();
    if (value) {
      resolveMissingField(fieldId, value);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-surface-border bg-surface shadow-sm">
      <div className="border-b border-surface-border px-5 py-3">
        <h3 className="text-sm font-semibold">Missing Information</h3>
        <p className="mt-0.5 text-[10px] text-muted">
          These fields need to be filled in before export.
        </p>
      </div>

      <div className="space-y-2.5 p-4">
        {unresolved.map((field) => (
          <div key={field.id} className="rounded-lg border border-surface-border p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">{field.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  field.severity === "blocking"
                    ? "bg-danger/10 text-danger"
                    : "bg-warning/10 text-warning"
                }`}
              >
                {field.severity}
              </span>
            </div>
            {field.suggestedQuestion && (
              <p className="mb-2 text-xs text-muted">{field.suggestedQuestion}</p>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={values[field.id] ?? ""}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.id]: e.target.value }))
                }
                placeholder="Enter value..."
                className="flex-1 rounded-lg border border-surface-border bg-background px-3 py-1.5 text-sm placeholder:text-muted/60 focus:border-ring focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleResolve(field.id);
                }}
              />
              <button
                type="button"
                onClick={() => handleResolve(field.id)}
                disabled={!values[field.id]?.trim()}
                className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg transition-colors hover:brightness-95 disabled:opacity-50"
              >
                Fill
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
