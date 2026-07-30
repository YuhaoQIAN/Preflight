# Contributing to Preflight Skill Pack

This is an internal EY project. Contributions are welcome from authorized team members.

## Ground rules

1. **Never commit proprietary assets.** No `.potx`, brand PDFs, logo files, client materials,
   or generated work files. See [`SECURITY.md`](SECURITY.md).
2. **Skills reason; runtimes execute.** A SKILL.md must never contain executable code that
   writes Office bytes. It produces decisions and structured plans only.
3. **One skill, one job.** The orchestrator routes; specialists decide. If a skill grows
   routing logic or another skill's rules, it has failed its job.
4. **Contracts are canonical.** Field names in `schemas/` are the single source of truth.
   Every skill and runtime must use those exact names.
5. **No fabricated facts.** Every skill respects the confirmed-facts ledger. Nothing outside
   it may be invented.
6. **Honest capability.** Never claim a deliverable is "fully accessible" or that a family
   produces real files when `runtime-capability.json` says otherwise.

## Skill authoring checklist

- [ ] YAML frontmatter has `name`, `description`, `version`, `license`
- [ ] `description` is a single paragraph (the agent uses it for discovery)
- [ ] Output contract matches the corresponding JSON Schema in `schemas/`
- [ ] Protected-content contract is present (for humanizer skills)
- [ ] No brand PDF prose copied verbatim — abstract rules only
- [ ] README.md (human-readable) exists alongside SKILL.md

## Making changes

1. Create a branch from `main`.
2. Make your changes.
3. Run `npm run verify:skills` — all checks must pass.
4. Run `npm run test:contracts` — all contract tests must pass.
5. Open a pull request using the PR template.
6. At least one reviewer must approve.

## Versioning

This project follows [Semantic Versioning](https://semver.org/):

- **MAJOR** — breaking contract change (field renamed/removed)
- **MINOR** — new skill, new field, new archetype
- **PATCH** — wording fix, example correction, typo

Update `CHANGELOG.md` with every change.
