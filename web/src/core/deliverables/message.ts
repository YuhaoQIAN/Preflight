/**
 * Message Artifact Schema
 *
 * Represents a message deliverable: Outlook email, Teams announcement,
 * event invitation, reminder, or follow-up.
 */

export interface DescriptiveLink {
  /** Display text — must be descriptive, never "click here" */
  label: string;
  /** Target URL (may be a placeholder if unresolved) */
  url?: string;
  /** Whether this link is still unresolved */
  isPlaceholder: boolean;
}

export interface MessageSection {
  /** Structural role of this section within the message */
  sectionType:
    | "subject"
    | "preheader"
    | "opening"
    | "keyDetails"
    | "action"
    | "participationSupport"
    | "closing";
  /** Section heading (optional for some section types) */
  heading?: string;
  /** Section body content */
  content: string;
  /** Whether this section contains unresolved placeholders */
  hasUnresolvedFields: boolean;
}

export interface MessageArtifact {
  kind: "message";

  /** Email subject line — outcome-first and specific */
  subject?: string;

  /** Short preview text for email clients */
  preheader?: string;

  /** Ordered message sections */
  sections: MessageSection[];

  /** Descriptive links extracted from the message body */
  links: DescriptiveLink[];

  /** Participation support wording (captions, recording, access notes) */
  participationSupport?: string;

  /** Channel-specific variants */
  channelVariants: {
    /** Full Outlook/email version */
    outlook?: string;
    /** Condensed Teams version */
    teams?: string;
    /** Reminder version */
    reminder?: string;
    /** Follow-up skeleton */
    followUp?: string;
  };

  /** Primary scenario for this message */
  scenario?: string;
}
