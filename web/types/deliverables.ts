/**
 * @deprecated Use `ArtifactFamily` from `@/src/core/project/types` instead.
 * "deck" has been renamed to "slides" in the new domain model.
 */
export type DeliverableKind = "message" | "deck" | "document";

export type DeliverableTypeId =
  | "email-invitation"
  | "teams-announcement"
  | "slide-deck"
  | "document-briefing-note"
  | "follow-up-summary";

export interface DeliverableType {
  id: DeliverableTypeId;
  kind: DeliverableKind;
  label: string;
  useCase: string;
  example: string;
}

export type ToneOption =
  | "Natural"
  | "Formal"
  | "Concise"
  | "Warm"
  | "Executive";

export type AudienceOption =
  | "Internal team"
  | "Leadership"
  | "Training participants"
  | "Client-facing"
  | "General";

export type LanguageOption = "English" | "Chinese" | "Bilingual";
