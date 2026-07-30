# Template Theme Selection — Light / Dark / Auto

> Date: 2026-07-24
> Scope: Product data model + template profiles + layout (COM/OpenXML) mapping + selection UI. Design only — no product code changed in this pass.
> Evidence: real `.potx` archive inspection (`scripts/verify-layout-index.ps1` → `tmp/flat-index-both.txt`), COM layout dump (`scripts/dump-dark-layouts.ps1` → `tmp/dark-layout-placeholders.txt`), and source reads of the generation pipeline.
>
> Verdict first: **`ey-light` exists and is the only path that works. `ey-dark` exists as a profile but is (a) never reachable — the mock provider hard-codes `theme:"light"` — and (b) its layout-index mapping is verifiably wrong against the real Dark v2.5 archive. `auto` does not exist. The UI is a free-text box. The "one dark cover + white body" the user saw is NOT a dark template; it is a light deck with one expressive cover layout.**

---

## 1. Answers to the three data-model questions

| Required option | Present in data model? | Evidence |
|---|---|---|
| `ey-light` | ✅ Present, and the only path actually exercised | `eyGlobalLightTemplate` (`src/core/templates/eyProfiles.ts:290`); `mockProvider.ts:931` hard-codes `templateProfileId:"ey-global-light-v2.5"` |
| `ey-dark` | ⚠️ Profile exists but is unreachable **and** its mapping is wrong | `eyGlobalDarkTemplate` (`eyProfiles.ts:316`) is a mechanical copy of the light families with only `background` flipped to `solid-dark`; nothing ever sets `theme:"dark"` |
| `auto` | ❌ Absent | No `auto` anywhere in `src/`, `types/`, or the store |

### Why the deck is always white — the full evidence chain

1. The user's "Template style" input is a **free-text** `<input placeholder="Default">` (`components/composer/InputComposer.tsx`), typed as `templateStyle: string` (`types/ai.ts:16`).
2. `templateStyle` is **never consumed**. The mock provider ignores it and hard-codes:
   ```ts
   // src/adapters/ai/mockProvider.ts:931-932
   templateProfileId: "ey-global-light-v2.5",
   theme: "light",
   ```
3. The export route selects the profile purely from `artifact.theme` (`app/api/export/route.ts:51-53`) — which is always `"light"`.
4. `pptxAdapter.ts:275` derives the layout index set from `artifact.theme` — always `"light"`.

So even a user who types "dark" gets a light deck. There is no wiring from intent → theme at all.

---

## 2. The layout-index mapping is verifiably broken (P0)

The product's OpenXML pipeline (`pptxAdapter.ts`) references layouts by **flat file number**: `layoutFileNum = resolveLayoutIndex(family, theme) + 1` → `ppt/slideLayouts/slideLayout{N}.xml` (`pptxAdapter.ts:337-351`). I extracted the real `cSld name` of every `slideLayoutN.xml` from both v2.5 archives and cross-checked `layoutMap.ts`.

### Dark: every `darkIndex` is wrong

| family | `layoutMap.darkIndex` | Actually resolves to (Dark v2.5) | Correct index |
|---|---|---|---|
| Title and Content | 1 | Two Content `[SPECTRUM]` | 9 |
| Title Only | 9 | Title and Content `[DARK]` | 17 |
| Two Content | 2 | Three Content `[SPECTRUM]` | 10 |
| Three Content | 3 | Three Content w/ Highlight `[SPECTRUM]` | 11 |
| Three Content with Highlight | 4 | Content and Image `[SPECTRUM]` | 12 |
| Four Content | 14 | Key Numbers `[DARK]` | 21 |
| Content and Image | 5 | Key Numbers `[SPECTRUM]` | 13 |
| Key Numbers | 6 | Video and Caption `[SPECTRUM]` | 14 |
| Video and Caption | 7 | Team `[SPECTRUM]` | 15 |
| Eight Content | 15 | Video and Caption `[DARK]` | 22 |
| Title Slide | 25 | Two Content and Image `[Small DARK]` | 31 |
| Title Slide Spectrum | 26 | Three Content and Image `[Small DARK]` | 32 |
| Title Slide Frame Yellow | 28 | Team `[Small DARK]` | 34 |
| Section Header | 38 | Title Slide Frame 3 `[Core]` | 43 |
| Key Statement | 47 | Section Header 5 `[Core]` | 51 |
| Quote and Full Image | 49 | Agenda `[Core]` | 53 |
| Contents | 45 | Section Header 3 `[Core]` | 49 |

