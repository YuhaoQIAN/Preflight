/**
 * PPTX Adapter — OpenXML-based generation
 *
 * Strategy: Clone the .potx template ZIP, remove guidance slides,
 * generate new slide XML from SlidesArtifact, update all references.
 *
 * This preserves 100% of: slide masters, EY logo, footer, date,
 * page numbers, theme colors, theme fonts, and layout backgrounds.
 */

import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import type { GeneratedSlide, SlideBlock } from "@/src/core/deliverables/slides";
import type { TemplateProfile } from "@/src/core/templates/types";
import type { PPTXGenerationOptions, PPTXGenerationResult, PPTXAdapter } from "@/src/adapters/pptx/types";
import { resolveLayoutIndex } from "@/src/adapters/pptx/layoutMap";
import { repoRoot } from "@/src/repoRoot";

// ─── XML Helpers ───────────────────────────────────────────────────

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function makeRunXml(text: string, lang = "en-US", bold = false): string {
  const boldAttr = bold ? ' b="1"' : "";
  return `<a:r><a:rPr lang="${lang}" dirty="0"${boldAttr}/><a:t>${escapeXml(text)}</a:t></a:r>`;
}

function makeParagraphXml(text: string, lang = "en-US", bold = false): string {
  return `<a:p>${makeRunXml(text, lang, bold)}</a:p>`;
}

function makeBulletParagraphXml(text: string, level = 0, lang = "en-US"): string {
  return `<a:p><a:pPr lvl="${level}"/><a:r><a:rPr lang="${lang}" dirty="0"/><a:t>${escapeXml(text)}</a:t></a:r></a:p>`;
}

function makeEmptyParagraphXml(): string {
  return `<a:p><a:endParaRPr lang="en-US" dirty="0"/></a:p>`;
}

// ─── Slide XML Generation ──────────────────────────────────────────

/**
 * Build the txBody content for a title placeholder.
 */
function buildTitleBody(title: string): string {
  return `<a:bodyPr/><a:lstStyle/>${makeParagraphXml(title, "en-US", false)}`;
}

/**
 * Build the txBody content for a body/content placeholder from slide blocks.
 */
function buildContentBody(blocks: SlideBlock[]): string {
  const paragraphs: string[] = [];

  for (const block of blocks) {
    switch (block.blockType) {
      case "text":
        paragraphs.push(makeParagraphXml(block.content));
        break;

      case "bullets":
        if (block.bulletItems && block.bulletItems.length > 0) {
          for (const item of block.bulletItems) {
            paragraphs.push(makeBulletParagraphXml(item));
          }
        } else if (block.content) {
          paragraphs.push(makeParagraphXml(block.content));
        }
        break;

      case "keyNumbers":
        if (block.keyNumbers) {
          for (const kn of block.keyNumbers) {
            paragraphs.push(makeParagraphXml(`${kn.value} — ${kn.label}`, "en-US", true));
          }
        }
        break;

      case "quote":
        paragraphs.push(makeParagraphXml(`"${block.content}"`));
        break;

      default:
        if (block.content) {
          paragraphs.push(makeParagraphXml(block.content));
        }
        break;
    }
  }

  if (paragraphs.length === 0) {
    paragraphs.push(makeEmptyParagraphXml());
  }

  return `<a:bodyPr/><a:lstStyle/>${paragraphs.join("")}`;
}

/**
 * Build slide shape for a title placeholder.
 */
function buildTitleShape(id: number, title: string): string {
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(buildTitleBody(title))}</p:sp>`;
}

/**
 * Build slide shape for a subtitle placeholder.
 */
function buildSubTitleShape(id: number, text: string): string {
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Subtitle"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="subTitle" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(makeParagraphXml(text))}</p:sp>`;
}

/**
 * Build slide shape for a body/content placeholder.
 */
function buildContentShape(id: number, blocks: SlideBlock[], idx = 1): string {
  const idxAttr = idx > 1 ? ` idx="${idx}"` : "";
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Content Placeholder"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph${idxAttr}/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(buildContentBody(blocks))}</p:sp>`;
}

function buildTxBodyWrap(inner: string): string {
  return `<p:txBody>${inner}</p:txBody>`;
}

/**
 * Build notes slide XML for speaker notes.
 */
