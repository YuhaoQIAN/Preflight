---
name: preflight-orchestrator
description: Routes a user's source material into the correct EY deliverable (email message, Word document, or PowerPoint slides) and coordinates the Preflight Skill Pack. Use when a user provides material and asks for help producing an email, document, deck, training material, or any EY business deliverable, or says "make this into a presentation/document/email". This skill understands intent, picks the deliverable family, decides whether an outline is needed, calls the specialist skills (brand, accessibility, human voice, deck composer), then hands off to the deterministic artifact runtime and the final review. It does not contain design or brand rules itself — it only routes.
version: 0.1.0
license: Proprietary
---

# Preflight Orchestrator

The single entry point of the Preflight Skill Pack. It is the **only** skill that knows the
end-to-end workflow. Every other skill is a specialist; this one routes between them and
never duplicates their rules.

Core principle: **Skills reason, the runtime executes.** This pack produces decisions and
structured plans; deterministic local code (PowerPoint COM, DOCX writer, validators) turns
those plans into real files. See [runtime-map.md](../../docs/runtime-map.md) for the skill→runtime map.

## When to use

Trigger this skill whenever a user supplies source material (notes, a brief, a document, a
topic) and wants a finished EY deliverable. Do **not** trigger it for pure questions about
brand rules or accessibility — call the specialist skill directly for those.

## Step 1 — Understand and classify

Read the material and determine, in this order:

1. **Deliverable family** — exactly one of:
   - `message` (email / Teams message) — short, one ask, one recipient group
   - `document` (Word) — multi-section, needs headings, survives printing
   - `slides` (PowerPoint) — presented, visual, paced, needs a deck plan
   - If genuinely ambiguous, ask **one** clarifying question. Do not guess silently.
2. **Language** — `en`, `zh`, or `bilingual` (detect per paragraph; a deck can be mixed).
3. **Audience, purpose, scenario** — who reads it, what they must do, the situation.
4. **Confirmed facts ledger** — extract every name, date, number, link, official term, and
   user prohibition present in the source. This ledger is the single source of truth for
   "what is allowed to appear". Nothing outside it may be invented.

## Step 2 — Decide on an outline

Generate a **skippable** outline only when it earns its place:

- `slides` → almost always outline first (deck narrative is hard to fix after rendering).
- `document` ≥ 3 sections → outline first.
- `message`, or a 1–2 section document → skip the outline, go straight to generation.

The outline is a checkpoint the user can edit or skip; never force a long intake form before
starting. Collect missing information lazily, at the moment it is needed.

## Step 3 — Route to specialists (pipeline order)

Call skills in this fixed order. Each returns structured output the next step consumes.
The order matters: **human voice runs on the final composed text**, and **accessibility runs
twice** — once as planning constraints, once as object-level metadata after composition.

```
1. ey-brand-system               → brand_profile (theme, pacing, yellow usage, fonts)
2. inclusive-accessible-design   → accessibility CONTRACT (plan-time constraints: classification
   (plan-time)                     rules, alt-text policy, reading-order intent, language policy)
3. deck-composer (slides only)   → ComposedSlidePlan[]  (or document/message structure)
4. draft content generation      → fill the plan with draft text (titles, key messages, body,
                                   speaker notes) — pre-humanizer, in the form it will be delivered
5. human-voice-en and/or -zh     → de-AI the FINAL drafted text + changelog (pick by language)
6. inclusive-accessible-design   → object-level metadata applied to the composed artifact
   (post-render)                   (alt text per visual, reading order, run-level language tags)
7. artifact runtime              → real .pptx / .docx / message  (deterministic code)
8. deterministic validation      → validators + real Microsoft Accessibility Checker
9. artifact-preflight-review     → Ready / Needs confirmation / Blocked
```

Why this order:

- **Human voice is step 5, after composition (3–4).** Deck composition regenerates titles,
  key messages, and speaker notes; if the humanizer ran earlier, composition would reintroduce
  AI-speak downstream. Always de-AI the text in the form it will actually be delivered.
- **Accessibility is steps 2 and 6, never a single pass.** Plan-time (2) sets the constraints
  the composer obeys; post-render (6) produces the real per-object metadata and verifies it.

Rules for routing:

- **Brand and accessibility run on every deliverable**, not just slides.
- **Human voice**: call `human-voice-en` for English segments, `human-voice-zh` for Chinese
  segments. For bilingual output call both, then run a bilingual consistency check (same
  structure, comparable length, identical facts). Never run the Chinese humanizer over
  English text or vice versa.
- **deck-composer runs only for `slides`.** Messages and documents do not get a deck plan.
- Pass the confirmed-facts ledger into every specialist so none of them invent facts.

## The unified project plan

The orchestrator holds one `PreflightProjectPlan` and threads it through every specialist,
instead of passing ad-hoc YAML between skills. This is what prevents artifact
cross-contamination (one scenario's facts leaking into another's deck):

```yaml
project_id:
artifact_family:        # message | document | slides
language:               # en | zh | bilingual
audience:
purpose:
confirmed_facts:        # the ledger — the only things allowed to appear
user_prohibitions:      # every stated "do not"
missing_information:    # captured lazily, as needed
brand_profile:          # from ey-brand-system
accessibility_contract: # plan-time constraints from inclusive-accessible-design
outline:                # skippable
artifact_plan:          # ComposedSlidePlan[] / document / message structure
human_voice_profile:    # strength + changelog, applied to final text
runtime_target:         # which engine renders it (see runtime-map.md)
```

Every specialist reads from and writes into this single plan; the runtime renders it; the
review verdicts it.

## Step 4 — Hand off to the runtime

Skills emit plans; the runtime renders them. The orchestrator never writes PPTX/DOCX bytes
itself. It invokes the deterministic adapters/scripts in [runtime-map.md](../../docs/runtime-map.md)
with the specialists' structured output as input.

## Step 5 — Review and deliver

Run `artifact-preflight-review` last. Deliver the file(s) **together with** the list of
pending human-confirmation items the review surfaced. Do not hide unresolved items.

## Output contract

Return to the user:

1. The deliverable file(s) (or the plan, if the runtime is not yet wired).
2. The deliverable family and theme chosen, with a one-line reason.
3. A short changelog: what brand, accessibility, and human-voice decisions were applied.
4. A **pending confirmation** list — every `needs_human_review` item, plainly stated.
5. Any `blocked` item that prevented completion.

Never produce an employee score, and never claim a deliverable is "fully accessible".

## Anti-patterns

- Do not embed brand colors, alt-text rules, or humanizer patterns here — that is what the
  specialist skills are for. If this file grows design rules, it has failed its job.
- Do not ask the user to fill a long form before doing any work.
- Do not call deck-composer for a message or document.
- Do not let any specialist invent a fact that is not in the confirmed-facts ledger.

## References

- Skill→runtime wiring: [runtime-map.md](../../docs/runtime-map.md)
- Deck planning schema: `docs/canonical/DECK_COMPOSITION_ENGINE.md`
- Accessibility contract: `docs/canonical/ACCESSIBILITY_OBJECT_MODEL.md`
- Theme selection: `docs/canonical/TEMPLATE_THEME_SELECTION.md`
