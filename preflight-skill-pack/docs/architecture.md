# Architecture

## Core principle

**Skills reason. Runtimes execute. Office produces the final artifact.**

The Preflight Skill Pack is a set of composable AI skills that make decisions — brand,
accessibility, narrative, voice, review. Deterministic local code (PowerPoint COM, DOCX
writer, validators) turns those decisions into real files. Skills never write Office bytes.

## Layers

```
┌─────────────────────────────────────────────────────┐
│  Agent harness (Qoder / Copilot / other)            │  ← discovers skills via frontmatter
├─────────────────────────────────────────────────────┤
│  Preflight Orchestrator                             │  ← routes, holds PreflightProjectPlan
├────────┬────────┬────────┬────────┬────────┬────────┤
│ Brand  │ A11y   │ Deck   │ Voice  │ Voice  │ Review │  ← specialist skills
│ System │ Design │Composer│ EN     │ ZH     │        │
├────────┴────────┴────────┴────────┴────────┴────────┤
│  Schemas (JSON Schema contracts)                    │  ← field-name truth
├─────────────────────────────────────────────────────┤
│  Artifact Runtime (COM / DOCX / validators)         │  ← deterministic execution
├─────────────────────────────────────────────────────┤
│  Microsoft Office (PowerPoint / Word / Outlook)      │  ← final artifact
└─────────────────────────────────────────────────────┘
```

## The unified project plan

One `PreflightProjectPlan` threads through every specialist. This prevents artifact
cross-contamination (one scenario's facts leaking into another's deck). See
[`schemas/preflight-project-plan.schema.json`](../schemas/preflight-project-plan.schema.json).

## Pipeline order

```
1. ey-brand-system               → brand_profile
2. inclusive-accessible-design   → accessibility contract (plan-time)
3. deck-composer (slides only)   → ComposedSlidePlan[]
4. draft content generation      → fill plan with text
5. human-voice-en / -zh          → de-AI the FINAL text + changelog
6. inclusive-accessible-design   → object-level metadata (post-render)
7. artifact runtime              → real file
8. deterministic validation      → validators + MS Accessibility Checker
9. artifact-preflight-review     → Ready / Needs confirmation / Blocked
```

## Skill discovery

Each skill lives in `skills/<name>/SKILL.md` with YAML frontmatter:

```yaml
---
name: <skill-name>
description: <one paragraph the agent uses for routing>
version: 0.1.0
license: Proprietary
---
```

The agent harness discovers skills by scanning for `SKILL.md` files and reading their
frontmatter. The `description` field is the routing signal.

## Contract-first design

Every skill-to-skill boundary has a JSON Schema in `schemas/`. Field names there are
canonical. If a skill emits `needsConfirmation` but the schema says `needs_human_review`,
the skill is wrong. Contract tests enforce this.

## What lives where

| Content | Location |
|---------|----------|
| Agent-readable skill rules | `skills/<name>/SKILL.md` |
| Human-readable skill docs | `skills/<name>/README.md` |
| Inter-skill contracts | `schemas/*.schema.json` |
| Runtime wiring | `docs/runtime-map.md` |
| Capability truth | `docs/capability-matrix.md` + `schemas/runtime-capability.json` |
| Private EY assets | `private-assets/` (git-ignored) |
