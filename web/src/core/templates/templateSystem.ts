/**
 * Template System
 *
 * Core template operations:
 * - .potx integrity verification (SHA-256)
 * - Layout extraction from .potx files
 * - Template registry implementation
 */

import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import type { TemplateProfile, TemplateRegistry, LayoutFamilyProfile } from "@/src/core/templates/types";
import type { ArtifactFamily } from "@/src/core/project/types";

// ─── Integrity Checker ─────────────────────────────────────────────

/**
 * Compute SHA-256 hash of a file.
 */
export async function computeFileHash(filePath: string): Promise<string> {
  const fileBuffer = await readFile(filePath);
  const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
  return hash.toUpperCase();
}

/**
 * Verify that a .potx file has not been modified by comparing its hash.
 */
export async function verifyTemplateIntegrity(
  filePath: string,
  expectedHash: string,
): Promise<{ valid: boolean; actualHash: string; expectedHash: string }> {
  const actualHash = await computeFileHash(filePath);
  return {
    valid: actualHash === expectedHash.toUpperCase(),
    actualHash,
    expectedHash: expectedHash.toUpperCase(),
  };
}

// ─── Layout Reader ─────────────────────────────────────────────────

export interface PotxLayoutInfo {
  /** Layout name from the .potx */
  name: string;
  /** Layout index (0-based) */
  index: number;
  /** XML file path within the .potx */
  xmlPath: string;
  /** Number of placeholders found */
  placeholderCount: number;
}

/**
 * Read slide layouts from a .potx file.
 * .potx files are ZIP archives containing Office Open XML content.
 */
export async function readPotxLayouts(filePath: string): Promise<PotxLayoutInfo[]> {
  const fileBuffer = await readFile(filePath);
  const zip = await JSZip.loadAsync(fileBuffer);

  const layouts: PotxLayoutInfo[] = [];
  const layoutDir = "ppt/slideLayouts/";

  // Find all slideLayout XML files
  const layoutFiles = Object.keys(zip.files)
    .filter((path) => path.startsWith(layoutDir) && path.endsWith(".xml"))
    .sort();

  for (let i = 0; i < layoutFiles.length; i++) {
    const xmlPath = layoutFiles[i];
    const xmlContent = await zip.file(xmlPath)?.async("string");

    if (!xmlContent) continue;

    // Extract layout name from cSld name attribute
    const nameMatch = xmlContent.match(/cSld\s+name="([^"]+)"/);
    const name = nameMatch?.[1] ?? `Layout ${i}`;

    // Count placeholders (sp elements with ph tags)
    const placeholderMatches = xmlContent.match(/<p:ph\s/g);
    const placeholderCount = placeholderMatches?.length ?? 0;

    layouts.push({
      name,
      index: i,
      xmlPath,
      placeholderCount,
    });
  }

  return layouts;
}

/**
 * Convert raw .potx layout info to LayoutFamilyProfile objects.
 * This is a heuristic mapping — actual layout capabilities may differ.
 */
export function mapLayoutsToProfiles(
  potxLayouts: PotxLayoutInfo[],
  excludedLayoutNames?: string[],
): LayoutFamilyProfile[] {
  const excluded = new Set((excludedLayoutNames ?? []).map((n) => n.toLowerCase()));

  return potxLayouts
    .filter((layout) => !excluded.has(layout.name.toLowerCase()))
    .map((layout, index) => {
      // Heuristic density estimation based on placeholder count
      const density: LayoutFamilyProfile["density"] =
        layout.placeholderCount <= 3 ? "low" : layout.placeholderCount <= 6 ? "medium" : "high";

      // Heuristic background type based on name
      const nameLower = layout.name.toLowerCase();
      let background: LayoutFamilyProfile["background"] = "solid-white";
      if (nameLower.includes("dark") || nameLower.includes("black")) {
        background = "solid-dark";
      } else if (nameLower.includes("spectrum") || nameLower.includes("color")) {
        background = "spectrum-frame";
      } else if (nameLower.includes("gradient")) {
        background = "gradient";
      }

      return {
        family: layout.name,
        sourceLayoutId: `layout-${index}`,
        maxBlocks: Math.max(layout.placeholderCount - 1, 1), // minus title placeholder
        density,
        background,
        yellowHighlightLimit: background === "spectrum-frame" ? 1 : 0,
        supportsImages: nameLower.includes("image") || nameLower.includes("photo") || nameLower.includes("two content"),
        requiresUniqueTitle: true,
        allowAdvancedTextColor: false,
        accessibility: {
          colorCannotBeSoleSignal: true,
          requiresReadingOrderCheck: true,
        },
        status: "supported" as const,
      };
    });
}

// ─── Template Registry Implementation ──────────────────────────────

/**
 * In-memory template registry.
 * Holds all registered template profiles and provides query methods.
 */
export class InMemoryTemplateRegistry implements TemplateRegistry {
  private profiles: Map<string, TemplateProfile> = new Map();

  register(profile: TemplateProfile): void {
    this.profiles.set(profile.id, profile);
  }

  getProfile(id: string): TemplateProfile | undefined {
    return this.profiles.get(id);
  }

  listByFamily(family: ArtifactFamily): TemplateProfile[] {
    return Array.from(this.profiles.values()).filter(
      (p) => p.artifactFamily === family,
    );
  }

  listActive(): TemplateProfile[] {
    return Array.from(this.profiles.values()).filter(
      (p) => p.status === "active",
    );
  }

  getLayoutFamilies(profileId: string): LayoutFamilyProfile[] {
    const profile = this.profiles.get(profileId);
    return profile?.layoutFamilies ?? [];
  }
}
