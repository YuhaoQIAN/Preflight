# Runtime Map

Skills produce decisions and structured plans. The runtime below turns those plans into real
files and verifies them. **Skills never write Office bytes themselves.** All paths are
relative to the parent project root.

> **Read first — current capability is partial.** Only **slides** can be rendered today, and
> only via a **hardcoded benchmark script** (a fixed six-slide reference deck), not a general
> generator. **Document** generation is planning-only (types, no writer). **Message** is
> structured-text-only (no exporter). The product PPTX path (`pptxAdapter.ts` + `layoutMap.ts`)
> has **known-broken layout indices and must not be called** until `layoutMap` is rebuilt.

## Generation (Artifact Engines)

| Deliverable | Runtime | Status |
|---|---|---|
| Slides (PPTX) — benchmark | `runtime/powerpoint-com/generate-benchmark-v2.ps1` (PowerPoint COM) | **Reference only** — a hardcoded six-slide benchmark deck. **Not a general renderer.** |
| Slides (PPTX) — product path | `web/src/adapters/pptx/pptxAdapter.ts` + `layoutMap.ts` | **Do not call** — `layoutMap` indices are known-broken. Rebuild before trusting. |
| Document (DOCX) | `web/src/adapters/docx/` | **Planning only** — types today, no writer. |
| Message | `web/src/core/deliverables/message.ts` | **Structured text only** — no exporter. |

## Templates (private, not in Git)

- `private-assets/templates/ey/slides/light/EY_Global_Light_v2.5.potx`
- `private-assets/templates/ey/slides/dark/EY_Global_Dark_v2.5.potx`
- Template registry code: `web/src/core/templates/templateSystem.ts`, `eyProfiles.ts`, `types.ts`
- Official layout families + per-theme index resolution: `docs/canonical/TEMPLATE_THEME_SELECTION.md`

## Validation & verification

| Concern | Runtime |
|---|---|
| Structured pre-export validation | `web/src/core/validation/runner.ts`, `types.ts`, `validators/*` |
| Programmatic WCAG / alt-text / language audit | `runtime/accessibility/a11y-audit.ps1` |
| Real Microsoft Accessibility Checker (COM + UIA) | `runtime/accessibility/ms-checker.ps1` |
| Deck structural verification | `runtime/powerpoint-com/verify-benchmark-v2.ps1` |
| Visual regression (PNG export + montage) | `runtime/visual/make-montage.ps1` |

## Reasoning knowledge (read-only references the skills cite)

| Skill | Canonical source |
|---|---|
| deck-composer | `docs/canonical/DECK_COMPOSITION_ENGINE.md` |
| inclusive-accessible-design | `docs/canonical/ACCESSIBILITY_OBJECT_MODEL.md` (§1–§10) |
| ey-brand-system | `web/src/organization-profiles/ey/*` + `docs/canonical/TEMPLATE_THEME_SELECTION.md` |
| human-voice-en / -zh | `docs/canonical/HUMAN_VOICE_POLICY.md` + `web/src/core/tone/*` |
| artifact-preflight-review | `web/src/core/validation/types.ts` |

## Data flow

```
orchestrator
  ├─ ey-brand-system            → brand_profile (YAML)
  ├─ inclusive-accessible-design → contract (plan-time) → object metadata (post-render)
  ├─ deck-composer               → ComposedSlidePlan[] (JSON)
  ├─ human-voice-en / -zh        → cleaned FINAL text + changelog
  │        ↓
  │   render: generate-benchmark-v2.ps1  (benchmark reference ONLY)
  │   (product path pptxAdapter.ts is DISABLED until layoutMap is rebuilt)
  │        ↓
  └─ artifact-preflight-review  ← a11y-audit.ps1 + ms-checker.ps1 + verify-benchmark-v2.ps1
                                   → Ready / Needs confirmation / Blocked
```
