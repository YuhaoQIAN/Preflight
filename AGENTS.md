# Agent Instructions

## Project Structure (read this first)

This repository has three main components:

| Component | Path | Role |
|-----------|------|------|
| **Skill Pack** (source of truth) | `preflight-skill-pack/` | 7 composable AI skills, schemas, docs, examples |
| **Web Prototype** (experimental) | `web/` | Next.js interface shell — not the main product |
| **Runtime** | `runtime/` | Deterministic execution scripts (PowerPoint COM, a11y) |

## Key Paths

- Skills (edit here): `preflight-skill-pack/skills/<skill-name>/SKILL.md`
- Skills (deployment copy, do NOT edit): `.qoder/skills/`
- Schemas (edit here): `preflight-skill-pack/schemas/`
- Schemas (deployment): `.qoder/skills/contracts/`
- Canonical design docs: `docs/canonical/`
- Runtime Map: `preflight-skill-pack/docs/runtime-map.md`
- Capability Matrix: `preflight-skill-pack/docs/capability-matrix.md`
- Visual baseline: `tests/visual/baselines/accessibility-benchmark/`
- Sync script: `scripts/sync-skills.ps1`
- Verify sync: `scripts/verify-skill-sync.ps1`

## Rules

1. **Never edit `.qoder/skills/` directly.** Edit `preflight-skill-pack/skills/` then run sync.
2. **Never include private assets** (`.potx`, brand PDFs) in skill packs, ZIPs, or docs.
3. **Never use absolute paths** (`C:\Users\...`, `file:///`) in any committed file.
4. **Runtime Map paths** reference `runtime/` (not old `scripts/`).
5. **Design docs** are in `docs/canonical/` (not old `docs/` root).
6. **Web is experimental.** Do not treat it as the product runtime.
7. **generated/ is git-ignored.** Do not commit PPTX outputs.

## Sync Workflow

```powershell
# After editing skills or schemas:
powershell -File scripts/sync-skills.ps1
powershell -File scripts/verify-skill-sync.ps1
```

---

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. The Next.js app lives in `web/`; read the relevant guide in `web/node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
