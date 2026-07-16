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
          }
        : null,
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
        },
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
          }
        : null,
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

      const updatedFields = state.project.missingFields.map((f) =>
        f.id === fieldId ? { ...f, value } : f,
      );

      // Check if all blocking missing fields are now resolved
      const allBlockingResolved = updatedFields
        .filter((f) => f.severity === "blocking")
        .every((f) => f.value && f.value.trim().length > 0);

      let updatedValidation = state.project.validation;
      if (allBlockingResolved && updatedValidation) {
        // Remove blocking issues related to missing fields and recalculate
        const remainingIssues = updatedValidation.issues.filter(
          (issue) => issue.domain !== "fact",
        );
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
