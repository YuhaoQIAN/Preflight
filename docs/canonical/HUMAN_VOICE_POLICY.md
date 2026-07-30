# Human Voice Policy

## Overview

The Human Voice Layer runs after content generation and brand/inclusion policies, but before final validation. It removes generic AI language while preserving all factual content.

**Pipeline position:**
```
Generate → Brand/Inclusion policies → Human Voice Pass → Fact regression → Preflight Validator
```

## Design Goals

1. **Preserve facts** — dates, numbers, names, links, official terminology are never modified
2. **Preserve official text** — legal boilerplate, accessibility statements, brand taglines are immutable
3. **Remove AI patterns** — generic transitions, promotional language, empty significance claims
4. **Natural rhythm** — vary sentence length, break run-ons (at higher strengths)
5. **Local edits** — never rewrite the entire artifact when a targeted fix suffices

## Strength Levels

| Level | Behavior | Max Change |
|-------|----------|------------|
| `preserve` | No changes — artifact passes through untouched | 0% |
| `light` (default) | Remove generic transitions and filler phrases | 10% |
| `natural` | Also reduce promotional language, adjust rhythm | 25% |
| `strong` | Full humanization pass with sentence restructuring | 50% |

### What each level does

| Capability | preserve | light | natural | strong |
|-----------|----------|-------|---------|--------|
| Remove "It is important to note that" | — | Yes | Yes | Yes |
| Remove "In today's rapidly evolving landscape" | — | Yes | Yes | Yes |
| Remove "In conclusion" | — | Yes | Yes | Yes |
| Replace "Seamlessly" → "smoothly" | — | — | Yes | Yes |
| Replace "Cutting-edge" → "modern" | — | — | Yes | Yes |
| Replace "Revolutionary" → "significant" | — | — | Yes | Yes |
| Adjust sentence rhythm | — | — | Yes | Yes |
| Rewrite empty claims | — | Yes | Yes | Yes |

## Protected Content (Never Modified)

The following content categories are **immutable** through humanization:

- **Dates**: `2025-10-15`, `October 15, 2025`, `Q3 2025`, `2025年10月15日`
- **Numbers**: `15%`, `$150K`, `52 FTE`, `NPS Score: 78`
- **Links**: URLs, email addresses
- **Placeholders**: `[DATE]`, `[NAME]`, `[AMOUNT]`, `[OWNER]`
- **File names**: `presentation.pptx`, `report.docx`
- **Official terms**: `EY`, `安永`, `Preflight`
- **Legal boilerplate**: confidentiality notices, disclaimer text
- **Accessibility text**: alt text, participation support wording
- **Slide structure**: layout families, pacing roles, density levels

## AI Pattern Detection

### English patterns (35+)

Categories:
- **Generic** (14): "delve into", "leverage the power of", "seamless", "holistic approach", etc.
- **Promotional** (8): "revolutionary", "groundbreaking", "world-class", "unprecedented", etc.
- **Structural** (2): "In conclusion", "To summarize"
- **Filler** (5): "It should be noted that", "At the end of the day", etc.

### Chinese patterns (15+)

Categories:
- **Generic** (7): "值得一提的是", "赋能", "全方位", etc.
- **Promotional** (4): "引领行业", "颠覆性", "前所未有", "卓越"
- **Structural** (2): "总而言之", "综上所述"
- **Filler** (2): "众所周知", "不言而喻"

## Bilingual Support

The system automatically detects language per sentence:
- **English**: `humanizeEnglish()` applies English patterns
- **Chinese**: `humanizeChinese()` applies Chinese patterns
- **Mixed**: Text is segmented by language, each segment processed independently

A consistency check ensures both language versions have similar structure and length.

## Validator Integration

The Human Voice Validator runs in the Preflight validation pipeline and reports remaining AI patterns as **advisories** (never blocking). This provides visibility without preventing export.

## Implementation Files

```
src/core/tone/
├── humanVoicePolicy.ts      # Types, patterns, strength config
├── protectedContent.ts      # Immutable content detection
├── englishHumanizer.ts       # English humanization rules
├── chineseHumanizer.ts       # Chinese humanization rules
├── bilingualConsistency.ts   # Language detection + bilingual pass
└── humanVoiceValidator.ts   # Pipeline integration + validator
```

## Security and Privacy

- **No external calls** — all processing happens locally in the Node.js runtime
- **No AI API calls** — humanization uses deterministic regex patterns, not LLM rewriting
- **No data leaves the server** — content is never sent to external services
- **No third-party runtime dependencies** — only adapted rules from reviewed open-source projects
