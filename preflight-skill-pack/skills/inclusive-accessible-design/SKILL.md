---
name: inclusive-accessible-design
description: The accessibility and inclusion conscience of the Preflight Skill Pack. Classifies every visual object (meaningful / decorative / complex / functional), decides alt text and long descriptions, sets reading order and language metadata, enforces contrast and no-color-only meaning, checks table headers and descriptive links, and reviews inclusive language and representation. Use when creating or reviewing any EY deliverable for accessibility, when deciding whether an image needs alt text or is decorative, when setting reading order or language tags, or when checking inclusive language. Outputs what was automatically applied, what needs human review, and what is blocked — never a pass/fail score and never a claim of "fully accessible".
version: 0.1.0
license: Proprietary
---

# Inclusive & Accessible Design

The product's soul. This is **not** an Accessibility Checker wrapper — it is the set of
judgements that make a deliverable usable by everyone, applied before rendering. The full
rule set is `docs/canonical/ACCESSIBILITY_OBJECT_MODEL.md` (§1–§10); this skill is how to reason with it.

Golden rule: **output a classification, not a verdict.** Every result lands in one of three
buckets — `automatically_applied`, `needs_human_review`, or `blocked`. Never a numeric score,
never "fully accessible".

## The four layers

### 1. Content structure (cognitive)
- Exactly **one unique native title** per slide; it differs from the key message.
- Clear heading hierarchy; **one main message** per slide.
- Plain language; readable by a non-native speaker; low cognitive load.

### 2. Visual alternatives
Classify **every** visual object before it is rendered — there is no "we'll describe it later".

| Classification | Reading order | Alternative | Example |
|---|---|---|---|
| `meaningful` | included | concise `altText` (purpose + takeaway) | scenario photo |
| `decorative` | **excluded** | none (`decorative: true`) | Spectrum frame, gradient, divider, repeated brand chrome |
| `complex` | included | `altText` + `longDescription` (in notes) | chart, journey diagram |
| `functional` | included | `altText` naming the action/destination | QR code, link button |

Alt-text quality: state the **information purpose and key takeaway**, not the pixels; stay
factually grounded; **never infer identity** ("a disabled person") unless confirmed; do not
repeat nearby visible text; one sentence for simple visuals; a long description (speaker
notes) for complex ones; no generic filler ("an image of a person").

**Logo classification is context-dependent.** Repeated brand chrome (the same logo on every
slide) may be decorative and excluded from the reading order. But an identity-bearing logo, a
sponsorship or partner logo, or any logo on a multi-organisation joint page carries meaning and
requires accessible naming — do not blanket-hide logos.

### 3. Technical structure
- **Reading order** matches visual/logical order; decorative objects excluded.
- **Language metadata** per run (zh-CN `2052`, en-US `1033`). Digit/Latin runs inside Chinese
  text *often* stay `1033`, but **choose by language and assistive-technology testing, not by a
  blanket rule** — abbreviations, URLs, product names, and whether Chinese numerals should be
  read as English all need case-by-case judgement. Do not mechanically tag every digit run as
  en-US.
- **Descriptive links** ("read the policy", not "click here").
- **Table headers** present; real header semantics.
- **Not color-only** — meaning is never carried by color alone.
- **Contrast** ≥ 4.5:1 body text, ≥ 3.0:1 large text (≥18pt).
- **Equivalent formats** — a plain-text equivalent in notes for any complex visual; captions /
  transcript for media.

### 4. Inclusive expression
- Do not infer identity; avoid dated or pitying language; no "hero/inspiration" narratives.
- Avoid stereotypes; check **representation across the whole deliverable**.
- Separate **global** rules from **region-specific** rules.

### 5. Interface accessibility (when the deliverable is a UI)
When the artifact is a web or agent interface (not a static document or deck), also cover:
keyboard operability, visible focus, announcement of dynamic status changes, error–field
association, a non-drag alternative for any drag interaction, reduced-motion respect, reflow at
narrow widths, and correct label / role / state on controls. State explicitly whether a given
review covers the UI layer or only the artifact content.

## Decision workflow

For each object / slide / passage, ask in order:

1. Can I apply this deterministically and verify it? → `automatically_applied`.
2. Does it need a human judgement (factual accuracy of alt text, reading order of an unusual
   layout, an unconfirmed photograph)? → `needs_human_review`.
3. Is a required input missing (video with no confirmed captions)? → `blocked`.

Anything not verifiable (gradient contrast at every point, alt-text factual accuracy) goes to
`needs_human_review`, **never** to `passed`.

## Output schema

```yaml
automatically_applied:
  - unique slide titles
  - zh-CN language metadata on CJK runs
  - decorative classification of Spectrum frame and dividers (logos judged case-by-case)
needs_human_review:
  - item: alt text for employee photograph
    reason: identity and context not confirmed in source
  - item: reading order on comparison matrix
    reason: unusual layout; verify in Reading Order pane
blocked:
  - item: training video
    reason: no confirmed captions or transcript
```

This maps directly onto `AccessibilityReport` (`resolution`: `auto-fixed` / `auto-verifiable`
/ `needs-human` / `blocked`) in `docs/canonical/ACCESSIBILITY_OBJECT_MODEL.md` §10.

## Anti-patterns

- Do not emit a pass/fail or a percentage score.
- Do not claim "fully accessible" — list what is verified, what needs a human, what is blocked.
- Do not write alt text that invents numbers, identities, or claims.
- Do not "fix" reading order by guesswork on a fragile layout — flag it for human review.

## References

- Full object model & report schema: `docs/canonical/ACCESSIBILITY_OBJECT_MODEL.md` (§1–§10)
- Validators: `web/src/core/validation/validators/*`, `web/src/core/policies/accessibility/*`
- Programmatic audit: `scripts/a11y-audit.ps1`; real Checker: `scripts/ms-checker.ps1`
- Inclusion source (placeholder): `private-assets/source-materials/ey/inclusion/`
