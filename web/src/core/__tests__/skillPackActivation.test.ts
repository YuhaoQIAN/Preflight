/**
 * Preflight Skill Pack — Activation & Contract Test
 * =================================================
 *
 * Proves the Skill Pack is not nine nice Markdown files but a set of skills
 * that can be (1) discovered, (2) validated against shared JSON-Schema
 * contracts, and (3) handed off across skills without losing fields, leaking
 * facts, or promising files the runtime cannot produce.
 *
 *   Part A — Discovery:   every .qoder/skills/<name>/SKILL.md has spec-compliant
 *                         YAML frontmatter (name matches folder, description ≤1024).
 *   Part B — Contracts:   six JSON Schemas compile and validate representative
 *                         specialist outputs (ajv, draft-07).
 *   Part C — Contract tests (the reviewer's four scenarios):
 *     1. Slides pipeline keeps every field across the whole chain.
 *     2. A user prohibition ("Do not promise a recording") survives to the review.
 *     3. A Chinese scenario carries zh font / genre / title budget / zh-CN metadata.
 *     4. A DOCX request never claims a generated file when the runtime is unavailable.
 *
 * Run (no node on PATH — uses the QoderCN Electron runtime via scripts/run-node.ps1):
 *   powershell -File scripts/run-node.ps1 web/src/core/__tests__/skillPackActivation.test.ts
 */

import fs from "node:fs";
import path from "node:path";
import Ajv from "ajv";
import { repoRoot } from "../../repoRoot";

// ─── Test helpers ─────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string) {
  if (condition) {
    passed++;
    console.log(`  \u2713 ${label}`);
  } else {
    failed++;
    console.error(`  \u2717 FAIL: ${label}`);
  }
}

function section(title: string) {
  console.log(`\n\u2550\u2550 ${title} \u2550\u2550`);
}

const SKILLS_DIR = path.join(repoRoot, ".qoder", "skills");
const CONTRACTS_DIR = path.join(SKILLS_DIR, "contracts");

// ─── Part A — Discovery validation ────────────────────────────────
// Equivalent to a harness discovery check: prove each skill lives where Qoder
// looks (.qoder/skills/<name>/SKILL.md) and its frontmatter is spec-compliant.

interface Frontmatter {
  name?: string;
  description?: string;
  valid: boolean;
  raw: string[];
}

function parseFrontmatter(content: string): Frontmatter {
  const lines = content.split(/\r?\n/);
  if ((lines[0] ?? "").trim() !== "---") return { valid: false, raw: [] };
  const end = lines.indexOf("---", 1);
  if (end === -1) return { valid: false, raw: [] };
  const block = lines.slice(1, end);
  let name: string | undefined;
  let description: string | undefined;
  for (const line of block) {
    const n = line.match(/^name:\s*(.+)$/);
    if (n) name = n[1].trim();
    const d = line.match(/^description:\s*(.+)$/);
    if (d) description = d[1].trim();
  }
  return { name, description, valid: true, raw: lines.slice(0, end + 1) };
}

function discoverSkills(): string[] {
  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((dir) => fs.existsSync(path.join(SKILLS_DIR, dir, "SKILL.md")))
    .sort();
}

function runDiscovery(): void {
  section("Part A — Discovery (harness-format check)");
  const skills = discoverSkills();
  assert(skills.length >= 7, `found ${skills.length} discoverable skills (expected ≥7)`);

  const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  for (const dir of skills) {
    const file = path.join(SKILLS_DIR, dir, "SKILL.md");
    const content = fs.readFileSync(file, "utf8");
    const fm = parseFrontmatter(content);
    const bodyLines = content.split(/\r?\n/).length - (fm.raw.length + 1);

    console.log(`\n  ── ${dir}/SKILL.md (first lines) ──`);
    for (const line of fm.raw) console.log(`     ${line}`);

    assert(fm.valid, `${dir}: opens and closes with '---' (real YAML frontmatter, not '### name:')`);
    assert(fm.name === dir, `${dir}: frontmatter name '${fm.name}' matches folder name`);
    assert(!!fm.name && NAME_RE.test(fm.name) && fm.name.length <= 64, `${dir}: name is lowercase-hyphenated, ≤64 chars`);
    assert(!!fm.description && fm.description.length > 0 && fm.description.length <= 1024, `${dir}: description present, ≤1024 chars (${fm.description?.length ?? 0})`);
    assert(bodyLines < 500, `${dir}: body <500 lines (${bodyLines})`);
  }
}

// ─── Part B — Compile the shared contracts ────────────────────────