**17 / 17 wrong.** Flipping `theme` to `"dark"` today would produce decks where a "Title Slide" is actually a "Two Content and Image" layout, a "Key Statement" is a "Section Header 5", etc.

### Light: only 1 of 17 `lightIndex` values is correct

| family | `layoutMap.lightIndex` | Actually resolves to (Light v2.5) | Correct index |
|---|---|---|---|
| Title and Content | 0 | Title and Content ✅ | 0 |
| Title Only | 1 | Two Content ❌ | 8 |
| Two Content | 3 | Three Content w/ Highlight ❌ | 1 |
| Three Content | 4 | Content and Image ❌ | 2 |
| Three Content with Highlight | 7 | Team ❌ | 3 |
| Four Content | 5 | Key Numbers ❌ | 13 |
| Content and Image | 8 | Title Only ❌ | 4 |
| Key Numbers | 21 | Teams ❌ | 5 |
| Eight Content | 6 | Video and Caption ❌ | 14 |
| Video and Caption | 12 | Three Content ❌ | 6 |
| Title Slide | 17 | Two Content and Image ❌ | 24 |
| Title Slide Spectrum | 18 | Three Content and Image ❌ | 25 |
| Title Slide Frame Yellow | 20 | Team ❌ | 27 |
| Section Header | 19 | Video and Caption ❌ | 36 |
| Key Statement | 22 | Title Only ❌ | 44 |
| Quote and Full Image | 23 | Title Only without line ❌ | 46 |
| Contents | 13 | Four Content ❌ | 42 |

### Why nobody noticed

Two independent generation paths mask each other:

- **COM test scripts** (`scripts/generate-tests-b-e.ps1`, Test E/F) select layouts through PowerPoint COM `CustomLayouts` with their own logic. They **never touch `layoutMap.ts`** — which is why the compatibility tests pass.
- **Product OpenXML pipeline** (`pptxAdapter.ts` + `layoutMap.ts`) is what the web UI's export actually uses. Its mapping is broken, but it is masked because the mock provider emits almost exclusively `Title and Content` — the single correct entry — so output looks "correct but boring" rather than obviously broken.

**Consequence for the whole roadmap:** the Deck Composition Engine (Part 5) cannot "choose a visual form per slide" until this mapping is rebuilt. The moment it requests `Two Content` / `Three Content` / `Key Numbers` / `Title Slide`, the current table returns the wrong layout. **Rebuilding `layoutMap.ts` against the verified flat index is a hard prerequisite for Part 5/6 coding.**

---

## 3. What the two templates actually contain

Both are multi-design `.potx` files; "dark" is not "light with the background recolored".

### Light v2.5 — 77 layouts, 4 designs
| Design | Flat range | Role |
|---|---|---|
| Large Text `[LIGHT]` | 0–9 | Standard light content (big type) |
| Small Text `[LIGHT]` | 10–23 | Dense content, adds Four/Eight Content, *Content and Image variants |
| EY Core Slides | 24–50 | Title slides, Section Headers, Contents, Agenda, Key Statement, Quote |
| 1_EY Core Slides | 51–76 | Duplicate guidance copy — exclude |

### Dark v2.5 — 58 layouts, 4 designs
| Design | Flat range | Role |
|---|---|---|
| Large Text `[SPECTRUM]` | 0–8 | Dark + Spectrum Frame + on-slide Logo — the signature expressive dark look |
| Large Text `[DARK]` | 9–17 | Standard dark content (no spectrum frame) |
| Small Text `[DARK]` | 18–30 | Dense dark content, adds Four/Eight Content, *Content and Image variants |
| EY Core Slides | 31–57 | Title Slide, Title Slide Spectrum 2/3, Frame Yellow/Writer/1-7, Section Header 1-6, Contents, Agenda, Key Statement 1/2, Quote and Full Image |

