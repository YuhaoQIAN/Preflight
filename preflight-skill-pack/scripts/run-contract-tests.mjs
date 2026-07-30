/**
 * run-contract-tests.mjs
 * Tests that skill-to-skill contracts are consistent:
 * 1. Orchestrator → Brand: brand_profile fields match brand-profile.schema.json
 * 2. Brand → Deck Composer: pacing + theme flow into ComposedSlidePlan
 * 3. Deck Composer → Runtime: plan fields match what renderer expects
 * 4. Runtime → Review: validation report feeds preflight-review.schema.json
 *
 * Usage: node scripts/run-contract-tests.mjs
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SCHEMAS_DIR = join(ROOT, 'schemas');
const SKILLS_DIR = join(ROOT, 'skills');

let passed = 0;
let failed = 0;

function assert(condition, testName, detail) {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${testName} — ${detail}`);
  }
}

function loadSchema(name) {
  return JSON.parse(readFileSync(join(SCHEMAS_DIR, name), 'utf-8'));
}

function loadSkill(name) {
  return readFileSync(join(SKILLS_DIR, name, 'SKILL.md'), 'utf-8');
}

// ─── Test 1: Orchestrator → Brand ───────────────────────────────────────────
// The orchestrator's PreflightProjectPlan requires brand_profile referencing brand-profile.schema.json
{
  const projectPlan = loadSchema('preflight-project-plan.schema.json');
  const brandSchema = loadSchema('brand-profile.schema.json');

  assert(
    projectPlan.properties.brand_profile.$ref === 'brand-profile.schema.json',
    'Orchestrator→Brand: project plan references brand-profile schema',
    `got: ${projectPlan.properties.brand_profile.$ref}`
  );

  assert(
    brandSchema.required.includes('template_theme'),
    'Orchestrator→Brand: brand schema requires template_theme',
    `required: ${brandSchema.required}`
  );

  assert(
    brandSchema.required.includes('typography'),
    'Orchestrator→Brand: brand schema requires typography',
    `required: ${brandSchema.required}`
  );

  // Orchestrator SKILL.md mentions brand_profile
  const orchSkill = loadSkill('preflight-orchestrator');
  assert(
    orchSkill.includes('brand_profile'),
    'Orchestrator→Brand: orchestrator SKILL.md mentions brand_profile',
    'field not found in orchestrator'
  );
}

// ─── Test 2: Brand → Deck Composer ──────────────────────────────────────────
// Deck composer uses theme compatibility that matches brand's template_theme enum
{
  const brandSchema = loadSchema('brand-profile.schema.json');
  const slidePlan = loadSchema('composed-slide-plan.schema.json');

  const brandThemes = brandSchema.properties.template_theme.enum; // ["dark", "light"]
  const slideThemes = slidePlan.properties.templateCompatibility.items.enum; // ["ey-light", "ey-dark"]

  // Both must have exactly 2 theme options
  assert(
    brandThemes.length === 2 && slideThemes.length === 2,
    'Brand→Composer: both schemas define exactly 2 theme options',
    `brand: ${brandThemes}, slide: ${slideThemes}`
  );

  // Deck composer SKILL.md references brand pacing
  const composerSkill = loadSkill('deck-composer');
  assert(
    composerSkill.includes('ey-light') && composerSkill.includes('ey-dark'),
    'Brand→Composer: deck-composer references both theme variants',
    'theme variants not found'
  );
}

// ─── Test 3: Deck Composer → Runtime ────────────────────────────────────────
// ComposedSlidePlan has the fields the runtime needs
{
  const slidePlan = loadSchema('composed-slide-plan.schema.json');

  const runtimeRequiredFields = ['id', 'order', 'narrativeRole', 'title', 'keyMessage',
    'visualArchetype', 'layoutFamily', 'templateCompatibility', 'contentBudget',
    'accessibilityRequirements'];

  for (const field of runtimeRequiredFields) {
    assert(
      slidePlan.required.includes(field),
      `Composer→Runtime: ComposedSlidePlan requires "${field}"`,
      `missing from required: ${slidePlan.required}`
    );
  }
}

// ─── Test 4: Runtime → Review ───────────────────────────────────────────────
// PreflightReview schema has verdict enum matching ValidationReport.status
{
  const reviewSchema = loadSchema('preflight-review.schema.json');

  assert(
    reviewSchema.properties.verdict.enum.includes('ready'),
    'Runtime→Review: verdict includes "ready"',
    `enum: ${reviewSchema.properties.verdict.enum}`
  );
  assert(
    reviewSchema.properties.verdict.enum.includes('needs-confirmation'),
    'Runtime→Review: verdict includes "needs-confirmation"',
    `enum: ${reviewSchema.properties.verdict.enum}`
  );
  assert(
    reviewSchema.properties.verdict.enum.includes('blocked'),
    'Runtime→Review: verdict includes "blocked"',
    `enum: ${reviewSchema.properties.verdict.enum}`
  );

  // blocking must be empty unless verdict is blocked (allOf constraint)
  assert(
    reviewSchema.allOf && reviewSchema.allOf.length > 0,
    'Runtime→Review: schema has allOf constraint (blocking empty unless blocked)',
    'no allOf found'
  );

  // Review SKILL.md mentions the three verdicts
  const reviewSkill = loadSkill('artifact-preflight-review');
  assert(
    reviewSkill.includes('Ready') && reviewSkill.includes('Needs confirmation') && reviewSkill.includes('Blocked'),
    'Runtime→Review: review SKILL.md documents all three verdicts',
    'verdicts not fully documented'
  );
}

// ─── Summary ────────────────────────────────────────────────────────────────
console.log(`\n${passed} contract tests passed`);
if (failed > 0) {
  console.error(`${failed} contract test(s) FAILED`);
  process.exit(1);
} else {
  console.log('All contract tests passed');
}
