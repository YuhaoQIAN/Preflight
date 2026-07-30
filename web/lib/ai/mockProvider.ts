import { buildDeckAIPrompt, repairPrompt } from "@/lib/ai/promptBuilder";
import type { AIProvider } from "@/lib/ai/provider";
import type {
  DeliverableInput,
  DeliverableOutput,
  DeliverableTab,
  GenerateInput,
  RewriteInput,
  RewriteOutput,
  StructureOutput,
} from "@/types/ai";

const delay = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

function detectMissingDetails(input: string): string[] {
  const checks = [
    { pattern: /\b(\d{1,2}(:\d{2})?\s?(am|pm)?)\b/i, label: "Date and time" },
    { pattern: /(http|www\.|link|registration)/i, label: "Registration link" },
    {
      pattern: /(recording|recap|summary|follow-up)/i,
      label: "Whether recording will be shared",
    },
  ];

  return checks
    .filter((check) => !check.pattern.test(input))
    .map((check) => `⚠️ TO CONFIRM: ${check.label}`);
}

function createMessageStructure(): StructureOutput {
  return {
    kind: "message",
    title: "Message Structure",
    sections: [
      "Subject: Outcome-first and specific",
      "Opening: State purpose in one sentence",
      "Key details: Date/time/location and context",
      "Action: What to do and by when",
      "Participation support: Recording/caption/access notes",
      "Closing: Ownership and contact",
    ],
  };
}

function createDeckStructure(): StructureOutput {
  return {
    kind: "deck",
    title: "Deck Structure",
    sections: [
      "Slide 1 - Cover: What this session will change",
      "Slide 2 - Why this matters now",
      "Slide 3 - Current gap and risk",
      "Slide 4 - Recommended approach",
      "Slide 5 - Case study",
      "Slide 6 - Actions and owners",
      "Slide 7 - Next 30 days",
    ],
  };
}

function createDocumentStructure(): StructureOutput {
  return {
    kind: "document",
    title: "Document Structure",
    sections: [
      "Title: Decision-oriented title",
      "Executive summary: 3-5 lines",
      "Context and current status",
      "Options and recommendation",
      "Risks and mitigations",
      "Actions, owners, and dates",
    ],
  };
}

function withMissingBlock(base: string, missingDetails: string[]): string {
  if (missingDetails.length === 0) {
    return base;
  }

  return `${base}\n\n${missingDetails.join("\n")}`;
}

function messageTabs(input: DeliverableInput, missingDetails: string[]): DeliverableTab[] {
  const base = [
    `Subject: AI training session - confirm your participation`,
    "",
    "Hi team,",
    "",
    "We are running a focused AI training session to align on practical usage, governance expectations, and near-term rollout actions.",
    "",
    "Key details:",
    "- Audience: " + input.audience,
    "- Tone: " + input.tone,
    "- Language: " + input.language,
    "- Next step: reply to confirm attendance",
    "",
    "Participation support:",
    "- Summary will be shared after the session.",
    "- Captions and clear speaking pace will be used.",
    "",
    "Thanks,",
    "Preflight Draft",
  ].join("\n");

  return [
    { key: "outlook", label: "Outlook Email", content: withMissingBlock(base, missingDetails) },
    {
      key: "teams",
      label: "Teams Short Version",
      content: withMissingBlock(
        "Quick update: AI training is scheduled. Please confirm attendance today so we can share final joining details.",
        missingDetails,
      ),
    },
    {
      key: "reminder",
      label: "Reminder",
      content: withMissingBlock(
        "Friendly reminder: please confirm attendance for the AI training so we can lock the participant list.",
        missingDetails,
      ),
    },
    {
      key: "followup",
      label: "Follow-up",
      content: withMissingBlock(
        "Thanks for joining today. Attached are the key takeaways, action owners, and next checkpoints.",
        missingDetails,
      ),
    },
  ];
}

