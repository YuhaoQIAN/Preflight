/**
 * Mock AI Provider
 *
 * A deterministic mock implementation of the AIProvider interface.
 * Returns realistic structured JSON data for testing and development.
 * This replaces the AI calls with fixed fixture data.
 *
 * No external AI service is called — all data is generated locally.
 */

import type { AIProvider } from "@/src/adapters/ai/types";
import type {
  ArtifactRequest,
  GeneratedArtifact,
  MissingField,
} from "@/src/core/project/types";
import type {
  ArtifactOutline,
  SlidePlan,
  MessageSectionPlan,
  DocumentSectionPlan,
} from "@/src/core/outlines/types";
import type {
  InferredRequest,
  OutlineGenerationInput,
  ArtifactGenerationInput,
  RevisionInput,
  GeneratedArtifactPatch,
  AltTextGenerationInput,
  AltTextResult,
} from "@/src/adapters/ai/types";
import type { MessageArtifact } from "@/src/core/deliverables/message";
import type { DocumentArtifact } from "@/src/core/deliverables/document";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";

// ─── Helper ────────────────────────────────────────────────────────

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Extract a topic summary and key themes from raw user input.
 * This is a simple keyword-based parser — a real AI provider would use
 * NLP to understand the full context.
 */
interface TopicContext {
  /** Short title derived from the input */
  title: string;
  /** The core subject matter */
  subject: string;
  /** Key themes/topics extracted from input */
  themes: string[];
  /** Detected audience */
  audience: string;
  /** Whether the input is in Chinese */
  isChinese: boolean;
}

function extractTopic(rawInput: string, audience?: string): TopicContext {
  const text = rawInput.trim();
  const isChinese = /[一-鿿]/.test(text);

  // Extract a title from the first sentence or first 80 chars
  const firstSentence = text.split(/[.!?。！？\n]/)[0] || text;
  const title = firstSentence.length > 80 ? firstSentence.slice(0, 77) + "..." : firstSentence;

  // Hard stop words: purely functional — break contiguous runs
  const hardStopWords = new Set([
    "create", "make", "write", "draft", "prepare", "build", "generate",
    "a", "an", "the", "for", "on", "about", "of", "to", "and", "or", "in",
    "with", "from", "that", "this", "is", "are", "was", "were", "be", "been",
    "internal", "external", "new", "best", "key", "main", "our",
    "summarizing", "summarize", "describing", "describe", "covering", "cover",
    "inviting", "month", "year", "week", "day", "today", "tomorrow", "next",
    "创建", "准备", "编写", "生成", "制作", "一个", "关于", "的", "和", "与",
    "在", "为", "对", "等", "及", "内部", "外部",
  ]);

  // Soft stop words: format/delivery words — allowed in runs but stripped from subject
  const softStopWords = new Set([
    "training", "deck", "presentation", "email", "message", "announcement",
    "workshop", "briefing", "report", "summary", "document", "paper",
    "slide", "slides", "memo", "note", "notes", "letter",
    "practice", "practices", "session", "meeting", "update", "review",
    "invite", "inviting", "invitation", "team", "staff",
    "培训", "幻灯片", "邮件", "消息", "报告", "简报", "文档", "演示", "会议", "研讨会",
  ]);

  // All stop words (for theme extraction)
  const allStopWords = new Set([...hardStopWords, ...softStopWords]);

  const words = text.toLowerCase().split(/[\s,.!?;:。！？；：，、]+/).filter(Boolean);

  // Themes: words that are NOT any stop word, > 2 chars, in input order
  const themes = words.filter((w) => !allStopWords.has(w) && w.length > 2).slice(0, 8);

  // Subject: first 3 content themes joined (simple and effective for mock provider)
  const subject = themes.slice(0, 3).join(" ") || themes.slice(0, 2).join(" ") || title;

  // Detect audience from input
  const audienceMatch = text.match(/\bfor\s+(\w+(?:\s+\w+)?)/i);
  const detectedAudience = audienceMatch?.[1] ?? audience ?? "team members";

  return {
    title,
    subject,
    themes,
    audience: detectedAudience,
    isChinese,
  };
}

/** Capitalize first letter */
function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─── Mock AI Provider ──────────────────────────────────────────────

