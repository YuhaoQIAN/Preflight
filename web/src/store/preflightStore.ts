/**
 * Preflight Store
 *
 * Central Zustand store for the Preflight application.
 * Manages the ArtifactProject lifecycle: intake → outline → preview → export.
 *
 * This replaces the old useState-based state management in page.tsx.
 */

import { create } from "zustand";
import type {
  ArtifactProject,
  ArtifactFamily,
  ArtifactRequest,
  GeneratedArtifact,
  MissingField,
  RevisionEvent,
  UploadedAsset,
} from "@/src/core/project/types";
import type { ArtifactOutline } from "@/src/core/outlines/types";
import type { ValidationReport } from "@/src/core/validation/types";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";
import type { MessageArtifact } from "@/src/core/deliverables/message";
import type { DocumentArtifact } from "@/src/core/deliverables/document";

// ─── Resolved Value Injection ─────────────────────────────────────

const PLACEHOLDER_RE = /\[[A-Z][A-Z0-9_]*\]/;

/**
 * Inject a resolved missing-field value into the exact artifact location.
 * Replaces the first [PLACEHOLDER] token at the target position so the
 * previewed and exported artifact always reflects resolved values.
 */
function injectResolvedValue(
  artifact: GeneratedArtifact,
  location: string,
  value: string,
): GeneratedArtifact {
  const replaceFirst = (text: string): string =>
    PLACEHOLDER_RE.test(text) ? text.replace(PLACEHOLDER_RE, value) : text;

  if (artifact.kind === "slides") {
    const slides = artifact as SlidesArtifact;
    const m = location.match(/^slide:(\d+)(?::block\[(\d+)\])?(?::bullet\[(\d+)\])?/);
    if (!m) return artifact;
    const slideIdx = parseInt(m[1], 10) - 1;
    const blockIdx = m[2] !== undefined ? parseInt(m[2], 10) : null;
    const bulletIdx = m[3] !== undefined ? parseInt(m[3], 10) : null;

    const newSlides = slides.slides.map((slide, si) => {
      if (si !== slideIdx) return slide;
      const newBlocks = slide.blocks.map((block, bi) => {
        if (blockIdx !== null && bi !== blockIdx) return block;
        if (bulletIdx !== null && block.bulletItems) {
          const newBullets = block.bulletItems.map((b, ki) =>
            ki === bulletIdx ? replaceFirst(b) : b,
          );
          return { ...block, bulletItems: newBullets };
        }
        if (bulletIdx === null && block.content) {
          return { ...block, content: replaceFirst(block.content) };
        }
        return block;
      });
      // Recalculate unresolved status for this slide
      const allText = newBlocks
        .map((b) => [b.content ?? "", ...(b.bulletItems ?? [])].join(" "))
        .join(" ");
      return { ...slide, blocks: newBlocks, hasUnresolvedFields: PLACEHOLDER_RE.test(allText) };
    });
    return { ...slides, slides: newSlides };
  }

  if (artifact.kind === "message") {
    const msg = artifact as MessageArtifact;
    const m = location.match(/^message:section:(\w+)/);
    if (!m) return artifact;
    const sectionType = m[1];
    const newSections = msg.sections.map((s) => {
      if (s.sectionType !== sectionType) return s;
      const newContent = replaceFirst(s.content);
      return { ...s, content: newContent, hasUnresolvedFields: PLACEHOLDER_RE.test(newContent) };
    });
    return { ...msg, sections: newSections };
  }

  if (artifact.kind === "document") {
    const doc = artifact as DocumentArtifact;
    const m = location.match(/^document:section:([^:]+)/);
    if (!m) return artifact;
    const heading = m[1];

    const patchSections = (sections: DocumentArtifact["sections"]): DocumentArtifact["sections"] =>
      sections.map((s) => {
        if (s.heading === heading) {
          const newContent = replaceFirst(s.content);
          return { ...s, content: newContent, hasUnresolvedFields: PLACEHOLDER_RE.test(newContent) };
        }
        if (s.subsections?.length) {
          return { ...s, subsections: patchSections(s.subsections) };
        }
        return s;
      });

    return { ...doc, sections: patchSections(doc.sections) };
  }

  return artifact;
}

