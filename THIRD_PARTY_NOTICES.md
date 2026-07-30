# Third-Party Notices

This file documents third-party open-source projects whose concepts, patterns, or rules were reviewed and adapted for use in Preflight. **No third-party source code was copied into this project.** All implementations are original, locally written code adapted from reviewed open-source knowledge.

---

## 1. taste-skill

| Field | Detail |
|-------|--------|
| **Repository** | https://github.com/Leonxlnx/taste-skill |
| **License** | Not specified (design prompt/skill collection) |
| **Reviewed** | 2026-07-14 |
| **Reviewed commit** | HEAD (latest at review date) |
| **Usage** | Design taste principles adapted for UI audit and redesign |

**What was used:** Design principles only — hierarchy, spacing, component composition, density management, motion refinement. No code was imported.

**Modifications:** All principles were adapted to EY Brand Identity Guidelines. EY palette, Geist Sans font family, and EY-specific radius/shadow tokens replaced any generic suggestions.

---

## 2. humanizer

| Field | Detail |
|-------|--------|
| **Repository** | https://github.com/blader/humanizer |
| **License** | MIT |
| **Reviewed** | 2026-07-14 |
| **Reviewed commit** | HEAD (latest at review date) |
| **Usage** | English AI pattern detection approach and humanization rule concepts |

**What was used:** The concept of regex-based AI pattern detection with categorized patterns (generic, promotional, structural, filler) and strength-based gating.

**Modifications:**
- Expanded pattern list to 35+ English patterns
- Added EY-specific protected content rules
- Added strength levels with max-change percentage caps
- Replaced any LLM-based rewriting with deterministic regex substitution
- Added span-level protection for dates, numbers, links, placeholders within text

**License text (MIT):**
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

## 3. Humanizer-zh

| Field | Detail |
|-------|--------|
| **Repository** | https://github.com/op7418/Humanizer-zh |
| **License** | MIT |
| **Reviewed** | 2026-07-14 |
| **Reviewed commit** | HEAD (latest at review date) |
| **Usage** | Chinese AI pattern detection approach and humanization rule concepts |

**What was used:** The concept of Chinese AI phrase detection with categories matching the English equivalent (generic, promotional, structural, filler).

**Modifications:**
- Adapted pattern list for enterprise/consulting context
- Added EY-specific Chinese protected terms (安永, regulatory bodies)
- Added bilingual consistency check
- Unified strength levels with English humanizer

**License text (MIT):** Same as above.

---

## Security and Privacy

All three projects were reviewed for security and privacy implications:

- **No external runtime calls** — all processing happens locally via deterministic regex
- **No user data leaves the server** — content is never sent to external services
- **No third-party npm dependencies added** — only concepts and rules were adapted
- **No AI API calls at runtime** — humanization uses pattern matching, not LLM rewriting
- **Patterns are auditable** — all regex patterns are defined in source code and can be reviewed

---

## Summary

| Project | Code Copied? | Dependencies Added? | Rules Adapted | Security Risk |
|---------|-------------|-------------------|---------------|---------------|
| taste-skill | No | No | Design principles only | None |
| humanizer | No | No | ~20 patterns adapted, expanded to 35+ | None |
| Humanizer-zh | No | No | ~10 patterns adapted, expanded to 15+ | None |