export const mockAIProvider: AIProvider = {
  /**
   * Infer the artifact family and scenario from raw input.
   * Mock: returns a fixed inference based on keyword matching.
   */
  async inferRequest(input: ArtifactRequest): Promise<InferredRequest> {
    const text = input.rawInput.toLowerCase();

    if (text.includes("email") || text.includes("announcement") || text.includes("teams") || text.includes("message")) {
      return { family: "message", scenario: "internal-announcement", audience: "team members", language: input.language ?? "en", confidence: 0.85 };
    }
    if (text.includes("briefing") || text.includes("report") || text.includes("summary") || text.includes("paper")) {
      return { family: "document", scenario: "management-briefing", audience: "leadership", language: input.language ?? "en", confidence: 0.8 };
    }
    if (text.includes("training") || text.includes("workshop") || text.includes("presentation") || text.includes("deck")) {
      return { family: "slides", scenario: "training", audience: "staff", language: input.language ?? "en", confidence: 0.82 };
    }

    // Default to slides
    return { family: "slides", scenario: "internal-sharing", audience: "team", language: input.language ?? "en", confidence: 0.6 };
  },

  /**
   * Generate a structured outline.
   * Mock: returns a fixed outline based on the artifact family.
   */
  async generateOutline(input: OutlineGenerationInput): Promise<ArtifactOutline> {
    const family = input.request.family ?? "slides";

    switch (family) {
      case "message":
        return createMockMessageOutline(input.request);
      case "document":
        return createMockDocumentOutline(input.request);
      case "slides":
        return createMockSlidesOutline(input.request);
    }
  },

  /**
   * Generate the full artifact from outline.
   * Mock: returns fixture data matching the outline structure.
   */
  async generateArtifact(input: ArtifactGenerationInput): Promise<{
    artifact: GeneratedArtifact;
    missingFields: MissingField[];
  }> {
    const family = input.outline.family;

    switch (family) {
      case "message":
        return createMockMessageArtifact(input);
      case "document":
        return createMockDocumentArtifact(input);
      case "slides":
        return createMockSlidesArtifact(input);
    }
  },

  /**
   * Revise an existing artifact based on conversational input.
   * Mock: returns the same artifact with a minor text modification.
   */
  async reviseArtifact(input: RevisionInput): Promise<GeneratedArtifactPatch> {
    // Mock: just return the same artifact with a note about the revision
    return {
      artifact: input.artifact,
      outline: input.outline ? { ...input.outline, revisionNotes: [...(input.outline.revisionNotes ?? []), input.request] } : undefined,
      missingFields: [],
    };
  },

  /**
   * Generate alt text for a visual element.
   * Mock: returns a descriptive placeholder.
   */
  async generateAltText(input: AltTextGenerationInput): Promise<AltTextResult> {
    return {
      altText: `${input.visualDescription} — used in ${input.context}`,
      isDecorative: false,
    };
  },
};

// ─── Mock Outline Generators ──────────────────────────────────────

function createMockMessageOutline(request: ArtifactRequest): ArtifactOutline {
  const topic = extractTopic(request.rawInput, request.audience);
  const sections: MessageSectionPlan[] = [
    { id: uid("msg"), sectionType: "subject", label: "Subject", contentIntent: `Clear subject about ${topic.subject}` },
    { id: uid("msg"), sectionType: "opening", label: "Opening", contentIntent: "Brief context and purpose" },
    { id: uid("msg"), sectionType: "keyDetails", label: "Key Details", contentIntent: `Essential ${topic.subject} information` },
    { id: uid("msg"), sectionType: "action", label: "Action", contentIntent: "Clear next steps with deadline" },
    { id: uid("msg"), sectionType: "closing", label: "Closing", contentIntent: "Professional sign-off" },
  ];

  return {
    family: "message",
    title: cap(topic.subject),
    nodes: sections,
    confirmed: false,
  };
}

