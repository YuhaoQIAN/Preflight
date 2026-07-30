# Example: Technical Accessibility Training Deck

This example shows a complete input → expected output pair for the `slides` deliverable
family, demonstrating the full pipeline from source notes to expected review verdict.

## Scenario

A team lead needs a 6-slide internal training deck about making PowerPoint presentations
accessible. Audience: EY consultants who create client-facing decks. Language: English.

## Files

| File | Purpose |
|------|---------|
| `input.md` | The source material the user provides |
| `expected-project-plan.json` | What the orchestrator should produce |
| `expected-brand-profile.json` | What ey-brand-system should output |
| `expected-slide-plan.json` | What deck-composer should output |
| `expected-review.json` | What artifact-preflight-review should verdict |

## How to use

1. Feed `input.md` to the orchestrator as source material.
2. Compare the orchestrator's output against `expected-project-plan.json`.
3. Compare each specialist's output against the corresponding expected file.
4. The final review verdict should match `expected-review.json`.

## What this proves

- The orchestrator correctly classifies this as `slides` / `en`
- Brand chooses Light theme (training = dense content)
- Deck composer produces 6 slides with varied pacing
- Accessibility contract classifies visuals correctly
- Human voice removes AI patterns from the draft text
- Review verdict is `needs-confirmation` (no rendered preview available)
