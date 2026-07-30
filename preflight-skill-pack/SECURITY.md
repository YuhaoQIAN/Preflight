# Security Policy

## Private asset boundaries

This Skill Pack is designed to **never commit** EY proprietary materials to version control.

### Never commit

- `*.potx`, `*.pptm`, `*.ppam` (official PowerPoint templates)
- Internal brand PDFs (EY Brand Identity Guidelines and exports)
- Logo source files (SVG/EPS/AI)
- Internal boilerplate text
- Client materials of any kind
- Generated real work files (actual deliverables produced for engagements)

### What skills retain (safe to commit)

- Abstract rules (e.g., "Yellow is for emphasis, not backgrounds")
- Token names (e.g., `ey-yellow`, `ey-dark-neutral-80`)
- Layout family names (e.g., `title-slide`, `content-two-column`)
- Input/output contracts (JSON Schema)
- Source manifest (file names + version, not content)
- Local relative paths to private assets (the path string, not the file)

### Git-ignore enforcement

The `.gitignore` in this repository excludes:

```
/private-assets/
/generated/
/tmp/
/.preflight-cache/
*.potx
*.pptm
*.ppam
/local-inputs/
/local-outputs/
```

### History check

If a proprietary file was ever tracked by Git, `.gitignore` alone does not remove it from
history. Before pushing to any remote, verify:

```bash
git ls-files private-assets
git log --all -- "*.potx"
```

If either returns results, the history must be rewritten (e.g., `git filter-repo`) before
the repository is shared.

## Data handling rules

1. **No upload of internal materials** to external services or models.
2. **No sending EY templates** (`.potx`) to any AI provider.
3. **No writing user files** to public or shared locations.
4. **No automatic invocation** of unapproved external services.
5. **No logging of sensitive input** (client names, engagement details, personal data).

## Reporting

For security concerns related to this Skill Pack, contact the project maintainer directly.
Do not open a public issue.
