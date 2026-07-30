# EY Brand Source Manifest

This manifest records **which** source files the `ey-brand-system` skill derives its rules
from, their versions, and their local paths. The files themselves are **not committed** to
this repository (see `SECURITY.md`).

## Source hierarchy (order of authority)

| Priority | Source | Version | Local path | Status |
|----------|--------|---------|------------|--------|
| 1 | EY Brand Identity Guidelines | June 2025 | `private-assets/source-materials/ey/brand/` | **Placeholder** — PDFs not yet placed |
| 1a | ↳ Color export | June 2025 | same | Placeholder |
| 1b | ↳ Color Balance export | June 2025 | same | Placeholder |
| 1c | ↳ Information Design export | June 2025 | same | Placeholder |
| 1d | ↳ Fonts export | June 2025 | same | Placeholder |
| 1e | ↳ Logo export | June 2025 | same | Placeholder |
| 1f | ↳ Inclusiveness export | June 2025 | same | Placeholder |
| 2 | Official Light `.potx` | v2.5 | `private-assets/templates/ey/slides/light/EY_Global_Light_v2.5.potx` | Present locally |
| 2 | Official Dark `.potx` | v2.5 | `private-assets/templates/ey/slides/dark/EY_Global_Dark_v2.5.potx` | Present locally |
| 3 | Executable local profiles | — | `web/src/organization-profiles/ey/*` | Active |

## What this skill retains (safe to commit)

- Abstract rules (e.g., "Yellow is for emphasis, not backgrounds")
- Token names (e.g., `ey-yellow`, `ey-dark-neutral-80`)
- Layout family names (e.g., `title-slide`, `content-two-column`)
- Typography names (EY Interstate, 微软雅黑, 思源黑体)
- This manifest (file names + versions, not content)

## What is NOT retained

- Brand PDF prose (no verbatim paragraphs)
- Logo source files
- Template binaries (`.potx`)
- Client materials

## Reconciliation note

When the official PDFs arrive in `private-assets/source-materials/ey/brand/`, reconcile the
tokens in this skill against the Guidelines and record the page number for each rule. Until
then, the `.potx` + local profiles are the working source of truth.