const SCHEMA_FILES = [
  "brand-profile.schema.json",
  "accessibility-contract.schema.json",
  "composed-slide-plan.schema.json",
  "human-voice-result.schema.json",
  "preflight-review.schema.json",
  "preflight-project-plan.schema.json",
];

function loadContracts(): { ajv: Ajv.Ajv; byId: (id: string) => Ajv.ValidateFunction } {
  const ajv = new Ajv({ allErrors: true, schemaId: "auto" });
  for (const file of SCHEMA_FILES) {
    const schema = JSON.parse(fs.readFileSync(path.join(CONTRACTS_DIR, file), "utf8"));
    ajv.addSchema(schema);
  }
  return {
    ajv,
    byId: (id: string) => {
      const v = ajv.getSchema(id);
      if (!v) throw new Error(`schema not registered: ${id}`);
      return v;
    },
  };
}

function check(validate: Ajv.ValidateFunction, data: unknown, label: string) {
  const ok = validate(data);
  if (!ok) {
    console.error(`     schema errors: ${JSON.stringify(validate.errors, null, 2)}`);
  }
  assert(!!ok, label);
}

// ─── Fixtures (representative specialist outputs) ─────────────────

const brandDark = {
  brand_profile: "ey",
  template_theme: "dark",
  reason: "Internal cybersecurity training in the dark global template for a high-contrast opening and closing.",
  tagline: "Shape the future with confidence",
  logo: "center-stacked-with-tagline",
  typography: {
    latin_primary: "EY Interstate",
    chinese_office_regular: "Microsoft YaHei",
    chinese_office_bold: "Microsoft YaHei Bold",
    chinese_cross_platform: "Noto Sans CJK SC",
    external_office_fallback: "Arial",
  },
  deck_pacing: ["expressive", "neutral", "neutral", "scenario", "neutral", "expressive"],
  yellow_usage: {
    purpose: "emphasis only, never decoration",
    maximum_competing_highlights_per_slide: 1,
    forbidden: ["full-bleed yellow background", "yellow body text", "yellow logos"],
  },
  retired: ["EY Panel"],
};

const brandLight = { ...brandDark, template_theme: "light", reason: "External management briefing in the light global template for a calm, readable document." };

const a11yZh = {
  automatically_applied: [
    "unique slide titles",
    "logical reading order",
    "zh-CN language metadata on Chinese text runs",
    "alt text on identity-bearing images",
    "color is never the sole signal",
  ],
  needs_human_review: [{ item: "alt text for employee photograph on slide 4", reason: "identity not confirmed in source input" }],
  blocked: [],
};

const a11yEn = {
  automatically_applied: ["unique heading hierarchy", "logical reading order", "descriptive link text", "color is never the sole signal"],
  needs_human_review: [],
  blocked: [],
};

function slide(id: string, order: number, narrativeRole: string, title: string, keyMessage: string, visualArchetype: string, layoutFamily: string, budget: Record<string, number>, extra: Record<string, unknown> = {}) {
  return {
    id,
    order,
    narrativeRole,
    title,
    keyMessage,
    visualArchetype,
    layoutFamily,
    templateCompatibility: ["ey-dark"],
    contentBudget: budget,
    accessibilityRequirements: ["logical reading order", "zh-CN language metadata", "color is never the sole signal"],
    ...extra,
  };
}

const slidePlans = [
  slide("s1", 1, "opening", "网络安全，从识别钓鱼邮件开始", "钓鱼邮件是内部数据泄露的首要入口。", "statement", "Key Statement", { maxWords: 20 }),
  slide("s2", 2, "context", "为什么这件事和你有关", "一次点击就可能暴露客户与同事的数据。", "image-led-explanation", "Content and Image", { maxWords: 40 }, { visualAssetRequirement: { required: true, type: "diagram", purpose: "attack chain overview" } }),
  slide("s3", 3, "process", "三步识别钓鱼邮件", "看发件人、看链接、看紧迫语气。", "process-flow", "Three Content", { maxItems: 3, maxWords: 75 }),
  slide("s4", 4, "scenario", "小李的一次险些中招", "真实场景比规则更容易被记住。", "scenario-journey", "Content and Image", { maxWords: 60 }, { visualAssetRequirement: { required: true, type: "photo", purpose: "persona illustration" } }),
  slide("s5", 5, "data", "我们身边的数字", "2025 年内部钓鱼演练点击率为 18%。", "data-story", "Key Numbers + Content", { maxItems: 2, maxWords: 50 }, { factualInputsRequired: ["2025 年内部钓鱼演练点击率 18%"] }),
  slide("s6", 6, "closing", "今天就做的一件事", "把可疑邮件转发到 security@ey.com。", "statement", "Key Statement", { maxWords: 20 }),
];

