/**
 * Deep inspection of .potx template files.
 * Extracts: layout names, placeholder types, master info, theme, slide size.
 */
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import path from "node:path";

interface LayoutDetail {
  index: number;
  name: string;
  xmlPath: string;
  placeholders: PlaceholderInfo[];
  hasGraphicFrame: boolean;
  hasPicture: boolean;
  shapeCount: number;
}

interface PlaceholderInfo {
  type: string; // e.g. "title", "body", "pic", "ctrTitle"
  idx: string;
  hasTextBody: boolean;
}

interface MasterInfo {
  index: number;
  xmlPath: string;
  name: string;
  shapeCount: number;
  hasLogo: boolean;
  hasFooter: boolean;
  hasDate: boolean;
  hasSlideNumber: boolean;
}

async function inspectPotx(filePath: string, label: string) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`  INSPECTING: ${label}`);
  console.log(`${"=".repeat(60)}`);

  const fileBuffer = await readFile(filePath);
  const zip = await JSZip.loadAsync(fileBuffer);

  // List all files in the ZIP
  const allFiles = Object.keys(zip.files).sort();

  // --- Slide size from presentation.xml ---
  const presXml = await zip.file("ppt/presentation.xml")?.async("string");
  if (presXml) {
    const sldSzMatch = presXml.match(/<p:sldSz\s+([^>]+)/);
    if (sldSzMatch) {
      console.log(`\nSlide Size: ${sldSzMatch[1]}`);
    }
    // theme reference
    const themeMatch = presXml.match(/<p:sldMasterIdLst>([\s\S]*?)<\/p:sldMasterIdLst>/);
    if (themeMatch) {
      console.log(`Slide Masters: ${themeMatch[1].trim()}`);
    }
  }

  // --- Theme colors ---
  const themeFiles = allFiles.filter(f => f.startsWith("ppt/theme/") && f.endsWith(".xml"));
  for (const tf of themeFiles) {
    const themeXml = await zip.file(tf)?.async("string");
    if (!themeXml) continue;
    console.log(`\n--- Theme: ${tf} ---`);
    const colorScheme = themeXml.match(/<a:clrScheme\s+name="([^"]+)"/);
    if (colorScheme) console.log(`  Color Scheme: ${colorScheme[1]}`);
    const fontScheme = themeXml.match(/<a:fontScheme\s+name="([^"]+)"/);
    if (fontScheme) console.log(`  Font Scheme: ${fontScheme[1]}`);
    // Extract color values
    const colorEntries = themeXml.matchAll(/<a:(\w+) val="([0-9A-Fa-f]{6})"/g);
    const colors: string[] = [];
    for (const m of colorEntries) {
      colors.push(`${m[1]}=#${m[2]}`);
    }
    if (colors.length) console.log(`  Colors: ${colors.slice(0, 20).join(", ")}`);
  }

  // --- Slide Masters ---
  const masterFiles = allFiles
    .filter(f => f.startsWith("ppt/slideMasters/") && f.endsWith(".xml"))
    .sort();

  console.log(`\n--- Slide Masters (${masterFiles.length}) ---`);
  const masters: MasterInfo[] = [];
  for (let i = 0; i < masterFiles.length; i++) {
    const xmlPath = masterFiles[i];
    const xml = await zip.file(xmlPath)?.async("string");
    if (!xml) continue;

    const nameMatch = xml.match(/<p:cSld\b[^>]*>/);
    const shapeCount = (xml.match(/<p:sp>/g) || []).length;
    const picCount = (xml.match(/<p:pic>/g) || []).length;
    const hasFooter = xml.includes("ftr") || xml.includes("footer");
    const hasDate = xml.includes("dt") || xml.includes("date");
    const hasSlideNum = xml.includes("sldNum");
    const hasLogo = picCount > 0;

    const master: MasterInfo = {
      index: i,
      xmlPath,
      name: `Master ${i}`,
      shapeCount,
      hasLogo,
      hasFooter,
      hasDate,
      hasSlideNumber: hasSlideNum,
    };
    masters.push(master);
    console.log(`  Master ${i}: shapes=${shapeCount}, pics=${picCount}, footer=${hasFooter}, date=${hasDate}, sldNum=${hasSlideNum}`);
  }

  // --- Slide Layouts with placeholders ---
  const layoutFiles = allFiles
    .filter(f => f.startsWith("ppt/slideLayouts/") && f.endsWith(".xml"))
    .sort();

  console.log(`\n--- Slide Layouts (${layoutFiles.length}) ---`);
  const layouts: LayoutDetail[] = [];
  for (let i = 0; i < layoutFiles.length; i++) {
    const xmlPath = layoutFiles[i];
    const xml = await zip.file(xmlPath)?.async("string");
    if (!xml) continue;

    const nameMatch = xml.match(/cSld\s+name="([^"]+)"/);
    const name = nameMatch?.[1] ?? `Layout ${i}`;

    // Extract placeholders
    const phRegex = /<p:ph\s+([^>]*?)(?:\/>|>)/g;
    const placeholders: PlaceholderInfo[] = [];
    let phMatch;
    while ((phMatch = phRegex.exec(xml)) !== null) {
      const attrs = phMatch[1];
      const typeMatch = attrs.match(/type="([^"]+)"/);
      const idxMatch = attrs.match(/idx="([^"]+)"/);
      const type = typeMatch?.[1] ?? "body";
      const idx = idxMatch?.[1] ?? "0";
      placeholders.push({ type, idx, hasTextBody: false });
    }

    const shapeCount = (xml.match(/<p:sp>/g) || []).length;
    const hasPicture = xml.includes("<p:pic>") || xml.includes("pic:pic");
    const hasGraphicFrame = xml.includes("<p:graphicFrame");

    layouts.push({ index: i, name, xmlPath, placeholders, hasPicture, hasGraphicFrame, shapeCount });

    const phSummary = placeholders.map(p => `${p.type}[${p.idx}]`).join(", ") || "none";
    console.log(`  [${i}] "${name}" | ph: ${phSummary} | shapes: ${shapeCount} | pic: ${hasPicture} | gfx: ${hasGraphicFrame}`);
  }

  // --- Notes master ---
  const notesMaster = allFiles.filter(f => f.startsWith("ppt/notesMasters/"));
  console.log(`\nNotes Masters: ${notesMaster.length} files`);

  // --- Summary ---
  console.log(`\n=== SUMMARY ===`);
  console.log(`Total layouts: ${layouts.length}`);
  console.log(`Total masters: ${masters.length}`);

  // Group layouts by category
  const categories: Record<string, number> = {};
  for (const l of layouts) {
    const nameLower = l.name.toLowerCase();
    let cat = "other";
    if (nameLower.includes("title slide") || nameLower.includes("section") || nameLower.includes("key statement")) cat = "expressive";
    else if (nameLower.includes("title and content") || nameLower.includes("title only")) cat = "core";
    else if (nameLower.includes("two content") || nameLower.includes("three content") || nameLower.includes("four content")) cat = "multi-content";
    else if (nameLower.includes("content and image") || nameLower.includes("image")) cat = "image";
    else if (nameLower.includes("data") || nameLower.includes("chart") || nameLower.includes("table") || nameLower.includes("diagram")) cat = "data";
    else if (nameLower.includes("blank") || nameLower.includes("boilerplate") || nameLower.includes("team") || nameLower.includes("agenda")) cat = "excluded";
    else if (nameLower.includes("quote") || nameLower.includes("video") || nameLower.includes("contents")) cat = "special";
    categories[cat] = (categories[cat] || 0) + 1;
  }
  console.log(`Layout categories:`, JSON.stringify(categories, null, 2));
}

// Run
const baseDir = path.resolve("private-assets/templates/ey/slides");
const lightPath = path.join(baseDir, "light/EY_Global_Light_v2.5.potx");
const darkPath = path.join(baseDir, "dark/EY_Global_Dark_v2.5.potx");

async function main() {
  await inspectPotx(lightPath, "EY Light v2.5");
  await inspectPotx(darkPath, "EY Dark v2.5");
}

main().catch(console.error);
