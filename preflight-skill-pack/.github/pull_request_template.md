## What changed

<!-- Describe the change in one paragraph -->

## Checklist

- [ ] No proprietary assets committed (`.potx`, brand PDFs, logos, client materials)
- [ ] `npm run verify:skills` passes
- [ ] `npm run validate:schemas` passes
- [ ] `npm run test:contracts` passes
- [ ] CHANGELOG.md updated
- [ ] If a skill's output contract changed, the corresponding JSON Schema in `schemas/` is updated
- [ ] If a new skill is added, it has both SKILL.md (agent) and README.md (human)

## Contract impact

<!-- Does this change any field names, enums, or required fields in a schema? -->
<!-- If yes, this is a MAJOR version bump. -->

- [ ] No contract change
- [ ] Additive (new optional field) — MINOR
- [ ] Breaking (rename/remove/required change) — MAJOR
