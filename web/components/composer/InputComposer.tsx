"use client";

import { sampleInputs } from "@/data/sampleInputs";
import type {
  AudienceOption,
  LanguageOption,
  ToneOption,
} from "@/types/deliverables";

interface InputComposerProps {
  rawInput: string;
  tone: ToneOption;
  audience: AudienceOption;
  language: LanguageOption;
  templateStyle: string;
  onRawInputChange: (value: string) => void;
  onToneChange: (value: ToneOption) => void;
  onAudienceChange: (value: AudienceOption) => void;
  onLanguageChange: (value: LanguageOption) => void;
  onTemplateStyleChange: (value: string) => void;
  onGenerateStructure: () => void;
  onGenerateDirectly: () => void;
  generatingStructure: boolean;
  generatingOutput: boolean;
}

const toneOptions: ToneOption[] = ["Natural", "Formal", "Concise", "Warm", "Executive"];
const audienceOptions: AudienceOption[] = [
  "Internal team",
  "Leadership",
  "Training participants",
  "Client-facing",
  "General",
];
const languageOptions: LanguageOption[] = ["English", "Chinese", "Bilingual"];

export function InputComposer(props: InputComposerProps) {
  const busy = props.generatingStructure || props.generatingOutput;

  return (
    <section className="rounded-2xl border border-surface-border bg-surface p-4 shadow-sm">
      <div className="mb-3">
        <h3 className="text-base font-semibold">Drop in the messy version.</h3>
        <p className="text-sm text-muted">We will shape it before it ships.</p>
      </div>

      <textarea
        className="min-h-52 w-full rounded-xl border border-surface-border bg-transparent p-3 text-sm outline-none"
        placeholder="Paste a rough idea, AI draft, event note, or slide topic..."
        value={props.rawInput}
        onChange={(event) => props.onRawInputChange(event.target.value)}
      />

      <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
        <label className="text-xs text-muted">
          Audience
          <select
            className="mt-1 w-full rounded-lg border border-surface-border bg-transparent p-2 text-sm"
            value={props.audience}
            onChange={(event) => props.onAudienceChange(event.target.value as AudienceOption)}
          >
            {audienceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs text-muted">
          Tone
          <select
            className="mt-1 w-full rounded-lg border border-surface-border bg-transparent p-2 text-sm"
            value={props.tone}
            onChange={(event) => props.onToneChange(event.target.value as ToneOption)}
          >
            {toneOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs text-muted">
          Language
          <select
            className="mt-1 w-full rounded-lg border border-surface-border bg-transparent p-2 text-sm"
            value={props.language}
            onChange={(event) => props.onLanguageChange(event.target.value as LanguageOption)}
          >
            {languageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs text-muted">
          Template style
          <input
            className="mt-1 w-full rounded-lg border border-surface-border bg-transparent p-2 text-sm"
            placeholder="Default"
            value={props.templateStyle}
            onChange={(event) => props.onTemplateStyleChange(event.target.value)}
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {sampleInputs.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => props.onRawInputChange(sample)}
            className="rounded-full border border-surface-border px-3 py-1 text-xs text-muted hover:border-indigo-300"
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || props.rawInput.trim().length === 0}
          onClick={props.onGenerateStructure}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {props.generatingStructure ? "Generating..." : "Generate structure"}
        </button>
        <button
          type="button"
          disabled={busy || props.rawInput.trim().length === 0}
          onClick={props.onGenerateDirectly}
          className="rounded-xl border border-surface-border px-4 py-2 text-sm font-medium"
        >
          {props.generatingOutput ? "Generating..." : "Generate directly"}
        </button>
      </div>
    </section>
  );
}