function createMockDocumentOutline(request: ArtifactRequest): ArtifactOutline {
  const topic = extractTopic(request.rawInput, request.audience);
  const t = topic.themes;
  const theme1 = t[0] ? cap(t[0]) : "Overview";
  const theme2 = t[1] ? cap(t[1]) : "Analysis";
  const theme3 = t[2] ? cap(t[2]) : "Findings";

  const sections: DocumentSectionPlan[] = [
    { id: uid("doc"), heading: "Executive Summary", headingLevel: 2, summary: `Key findings on ${topic.subject}`, estimatedLength: "short", subsections: [] },
    { id: uid("doc"), heading: "Background", headingLevel: 2, summary: `Context for ${theme1.toLowerCase()}`, estimatedLength: "medium", subsections: [] },
    { id: uid("doc"), heading: theme2, headingLevel: 2, summary: `${theme2} of ${topic.subject}`, estimatedLength: "long", subsections: [
      { id: uid("doc"), heading: "Key Metrics", headingLevel: 3, summary: `${theme3} indicators`, estimatedLength: "medium", subsections: [] },
      { id: uid("doc"), heading: "Risk Assessment", headingLevel: 3, summary: `Risks related to ${topic.subject}`, estimatedLength: "medium", subsections: [] },
    ]},
    { id: uid("doc"), heading: "Recommendations", headingLevel: 2, summary: `Proposed actions for ${topic.subject}`, estimatedLength: "medium", subsections: [] },
  ];

  return {
    family: "document",
    title: cap(topic.subject),
    nodes: sections,
    confirmed: false,
  };
}

function createMockSlidesOutline(request: ArtifactRequest): ArtifactOutline {
  const topic = extractTopic(request.rawInput, request.audience);
  const t = topic.themes;
  const subject = cap(topic.subject);

  // Build slide themes from extracted keywords
  const theme1 = t[0] ? cap(t[0]) : "Overview";
  const theme2 = t[1] ? cap(t[1]) : "Details";
  const theme3 = t[2] ? cap(t[2]) : "Implementation";
  const theme4 = t[3] ? cap(t[3]) : "Considerations";
  const theme5 = t[4] ? cap(t[4]) : "Next Steps";

  const slides: SlidePlan[] = [
    {
      id: uid("slide"), order: 1, purpose: "Opening title",
      title: subject,
      keyMessage: `Introduction to ${topic.title.toLowerCase()}`,
      density: "low", contentBlocks: 1, recommendedLayoutFamily: "Title Slide",
      pacingRole: "expressive", accessibilityRequirements: ["Unique title"],
    },
    {
      id: uid("slide"), order: 2, purpose: "Context and background",
      title: `Why ${theme1} Matters`,
      keyMessage: `Background and context for ${subject.toLowerCase()}`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Title and Content",
      pacingRole: "neutral", accessibilityRequirements: ["Unique title", "Descriptive links"],
    },
    {
      id: uid("slide"), order: 3, purpose: "Core concepts",
      title: `Key Principles of ${theme2}`,
      keyMessage: `Essential concepts the ${topic.audience} need to understand`,
      density: "high", contentBlocks: 4,
      recommendedLayoutFamily: "Key Numbers", pacingRole: "data",
      accessibilityRequirements: ["Unique title", "Alt text for chart"],
    },
    {
      id: uid("slide"), order: 4, purpose: "Practical application",
      title: `Applying ${theme3} in Practice`,
      keyMessage: `How to put ${theme2.toLowerCase()} into action`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Three Content",
      pacingRole: "neutral", accessibilityRequirements: ["Unique title", "Color not sole signal"],
    },
    {
      id: uid("slide"), order: 5, purpose: "Common challenges",
      title: `${theme4}: Challenges and Solutions`,
      keyMessage: `Common pitfalls and how to address them`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Title and Content",
      pacingRole: "neutral", notesIntent: "Share real examples from recent engagements",
      accessibilityRequirements: ["Unique title", "Descriptive links"],
    },
    {
      id: uid("slide"), order: 6, purpose: "Next steps",
      title: `${theme5}: Actions and Resources`,
      keyMessage: `What the ${topic.audience} should do next`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Title and Content",
      pacingRole: "neutral",
      accessibilityRequirements: ["Unique title", "Descriptive links"],
    },
    {
      id: uid("slide"), order: 7, purpose: "Closing",
      title: "Questions and Discussion",
      keyMessage: "Open floor for team input",
      density: "low", contentBlocks: 1, recommendedLayoutFamily: "Section Header",
      pacingRole: "expressive", accessibilityRequirements: ["Unique title"],
    },
  ];

  return {
    family: "slides",
    title: subject,
    nodes: slides,
    confirmed: false,
  };
}