// ─── Store State ───────────────────────────────────────────────────

export interface PreflightState {
  /** Current project (null if no project started) */
  project: ArtifactProject | null;

  /** Loading states */
  isLoadingInference: boolean;
  isLoadingOutline: boolean;
  isLoadingGeneration: boolean;
  isLoadingRevision: boolean;
  isLoadingExport: boolean;

  /** Error state */
  error: string | null;

  /** UI state */
  activePanel: "intake" | "outline" | "preview" | "export";
  showOutline: boolean;

  // ─── Intake Actions ──────────────────────────────────────────────

  /** Start a new project from raw input */
  startProject: (params: {
    rawInput: string;
    family?: ArtifactFamily;
    scenario?: string;
    audience?: string;
    language?: string;
    tone?: string;
  }) => void;

  /** Update raw input */
  updateRawInput: (rawInput: string) => void;

  /** Set inferred request */
  setInferredRequest: (inference: {
    family: ArtifactFamily;
    scenario?: string;
    audience?: string;
    language?: string;
    confidence: number;
  }) => void;

  /** Add uploaded asset */
  addUploadedAsset: (asset: UploadedAsset) => void;

  /** Remove uploaded asset */
  removeUploadedAsset: (assetId: string) => void;

  // ─── Outline Actions ─────────────────────────────────────────────

  /** Set the generated outline */
  setOutline: (outline: ArtifactOutline) => void;

  /** Confirm the outline and move to preview */
  confirmOutline: () => void;

  /** Update a single outline node */
  updateOutlineNode: (nodeId: string, updates: Partial<ArtifactOutline["nodes"][0]>) => void;

  /** Reorder outline nodes */
  reorderOutlineNodes: (fromIndex: number, toIndex: number) => void;

  /** Remove an outline node */
  removeOutlineNode: (nodeId: string) => void;

  // ─── Preview Actions ─────────────────────────────────────────────

  /** Set the generated artifact */
  setArtifact: (artifact: GeneratedArtifact, missingFields: MissingField[]) => void;

  /** Resolve a missing field */
  resolveMissingField: (fieldId: string, value: string) => void;

  /** Set validation report */
  setValidationReport: (report: ValidationReport) => void;

  /** Add a revision event */
  addRevision: (revision: RevisionEvent) => void;

  // ─── Export Actions ──────────────────────────────────────────────

  /** Mark export as complete */
  setExportComplete: (exportPath: string) => void;

  // ─── UI Actions ──────────────────────────────────────────────────

  /** Set active panel */
  setActivePanel: (panel: "intake" | "outline" | "preview" | "export") => void;

  /** Toggle outline visibility */
  toggleOutlineVisibility: () => void;

  // ─── Loading/Error Actions ───────────────────────────────────────

  /** Set loading state for inference */
  setInferenceLoading: (loading: boolean) => void;

  /** Set loading state for outline generation */
  setOutlineLoading: (loading: boolean) => void;

  /** Set loading state for artifact generation */
  setGenerationLoading: (loading: boolean) => void;

  /** Set loading state for revision */
  setRevisionLoading: (loading: boolean) => void;

  /** Set loading state for export */
  setExportLoading: (loading: boolean) => void;

  /** Set error message */
  setError: (error: string | null) => void;

  /** Clear error */
  clearError: () => void;

  // ─── Reset ───────────────────────────────────────────────────────

  /** Reset the entire store */
  reset: () => void;
}

// ─── Initial State ─────────────────────────────────────────────────

const initialState = {
  project: null,
  isLoadingInference: false,
  isLoadingOutline: false,
  isLoadingGeneration: false,
  isLoadingRevision: false,
  isLoadingExport: false,
  error: null,
  activePanel: "intake" as const,
  showOutline: false,
};

// ─── Store Implementation ──────────────────────────────────────────