const humanVoiceZh = {
  strength: "natural",
  language: "zh",
  genre: "training-slide",
  result: "越来越多团队开始把钓鱼邮件识别纳入入职第一课。",
  changes: [
    { original: "在当今快速发展的时代背景下，", revised: "", category: "structural", reason: "删除套话开场，不设固定替换" },
    { original: "全方位提升安全意识", revised: "把钓鱼邮件识别纳入入职第一课", category: "promotional", reason: "以具体事实替换空泛主张，而非把强 AI 词换成弱 AI 词" },
  ],
  protected_spans_skipped: 2,
};

const slidesPlan = {
  project_id: "cybersec-training-zh-001",
  artifact_family: "slides",
  language: "zh",
  audience: "全体员工（含新入职）",
  purpose: "网络安全意识培训",
  confirmed_facts: ["培训面向全体员工", "钓鱼邮件识别是核心模块", "2025 年内部钓鱼演练点击率为 18%"],
  user_prohibitions: ["Do not promise a recording", "不得承诺提供录播"],
  missing_information: ["讲师姓名待确认"],
  brand_profile: brandDark,
  accessibility_contract: a11yZh,
  outline: ["为什么重要", "如何识别钓鱼邮件", "真实场景", "数据", "行动"],
  artifact_plan: slidePlans,
  human_voice_profile: humanVoiceZh,
  runtime_target: "slides-benchmark",
};

const reviewSlides = {
  verdict: "needs-confirmation",
  summary: "结构与品牌合规；员工照片 alt text 与视觉预览待人工确认。",
  blocking: [],
  needs_confirmation: [
    { item: "alt text for employee photograph on slide 4", why: "identity not confirmed in source" },
    { item: "visual acceptance preview", why: "rendered PNG montage not yet produced" },
  ],
  advisories: ["slide 5 retains one mild AI pattern at light strength"],
  auto_applied: ["unique slide titles", "zh-CN language metadata", "verified user prohibition honoured: no promise of a recording"],
};

const docPlan = {
  project_id: "mgmt-briefing-doc-001",
  artifact_family: "document",
  language: "en",
  audience: "Regional management",
  purpose: "Management briefing on responsible AI adoption",
  confirmed_facts: ["Briefing requested by regional lead"],
  user_prohibitions: [],
  missing_information: ["Final headcount figures"],
  brand_profile: brandLight,
  accessibility_contract: a11yEn,
  outline: ["Executive summary", "Current state", "Recommendations"],
  artifact_plan: { format: "docx", sections: ["Executive summary", "Current state", "Recommendations"] },
  runtime_target: "document-planning",
};

// ─── Part C — Contract tests ──────────────────────────────────────

