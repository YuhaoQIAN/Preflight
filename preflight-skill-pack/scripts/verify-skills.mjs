/**
 * verify-skills.mjs
 * Scans skills/ for SKILL.md files, validates YAML frontmatter has required fields.
 * Usage: node scripts/verify-skills.mjs
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SKILLS_DIR = join(ROOT, 'skills');

const REQUIRED_FIELDS = ['name', 'description', 'version', 'license'];
const EXPECTED_SKILLS = [
  'preflight-orchestrator',
  'ey-brand-system',
  'inclusive-accessible-design',
  'deck-composer',
  'human-voice-en',
  'human-voice-zh',
  'artifact-preflight-review',
];

let errors = 0;
let found = 0;

// Discover skill directories
const entries = readdirSync(SKILLS_DIR, { withFileTypes: true });
const skillDirs = entries.filter(e => e.isDirectory()).map(e => e.name);

console.log(`${skillDirs.length} skills found`);

if (skillDirs.length !== EXPECTED_SKILLS.length) {
  console.error(`ERROR: expected ${EXPECTED_SKILLS.length} skills, found ${skillDirs.length}`);
  errors++;
}

for (const dir of skillDirs) {
  const skillPath = join(SKILLS_DIR, dir, 'SKILL.md');
  if (!existsSync(skillPath)) {
    console.error(`ERROR: ${dir}/SKILL.md not found`);
    errors++;
    continue;
  }

  const content = readFileSync(skillPath, 'utf-8');
  found++;

  // Parse frontmatter
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) {
    console.error(`ERROR: ${dir}/SKILL.md has no YAML frontmatter`);
    errors++;
    continue;
  }

  const frontmatter = match[1];
  const missing = REQUIRED_FIELDS.filter(f => !frontmatter.includes(`${f}:`));
  if (missing.length > 0) {
    console.error(`ERROR: ${dir}/SKILL.md missing fields: ${missing.join(', ')}`);
    errors++;
  }

  // Verify name matches directory
  const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
  if (nameMatch && nameMatch[1].trim() !== dir) {
    console.error(`ERROR: ${dir}/SKILL.md name "${nameMatch[1].trim()}" != directory "${dir}"`);
    errors++;
  }
}

console.log(`${found} frontmatter blocks valid`);

if (errors > 0) {
  console.error(`\n${errors} error(s) found`);
  process.exit(1);
} else {
  console.log('All checks passed');
}
