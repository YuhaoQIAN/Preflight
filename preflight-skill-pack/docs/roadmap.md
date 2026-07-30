# Roadmap

## Stage 1 — Repository Packaging (Done)

- [x] Formal directory structure (`skills/`, `schemas/`, `docs/`, `examples/`, `tests/`, `scripts/`)
- [x] Root governance files (README, LICENSE, SECURITY, CHANGELOG, CONTRIBUTING, THIRD_PARTY_NOTICES)
- [x] Seven SKILL.md with standard frontmatter (`name`, `description`, `version`, `license`)
- [x] Six JSON Schema contracts + runtime-capability.json
- [x] `.gitignore` with private-asset protection
- [x] Capability matrix (truthful status per family)

## Stage 2 — Activation (In progress)

- [ ] Agent discovers all seven skills via frontmatter scanning
- [ ] Orchestrator routes to specialists in pipeline order
- [ ] Orchestrator outputs a valid `PreflightProjectPlan`
- [ ] Actual invocation chain is logged (evidence of routing)
- [ ] `verify-skills` script passes (7 skills, 7 frontmatter valid)

## Stage 3 — Contracts (In progress)

- [x] Six JSON Schemas written
- [ ] Four contract tests pass:
  - Orchestrator → Brand (field names match `brand-profile.schema.json`)
  - Brand → Deck Composer (pacing + theme flow into `ComposedSlidePlan`)
  - Deck Composer → Runtime (plan fields match what renderer expects)
  - Runtime → Review (validation report feeds `preflight-review.schema.json`)
- [ ] CI runs `validate-schemas` + `run-contract-tests` on every PR

## Stage 4 — Examples (Started)

- [x] `examples/slides/technical-accessibility/` — complete input → expected output
- [ ] `examples/slides/responsible-ai/` — second worked example
- [ ] `examples/message/` — a message example
- [ ] `examples/document/` — a document plan example

## Stage 5 — Runtime (Future)

- [ ] General COM slide renderer (arbitrary `ComposedSlidePlan[]` → `.pptx`)
- [ ] Rebuild `layoutMap.ts` with correct per-theme indices
- [ ] DOCX writer (document plan → `.docx`)
- [ ] Message exporter (Outlook / Teams)
- [ ] Visual regression pipeline (PNG export → montage → diff)

## Not planned (explicit non-goals)

- Public open-source release (until EY brand assets are fully abstracted)
- Multi-organization support (until contracts stabilize)
- Real-time collaborative editing
- Cloud-hosted generation (everything runs locally)
- Automatic AI provider integration (the Skill Pack is provider-agnostic)
