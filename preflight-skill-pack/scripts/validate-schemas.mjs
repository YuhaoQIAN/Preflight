/**
 * validate-schemas.mjs
 * Validates that all JSON Schema files in schemas/ are parseable and have required fields.
 * Usage: node scripts/validate-schemas.mjs
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMAS_DIR = join(__dirname, '..', 'schemas');

const EXPECTED_SCHEMAS = [
  'preflight-project-plan.schema.json',
  'brand-profile.schema.json',
  'accessibility-contract.schema.json',
  'composed-slide-plan.schema.json',
  'human-voice-result.schema.json',
  'preflight-review.schema.json',
  'runtime-capability.json',
];

let errors = 0;
let valid = 0;

for (const file of EXPECTED_SCHEMAS) {
  const filePath = join(SCHEMAS_DIR, file);
  try {
    const content = readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(content);

    // Basic structural checks
    if (!parsed.$id && !parsed.description) {
      console.error(`WARN: ${file} missing $id or description`);
    }

    // Schema files (not runtime-capability) should have type or $schema
    if (file.endsWith('.schema.json')) {
      if (!parsed.$schema) {
        console.error(`ERROR: ${file} missing $schema`);
        errors++;
        continue;
      }
      if (!parsed.title) {
        console.error(`ERROR: ${file} missing title`);
        errors++;
        continue;
      }
    }

    valid++;
  } catch (e) {
    console.error(`ERROR: ${file} — ${e.message}`);
    errors++;
  }
}

console.log(`${valid} schemas valid`);

if (errors > 0) {
  console.error(`\n${errors} error(s) found`);
  process.exit(1);
} else {
  console.log('All schemas valid');
}
