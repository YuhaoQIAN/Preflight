# Preflight Skill Pack

> [!IMPORTANT]
> **Status: v0.1.0 Internal Preview**
>
> Preflight currently provides composable planning, brand,
> accessibility, human-voice and artifact-review skills.
>
> General PPTX generation is not available.
> DOCX generation is not available.
> Message output is structured text only.
> The PowerPoint runtime is a benchmark reference, not a production renderer.

> Brand-aware, human, inclusive deliverables before they leave your desk.
>
> 让 AI 在交付前，多想一步。

**Version 0.1.0 · Runtime: Windows + Microsoft PowerPoint · License: Proprietary**

---

## Why Preflight

AI can create a first draft quickly. It does not automatically preserve brand discipline,
human voice, inclusive design, accessibility metadata, or artifact quality.

Preflight adds those decisions **before** a deliverable leaves the desk.

## What it does

- Routes work into Message, Document, or Slides
- Applies EY brand decisions (theme, pacing, yellow usage, typography)
- Plans accessible and inclusive content (classification, not verdict)
- Removes generic AI language (English and Chinese)
- Composes slide narratives and visual structures
- Hands structured plans to deterministic Office runtimes
- Reviews the final artifact before delivery

## What it does NOT do

- It is **not** an accessibility checker (it plans; the Microsoft Accessibility Checker verifies)
- It is **not** a generic AI writing assistant
- It is **not** a free-form PowerPoint design canvas
- It does **not** promise "fully accessible"
- It does **not** fabricate missing facts
- It does **not** produce an employee score

## Architecture

```
Skills reason.
Runtimes execute.
Office produces the final artifact.
```

The orchestrator routes work through specialist skills in a fixed pipeline. Each skill reads
from and writes into one unified `PreflightProjectPlan`. The runtime renders the plan; the
review verdicts it.

```
orchestrator
  ├─ ey-brand-system             → brand_profile
  ├─ inclusive-accessible-design → accessibility contract (plan-time)
  ├─ deck-composer (slides only) → ComposedSlidePlan[]
  ├─ draft content generation    → fill plan with text
  ├─ human-voice-en / -zh        → de-AI the FINAL text + changelog
  ├─ inclusive-accessible-design → object-level metadata (post-render)
  ├─ artifact runtime            → real .pptx / .docx / message
  ├─ deterministic validation    → validators + MS Accessibility Checker
  └─ artifact-preflight-review   → Ready / Needs confirmation / Blocked
```

## Skills

| # | Skill | Role |
|---|-------|------|
| 1 | `preflight-orchestrator` | Master router — the only skill that knows the end-to-end workflow |
| 2 | `ey-brand-system` | Structured EY brand decisions (theme, pacing, yellow, typography) |
| 3 | `inclusive-accessible-design` | Accessibility + inclusion conscience (classification, not verdict) |
| 4 | `deck-composer` | Slide-by-slide composition plan (slides only) |
| 5 | `human-voice-en` | English humanizer — removes AI-speak, preserves facts |
| 6 | `human-voice-zh` | Chinese humanizer — removes AI 腔 + 公文腔, preserves facts |
| 7 | `artifact-preflight-review` | Final gate: Ready / Needs confirmation / Blocked |

## Current capability status

```
Slides planning        Available
Slides generation      Benchmark only (hardcoded 6-slide reference, not a general renderer)
Document planning      Available
DOCX generation        Not available
Message text output    Available (structured text, no native exporter)
Native export          Not available
```

**Do not read this as production-ready.** The product PPTX path has known-broken layout
indices and is disabled until rebuilt.

## Quick start

### Install (Qoder harness)

Copy the `skills/` directory into your agent's skill directory:

```bash
# Qoder
cp -r skills/* <your-project>/.qoder/skills/
```

### Verify

```bash
npm run verify:skills
```

Expected output:

```
7 skills found
7 frontmatter blocks valid
7 schemas valid
4 contract tests passed
```

### First example

See [`examples/slides/technical-accessibility/`](examples/slides/technical-accessibility/)
for a complete input → expected output walkthrough.

## Private asset policy

This repository contains **no** EY proprietary files. The following are git-ignored and must
never be committed:

- `*.potx` / `*.pptm` / `*.ppam` (official templates)
- Internal brand PDFs
- Logo source files
- Client materials
- Generated work files

Skills reference these assets by **relative path** and **abstract rules** only. See
[`SECURITY.md`](SECURITY.md) for the full policy.

## Repository layout

```
preflight-skill-pack/
├── skills/           # 7 composable AI skills (SKILL.md = agent reads; README.md = human reads)
├── schemas/          # JSON Schema contracts between skills
├── docs/             # Architecture, capability matrix, roadmap, governance
├── examples/         # Complete input → expected output pairs
├── tests/            # Contract tests (skill-to-skill field consistency)
├── scripts/          # verify-skills, validate-schemas, run-contract-tests
├── private-assets/   # Git-ignored placeholder for local EY templates
└── .github/          # CI workflow, issue/PR templates
```

## Roadmap

| Stage | Scope | Status |
|-------|-------|--------|
| 1 | Repository packaging (this) | Done |
| 2 | Activation (agent discovers + routes) | In progress |
| 3 | Contracts (schemas + CI) | In progress |
| 4 | Examples (technical-accessibility, responsible-ai) | Started |
| 5 | Runtime (general COM renderer, DOCX writer, message exporter) | Future |

See [`docs/roadmap.md`](docs/roadmap.md) for details.

## License

Proprietary / Internal — EY. See [`LICENSE`](LICENSE).

## Third-party notices

Rules adapted from MIT-licensed open-source projects. See
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
