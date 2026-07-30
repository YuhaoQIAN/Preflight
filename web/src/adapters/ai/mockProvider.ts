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
import { isDocumentSectionPlan, isMessageSectionPlan } from "@/src/core/outlines/types";
import type {
  InferredRequest,
  OutlineGenerationInput,
  ArtifactGenerationInput,
  RevisionInput,
  GeneratedArtifactPatch,
  AltTextGenerationInput,
  AltTextResult,
} from "@/src/adapters/ai/types";
import type { MessageArtifact, MessageSection } from "@/src/core/deliverables/message";
import type { DocumentArtifact, DocumentSection, ActionItem } from "@/src/core/deliverables/document";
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
    // Quantifiers and determiners that should never be topic words
    "all", "every", "each", "any", "some", "most", "other", "another", "no",
    "both", "few", "many", "much", "several", "their", "your", "my", "its",
    "创建", "准备", "编写", "生成", "制作", "一个", "关于", "的", "和", "与",
    "在", "为", "对", "等", "及", "内部", "外部", "所有", "全部", "每个",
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

  // Themes: words that are NOT any stop word, > 1 char (keeps "ai"), in input order
  const themes = words.filter((w) => !allStopWords.has(w) && w.length > 1).slice(0, 8);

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

// ─── Domain Topic Knowledge ───────────────────────────────────────

/**
 * Topic knowledge base for scenario-aware content expansion.
 *
 * A keyword-only extraction produces shallow output (e.g., "cybersecurity"
 * input → generic "Implementation" slides). This knowledge base expands a
 * detected domain into concrete subtopics, challenges, and actions so the
 * generated outline and artifact materially cover the scenario.
 */
interface TopicKnowledge {
  /** Pattern that detects this domain from the raw input */
  match: RegExp;
  /** Canonical domain label used in titles */
  domainLabel: string;
  /** Concrete subtopics for body sections/slides */
  subtopics: string[];
  /** Challenge/solution pairs for a dedicated slide or section */
  challenges: string[];
  /** Recommended next-step actions */
  actions: string[];
}

const TOPIC_KNOWLEDGE: TopicKnowledge[] = [
  {
    match: /cyber|security|phishing|password|breach|hack|malware|ransom/i,
    domainLabel: "Cybersecurity",
    subtopics: [
      "Phishing and Social Engineering",
      "Passwords and Multi-Factor Authentication",
      "Protecting Client and Confidential Information",
      "Spotting Suspicious Links and Attachments",
      "Reporting Security Incidents",
    ],
    challenges: [
      "Challenge: Recognizing increasingly sophisticated phishing attempts",
      "Solution: Verify sender identity through a second channel before acting",
      "Challenge: Managing credentials across multiple client engagements",
      "Solution: Use the approved password manager and enable MFA everywhere",
    ],
    actions: [
      "Complete the security awareness assessment by [DATE]",
      "Enable multi-factor authentication on all firm and client accounts",
      "Report suspicious activity to the IT Security team immediately",
    ],
  },
  {
    match: /\bai\b|artificial intelligence|machine learning|generative|copilot|automation/i,
    domainLabel: "AI",
    subtopics: [
      "Approved AI Tools and Use Cases",
      "Data Privacy and Client Confidentiality with AI",
      "Quality Review of AI-Generated Output",
      "Compliance and Disclosure Requirements",
      "Hands-On Practice Scenarios",
    ],
    challenges: [
      "Challenge: Knowing which tasks are appropriate for AI assistance",
      "Solution: Follow the approved use-case matrix and escalate uncertainty",
      "Challenge: AI output that sounds confident but is inaccurate",
      "Solution: Always verify against source documents before delivery",
    ],
    actions: [
      "Register for the next AI tools workshop by [DATE]",
      "Review the responsible AI usage policy on [LINK]",
      "Share one productivity win with your team by [DATE]",
    ],
  },
  {
    match: /compliance|regulat|audit|policy|governance|risk management/i,
    domainLabel: "Compliance",
    subtopics: [
      "Regulatory Landscape and Key Obligations",
      "Internal Policies and Standards",
      "Audit Readiness and Evidence",
      "Escalation and Reporting Channels",
      "Practical Compliance Scenarios",
    ],
    challenges: [
      "Challenge: Keeping pace with changing regulatory requirements",
      "Solution: Subscribe to policy update notifications and quarterly briefings",
      "Challenge: Evidence collection under engagement time pressure",
      "Solution: Use the standard checklists embedded in the engagement workflow",
    ],
    actions: [
      "Complete the compliance confirmation by [DATE]",
      "Review updated policies on [LINK]",
      "Escalate any concerns through the hotline or your risk lead",
    ],
  },
  {
    match: /transformation|change|moderniz|migration|digital/i,
    domainLabel: "Transformation",
    subtopics: [
      "Current State and Progress to Date",
      "Workstream Status and Key Milestones",
      "Risks and Dependencies",
      "Decisions Required from Leadership",
      "Next Steps and Timeline",
    ],
    challenges: [
      "Challenge: Coordinating dependencies across workstreams",
      "Solution: Weekly dependency board with named owners",
      "Challenge: Maintaining momentum during transition",
      "Solution: Visible quick wins and clear communication cadence",
    ],
    actions: [
      "Confirm workstream leads by [DATE]",
      "Review the updated roadmap on [LINK]",
      "Decide on phase-two scope at the next steering committee",
    ],
  },
  {
    match: /leadership|management|team|onboarding|talent|people|skills/i,
    domainLabel: "Leadership",
    subtopics: [
      "Expectations and Role Clarity",
      "Feedback and Coaching Practices",
      "Delegation and Development",
      "Building Inclusive Team Culture",
      "Practical Leadership Scenarios",
    ],
    challenges: [
      "Challenge: Giving difficult feedback constructively",
      "Solution: Use the situation-behavior-impact model with concrete examples",
      "Challenge: Balancing delivery pressure with team development",
      "Solution: Protect development time in engagement planning",
    ],
    actions: [
      "Schedule one-on-ones with each team member by [DATE]",
      "Complete the feedback fundamentals module on [LINK]",
      "Set development goals for the next review cycle",
    ],
  },
];