function deckTabs(input: DeliverableInput, missingDetails: string[]): DeliverableTab[] {
  const outline =
    input.structure && input.structure.length > 0
      ? input.structure.map((section, index) => `${index + 1}. ${section}`).join("\n")
      : createDeckStructure().sections.map((section, index) => `${index + 1}. ${section}`).join("\n");

  const slidePack = [
    "Slide 1: Why this training changes day-to-day delivery",
    "- Main message: The team needs one common operating baseline for AI usage.",
    "- Suggested content: objective, audience, timing, expected outcomes.",
    "- Speaker notes: start with current friction and expected improvement.",
    "- Accessibility note: include a plain-language summary on slide.",
    "",
    "Slide 2: Why this matters now",
    "- Main message: Current inconsistency increases risk and rework.",
    "- Suggested content: 3 key examples from current workflow.",
    "- Speaker notes: explain impact on quality and turnaround time.",
    "- Accessibility note: avoid relying only on color in charts.",
  ].join("\n");

  return [
    { key: "outline", label: "Deck Outline", content: withMissingBlock(outline, missingDetails) },
    { key: "pack", label: "Slide Content Pack", content: withMissingBlock(slidePack, missingDetails) },
    {
      key: "prompt",
      label: "AI PPT Prompt",
      content: withMissingBlock(buildDeckAIPrompt(input), missingDetails),
    },
    { key: "repair", label: "Repair Prompt", content: repairPrompt },
  ];
}

function documentTabs(input: DeliverableInput, missingDetails: string[]): DeliverableTab[] {
  const fullDraft = [
    "Title: AI rollout update for leadership review",
    "",
    "Executive summary",
    "- We aligned teams on a practical AI operating model.",
    "- Current blockers are ownership clarity and timeline confirmation.",
    "- Recommendation: confirm owners this week and start pilot in one business unit.",
    "",
    "Actions and owners",
    "- Finalize rollout date.",
    "- Confirm communication owner.",
    "- Share one-page recap after workshop.",
  ].join("\n");

  return [
    { key: "full", label: "Full Draft", content: withMissingBlock(fullDraft, missingDetails) },
    {
      key: "summary",
      label: "Executive Summary",
      content: withMissingBlock(
        "Recommendation: confirm owners and start a controlled pilot this month. This reduces ambiguity and speeds adoption.",
        missingDetails,
      ),
    },
    {
      key: "actions",
      label: "Action List",
      content: withMissingBlock(
        "- Confirm scope and date\n- Assign owners\n- Publish summary and next steps",
        missingDetails,
      ),
    },
  ];
}

export class MockAIProvider implements AIProvider {
  async generateStructure(input: GenerateInput): Promise<StructureOutput> {
    await delay(350);

    if (input.kind === "message") {
      return createMessageStructure();
    }

    if (input.kind === "deck") {
      return createDeckStructure();
    }

    return createDocumentStructure();
  }

  async generateDeliverable(input: DeliverableInput): Promise<DeliverableOutput> {
    await delay(450);
    const missingDetails = detectMissingDetails(input.rawInput);

    if (input.kind === "message") {
      return { kind: "message", tabs: messageTabs(input, missingDetails), missingDetails };
    }

    if (input.kind === "deck") {
      return { kind: "deck", tabs: deckTabs(input, missingDetails), missingDetails };
    }

    return { kind: "document", tabs: documentTabs(input, missingDetails), missingDetails };
  }

  async rewrite(input: RewriteInput): Promise<RewriteOutput> {
    await delay(250);

    if (input.action === "shorter") {
      const condensed = input.content
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .slice(0, 8)
        .join("\n");
      return { content: condensed };
    }

    if (input.action === "warmer") {
      return { content: `${input.content}\n\nThanks again for your support on this.` };
    }

    if (input.action === "executive") {
      return {
        content: `Executive cut:\n- Decision needed\n- Recommended action\n- Owner and due date\n\n${input.content}`,
      };
    }

    return {
      content: input.content
        .replaceAll("transformative journey", "practical update")
        .replaceAll("in today's fast-paced world", "in our current context"),
    };
  }
}
