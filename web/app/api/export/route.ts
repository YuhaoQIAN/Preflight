/**
 * POST /api/export
 *
 * Export a SlidesArtifact to .pptx using the official EY template.
 * For Message/Document artifacts, returns text content for clipboard.
 */

import { NextResponse } from "next/server";
import path from "node:path";
import { generatePptx } from "@/src/adapters/pptx/pptxAdapter";
import type { SlidesArtifact } from "@/src/core/deliverables/slides";
import type { TemplateProfile } from "@/src/core/templates/types";
import { eyGlobalLightTemplate, eyGlobalDarkTemplate } from "@/src/core/templates/eyProfiles";
import { repoRoot } from "@/src/repoRoot";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { artifact, validationReport } = body as {
      artifact: SlidesArtifact;
      validationReport?: { status: string; summary: { blocking: number } };
    };

    if (!artifact) {
      return NextResponse.json(
        { error: "Missing artifact in request body" },
        { status: 400 },
      );
    }

    // For non-slides artifacts, return text content
    if (artifact.kind !== "slides") {
      return NextResponse.json({
        type: "text",
        message: "Message and Document artifacts use clipboard copy.",
      });
    }

    // Check for blocking issues
    if (validationReport && validationReport.summary.blocking > 0) {
      return NextResponse.json(
        {
          error: `Cannot export: ${validationReport.summary.blocking} blocking issue(s) must be resolved.`,
          canExport: false,
        },
        { status: 400 },
      );
    }

    // Select template profile
    const templateProfile: TemplateProfile =
      artifact.theme === "dark"
        ? eyGlobalDarkTemplate
        : eyGlobalLightTemplate;

    // Generate output directory (generated/ lives at the monorepo root, not in web/)
    const outputDir = path.resolve(repoRoot, "generated");
    const outputName = `${artifact.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_${Date.now()}`;

    // Generate .pptx
    const result = await generatePptx({
      artifact,
      templateProfile,
      outputDir,
      outputName,
    });

    // Read the generated file as base64 for download
    const { readFile } = await import("node:fs/promises");
    const fileBuffer = await readFile(result.filePath);
    const base64 = fileBuffer.toString("base64");

    return NextResponse.json({
      type: "pptx",
      filePath: result.filePath,
      fileName: path.basename(result.filePath),
      fileSizeBytes: result.fileSizeBytes,
      slideCount: result.slideCount,
      warnings: result.warnings,
      canExport: true,
      downloadData: base64,
    });
  } catch (err) {
    console.error("Export error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 },
    );
  }
}
