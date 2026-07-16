/**
 * Quick inspection of .potx relationship files for PPTX generation.
 */
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import path from "node:path";

async function inspectRels(filePath: string, label: string) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`  ${label}`);
  console.log(`${"=".repeat(50)}`);

  const zip = await JSZip.loadAsync(await readFile(filePath));

  // Content types
  const ct = await zip.file("[Content_Types].xml")?.async("string");
  if (ct) {
    console.log("\n--- [Content_Types].xml ---");
    console.log(ct.substring(0, 2000));
  }

  // Presentation rels
  const presRels = await zip.file("ppt/_rels/presentation.xml.rels")?.async("string");
  if (presRels) {
    console.log("\n--- ppt/_rels/presentation.xml.rels ---");
    console.log(presRels.substring(0, 3000));
  }

  // Presentation XML (sldIdLst + sldMasterIdLst + sldSz)
  const presXml = await zip.file("ppt/presentation.xml")?.async("string");
  if (presXml) {
    console.log("\n--- ppt/presentation.xml (key sections) ---");
    const masterIds = presXml.match(/<p:sldMasterIdLst>[\s\S]*?<\/p:sldMasterIdLst>/);
    if (masterIds) console.log(masterIds[0]);
    const sldSz = presXml.match(/<p:sldSz[^/]*\/>/);
    if (sldSz) console.log(sldSz[0]);
    const sldIdLst = presXml.match(/<p:sldIdLst[\s\S]*?<\/p:sldIdLst>/);
    if (sldIdLst) console.log(sldIdLst[0]);
    else console.log("No sldIdLst (empty template)");
  }

  // First slideLayout rels (to understand layout-to-master linkage)
  for (let i = 0; i < 5; i++) {
    const relPath = `ppt/slideLayouts/_rels/slideLayout${i + 1}.xml.rels`;
    const rels = await zip.file(relPath)?.async("string");
    if (rels) {
      console.log(`\n--- ${relPath} ---`);
      console.log(rels);
    }
  }

  // Sample slide layout XML (layout 0 = "Title and Content")
  const layout0 = await zip.file("ppt/slideLayouts/slideLayout1.xml")?.async("string");
  if (layout0) {
    console.log("\n--- slideLayout1.xml (first 2000 chars) ---");
    console.log(layout0.substring(0, 2000));
  }

  // Check for existing slides
  const existingSlides = Object.keys(zip.files).filter(f => f.startsWith("ppt/slides/slide") && f.endsWith(".xml"));
  console.log(`\nExisting slides: ${existingSlides.length}`);
  if (existingSlides.length > 0) {
    console.log(existingSlides.join(", "));
    const slide1 = await zip.file(existingSlides[0])?.async("string");
    if (slide1) {
      console.log(`\n--- ${existingSlides[0]} (first 1500 chars) ---`);
      console.log(slide1.substring(0, 1500));
    }
    // Slide rels
    const slideRelPath = existingSlides[0].replace("ppt/slides/", "ppt/slides/_rels/") + ".rels";
    const slideRels = await zip.file(slideRelPath)?.async("string");
    if (slideRels) {
      console.log(`\n--- ${slideRelPath} ---`);
      console.log(slideRels);
    }
  }
}

const base = path.resolve("private-assets/templates/ey/slides");
async function main() {
  await inspectRels(path.join(base, "dark/EY_Global_Dark_v2.5.potx"), "Dark v2.5");
}
main().catch(console.error);
