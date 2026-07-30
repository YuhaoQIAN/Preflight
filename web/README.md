# Preflight Web Prototype

> **Status: Experimental interface shell — not the canonical product runtime.**

This is the Next.js interface prototype for Preflight. It demonstrates:

- Intake → Outline → Draft → Validate → Revise workflow
- Slides / Document / Message deliverable previews
- Policy pipeline visualization (brand, accessibility, tone, inclusion)
- EY organization profile integration

## Relationship to Other Components

| Component | Location | Role |
|-----------|----------|------|
| **Skill Pack** (source of truth) | `../preflight-skill-pack/` | Canonical reasoning layer, skills, schemas |
| **Runtime** | `../runtime/` | Deterministic execution (PowerPoint COM, a11y checker) |
| **Web Prototype** (this) | `./` | Experimental visual interface |

The canonical reasoning layer is maintained in `../preflight-skill-pack/`.
The general PPTX runtime (`src/adapters/pptx/`) is **not production-ready** — `layoutMap` indices are known-broken.

## Development

```bash
cd web
npm install
npm run dev
```

## Caveats

- AI provider is mock-only (`src/adapters/ai/mockProvider.ts`)
- PPTX adapter (`src/adapters/pptx/pptxAdapter.ts`) is known-broken (P0)
- DOCX adapter is types-only, not implemented
- This prototype may be rebuilt or replaced as Skill Pack stabilizes
