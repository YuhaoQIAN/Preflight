# Accessibility Benchmark Report — 技术无障碍如何进入日常工作

**Covered artifacts**

- `generated/benchmark/accessibility-benchmark-light.pptx`
- `generated/benchmark/accessibility-benchmark-dark.pptx`

**Companion files**

- Plain-text equivalent: `generated/benchmark/accessibility-benchmark-outline.txt`
- Visual / long descriptions: `generated/benchmark/accessibility-benchmark-visual-descriptions.md`
- Slide montages: `generated/benchmark/accessibility-benchmark-montage-{light,dark,comparison}.png`

**Verification sources**

- Microsoft PowerPoint (COM): open / Save As / reopen round-trip — `tmp/benchmark-v2-verify.txt`
- **Microsoft Accessibility Checker (real, in-app)** invoked via `CommandBars.ExecuteMso("AccessibilityChecker")`, results read from the Accessibility Assistant pane via UI Automation — `tmp/benchmark-v2-mschecker.txt`
- Programmatic WCAG / structure audit (Alt Text, titles, run-level language, per-cell & per-shape contrast, notes, links, media) — `tmp/benchmark-v2-a11y.txt`

---

## Overall status

```ts
status: "needs-review"
```

The decks are **structurally clean** — every hard accessibility category that the
Microsoft Accessibility Checker can detect automatically reports **0 issues** in both
themes. The only findings are informational **"Check reading order"** flags, plus a
small number of items that genuinely require a human (contrast of the gradient cover,
a live screen-reader pass). Nothing is blocked.

> **No employee score is produced, and "fully accessible" is NOT claimed.**
> Accessibility is reported per-check below as verified / needs-human / blocked.

---

## Microsoft Accessibility Checker (real, in-app) — headline results

| Checker category | Specific check | Dark | Light |
|---|---|---|---|
| Document Access | Restricted access | **0** | **0** |
| Document Structure | Check reading order | **3** | **5** |
| Document Structure | Duplicate slide title | **0** | **0** |
| Document Structure | Missing slide title | **0** | **0** |
| Document Structure | Unclear hyperlink text | **0** | **0** |
| Tables | Missing table header | **0** | **0** |
| Media and Illustrations | Missing audio or video subtitles | **0** | **0** |
| Media and Illustrations | Missing alt text | **0** | **0** |
| Color and Contrast | Hard-to-read text contrast | **0** | **0** |

The **only** non-zero category is *Check reading order* (informational — the checker
asks a person to confirm the order matches the visual layout). See
`readingOrderChecks` below.

---

## Structured report (`AccessibilityReport`, brief §8.10)

### `slideTitleChecks` — ✅ pass

- 6/6 slides have a **unique, native title placeholder** in both themes
  (`total=6 unique=6 allNonEmpty=True`; checker: duplicate 0, missing 0).
- Titles are conclusion-style and never repeat the key message.
- `resolution: "auto-verifiable"`.

### `readingOrderChecks` — ⚠️ needs human confirmation

- Checker flags: **Dark 3**, **Light 5** ("Check reading order", informational).
- Root causes (diagnosed from the per-slide shape order):
  1. **Cover (S1):** the Spectrum cover layout instantiates the *subtitle* placeholder
     ahead of the *title* in the selection order, so a screen reader may announce the
     subtitle first.
  2. **Table (S3) & flow (S4):** content is added as *new shapes* (a native table / five
     rounded-rectangle steps). Added shapes sort **after** the layout's footer / date /
     slide-number placeholders, so those small items can be announced before the main
     content.
  3. Slides whose body lives in a *content placeholder* (S2/S5/S6) are **not** flagged in
     Dark, because placeholder order already puts body before footer.
- Within the S4 flow, the five steps read left→right in the correct order; arrows are
  decorative and are not relied on for order.
- `severity: "info"`, `resolution: "needs-human"` — confirm/adjust via
  **Review → Reading Order Pane**. This was deliberately **not** "fixed" by Z-order
  surgery: reordering shapes risks breaking the verified layout, and the correct order
  is a human accessibility judgement.

### `visualAlternativeChecks` — ✅ pass

- Native table (S3): `AlternativeText` = full plain-text summary of the matrix; header
  row present (checker: missing table header 0).
- Scenario flow (S4): all **5 step boxes carry Alt Text** (`withAlt=5`); the **4 arrows
  are marked `Decorative`** (`decorative=4`); "Three Content with Highlight" decorative
  line placeholders (type 11) are marked decorative.
- Checker: **Missing alt text 0** in both themes.
- One **complex visual long description** (the S4 journey) lives in the speaker notes
  and in `visual-descriptions.md`.
- `resolution: "auto-verifiable"`.

### `contrastChecks` — ✅ pass (with one human caveat)

