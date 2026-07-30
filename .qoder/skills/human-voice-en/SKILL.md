---
name: human-voice-en
description: Removes generic AI-sounding language from English enterprise content while preserving every fact. Use when polishing English email, document, or slide text that reads like it was written by an AI — significance inflation, promotional adjectives, vague attribution, fake enthusiasm, overused rule-of-three, em-dash overuse, chatbot closings, generic conclusions, sycophantic tone. Applies strength-graded, local, fact-preserving edits and returns a changelog. Use only on English segments; the orchestrator routes Chinese text to human-voice-zh. Never modifies protected content.
version: 0.1.0
license: Proprietary
---

# Human Voice — English

Removes AI patterns from **English** enterprise text while preserving all factual content.
Rules adapted from `blader/humanizer` (MIT), re-tuned for EY enterprise content. The
deterministic implementation is `web/src/core/tone/englishHumanizer.ts`; policy in
`docs/canonical/HUMAN_VOICE_POLICY.md`.

**English only.** Do not run this skill over Chinese text — the orchestrator routes Chinese
segments to `human-voice-zh`.

## Shared protected-content contract (identical in human-voice-zh — keep in sync)

**Never modify any of the following, at any strength:**

- names, dates, numbers, percentages, currencies, FTE counts, scores
- links (URLs, email addresses)
- placeholders (`[DATE]`, `[NAME]`, `[AMOUNT]`, `[OWNER]`)
- file names
- legal / confidentiality boilerplate and disclaimers
- official EY terminology (`EY`, tagline, product names)
- accessibility text (alt text, participation-support wording) — the humanizer never edits alt
  text; its factual payload is protected. Wording may be refined only by the accessibility
  specialist (`inclusive-accessible-design`) with semantic-equivalence validation.
- confirmed accessibility commitments
- user-stated prohibitions
- slide structure (layout family, pacing role, density)

If a pattern overlaps a protected span, skip it.

## Strength levels

| Level | Behaviour | Max change |
|---|---|---|
| `preserve` | pass through untouched | 0% |
| `light` (default) | remove generic transitions & filler | 10% |
| `natural` | also reduce promotional language, adjust rhythm | 25% |
| `strong` | full pass incl. sentence restructuring | 50% |

"Max change" is the share of **words** altered (added, deleted, or replaced) out of the total
word count of the affected segments — not characters, not Levenshtein distance. The skill and
the runtime must share this definition, or the cap is unenforceable.

## What to remove / tone down

- **Significance inflation**: "revolutionary", "groundbreaking", "unprecedented",
  "world-class", "best-in-class", "exceptional" → prefer deleting the empty claim or replacing
  it with the concrete fact that earns it; only if a plain word is truly needed, use
  "significant", "notable", "strong", "high-quality".
- **Promotional language**: "game-changer", "move the needle", "industry-leading".
- **Vague attribution / filler**: "It is important to note that", "It should be noted that",
  "As mentioned earlier", "At the end of the day" → delete.
- **Generic transitions**: "delve into", "leverage the power of", "navigate the complexities
  of", "unlock the potential of", "seamless", "holistic", "robust", "synergy", "paradigm
  shift" → plain equivalents.
- **Fake enthusiasm & sycophantic tone**: drop cheerleading openers/closers.
- **Excessive rule-of-three**: break a forced triplet when two items are the truth.
- **Em-dash overuse**: convert some em-dashes to commas/periods at `natural`+.
- **Chatbot closing / generic conclusion**: "In conclusion", "To summarize" → delete; remove
  "Great question!"-style framing.

## How to edit

- **Prefer deleting an empty claim over swapping it for a weaker one.** "revolutionary →
  significant" is still AI-speak. If a claim has no factual support, delete it; if a concrete
  fact exists, use that instead of a vague adjective.
- **Do not force a synonym merely for variety** — repeating the most accurate word is fine.
- **Local edits only** — never rewrite the whole artifact when a targeted fix suffices.
- Vary sentence length; break run-ons (at `natural`+).
- Cap total change at the strength's max-change percent.
- Record every edit.

## Output schema

```yaml
strength: natural
result: "<the edited English text>"
changes:
  - original: "In today's rapidly evolving landscape,"
    revised: "Currently,"
    category: generic
    reason: Removed AI pattern (generic)
  - original: revolutionary
    revised: significant
    category: promotional
    reason: Removed AI pattern (promotional)
protected_spans_skipped: 3   # count of matches skipped because protected
```

## Anti-patterns

- Do not touch a protected span even if it "sounds AI".
- Do not rewrite end-to-end at `light`.
- Do not apply Chinese patterns here.
- Do not merge a slide's title and key message while polishing.

## References

- Policy & strength table: `docs/canonical/HUMAN_VOICE_POLICY.md`
- Implementation: `web/src/core/tone/englishHumanizer.ts`, `protectedContent.ts`
- Bilingual consistency: `web/src/core/tone/bilingualConsistency.ts`
- Provenance: `THIRD_PARTY_NOTICES.md` (blader/humanizer, MIT)
