# Preflight

AI-powered enterprise content orchestration: turn rough ideas into communication-ready business deliverables.

> **Signal** · **Action** · **Access**

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router + Turbopack) |
| UI | React 19 + TypeScript strict + Tailwind CSS 4 |
| State | Zustand |
| Template Engine | JSZip (OpenXML manipulation) |
| Icons | lucide-react |
| Animation | framer-motion |

## Quick Start

```bash
npm install
npm run dev
```

Open **http://localhost:3000**

## Features

- **Three artifact families**: Message (Email/Teams), Document (Briefing Note), Slides (Deck)
- **Structured intake** with family auto-detection
- **Outline editing** — skippable quality enhancer, not a forced wizard step
- **Artifact preview** — dedicated renderers per deliverable type
- **Conversational revision loop** — "make shorter", "make warmer", "less AI-sounding"
- **Policy engine** — 33 rules across brand, accessibility, inclusion, tone, and layout
- **8 validators** — tone, slides, missing facts, links, headings, alt text
- **Auto-fix pipeline** with validation report (blocking / warning / advisory)
- **Missing fields protocol** — structured capture with `⚠️ TO CONFIRM` markers
- **Template registry** — Light + Dark corporate templates (v2.5)
- **PPTX generation** via OpenXML with 100% slide master preservation
- **Browser PPTX download**
- **6 API routes** — infer / outline / generate / revise / validate / export
- **Brand color system** — corporate palette with Spectrum + Advanced palettes
- **Responsive workspace UI** — intake → outline → preview → export

## API Routes

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/infer` | POST | Infer artifact family from input |
| `/api/outline` | POST | Generate structured outline |
| `/api/generate` | POST | Generate artifact + run validation |
| `/api/revise` | POST | Conversational revision |
| `/api/validate` | POST | Run policy pipeline |
| `/api/export` | POST | Export to PPTX / clipboard |

## Template Setup

Corporate `.potx` templates are stored in `private-assets/` (git-ignored):

```
private-assets/templates/
└── {org}/slides/
    ├── light/
    └── dark/
```

To set up templates:
1. Copy official `.potx` files into the above directories
2. Files are read automatically at export time — no config needed

Source `.potx` files are **never modified in place**. All generation uses in-memory clones.

## Export

- **Slides** → Download `.pptx` (official template with full master preservation)
- **Message / Document** → Copy to clipboard (structured text output)

PPTX generation preserves: slide masters, logos, footer, date, page numbers, theme colors, theme fonts, and layout backgrounds.

## Test Scripts

```bash
# Generate test PPTX files (Light + Dark)
npx tsx scripts/test-pptx-gen.ts

# Verify generated PPTX validity
npx tsx scripts/verify-pptx.ts

# Inspect .potx template structure
npx tsx scripts/spike-potx-deep.ts
```

## Test Inputs

### Message (Email/Announcement)
```
Write an email to the team announcing the Q3 town hall meeting on October 15th.
Include the agenda: business review, team recognition, Q4 priorities, and Q&A.
The meeting will be held in Conference Room 12A from 2-3:30 PM.
```

### Document (Briefing Note)
```
Prepare a briefing note on the new AI governance framework.
Cover the background, key components (risk assessment, model approval workflow, monitoring),
timeline for rollout (Q1 2026), and resource requirements (2 FTE + $150K tooling budget).
Include risks and recommended mitigations.
```

### Slides (Training Deck)
```
Create an internal training deck on cybersecurity best practices for consultants.
Cover password hygiene, phishing awareness, data classification, secure file sharing,
and incident reporting. Target audience is junior to mid-level staff.
```

## Validation

```bash
npm run build    # TypeScript + production build
npm run lint     # ESLint
```

## Known Limitations

1. **AI Provider**: Currently uses a mock/fixture provider. Real AI integration not yet connected.
2. **PPTX Visual QA**: Generated files need manual opening in PowerPoint to verify visual fidelity.
3. **Image Placeholders**: Image/chart blocks render as text descriptions only — no actual image embedding.
4. **DOCX Export**: Document artifacts use clipboard copy; native DOCX export is future scope.
5. **Persistence**: No database; state lives in browser session (Zustand). Refresh loses progress.
6. **Corporate Font**: Web preview uses Geist Sans; official corporate font requires CDN license.
7. **Concurrent Users**: Single-session design; no multi-user collaboration.

## Architecture

```
preflight/
├── app/                    # Next.js App Router pages + API routes
├── components/
│   ├── composer/           # Input composer, structure widget, output panel
│   ├── landing/            # Hero + deliverable type cards
│   └── workspace/          # Main workspace layout
├── src/
│   ├── adapters/           # AI, PPTX, DOCX adapter layer
│   ├── core/               # Policies, validation, tone, templates
│   ├── organization-profiles/  # Brand colors, typography, profiles
│   └── store/              # Zustand state management
├── lib/                    # Legacy utilities (being migrated to src/)
├── data/                   # Sample inputs
├── types/                  # Shared TypeScript types
├── scripts/                # Dev/test scripts
├── docs/                   # Architecture & migration docs
└── private-assets/         # Templates + source materials (git-ignored)
```

## License

Private / Proprietary
# Preflight V1 Release Candidate

AI-powered enterprise content orchestration: turn rough ideas into communication-ready business deliverables.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.2 (App Router + Turbopack) |
| UI | React 19 + TypeScript strict + Tailwind CSS 4 |
| State | Zustand |
| Template Engine | JSZip (OpenXML manipulation) |
| Icons | lucide-react |
| Animation | framer-motion |

## Quick Start

```bash
cd preflight
npm install
npm run dev
```

Open **http://localhost:3000**

## Validation

```bash
npm run build    # TypeScript + production build
npm run lint     # ESLint (0 errors, 0 warnings expected)
```

## Template Placement

EY `.potx` templates are stored in `private-assets/` (git-ignored):

```
private-assets/templates/ey/slides/
├── light/EY_Global_Light_v2.5.potx
└── dark/EY_Global_Dark_v2.5.potx
```

To set up templates:
1. Copy the official EY `.potx` files into the above directories
2. The files are automatically read at export time — no config needed

Source `.potx` files are **never modified**. All generation works on in-memory clones.

## Export

- **Slides** → Download `.pptx` (uses official EY template with full master preservation)
- **Message / Document** → Copy to clipboard (structured text output)

PPTX generation preserves: slide masters, EY logo, footer, date, page numbers, theme colors, theme fonts, and layout backgrounds.

## Test Scripts

```bash
# Generate test PPTX files (Light + Dark)
npx tsx scripts/test-pptx-gen.ts

