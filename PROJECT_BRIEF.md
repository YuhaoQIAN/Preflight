# Preflight - V1 Product & Coding Brief

## 0. Product Summary

Preflight is an AI-powered enterprise content orchestration tool.

It helps users turn rough ideas, AI drafts, training topics, event information, or project notes into clear, polished, branded, accessibility-aware business deliverables.

This is NOT:
- an accessibility checker;
- a PPT-only tool;
- a generic AI writing assistant;
- a compliance dashboard;
- a prompt library;
- a toy MVP form.

This is:
- a polished V1 web app;
- focused on generating real business deliverables;
- designed around email, document, and slide outputs;
- built with a beautiful modern interface;
- structured around a skippable outline/structure step;
- accessibility-by-default, but not preachy.

The product name is:

# Preflight

Core promise:

> Turn rough ideas into communication-ready business deliverables.

Underlying standard:

> Signal / Action / Access

- Signal: sharpen the core message.
- Action: clarify what the reader should do next.
- Access: make the content easier to receive, revisit, and use by people with different reading, hearing, language, device, and situational needs.

## 1. Strategic Background

The original idea came from assistive technology and digital accessibility guidance.

The key insight:
Existing accessibility tools already exist, such as captions, screen readers, accessibility checkers, alt text tools, and Read Aloud features. However, ordinary employees often do not naturally use them during daily content creation.

The product should therefore NOT behave like a compliance checker that says:
> "You did something wrong."

Instead, Preflight should behave like a polished business communication partner:
> "Here is a stronger, cleaner, more publish-ready version."

The user should feel more professional, not judged.

Accessibility should be embedded as a quality standard, not presented as a moral lecture.

## 2. V1 Scope

V1 should support three deliverable categories:

1. Message
2. Deck
3. Document

Each category has a different workflow, but they share the same core pipeline:

Raw input
→ Structure suggestion
→ Optional user edit
→ Generate deliverable
→ Preflight tag

## 3. Core User Flow

### Step 1: Choose Deliverable Type

The user chooses what they want to create:

- Email / Invitation
- Teams Announcement
- Slide Deck / PPT Outline
- Document / Briefing Note
- Follow-up / Summary

For V1, show these as polished cards.

Each card should include:
- Icon
- One-line use case
- Example text

Example:

Email / Invitation
"Create a clear invitation, internal announcement, or event email."

Slide Deck
"Create a structured deck outline, slide content pack, and AI PPT generation prompt."

Document
"Turn rough notes into a structured briefing note or one-page summary."

### Step 2: User Input

The user can paste rough input freely.

Do NOT force a long form.

Input examples:
- "I need to invite people to an AI training next Thursday."
- "Help me create a 20-minute deck about AI compliance."
- "Turn these rough notes into a management update."
- "Rewrite this AI-generated email so it sounds less robotic."

The input area should support:
- Large text box
- Optional tone selector
- Optional audience selector
- Optional output language selector
- Optional template style selector

Do not make too many fields mandatory.

### Step 3: Structure Widget

After input, generate a structure widget.

This is critical.

The structure widget is NOT a forced step. It is a skippable quality enhancer.

For Message:
- Subject
- Opening
- Key details
- Action
- Participation support
- Closing

For Deck:
- Slide list
- Slide title
- Main message
- Suggested content
- Speaker notes
- Accessibility note

For Document:
- Title
- Executive summary
- Sections
- Key points
- Risks / actions / next steps
- Appendix if needed

User options:
- "Generate now"
- "Adjust structure"
- "Make shorter"
- "Make more formal"
- "Make less AI-sounding"
- "Add a case study"
- "Remove this section"

Important:
The user can skip outline review and directly generate final output.

UX copy:
> We drafted a structure to improve the final output. You can adjust it first, or generate directly.

### Step 4: Generate Deliverable

Generate the final output based on deliverable type.

For Message:
- Outlook email version
- Teams short version
- Optional reminder
- Optional follow-up

