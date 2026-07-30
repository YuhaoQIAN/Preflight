---
name: deck-composer
description: Plans PowerPoint decks as structured ComposedSlidePlan objects that a deterministic renderer can execute without making design decisions. Use when the deliverable family is slides and a deck must be planned — assigning each slide a narrative role, visual archetype, official EY layout family, theme compatibility, content budget, visual-asset requirement, speaker-note intent, and per-slide accessibility contract. Use when turning an outline into a paced deck, when deciding which visual structure fits a slide, or when ensuring a deck does not fabricate data. Runs only for slides; messages and documents do not use it.
version: 0.1.0
license: Proprietary
---

# Deck Composer

The most-missing capability. It turns an outline into a **paced deck plan** — a
`ComposedSlidePlan[]` the renderer executes mechanically. The renderer makes **no** design
decisions of its own; every choice lives here.

It is not "three points → three columns." It reasons about narrative, intent, archetype,
layout, budget, and accessibility per slide. Full catalogs and rules:
`docs/canonical/DECK_COMPOSITION_ENGINE.md` (§1 intents, §2 archetypes, §3 schema, §4 pacing, §5 rules).

## Reasoning flow (per deck, then per slide)

1. **Deck narrative** — the one promise the deck makes; the through-line ordering the slides.
2. **Per-slide intent** — assign exactly one `narrativeRole` from the slide's content, not
   from a fixed sequence.
3. **Visual archetype** — pick the form that fits the content (never default to a bare
   bullet dump when a structured archetype exists).
4. **Layout family** — the official EY layout family; per-theme indices are resolved later by
   `docs/canonical/TEMPLATE_THEME_SELECTION.md`.
5. **Theme compatibility** — which of `ey-light` / `ey-dark` the slide survives in, so a theme
   switch re-maps the layout without breaking the slide.
6. **Content budget** — hard caps (words / items / lines) the renderer enforces.
7. **Visual need** — what non-text element is required, if any; `required: true` with no
   source asset blocks emission (no fabricated charts/images).
8. **Notes intent** — what the presenter says that is **not** on the slide.
9. **Accessibility equivalent** — reading order, alt text, color-not-sole-signal, language
   tagging, plain-text equivalent (coordinate with `inclusive-accessible-design`).

## Narrative roles (10)

`opening`, `context`, `statement`, `comparison`, `process`, `timeline`, `scenario`, `data`,
`action`, `closing`. (Twelve intent concepts fold into these: key statement→`statement`,
case study→`scenario`, summary→`closing`.) Deck must have ≥1 `opening`, ≥1 `action`/`closing`,
and ≥2 distinct non-`context` roles. `statement` is capped at ≤ ⌈n/4⌉.

## Visual archetypes (12)

`statement`, `two-column-comparison`, `three-part-framework`, `process-flow`, `timeline`,
`scenario-journey`, `before-after`, `comparison-matrix`, `focused-metric`,
`image-led-explanation`, `action-cards`, `data-story`. Each maps to an official layout family
with a content budget — see `docs/canonical/DECK_COMPOSITION_ENGINE.md` §2 for the full table.

**Fallback — prefer the simplest truthful structure.** Do not force a visual archetype merely
to appear designed. If no structured archetype genuinely fits the content, in order of
preference: keep a single **key statement**; use a **short paragraph**; **merge** the point into
a neighbouring slide; **defer** the slide until the needed asset/fact exists; **ask the user**
for the missing material; or mark the slide `needs design judgment`. A simple content page is
honest; a forced three-card or two-column spread that adds no meaning is not. Never pad content
into a structure it does not earn.

## Design discipline (anti-templating)

Having twelve archetype names is not the same as having design taste. For every slide ask:

- Does this structure make the content clearer, or just make it look designed?
- Would a simpler form (one statement, one short paragraph) be more truthful?
- Am I reaching for `action-cards` / `three-part-framework` out of habit? Three big cards is
  the most common AI tell — use it only when there are genuinely three parallel, comparable
  items, each with its own substance.
- For any visual: is there a real source asset, is it factually grounded, is it official vs
  generated, can the slide still work without it, and is it identity-sensitive? If a required
  visual has no grounded source, the slide is blocked, not approximated.

The archetype catalog (official layout family + content budget + Light/Dark compatibility per
archetype) lives in `docs/canonical/DECK_COMPOSITION_ENGINE.md` §2 — consult it before choosing a form.
Vetted Gold / Bad examples per archetype are **not yet written** (tracked as follow-up); until
they exist, rely on the anti-templating discipline above rather than assuming a curated example
set is available.

## Output schema — `ComposedSlidePlan`

Emit one object per slide (exact schema, brief §7.3):

```ts
interface ComposedSlidePlan {
  id: string;
  order: number;
  narrativeRole: "opening" | "context" | "statement" | "comparison" | "process"
               | "timeline" | "scenario" | "data" | "action" | "closing";
  title: string;            // unique native title; MUST differ from keyMessage
  keyMessage: string;       // ONE sentence the audience retains
  visualArchetype: string;  // one of the 12
  layoutFamily: string;     // official EY layout family
  templateCompatibility: Array<"ey-light" | "ey-dark">;
  contentBudget: { maxWords?: number; maxItems?: number; maxLines?: number };
  visualAssetRequirement?: {
    required: boolean;
    type?: "photo" | "diagram" | "chart" | "icon" | "none";
    purpose?: string;
  };
  accessibilityRequirements: string[];  // reading order, alt text, no color-only, lang tags…
  speakerNoteIntent?: string;           // said, not shown
  factualInputsRequired?: string[];     // facts that must exist in source first
}
```

## Whole-deck pacing

- **Anchor** (`statement`/`opening`/`closing`): low density, big type.
- **Dense** (`data`/`process`/`comparison`): high density, structured.
- **Breathing** (`scenario`/`image-led`): medium, visual.
- No more than **2 dense slides in a row**; first two slides not both dense.
- Expressive slides ≤ ⌈n/3⌉, but ≥1 in decks ≥6 slides (avoid all-white).
- Soft word target `n_slides × 60`; over → **split slides, never shrink type**.

## Quality rules (where enforced)

1. Title ≠ key message — **planner** (normalize + substring check).
2. No placeholder text remains — renderer + validator.
3. No default-to-bullets when a visual structure fits — **planner**.
4. Split before shrinking below readable size — planner + renderer.
5. Whole-deck pacing — **planner** (over the full array).
6. Expressive used selectively — **planner**.
7. **Do not fabricate charts or statistics** — `metric`/`timeline` archetypes only allowed if
   the numbers/dates exist in the source; `visualAssetRequirement.required` blocks invented
   images. Guarded by `factualInputsRequired`.
8. Preserve official EY template rules — template layer + validator.

## The do-not-fabricate contract

`factualInputsRequired` and `visualAssetRequirement.required` are what make "do not invent
data" enforceable. If a fact or asset is not in the confirmed-facts ledger from the
orchestrator, the slide is **blocked**, not approximated.

## References

- Full design: `docs/canonical/DECK_COMPOSITION_ENGINE.md` (§1–§7, incl. the §9 six-slide worked example)
- Layout resolution per theme: `docs/canonical/TEMPLATE_THEME_SELECTION.md`
- Renderer: `scripts/generate-benchmark-v2.ps1` (COM reference), `web/src/adapters/pptx/pptxAdapter.ts`
- Brand pacing input: `ey-brand-system` skill
