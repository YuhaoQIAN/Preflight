# Accessibility Object Model

> Date: 2026-07-24
> Status: **Design + benchmark implementation contract.** This defines how accessibility
> is modeled, applied, and verified for the six-slide benchmark and for the future
> composition engine. It is NOT a claim that any output is "fully accessible."
>
> Governing principle (from `09_ACCESSIBLE_DESIGN_BENCHMARK_BRIEF.md` §1):
> accessibility is **not** large text + high contrast + fewer bullets. It is content
> understanding + narrative structure + visual information architecture + brand/template
> use + multiple ways of receiving information + technical metadata + post-generation
> validation + human confirmation for high-risk judgments.

Accessibility in Preflight is a **first-class object model**, not a final checklist.
Every visual object, every slide, and every deck carries structured accessibility data
that the generator writes and the validator checks. This document defines that model
and maps each requirement to a concrete PPTX/COM mechanism.

---

## 0. Why an object model (not a checklist)

A checklist runs at the end and asks "did we remember alt text?" An object model runs
from the start and makes accessibility a typed, enumerable part of every artifact:

- Every **visual object** is classified and carries an alternative (§1).
- Every **slide** carries structure contracts: one native title, reading order,
  placeholder semantics (§2).
- Every **deck** carries perceivable / cognitive / multimedia / link / language /
  inclusion contracts (§3–§8), equivalent formats (§9), and a structured report (§10).

Because the model is typed, the validator can iterate it mechanically and the report is
generated from evidence, not prose. Because every field names a `sourceOfTruth` and a
`requiresHumanReview`, the model never over-claims: generated alternatives are flagged
as generated, and high-risk judgments are routed to a human.

---

## 1. Visual alternatives (§8.1)

Every visual object on a slide is classified before it is rendered. There is no such
thing as "an image that we'll describe later."

```ts
interface VisualAlternative {
  objectId: string;
  classification:
    | "meaningful"   // carries information the audience needs
    | "decorative"   // brand/ornament; excluded from reading order
    | "complex"      // chart/diagram needing a long description
    | "functional";  // a control/link/QR — describes the action, not the pixels
  altText?: string;
  longDescription?: string;
  visibleSummary?: string;
  decorative: boolean;
  sourceOfTruth: "user" | "generated" | "template";
  requiresHumanReview: boolean;
}
```

### 1.1 Classification rules

| Classification | Reading order | Alternative required | Example in EY decks |
|---|---|---|---|
| `meaningful` | Included | `altText` (concise, purpose + takeaway) | A photo illustrating a scenario |
| `decorative` | **Excluded** | none (`decorative: true`) | Spectrum frame, gradient wash, divider lines, logo |
| `complex` | Included | `altText` + `longDescription` (in notes) | A chart, a journey diagram |
| `functional` | Included | `altText` naming the action/destination | A QR code, a hyperlink button |

### 1.2 Alt Text quality rules

Alt Text must:
- communicate the visual's **information purpose**, not its pixels;
- state the **key takeaway**;
- remain **factually grounded** (no invented numbers, identities, or claims);
- avoid **unsupported identity inference** ("a disabled person" unless confirmed);
- avoid **repeating nearby visible text** verbatim;
- stay **concise** for simple visuals (one sentence);
- use a **long description** (speaker notes) for complex visuals;
- avoid generic filler ("an image of a person") when the image serves a clear purpose.

For **charts**, the alt text / long description must include: chart purpose, key trend,
important values, and where the complete data lives (only if true).

**Decorative** Spectrum assets, frames, lines, and background effects are marked
`decorative: true` and excluded from reading order. In PPTX this is realized by leaving
them out of the content placeholder flow and (where the format allows) tagging them so
assistive tech skips them.

### 1.3 PPTX/COM realization

- Alt Text → `Shape.AlternativeText` (and `.Title` where set).
- Decorative → shapes that are pure brand chrome (Spectrum frame, gradient, divider,
  logo) are left as non-placeholder background shapes; the report records them as
  `decorative: true` and the validator confirms they are not in the reading sequence.
