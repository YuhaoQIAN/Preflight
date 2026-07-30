---
name: artifact-preflight-review
description: Final pre-delivery review of a generated EY artifact (message, document, or slides). Use after the artifact runtime has produced a file and before handing it to the user. Checks that the user's request was met, that no facts were fabricated, that no stated prohibition was violated, that family-specific structure holds, and that brand, human voice, inclusion, alt text, reading order, placeholders, and file-validation results are sound. Returns one of three verdicts — Ready, Needs confirmation, or Blocked — with the specific items behind it. Produces no score and no shame.
version: 0.1.0
license: Proprietary
---

# Artifact Preflight Review

The last gate before delivery. It **reviews; it does not generate.** It aggregates the
specialists' outputs and the runtime's validation results into a single honest verdict.

## When to use

Run after the artifact runtime emits a file (`.pptx` / `.docx` / message) and before giving
it to the user. Do not run it on a plan that has not been rendered.

## What to check

1. **Request satisfied** — the deliverable does what the user asked (family, language,
   audience, purpose).
2. **No fabricated facts** — every name/date/number/link traces to the confirmed-facts
   ledger; nothing invented (deck-composer Rule 7).
3. **No violated prohibitions** — every user-stated "do not" is respected.
4. **Family structure**:
   - `message` — one ask, clear recipient, subject present.
   - `document` — heading hierarchy, sections in order, no orphan headings.
   - `slides` — unique native titles, ≥ required archetypes, pacing, notes present.
5. **Brand** — theme reason present, yellow used for emphasis only, no retired elements
   (EY Panel), logo untouched (`ey-brand-system`).
6. **Human voice** — remaining AI patterns are advisories only; protected content intact
   (`human-voice-en` / `-zh`).
7. **Inclusion & accessibility** — alt text classified, reading order set, language tagged,
   no color-only meaning, contrast OK (`inclusive-accessible-design`).
8. **Placeholders** — no `Click to add` / `单击此处` / `添加文本` / unfilled `[FIELD]` remains.
9. **File-validation results** — ingest the runtime's `ValidationReport` and the real
   Microsoft Accessibility Checker output; carry their findings forward honestly.
10. **Needs-human items** — surface every `needs_human_review` from the specialists.

## Verdict (exactly one)

| Verdict | Meaning |
|---|---|
| **Ready** | No blocking or needs-confirmation items **and** — for slides — the visual acceptance evidence below is met. Deliver. |
| **Needs confirmation** | Deliverable is usable, but listed items require a human decision (e.g. alt text for an unconfirmed photo, reading order on an unusual layout). Deliver **with** the list. |
| **Blocked** | A required input is missing or a hard rule is violated (e.g. video with no captions, fabricated statistic, placeholder remains). Do not deliver until resolved. |

This maps to `ValidationReport.status` (`ready` / `needs-confirmation` / `blocked`) in
`web/src/core/validation/types.ts`.

## Visual acceptance evidence (slides)

For `slides`, structural and metadata correctness is necessary but **not sufficient** — a deck
can pass every validator and still be poorly designed. Before a slides verdict can be Ready,
confirm visual acceptance evidence:

- A **rendered preview exists** (PNG export / montage), not just the XML.
- **No collision or overflow** — no clipped text, no shape overlap, nothing shrunk below a
  readable size.
- **Approved layout use** — layouts come from the matching theme; no mixed dark/light.
- **Design quality bar met** — pacing varies, no wall of identical layouts, no forced
  three-card spreads, expressive slides used selectively.
- **Human product-owner approval** when the deck is benchmark-sensitive or client-facing.

If a rendered preview cannot be produced, the slides verdict is **Needs confirmation** (state
that visual QA is pending) — never a silent Ready.

## Output schema

```yaml
verdict: needs-confirmation        # ready | needs-confirmation | blocked
summary: one plain sentence
blocking: []                        # must be empty unless verdict is blocked
needs_confirmation:
  - item: alt text for employee photograph
    why: identity not confirmed in source
advisories:                         # non-blocking; never prevent delivery
  - remaining AI pattern "seamless" at slide 4 (human-voice, light strength)
auto_applied:
  - unique slide titles
  - zh-CN language metadata
```

## Principles

- **No score.** No numeric rating, no gamification, no shame.
- **No false completeness.** Never say "fully accessible" or "perfect".
- **Honest unresolved items.** Anything unverifiable goes to `needs_confirmation`, not into a
  silent pass.
- **A single advisory does not block** — remaining human-voice patterns are visibility, not
  gates. **But systemic repetition escalates.** The same advisory repeated across the artifact
  (every slide still reads as AI, every slide uses the identical layout, no visual preview
  exists, repeated grammar errors, a duplicated title, text shrunk to unreadable) is a pattern,
  not noise — escalate it to `needs_confirmation` or `blocked`.

## References

- Validation model: `web/src/core/validation/types.ts`, `runner.ts`, `validators/*`
- Accessibility report schema: `docs/canonical/ACCESSIBILITY_OBJECT_MODEL.md` §10
- Real Checker + audit: `scripts/ms-checker.ps1`, `scripts/a11y-audit.ps1`
- Deck verification: `scripts/verify-benchmark-v2.ps1`
