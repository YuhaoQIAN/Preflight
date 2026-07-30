import type { DeliverableInput } from "@/types/ai";

export function buildDeckAIPrompt(input: DeliverableInput): string {
  const structureLines =
    input.structure && input.structure.length > 0
      ? input.structure.map((line, index) => `${index + 1}. ${line}`).join("\n")
      : "1. Cover\n2. Why this matters\n3. Recommended actions";

  return [
    "Create a deck using the official corporate template.",
    "Follow this slide blueprint exactly:",
    structureLines,
    "Rules:",
    "- Use conclusion-style slide titles.",
    "- Keep each slide to 4 short bullets max.",
    "- Include speaker notes for every slide.",
    "- Add accessibility-friendly summaries.",
    "- Avoid dense paragraphs.",
    "- Do not rely on color alone.",
  ].join("\n");
}

export const repairPrompt = `Please revise this deck using Preflight rules:
- Reduce each slide to one key message.
- Rewrite titles as conclusion-style statements.
- Limit each slide to 4 short bullets.
- Add speaker notes for every slide.
- Add accessibility-friendly summaries.
- Remove dense paragraphs.
- Add text labels where color is used to convey meaning.
- Keep the original business meaning unchanged.`;