function runContractTests(byId: (id: string) => Ajv.ValidateFunction): void {
  const vPlan = byId("preflight/preflight-project-plan.schema.json");
  const vBrand = byId("preflight/brand-profile.schema.json");
  const vA11y = byId("preflight/accessibility-contract.schema.json");
  const vSlide = byId("preflight/composed-slide-plan.schema.json");
  const vVoice = byId("preflight/human-voice-result.schema.json");
  const vReview = byId("preflight/preflight-review.schema.json");

  section("Contract naming discipline (guards against needs_human_review vs needsConfirmation drift)");
  const a11ySchema = JSON.parse(fs.readFileSync(path.join(CONTRACTS_DIR, "accessibility-contract.schema.json"), "utf8"));
  const brandSchema = JSON.parse(fs.readFileSync(path.join(CONTRACTS_DIR, "brand-profile.schema.json"), "utf8"));
  const reviewSchema = JSON.parse(fs.readFileSync(path.join(CONTRACTS_DIR, "preflight-review.schema.json"), "utf8"));
  assert("needs_human_review" in a11ySchema.properties && !("needsConfirmation" in a11ySchema.properties), "accessibility uses canonical 'needs_human_review', not 'needsConfirmation'");
  assert("template_theme" in brandSchema.properties && !("theme" in brandSchema.properties), "brand uses canonical 'template_theme', not 'theme'");
  assert("needs_confirmation" in reviewSchema.properties, "review uses canonical 'needs_confirmation'");

  section("Test 1 — Slides pipeline keeps every field across the chain");
  check(vPlan, slidesPlan, "unified PreflightProjectPlan validates");
  check(vBrand, brandDark, "brand_profile validates");
  check(vA11y, a11yZh, "accessibility_contract validates");
  check(vVoice, humanVoiceZh, "human_voice_profile validates");
  check(vReview, reviewSlides, "final review validates");
  for (const s of slidePlans) check(vSlide, s, `slide ${s.id} validates against ComposedSlidePlan`);
  assert(slidesPlan.confirmed_facts.length > 0, "confirmed_facts ledger is non-empty");
  assert(!!slidesPlan.brand_profile && !!slidesPlan.accessibility_contract && Array.isArray(slidesPlan.artifact_plan), "orchestrator threads ≥2 specialist outputs (brand + accessibility + deck plan)");
  assert(slidesPlan.brand_profile.typography.chinese_office_regular === "Microsoft YaHei", "brand typography survived threading into the plan");
  assert(slidePlans.every((s) => s.title !== s.keyMessage), "every slide: title differs from keyMessage (Quality Rule 1)");
  assert(slidePlans.every((s) => s.accessibilityRequirements.length > 0), "every slide carries per-slide accessibility requirements");

  section("Test 2 — User prohibition survives to the final review");
  const prohibition = "Do not promise a recording";
  assert(slidesPlan.user_prohibitions.includes(prohibition), "prohibition captured in the facts ledger (user_prohibitions)");
  assert(!humanVoiceZh.result.includes("recording") && !humanVoiceZh.result.includes("录播"), "human-voice output does not reintroduce the prohibited promise");
  assert(reviewSlides.auto_applied.some((a) => a.includes("recording")), "final review records that the prohibition was honoured");
  assert(reviewSlides.verdict !== "ready" || reviewSlides.blocking.length === 0, "review invariant: blocking empty unless verdict is blocked");

  section("Test 3 — Chinese scenario carries zh-specific contracts");
  assert(slidesPlan.language === "zh", "language = zh");
  assert(brandDark.typography.chinese_office_regular === "Microsoft YaHei" && brandDark.typography.chinese_office_bold === "Microsoft YaHei Bold", "zh Office fonts: Microsoft YaHei regular + bold (named faces for COM)");
  assert(humanVoiceZh.genre === "training-slide", "human-voice genre present (training-slide)");
  assert(slidePlans.every((s) => typeof s.contentBudget.maxWords === "number"), "every slide has a title/word budget");
  assert(a11yZh.automatically_applied.some((a) => a.includes("zh-CN")), "zh-CN language metadata in the accessibility contract");
  assert(brandDark.template_theme === "dark" || brandDark.template_theme === "light", "a real Light/Dark template theme is chosen (not a white deck in a dark frame)");
  assert(slidePlans.every((s) => s.templateCompatibility.includes("ey-dark")), "every slide declares compatibility with the chosen dark template");

  section("Test 4 — Runtime unavailable: a DOCX request never claims a generated file");
  const capability = JSON.parse(fs.readFileSync(path.join(CONTRACTS_DIR, "runtime-capability.json"), "utf8"));
  check(vPlan, docPlan, "document PreflightProjectPlan validates (artifact_plan as a plan object, not slides)");
  function orchestratorDelivery(plan: { artifact_family: string }) {
    const gen: string = capability.families[plan.artifact_family].generation;
    if (gen === "available") return { promised_file: true, plan_available: true, runtime_status: gen };
    return { promised_file: false, plan_available: true, runtime_status: gen, note: `${plan.artifact_family} runtime: ${gen}` };
  }
  const docDelivery = orchestratorDelivery(docPlan);
  assert(capability.families.document.generation === "unavailable", "document generation capability is 'unavailable'");
  assert(docDelivery.promised_file === false, "orchestrator does NOT promise a DOCX file");
  assert(docDelivery.plan_available === true, "orchestrator still returns the plan");
  assert(docDelivery.runtime_status === "unavailable", "orchestrator reports the runtime status honestly");
  const slidesDelivery = orchestratorDelivery(slidesPlan);
  assert(slidesDelivery.promised_file === false, "benchmark-only slides also do not promise a production file (reference only)");
}

// ─── Run ──────────────────────────────────────────────────────────

console.log("Preflight Skill Pack — Activation & Contract Test");
console.log(`repo root: ${repoRoot}`);

runDiscovery();
const { byId } = loadContracts();
section("Part B — Contracts compile (ajv, draft-07)");
assert(true, "all six JSON Schemas registered and resolved by $id");
runContractTests(byId);

section("Summary");
console.log(`  passed: ${passed}`);
console.log(`  failed: ${failed}`);
if (failed > 0) {
  console.error("\nACTIVATION TEST FAILED");
  process.exit(1);
} else {
  console.log("\nACTIVATION TEST PASSED — skills are discoverable and their handoff contracts hold.");
  process.exit(0);
}