- Programmatic WCAG 2.1 relative-luminance audit of **every table cell and every filled
  text shape**: **0** below threshold (4.5:1 normal text / 3:1 large text).
  Checker: **Hard-to-read text contrast 0** in both themes.
- Representative computed ratios: black-on-white 21:1; black-on-EY-Yellow `#ffe600`
  ≈ 16.5:1 (table header, accent step); white-on-dark `#2a2a34` ≈ 14.2:1 (dark body).
- **Caveat (`needs-human`):** the cover/closing *Spectrum gradient* background is a
  multi-stop image; its worst-case text contrast was **not instrumentally measured**.
  White title text on the dark gradient reads clearly in the exported PNGs, but a
  colour-contrast analyser pass is recommended.

### `colorDependencyChecks` — ✅ pass

- No meaning is carried by colour alone:
  - S4 flow steps are **numbered 1–5** (the yellow accent on step 5 adds emphasis but the
    number + text carry the meaning);
  - S3 columns are **text-labelled** (功能 / 直接帮助 / 同样帮助);
  - S6 actions are **numbered 1/2/3**;
  - S2 categories are **text-labelled** (永久性 / 临时性 / 情境性).
- `resolution: "auto-verifiable"` (structural) — final design judgement is human.

### `languageChecks` — ✅ pass

- **Run-level** audit: every run containing CJK characters is tagged
  `LanguageID 2052` (zh-CN) — **0 untagged CJK runs**.
- Digit / Latin runs ("1", "PPT", "Read Aloud") are correctly `1033` (en-US) — this is
  the *desired* bilingual behaviour so a screen reader applies English phonetics only to
  English tokens.
- Document-level `dc:language = zh-CN` set in `docProps/core.xml`, plus `dc:title`,
  `dc:subject`, `cp:keywords`.
- `resolution: "auto-verifiable"`.

### `linkChecks` — ✅ N/A (pass)

- No user hyperlinks are present; nothing to flag (checker: unclear hyperlink text 0).

### `multimediaChecks` — ✅ N/A (pass)

- No audio / video / embedded media; nothing to caption or describe
  (checker: missing audio or video subtitles 0).

### `cognitiveChecks` — ✅ pass (design-level)

- One key message per slide; conclusion-style titles; plain, empathetic Chinese with
  necessary English terms preserved; no compliance-heavy language; no invented medical
  or personal claims (the conjunctivitis slide is framed as a scenario, not a claim).
- `resolution: "auto-verifiable"` for structure; prose quality is a human/Taste pass.

### `equivalentFormatChecks` — ✅ pass

- `accessibility-benchmark-outline.txt` — full plain-text equivalent of all 6 slides.
- `accessibility-benchmark-visual-descriptions.md` — per-slide visual inventory + the S4
  complex-visual long description.
- Speaker notes present on **6/6** slides (each includes an 无障碍说明 line).
- `resolution: "auto-verifiable"`.

---

## §11.4 four-way classification

| Classification | Items |
|---|---|
| **Automatically verified** | unique native titles; Alt Text on table + 5 flow steps; decorative marking (4 arrows + highlight lines); 0 missing alt text (checker); run-level zh-CN tagging; `dc:language=zh-CN`; per-cell/shape contrast ≥ thresholds; notes 6/6; plain-text equivalent; no colour-only meaning; no repair on open; Save As + reopen round-trip. |
| **Automatically improved** | S3 table data-cell fill overridden to brand palette (removed PowerPoint's default **green banding**); decorative shapes given empty Alt Text + `Decorative=true`; footer set to a meaningful deck title (no leftover placeholder prompt). |
| **Requires human review** | reading order (Dark 3 / Light 5 informational flags) via Reading Order Pane; Spectrum gradient cover contrast (instrumental); a live screen-reader read-through (NVDA / Narrator / VoiceOver) with a CJK voice; final plain-language / tone judgement. |
| **Blocked** | none. No check was impossible to run; the items above are *human* tasks, not blocked automation. |

---

## Honest caveats (not hidden)

1. **"Check reading order" flags are left in place** (Dark 3, Light 5). They are
   informational, their root causes are diagnosed above, and resolving them is a human
   judgement made through the Reading Order Pane — not something to force via Z-order.
2. **Gradient contrast is not instrumentally measured.** The Spectrum cover/closing uses
   a multi-stop gradient; worst-case text contrast should be confirmed with a colour
   analyser before this is treated as a WCAG-verified surface.
3. **No live screen-reader pass has been performed.** Automated checks cannot substitute
   for hearing the deck read by NVDA / Narrator / VoiceOver with a Chinese voice.
4. **No multimedia** exists, so caption / audio-description paths are untested by design.
5. The decks are a **hand-curated benchmark**, not AI-generated output; they exist to set
   the quality bar that automated composition must reach before it is allowed to run.
