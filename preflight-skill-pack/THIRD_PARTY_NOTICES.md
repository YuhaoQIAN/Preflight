# Third-Party Notices

The Preflight Skill Pack contains rules **adapted from** the following open-source projects.
No source code is copied; only behavioral patterns and detection rules are re-tuned for EY
enterprise content.

## Human Voice — English

Adapted from:

- **Project:** `blader/humanizer`
- **License:** MIT
- **Original purpose:** Remove generic AI-sounding patterns from English text
- **Our adaptation:** Re-tuned pattern list for enterprise email/document/slide content;
  added strength grading (preserve/light/natural/strong); added protected-content contract
  (facts, names, links, alt text, EY terminology are never modified)

## Human Voice — Chinese

Adapted from:

- **Project:** `op7418/Humanizer-zh`
- **License:** MIT
- **Original purpose:** Remove AI traces and bureaucratic tone from Chinese text
- **Our adaptation:** Re-tuned for EY enterprise Chinese; split AI 腔 and 公文腔 detection;
  added same protected-content contract as English; added bilingual consistency check

## JSON Schema

Schemas use [JSON Schema Draft-07](https://json-schema.org/specification-links.html#draft-7).
The JSON Schema specification is published by the JSON Schema project under the
[MIT license](https://github.com/json-schema-org/json-schema-spec/blob/main/LICENSE).

## No other third-party dependencies

The Skill Pack itself (the Markdown skills + JSON schemas) has no runtime dependencies.
The web application (`web/`) in the parent repository has its own dependencies governed by
its `package.json`.