Key point: the dark template has its **own** content designs (`[SPECTRUM]`, `[DARK]`, `Small DARK`). The current `eyGlobalDarkTemplate` reuses the light family list and only flips a `background` string — it does not reflect any of this, and its `sourceLayoutId`s (`layout-0`, `layout-15`, …) are light-derived and meaningless for the dark archive.

---

## 4. Proposed data model

### 4.1 Theme choice (user-facing) and resolved theme (machine)

```ts
/** What the user picks in the UI. */
export type PresentationThemeChoice = "auto" | "ey-light" | "ey-dark";

/** What the pipeline actually uses after resolution. */
export type ResolvedTheme = "light" | "dark";
```

- Keep `SlidesArtifact.theme: "light" | "dark"` as the **resolved** value (it already exists and drives `pptxAdapter`).
- Add a separate `themeChoice: PresentationThemeChoice` + `themeRationale?: string` on the artifact/request so an `auto` decision is auditable and overridable.
- `auto` is resolved **once at outline time** by the planner (see §5), never per-slide, so the whole deck stays on one template. (Mixing light/dark `.potx` in one file is not how the official templates are meant to be used.)

### 4.2 Independent template profiles

`eyGlobalDarkTemplate` must be rebuilt from the real dark archive, not copied from light. Each profile carries its **own** `layoutFamilies` with correct flat `sourceLayoutId`s, plus a per-theme COM/OpenXML index map. The two profiles share family *names* (so the composition engine can speak one vocabulary) but each name resolves to a **theme-specific index**.

Corrected base mapping (from verified flat index; prefer Large Text for standard type, Small Text only for dense layouts, Core for title/section/statement):

| family | light index | dark index | dark design used |
|---|---|---|---|
| Title and Content | 0 | 9 | Large `[DARK]` |
| Two Content | 1 | 10 | Large `[DARK]` |
| Three Content | 2 | 11 | Large `[DARK]` |
| Three Content with Highlight | 3 | 12 | Large `[DARK]` |
| Content and Image | 4 | 13 | Large `[DARK]` |
| Key Numbers | 5 | 14 | Large `[DARK]` |
| Video and Caption | 6 | 15 | Large `[DARK]` |
| Title Only | 8 | 17 | Large `[DARK]` |
| Four Content | 13 | 21 | Small `[DARK]` |
| Eight Content | 14 | 22 | Small `[DARK]` |
| Title Slide | 24 | 31 | Core |
| Title Slide Spectrum | 25 | 32 | Core (Spectrum 2) |
| Title Slide Frame Yellow | 27 | 34 | Core |
| Section Header | 36 | 43 | Core |
| Contents | 42 | 49 | Core |
| Key Statement | 44 | 51 | Core |
| Quote and Full Image | 46 | 53 | Core |

Expressive dark option: for an emphasis page in a dark deck, the planner may select the `[SPECTRUM]` variant (e.g. dark Title and Content = 0) instead of `[DARK]` — this is how "use expressive pages selectively" gets a concrete dark-native mechanism.

### 4.3 Where resolution lives

```
user themeChoice (auto|ey-light|ey-dark)
   └─[planner resolves once]→ ResolvedTheme (light|dark)
        └─ templateProfileId = ey-global-{light|dark}-v2.5
        └─ pptxAdapter reads profile.sourceAssetPath (.potx)
        └─ resolveLayoutIndex(family, theme) uses the CORRECTED per-theme index table
```

`mockProvider` must stop hard-coding `theme:"light"`; it should read the resolved theme from the request.

### 4.4 Complete `ey-light` / `ey-dark` profiles (brief §6)