export const usePreflightStore = create<PreflightState>((set) => ({
  ...initialState,

  // ─── Intake Actions ──────────────────────────────────────────────

  startProject: (params) => {
    const projectId = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const requestId = `req-${Date.now()}`;

    const request: ArtifactRequest = {
      id: requestId,
      family: params.family,
      scenario: params.scenario,
      rawInput: params.rawInput,
      uploadedAssets: [],
      audience: params.audience,
      language: params.language,
      tone: params.tone,
      organizationProfileId: "ey",
    };

    const project: ArtifactProject = {
      id: projectId,
      request,
      outline: null,
      artifact: null,
      missingFields: [],
      validation: null,
      revisionHistory: [],
      stage: "intake",
    };

    set({ project, activePanel: "intake", showOutline: false, error: null });
  },

  updateRawInput: (rawInput) =>
    set((state) => ({
      project: state.project
        ? { ...state.project, request: { ...state.project.request, rawInput } }
        : null,
    })),

  setInferredRequest: (inference) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            request: {
              ...state.project.request,
              family: inference.family,
              scenario: inference.scenario ?? state.project.request.scenario,
              audience: inference.audience ?? state.project.request.audience,
              language: inference.language ?? state.project.request.language,
            },
          }
        : null,
    })),

  addUploadedAsset: (asset) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            request: {
              ...state.project.request,
              uploadedAssets: [...state.project.request.uploadedAssets, asset],
            },
          }
        : null,
    })),

  removeUploadedAsset: (assetId) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            request: {
              ...state.project.request,
              uploadedAssets: state.project.request.uploadedAssets.filter((a) => a.id !== assetId),
            },
          }
        : null,
    })),

  // ─── Outline Actions ─────────────────────────────────────────────

  setOutline: (outline) =>
    set((state) => ({
      project: state.project
        ? { ...state.project, outline, stage: "outline" }
        : null,
      activePanel: "outline",
      showOutline: true,
    })),

  confirmOutline: () =>
    set((state) => ({
      project: state.project && state.project.outline
        ? {
            ...state.project,
            outline: { ...state.project.outline, confirmed: true },
            stage: "preview",
          }
        : null,
      activePanel: "preview",
    })),

  updateOutlineNode: (nodeId, updates) =>
    set((state) => ({
      project: state.project && state.project.outline
        ? {
            ...state.project,
            outline: {
              ...state.project.outline,
              nodes: state.project.outline.nodes.map((node) =>
                node.id === nodeId ? { ...node, ...updates } : node,
              ),
            },
            // Outline changed → existing artifact/validation are stale
            artifact: null,
            missingFields: [],
            validation: null,
            stage: "outline",
          }
        : null,
      activePanel: state.project?.artifact ? "outline" : state.activePanel,
    })),

  reorderOutlineNodes: (fromIndex, toIndex) =>
    set((state) => {
      if (!state.project?.outline) return {};
      const nodes = [...state.project.outline.nodes];
      const [moved] = nodes.splice(fromIndex, 1);
      nodes.splice(toIndex, 0, moved);
      return {
        project: {
          ...state.project,
          outline: { ...state.project.outline, nodes },
          // Outline changed → existing artifact/validation are stale
          artifact: null,
          missingFields: [],
          validation: null,
          stage: "outline",
        },
        activePanel: "outline",
      };
    }),

  removeOutlineNode: (nodeId) =>
    set((state) => ({
      project: state.project?.outline
        ? {
            ...state.project,
            outline: {
              ...state.project.outline,
              nodes: state.project.outline.nodes.filter((n) => n.id !== nodeId),
            },
            // Outline changed → existing artifact/validation are stale
            artifact: null,
            missingFields: [],
            validation: null,
            stage: "outline",
          }
        : null,
      activePanel: state.project?.artifact ? "outline" : state.activePanel,
    })),

  // ─── Preview Actions ─────────────────────────────────────────────

  setArtifact: (artifact, missingFields) =>
    set((state) => ({
      project: state.project
        ? { ...state.project, artifact, missingFields, stage: "preview" }
        : null,
      activePanel: "preview",
    })),

  resolveMissingField: (fieldId, value) =>
    set((state) => {
      if (!state.project) return { project: null };

      const field = state.project.missingFields.find((f) => f.id === fieldId);
      const updatedFields = state.project.missingFields.map((f) =>
        f.id === fieldId ? { ...f, value } : f,
      );

      // Inject the resolved value into the artifact so preview and export
      // always show the same, resolved content.
      let updatedArtifact = state.project.artifact;
      if (field && updatedArtifact) {
        updatedArtifact = injectResolvedValue(updatedArtifact, field.artifactLocation, value);
      }

      // Check if all blocking missing fields are now resolved
      const allBlockingResolved = updatedFields
        .filter((f) => f.severity === "blocking")
        .every((f) => f.value && f.value.trim().length > 0);

      let updatedValidation = state.project.validation;
      if (updatedValidation) {
        // Re-derive blocking status: fact issues tied to now-resolved fields
        // are cleared; remaining issues stay.
        const resolvedIds = new Set(
          updatedFields.filter((f) => f.value && f.value.trim().length > 0).map((f) => f.id),
        );
        const remainingIssues = updatedValidation.issues.filter((issue) => {
          if (issue.domain !== "fact") return true;
          // Clear issues tied to resolved missing fields
          const tiedToResolved = [...resolvedIds].some((id) => issue.id.includes(id));
          if (tiedToResolved) return false;
          // Clear slide-unresolved issues if the slide no longer has placeholders
          if (issue.id.startsWith("slide-unresolved-") && updatedArtifact?.kind === "slides") {
            const slideOrder = parseInt(issue.id.replace("slide-unresolved-", ""), 10);
            const slide = (updatedArtifact as SlidesArtifact).slides.find((s) => s.order === slideOrder);
            return slide?.hasUnresolvedFields ?? true;
          }
          if (issue.id.startsWith("message-unresolved-") && updatedArtifact?.kind === "message") {
            const sectionType = issue.id.replace("message-unresolved-", "");
            const section = (updatedArtifact as MessageArtifact).sections.find((s) => s.sectionType === sectionType);
            return section?.hasUnresolvedFields ?? true;
          }
          if (issue.id.startsWith("document-unresolved-") && allBlockingResolved) {
            return false;
          }
          return true;
        });
        const blockingCount = remainingIssues.filter((i) => i.severity === "blocking").length;
        updatedValidation = {
          ...updatedValidation,
          issues: remainingIssues,
          status: blockingCount > 0 ? "blocked" : "ready",
          summary: {
            ...updatedValidation.summary,
            blocking: blockingCount,
          },
        };
      }

      return {
        project: {
          ...state.project,
          artifact: updatedArtifact,
          missingFields: updatedFields,
          validation: updatedValidation,
        },
      };
    }),

  setValidationReport: (report) =>
    set((state) => ({
      project: state.project
        ? { ...state.project, validation: report }
        : null,
    })),

  addRevision: (revision) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            revisionHistory: [...state.project.revisionHistory, revision],
          }
        : null,
    })),

  // ─── Export Actions ──────────────────────────────────────────────

  setExportComplete: (exportPath) =>
    set((state) => ({
      project: state.project
        ? {
            ...state.project,
            artifact: state.project.artifact && "exportPath" in state.project.artifact
              ? { ...state.project.artifact, exportPath }
              : state.project.artifact,
            stage: "export",
          }
        : null,
      activePanel: "export",
      isLoadingExport: false,
    })),

  // ─── UI Actions ──────────────────────────────────────────────────

  setActivePanel: (panel) => set({ activePanel: panel }),

  toggleOutlineVisibility: () =>
    set((state) => ({ showOutline: !state.showOutline })),

  // ─── Loading/Error Actions ───────────────────────────────────────

  setInferenceLoading: (loading) => set({ isLoadingInference: loading }),
  setOutlineLoading: (loading) => set({ isLoadingOutline: loading }),
  setGenerationLoading: (loading) => set({ isLoadingGeneration: loading }),
  setRevisionLoading: (loading) => set({ isLoadingRevision: loading }),
  setExportLoading: (loading) => set({ isLoadingExport: loading }),

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // ─── Reset ───────────────────────────────────────────────────────

  reset: () => set(initialState),
}));