- Long description → speaker notes of the owning slide (§9 equivalent formats).

---

## 2. Slide structure (§8.2)

Each slide carries a structure contract the validator enforces:

| Requirement | Rule | PPTX/COM mechanism |
|---|---|---|
| One unique native title | Exactly one title placeholder per slide; text non-empty and unique across the deck | `Shapes.Placeholders(ppPlaceholderTitle)`; validator compares `Slide.Name`/title text |
| Meaningful title text | Title is a conclusion-style statement, not "Slide 2" or a placeholder prompt | Planner (composition engine) + validator regex |
| Logical reading order | Order follows the narrative (title → columns left-to-right → notes), not z-order accidents | Placeholder-native layouts preserve order; validator inspects shape order |
| Correct placeholder semantics | Body text lives in body placeholders, titles in title placeholders — never a floating text box faking a title | COM `PlaceholderFormat.Type` check |
| Decorative excluded | Brand chrome not read aloud | §1.3 |
| Notes bound to the right slide | Each slide's notes describe *that* slide | `Slide.NotesPage` per slide |
| Footer/legal handled | Footer is real text (deck title), not leftover "Insert footer text here" | Footer placeholder overwritten at generation |

**Hidden-title technique:** if a design legitimately has no visible title (e.g. a
full-bleed image), do **not** delete the title. Use an approved hidden-title technique
(a title placeholder positioned off-canvas or with zero-size visible text) so assistive
tech still gets a name. The benchmark does not currently need this, but the engine must
support it rather than emitting an untitled slide.

---

## 3. Perceivable design (§8.3)

| Check | Rule |
|---|---|
| Text/background contrast | Body text meets WCAG AA contrast against its background (≈4.5:1 normal, 3:1 large). Dark slides use white/yellow on near-black; light slides use near-black on white. |
| Image-overlay contrast | Text over imagery requires a scrim/overlay guaranteeing contrast. |
| Chart-label contrast | Axis/legend labels meet the same contrast as body text. |
| Readable text size | No body text below the approved minimum (18pt content, 14pt footnote). Split before shrinking. |
| Line length & spacing | Columns keep a readable measure; no wall-of-text paragraphs. |
| No clipped/overflowing text | Every text frame fits its content; validator flags `TextFrame` overflow. |
| No color-only meaning | Color is never the sole signal; labels/symbols/patterns accompany it. |
| Labels accompany color | Any colored highlight also carries a text label. |
| Zoom & CJK usable | Chinese renders with the theme's CJK font; layout survives 200% zoom. |

**Dark backgrounds and expressive visuals are allowed** when these conditions hold.
Accessibility does not mean "white and plain" — it means contrast, structure, and
alternatives. This is the direct rebuttal to the false equivalence
"accessible = boring."

---

## 4. Cognitive accessibility (§8.4)

| Check | Rule |
|---|---|
| One primary message per slide | Each slide has a single `keyMessage`; the validator rejects two competing claims. |
| Clear hierarchy | Title > key message > supporting points; exactly one visual focal point. |
| Manageable density | Content budget per archetype (composition engine); dense pages are paced, not piled. |
| Explained terminology | Jargon/acronyms defined on first use or in notes. |
| Plain-language option | A plain-language equivalent exists for complex phrasing. |
| Explicit action wording | Actions are verbs with owners, not vague "leverage synergies." |
| Visible summary for complex content | Complex visuals carry a `visibleSummary` or notes summary. |
| Logical progression | Deck order follows the narrative arc; validator checks intent sequence. |
| No duplicated title/key message | `normalize(title) ≠ normalize(keyMessage)` (composition Rule 1). |
| No unnecessary decorative complexity | Ornament never competes with the message. |

---

## 5. Multimedia accessibility (§8.5)

