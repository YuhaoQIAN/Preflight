import type {
  DeliverableInput,
  DeliverableOutput,
  GenerateInput,
  RewriteInput,
  RewriteOutput,
  StructureOutput,
} from "@/types/ai";

export interface AIProvider {
  generateStructure(input: GenerateInput): Promise<StructureOutput>;
  generateDeliverable(input: DeliverableInput): Promise<DeliverableOutput>;
  rewrite(input: RewriteInput): Promise<RewriteOutput>;
}
