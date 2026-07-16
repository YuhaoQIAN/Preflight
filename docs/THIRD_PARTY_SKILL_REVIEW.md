# Third-Party Skill Review

## Repositories Reviewed

### 1. taste-skill (Leonxlnx/taste-skill)

| Field | Value |
|-------|-------|
| URL | https://github.com/Leonxlnx/taste-skill |
| License | Not specified (skill/prompt collection) |
| Reviewed | 2026-07-14 |
| Purpose | Design taste audit and UI redesign guidance |

**Rules retained:**
- Hierarchy improvement (scale headings relative to container)
- Spacing normalization (consistent vertical rhythm)
- Component composition (header/body/footer card structure)
- Density management (compact controls, generous content areas)
- Motion refinement (loading states, subtle transitions)

**Rules modified:**
- Color palette: replaced any suggested palette with EY Brand tokens
- Typography: replaced suggested fonts with Geist Sans (Noto Sans fallback per EY rules)
- Border radius: adjusted to EY-consistent values (rounded-xl not rounded-3xl)

**Rules rejected:**
- Any suggestion to use gradient backgrounds
- Any suggestion to use non-EY brand colors
- Any suggestion to change confirmed product workflows
- Any suggestion that reduces accessibility

**Security implications:** None — this is a design prompt collection, no code was imported.

---

### 2. humanizer (blader/humanizer)

| Field | Value |
|-------|-------|
| URL | https://github.com/blader/humanizer |
| License | MIT |
| Reviewed commit | HEAD (2024) |
| Purpose | English AI pattern detection and humanization rules |

**Rules retained:**
- AI pattern detection approach (regex-based phrase matching)
- Categories: generic, promotional, structural, filler
- Strength levels concept (preserve → light → natural → strong)
- Protected content principle (facts, dates, numbers must not change)
- Local edit principle (don't rewrite entire text for small fixes)

**Rules modified:**
- Expanded pattern list from ~20 to 35+ English patterns
- Added EY-specific protected content (brand names, boilerplate)
- Added strength-based gating (not all patterns apply at all strengths)
- Added max-change percentage cap per strength level
- Replaced any LLM-based rewriting with deterministic regex substitution

**Rules rejected:**
- Any approach requiring external API calls at runtime
- Any approach requiring LLM rewriting (unpredictable, may alter facts)
- Any patterns that would modify technical terminology
- Sentence-length heuristics that could break slide content density

**Security implications:**
- No external calls — all processing is local regex
- No user data leaves the server
- Patterns are deterministic and auditable

---

### 3. Humanizer-zh (op7418/Humanizer-zh)

| Field | Value |
|-------|-------|
| URL | https://github.com/op7418/Humanizer-zh |
| License | MIT |
| Reviewed commit | HEAD (2024) |
| Purpose | Chinese AI pattern detection and humanization rules |

**Rules retained:**
- Chinese AI phrase detection approach
- Categories matching English equivalent (generic, promotional, structural, filler)
- Focus on common Chinese AI writing patterns (赋能, 闭环, etc.)
- Preservation of official terminology and proper nouns

**Rules modified:**
- Adapted pattern list for enterprise/consulting context
- Added EY-specific Chinese terms to protected list (安永, regulatory bodies)
- Added bilingual consistency check (section count + length ratio)
- Unified strength levels with English humanizer

**Rules rejected:**
- Any approach requiring Chinese NLP libraries
- Style transfer approaches (unpredictable for enterprise content)
- Tone analysis requiring ML models at runtime

**Security implications:**
- Same as humanizer — all local, deterministic, no external calls

---

## Summary

| Repository | Code Imported? | Rules Adapted | Security Risk |
|-----------|---------------|---------------|---------------|
| taste-skill | No (design guidance only) | 6 retained, 3 modified, 4 rejected | None |
| humanizer | No (pattern concepts adapted) | 5 retained, 5 modified, 4 rejected | None |
| Humanizer-zh | No (pattern concepts adapted) | 4 retained, 4 modified, 3 rejected | None |

All third-party knowledge was reviewed, adapted for Preflight's enterprise context, and implemented as local deterministic code with no external dependencies.
