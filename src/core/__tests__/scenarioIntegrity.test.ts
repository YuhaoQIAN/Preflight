/**
 * Scenario Integrity Tests
 *
 * Verifies that user input → outline → artifact → validation
 * all refer to the same topic. Ensures no fixture contamination.
 *
 * Run: npx tsx --test src/core/__tests__/scenarioIntegrity.test.ts
 */

import { mockAIProvider } from "../../adapters/ai/mockProvider";
import type { ArtifactRequest } from "../project/types";

// ─── Test Helpers ─────────────────────────────────────────────────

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

/** Collect all text content from an artifact for semantic checking */
function collectAllText(obj: unknown): string {
  if (obj === null || obj === undefined) return "";
  if (typeof obj === "string") return obj;
  if (typeof obj === "number" || typeof obj === "boolean") return String(obj);
  if (Array.isArray(obj)) return obj.map(collectAllText).join(" ");
  if (typeof obj === "object") {
    return Object.values(obj as Record<string, unknown>).map(collectAllText).join(" ");
  }
  return "";
}

/** Check that none of the forbidden phrases appear in the text */
function assertNoContamination(text: string, forbidden: string[], label: string) {
  const lower = text.toLowerCase();
  for (const phrase of forbidden) {
    assert(!lower.includes(phrase.toLowerCase()), `${label}: no '${phrase}'`);
  }
}

/** Check that at least one of the expected phrases appears */
function assertSemanticCoverage(text: string, expected: string[], label: string) {
  const lower = text.toLowerCase();
  const hits = expected.filter((p) => lower.includes(p.toLowerCase()));
  assert(hits.length > 0, `${label}: found ${hits.length}/${expected.length} expected themes`);
}

function makeRequest(rawInput: string, family?: string): ArtifactRequest {
  return {
    id: `req-test-${Date.now()}`,
    family: family as any,
    scenario: undefined,
    rawInput,
    uploadedAssets: [],
    audience: "consultants",
    language: "English",
    organizationProfileId: "ey",
  };
}