function buildNotesSlideXml(notesText: string): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${makeEmptyParagraphXml()}</p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(makeParagraphXml(notesText))}</p:txBody></p:sp></p:spTree></p:cSld></p:notes>`;
}

/**
 * Build a complete slide XML document.
 */
function buildSlideXml(slide: GeneratedSlide, allBlocks: SlideBlock[][]): string {
  const shapes: string[] = [];
  let nextId = 2;

  // Determine what content the slide has
  const layoutFamily = slide.layoutFamily.toLowerCase();
  const isTitleSlide = layoutFamily.includes("title slide");
  const isKeyStatement = layoutFamily.includes("key statement");
  const isSectionHeader = layoutFamily.includes("section header");

  // Title shape
  if (!isKeyStatement) {
    shapes.push(buildTitleShape(nextId++, slide.title));
  }

  if (isTitleSlide) {
    // Title Slide: title + subtitle + body (keyMessage)
    if (slide.keyMessage) {
      shapes.push(buildSubTitleShape(nextId++, slide.keyMessage));
    }
    // Body content (extra info)
    const contentBlocks = allBlocks.flat();
    if (contentBlocks.length > 0) {
      const bodyText = contentBlocks.map(b => b.content).filter(Boolean).join(" ");
      if (bodyText) {
        const bodyShape = `<p:sp><p:nvSpPr><p:cNvPr id="${nextId}" name="Body"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="10"/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(makeParagraphXml(bodyText))}</p:txBody></p:sp>`;
        shapes.push(bodyShape);
        nextId++;
      }
    }
  } else if (isKeyStatement) {
    // Key Statement: only body placeholder (big statement text)
    const statementText = slide.keyMessage || slide.blocks[0]?.content || slide.title;
    const bodyShape = `<p:sp><p:nvSpPr><p:cNvPr id="${nextId}" name="Statement"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="13"/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(makeParagraphXml(statementText, "en-US", true))}</p:txBody></p:sp>`;
    shapes.push(bodyShape);
    nextId++;
  } else if (isSectionHeader) {
    // Section Header: title + body (description)
    if (slide.keyMessage) {
      const descShape = `<p:sp><p:nvSpPr><p:cNvPr id="${nextId}" name="Description"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="13"/></p:nvPr></p:nvSpPr><p:spPr/>${buildTxBodyWrap(makeParagraphXml(slide.keyMessage))}</p:txBody></p:sp>`;
      shapes.push(descShape);
      nextId++;
    }
  } else {
    // Standard content layouts: title + body placeholder(s)
    if (allBlocks.length === 1) {
      // Single content area
      shapes.push(buildContentShape(nextId++, allBlocks[0]));
    } else if (allBlocks.length >= 2) {
      // Multi-content: distribute blocks across body placeholders
      shapes.push(buildContentShape(nextId++, allBlocks[0], 15));
      shapes.push(buildContentShape(nextId++, allBlocks[1], 16));
      if (allBlocks.length >= 3) {
        shapes.push(buildContentShape(nextId++, allBlocks[2], 13));
      }
      if (allBlocks.length >= 4) {
        shapes.push(buildContentShape(nextId++, allBlocks[3], 14));
      }
    } else {
      // No blocks — use keyMessage as content
      const fallbackBlocks: SlideBlock[] = slide.keyMessage
        ? [{ blockType: "text", content: slide.keyMessage }]
        : [{ blockType: "text", content: "" }];
      shapes.push(buildContentShape(nextId++, fallbackBlocks));
    }
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${shapes.join("")}</p:spTree></p:cSld></p:sld>`;
}

// ─── Block Distribution ────────────────────────────────────────────

/**
 * Distribute slide blocks into content columns based on layout family.
 * Returns an array of block arrays (one per content area).
 */
function distributeBlocks(slide: GeneratedSlide): SlideBlock[][] {
  const family = slide.layoutFamily.toLowerCase();
  const blocks = slide.blocks;

  if (blocks.length === 0) return [[]];

  if (family.includes("two content")) {
    const mid = Math.ceil(blocks.length / 2);
    return [blocks.slice(0, mid), blocks.slice(mid)];
  }

  if (family.includes("three content")) {
    const third = Math.ceil(blocks.length / 3);
    return [blocks.slice(0, third), blocks.slice(third, third * 2), blocks.slice(third * 2)];
  }

  if (family.includes("four content")) {
    const quarter = Math.ceil(blocks.length / 4);
    return [
      blocks.slice(0, quarter),
      blocks.slice(quarter, quarter * 2),
      blocks.slice(quarter * 2, quarter * 3),
      blocks.slice(quarter * 3),
    ];
  }

  // Default: all blocks in one content area
  return [blocks];
}

// ─── Main Adapter ──────────────────────────────────────────────────

/**
 * Resolve the .potx source file path to an absolute filesystem path.
 */
