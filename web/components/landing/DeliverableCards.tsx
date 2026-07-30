"use client";

import {
  FileText,
  MessagesSquare,
  NotebookText,
  Presentation,
  Send,
} from "lucide-react";
import type { DeliverableType, DeliverableTypeId } from "@/types/deliverables";

const iconMap = {
  "email-invitation": Send,
  "teams-announcement": MessagesSquare,
  "slide-deck": Presentation,
  "document-briefing-note": FileText,
  "follow-up-summary": NotebookText,
} as const;

interface DeliverableCardsProps {
  options: DeliverableType[];
  selected: DeliverableTypeId;
  onSelect: (id: DeliverableTypeId) => void;
}

export function DeliverableCards({ options, selected, onSelect }: DeliverableCardsProps) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">Choose deliverable type</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {options.map((option) => {
          const Icon = iconMap[option.id];
          const active = option.id === selected;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option.id)}
              className={`rounded-2xl border bg-surface p-4 text-left transition ${
                active
                  ? "border-indigo-400 shadow-[0_0_0_1px_rgba(99,102,241,0.4)]"
                  : "border-surface-border hover:border-indigo-300"
              }`}
            >
              <div className="mb-3 inline-flex rounded-xl bg-indigo-500/10 p-2 text-indigo-500">
                <Icon size={16} />
              </div>
              <p className="text-sm font-semibold">{option.label}</p>
              <p className="mt-1 text-xs text-muted">{option.useCase}</p>
              <p className="mt-3 text-xs text-muted/90">{option.example}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