/** Find matching domain knowledge for the given raw input */
function findKnowledge(rawInput: string): TopicKnowledge | null {
  for (const k of TOPIC_KNOWLEDGE) {
    if (k.match.test(rawInput)) return k;
  }
  return null;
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
  const knowledge = findKnowledge(request.rawInput);
  const t = topic.themes;
  const theme1 = t[0] ? cap(t[0]) : "Overview";

  const docTitle = knowledge
    ? `${knowledge.domainLabel} Initiative Briefing`
    : cap(topic.subject);

  const sections: DocumentSectionPlan[] = [
    { id: uid("doc"), heading: "Executive Summary", headingLevel: 2, summary: `Current status of ${topic.subject} and decisions required`, estimatedLength: "short", subsections: [] },
    { id: uid("doc"), heading: "Progress to Date", headingLevel: 2, summary: `What has been delivered on ${theme1.toLowerCase()} and key milestones`, estimatedLength: "medium", subsections: [] },
    { id: uid("doc"), heading: knowledge?.subtopics[2] ?? "Risks and Issues", headingLevel: 2, summary: `Active risks to ${topic.subject} and mitigation status`, estimatedLength: "medium", subsections: [
      { id: uid("doc"), heading: "Risk Assessment", headingLevel: 3, summary: `Severity and ownership of top risks`, estimatedLength: "medium", subsections: [] },
      { id: uid("doc"), heading: "Mitigation Actions", headingLevel: 3, summary: `What is being done and by whom`, estimatedLength: "medium", subsections: [] },
    ]},
    { id: uid("doc"), heading: "Decisions Required", headingLevel: 2, summary: `Specific decisions needed from leadership by [DATE]`, estimatedLength: "short", subsections: [] },
    { id: uid("doc"), heading: "Next Steps and Timeline", headingLevel: 2, summary: `Planned activities for the next reporting period`, estimatedLength: "medium", subsections: [] },
  ];

  return {
    family: "document",
    title: docTitle,
    nodes: sections,
    confirmed: false,
  };
}

