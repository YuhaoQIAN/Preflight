import type {
  AudienceOption,
  DeliverableKind,
  DeliverableTypeId,
  LanguageOption,
  ToneOption,
} from "@/types/deliverables";

export interface GenerateInput {
  deliverableType: DeliverableTypeId;
  kind: DeliverableKind;
  rawInput: string;
  tone: ToneOption;
  audience: AudienceOption;
  language: LanguageOption;
  templateStyle: string;
}

/**
 * @deprecated Use `ArtifactOutline` from `@/src/core/outlines/types` instead.
 * Outlines are now artifact-aware structured schemas, not `string[]`.
 */
export interface StructureOutput {
  kind: DeliverableKind;
  title: string;
  sections: string[];
}

/**
 * @deprecated Use `GeneratedArtifact` from `@/src/core/project/types` instead.
 * Artifacts are now type-specific: MessageArtifact, DocumentArtifact, SlidesArtifact.
 */
export interface DeliverableTab {
  key: string;
  label: string;
  content: string;
}

export interface DeliverableOutput {
  kind: DeliverableKind;
  tabs: DeliverableTab[];
  missingDetails: string[];
}

export interface DeliverableInput extends GenerateInput {
  structure?: string[];
}

export interface RewriteInput {
  content: string;
  action: "shorter" | "warmer" | "executive" | "less-ai";
}

export interface RewriteOutput {
  content: string;
}