Brief §6 requires each template profile to identify: source `.potx`, supported layouts,
expressive / neutral / data / image / legal layouts, accessibility constraints, content
budgets, and COM placeholder mapping. Both profiles below are read from the verified flat
index (`tmp/flat-index-both.txt`) and the COM placeholder dump
(`tmp/dark-layout-placeholders.txt`) — **not** copied from one another.

#### 4.4.1 `ey-light`

- **Source `.potx`:** `private-assets/templates/ey/slides/light/EY_Global_Light_v2.5.potx`
- **Designs:** Large Text `[LIGHT]` (flat 0–9) · Small Text `[LIGHT]` (10–23) · EY Core Slides (24–50) · 1_EY Core Slides (51–76, **excluded** — duplicate guidance copy)

| Category | Layouts (name → corrected flat index) |
|---|---|
| Supported (canonical) | Title and Content→0, Two Content→1, Three Content→2, Three Content w/ Highlight→3, Content and Image→4, Key Numbers→5, Video and Caption→6, Title Only→8, Four Content→13, Eight Content→14, Title Slide→24, Title Slide Spectrum 2→25, Title Slide Frame Yellow→27, Section Header→36, Contents→42, Key Statement→44, Quote and Full Image→46 |
| Expressive | Title Slide→24, Title Slide Spectrum 2→25, Title Slide Frame Yellow→27, Key Statement→44, Quote and Full Image→46 |
| Neutral | Title and Content→0, Title Only→8, Two Content→1, Three Content→2, Three Content w/ Highlight→3, Section Header→36, Contents→42 |
| Data | Key Numbers→5, Four Content→13, Eight Content→14 |
| Image | Content and Image→4, Video and Caption→6, Quote and Full Image→46, Video→47 |
| Legal / boilerplate | Boilerplate→49, Blank→48 |

#### 4.4.2 `ey-dark`

- **Source `.potx`:** `private-assets/templates/ey/slides/dark/EY_Global_Dark_v2.5.potx`
- **Designs:** Large Text `[SPECTRUM]` (flat 0–8) · Large Text `[DARK]` (9–17) · Small Text `[DARK]` (18–30) · EY Core Slides (31–57)

| Category | Layouts (name → corrected flat index) |
|---|---|
| Supported (canonical) | Title and Content→9, Two Content→10, Three Content→11, Three Content w/ Highlight→12, Content and Image→13, Key Numbers→14, Video and Caption→15, Title Only→17, Four Content→21, Eight Content→22, Title Slide→31, Title Slide Spectrum 2→32, Title Slide Frame Yellow→34, Section Header→43, Contents→49, Key Statement→51, Quote and Full Image→53 |
| Expressive | **entire Large Text `[SPECTRUM]` design (0–8)** as the dark-native expressive variant of each content family, plus Title Slide Spectrum 2→32, Title Slide Frame Yellow→34, Key Statement→51, Quote and Full Image→53 |
| Neutral | Large Text `[DARK]` content layouts: Title and Content→9, Two Content→10, Three Content→11, Three Content w/ Highlight→12, Title Only→17, Section Header→43, Contents→49 |
| Data | Key Numbers→14, Four Content→21, Eight Content→22 |
| Image | Content and Image→13, Video and Caption→15, Quote and Full Image→53, Video→54 |
| Legal / boilerplate | Blank→55 (**Dark v2.5 has no dedicated Boilerplate layout** — Light has Boilerplate→49; put legal text on Blank, or switch that one slide to the Light profile) |

> **Expressive mechanism in Dark.** Each canonical content family has **two** dark variants —
> `[DARK]` (neutral, e.g. Title and Content→9) and `[SPECTRUM]` (expressive, e.g.
> Title and Content→0, adds the Spectrum frame + on-slide logo). "Use expressive pages
> selectively" resolves concretely to picking `[SPECTRUM]` vs `[DARK]` per slide. This is
> why "one dark cover + white body" is wrong: a real Dark deck uses `[DARK]`/`[SPECTRUM]`
> content designs **throughout**, never Light content layouts.

#### 4.4.3 Accessibility constraints (per profile)

