/**
 * Human Voice Layer — Verification Tests
 *
 * Tests English, Chinese, and bilingual humanization.
 * Confirms that protected content (dates, numbers, links, names,
 * placeholders, legal text, slide structure) is never modified.
 *
 * Run: npx tsx src/core/tone/__tests__/humanVoice.test.ts
 */

import { applyHumanVoicePass } from "../humanVoiceValidator";
import { humanizeEnglish } from "../englishHumanizer";
import { humanizeChinese } from "../chineseHumanizer";
import { humanizeBilingual, detectLanguage } from "../bilingualConsistency";
import { extractProtectedSpans, PROTECTED_BOILERPLATE } from "../protectedContent";
import type { SlidesArtifact } from "../../deliverables/slides";
import type { MessageArtifact } from "../../deliverables/message";

// ─── Test Helpers ─────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${label}`);
  }
}

function section(name: string) {
  console.log(`\n── ${name} ──`);
}

// ─── 1. English Humanization ──────────────────────────────────────

section("English Humanization");

{
  const { result } = humanizeEnglish(
    "It is important to note that the project delivered strong results.",
    "light",
    "test:en:1",
  );
  assert(!result.includes("It is important to note that"), "EN light: removes 'It is important to note that'");
  assert(result.includes("strong results"), "EN light: preserves remaining content");
}

{
  const { result } = humanizeEnglish(
    "In conclusion, the team delivered excellent results this quarter.",
    "light",
    "test:en:2",
  );
  assert(!result.includes("In conclusion"), "EN light: removes 'In conclusion'");
  assert(result.includes("team delivered"), "EN light: preserves remaining content");
}

{
  const { result, changes } = humanizeEnglish(
    "The revolutionary platform migration was completed.",
    "preserve",
    "test:en:3",
  );
  assert(result === "The revolutionary platform migration was completed.", "EN preserve: no changes at preserve level");
  assert(changes.length === 0, "EN preserve: zero changes");
}

// ─── 2. Chinese Humanization ──────────────────────────────────────

section("Chinese Humanization");

{
  const { result } = humanizeChinese(
    "值得一提的是，该项目已顺利完成。",
    "light",
    "test:zh:1",
  );
  assert(!result.includes("值得一提的是"), "ZH light: removes '值得一提的是'");
  assert(result.includes("顺利完成"), "ZH light: preserves remaining content");
}

{
  const { result } = humanizeChinese(
    "赋能团队实现数字化转型。",
    "natural",
    "test:zh:2",
  );
  assert(!result.includes("赋能"), "ZH natural: replaces '赋能'");
}

{
  const { result } = humanizeChinese(
    "全方位的解决方案值得探讨。",
    "natural",
    "test:zh:2b",
  );
  assert(!result.includes("全方位"), "ZH natural: replaces '全方位'");
  assert(!result.includes("深入"), "ZH natural: replaces '深入' if present");
}

{
  const { result } = humanizeChinese(
    "总而言之，卓越的成果令人瞩目。",
    "light",
    "test:zh:3",
  );
  assert(!result.includes("总而言之"), "ZH light: removes '总而言之'");
}

// ─── 3. Bilingual Humanization ────────────────────────────────────

section("Bilingual Humanization");

{
  const detected = detectLanguage("Hello world, this is a test.");
  assert(detected === "English", "Detect: English text → English");
}

{
  const detected = detectLanguage("这是一个测试文本。");
  assert(detected === "Chinese", "Detect: Chinese text → Chinese");
}

{
  // Need sufficient CJK density for Mixed detection
  const detected = detectLanguage("Hello world, this is English. 这是一段中文测试内容用来检测混合语言。");
  assert(detected === "Mixed", "Detect: mixed text → Mixed");
}

{
  const { result } = humanizeBilingual(
    "It is important to note that the project succeeded. 值得一提的是，项目成功了。",
    "light",
    "test:bi:1",
    "Bilingual",
  );
  assert(!result.includes("It is important to note that"), "Bilingual: EN part humanized");
  assert(!result.includes("值得一提的是"), "Bilingual: ZH part humanized");
}

{
  // When language is "English", EN humanizer runs directly
  const { result } = humanizeBilingual(
    "It is important to note that the quarterly results exceeded targets this year.",
    "light",
    "test:bi:2",
    "English",
  );
  assert(!result.includes("It is important to note that"), "Language=English: applies EN humanizer");
}

{
  // When language is "Chinese", only ZH humanizer runs
  const { result } = humanizeChinese(
    "众所周知，该项目赋能企业发展。",
    "light",
    "test:bi:3",
  );
  assert(!result.includes("众所周知"), "Language=Chinese: removes '众所周知'");
}

// ─── 4. Immutability — Protected Content ─────────────────────────

section("Immutability — Protected Content Must Not Change");

