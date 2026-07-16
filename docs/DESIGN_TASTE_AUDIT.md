# Design Taste Audit

## Audit Summary

**Auditor**: Preflight Design Review  
**Date**: 2026-07-14  
**Scope**: UI redesign of Preflight V1 workspace

---

## Before (V1 Release Candidate)

**Screenshot**: `c:\temp\preflight-before.png`

### Issues Identified

| Area | Issue | Severity |
|------|-------|----------|
| **Hierarchy** | H1 "Turn rough ideas into deliverables" was text-2xl, too small for a hero section | High |
| **Spacing** | Tight `mb-8` between headline and form — no breathing room | Medium |
| **Typography** | No visual distinction between heading and body — same weight throughout | High |
| **Layout** | Cards used `rounded-2xl` with `p-6` padding — generic, oversized | Medium |
| **Density** | Buttons and inputs lacked clear section separators | Medium |
| **Responsiveness** | Header not sticky, scrolled out of view | Low |
| **Motion** | No loading spinners on async buttons | Medium |
| **Component composition** | No card header/body separation — flat panels | High |
| **Brand alignment** | CSS had duplicate block overriding EY palette with generic indigo | Critical |
| **Accessibility** | `×` character for close buttons — not semantic, no aria-label | Medium |
| **Visual identity** | No badge/pill to indicate product capability | Low |
| **Footer** | Single line centered — no secondary information | Low |

## After (Redesigned)

**Screenshot**: `c:\temp\preflight-after-home.png`

### Improvements Applied

| Area | Change | Source |
|------|--------|--------|
| **Hierarchy** | H1 now `text-3xl md:text-4xl` with line break and accent-colored second line | taste-skill: hierarchy |
| **Spacing** | `mb-10` between hero and form, `py-8` main padding | taste-skill: spacing |
| **Typography** | Badge pill "AI-powered content orchestration" above headline | taste-skill: density |
| **Layout** | Cards use `rounded-xl` with `overflow-hidden`, separate header/body via `border-b` | taste-skill: component composition |
| **Density** | Family selector moved to card header bar — more compact | taste-skill: density |
| **Responsiveness** | Sticky header with `backdrop-blur-md` | taste-skill: motion |
| **Motion** | SVG spinners on loading states, arrow animation on CTA hover | taste-skill: motion |
| **Component composition** | All panels: header bar + body + footer actions | taste-skill: composition |
| **Brand alignment** | Removed duplicate CSS block; restored full EY token system | EY Brand Rules §4 |
| **Accessibility** | SVG icons with proper sizes, `aria-label` on all buttons | EY Brand Rules §16 |
| **Visual identity** | Yellow dot badge, "EY Brand Rules Applied" footer text | PRD §7 |
| **Footer** | Split layout: tagline left, brand indicator right | PRD §7 |

## Design Principles Applied

1. **EY Yellow as emphasis, not decoration** — accent used only for active states, CTA buttons, and key highlights
2. **Neutral surfaces for content-heavy areas** — cards use white surface with subtle borders
3. **Progressive disclosure** — intake → outline → preview stages clearly separated
4. **Accessible focus states** — 2px yellow ring with offset
5. **Reduced motion respected** — `prefers-reduced-motion` media query
6. **No generic SaaS gradients** — no purple/blue/indigo anywhere
7. **Keyboard navigation** — all interactive elements reachable via Tab
8. **Color not sole signal** — severity uses both color and text label

## Rules NOT Changed

- Product workflows (intake → outline → generate → preview → export)
- Three artifact families (Message, Document, Slides)
- Outline as optional intermediate
- PPTX export with blocking validation
- Mock AI provider architecture
- Zustand store structure

## Before/After Comparison

| Aspect | Before | After |
|--------|--------|-------|
| Card style | `rounded-2xl p-6` flat | `rounded-xl shadow-sm` with header/body |
| Button style | Plain text | SVG icon + text + animation |
| Header | Static, scrolls away | Sticky, blurred background |
| Error banner | Text only | Icon + text + dismiss button |
| Family selector | Inline buttons | Compact header bar with icons |
| Loading state | "Analyzing..." text | Spinner + text |
| CSS | Duplicate blocks (EY + generic) | Single clean EY token system |
| Focus ring | Present | Present + selection color |