| Constraint | ey-light | ey-dark |
|---|---|---|
| Text/background contrast | Dark text on white — inherently ≥4.5:1 for body | White/light text on dark — verify ≥4.5:1; Yellow `#ffe600` on dark is high-contrast, allowed for emphasis |
| Yellow usage | Yellow on white **fails** contrast → yellow only for frames/accents, never body text | Yellow on dark is fine for emphasis text and highlight lines |
| Dark background allowed | n/a | ✅ allowed (brief §8.3) provided contrast + reading order hold |
| Decorative assets | Background pictures (`Picture N`), logo groups, frame shapes → mark decorative, exclude from reading order | Same — `[SPECTRUM]` layouts carry a Background picture + logo group that must be decorative |
| Layouts **without** a native title PH | Key Statement→44, Quote and Full Image→46, Agenda→43 → hidden-title technique required | Key Statement→51, Quote and Full Image→53, Agenda→50 → hidden-title technique required |
| CJK | EY CJK font; verify zh-CN run tagging + rendering | Same |
| Footer/date/slide-number | PH types 15/16/13 present on most content layouts — fill or remove, no residue | Same |

#### 4.4.4 Content budgets (per layout family)

| Layout family | Budget |
|---|---|
| Title Slide / Spectrum / Frame Yellow | title ≤ ~20 CJK chars (≈12 EN words) + subtitle ≤ ~24 CJK chars |
| Title and Content | ≤ 6 bullets × ≤ 20 CJK chars |
| Two Content | 2 cols × ≤ 4 bullets |
| Three Content / w/ Highlight | 3 cols × ≤ 3 bullets |
| Four Content | 4 cols × ≤ 3 short bullets |
| Eight Content | 8 cells × ≤ 10 CJK chars |
| Key Numbers | 3 numbers + 3 labels (label ≤ 8 CJK chars) |
| Key Statement | 1 sentence ≤ 20 words / ≤ 30 CJK chars |
| Content and Image | ≤ 40 words + 1 image |
| Quote and Full Image | quote ≤ 40 words + attribution |

(These match the archetype budgets in `docs/DECK_COMPOSITION_ENGINE.md` §2; the renderer
enforces whichever is tighter.)

#### 4.4.5 COM placeholder mapping

Placeholder type constants (`PpPlaceholderType`): phTitle=1, phBody=2, phCenterTitle=3,
phSubtitle=4, phObject=7, phMedia=10, phPicture=18, phFooter=15, phSlideNumber=13,
phDate=16. (type=11 = org-chart/SmartArt — used for the highlight lines.)

| Layout family | Title PH | Content PH | Other PH | Access pattern |
|---|---|---|---|---|
| Title Slide / Spectrum 2/3 / Frame Yellow | phTitle (1) | phSubtitle (4) | phBody (2) = date/author line | by type |
| Section Header | phTitle (1) | phBody (2) | — | by type |
| Contents | phTitle (1) | phBody (2) ×2 | — | by type + position |
| Title and Content | phTitle (1) | phObject (7) ×1 | footer 15 / date 16 / slidenum 13 | by type |
| Title Only | phTitle (1) | — | footer/date/slidenum | by type |
| Two Content | phTitle (1) | phObject (7) ×2 | footer/date/slidenum | by type + Left order |
| Three Content / w/ Highlight | phTitle (1) | phObject (7) ×3 | highlight line (11) ×3 | by type + Left order |
| Four Content | phTitle (1) | phObject (7) ×4 | footer/date/slidenum | by type + Left order |
| Eight Content | phTitle (1) | phObject (7) ×8 | footer/date/slidenum | by type + position |
| Content and Image | phTitle (1) | phObject (7) ×1 | phPicture (18) ×1 | by type |
| Key Numbers | phTitle (1) | phBody (2) ×6 (top 3 = numbers, bottom 3 = labels) | footer/date/slidenum | by type + Top order |
| Video and Caption | phTitle (1) | phMedia (10) ×1 + phBody (2) ×1 | footer/date/slidenum | by type |
| Key Statement | **none** → hidden title required | phBody (2) ×1 (statement) | footer/date/slidenum | add off-screen title |
| Quote and Full Image | **none** → hidden title required | phBody (2) ×4 | footer/date/slidenum | add off-screen title |
| Agenda | **none** → hidden title required | phBody (2) ×6 | — | add off-screen title |
| Boilerplate (Light only) | phTitle (1) | phBody (2) | legal text | by type |

