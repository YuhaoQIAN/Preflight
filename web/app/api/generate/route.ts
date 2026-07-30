/**
 * POST /api/generate
 *
 * Generate the full artifact from the confirmed outline.
 * Returns the artifact, missing fields, and validation report.
 */

import { NextResponse } from "next/server";
import { mockAIProvider } from "@/src/adapters/ai/mockProvider";
import { selectPolicies, rulesToConstraints } from "@/src/core/policies/pipeline";
import { runPolicyPipeline } from "@/src/core/policies/pipeline";
import { applyHumanVoicePass } from "@/src/core/tone/humanVoiceValidator";
import "@/src/core/policies/register"; // Ensure policies are registered
import type { ArtifactRequest } from "@/src/core/project/types";
import type { ArtifactOutline } from "@/src/core/outlines/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      request: artifactRequest,
      outline,
      templateProfileId,
    } = body as {
      request: ArtifactRequest;
      outline: ArtifactOutline;
      templateProfileId?: string;
    };

    if (!artifactRequest?.rawInput || !outline) {
      return NextResponse.json(
        { error: "request and outline are required" },
        { status: 400 },
      );
    }

    // Select applicable policies and build constraints
    const family = outline.family;
    const applicableRules = selectPolicies({
      organizationProfileId: artifactRequest.organizationProfileId || "ey",
      artifactFamily: family,
      locale: artifactRequest.language,
    });
    const constraints = rulesToConstraints(applicableRules);

    // Generate artifact
    const { artifact: rawArtifact, missingFields } = await mockAIProvider.generateArtifact({
      request: artifactRequest,
      outline,
      templateProfileId,
      constraints,
    });

    // Apply Human Voice Pass (after generation, before validation)
    const language = (
      artifactRequest.language === "Chinese" ? "Chinese"
      : artifactRequest.language === "Bilingual" ? "Bilingual"
      : "English"
    ) as "English" | "Chinese" | "Bilingual";
    const { artifact } = applyHumanVoicePass(rawArtifact, "light", language);

    // Run validation
    const validation = runPolicyPipeline(
      artifact,
      outline,
      missingFields,
      artifactRequest.organizationProfileId || "ey",
      artifactRequest.language,
    );

    return NextResponse.json({ artifact, missingFields, validation });
  } catch (error) {
    console.error("[/api/generate] Error:", error);
    return NextResponse.json(
      { error: "Failed to generate artifact" },
      { status: 500 },
    );
  }
}