For Deck:
- Deck outline
- Slide-by-slide content pack
- Speaker notes
- AI PPT generator prompt
- Repair prompt for downstream AI PPT tools

For Document:
- Structured document draft
- One-page summary
- Action list
- Optional executive version

### Step 5: Preflight Tag

At the bottom of every generated output, include a small professional tag:

### Preflight

- **Signal**: 核心信息已前置，读者能更快抓住重点。
- **Action**: 下一步已写清楚，避免模糊指令。
- **Access**: 已补充参与支持、摘要或说明，让更多同事能顺畅接收。

For English output:

### Preflight

- **Signal**: The core message has been brought forward for faster scanning.
- **Action**: Next steps are clear and specific.
- **Access**: Supportive details, summaries, or participation notes have been added where relevant.

Do NOT call this "Accessibility Check" or "Compliance Review".

## 4. V1 Feature Requirements

### 4.1 Deliverable Type Cards

Build a polished landing page with cards:

- Email / Invitation
- Teams Announcement
- Slide Deck
- Document / Briefing Note
- Follow-up / Summary

The UI should feel like a premium B2B SaaS product.

Avoid:
- default form-heavy UI;
- ugly admin dashboard look;
- Streamlit-like layout;
- excessive borders;
- generic blue corporate SaaS look;
- cluttered icons;
- too many fields.

Preferred visual direction:
- dark/light mode support if feasible;
- clean neutral background;
- elegant cards;
- subtle gradients;
- large typography;
- rounded corners;
- soft shadow;
- clear visual hierarchy;
- modern but professional.

### 4.2 Input Composer

A central composer area where user pastes rough input.

Include placeholder examples:

"Paste a rough idea, AI draft, event note, or slide topic..."

Buttons:
- Generate structure
- Generate directly

Optional controls:
- Audience: Internal team / Leadership / Training participants / Client-facing / General
- Tone: Natural / Formal / Concise / Warm / Executive
- Language: English / Chinese / Bilingual
- Output type: Message / Deck / Document

### 4.3 Structure Widget

This should be visually distinct from the final output.

Make it feel like a working draft, not a boring form.

Possible layout:
- Left: editable structure list
- Right: preview or generation panel

For Deck:
Each slide should be shown as a compact card:
- Slide number
- Conclusion-style title
- Main message
- Bullet count
- Notes indicator

User can edit slide title and bullets in V1 if feasible.
If rich editing is too much, allow text-area editing of the generated outline.

### 4.4 Output Panel

The output panel should show generated deliverables in tabs.

For Message:
Tabs:
- Outlook Email
- Teams Short Version
- Reminder
- Follow-up

For Deck:
Tabs:
- Deck Outline
- Slide Content Pack
- AI PPT Prompt
- Repair Prompt

For Document:
Tabs:
- Full Draft
- Executive Summary
- Action List

Each output should have:
- Copy button
- Regenerate button
- Make shorter
- Make warmer
- Make more executive
- Make less AI-sounding

### 4.5 Smart Placeholder Protocol

If details are missing, do not stop the user.

Do NOT ask a long list of questions first.

Generate the best safe draft possible and mark missing items clearly.

Use this exact protocol:

If critical facts are missing:
- do not invent;
- use a visible placeholder;
- list missing details before the final copy action;
- warn users before copying.

Use placeholder style:

⚠️ TO CONFIRM: Date and time  
⚠️ TO CONFIRM: Registration link  
⚠️ TO CONFIRM: Whether recording will be shared

When placeholders exist, show a warning banner:

"Before sending: this draft contains items to confirm. Replace all ⚠️ TO CONFIRM items before sending."

Do NOT use subtle placeholders like [Insert Date] only. They are too easy to miss.

### 4.6 Human Tone Rules

The AI output must not sound like generic AI.

Avoid phrases like:
- in today's fast-paced world
- delve into
- testament to
- furthermore
- moreover
- leverage synergies
- unlock potential
- seamless experience
- transformative journey
- in conclusion
- empower / enable / drive impact overused
- 打造闭环
- 赋能
- 深度融合
- 开启新篇章
- 共创未来
- 全方位提升
- 不容错过