**Access pattern note:** the reliable COM pattern is to iterate `slide.Shapes`, read
`shape.PlaceholderFormat.Type`, and — when a layout has several PHs of the same type
(Two/Three/Four/Eight Content, Key Numbers) — order them by `.Left`/`.Top`. Do not rely on
the `.Placeholders.Item(n)` ordinal, which differs across designs.

---

## 5. `auto` selection heuristics (Deck Planner responsibility)

`auto` recommends Light or Dark from signals already available at outline time. Recommendation only — the user can always override.

| Signal | Push toward Dark | Push toward Light |
|---|---|---|
| Scenario | training, internal-sharing, keynote, workshop | management-briefing, project-update, formal report |
| Content density | low–medium, statement-led | high, table/number-heavy, dense bullets |
| Expressive ratio | many statement/comparison/image pages | mostly content pages |
| Audience | broad / mixed, storytelling | leadership, decision-focused |
| User language in brief | "有冲击力 / 分享 / 培训 / engaging" | "正式 / 汇报 / formal / detailed" |

Output must be explainable, e.g. `themeRationale: "Training scenario with 40% statement slides → Dark recommended"`. Default when signals conflict: **Light** (safer for formal EY use).

---

## 6. UI requirements (spec, not built yet)

The current free-text "Template style" box is replaced by a **Presentation style** selector:

1. Three options with visual thumbnails rendered from the real templates:
   - `Auto (Recommended)` — shows which theme it would pick + one-line rationale
   - `Light` — "清晰、正式,适合内容与数据较多的汇报"
   - `Dark` — "更强视觉张力,适合培训、分享与关键陈述"
2. Selectable **before generation** (input stage) and **switchable at outline stage**.
3. Switching theme **re-maps every slide's layout** through the corrected per-theme index table (same family names, new indices) — no slide keeps a light-only layout.
4. Radiogroup semantics (single choice), keyboard accessible, EY Yellow focus ring (after the `globals.css` indigo fix from the UI Taste Audit).
5. Thumbnail = a real rendered cover + one content slide from each `.potx`, not a hand-drawn approximation.

**Definition of done for "dark works":** a deck where the cover uses a Core/Spectrum dark title layout **and** the content pages use `[DARK]`/`Small DARK` content layouts — i.e. visibly dark throughout, not a dark cover on white body slides.

---

## 7. Gap list & implementation order

| # | Gap | Severity | Notes |
|---|---|---|---|
| 1 | `layoutMap.ts` darkIndex 17/17 wrong | P0 | Rebuild from §4.2 table; gate with a flat-index regression test |
| 2 | `layoutMap.ts` lightIndex 16/17 wrong | P0 | Same rebuild; currently masked by Title-and-Content-only output |
| 3 | `mockProvider` hard-codes `theme:"light"` | P0 | Read resolved theme from request |
| 4 | `auto` + `themeChoice`/`themeRationale` absent | P1 | Add types + planner resolution (§4.1, §5) |
| 5 | `eyGlobalDarkTemplate` is a mechanical copy | P1 | Rebuild families from real dark archive (§3, §4.2) |
| 6 | UI is free-text, no thumbnails/override | P1 | Build selector per §6 (after UI Taste Audit P0 CSS fix) |
| 7 | No regression test tying index→layout-name per theme | P1 | `scripts/verify-layout-index.ps1` becomes the source of truth for a unit test |

Order: **1 & 2 (correct mapping) → 3 (reachable dark) → 5 (real dark profile) → 4 (auto) → 6 (UI)**. Do not build the selector on top of a broken index table.