async function run() {

// ═══════════════════════════════════════════════════════════════════
// Scenario 1: Cybersecurity Training Deck (Slides)
// ═══════════════════════════════════════════════════════════════════

section("Scenario 1: Cybersecurity Training Deck (Slides)");

const cyberInput = "Create an internal training deck on cybersecurity best practices for consultants";
const cyberRequest = makeRequest(cyberInput);

// Infer
const cyberInfer = await mockAIProvider.inferRequest(cyberRequest);
assert(cyberInfer.family === "slides", "Inferred as slides");

// Outline
const cyberOutline = await mockAIProvider.generateOutline({
  request: cyberRequest,
  constraints: [],
});
assert(cyberOutline.family === "slides", "Outline is slides family");

const outlineText = collectAllText(cyberOutline);
assertSemanticCoverage(outlineText, ["cybersecurity", "training", "consultants", "security", "practices"], "Cyber outline covers topic");
assertNoContamination(outlineText, [
  "Q3 performance", "client retention strategy", "hiring plan",
  "project update", "revenue growth", "platform migration",
  "compliance audit preparation start date",
], "Cyber outline");

// Artifact
const { artifact: cyberArtifact, missingFields: cyberMissing } = await mockAIProvider.generateArtifact({
  request: cyberRequest,
  outline: cyberOutline,
  templateProfileId: undefined as unknown as string,
  constraints: [],
});

assert(cyberArtifact.kind === "slides", "Artifact is slides");

const artifactText = collectAllText(cyberArtifact);
assertSemanticCoverage(artifactText, ["cybersecurity", "training", "consultants"], "Cyber artifact covers topic");
assertNoContamination(artifactText, [
  "Q3 performance", "client retention strategy", "AI practice hiring",
  "platform migration", "15% revenue growth", "Q4 outlook",
], "Cyber artifact");

// Missing fields must be topic-relevant
const missingText = collectAllText(cyberMissing);
assertNoContamination(missingText, ["Q3 revenue", "compliance audit preparation date"], "Cyber missing fields");

// ═══════════════════════════════════════════════════════════════════
// Scenario 2: AI Training Invitation (Message)
// ═══════════════════════════════════════════════════════════════════

section("Scenario 2: AI Training Invitation (Message)");

const msgInput = "Write an email announcement inviting the team to an AI tools training workshop next month";
const msgRequest = makeRequest(msgInput, "message");

const msgInfer = await mockAIProvider.inferRequest(msgRequest);
assert(msgInfer.family === "message", "Inferred as message");

const msgOutline = await mockAIProvider.generateOutline({
  request: msgRequest,
  constraints: [],
});
assert(msgOutline.family === "message", "Outline is message family");

const msgOutlineText = collectAllText(msgOutline);
assertSemanticCoverage(msgOutlineText, ["AI", "training", "workshop", "tools"], "Message outline covers topic");
assertNoContamination(msgOutlineText, [
  "cybersecurity", "phishing", "password", "Q3 milestone",
], "Message outline");

const { artifact: msgArtifact, missingFields: msgMissing } = await mockAIProvider.generateArtifact({
  request: msgRequest,
  outline: msgOutline,
  templateProfileId: undefined as unknown as string,
  constraints: [],
});

assert(msgArtifact.kind === "message", "Artifact is message");

const msgArtifactText = collectAllText(msgArtifact);
assertSemanticCoverage(msgArtifactText, ["AI", "training", "workshop"], "Message artifact covers topic");
assertNoContamination(msgArtifactText, [
  "Q3 Project Milestone", "client onboarding framework",
  "compliance audit preparation", "Q4 roadmap",
], "Message artifact");

// ═══════════════════════════════════════════════════════════════════
// Scenario 3: Management Briefing (Document)
// ═══════════════════════════════════════════════════════════════════

section("Scenario 3: Management Briefing (Document)");

const docInput = "Prepare a briefing document summarizing the digital transformation initiative progress and risks";
const docRequest = makeRequest(docInput, "document");

const docInfer = await mockAIProvider.inferRequest(docRequest);
assert(docInfer.family === "document", "Inferred as document");

const docOutline = await mockAIProvider.generateOutline({
  request: docRequest,
  constraints: [],
});
assert(docOutline.family === "document", "Outline is document family");

const docOutlineText = collectAllText(docOutline);
assertSemanticCoverage(docOutlineText, ["digital", "transformation", "progress", "risks"], "Document outline covers topic");
assertNoContamination(docOutlineText, [
  "cybersecurity training", "AI training workshop",
], "Document outline");

const { artifact: docArtifact, missingFields: docMissing } = await mockAIProvider.generateArtifact({
  request: docRequest,
  outline: docOutline,
  templateProfileId: undefined as unknown as string,
  constraints: [],
});

assert(docArtifact.kind === "document", "Artifact is document");

const docArtifactText = collectAllText(docArtifact);
assertSemanticCoverage(docArtifactText, ["digital", "transformation"], "Document artifact covers topic");
assertNoContamination(docArtifactText, [
  "Q3 Performance Review", "15% revenue growth", "Q4 Outlook",
  "client retention strategy", "AI practice hiring plan",
  "platform migration", "NPS Score",
], "Document artifact");

// ═══════════════════════════════════════════════════════════════════
// Cross-scenario contamination check
// ═══════════════════════════════════════════════════════════════════

section("Cross-Scenario Isolation");

// Cyber artifact should NOT contain document or message content
assert(!artifactText.includes("Q3"), "Cyber has no Q3 references");
assert(!artifactText.includes("email"), "Cyber has no email references");

// Message artifact should NOT contain slides content
assert(!msgArtifactText.includes("slide"), "Message has no slide references");

// Document artifact should NOT contain message content
assert(!docArtifactText.includes("Subject"), "Document has no message subject references");

// ═══════════════════════════════════════════════════════════════════
// Summary
// ═══════════════════════════════════════════════════════════════════

console.log(`\n${"=".repeat(50)}`);
console.log(`Scenario Integrity Tests: ${passed} passed, ${failed} failed`);
console.log(`${"=".repeat(50)}`);

if (failed > 0) {
  process.exit(1);
}
}

run().catch((err) => { console.error(err); process.exit(1); });
