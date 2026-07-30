/**
 * POST /api/validate
 *
 * Run the policy validation pipeline on an existing artifact.
 * Returns the validation report.
 */

import { NextResponse } from "next/server";
import { runPolicyPipeline } from "@/src/core/policies/pipeline";
import "@/src/core/policies/register";
import type { GeneratedArtifact, MissingField } from "@/src/core/project/types";
import type { ArtifactOutline } from "@/src/core/outlines/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      artifact,
      outline,
      missingFields,
      organizationProfileId,
      locale,
    } = body as {
      artifact: GeneratedArtifact;
      outline?: ArtifactOutline;
      missingFields?: MissingField[];
      organizationProfileId?: string;
      locale?: string;
    };

    if (!artifact) {
      return NextResponse.json(
        { error: "artifact is required" },
        { status: 400 },
      );
    }

    const validation = runPolicyPipeline(
      artifact,
      outline ?? null,
      missingFields ?? [],
      organizationProfileId ?? "ey",
      locale,
    );

    return NextResponse.json({ validation });
  } catch (error) {
    console.error("[/api/validate] Error:", error);
    return NextResponse.json(
      { error: "Failed to run validation" },
      { status: 500 },
    );
  }
}
