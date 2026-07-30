/**
 * Protected Content
 *
 * Defines content that must NEVER be modified by the Human Voice pass.
 * Facts, names, dates, numbers, links, official terminology, and
 * legal/accessibility text are immutable through humanization.
 */

// ─── Protected Patterns ────────────────────────────────────────────

/** Regex patterns that identify protected (immutable) content spans */
export const PROTECTED_PATTERNS = [
  // Dates: 2025-10-15, October 15, 2025, Q3 2025, 15 Oct 2025, etc.
  /\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/g,
  /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,?\s+\d{4})?\b/gi,
  /\bQ[1-4]\s+\d{4}\b/gi,
  /\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b/gi,
  // Chinese dates
  /\d{4}年\d{1,2}月\d{1,2}日/g,
  /\d{4}年第[一二三四]季度/g,

  // Numbers: percentages, currency, measurements
  /\b\d+(?:\.\d+)?%\b/g,
  /\b\$[\d,]+(?:\.\d{2})?(?:\s?(?:K|M|B|million|billion))?\b/gi,
  /\b¥[\d,]+(?:\.\d{2})?\b/g,
  /\b\d+\s?(?:FTE|GB|TB|MB|KB|kg|lbs?|km|mi)\b/gi,

  // URLs and email addresses
  /https?:\/\/[^\s<>"']+/gi,
  /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/gi,

  // Placeholders: [DATE], [NAME], [AMOUNT], etc.
  /\[[A-Z_]+\]/g,

  // File names and paths
  /\b\w+\.(?:pptx|docx|xlsx|pdf|csv|json|xml)\b/gi,

  // Scores and ratings
  /\bNPS\s*(?:Score)?\s*:?\s*\d+\b/gi,
  /\b\d+\s*(?:points?|pts?)\b/gi,
];

// ─── Chinese Protected Patterns ────────────────────────────────────

export const PROTECTED_PATTERNS_ZH = [
  // Official terms that must not be changed
  /安永/g,
  /EY/g,
  /Preflight/g,
  // Financial and regulatory terms
  /(?:人民币|美元|欧元|英镑|日元)/g,
  /(?:证监会|银监会|保监会|财政部|商务部|发改委)/g,
  // Official document references
  /(?:GB|ISO|IEC)\s*\d+/gi,
];

// ─── Official Boilerplate ──────────────────────────────────────────

/** Text fragments that are official boilerplate and must never be rewritten */
export const PROTECTED_BOILERPLATE = [
  "This meeting will be recorded and captions will be available.",
  "This communication is confidential and intended solely for the addressee.",
  "If you received this communication in error, please notify the sender immediately.",
  "EY refers to the global organization, and may refer to one or more, of the member firms of Ernst & Young Global Limited.",
  "Shape the future with confidence.",
  // Chinese boilerplate
  "本通信仅供收件人使用，内容保密。",
  "如误收本通信，请立即通知发件人。",
  "安永是指安永全球组织，可能指 Ernst & Young Global Limited 的一个或多个成员所。",
];

// ─── Protected Content Checker ─────────────────────────────────────

/**
 * Check whether a text span contains protected content.
 * Returns true if the text should be left untouched.
 */
export function isProtectedContent(text: string): boolean {
  // Check against all protected patterns
  for (const pattern of PROTECTED_PATTERNS) {
    const regex = new RegExp(pattern.source, pattern.flags);
    if (regex.test(text)) return true;
  }

  for (const pattern of PROTECTED_PATTERNS_ZH) {
    const regex = new RegExp(pattern.source, pattern.flags);
    if (regex.test(text)) return true;
  }

  // Check boilerplate
  for (const boilerplate of PROTECTED_BOILERPLATE) {
    if (text.includes(boilerplate)) return true;
  }

  return false;
}

/**
 * Extract protected spans from text.
 * Returns an array of { start, end, content } for each protected region.
 * These spans must be preserved exactly during humanization.
 */
export interface ProtectedSpan {
  start: number;
  end: number;
  content: string;
  reason: "date" | "number" | "link" | "placeholder" | "boilerplate" | "name" | "term";
}

export function extractProtectedSpans(text: string): ProtectedSpan[] {
  const spans: ProtectedSpan[] = [];

  // Dates
  addMatches(text, /\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/g, spans, "date");
  addMatches(text, /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,?\s+\d{4})?\b/gi, spans, "date");
  addMatches(text, /\bQ[1-4]\s+\d{4}\b/gi, spans, "date");
  addMatches(text, /\d{4}年\d{1,2}月\d{1,2}日/g, spans, "date");

  // Numbers
  addMatches(text, /\b\d+(?:\.\d+)?%\b/g, spans, "number");
  addMatches(text, /\$[\d,]+(?:\.\d{2})?(?:\s?(?:K|M|B))?\b/gi, spans, "number");
  addMatches(text, /¥[\d,]+/g, spans, "number");
  addMatches(text, /\b\d+\s?(?:FTE|GB|TB|MB|KB)\b/gi, spans, "number");

  // Links
  addMatches(text, /https?:\/\/[^\s<>"']+/gi, spans, "link");
  addMatches(text, /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/gi, spans, "link");

  // Placeholders
  addMatches(text, /\[[A-Z_]+\]/g, spans, "placeholder");

  // Chinese protected patterns (official terms)
  addMatches(text, /安永/g, spans, "term");
  addMatches(text, /EY/g, spans, "term");
  addMatches(text, /Preflight/g, spans, "term");

  return spans;
}

function addMatches(
  text: string,
  regex: RegExp,
  spans: ProtectedSpan[],
  reason: ProtectedSpan["reason"],
): void {
  const re = new RegExp(regex.source, regex.flags);
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    spans.push({
      start: match.index,
      end: match.index + match[0].length,
      content: match[0],
      reason,
    });
  }
}

/**
 * Check if a character position overlaps with any protected span.
 */
export function isPositionProtected(
  position: number,
  protectedSpans: ProtectedSpan[],
): boolean {
  return protectedSpans.some(
    (span) => position >= span.start && position < span.end,
  );
}