Tone should feel like:
- a direct, thoughtful, busy corporate colleague;
- polished but not robotic;
- professional but not stiff;
- concise but not cold.

### 4.7 Accessibility-by-Default Rules

These should be applied silently.

Do not lecture users.

Rules:
- Use clear headings.
- Avoid long dense paragraphs.
- Use bullets where helpful.
- Avoid vague links like "click here".
- Use descriptive action wording.
- Include captions / summaries / meeting support notes where relevant.
- For decks, use one key message per slide.
- For decks, include speaker notes and accessibility-friendly summaries.
- Avoid relying on color alone to communicate meaning.
- Encourage visible captions for charts or diagrams.
- Keep content scannable for non-native speakers and busy readers.

### 4.8 Deck Output Details

For Deck generation, V1 should not necessarily generate actual PPTX immediately unless easy.

Priority for V1:
1. Deck outline
2. Slide content pack
3. AI PPT generator prompt
4. Repair prompt

Deck content pack format:

Slide 1: Title
- Main message:
- Suggested content:
- Speaker notes:
- Accessibility note:

Slide 2: Why this matters
- Main message:
- Suggested content:
- Speaker notes:
- Accessibility note:

The AI PPT prompt should instruct downstream tools to:
- use official corporate template;
- follow slide blueprint exactly;
- use conclusion-style slide titles;
- no more than 4 bullets per slide;
- include speaker notes;
- include accessibility-friendly summaries;
- avoid dense paragraphs;
- not rely on color alone.

Include a Repair Prompt:

"Please revise this deck using Preflight rules:
- Reduce each slide to one key message.
- Rewrite titles as conclusion-style statements.
- Limit each slide to 4 short bullets.
- Add speaker notes for every slide.
- Add accessibility-friendly summaries.
- Remove dense paragraphs.
- Add text labels where color is used to convey meaning.
- Keep the original business meaning unchanged."

### 4.9 Template Handling in V1

Do not attempt arbitrary user-uploaded template parsing in V1.

V1 can include a template abstraction layer:

- Message templates
- Deck templates
- Document templates

For now, templates can be represented as JSON configuration files.

Example:

```json
{
  "id": "training_deck",
  "name": "Training Deck",
  "type": "deck",
  "structure": [
    "Cover",
    "Why this matters",
    "Learning objectives",
    "Framework",
    "Example",
    "Practice",
    "Common mistakes",
    "Key takeaways",
    "Resources"
  ]
}
```

Future:

- official PPT template integration;
- template profile mapping;
- PPTX generation;
- brand rule configuration.

Do not over-engineer this in V1.

## 5. Recommended Tech Stack

Use a modern web stack.

Preferred:

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react icons
- Framer Motion for subtle animations

State:

- Zustand or React state is enough for V1.

AI:

- Abstract AI provider behind a service layer.
- Do not hardcode one provider into UI components.
- Allow environment variable configuration.

Suggested provider abstraction:

```ts
interface AIProvider {
  generateStructure(input: GenerateInput): Promise<StructureOutput>;
  generateDeliverable(input: DeliverableInput): Promise<DeliverableOutput>;
  rewrite(input: RewriteInput): Promise<RewriteOutput>;
}
```

For local testing:

- create a mock provider that returns deterministic sample outputs;
- then add real provider later.

Important:
The app must be usable in demo mode without API keys.

## 6. Suggested Folder Structure

```text
preflight/
  app/
    page.tsx
    layout.tsx
  components/
    landing/
      Hero.tsx
      DeliverableCards.tsx
    composer/
      InputComposer.tsx
      StructureWidget.tsx
      OutputPanel.tsx
      PreflightTag.tsx
      PlaceholderWarning.tsx
    ui/
      ...
  lib/
    ai/
      provider.ts
      mockProvider.ts
      promptBuilder.ts
    templates/
      messageTemplates.ts
      deckTemplates.ts
      documentTemplates.ts
    rules/
      toneRules.ts
      accessibilityRules.ts
      preflightRules.ts
  types/
    deliverables.ts
    ai.ts
  data/
    sampleInputs.ts
  README.md
  PROJECT_BRIEF.md
```

