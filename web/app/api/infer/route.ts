/**
 * POST /api/infer
 *
 * Infer artifact family and scenario from raw user input.
 * Uses the mock AI provider for now.
 */

import { NextResponse } from "next/server";
import { mockAIProvider } from "@/src/adapters/ai/mockProvider";
import type { ArtifactRequest } from "@/src/core/project/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { rawInput, family, scenario, audience, language, tone } = body;

    if (!rawInput || typeof rawInput !== "string") {
      return NextResponse.json(
        { error: "rawInput is required and must be a string" },
        { status: 400 },
      );
    }

    const input: ArtifactRequest = {
      id: `req-${Date.now()}`,
      family,
      scenario,
      rawInput,
      uploadedAssets: [],
      audience,
      language,
      tone,
      organizationProfileId: "ey",
    };

    const inference = await mockAIProvider.inferRequest(input);

    return NextResponse.json({ inference });
  } catch (error) {
    console.error("[/api/infer] Error:", error);
    return NextResponse.json(
      { error: "Failed to infer request" },
      { status: 500 },
    );
  }
}
