# Capability Matrix

Truthful status per deliverable family. The orchestrator **must** read this and never promise
a real file for a family whose `generation` is not `available`.

## Status definitions

| Value | Meaning |
|-------|---------|
| `available` | Works end-to-end; produces a real artifact |
| `benchmark-only` | A hardcoded reference deck exists; not a general renderer |
| `structured-text-only` | Clipboard text with structure; no native exporter |
| `unavailable` | Not implemented |
| `partial` | Some checks work; not comprehensive |

## Matrix

```yaml
slides:
  planning: available        # deck-composer produces ComposedSlidePlan[]
  generation: benchmark-only # hardcoded 6-slide reference, not a general renderer
  validation: partial        # structural + a11y audit; visual QA needs a rendered preview
  production_ready: false

document:
  planning: available        # outline + section structure
  generation: unavailable    # no DOCX writer yet
  validation: partial
  production_ready: false

message:
  planning: available        # family inference + structure
  generation: structured-text-only  # clipboard text, no native exporter
  validation: partial
  production_ready: false
```

## Machine-readable version

See [`schemas/runtime-capability.json`](../schemas/runtime-capability.json).

## What this means for the orchestrator

- If `generation` is not `available`, the orchestrator delivers the **plan** (structured
  output), not a file. It states plainly: "I can plan this, but I cannot yet produce the
  .docx / native export."
- `benchmark-only` means the benchmark script proves the COM pipeline works on a fixed deck.
  It does **not** mean arbitrary decks can be rendered.
- Never say "your slides are ready" when generation is `benchmark-only`.