The benchmark contains **no embedded video/audio**, but the model must support it and
the report must state the requirement honestly.

| Requirement | Rule |
|---|---|
| Captions | Any video must have captions; never promise them unless the user confirms availability. |
| Transcripts | Audio/video needs a transcript; only when confirmed. |
| Audio description | Visual-only video needs audio description or a described alternative. |
| Pause/stop controls | Autoplaying motion must be pausable. |
| No inaccessible autoplay | No autoplay-with-sound; no motion that can't be stopped. |
| No flashing content | Nothing flashes >3×/second. |
| Video-and-caption layout | Use the official `Video and Caption` layout, not a freeform video + text box. |

**Hard rule:** never promise captions, recordings, transcripts, or summaries unless the
user confirms they exist. The generator must emit a `⚠️ TO CONFIRM` placeholder instead.

---

## 6. Links and navigation (§8.6)

| Check | Rule |
|---|---|
| Descriptive link text | Links say where they go ("Q3 accessibility plan"), never "click here." |
| QR code alternative | Every QR code has a visible/notes URL equivalent (functional alt text). |
| Logical tab order | Interactive elements follow reading order. |
| Valid destinations | Links resolve; no dead anchors. |
| No "click here" labels | Validator regex rejects vague labels. |
| Keyboard-accessible controls | The Preflight **web UI** (not the PPTX) keeps full keyboard + screen-reader support. |

The benchmark deck contains no hyperlinks, so link checks return "none present —
nothing to fail," which is recorded honestly rather than skipped.

---

## 7. Language metadata (§8.7)

A Chinese deck **must not** be tagged only as English. Language is set at two levels:

| Level | Mechanism | Benchmark value |
|---|---|---|
| Document | `docProps/core.xml` `dc:language` + PowerPoint proofing language | `zh-CN` (Simplified Chinese) |
| Text run | Each `TextRange.LanguageID` set so proofing/AT reads the right language | `msoLanguageIDChineseSimplified` for Chinese runs; `msoLanguageIDEnglishUK/US` for preserved English terms |

For **bilingual** slides, language is set at the text-run level so a screen reader
switches voices correctly between the Chinese body and an embedded English term
(e.g. "Read Aloud," "WCAG"). The benchmark preserves necessary English terms and tags
them as English runs.

Supported values: English (`en`), Simplified Chinese (`zh-CN`), Traditional Chinese
(`zh-TW`).

---

## 8. Inclusive language and imagery (§8.8)

| Check | Rule |
|---|---|
| No unsupported identity assumptions | Don't label a person's identity/disability unless confirmed. |
| No stereotypes | No reductive or stereotyped depiction of any group. |
| No pity/deficit/hero framing | Disability is not tragedy, lack, or inspiration porn. |
| Authentic representation | People are shown as whole professionals, not props. |
| Appropriate regional terminology | Use the audience's accepted terms (e.g. 障碍 / disability, not outdated labels). |
| Whole-deck representation | Inclusion across the deck, not one token slide. |
| Translation-ready | Content works for global audiences; idioms avoided. |

The benchmark's own topic (technical accessibility) makes this section load-bearing: the
deck models **situational** framing (barriers change with context) rather than
deficit framing (people are broken). That framing choice is an accessibility decision,
and it is recorded in the report.

---

## 9. Equivalent formats (§8.9)

Every deck ships with non-visual equivalents. The benchmark produces:

| Format | File | Purpose |
|---|---|---|
| Plain-text outline | `accessibility-benchmark-outline.txt` | Full deck as structured text — readable by any screen reader, no PowerPoint needed. |
| Speaker notes | embedded in each PPTX slide | Presenter narration + per-slide accessibility guidance. |
| Visual descriptions | `accessibility-benchmark-visual-descriptions.md` | Long descriptions for every meaningful/complex visual. |
| Accessible document summary | inside the accessibility report | One-paragraph deck summary for an AT user deciding whether to open it. |
| Transcript/handout | **only when confirmed** | Not produced for the benchmark (no multimedia); the report states this honestly. |