# Verify generated PPTX validity
npx tsx scripts/verify-pptx.ts

# Inspect .potx template structure
npx tsx scripts/spike-potx-deep.ts
```

## API Routes

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/infer` | POST | Infer artifact family from input |
| `/api/outline` | POST | Generate structured outline |
| `/api/generate` | POST | Generate artifact + run validation |
| `/api/revise` | POST | Conversational revision |
| `/api/validate` | POST | Run policy pipeline |
| `/api/export` | POST | Export to PPTX / clipboard |

## Test Inputs

### Message (Email/Announcement)
```
Write an email to the Financial Services team announcing the Q3 town hall meeting on October 15th.
Include the agenda: business review, team recognition, Q4 priorities, and Q&A.
The meeting will be held in Conference Room 12A from 2-3:30 PM.
```

### Document (Briefing Note)
```
Prepare a briefing note for the Managing Partner on the new AI governance framework.
Cover the background (why we need it), key components (risk assessment, model approval workflow, monitoring),
timeline for rollout (Q1 2026), and resource requirements (2 FTE + $150K tooling budget).
Include risks and recommended mitigations.
```

### Slides (Training Deck)
```
Create an internal training deck on cybersecurity best practices for consultants.
Cover password hygiene, phishing awareness, data classification, secure file sharing,
and incident reporting. Target audience is junior to mid-level staff.
Include practical examples and key statistics where possible.
```

## Generated PPTX File Locations

After running `npx tsx scripts/test-pptx-gen.ts`:

| File | Path |
|------|------|
| Dark Template | `preflight/generated/test-dark-deck.pptx` |
| Light Template | `preflight/generated/test-light-deck.pptx` |

## Known Limitations

1. **AI Provider**: Currently uses a mock/fixture provider. Real AI integration (OpenAI/Azure) not yet connected.
2. **PPTX Visual QA**: Generated PPTX files need manual opening in PowerPoint to verify visual fidelity.
3. **Image Placeholders**: Image/chart blocks render as text descriptions only — no actual image embedding.
4. **DOCX Export**: Document artifacts use clipboard copy; native DOCX export is V2 scope.
5. **Persistence**: No database; state lives in browser session (Zustand). Refresh loses progress.
6. **EY Interstate Font**: Web preview uses Geist Sans; official EY Interstate font requires CDN license.
7. **Concurrent Users**: Single-session design; no multi-user collaboration.
8. **Light Template Guidance Slides**: Light .potx has guidance/instructional duplicate layouts (indices 24+); adapter uses only the first 24 clean layouts.

## V1 Feature Checklist

- [x] Three artifact families: Message, Document, Slides
- [x] Structured intake with family auto-detection
- [x] Outline editing with node removal
- [x] Artifact preview (Message/Document/Slides renderers)
- [x] Conversational revision loop
- [x] Policy engine (33 rules: brand, accessibility, inclusion, tone, layout)
- [x] 8 validators (tone, slides, missing facts, links, headings, alt text)
- [x] Auto-fix pipeline
- [x] Validation report (blocking/warning/advisory)
- [x] Missing fields protocol (structured capture + resolution)
- [x] EY template registry (Light + Dark, v2.5)
- [x] PPTX generation via OpenXML (100% master preservation)
- [x] Browser PPTX download
- [x] Zustand state management
- [x] 6 API routes (infer/outline/generate/revise/validate/export)
- [x] EY brand colors (#FFE600 accent, Spectrum/Advanced palettes)
- [x] Responsive workspace UI (intake → outline → preview → export)
# Preflight V1

Preflight is an AI-powered enterprise content orchestration app.

Core promise:
> Turn rough ideas into communication-ready business deliverables.

## V1 includes

- Deliverable cards (Message / Deck / Document flows)
- Freeform input composer with optional controls
- Skippable structure widget
- Output panel with tabs per deliverable type
- Placeholder warning protocol (`⚠️ TO CONFIRM`)
- Preflight tag (`Signal / Action / Access`)
- Demo-ready mock AI provider (no API key required)

## Tech stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- lucide-react
- framer-motion

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Validation

```bash
npm run lint
npm run build
```