## 7. UI Direction

The UI must look like a polished 2026 B2B SaaS product.

Reference feeling:

- Linear
- Notion AI
- Raycast
- Superhuman
- Grammarly Business, but less noisy
- Microsoft Fluent, but more premium

Avoid:

- plain Bootstrap;
- boring dashboard;
- heavy tables;
- childish gradients;
- excessive emoji;
- default Tailwind demo look.

Design cues:

- left-side input;
- middle structure widget;
- right-side output preview;
- card-based deliverable choices;
- subtle motion when structure appears;
- clear copy buttons;
- high contrast;
- accessible focus states.

## 8. Main Page Layout

Suggested layout:

Top:

- Preflight logo / wordmark
- tagline: "Business deliverables, ready before they leave the ground."
- small nav: Templates / Examples / Settings

Hero:

- "Turn rough ideas into polished business deliverables."
- Subtitle: "Emails, documents, and slide structures shaped by clarity, brand discipline, and access by default."

Main workspace:

- Deliverable type selector
- Input composer
- Structure widget
- Output panel

Footer:

- "Signal. Action. Access."

## 9. Copywriting Rules

Use sharp, human product language.

Do not write:
"Enhance productivity through accessible communication."

Write:
"Make the draft usable before it leaves your desk."

Do not write:
"Generate inclusive business communication."

Write:
"Cleaner message. Clearer next step. Easier to receive."

Product microcopy examples:

- "Drop in the messy version."
- "We’ll shape it before it ships."
- "Adjust the structure, or skip and generate."
- "This draft still has details to confirm."
- "Copy when ready."
- "Run Preflight again."

## 10. V1 Acceptance Criteria

The app is V1-ready if:

1. User can choose deliverable type.
2. User can paste rough input.
3. App can generate a structure widget.
4. User can skip structure review.
5. App can generate at least:
   - email version;
   - Teams short version;
   - deck outline;
   - slide content pack;
   - AI PPT prompt;
   - document summary.
6. Output includes Preflight tag.
7. Missing factual details are marked with visible warning.
8. UI looks modern and credible.
9. Demo mode works without API key.
10. Code is modular enough for future PPT template generation.

## 11. Do Not Build in V1

Do NOT build:

- arbitrary PPT template upload parser;
- real PPTX generation unless separately requested;
- HTML email rendering engine;
- GitHub skill integrations;
- user authentication;
- enterprise admin dashboard;
- analytics dashboard;
- template version control;
- brand governance portal;
- browser extension;
- Outlook add-in;
- Teams app.

These are future phases.

## 12. Future Roadmap

Phase 1:

- Official template profiles
- PPTX generation from clean internal templates
- Brand rule config
- Save templates
- Better editing of outline widget

Phase 2:

- Outlook / Teams integration
- PowerPoint add-in
- Organization template library
- Admin-managed style rules
- Aggregate usage analytics

Phase 3:

- Bring Your Own Template
- Template mapping and validation
- Accessibility QA for generated decks
- Enterprise deployment

## 13. Coding Agent Instructions

Before coding:

1. Read this entire brief.
2. Do not reduce this into a generic AI writing interface.
3. Preserve the product architecture: Message / Deck / Document.
4. Do not make PPT the only feature.
5. Do not make accessibility the visible main pitch.
6. Maintain Preflight as a quality and delivery standard.
7. Build polished UI from the beginning.
8. If uncertain, prefer fewer features with better experience.

Start by implementing:

- main page;
- deliverable cards;
- input composer;
- mock AI provider;
- structure widget;
- output panel;
- Preflight tag;
- placeholder warning.

Use mock outputs first. Do not block UI on real AI integration.
