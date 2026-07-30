/**
 * POST /api/revise
 *
 * Revise an existing artifact based on conversational input.
 * Returns the updated artifact and validation report.
 */

import { NextResponse } from "next/server";
import { mockAIProvider } from "@/src/adapters/ai/mockProvider";
import { selectPolicies, rulesToConstraints, runPolicyPipeline } from "@/src/core/policies/pipeline";
import "@/src/core/policies/register";
import type { GeneratedArtifact } from "@/src/core/project/types";
import type { ArtifactOutline } from "@/src/core/outlines/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      artifact,
      revisionRequest,
      outline,
      organizationProfileId,
      locale,
    } = body as {
      artifact: GeneratedArtifact;
      revisionRequest: string;
      outline: ArtifactOutline;
      organizationProfileId?: string;
      locale?: string;
    };

    if (!artifact || !revisionRequest || !outline) {
      return NextResponse.json(
        { error: "artifact, revisionRequest, and outline are required" },
        { status: 400 },
      );
    }

    const orgId = organizationProfileId || "ey";

    // Select applicable policies
    const applicableRules = selectPolicies({
      organizationProfileId: orgId,
      artifactFamily: artifact.kind,
      locale,
    });
    const constraints = rulesToConstraints(applicableRules);

    // Revise artifact
    const patch = await mockAIProvider.reviseArtifact({
      artifact,
      request: revisionRequest,
      outline,
      constraints,
    });

    // Run validation on the revised artifact
    const validation = runPolicyPipeline(
      patch.artifact,
      patch.outline ?? outline,
      patch.missingFields ?? [],
      orgId,
      locale,
    );

    return NextResponse.json({
      artifact: patch.artifact,
      outline: patch.outline,
      missingFields: patch.missingFields,
      validation,
    });
  } catch (error) {
    console.error("[/api/revise] Error:", error);
    return NextResponse.json(
      { error: "Failed to revise artifact" },
      { status: 500 },
    );
  }
}