// ─── Mock Artifact Generators ─────────────────────────────────────

function createMockMessageArtifact(input: ArtifactGenerationInput): {
  artifact: MessageArtifact;
  missingFields: MissingField[];
} {
  const topic = extractTopic(input.request.rawInput, input.request.audience);
  const subject = cap(topic.subject);
  const t = topic.themes;
  const theme1 = t[0] ? cap(t[0]) : "Overview";
  const theme2 = t[1] ? cap(t[1]) : "Details";
  const theme3 = t[2] ? cap(t[2]) : "Next Steps";

  const artifact: MessageArtifact = {
    kind: "message",
    subject: `${subject} — ${cap(theme3)}`,
    preheader: `Key updates on ${topic.subject} for ${topic.audience}.`,
    sections: [
      { sectionType: "opening", heading: "Hi team,", content: `I'm reaching out to share important updates regarding ${topic.subject}.`, hasUnresolvedFields: false },
      { sectionType: "keyDetails", heading: "Key Information", content: `${theme1} is a priority area for our ${topic.audience}. We need to ensure ${theme2.toLowerCase()} is addressed and all relevant stakeholders are aligned on ${topic.subject}.`, hasUnresolvedFields: false },
      { sectionType: "action", heading: "Next Steps", content: `Please review the ${topic.subject} materials and confirm your team's readiness by [DATE].`, hasUnresolvedFields: true },
      { sectionType: "closing", content: `Thank you for your attention to ${topic.subject}. Best regards, [SENDER_NAME]`, hasUnresolvedFields: true },
    ],
    links: [
      { label: `${subject} reference materials`, url: undefined, isPlaceholder: true },
      { label: "Confirm team readiness", url: undefined, isPlaceholder: true },
    ],
    participationSupport: "This communication is accessible with screen readers and captioning.",
    channelVariants: {
      outlook: "Full email version",
      teams: "Condensed Teams version with key points",
    },
    scenario: input.request.scenario,
  };

  const missingFields: MissingField[] = [
    { id: uid("mf"), label: `${cap(theme3)} deadline`, severity: "blocking", artifactLocation: "message:section:action", suggestedQuestion: `When should the ${theme3.toLowerCase()} be completed?` },
    { id: uid("mf"), label: "Sender name", severity: "warning", artifactLocation: "message:section:closing", suggestedQuestion: "Who is sending this message?" },
  ];

  return { artifact, missingFields };
}

