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

/** Check that at least `minHits` of the expected phrases appear */
function assertSemanticCoverage(text: string, expected: string[], label: string, minHits = 1) {
  const lower = text.toLowerCase();
  const hits = expected.filter((p) => lower.includes(p.toLowerCase()));
  assert(
    hits.length >= minHits,
    `${label}: found ${hits.length}/${expected.length} expected themes (need ≥${minHits})${hits.length < minHits ? " — missing: " + expected.filter((p) => !lower.includes(p.toLowerCase())).join(", ") : ""}`,
  );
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
assertSemanticCoverage(outlineText, ["cybersecurity", "training", "consultants", "security", "practices"], "Cyber outline covers topic", 3);
assertNoContamination(outlineText, [
  "Q3 performance", "client retention strategy", "hiring plan",
  "project update", "revenue growth", "platform migration",
  "compliance audit preparation start date",
  "performance metrics show", "three key risks require mitigation",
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
assertSemanticCoverage(artifactText, ["cybersecurity", "training", "consultants"], "Cyber artifact covers topic", 3);

// Deep semantic coverage: a cybersecurity training deck MUST cover these subtopics
assertSemanticCoverage(artifactText, [
  "phishing", "social engineering",
], "Cyber artifact: phishing/social engineering", 1);
assertSemanticCoverage(artifactText, [
  "password", "multi-factor", "mfa",
], "Cyber artifact: passwords/MFA", 1);
assertSemanticCoverage(artifactText, [
  "client", "confidential",
], "Cyber artifact: client/confidential information", 1);
assertSemanticCoverage(artifactText, [
  "suspicious", "links", "attachments",
], "Cyber artifact: suspicious links/files", 1);
assertSemanticCoverage(artifactText, [
  "report", "incident",
], "Cyber artifact: reporting incidents", 2);
assertSemanticCoverage(artifactText, [
  "scenario", "takeaway", "practice", "exercise",
], "Cyber artifact: practical scenarios/takeaways", 1);

assertNoContamination(artifactText, [
  "Q3 performance", "client retention strategy", "AI practice hiring",
  "platform migration", "15% revenue growth", "Q4 outlook",
  "project update", "performance metrics",
], "Cyber artifact");

// Missing fields must be topic-relevant
const missingText = collectAllText(cyberMissing);
assertNoContamination(missingText, ["Q3 revenue", "compliance audit preparation date", "retention", "hiring"], "Cyber missing fields");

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
assertSemanticCoverage(msgArtifactText, ["AI", "training", "workshop"], "Message artifact covers topic", 2);

// Message-specific required elements
assertSemanticCoverage(msgArtifactText, [
  "invited", "session", "hosting", "purpose",
], "Message: training purpose stated", 1);
assertSemanticCoverage(msgArtifactText, [
  "team", "consultants", "audience",
], "Message: audience addressed", 1);
assertSemanticCoverage(msgArtifactText, [
  "[DATE]", "[TIME]", "date", "time",
], "Message: date/time placeholder when missing", 1);
assertSemanticCoverage(msgArtifactText, [
  "register", "registration", "attend", "rsvp",
], "Message: registration/attendance action", 1);
assertSemanticCoverage(msgArtifactText, [
  "caption", "accommodation", "accessible", "recording",
], "Message: participation support", 1);

assertNoContamination(msgArtifactText, [
  "Q3 Project Milestone", "client onboarding framework",
  "compliance audit preparation", "Q4 roadmap",
  "cybersecurity", "phishing",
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
assertSemanticCoverage(docArtifactText, ["digital", "transformation"], "Document artifact covers topic", 2);

// Document-specific required elements (project update / briefing)
assertSemanticCoverage(docArtifactText, [
  "status", "on track", "at risk",
], "Document: status", 1);
assertSemanticCoverage(docArtifactText, [
  "progress", "accomplishment", "delivered", "milestone",
], "Document: progress", 1);
assertSemanticCoverage(docArtifactText, [
  "risk", "mitigation",
], "Document: risks", 1);
assertSemanticCoverage(docArtifactText, [
  "decision", "decide", "approve",
], "Document: decision required", 1);
assertSemanticCoverage(docArtifactText, [
  "next steps", "timeline", "next period",
], "Document: next steps", 1);

assertNoContamination(docArtifactText, [
  "Q3 Performance Review", "15% revenue growth", "Q4 Outlook",
  "client retention strategy", "AI practice hiring plan",
  "platform migration", "NPS Score",
  "cybersecurity training", "phishing",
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
// Outline revision → artifact must materially change
// ═══════════════════════════════════════════════════════════════════

section("Outline Revision Propagation");

// Edit the cyber outline: rename slide 2, remove slide 5
const editedOutline = {
  ...cyberOutline,
  nodes: cyberOutline.nodes
    .filter((_, idx) => idx !== 4) // remove 5th node
    .map((node, idx) =>
      idx === 1 && "title" in node
        ? { ...node, title: "Custom Edited Section Title" }
        : node,
    ),
};

const { artifact: revisedArtifact } = await mockAIProvider.generateArtifact({
  request: cyberRequest,
  outline: editedOutline,
  templateProfileId: undefined as unknown as string,
  constraints: [],
});

const revisedText = collectAllText(revisedArtifact);
assert(revisedText.includes("Custom Edited Section Title"), "Edited outline title appears in regenerated artifact");
assert(revisedArtifact.kind === "slides" && revisedArtifact.slides.length === 6, "Removed outline section reduces slide count (7 → 6)");

// The removed slide's unique content must not appear
const removedNode = cyberOutline.nodes[4];
if (removedNode && "title" in removedNode && removedNode.title) {
  assert(!revisedText.includes(removedNode.title), `Removed section '${removedNode.title}' absent from regenerated artifact`);
}

// ── Document outline revision propagation ──────────────────────────
// Remove the "Decisions Required" section and rename "Progress to Date".
const editedDocOutline = {
  ...docOutline,
  nodes: docOutline.nodes
    .filter((node) => !("heading" in node && node.heading === "Decisions Required"))
    .map((node) =>
      "heading" in node && node.heading === "Progress to Date"
        ? { ...node, heading: "Delivery Milestones Achieved" }
        : node,
    ),
};

const { artifact: revisedDocArtifact, missingFields: revisedDocMissing } = await mockAIProvider.generateArtifact({
  request: docRequest,
  outline: editedDocOutline,
  templateProfileId: undefined as unknown as string,
  constraints: [],
});

assert(revisedDocArtifact.kind === "document", "Revised document artifact is document");
if (revisedDocArtifact.kind === "document") {
  const revisedDocText = collectAllText(revisedDocArtifact);
  const revisedHeadings = revisedDocArtifact.sections.map((s) => s.heading);
  assert(revisedDocArtifact.sections.length === docOutline.nodes.length - 1, "Removed document section reduces section count (5 → 4)");
  assert(!revisedHeadings.includes("Decisions Required"), "Removed 'Decisions Required' section absent from regenerated document");
  assert(revisedHeadings.includes("Delivery Milestones Achieved"), "Renamed document section heading appears in regenerated document");
  // The decision-role missing field must disappear once its section is removed
  const revisedDocMissingText = collectAllText(revisedDocMissing);
  assert(!revisedDocMissingText.includes("Decision deadline"), "Removed section's missing field no longer requested");
  assert(!revisedDocText.includes("Approve phase-two scope and budget"), "Removed decision content absent from regenerated document");
}

// ── Message outline revision propagation ───────────────────────────
// Remove the "action" section from the message outline.
const editedMsgOutline = {
  ...msgOutline,
  nodes: msgOutline.nodes.filter(
    (node) => !("sectionType" in node && node.sectionType === "action"),
  ),
};

const { artifact: revisedMsgArtifact, missingFields: revisedMsgMissing } = await mockAIProvider.generateArtifact({
  request: msgRequest,
  outline: editedMsgOutline,
  templateProfileId: undefined as unknown as string,
  constraints: [],
});

assert(revisedMsgArtifact.kind === "message", "Revised message artifact is message");
if (revisedMsgArtifact.kind === "message") {
  const revisedMsgTypes = revisedMsgArtifact.sections.map((s) => s.sectionType);
  assert(!revisedMsgTypes.includes("action"), "Removed 'action' section absent from regenerated message");
  const revisedMsgMissingText = collectAllText(revisedMsgMissing);
  assert(!revisedMsgMissingText.includes("Registration deadline"), "Removed action section's missing field no longer requested");
}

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
