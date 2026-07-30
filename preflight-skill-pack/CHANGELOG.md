# Changelog

All notable changes to the Preflight Skill Pack are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] — 2025-07-24

### Added

- Seven composable skills with standard YAML frontmatter (`name`, `description`, `version`, `license`)
- `preflight-orchestrator` — master router with unified `PreflightProjectPlan`
- `ey-brand-system` — structured brand decisions (Light/Dark theme, pacing, yellow usage, typography)
- `inclusive-accessible-design` — accessibility classification (plan-time + post-render)
- `deck-composer` — slide-by-slide `ComposedSlidePlan[]` composition
- `human-voice-en` — English de-AI with strength-graded edits
- `human-voice-zh` — Chinese de-AI (AI 腔 + 公文腔 removal)
- `artifact-preflight-review` — final Ready / Needs confirmation / Blocked gate
- Six JSON Schema contracts (`preflight-project-plan`, `brand-profile`, `accessibility-contract`, `composed-slide-plan`, `human-voice-result`, `preflight-review`)
- Machine-readable `runtime-capability.json`
- Runtime map (skill → runtime wiring)
- Capability matrix (truthful status per deliverable family)
- Contract tests (orchestrator→brand, brand→composer, composer→runtime, runtime→review)
- `verify-skills` script (frontmatter + schema validation)
- Example: `technical-accessibility` (complete input → expected output)
- Private asset protection (`.gitignore`, `SECURITY.md`, `private-assets/` placeholder)
- This CHANGELOG

### Status

- Slides planning: **Available**
- Slides generation: **Benchmark only** (hardcoded 6-slide reference)
- Document planning: **Available**
- DOCX generation: **Not available**
- Message text output: **Available** (structured text only)
- Native export: **Not available**
