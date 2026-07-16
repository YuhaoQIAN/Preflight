# Preflight Design System

## 1. Color Tokens

All colors derive from EY Brand Identity Guidelines. No arbitrary colors.

```css
/* Light mode */
--background:     #f6f6fa   /* Off-white page background */
--foreground:     #1a1a24   /* EY Confident Black — primary text */
--surface:        #ffffff   /* Card surfaces */
--surface-border: #e0e0e8   /* Subtle borders */
--surface-hover:  #ededf4   /* Hover states */
--muted:          #747480   /* Secondary text */
--accent:         #ffe600   /* EY Yellow — emphasis only */
--accent-fg:      #1a1a24   /* Text on yellow backgrounds */
--danger:         #d93025   /* Errors, blocking issues */
--warning:        #f9a825   /* Warnings */
--success:        #2e7d32   /* Ready state */
--info:           #1565c0   /* Advisories */
```

## 2. Typography

| Role | Font Stack | Size | Weight |
|------|-----------|------|--------|
| Hero heading | Geist Sans, Noto Sans, Arial | 3xl–4xl | bold |
| Card heading | Geist Sans | sm | semibold |
| Body text | Geist Sans | sm (14px) | normal |
| Meta/label | Geist Sans | 10px | medium, uppercase |
| Code/location | Geist Mono | 10px | normal |

Font fallback chain:
`Geist Sans → Noto Sans → Arial → Helvetica → sans-serif`

Chinese text uses Noto Sans CJK as primary fallback.

## 3. Spacing Scale

```css
--space-xs:  0.25rem   /* 4px — tight gaps */
--space-sm:  0.5rem    /* 8px — icon gaps */
--space-md:  1rem      /* 16px — standard gaps */
--space-lg:  1.5rem    /* 24px — section gaps */
--space-xl:  2rem      /* 32px — card padding */
--space-2xl: 3rem      /* 48px — hero spacing */
```

## 4. Radius

```css
--radius-sm:  0.375rem  /* 6px — pills, badges */
--radius-md:  0.5rem    /* 8px — buttons, inputs */
--radius-lg:  0.75rem   /* 12px — inner cards */
--radius-xl:  1rem      /* 16px — outer cards */
```

## 5. Shadows

```css
--shadow-sm: 0 1px 2px rgba(26,26,36, 0.05)    /* Cards */
--shadow-md: 0 2px 8px rgba(26,26,36, 0.08)    /* Elevated elements */
--shadow-lg: 0 4px 16px rgba(26,26,36, 0.1)    /* Modals, popovers */
```

## 6. Component Patterns

### Card
```
┌─────────────────────────────┐
│ Header bar (border-b)       │  px-5 py-3, text-sm font-semibold
├─────────────────────────────┤
│ Body                        │  p-5, content
├─────────────────────────────┤
│ Footer actions (border-t)   │  p-4, flex gap-2
└─────────────────────────────┘
```

### Button — Primary (EY Yellow)
- Background: `bg-accent` (#FFE600)
- Text: `text-accent-fg` (#1A1A24)
- Font: `font-semibold` text-sm
- Rounded: `rounded-lg`
- States: hover:brightness-95, disabled:opacity-40

### Button — Secondary
- Background: `border border-surface-border`
- Text: `text-foreground`
- States: hover:bg-surface-hover

### Badge/Pill
- Background: `bg-accent/15`
- Text: `text-accent-fg` or semantic color
- Font: `text-[10px] font-semibold uppercase`

### Input
- Border: `border border-surface-border`
- Background: `bg-background`
- Focus: `focus:border-accent focus:ring-1 focus:ring-accent/30`
- Label: `text-[10px] font-medium uppercase tracking-wider text-muted`

## 7. EY Yellow Usage Rules

**Allowed:**
- Active/selected state on family selector
- Primary CTA button background
- Focus ring
- Badge background (with opacity)
- Accent text for key heading words
- Selection highlight color

**Forbidden:**
- Large decorative areas
- Multiple competing yellow highlights
- Body text color
- Chart data series color
- Background fills for content sections

## 8. Accessibility

- All interactive elements have `:focus-visible` ring (2px yellow, 2px offset)
- Color is never the sole indicator — always paired with text/icon
- `aria-label` on icon-only buttons
- `prefers-reduced-motion` kills all animations
- Keyboard navigation supported on all interactive elements
- Minimum touch target: 44px × 44px
- Contrast ratios meet WCAG AA (4.5:1 text, 3:1 large text)

## 9. Dark Mode

Dark mode tokens swap automatically via `prefers-color-scheme: dark`:
- Background → #0f0f14
- Surface → #1a1a24
- Borders → #2e2e38
- EY Yellow remains #FFE600
- Semantic colors lighten for contrast

## 10. Layout Grid

```
Intake stage:  max-w-2xl centered
Outline stage: 2-column grid (1fr 1fr) on lg+
Preview stage: sidebar (380px) + main on lg+
Header:        max-w-[1440px], sticky
Footer:        max-w-[1440px], split layout
```

Responsive breakpoint: `lg:` (1024px) for grid layout changes.
