/**
 * POST /api/outline
 *
 * Generate a structured outline from the artifact request.
 * Injects policy constraints into the generation.
 */

import { NextResponse } from "next/server";
import { mockAIProvider } from "@/src/adapters/ai/mockProvider";
import { selectPolicies, rulesToConstraints } from "@/src/core/policies/pipeline";
import "@/src/core/policies/register"; // Ensure policies are registered
import type { ArtifactRequest } from "@/src/core/project/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { request: artifactRequest } = body as { request: ArtifactRequest };

    if (!artifactRequest?.rawInput) {
      return NextResponse.json(
        { error: "request with rawInput is required" },
        { status: 400 },
      );
    }

    // Select applicable policies and build constraints
    const applicableRules = selectPolicies({
      organizationProfileId: artifactRequest.organizationProfileId || "ey",
      artifactFamily: artifactRequest.family ?? "slides",
      locale: artifactRequest.language,
    });
    const constraints = rulesToConstraints(applicableRules);

    // Generate outline
    const outline = await mockAIProvider.generateOutline({
      request: artifactRequest,
      constraints,
    });

    return NextResponse.json({ outline });
  } catch (error) {
    console.error("[/api/outline] Error:", error);
    return NextResponse.json(
      { error: "Failed to generate outline" },
      { status: 500 },
    );
  }
}
