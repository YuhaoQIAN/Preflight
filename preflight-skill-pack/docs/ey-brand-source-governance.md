# EY Brand Source Governance

How brand knowledge flows from official sources into the Skill Pack, and what is safe to
commit vs. what must stay local.

## The problem

EY brand rules come from restricted sources (PDFs, `.potx` templates, internal guidelines).
The Skill Pack needs to **reason about** these rules without **containing** the source files.

## The solution: three layers

```
┌──────────────────────────────────────────────────────────────┐
│  Layer 1: Official sources (PRIVATE, never committed)         │
│  • EY Brand Identity Guidelines (June 2025) + exports        │
│  • Official Light/Dark .potx templates                       │
│  • Logo source files                                         │
│  Location: private-assets/ (git-ignored)                     │
├──────────────────────────────────────────────────────────────┤
│  Layer 2: Executable profiles (committed, code)              │
│  • web/src/organization-profiles/ey/*                        │
│  • Token names, color values, layout indices                 │
│  • Machine-readable, the runtime reads these                 │
├──────────────────────────────────────────────────────────────┤
│  Layer 3: Skill rules (committed, Markdown)                  │
│  • skills/ey-brand-system/SKILL.md                           │
│  • Abstract rules, decision logic, output schema             │
│  • No verbatim PDF prose, no binary assets                   │
└──────────────────────────────────────────────────────────────┘
```

## What is safe to commit (Layer 3)

- Abstract rules: "Yellow is for emphasis, not backgrounds"
- Token names: `ey-yellow`, `ey-dark-neutral-80`
- Layout family names: `title-slide`, `content-two-column`
- Typography names: EY Interstate, 微软雅黑, 思源黑体
- Output schema (the `brand_profile` YAML shape)
- Source manifest (file names + versions, not content)
- Decision logic: "Choose Dark for keynote/vision; Light for data-dense"

## What is NOT safe to commit

- Brand PDF text (no verbatim paragraphs)
- `.potx` / `.pptm` / `.ppam` files
- Logo SVG/EPS/AI source files
- Internal boilerplate text
- Client materials
- Generated real work files

## Reconciliation workflow

When official PDFs are updated:

1. Place the new PDF in `private-assets/source-materials/ey/brand/` (local only).
2. Compare the Skill's abstract rules against the new PDF.
3. Update `skills/ey-brand-system/SKILL.md` if rules changed (abstract form only).
4. Update `web/src/organization-profiles/ey/*` if tokens changed.
5. Update `skills/ey-brand-system/references/SOURCE_MANIFEST.md` with new version + date.
6. Run `npm run check` to verify contracts still pass.

## Future: organization-profile abstraction

When contracts stabilize, the brand layer can be abstracted:

```
preflight-core/           ← public, no EY assets
  skills/ (orchestrator, a11y, deck-composer, voice, review)
  schemas/

organization-profile-ey/  ← private, EY-specific
  brand rules, templates, COM runtime, source manifest

organization-profile-acme/ ← another org could create their own
```

This is not planned for v0.1.0. The current monorepo keeps everything together until the
contracts are proven stable.