The plain-text outline is the single most important equivalent: it guarantees the deck's
information is available even to someone who cannot or will not open PowerPoint.

---

## 10. Accessibility report (§8.10)

Validation emits a structured report, not a score.

```ts
interface AccessibilityReport {
  status: "ready" | "needs-review" | "blocked";
  slideTitleChecks: AccessibilityIssue[];
  readingOrderChecks: AccessibilityIssue[];
  visualAlternativeChecks: AccessibilityIssue[];
  contrastChecks: AccessibilityIssue[];
  colorDependencyChecks: AccessibilityIssue[];
  languageChecks: AccessibilityIssue[];
  linkChecks: AccessibilityIssue[];
  multimediaChecks: AccessibilityIssue[];
  cognitiveChecks: AccessibilityIssue[];
  equivalentFormatChecks: AccessibilityIssue[];
  passed: string[];
  needsHumanConfirmation: string[];
}

interface AccessibilityIssue {
  check: string;            // e.g. "slide-title-unique"
  slideIndex?: number;
  objectId?: string;
  severity: "error" | "warning" | "info";
  detail: string;
  resolution: "auto-fixed" | "auto-verifiable" | "needs-human" | "blocked";
}
```

Rules for the report:
- **No employee score.** No numeric "accessibility rating." Accessibility is reported as
  per-check pass / needs-review / blocked, never a gamified number.
- **No claim of completeness.** The report never says "fully accessible." It lists what
  was verified, what needs a human, and what is blocked.
- **Honest unresolved issues.** Anything not verifiable (e.g. contrast of a gradient at
  every point, alt-text factual accuracy) goes into `needsHumanConfirmation`, not into
  `passed`.

### 10.1 Four-way resolution taxonomy (§11.4)

Every check lands in exactly one bucket, and the final report separates them:

| Bucket | Meaning |
|---|---|
| **Automatically verified** | Mechanically checkable and passing (title present, no placeholder text, language tag set, notes exist). |
| **Automatically improved** | The generator fixed it by construction (footer replaced, alt text written, reading order via placeholders). |
| **Requires human review** | Judgment needed (alt-text factual accuracy, contrast over gradients, inclusive imagery, whether a visual's takeaway is right). |
| **Blocked** | Cannot be satisfied in this format/toolchain and is recorded, not hidden (e.g. PowerPoint's limited run-level language persistence, contrast guarantees over photographic imagery). |

---

## 11. Mapping to the benchmark

The six-slide benchmark realizes this model concretely:

- **§1 Visual alternatives** — every shape classified; Spectrum frames/logo/gradient
  marked decorative; the slide-4 journey (the one complex visual) gets a long
  description in notes + `visual-descriptions.md`.
- **§2 Structure** — one unique native title per slide (six distinct conclusion-style
  titles); footer replaced with the deck title; no placeholder residue.
- **§3 Perceivable** — dark = white/yellow on near-black; light = near-black on white;
  no color-only meaning (every category is text-labeled).
- **§4 Cognitive** — one key message per slide; title ≠ key message; three-column
  budgets respected.
- **§5 Multimedia** — none present; requirement recorded honestly.
- **§6 Links** — none present; recorded honestly.
- **§7 Language** — document tagged `zh-CN`; English terms ("Read Aloud," "WCAG") kept
  and, where the toolchain allows, run-tagged as English.
- **§8 Inclusion** — situational framing, no deficit/hero narrative.
- **§9 Equivalents** — outline.txt + visual-descriptions.md + notes + report summary.
- **§10 Report** — `accessibility-benchmark-accessibility-report.md` generated from the
  four-way taxonomy, plus the raw Microsoft Accessibility Checker output.

The Accessibility Checker (Microsoft's own) is run as an **independent second opinion**;
its findings are recorded verbatim and reconciled against this model — disagreements
are surfaced, not papered over.