function createMockDocumentArtifact(input: ArtifactGenerationInput): {
  artifact: DocumentArtifact;
  missingFields: MissingField[];
} {
  const topic = extractTopic(input.request.rawInput, input.request.audience);
  const subject = cap(topic.subject);
  const t = topic.themes;
  const theme1 = t[0] ? cap(t[0]) : "Overview";
  const theme2 = t[1] ? cap(t[1]) : "Analysis";
  const theme3 = t[2] ? cap(t[2]) : "Findings";
  const theme4 = t[3] ? cap(t[3]) : "Recommendations";

  const artifact: DocumentArtifact = {
    kind: "document",
    title: subject,
    executiveSummary: `This document covers ${topic.subject} with focus on ${theme1.toLowerCase()}, ${theme2.toLowerCase()}, and actionable ${theme4.toLowerCase()} for ${topic.audience}.`,
    sections: [
      { id: uid("sec"), heading: "Executive Summary", headingLevel: 2, content: `${subject} is a key focus area for our organization. This briefing provides an overview of current status, key findings, and recommended actions for ${topic.audience}.`, hasUnresolvedFields: false, subsections: [] },
      { id: uid("sec"), heading: "Background", headingLevel: 2, content: `${theme1} has become increasingly important for ${topic.audience}. Recent developments in ${theme1.toLowerCase()} require attention and coordinated action across teams.`, hasUnresolvedFields: false, subsections: [] },
      { id: uid("sec"), heading: theme2, headingLevel: 2, content: `Analysis of ${topic.subject} reveals several important themes.`, hasUnresolvedFields: false, subsections: [
        { id: uid("sec"), heading: `${theme3} Assessment`, headingLevel: 3, content: `Key findings related to ${theme3.toLowerCase()} indicate areas requiring focus. [METRIC] represents the current baseline for ${topic.subject}.`, hasUnresolvedFields: true, subsections: [] },
        { id: uid("sec"), heading: "Risk Evaluation", headingLevel: 3, content: `Risks associated with ${topic.subject} include gaps in ${theme2.toLowerCase()} coverage and the need for timely ${theme4.toLowerCase()}.`, hasUnresolvedFields: false, subsections: [] },
        { id: uid("sec"), heading: "Opportunities", headingLevel: 3, content: `${theme1} presents opportunities for improvement in ${topic.subject}. Early indicators suggest positive outcomes when best practices are followed.`, hasUnresolvedFields: false, subsections: [] },
      ]},
      { id: uid("sec"), heading: cap(theme4), headingLevel: 2, content: `1. Prioritize ${theme1.toLowerCase()} initiatives for ${topic.audience}.\n2. Address gaps identified in ${theme2.toLowerCase()} by [DATE].\n3. Establish regular review cycles for ${topic.subject} progress.`, hasUnresolvedFields: true, subsections: [] },
    ],
    tables: [
      { caption: `${subject} Key Indicators`, headers: ["Area", "Status", "Priority", "Target"], rows: [
        [theme1, "In Progress", "High", "[TARGET]"],
        [theme2, "Under Review", "Medium", "[TARGET]"],
        [theme3, "Planned", "Medium", "[TARGET]"],
      ], summary: `Summary of key indicators for ${topic.subject}` },
    ],
    actions: [
      { description: `Finalize ${theme1.toLowerCase()} strategy`, owner: "[OWNER]", dueDate: "[DATE]", status: "pending", priority: "high" },
      { description: `Complete ${theme2.toLowerCase()} assessment`, owner: "[OWNER]", dueDate: "[DATE]", status: "pending", priority: "high" },
      { description: `Initiate ${theme4.toLowerCase()} implementation`, owner: "[OWNER]", dueDate: "[DATE]", status: "pending", priority: "medium" },
    ],
    scenario: input.request.scenario,
  };

  const missingFields: MissingField[] = [
    { id: uid("mf"), label: `${theme3} metric value`, severity: "warning", artifactLocation: "document:section:Findings Assessment", suggestedQuestion: `What is the current ${theme3.toLowerCase()} metric?` },
    { id: uid("mf"), label: `${theme4} implementation date`, severity: "blocking", artifactLocation: "document:section:Recommendations", suggestedQuestion: `When should ${theme4.toLowerCase()} be implemented?` },
  ];

  return { artifact, missingFields };
}

