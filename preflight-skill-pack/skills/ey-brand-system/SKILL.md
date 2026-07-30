---
name: ey-brand-system
description: Produces structured EY brand decisions (theme choice, deck pacing, yellow usage, typography, logo handling) for any EY deliverable — slides, documents, email, or UI. Use when generating or reviewing any EY-branded artifact, when choosing between the Light and Dark PowerPoint template, when deciding how and where to use EY Yellow, or when checking whether a design follows EY brand identity. Outputs a machine-readable brand_profile that the deck composer and renderer consume. It does not copy the brand PDF verbatim; it emits decisions.
version: 0.1.0
license: Proprietary
---

# EY Brand System

Turns EY brand identity into **structured decisions** the other skills and the renderer
consume. It never pastes guideline prose; it outputs a `brand_profile`.

Executable brand knowledge lives in `web/src/organization-profiles/ey/*`.

## Source hierarchy

When brand decisions conflict, resolve by this order of authority:

1. **EY Brand Identity Guidelines (June 2025)** and its dedicated exports (Color, Color
   Balance, Information Design, Fonts, Logo, Inclusiveness) — the human authority.
2. **Official Light/Dark `.potx`** in `private-assets/templates/ey/slides/` — the executable
   theme truth (the colors, fonts, and layout families actually present).
3. **Executable local profiles** in `web/src/organization-profiles/ey/*` — the codified tokens
   the runtime reads.

The official PDFs are **not yet placed** in `private-assets/source-materials/ey/brand/` (it is
a placeholder today). Until they arrive, the local profiles + the `.potx` are the working
source of truth; reconcile the tokens below against the Guidelines and record the version and
page number when they land.

## Non-negotiable brand facts

- **One identity.** "There is only one EY brand identity" — no sub-brands, no decorative
  reinterpretation.
- **Tagline**: `Building a better working world`. Never altered, never translated mid-sentence.
- **Logo**: never redrawn, recoloured, rotated, outlined, animated, or placed on a busy
  background. Keep clear space. Do not add effects.
- **EY Yellow** is a highlight, not a canvas: emphasis, calls-to-action, data highlights,
  underlines — never large fills or gradients.
- **Retired**: the EY Panel (retired 2020) must not reappear.
- **Inclusiveness is a brand value**, not an afterthought — plain language, alt text,
  accessible formats are brand requirements.

## Theme selection — Light vs Dark

The official templates are `EY_Global_Light_v2.5.potx` and `EY_Global_Dark_v2.5.potx`.
Choose by **content and context**, not personal taste:

- **Dark** — expressive, keynote, stage, vision/ambition, transformation, big-idea decks;
  photography-led or high-contrast storytelling.
- **Light** — detailed, data-heavy, analytical, financial tables, printed/handout decks,
  dense training content.

Default: when unsure, or the deck mixes dense data with narrative, choose **Light** (safer for
print and data legibility). Never mix both themes in one deck.

## Deck pacing (rhythm of slides)

A deck must breathe — vary density across slides:

- **Expressive** — one idea, big type, image or single statement (openers, section breaks).
- **Neutral** — standard content slide (title + 2–4 points).
- **Scenario** — story, quote, case, journey.
- **Dense** — table, matrix, multi-column data.

Rules: no more than **2 dense slides in a row**; open and close on expressive/neutral;
expressive slides ≤ ⌈n/3⌉ of the deck but ≥1 in decks ≥6 slides (avoid all-white).

## Yellow usage rules

- Purpose: emphasis and calls-to-action only.
- Maximum **one** competing highlight per slide (yellow + at most one other accent).
- Forbidden: full-slide yellow background, yellow body text on white, yellow gradients,
  yellow as a decorative fill for shapes that carry no emphasis.
- On Dark theme, yellow reads as the primary accent; on Light, it must still contrast
  (never yellow text on white).

## Typography

- **Latin primary**: EY Interstate (official); fallback `Arial` for environments without it.
- **Chinese (Office regular)**: 微软雅黑 (Microsoft YaHei) regular.
- **Chinese (Office bold)**: 微软雅黑 Bold.
- **Chinese (cross-platform / print)**: 思源黑体 (Source Han Sans) when the deliverable leaves
  Office or needs embedding.
- **External / Office fallback**: if 微软雅黑 is unavailable, fall back to 思源黑体, then to
  the OS default CJK font — never simulate bold/italic on a CJK run.
- Never mix more than two typefaces in one deliverable.

## Logo handling

- Keep the logo's built-in clear space; never crowd it with text or other marks.
- On Light theme use the black/dark logo; on Dark theme use the white/reversed logo.
- One logo per slide (typically the title or closing slide); do not repeat on every slide
  unless the template's master already does so.
- Never place the logo over photography without a solid or semi-transparent backing that
  preserves contrast.

## Output schema — `brand_profile`

```yaml
brand_profile: ey
template_theme: dark | light
reason: <one sentence why this theme>
tagline: Building a better working world
logo: <placement + colour-variant decision>
typography:
  latin_primary: EY Interstate
  chinese_office_regular: 微软雅黑
  chinese_office_bold: 微软雅黑 Bold
  chinese_cross_platform: 思源黑体
  external_office_fallback: 思源黑体 → OS default CJK
deck_pacing: [expressive, neutral, neutral, scenario, dense, neutral, expressive]
yellow_usage:
  purpose: emphasis
  maximum_competing_highlights_per_slide: 1
  forbidden: [full-background, body-text-on-white, gradient, decorative-fill]
retired: [ey-panel]
```

## Anti-patterns

- Do not paste paragraphs from the brand PDF — emit decisions, not prose.
- Do not invent brand colours or fonts not in the source hierarchy.
- Do not apply the Dark theme to a dense financial table "because it looks modern".
- Do not use yellow as a section background.

## References

- Source manifest: `references/SOURCE_MANIFEST.md`
- Executable profiles: `web/src/organization-profiles/ey/*`
- Template theme selection: `docs/canonical/TEMPLATE_THEME_SELECTION.md`
- Official templates (private): `private-assets/templates/ey/slides/{light,dark}/`
