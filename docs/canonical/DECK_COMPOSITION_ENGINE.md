# Deck Composition Engine — Design

> Date: 2026-07-24
> Status: **Design only. No code.** Coding begins only after the manually curated Light/Dark benchmark (Part 6) looks materially better than Test F.
> Depends on: `docs/TEMPLATE_THEME_SELECTION.md` (corrected per-theme layout index table) — this engine selects *what* a slide should be; the template layer resolves *which* layout file it becomes.
>
> One-line purpose: turn `Content intent → Narrative role → Visual archetype → Layout family → Content budget → Light/Dark compatibility → Visual asset need → Render`, so a deck is a sequence of **design decisions** instead of "title + four bullets" repeated.

---

## 0. Why this layer exists

Today the pipeline is: outline → each slide gets a `layoutFamily` (almost always `Title and Content`) → blocks dumped into placeholders. There is no step that asks *"what visual form best carries this idea?"* The result is exactly what the user diagnosed: correct but boring, every page white with a title and bullets, title repeated as its own key message.

This engine is that missing step. It is **not**:
- the Human Voice Layer (prose quality — Part 3's domain),
- the template/theme layer (layout files, light/dark — Part 4's domain),
- a chart generator (it must never fabricate data — see Quality Rule 7).

It **is** the planner that decides, per slide and per deck, the narrative role, the visual archetype, the layout family, the content budget, and the pacing — and it emits a `ComposedSlidePlan` the renderer can execute mechanically.

---

## 1. Slide intent types

Brief §7.1 names **twelve intent concepts**; the canonical `narrativeRole` enum (§7.3,
used in `ComposedSlidePlan`) has **ten values**. Three concepts fold into existing enum
values (`key statement`→`statement`, `case study`→`scenario`, `summary`→`closing`).
Every slide gets exactly one `narrativeRole`; the planner assigns it from the outline's
content, not from a fixed sequence.

| Intent concept (§7.1) | `narrativeRole` (§7.3) | Purpose | Typical position | Preferred archetypes |
|---|---|---|---|---|
| opening | `opening` | One clear promise of what the audience gets | 1 | statement, image-led |
| context | `context` | Shared background, why now | early | three-part framework, scenario journey |
| key statement | `statement` | A single claim that deserves its own page | anywhere (sparingly) | statement |
| comparison | `comparison` | Two+ options/sides evaluated side by side | middle | two-column comparison, comparison matrix, before/after |
| process | `process` | How something works, step by step | middle | process flow |
| timeline | `timeline` | When things happen / happened | middle | timeline |
| scenario | `scenario` | A situation the audience recognizes | middle | scenario journey |
| case study | `scenario` | A concrete real example/person | middle | scenario journey, before/after |
| data | `data` | Numbers that support a claim | middle | focused metric, data story |
| action | `action` | What the audience must do next | late | action cards |
| summary | `closing` | Compress the deck to its essentials | late | statement, three-part framework |
| closing | `closing` | Restrained wrap: decision asked or next step | last | statement, action cards |

Rules:
- A deck must contain at least one `opening`, one `action` or `closing`, and ≥2 distinct non-`context` intents (otherwise it's a wall of background).
- `statement` is capped (≤ ⌈n/4⌉ of slides) — if everything is a statement, nothing is.

---

## 2. Visual archetypes

Twelve visual forms (brief §7.2). Each maps to one or more official EY layout families (names shared across light/dark; per-theme indices resolved by `TEMPLATE_THEME_SELECTION.md`).

| Archetype | Layout family (official) | Content budget | Light | Dark | Notes |
|---|---|---|---|---|---|
| `statement` | Key Statement / Title Only | 1 sentence ≤ 20 words | ✅ | ✅ (Spectrum variant for emphasis) | No bullets. Big type. |
| `two-column-comparison` | Two Content | 2 cols × ≤4 bullets or 2×60 words | ✅ | ✅ | Each col needs a header, not just text |
| `three-part-framework` | Three Content / Three Content with Highlight | 3 cols × ≤3 bullets | ✅ | ✅ | Highlight variant = one col is the point |
| `process-flow` | Three/Four Content (numbered) | 3–5 steps × ≤25 words | ✅ | ✅ | Steps are numbered, ordered, parallel grammar |
| `timeline` | Three/Four Content (dated) | 3–5 milestones × date+≤15 words | ✅ | ✅ | Real dates only (no fabricated ones) |
| `scenario-journey` | Content and Image / Three Content | 1 persona × 3–5 stages | ✅ | ✅ (image optional) | Concrete person/situation, not theory |
| `before-after` | Two Content | 2 states × ≤4 bullets | ✅ | ✅ | Explicit before/after headers |
| `comparison-matrix` | Comparison / Table | rows × cols, header row required | ✅ | ✅ | Real table/header semantics; visible takeaway; complete plain-text equivalent in notes; no color-only mapping |
| `focused-metric` | Key Numbers | 2–6 numbers × label ≤8 words | ✅ | ✅ | Only numbers present in source input |
| `image-led-explanation` | Content and Image / Quote and Full Image | ≤40 words + one image | ✅ | ✅ | Image must exist; never a fake chart |
| `action-cards` | Three Content with Highlight / Four Content | 3–4 actions × owner+verb ≤15 words | ✅ | ✅ | Each card starts with a verb; cards are parallel, unordered |
| `data-story` | Key Numbers + Content | 1 claim + 2–4 supporting numbers + takeaway | ✅ | ✅ | Numbers from source only; the takeaway sentence states the "so what" |

Fallback rule: prefer the simplest truthful structure — do not force a visual archetype merely to appear designed. If nothing genuinely fits, in order of preference keep a single key statement, use a short paragraph, merge the point into a neighbouring slide, defer until the needed asset/fact exists, ask the user, or mark the slide `needs design judgment`. A simple content page is honest; a forced three-card or two-column spread that adds no meaning is not. Never pad content into a structure it does not earn.

---

## 3. Planner output — `ComposedSlidePlan`

This is the exact schema required by brief §7.3. Every slide the planner emits carries
all of these fields; the renderer consumes them mechanically and makes no design
decisions of its own.

```ts
interface ComposedSlidePlan {
  id: string;
  order: number;
  /** Narrative role — one of the 10 enum values.
        §1 maps the 12 intent concepts onto these. */
  narrativeRole:
    | "opening"
    | "context"
    | "statement"
    | "comparison"
    | "process"
    | "timeline"
    | "scenario"
    | "data"
    | "action"
    | "closing";
  /** Unique native title (brief §8.2). MUST differ from keyMessage (Quality Rule 1). */
  title: string;
  /** ONE sentence the audience must retain. */
  keyMessage: string;
  /** Visual archetype — one of the 12 (§2) */
  visualArchetype: string;
  /** Official EY layout family name, resolved per theme by TEMPLATE_THEME_SELECTION.md */
  layoutFamily: string;
  /** Which official template systems this slide survives in — lets a theme
        switch re-map the layout without breaking the slide (brief §6) */
  templateCompatibility: Array<"ey-light" | "ey-dark">;
  /** Content budget — hard caps the renderer enforces (split before shrinking, Rule 4) */
  contentBudget: {
    maxWords?: number;
    maxItems?: number;
    maxLines?: number;
  };
  /** What non-text element is needed, if any. `required:true` with no source blocks
        emission — no fabricated charts/images (Rule 7). */
  visualAssetRequirement?: {
    required: boolean;
    type?: "photo" | "diagram" | "chart" | "icon" | "none";
    purpose?: string;
  };
  /** Per-slide accessibility contract (brief §8) — e.g. reading order, alt text,
        color-not-sole-signal, language tagging, plain-text equivalent */
  accessibilityRequirements: string[];
  /** What the presenter says that is NOT on the slide */
  speakerNoteIntent?: string;
  /** Facts/numbers/dates that must exist in the source input before this slide is
        allowed (guards Rule 7) */
  factualInputsRequired?: string[];
}
```

The planner guarantees `title` and `keyMessage` are not identical strings (Rule 1); the
Human Voice Layer may polish both but never merge them. `speakerNoteIntent` ensures the
slide doesn't carry everything — the deck + notes together tell the story.
`factualInputsRequired` and `visualAssetRequirement.required` are the two fields that
make "do not fabricate data" (Rule 7) enforceable rather than aspirational.

---

## 4. Whole-deck pacing

A deck is a rhythm, not a list. Borrowing the anchor/dense/breathing model:

- **Anchor** pages (`key-statement`, `opening`, `closing`): low density, big type.
- **Dense** pages (`data`, `process`, `comparison`): high density, structured.
- **Breathing** pages (`case-study`, `image-led`): medium density, visual.

Pacing rules:
1. No more than **2 dense pages in a row** — insert an anchor or breathing page between.
2. Expressive pages (Spectrum frame / full image / Key Statement) used **selectively**: ≤ ⌈n/3⌉ of the deck. All-expressive is as flat as all-bullets.
3. First two pages must not both be dense.
4. The deck should alternate background weight (light content ↔ dark/Spectrum emphasis) rather than "one colored cover, then all white".
5. Total deck word count is bounded by `n_slides × 60` as a soft target; over → split slides, don't shrink type (Rule 4).

---

## 5. Quality rules

Each rule names **where it is enforced** — several are planner-level, because the Human Voice Layer (Part 3) structurally cannot catch cross-field/content-planning defects.

| # | Rule | Enforced by | Detection |
|---|---|---|---|
| 1 | Title and key message must not duplicate | **Planner** (this engine) | Normalize(title) ≠ normalize(keyMessage); also flag when one is a substring of the other. This is Bug C from the Humanizer audit — it lives here, not in a regex. |
| 2 | No placeholder text may remain | **Renderer + validator** | Reject any shape whose text matches `Click to add|单击此处|添加文本`; refuse to emit unfilled placeholders. |
| 3 | No default-to-bullets when a visual structure fits | **Planner** | If content has ≥2 parallel items/comparison/steps/dates/numbers, archetype must not be bare `Title and Content`. |
| 4 | Split content before shrinking below readable size | **Planner + renderer** | If a column exceeds `maxBulletsPerColumn` or `maxTotalWords`, split into a new slide; never drop font below `minFontPt`. |
| 5 | Whole-deck visual pacing | **Planner** | §4 checks run over the full `ComposedSlidePlan[]`, not per slide. |
| 6 | Expressive pages used selectively | **Planner** | Expressive count ≤ ⌈n/3⌉; ≥1 expressive in decks ≥6 slides (avoid all-white). |
| 7 | Do not fabricate charts or statistics | **Planner + provider contract** | `metric`/`timeline` archetypes only allowed if the numbers/dates exist in the source input; `visualAsset.mustExist` blocks invented images. |
| 8 | Preserve official EY template rules | **Template layer + validator** | Only official layout families used; yellow highlight ≤ limit per layout; master/logo/footer never touched; no off-theme colors. |

---

## 6. Worked example — the brief §9 six-slide benchmark

This is the target the manual benchmark must hit. Topic: **技术无障碍如何进入日常工作**.
Note every page gets a *different* archetype, the title never repeats the key message,
and the exact titles below come from brief §9.

| # | narrativeRole | title (brief §9) | keyMessage (≠ title) | archetype | layoutFamily | budget | a11y contract | noteIntent |
|---|---|---|---|---|---|---|---|---|
| 1 | opening | 技术无障碍，不是少数人的特殊功能 | 让每一位员工都能平等参与日常工作 | statement | Title Slide — Dark: Spectrum opening; Light: Core title | title + subtitle | decorative frame marked decorative; title tagged zh-CN | introduce the session, no compliance language |
| 2 | context | 障碍会随着人和情境改变 | 每个人都可能在某个时刻遇到障碍，障碍不是少数人的标签 | three-part-framework | Three Content (permanent / temporary / situational) | 3 cols × ≤3 bullets | text labels not color alone; L→R reading order; Alt Text summarizes the three-category relationship | a real example of each type |
| 3 | comparison | 同一个功能，往往帮助不止一种人 | 无障碍功能服务的是多种处境，不只一种身份 | comparison-matrix | Comparison / Table (feature × who it helps) | 3 rows, header row required | table/header semantics; visible takeaway; complete plain-text equivalent; no color-only mapping | map each feature to a persona live |
| 4 | scenario | 一次结膜炎，可能改变一天的工作方式 | 临时障碍也能靠既有功能恢复正常工作节奏 | scenario-journey | Content and Image / Three Content (5-stage journey) | 1 persona × 5 stages | every step has visible text; arrows not the sole indicator; Alt Text = full journey; detailed description in notes; no invented medical claim | walk through the day step by step |
| 5 | action | 邮件、会议和 PPT，都可以更容易被接收 | 三个高频场景各有一个立刻可做的动作 | action-cards | Three Content (email / meeting / PPT cards) | 3 cards × verb-first | non-color labels; reading order email→meeting→PPT; notes add examples | demo one change per channel |
| 6 | closing | 从明天开始，先做三件小事 | 小的默认改变比一次性大改造更可持续 | process-flow (numbered action sequence) | Three Content with Highlight (1 / 2 / 3) | 3 numbered actions | number + text, not color only; strong closing contrast; plain-text equivalent; no generic inspirational ending | ask each person to commit to one |

Light version: same plans, `templateCompatibility` includes `"ey-light"`, cover uses the
Light Core title layout instead of Spectrum. The two versions must look **materially
different** (dark system throughout vs light system throughout), not "dark cover + white
body" — brief §6 hard rule.

---

## 7. Implementation phases (after benchmark approval)

1. **Phase 0 (prereq):** rebuild `layoutMap.ts` from the corrected Part 4 table + a flat-index regression test. *(Without this, every archetype below renders the wrong layout.)*
2. **Phase 1:** `ComposedSlidePlan` types + intent/archetype enums + the 8 quality rules as pure functions (unit-testable, no AI).
3. **Phase 2:** rule-based planner that maps outline sections → `ComposedSlidePlan[]` (deterministic, like the mock provider — no AI needed to prove the design works).
4. **Phase 3:** pacing pass over the full deck (§4).
5. **Phase 4:** swap the rule-based planner for an AI planner behind the same `ComposedSlidePlan` contract; the quality rules become the acceptance gate.

The benchmark (Part 6) is built **by hand** using this design, not by any planner — it exists to prove the design produces better decks before we automate it.