function createMockSlidesOutline(request: ArtifactRequest): ArtifactOutline {
  const topic = extractTopic(request.rawInput, request.audience);
  const knowledge = findKnowledge(request.rawInput);
  const t = topic.themes;

  // Build slide themes: prefer domain knowledge subtopics, fall back to keywords
  const theme1 = knowledge?.subtopics[0] ?? (t[0] ? cap(t[0]) : "Overview");
  const theme2 = knowledge?.subtopics[1] ?? (t[1] ? cap(t[1]) : "Details");
  const theme3 = knowledge?.subtopics[2] ?? (t[2] ? cap(t[2]) : "Implementation");
  const theme4 = knowledge?.subtopics[3] ?? (t[3] ? cap(t[3]) : "Considerations");
  const theme5 = knowledge?.subtopics[4] ?? (t[4] ? cap(t[4]) : "Next Steps");

  // Detect the delivery format word used in the input
  const lower = request.rawInput.toLowerCase();
  const formatWord = ["training", "workshop", "briefing", "presentation", "session", "update", "overview"]
    .find((w) => lower.includes(w)) ?? "training";

  const deckTitle = knowledge
    ? `${knowledge.domainLabel} ${cap(formatWord)} for ${cap(topic.audience)}`
    : cap(topic.subject);

  const slides: SlidePlan[] = [
    {
      id: uid("slide"), order: 1, purpose: "Opening title",
      title: deckTitle,
      keyMessage: `Introduction to ${topic.title.toLowerCase()}`,
      density: "low", contentBlocks: 1, recommendedLayoutFamily: "Title Slide",
      pacingRole: "expressive", accessibilityRequirements: ["Unique title"],
    },
    {
      id: uid("slide"), order: 2, purpose: "Context and background",
      title: knowledge ? `Why ${knowledge.domainLabel} Matters` : `Why ${theme1} Matters`,
      keyMessage: `Background and context for ${topic.subject}`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Title and Content",
      pacingRole: "neutral", accessibilityRequirements: ["Unique title", "Descriptive links"],
    },
    {
      id: uid("slide"), order: 3, purpose: "Core concepts",
      title: theme1,
      keyMessage: `Essential concepts the ${topic.audience} need to understand`,
      density: "high", contentBlocks: 4,
      recommendedLayoutFamily: "Key Numbers", pacingRole: "data",
      accessibilityRequirements: ["Unique title", "Alt text for chart"],
    },
    {
      id: uid("slide"), order: 4, purpose: "Practical application",
      title: theme2,
      keyMessage: `Practical guidance on ${theme2.toLowerCase()}`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Three Content",
      pacingRole: "neutral", accessibilityRequirements: ["Unique title", "Color not sole signal"],
    },
    {
      id: uid("slide"), order: 5, purpose: "Common challenges",
      title: `${theme3}: In Practice`,
      keyMessage: `How to handle ${theme3.toLowerCase()} on engagements`,
      density: "medium", contentBlocks: 3, recommendedLayoutFamily: "Title and Content",
      pacingRole: "neutral", notesIntent: "Share real examples from recent engagements",
      accessibilityRequirements: ["Unique title", "Descriptive links"],
    },
    {
      id: uid("slide"), order: 6, purpose: "Next steps",
      title: knowledge ? "Your Actions and Resources" : `${theme5}: Actions and Resources`,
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
    title: deckTitle,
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
  const knowledge = findKnowledge(input.request.rawInput);
  const subject = cap(topic.subject);
  const t = topic.themes;
  const theme1 = t[0] ? cap(t[0]) : "Overview";

  // Detect the event format word used in the input
  const msgLower = input.request.rawInput.toLowerCase();
  const msgFormatWord = ["training workshop", "workshop", "training", "session", "webinar", "briefing"]
    .find((w) => msgLower.includes(w)) ?? "session";

  // ── Outline-driven section generation ────────────────────────────
  // Build one section per outline node so outline edits propagate 1:1.
  // Body section content is keyed by sectionType; subject/preheader are
  // top-level artifact fields derived from the outline's subject node.
  const outlineMsgSections = input.outline.nodes.filter(isMessageSectionPlan);
  const presentTypes = new Set(outlineMsgSections.map((s) => s.sectionType));

  const sectionContent: Record<
    "opening" | "keyDetails" | "action" | "participationSupport" | "closing",
    { heading?: string; content: string; unresolved: boolean }
  > = {
    opening: {
      heading: "Hi team,",
      content: `We're hosting a ${topic.subject} ${msgFormatWord} for all ${topic.audience}, and you're invited.`,
      unresolved: false,
    },
    keyDetails: {
      heading: "What to expect",
      content: knowledge
        ? `This session covers: ${knowledge.subtopics.slice(0, 4).join("; ")}. It is designed for ${topic.audience} and requires no prior preparation.\n\nDate: [DATE]\nTime: [TIME]\nLocation: [LOCATION_OR_LINK]`
        : `${theme1} is a priority area for our ${topic.audience}. This session will cover the essentials and give you practical takeaways.\n\nDate: [DATE]\nTime: [TIME]\nLocation: [LOCATION_OR_LINK]`,
      unresolved: true,
    },
    action: {
      heading: "How to register",
      content: `Please register by [REGISTRATION_DEADLINE] using the link below. Attendance will be confirmed via calendar invite.`,
      unresolved: true,
    },
    participationSupport: {
      content: `This session will be recorded with captions. Please reach out for accessibility accommodations.`,
      unresolved: false,
    },
    closing: {
      content: `Thank you, and we look forward to seeing you there.\n\nBest regards,\n[SENDER_NAME]`,
      unresolved: true,
    },
  };

  const buildMessageSection = (plan: MessageSectionPlan): MessageSection | null => {
    const st = plan.sectionType;
    if (st === "subject" || st === "preheader") return null; // top-level fields
    const tpl = sectionContent[st];
    if (!tpl) return null;
    return {
      sectionType: st,
      ...(tpl.heading ? { heading: tpl.heading } : {}),
      content: tpl.content,
      hasUnresolvedFields: tpl.unresolved,
    };
  };

  const sections: MessageSection[] =
    outlineMsgSections.length > 0
      ? outlineMsgSections
          .map(buildMessageSection)
          .filter((s): s is MessageSection => s !== null)
      : [
          { sectionType: "opening", heading: sectionContent.opening.heading, content: sectionContent.opening.content, hasUnresolvedFields: false },
          { sectionType: "keyDetails", heading: sectionContent.keyDetails.heading, content: sectionContent.keyDetails.content, hasUnresolvedFields: true },
          { sectionType: "action", heading: sectionContent.action.heading, content: sectionContent.action.content, hasUnresolvedFields: true },
          { sectionType: "closing", content: sectionContent.closing.content, hasUnresolvedFields: true },
        ];

  const artifact: MessageArtifact = {
    kind: "message",
    subject: `${subject} — Registration Open`,
    preheader: `${subject} for ${topic.audience}. Date, details, and how to register inside.`,
    sections,
    links: [
      { label: `Register for ${subject.toLowerCase()}`, url: undefined, isPlaceholder: true },
      { label: "Add to calendar", url: undefined, isPlaceholder: true },
    ],
    participationSupport: "This session will be recorded with captions. Please reach out for accessibility accommodations.",
    channelVariants: {
      outlook: "Full email version",
      teams: "Condensed Teams version with key points",
    },
    scenario: input.request.scenario,
  };

  const missingFields: MissingField[] = [];
  if (presentTypes.has("keyDetails")) {
    missingFields.push({ id: uid("mf"), label: "Event date and time", severity: "blocking", artifactLocation: "message:section:keyDetails", suggestedQuestion: "When is the session (date and time)?" });
  }
  if (presentTypes.has("action")) {
    missingFields.push({ id: uid("mf"), label: "Registration deadline", severity: "blocking", artifactLocation: "message:section:action", suggestedQuestion: "By when should people register?" });
  }
  if (presentTypes.has("closing")) {
    missingFields.push({ id: uid("mf"), label: "Sender name", severity: "warning", artifactLocation: "message:section:closing", suggestedQuestion: "Who is sending this message?" });
  }

  return { artifact, missingFields };
}

function createMockDocumentArtifact(input: ArtifactGenerationInput): {
  artifact: DocumentArtifact;
  missingFields: MissingField[];
} {
  const topic = extractTopic(input.request.rawInput, input.request.audience);
  const knowledge = findKnowledge(input.request.rawInput);
  const t = topic.themes;
  const theme1 = t[0] ? cap(t[0]) : "Overview";

  const docTitle = knowledge
    ? `${knowledge.domainLabel} Initiative Briefing`
    : cap(topic.subject);

  // ── Outline-driven section generation ────────────────────────────
  // Build one section per outline node so outline edits propagate 1:1
  // (mirrors createMockSlidesArtifact). Content is keyed by the section's
  // narrative role, detected from its heading text.
  type DocRole = "summary" | "progress" | "risk" | "decision" | "next" | "generic";
  const detectRole = (heading: string): DocRole => {
    const h = heading.toLowerCase();
    if (h.includes("executive") || h.includes("summary")) return "summary";
    if (h.includes("progress") || h.includes("accomplishment") || h.includes("status")) return "progress";
    if (h.includes("risk") || h.includes("issue") || h.includes("threat")) return "risk";
    if (h.includes("decision") || h.includes("approval") || h.includes("recommend")) return "decision";
    if (h.includes("next") || h.includes("timeline") || h.includes("roadmap") || h.includes("milestone")) return "next";
    return "generic";
  };

  const buildSubsection = (plan: DocumentSectionPlan): DocumentSection => {
    const h = plan.heading.toLowerCase();
    let content: string;
    let unresolved = false;
    if (h.includes("mitigation") || h.includes("action")) {
      content = `Mitigations in flight include weekly dependency reviews, escalation path to [SPONSOR], and a communications plan targeting affected ${topic.audience}.`;
      unresolved = true;
    } else {
      content = `1. Resource contention across concurrent engagements — likelihood: medium, impact: high.\n2. Dependency on external vendor delivery — likelihood: medium, impact: medium.\n3. Change fatigue in affected teams — likelihood: low, impact: medium.`;
    }
    return {
      id: uid("sec"),
      heading: plan.heading,
      headingLevel: plan.headingLevel || 3,
      content,
      hasUnresolvedFields: unresolved,
      subsections: (plan.subsections ?? []).map(buildSubsection),
    };
  };

  const buildSection = (plan: DocumentSectionPlan): DocumentSection => {
    const role = detectRole(plan.heading);
    let content: string;
    let unresolved = false;
    let subsections: DocumentSection[] = (plan.subsections ?? []).map(buildSubsection);

    switch (role) {
      case "summary":
        content = `This briefing summarizes the current status of ${topic.subject}. Overall trajectory is positive, with key progress on ${theme1.toLowerCase()} and a small number of items requiring leadership attention.`;
        break;
      case "progress":
        content = `Key accomplishments this period:\n1. Completed ${theme1.toLowerCase()} baseline assessment across all workstreams.\n2. Delivered interim outputs to stakeholders on schedule.\n3. Established governance cadence with named owners for each track.`;
        break;
      case "risk":
        content = `The following risks are actively tracked:`;
        if (subsections.length === 0) {
          subsections = [
            { id: uid("sec"), heading: "Risk Assessment", headingLevel: 3, content: `1. Resource contention across concurrent engagements — likelihood: medium, impact: high.\n2. Dependency on external vendor delivery — likelihood: medium, impact: medium.\n3. Change fatigue in affected teams — likelihood: low, impact: medium.`, hasUnresolvedFields: false, subsections: [] },
            { id: uid("sec"), heading: "Mitigation Actions", headingLevel: 3, content: `Mitigations in flight include weekly dependency reviews, escalation path to [SPONSOR], and a communications plan targeting affected ${topic.audience}.`, hasUnresolvedFields: true, subsections: [] },
          ];
        }
        break;
      case "decision":
        content = `1. Approve phase-two scope and budget by [DECISION_DATE].\n2. Confirm resource allocation for the ${theme1.toLowerCase()} workstream.`;
        unresolved = true;
        break;
      case "next":
        content = `1. Complete ${theme1.toLowerCase()} deliverables by [MILESTONE_DATE].\n2. Run stakeholder review session in [MONTH].\n3. Publish next status update on [DATE].`;
        unresolved = true;
        break;
      default:
        content = plan.summary ?? `Key points and supporting detail for ${plan.heading}.`;
        break;
    }

    return {
      id: uid("sec"),
      heading: plan.heading,
      headingLevel: plan.headingLevel || 2,
      content,
      hasUnresolvedFields: unresolved,
      subsections,
    };
  };

  // Use the confirmed outline's document sections; fall back to a default
  // briefing structure only if no usable nodes are present.
  const outlineSections = input.outline.nodes.filter(isDocumentSectionPlan);
  const sections: DocumentSection[] =
    outlineSections.length > 0
      ? outlineSections.map(buildSection)
      : [
          { id: uid("sec"), heading: "Executive Summary", headingLevel: 2, content: `This briefing summarizes the current status of ${topic.subject}.`, hasUnresolvedFields: false, subsections: [] },
          { id: uid("sec"), heading: "Next Steps and Timeline", headingLevel: 2, content: `1. Complete ${theme1.toLowerCase()} deliverables by [MILESTONE_DATE].`, hasUnresolvedFields: true, subsections: [] },
        ];

  // Track which narrative roles survive in the outline so missing fields and
  // their artifact locations stay consistent with the regenerated sections.
  const presentRoles = new Set(outlineSections.map((s) => detectRole(s.heading)));
  const headingForRole = (role: DocRole, fallback: string) =>
    outlineSections.find((s) => detectRole(s.heading) === role)?.heading ?? fallback;

  // Executive summary adapts to the sections that survive in the outline.
  const summaryClauses: string[] = [];
  if (presentRoles.has("risk")) summaryClauses.push("risks require active mitigation");
  if (presentRoles.has("decision")) summaryClauses.push("a decision is required by [DECISION_DATE]");
  const summaryTail =
    summaryClauses.length > 0
      ? ` ${cap(summaryClauses.join(" and "))}.`
      : " No outstanding decisions are required.";
  const executiveSummary = `${docTitle} for ${topic.audience}. ${theme1} is on track overall with [METRIC] of planned milestones complete.${summaryTail}`;

  // Status summary table rows reflect the surviving outline roles.
  const statusRows: string[][] = [[theme1, "On Track", "High", "[MILESTONE_DATE]"]];
  if (presentRoles.has("progress")) statusRows.push([knowledge?.subtopics[1] ?? "Stakeholder Engagement", "At Risk", "High", "[MILESTONE_DATE]"]);
  if (presentRoles.has("decision")) statusRows.push([headingForRole("decision", "Decisions Required from Leadership"), "On Track", "Medium", "[MILESTONE_DATE]"]);

  // Action items reflect the surviving outline roles.
  const actions: ActionItem[] = [];
  if (presentRoles.has("decision")) actions.push({ description: `Approve phase-two scope`, owner: "[SPONSOR]", dueDate: "[DECISION_DATE]", status: "pending", priority: "high" });
  actions.push({ description: `Confirm ${theme1.toLowerCase()} resourcing`, owner: "[OWNER]", dueDate: "[DATE]", status: "pending", priority: "high" });
  actions.push({ description: `Publish stakeholder update`, owner: "[OWNER]", dueDate: "[DATE]", status: "pending", priority: "medium" });

  const artifact: DocumentArtifact = {
    kind: "document",
    title: docTitle,
    executiveSummary,
    sections,
    tables: [
      { caption: `${docTitle} — Status Summary`, headers: ["Workstream", "Status", "Priority", "Next Milestone"], rows: statusRows, summary: `Status of key workstreams for ${topic.subject}` },
    ],
    actions,
    scenario: input.request.scenario,
  };

  const missingFields: MissingField[] = [];
  if (presentRoles.has("summary")) {
    missingFields.push({ id: uid("mf"), label: "Milestone completion metric", severity: "warning", artifactLocation: `document:section:${headingForRole("summary", "Executive Summary")}`, suggestedQuestion: "What percentage of planned milestones are complete?" });
  }
  if (presentRoles.has("decision")) {
    missingFields.push({ id: uid("mf"), label: "Decision deadline", severity: "blocking", artifactLocation: `document:section:${headingForRole("decision", "Decisions Required")}`, suggestedQuestion: "By when does leadership need to decide?" });
  }
  if (presentRoles.has("next")) {
    missingFields.push({ id: uid("mf"), label: "Next milestone date", severity: "blocking", artifactLocation: `document:section:${headingForRole("next", "Next Steps and Timeline")}`, suggestedQuestion: "When is the next major milestone?" });
  }

  return { artifact, missingFields };
}

function createMockSlidesArtifact(input: ArtifactGenerationInput): {
  artifact: SlidesArtifact;
  missingFields: MissingField[];
} {
  const topic = extractTopic(input.request.rawInput, input.request.audience);
  const knowledge = findKnowledge(input.request.rawInput);
  const t = topic.themes;

  const theme1 = knowledge?.subtopics[0] ?? (t[0] ? cap(t[0]) : "Overview");
  const theme2 = knowledge?.subtopics[1] ?? (t[1] ? cap(t[1]) : "Details");
  const theme3 = knowledge?.subtopics[2] ?? (t[2] ? cap(t[2]) : "Implementation");

  const outlineNodes = input.outline.nodes;
  const nodeTitle = (idx: number, fallback: string) => {
    const node = outlineNodes[idx];
    if (node && "title" in node && node.title) return node.title;
    return fallback;
  };

  const deckTitle = nodeTitle(0, knowledge
    ? `${knowledge.domainLabel} Training for ${cap(topic.audience)}`
    : cap(topic.subject));

  // Content templates keyed by role
  const whyBullets = knowledge
    ? [
        `${knowledge.domainLabel} directly protects our clients, our people, and the firm's reputation`,
        `Regulatory and contractual obligations apply to every ${topic.audience} on every engagement`,
        `Threats are evolving — practical awareness is the strongest control we have`,
      ]
    : [
        `${theme1} is a critical area for ${topic.audience}`,
        `Current landscape and emerging trends in ${theme1.toLowerCase()}`,
        `Why this matters to our organization`,
      ];

  const challengesBullets = knowledge
    ? knowledge.challenges
    : [
        `Challenge: Keeping ${theme3.toLowerCase()} practices current`,
        `Solution: Regular review cycles and update notifications`,
        `Challenge: Ensuring ${topic.audience} engagement`,
        `Solution: Interactive scenarios and practical exercises`,
      ];

  const actionBullets = knowledge
    ? knowledge.actions
    : [
        `Complete the ${theme2.toLowerCase()} assessment by [DATE]`,
        `Review the updated ${theme1.toLowerCase()} policy on [LINK]`,
        `Schedule a follow-up session with your team by [DATE]`,
      ];

  // Build one slide per outline node so outline edits propagate 1:1.
  // Middle slides rotate through content roles; first/last are fixed.
  type Role = "why" | "keyNumbers" | "threeContent" | "challenges" | "actions";
  const middleRoles: Role[] = ["why", "keyNumbers", "threeContent", "challenges", "actions"];
  const slides: SlidesArtifact["slides"] = [];
  const roleAtPosition = new Map<number, Role | "title" | "closing">();

  for (let idx = 0; idx < outlineNodes.length; idx++) {
    const isFirst = idx === 0;
    const isLast = idx === outlineNodes.length - 1 && outlineNodes.length > 1;
    const order = idx + 1;

    if (isFirst) {
      roleAtPosition.set(idx, "title");
      slides.push({
        id: uid("s"), order, layoutFamily: "Title Slide",
        title: deckTitle,
        keyMessage: `Introduction to ${topic.title.toLowerCase()}`,
        blocks: [{ blockType: "text", content: `${cap(topic.audience)} | [DATE]` }],
        altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: true,
      });
      continue;
    }

    if (isLast) {
      roleAtPosition.set(idx, "closing");
      slides.push({
        id: uid("s"), order, layoutFamily: "Section Header",
        title: nodeTitle(idx, "Questions and Discussion"),
        keyMessage: "Open floor for team input",
        blocks: [{ blockType: "text", content: `Thank you for your attention. Let's discuss how ${topic.subject} applies to your work.` }],
        altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: false,
      });
      continue;
    }

    const role = middleRoles[(idx - 1) % middleRoles.length];
    roleAtPosition.set(idx, role);
    const fallbackTitles: Record<Role, string> = {
      why: knowledge ? `Why ${knowledge.domainLabel} Matters` : `Why ${theme1} Matters`,
      keyNumbers: theme1,
      threeContent: theme2,
      challenges: `${theme3}: In Practice`,
      actions: "Your Actions and Resources",
    };
    const title = nodeTitle(idx, fallbackTitles[role]);

    switch (role) {
      case "why":
        slides.push({
          id: uid("s"), order, layoutFamily: "Title and Content",
          title,
          keyMessage: `Background and context for ${topic.subject}`,
          blocks: [{ blockType: "bullets", content: "", bulletItems: whyBullets }],
          altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
        });
        break;
      case "keyNumbers":
        slides.push({
          id: uid("s"), order, layoutFamily: "Key Numbers",
          title,
          keyMessage: `Essential concepts the ${topic.audience} need to understand`,
          blocks: [
            { blockType: "keyNumbers", content: "", keyNumbers: [
              { value: "4", label: `Core ${knowledge?.domainLabel ?? theme1} Principles` },
              { value: "3", label: "Risk Categories" },
              { value: "5", label: "Action Steps" },
              { value: "1", label: "Policy Reference" },
            ]},
            { blockType: "bullets", content: "", bulletItems: [
              `${theme1} — what it is and why it targets ${topic.audience}`,
              `Recognize the most common attack patterns and red flags`,
            ]},
          ],
          altTextItems: [], pacingRole: "data", density: "high", hasUnresolvedFields: false,
        });
        break;
      case "threeContent":
        slides.push({
          id: uid("s"), order, layoutFamily: "Three Content",
          title,
          keyMessage: `Practical guidance on ${theme2.toLowerCase()}`,
          blocks: [
            { blockType: "text", content: "Recognize", bulletItems: [
              `Identify common ${theme2.toLowerCase()} scenarios`,
              `Spot warning signs early`,
            ]},
            { blockType: "text", content: "Respond Appropriately", bulletItems: [
              `Follow established protocols before acting`,
              `Escalate when uncertain — never guess`,
            ]},
            { blockType: "text", content: "Report and Document", bulletItems: [
              `Use the correct reporting channels`,
              `Document incidents within [HOURS] hours`,
            ]},
          ],
          altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: true,
        });
        break;
      case "challenges":
        slides.push({
          id: uid("s"), order, layoutFamily: "Title and Content",
          title,
          keyMessage: `How to handle ${theme3.toLowerCase()} on engagements`,
          blocks: [{ blockType: "bullets", content: "", bulletItems: challengesBullets }],
          altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
          speakerNotes: `Share real examples from recent ${knowledge?.domainLabel.toLowerCase() ?? topic.subject} engagements.`,
        });
        break;
      case "actions":
        slides.push({
          id: uid("s"), order, layoutFamily: "Title and Content",
          title,
          keyMessage: `What the ${topic.audience} should do next`,
          blocks: [{ blockType: "bullets", content: "", bulletItems: actionBullets }],
          altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: true,
        });
        break;
    }
  }

  const artifact: SlidesArtifact = {
    kind: "slides",
    title: deckTitle,
    templateProfileId: "ey-global-light-v2.5",
    theme: "light",
    slides,
    scenario: input.request.scenario,
  };

  // Missing fields reference the ACTUAL generated slide positions.
  const missingFields: MissingField[] = [
    { id: uid("mf"), label: "Presentation date", severity: "warning", artifactLocation: "slide:1:block[0]:content", suggestedQuestion: "When is this presentation?" },
  ];
  for (const [idx, role] of roleAtPosition) {
    const slideNum = idx + 1;
    if (role === "threeContent") {
      missingFields.push({ id: uid("mf"), label: "Incident reporting window (hours)", severity: "blocking", artifactLocation: `slide:${slideNum}:block[2]:bullet[1]`, suggestedQuestion: "Within how many hours should incidents be documented?" });
    }
    if (role === "actions") {
      missingFields.push(
        knowledge
          ? { id: uid("mf"), label: `${knowledge.domainLabel} assessment deadline`, severity: "blocking", artifactLocation: `slide:${slideNum}:block[0]:bullet[0]`, suggestedQuestion: `When should the ${knowledge.domainLabel.toLowerCase()} assessment be completed?` }
          : { id: uid("mf"), label: `${theme2} assessment deadline`, severity: "blocking", artifactLocation: `slide:${slideNum}:block[0]:bullet[0]`, suggestedQuestion: `When should the ${theme2.toLowerCase()} assessment be completed?` },
      );
    }
  }

  return { artifact, missingFields };
}