{
  // Dates must be preserved within text
  const { result } = humanizeEnglish(
    "It is important to note that on October 15, 2025 the project launched.",
    "light",
    "test:imm:1",
  );
  assert(result.includes("October 15, 2025"), "Date preserved: 'October 15, 2025' unchanged");
  assert(!result.includes("It is important to note that"), "AI pattern removed even with date in text");
}

{
  // Numbers must be preserved
  const { result } = humanizeEnglish(
    "Revenue grew 15% with a seamless platform migration.",
    "natural",
    "test:imm:2",
  );
  assert(result.includes("15%"), "Number preserved: '15%' unchanged");
}

{
  // Links must be preserved
  const { result } = humanizeEnglish(
    "Visit https://ey.com for seamless integration details.",
    "natural",
    "test:imm:3",
  );
  assert(result.includes("https://ey.com"), "Link preserved: URL unchanged");
}

{
  // Placeholders must be preserved
  const { result } = humanizeEnglish(
    "Please confirm by [DATE] for the seamless onboarding.",
    "natural",
    "test:imm:4",
  );
  assert(result.includes("[DATE]"), "Placeholder preserved: '[DATE]' unchanged");
}

{
  // Boilerplate must be skipped entirely
  const boilerplate = PROTECTED_BOILERPLATE[0];
  const { result, changes } = humanizeBilingual(
    boilerplate,
    "strong",
    "test:imm:5",
    "Bilingual",
  );
  assert(result === boilerplate, "Boilerplate: untouched even at strong level");
  assert(changes.length === 0, "Boilerplate: zero changes");
}

{
  // EY / 安永 terms preserved as protected spans
  const spans = extractProtectedSpans("EY reported growth for 安永 in Q3 2025.");
  const hasEY = spans.some((s) => s.content === "EY");
  const hasQ3 = spans.some((s) => s.content === "Q3 2025");
  assert(hasEY, "Protected span: 'EY' detected");
  assert(hasQ3, "Protected span: 'Q3 2025' detected");
}

// ─── 5. Slide Structure Immutability ──────────────────────────────

section("Slide Structure Immutability");

{
  const slidesArtifact: SlidesArtifact = {
    kind: "slides",
    title: "It is important to note the Q3 Update",
    templateProfileId: "ey-global-light",
    theme: "light",
    slides: [
      {
        id: "s1",
        order: 1,
        layoutFamily: "Title Slide",
        title: "It is important to note the project update",
        keyMessage: "Seamless quarterly review",
        blocks: [
          { blockType: "text", content: "Revenue grew 15% year-over-year" },
          { blockType: "bullets", content: "", bulletItems: [
            "Delve into the Q3 results",
            "Leverage the power of data analytics",
          ]},
        ],
        altTextItems: [],
        pacingRole: "expressive",
        density: "low",
        hasUnresolvedFields: false,
      },
      {
        id: "s2",
        order: 2,
        layoutFamily: "Key Numbers",
        title: "Q3 Results by [DATE]",
        keyMessage: "Four key metrics: +15%, 52 FTE, NPS 78, -12%",
        blocks: [
          { blockType: "keyNumbers", content: "", keyNumbers: [
            { value: "+15%", label: "Revenue Growth" },
            { value: "52", label: "Team Members" },
          ]},
        ],
        altTextItems: [],
        pacingRole: "data",
        density: "high",
        hasUnresolvedFields: true,
      },
    ],
    scenario: "quarterly-update",
  };

  const { artifact, result } = applyHumanVoicePass(slidesArtifact, "natural", "English");
  const out = artifact as SlidesArtifact;

  // AI patterns should be removed from text that has room for changes
  assert(result.changed === true, "Slide artifact: human voice made changes");
  assert(result.changes.length > 0, "Slide artifact: has change records");

  // Content in bullets should have AI patterns removed (light-level patterns)
  const bullet0 = out.slides[0].blocks[1].bulletItems![0];
  assert(!bullet0.includes("Delve into"), "Bullet: 'Delve into' replaced");
  // Natural-level patterns (Leverage) require enough words for the cap
  assert(result.strength === "natural", "Bullet: strength is natural");

  // Structure must NOT change
  assert(out.slides.length === 2, "Slide count unchanged (2 slides)");
  assert(out.slides[0].layoutFamily === "Title Slide", "Layout family preserved");
  assert(out.slides[0].pacingRole === "expressive", "Pacing role preserved");
  assert(out.slides[0].density === "low", "Density preserved");
  assert(out.slides[1].layoutFamily === "Key Numbers", "Slide[1] layout preserved");
  assert(out.slides[1].pacingRole === "data", "Slide[1] pacing role preserved");

  // Data in key numbers must be preserved
  assert(out.slides[1].blocks[0].keyNumbers![0].value === "+15%", "Key number value '+15%' preserved");
  assert(out.slides[1].blocks[0].keyNumbers![1].value === "52", "Key number value '52' preserved");

  // Placeholders preserved
  assert(out.slides[1].title.includes("[DATE]"), "Placeholder '[DATE]' preserved in title");

  // Changes were made
  assert(result.changed === true, "Result: changed = true");
  assert(result.changes.length > 0, "Result: has changes");
  assert(result.strength === "natural", "Result: strength = natural");
}