function resolveTemplatePath(templateProfile: TemplateProfile): string {
  // sourceAssetPath is relative to the Preflight monorepo root (which holds
  // private-assets/), not to process.cwd() (the web app runs from <root>/web).
  return path.resolve(/*turbopackIgnore: true*/ repoRoot, templateProfile.sourceAssetPath);
}

/**
 * Generate a .pptx file from a SlidesArtifact using the OpenXML approach.
 */
export async function generatePptx(
  options: PPTXGenerationOptions,
): Promise<PPTXGenerationResult> {
  const { artifact, templateProfile, outputDir, outputName } = options;
  const warnings: string[] = [];

  // 1. Read the source .potx
  const templatePath = resolveTemplatePath(templateProfile);
  const templateBuffer = await readFile(templatePath);
  const zip = await JSZip.loadAsync(templateBuffer);

  // 2. Determine theme
  const theme: "light" | "dark" = artifact.theme === "dark" ? "dark" : "light";

  // 3. Remove ALL existing slides (guidance slides)
  const existingSlides = Object.keys(zip.files).filter(
    (f) => f.startsWith("ppt/slides/slide") && f.endsWith(".xml"),
  );
  for (const s of existingSlides) {
    zip.remove(s);
  }
  // Remove existing slide rels
  const existingSlideRels = Object.keys(zip.files).filter(
    (f) => f.startsWith("ppt/slides/_rels/slide") && f.endsWith(".xml.rels"),
  );
  for (const r of existingSlideRels) {
    zip.remove(r);
  }
  // Remove existing notes slides
  const existingNotes = Object.keys(zip.files).filter(
    (f) => f.startsWith("ppt/notesSlides/"),
  );
  for (const n of existingNotes) {
    zip.remove(n);
  }

  // 4. Parse existing presentation.xml.rels to find max rId and slide layout count
  const presRelsXml = await zip.file("ppt/_rels/presentation.xml.rels")?.async("string");
  if (!presRelsXml) throw new Error("Missing ppt/_rels/presentation.xml.rels in template");

  // Extract all existing rIds and their targets
  const relRegex = /<Relationship\s+Id="rId(\d+)"\s+Type="([^"]+)"\s+Target="([^"]+)"\s*\/>/g;
  const existingRels: Array<{ id: number; type: string; target: string }> = [];
  let relMatch;
  while ((relMatch = relRegex.exec(presRelsXml)) !== null) {
    existingRels.push({
      id: parseInt(relMatch[1], 10),
      type: relMatch[2],
      target: relMatch[3],
    });
  }

  // Filter out old slide relationships
  const nonSlideRels = existingRels.filter(
    (r) => !r.type.includes("/slide"),
  );
  const maxNonSlideRId = Math.max(...nonSlideRels.map((r) => r.id), 0);

  // 5. Generate new slides
  const slides = artifact.slides;
  const slideRels: Array<{ rId: number; slideNum: number; notesRId?: number; notesNum?: number; layoutFileNum: number }> = [];

  // Layout file number = layoutIndex + 1 (1-based)
  const layoutCount = Object.keys(zip.files).filter(
    (f) => f.startsWith("ppt/slideLayouts/slideLayout") && f.endsWith(".xml"),
  ).length;

  let currentRId = maxNonSlideRId + 1;

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const slideNum = i + 1;

    // Resolve layout index
    const layoutIndex = resolveLayoutIndex(slide.layoutFamily, theme);
    const layoutFileNum = Math.min(layoutIndex + 1, layoutCount); // clamp to available

    if (layoutIndex >= layoutCount) {
      warnings.push(`Slide ${slideNum}: layout "${slide.layoutFamily}" index ${layoutIndex} exceeds available layouts (${layoutCount}), using layout ${layoutFileNum}`);
    }

    // Build slide XML
    const blockGroups = distributeBlocks(slide);
    const slideXml = buildSlideXml(slide, blockGroups);
    zip.file(`ppt/slides/slide${slideNum}.xml`, slideXml);

    // Build slide rels (link to layout + optional notes)
    const slideRelParts: string[] = [
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout${layoutFileNum}.xml"/>`,
    ];

    let notesRId: number | undefined;
    let notesNum: number | undefined;

    // Add notes slide if speaker notes exist
    if (slide.speakerNotes && slide.speakerNotes.trim().length > 0) {
      notesNum = slideNum;
      notesRId = currentRId + 1000; // Use high rId to avoid collision
      currentRId++;

      // Create notes slide XML
      const notesXml = buildNotesSlideXml(slide.speakerNotes);
      zip.file(`ppt/notesSlides/notesSlide${notesNum}.xml`, notesXml);

      // Notes slide rels (link to slide + notesMaster)
      const notesRelXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide${slideNum}.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="../notesMasters/notesMaster1.xml"/></Relationships>`;
      zip.file(`ppt/notesSlides/_rels/notesSlide${notesNum}.xml.rels`, notesRelXml);

      slideRelParts.push(
        `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide${notesNum}.xml"/>`,
      );
    }

    // Write slide rels
    const slideRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${slideRelParts.join("")}</Relationships>`;
    zip.file(`ppt/slides/_rels/slide${slideNum}.xml.rels`, slideRelsXml);

    slideRels.push({
      rId: currentRId,
      slideNum,
      notesRId,
      notesNum,
      layoutFileNum,
    });
    currentRId++;
  }

  // 6. Update presentation.xml.rels — remove old slide rels, add new ones
  const newPresRels = nonSlideRels
    .map((r) => `<Relationship Id="rId${r.id}" Type="${r.type}" Target="${r.target}"/>`)
    .join("");
  const slideRelsXml = slideRels
    .map((sr) => `<Relationship Id="rId${sr.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${sr.slideNum}.xml"/>`)
    .join("");

  const updatedPresRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${newPresRels}${slideRelsXml}</Relationships>`;
  zip.file("ppt/_rels/presentation.xml.rels", updatedPresRels);

  // 7. Update presentation.xml — replace sldIdLst
  let presXml = await zip.file("ppt/presentation.xml")?.async("string");
  if (!presXml) throw new Error("Missing ppt/presentation.xml in template");

  // Build new sldIdLst
  const sldIdEntries = slideRels.map((sr, i) => {
    const id = 256 + i; // unique IDs starting from 256
    return `<p:sldId id="${id}" r:id="rId${sr.rId}"/>`;
  }).join("");

  // Replace existing sldIdLst
  presXml = presXml.replace(
    /<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/,
    `<p:sldIdLst>${sldIdEntries}</p:sldIdLst>`,
  );
  zip.file("ppt/presentation.xml", presXml);

  // 8. Update [Content_Types].xml — change template to presentation + add slide overrides
  let contentTypes = await zip.file("[Content_Types].xml")?.async("string");
  if (!contentTypes) throw new Error("Missing [Content_Types].xml in template");

  // Change presentationml.template.main+xml to presentationml.presentation.main+xml
  contentTypes = contentTypes.replace(
    /presentationml\.template\.main\+xml/g,
    "presentationml.presentation.main+xml",
  );

  // Remove old slide overrides
  contentTypes = contentTypes.replace(
    /<Override[^>]*ppt\/slides\/slide[^"]*"[^>]*\/>/g,
    "",
  );
  // Remove old notesSlide overrides
  contentTypes = contentTypes.replace(
    /<Override[^>]*ppt\/notesSlides[^"]*"[^>]*\/>/g,
    "",
  );

  // Add new slide overrides
  const slideOverrides = slideRels.map(
    (sr) => `<Override PartName="/ppt/slides/slide${sr.slideNum}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`,
  ).join("");
  const notesOverrides = slideRels
    .filter((sr) => sr.notesNum !== undefined)
    .map(
      (sr) => `<Override PartName="/ppt/notesSlides/notesSlide${sr.notesNum}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>`,
    ).join("");

  contentTypes = contentTypes.replace(
    "</Types>",
    `${slideOverrides}${notesOverrides}</Types>`,
  );
  zip.file("[Content_Types].xml", contentTypes);

  // 9. Generate .pptx buffer
  const pptxBuffer = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  // 10. Write to disk
  await mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, `${outputName}.pptx`);
  await writeFile(outputPath, pptxBuffer);

  const fileSizeBytes = pptxBuffer.length;

  return {
    filePath: outputPath,
    fileSizeBytes,
    slideCount: slides.length,
    warnings,
  };
}

// ─── Adapter Implementation ────────────────────────────────────────

export const pptxAdapter: PPTXAdapter = {
  async generate(options: PPTXGenerationOptions): Promise<PPTXGenerationResult> {
    return generatePptx(options);
  },

  async verifySourceIntegrity(templateProfile: TemplateProfile): Promise<boolean> {
    if (!templateProfile.sourceHash) return false;

    const templatePath = resolveTemplatePath(templateProfile);
    try {
      await stat(templatePath);
    } catch {
      return false;
    }

    const { verifyTemplateIntegrity } = await import("@/src/core/templates/templateSystem");
    const result = await verifyTemplateIntegrity(templatePath, templateProfile.sourceHash);
    return result.valid;
  },
};
