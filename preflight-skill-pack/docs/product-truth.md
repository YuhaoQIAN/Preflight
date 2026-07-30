# Product Truth

What this product **is** and **is not**, stated plainly so no one — user, developer, or AI —
over-promises.

## What Preflight IS

- A set of **reasoning skills** that make brand, accessibility, narrative, and voice decisions
  before a deliverable leaves the desk.
- A **planning layer** that produces structured plans (ComposedSlidePlan[], document outlines,
  message structures) a deterministic runtime can execute.
- A **quality gate** that reviews artifacts honestly (Ready / Needs confirmation / Blocked)
  without scores or shame.
- An **internal tool** for EY, currently in Internal Preview.

## What Preflight is NOT

- **Not production-ready.** The slides path works only on a hardcoded benchmark deck. Document
  and message generation do not produce native files.
- **Not an accessibility checker.** It plans accessibility; the Microsoft Accessibility Checker
  verifies. It never claims "fully accessible."
- **Not a generic AI writing assistant.** It applies EY brand discipline, not free-form writing.
- **Not a free-form PowerPoint design canvas.** It plans within official EY layout families.
- **Not a fact generator.** It never invents data, statistics, or claims not in the source.

## Current honest status

| Capability | Status | What this means |
|------------|--------|-----------------|
| Slides planning | Available | deck-composer produces ComposedSlidePlan[] |
| Slides generation | Benchmark only | A fixed 6-slide reference deck proves the COM pipeline; arbitrary decks cannot be rendered yet |
| Document planning | Available | Outline + section structure |
| DOCX generation | Not available | No writer exists |
| Message text output | Available | Structured text for clipboard |
| Native message export | Not available | No Outlook/Teams exporter |
| Accessibility planning | Available | Classification + alt-text policy |
| Accessibility verification | Partial | Programmatic audit exists; real MS Checker requires local PowerPoint |
| Human voice (EN) | Available | Pattern detection + strength-graded edits |
| Human voice (ZH) | Available | AI 腔 + 公文腔 detection + edits |
| Brand decisions | Available | Theme, pacing, yellow, typography |
| Final review | Available | Verdict with blocking/needs-confirmation/advisories |

## What "Available" does NOT mean

- It does not mean "tested on every edge case."
- It does not mean "the web UI exposes it."
- It does not mean "it works without the agent harness."

## The benchmark deck

The benchmark (`scripts/generate-benchmark-v2.ps1`) proves that:
1. PowerPoint COM automation works on this machine.
2. Official `.potx` templates can be opened and cloned.
3. Slides can be populated with planned content.
4. Accessibility metadata (alt text, reading order, language tags) can be set programmatically.
5. The Microsoft Accessibility Checker can be invoked and its results read.

It does **not** prove that an arbitrary `ComposedSlidePlan[]` can be rendered. That requires
a general renderer (Stage 5).

## Promises the orchestrator must keep

1. Never promise a file when `runtime-capability.json` says generation is not `available`.
2. Never say "fully accessible" — always list what needs human review.
3. Never fabricate facts — if the source doesn't have it, the deliverable doesn't have it.
4. Never hide unresolved items — deliver with the pending-confirmation list.
5. Never produce a score — verdicts are categorical, not numeric.