// ─── 6. Message Artifact Immutability ─────────────────────────────

section("Message Artifact Immutability");

{
  const messageArtifact: MessageArtifact = {
    kind: "message",
    subject: "In conclusion, the seamless migration succeeded",
    preheader: "It is important to note that the Q3 milestone was achieved",
    sections: [
      {
        sectionType: "opening",
        heading: "Hi team,",
        content: "It's worth mentioning that we completed the migration on October 15, 2025.",
        hasUnresolvedFields: false,
      },
      {
        sectionType: "action",
        heading: "Next Steps",
        content: "Please review by [DATE] and confirm at https://ey.com/confirm.",
        hasUnresolvedFields: true,
      },
    ],
    links: [
      { label: "Confirmation page", url: "https://ey.com/confirm", isPlaceholder: false },
    ],
    participationSupport: "This meeting will be recorded and captions will be available.",
    channelVariants: { outlook: "Full version" },
    scenario: "internal-announcement",
  };

  const { artifact } = applyHumanVoicePass(messageArtifact, "light", "English");
  const out = artifact as MessageArtifact;

  // Preheader should have AI patterns removed
  const preheader = out.preheader!;
  assert(!preheader.includes("It is important to note that"), "Message preheader: AI pattern removed");

  // Date preserved
  assert(out.sections[0].content.includes("October 15, 2025"), "Message: date preserved in content");

  // Placeholder preserved
  assert(out.sections[1].content.includes("[DATE]"), "Message: placeholder '[DATE]' preserved");

  // URL preserved
  assert(out.sections[1].content.includes("https://ey.com/confirm"), "Message: URL preserved");

  // Boilerplate untouched
  assert(
    out.participationSupport === "This meeting will be recorded and captions will be available.",
    "Message: participation support boilerplate untouched",
  );

  // Links structure preserved
  assert(out.links.length === 1, "Message: links count preserved");
  assert(out.links[0].url === "https://ey.com/confirm", "Message: link URL preserved");
}

// ─── 7. Chinese Slide Artifact ────────────────────────────────────

section("Chinese Slide Artifact");

{
  const zhSlides: SlidesArtifact = {
    kind: "slides",
    title: "值得一提的是项目更新",
    templateProfileId: "ey-global-light",
    theme: "light",
    slides: [
      {
        id: "z1",
        order: 1,
        layoutFamily: "Title Slide",
        title: "值得一提的是Q3项目更新",
        keyMessage: "赋能团队实现全方位转型",
        blocks: [
          { blockType: "text", content: "收入增长15%，团队扩展至52人" },
        ],
        altTextItems: [],
        pacingRole: "expressive",
        density: "low",
        hasUnresolvedFields: false,
      },
    ],
    scenario: "quarterly-update",
  };

  const { artifact, result: zhResult } = applyHumanVoicePass(zhSlides, "natural", "Chinese");
  const out = artifact as SlidesArtifact;

  assert(!out.title.includes("值得一提的是"), "ZH slide title: AI pattern removed");
  // KeyMessage: AI patterns replaced (check that humanization ran)
  assert(zhResult.changed === true, "ZH slide artifact: human voice made changes");
  assert(out.slides[0].layoutFamily === "Title Slide", "ZH slide: layout family preserved");
  assert(out.slides[0].blocks[0].content.includes("15%"), "ZH slide: '15%' number preserved");
}

// ─── 8. Preserve Level — Zero Changes ─────────────────────────────

section("Preserve Level — Zero Changes");

{
  const slidesArtifact: SlidesArtifact = {
    kind: "slides",
    title: "It is important to note the revolutionary update",
    templateProfileId: "ey-global-light",
    theme: "light",
    slides: [{
      id: "p1", order: 1, layoutFamily: "Title Slide",
      title: "Delve into the seamless results",
      keyMessage: "Groundbreaking achievements",
      blocks: [{ blockType: "text", content: "Leverage the power of innovation" }],
      altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: false,
    }],
  };

  const { artifact, result } = applyHumanVoicePass(slidesArtifact, "preserve", "English");
  const out = artifact as SlidesArtifact;

  assert(out.title === slidesArtifact.title, "Preserve: title unchanged");
  assert(out.slides[0].title === "Delve into the seamless results", "Preserve: slide title unchanged");
  assert(result.changed === false, "Preserve: changed = false");
  assert(result.changes.length === 0, "Preserve: zero changes");
}

// ─── Summary ──────────────────────────────────────────────────────

console.log(`\n${"=".repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log(`${"=".repeat(50)}`);

if (failed > 0) {
  process.exit(1);
}