function createMockSlidesArtifact(input: ArtifactGenerationInput): {
  artifact: SlidesArtifact;
  missingFields: MissingField[];
} {
  const topic = extractTopic(input.request.rawInput, input.request.audience);
  const t = topic.themes;
  const subject = cap(topic.subject);

  const theme1 = t[0] ? cap(t[0]) : "Overview";
  const theme2 = t[1] ? cap(t[1]) : "Details";
  const theme3 = t[2] ? cap(t[2]) : "Implementation";
  const theme4 = t[3] ? cap(t[3]) : "Considerations";
  const theme5 = t[4] ? cap(t[4]) : "Next Steps";

  // Derive the outline node titles if available, otherwise use topic-derived titles
  const outlineNodes = input.outline.nodes;
  const slideTitle = (idx: number, fallback: string) => {
    const node = outlineNodes[idx];
    if (node && "title" in node && node.title) return node.title;
    return fallback;
  };

  const artifact: SlidesArtifact = {
    kind: "slides",
    title: subject,
    templateProfileId: "ey-global-light-v2.5",
    theme: "light",
    slides: [
      {
        id: uid("s"), order: 1, layoutFamily: "Title Slide",
        title: slideTitle(0, subject),
        keyMessage: `Introduction to ${topic.title.toLowerCase()}`,
        blocks: [{ blockType: "text", content: `${cap(topic.audience)} | [DATE]` }],
        altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: true,
      },
      {
        id: uid("s"), order: 2, layoutFamily: "Title and Content",
        title: slideTitle(1, `Why ${theme1} Matters`),
        keyMessage: `Background and context for ${subject.toLowerCase()}`,
        blocks: [
          { blockType: "bullets", content: "", bulletItems: [
            `${theme1} is a critical area for ${topic.audience}`,
            `Current landscape and emerging trends in ${theme1.toLowerCase()}`,
            `Why this matters to our organization`,
            `Key regulatory and compliance considerations`,
          ]},
        ],
        altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
      },
      {
        id: uid("s"), order: 3, layoutFamily: "Key Numbers",
        title: slideTitle(2, `Key Principles of ${theme2}`),
        keyMessage: `Essential concepts the ${topic.audience} need to understand`,
        blocks: [
          { blockType: "keyNumbers", content: "", keyNumbers: [
            { value: "4", label: `Core ${theme2} Principles` },
            { value: "3", label: "Risk Categories" },
            { value: "5", label: "Action Steps" },
            { value: "1", label: "Policy Reference" },
          ]},
        ],
        altTextItems: [], pacingRole: "data", density: "high", hasUnresolvedFields: false,
      },
      {
        id: uid("s"), order: 4, layoutFamily: "Three Content",
        title: slideTitle(3, `Applying ${theme3} in Practice`),
        keyMessage: `How to put ${theme2.toLowerCase()} into action`,
        blocks: [
          { blockType: "text", content: `Recognize ${theme3}`, bulletItems: [
            `Identify common ${theme3.toLowerCase()} scenarios`,
            `Spot warning signs early`,
          ]},
          { blockType: "text", content: `Respond Appropriately`, bulletItems: [
            `Follow established ${theme2.toLowerCase()} protocols`,
            `Escalate when uncertain`,
          ]},
          { blockType: "text", content: `Report and Document`, bulletItems: [
            `Use the correct reporting channels`,
            `Document incidents within [HOURS] hours`,
          ]},
        ],
        altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: true,
      },
      {
        id: uid("s"), order: 5, layoutFamily: "Title and Content",
        title: slideTitle(4, `${theme4}: Challenges and Solutions`),
        keyMessage: `Common pitfalls and how to address them`,
        blocks: [
          { blockType: "bullets", content: "", bulletItems: [
            `Challenge: Keeping ${theme4.toLowerCase()} practices current`,
            `Solution: Regular review cycles and update notifications`,
            `Challenge: Ensuring ${topic.audience} engagement`,
            `Solution: Interactive scenarios and practical exercises`,
          ]},
        ],
        altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
        speakerNotes: `Share real examples from recent ${theme1.toLowerCase()} engagements.`,
      },
      {
        id: uid("s"), order: 6, layoutFamily: "Title and Content",
        title: slideTitle(5, `${theme5}: Actions and Resources`),
        keyMessage: `What the ${topic.audience} should do next`,
        blocks: [
          { blockType: "bullets", content: "", bulletItems: [
            `Complete the ${theme2.toLowerCase()} assessment by [DATE]`,
            `Review the updated ${theme1.toLowerCase()} policy on [LINK]`,
            `Schedule a follow-up session with your team by [DATE]`,
          ]},
        ],
        altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: true,
      },
      {
        id: uid("s"), order: 7, layoutFamily: "Section Header",
        title: slideTitle(6, "Questions and Discussion"),
        keyMessage: "Open floor for team input",
        blocks: [{ blockType: "text", content: `Thank you for your attention. Let's discuss how ${subject.toLowerCase()} applies to your work.` }],
        altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: false,
      },
    ],
    scenario: input.request.scenario,
  };

  const missingFields: MissingField[] = [
    { id: uid("mf"), label: "Presentation date", severity: "warning", artifactLocation: "slide:1:block[0]:content", suggestedQuestion: "When is this presentation?" },
    { id: uid("mf"), label: "Assessment deadline", severity: "blocking", artifactLocation: "slide:6:block[0]:bullet[0]", suggestedQuestion: `When should the ${theme2.toLowerCase()} assessment be completed?` },
    { id: uid("mf"), label: "Policy review link", severity: "blocking", artifactLocation: "slide:6:block[0]:bullet[1]", suggestedQuestion: `Where can the ${theme1.toLowerCase()} policy be found?` },
    { id: uid("mf"), label: "Follow-up session deadline", severity: "blocking", artifactLocation: "slide:6:block[0]:bullet[2]", suggestedQuestion: "When should teams schedule their follow-up session?" },
  ];

  return { artifact, missingFields };
}
