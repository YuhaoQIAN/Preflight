"use client";

import { useState } from "react";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";

export function SlidesPreview({ artifact }: { artifact: SlidesArtifact }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = artifact.slides[activeSlide];

  return (
    <div className="space-y-4">
      {/* Slide navigation */}
      <div className="flex gap-1 overflow-x-auto pb-2">
        {artifact.slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveSlide(i)}
            className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
              i === activeSlide
                ? "border-accent bg-accent/10 font-medium text-foreground"
                : "border-surface-border text-muted hover:border-accent/50 hover:text-foreground"
            }`}
          >
            {i + 1}. {s.title.length > 20 ? s.title.slice(0, 20) + "…" : s.title}
          </button>
        ))}
      </div>

      {/* Active slide preview */}
      {slide && (
        <div className="rounded-xl border border-surface-border overflow-hidden">
          {/* Slide header */}
          <div className={`p-4 ${
            slide.pacingRole === "expressive" ? "bg-accent/10" :
            slide.pacingRole === "data" ? "bg-info/5" : "bg-surface-hover"
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="rounded px-1.5 py-0.5 text-[10px] font-medium text-muted">
                Slide {slide.order} · {slide.layoutFamily}
              </span>
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                slide.pacingRole === "expressive" ? "bg-warning/20 text-warning" :
                slide.pacingRole === "data" ? "bg-info/20 text-info" :
                "bg-surface-border text-muted"
              }`}>
                {slide.pacingRole}
              </span>
            </div>
            <h4 className="text-base font-semibold">{slide.title}</h4>
            <p className="mt-1 text-xs text-muted">{slide.keyMessage}</p>
          </div>

          {/* Slide content */}
          <div className="p-4 space-y-3">
            {slide.blocks.map((block, i) => (
              <div key={i}>
                {block.blockType === "bullets" && block.bulletItems && (
                  <ul className="space-y-1">
                    {block.bulletItems.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {block.blockType === "keyNumbers" && block.keyNumbers && (
                  <div className="grid grid-cols-2 gap-3">
                    {block.keyNumbers.map((item, j) => (
                      <div key={j} className="rounded-lg bg-surface-hover p-3 text-center">
                        <p className="text-xl font-bold text-accent-fg">{item.value}</p>
                        <p className="text-[10px] text-muted">{item.label}</p>
                      </div>
                    ))}
                  </div>
                )}
                {block.blockType === "text" && (
                  <p className="text-sm whitespace-pre-wrap">{block.content}</p>
                )}
                {block.blockType === "image" && (
                  <div className="rounded-lg border border-dashed border-surface-border bg-surface-hover p-4 text-center text-xs text-muted">
                    [Image placeholder]
                  </div>
                )}
                {block.blockType === "chart" && (
                  <div className="rounded-lg border border-dashed border-surface-border bg-surface-hover p-4 text-center text-xs text-muted">
                    [Chart placeholder]
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Speaker notes */}
          {slide.speakerNotes && (
            <div className="border-t border-surface-border bg-surface-hover px-4 py-2">
              <p className="text-[10px] uppercase tracking-wide text-muted">Speaker Notes</p>
              <p className="text-xs text-muted">{slide.speakerNotes}</p>
            </div>
          )}

          {/* Unresolved flag */}
          {slide.hasUnresolvedFields && (
            <div className="border-t border-warning/20 bg-warning/5 px-4 py-2">
              <p className="text-xs font-medium text-warning">This slide has unresolved fields.</p>
            </div>
          )}
        </div>
      )}

      {/* Slide count */}
      <p className="text-center text-xs text-muted">
        {artifact.slides.length} slides · {artifact.theme} theme
      </p>
    </div>
  );
}
