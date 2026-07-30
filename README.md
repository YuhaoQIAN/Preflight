# Preflight

**Professional judgement for AI-generated business content**

Preflight is a composable AI Skill Pack that brings brand standards, human language, design judgement, technical accessibility, fact protection, and pre-delivery review into the content creation process.

AI can produce a complete first draft in minutes. The work that makes the draft usable still takes time: clarifying the message, protecting unconfirmed facts, choosing an appropriate structure, applying the organisation's templates with judgement, and considering how different people will receive the content.

Preflight helps those decisions happen while content is taking shape.

> **Status: v0.1.0 Internal Preview**  
> The Skill Pack, schemas, synthetic examples, and contract validation are available. General PPTX generation, DOCX generation, and native message export are still in development.

## Why Preflight

Company templates already provide the foundations of a brand: typography, colour, logos, and approved layouts. A template cannot decide whether three ideas belong in three columns, whether a sentence sounds like something a colleague would say, whether an image needs an equivalent text description, or whether an unconfirmed date has quietly become a promise.

These decisions usually come from experience accumulated through repeated drafting and review. Preflight organises that experience into skills that an AI workflow can call, share, and validate.

```text
Rough request
    ↓
Understand the task and preserve facts
    ↓
Apply brand, language, design, and accessibility judgement
    ↓
Create a structured artifact plan
    ↓
Execute through an approved runtime
    ↓
Review: Ready / Needs confirmation / Blocked
```

## The Skill Pack

Preflight currently contains seven composable skills:

| Skill | Responsibility |
| --- | --- |
| `preflight-orchestrator` | Identifies the deliverable, audience, language, facts, constraints, and required skill chain |
| `ey-brand-system` | Produces structured brand and template decisions within the approved brand system |
| `inclusive-accessible-design` | Introduces accessibility and inclusive-design requirements during planning and post-render review |
| `deck-composer` | Plans slide narrative, page roles, information relationships, and visual structure |
| `human-voice-en` | Refines English AI drafts while preserving facts, terminology, links, numbers, and intent |
| `human-voice-zh` | Refines Chinese AI drafts by reducing AI and bureaucratic phrasing while preserving meaning |
| `artifact-preflight-review` | Classifies the final result as ready, requiring confirmation, or blocked |

Each skill is defined in a versioned `SKILL.md`. JSON Schema contracts keep hand-offs between skills explicit and testable.

## How the Layers Work

```text
Skills reason
Runtimes execute
Office produces the artifact
People retain the final decision
```

Preflight separates judgement from file execution deliberately:

- **Skills** interpret the request, preserve facts, plan the content, and identify unresolved decisions.
- **Schemas** define the contracts passed between skills and runtimes.
- **Runtimes** apply approved decisions to real files through deterministic execution.
- **Preflight Review** surfaces completed work, open questions, and delivery blockers without claiming certainty that the system does not have.

## Repository Structure

```text
Preflight/
├── preflight-skill-pack/       # Canonical Skill Pack and primary deliverable
├── web/                        # Experimental interface prototype
├── runtime/                    # Deterministic execution and validation references
├── docs/
│   ├── canonical/              # Current architecture and design documents
│   ├── repository/             # Repository inventory and maintenance records
│   └── archive/                # Historical reports and superseded experiments
├── tests/
│   └── visual/baselines/       # Approved visual and accessibility baselines
├── scripts/                    # Skill synchronisation and verification utilities
├── private-assets/             # Local proprietary assets; excluded from version control
└── .qoder/skills/              # Generated harness deployment copy; do not edit
```

## Start Here

The primary deliverable is the Skill Pack:

- [Skill Pack overview](preflight-skill-pack/README.md)
- [Skill definitions](preflight-skill-pack/skills/)
- [Schema contracts](preflight-skill-pack/schemas/)
- [Synthetic examples](preflight-skill-pack/examples/)
- [Security policy](preflight-skill-pack/SECURITY.md)

## Quick Start

### 1. Copy the skills into a compatible project harness

```bash
cp -r preflight-skill-pack/skills/* <your-project>/.qoder/skills/
```

For this repository, use the maintained one-way synchronisation script instead of editing the deployment copy:

```powershell
powershell -File scripts/sync-skills.ps1
powershell -File scripts/verify-skill-sync.ps1
```

### 2. Validate the Skill Pack

```bash
cd preflight-skill-pack
npm install
npm run check
```

The validation suite checks skill discovery, YAML frontmatter, JSON contracts, cross-skill hand-offs, package integrity, and selected safety boundaries.

### 3. Review the synthetic walkthrough

Open [`preflight-skill-pack/examples/`](preflight-skill-pack/examples/) to follow a simulated request through planning, brand decisions, accessibility requirements, composition, language refinement, runtime capability checking, and preflight review.

## Current Capability

### Available

- Seven composable, versioned AI skills
- Structured project planning and cross-skill hand-offs
- Brand, human-language, design, and accessibility planning
- Fact, constraint, and user-prohibition preservation
- JSON Schema contracts and contract tests
- Synthetic examples and package verification
- Pre-delivery classification: `Ready`, `Needs confirmation`, or `Blocked`

### In Development

- General-purpose PPTX generation
- DOCX generation
- Native message export
- Broader runtime and real-world scenario validation

The included PowerPoint runtime is a benchmark reference, not a general renderer. Preflight does not claim production readiness or guarantee fully accessible output.

## Development Rules

1. Edit skill definitions only in `preflight-skill-pack/skills/`.
2. Treat `.qoder/skills/` as a generated deployment copy.
3. Keep skill outputs aligned with the versioned schemas.
4. Use synthetic data in examples, tests, screenshots, and demonstrations.
5. Do not add proprietary templates, internal brand source files, client information, credentials, or local absolute paths to the repository.
6. Do not describe planned runtime capabilities as available.

See [`AGENTS.md`](AGENTS.md) for the repository reading order and agent-specific maintenance rules.

## Security and Data Use

This repository and its release package are designed to exclude:

- Client data and personally identifiable information
- Unauthorised internal data
- Proprietary `.potx` templates and internal brand PDFs
- API keys, credentials, and environment secrets
- Local usernames, OneDrive paths, and absolute workstation paths

All committed examples are synthetic. Local proprietary assets belong in `private-assets/`, which is excluded from version control and release packaging.

For additional guidance, see [`preflight-skill-pack/SECURITY.md`](preflight-skill-pack/SECURITY.md).

## Project Components

- **Skill Pack:** canonical reasoning layer and current release artifact
- **Web prototype:** experimental interface shell; not included in the v0.1.0 Skill Pack release
- **Runtime:** deterministic execution references; not yet a complete Office-generation layer

## Licence

Private and proprietary. Internal use only.

Organisation-specific brand rules, template mappings, and proprietary source material are not licensed for public redistribution. Third-party components retain their original licences and notices.

See:

- [`preflight-skill-pack/LICENSE`](preflight-skill-pack/LICENSE)
- [`preflight-skill-pack/THIRD_PARTY_NOTICES.md`](preflight-skill-pack/THIRD_PARTY_NOTICES.md)

---

**Preflight**  
*Let judgement keep pace with generation.*
