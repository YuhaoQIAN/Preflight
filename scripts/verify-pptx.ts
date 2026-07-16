/**
 * Verify generated PPTX files are valid OOXML packages.
 */
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";

async function verifyPptx(filePath: string, label: string) {
  console.log(`\n=== ${label} ===`);
  
  const stats = await stat(filePath);
  console.log(`File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

  const buffer = await readFile(filePath);
  const zip = await JSZip.loadAsync(buffer);

  // Check key files exist
  const files = Object.keys(zip.files);
  const presXml = files.find(f => f === "ppt/presentation.xml");
  const contentTypes = files.find(f => f === "[Content_Types].xml");
  const slides = files.filter(f => f.startsWith("ppt/slides/slide") && f.endsWith(".xml"));
  const slideLayouts = files.filter(f => f.startsWith("ppt/slideLayouts/") && f.endsWith(".xml"));
  const slideMasters = files.filter(f => f.startsWith("ppt/slideMasters/") && f.endsWith(".xml"));
  const themes = files.filter(f => f.startsWith("ppt/theme/") && f.endsWith(".xml"));
  const notes = files.filter(f => f.startsWith("ppt/notesSlides/") && f.endsWith(".xml"));
  const media = files.filter(f => f.startsWith("ppt/media/"));

  console.log(`presentation.xml: ${presXml ? "YES" : "MISSING"}`);
  console.log(`[Content_Types].xml: ${contentTypes ? "YES" : "MISSING"}`);
  console.log(`Slides: ${slides.length}`);
  console.log(`Slide layouts: ${slideLayouts.length}`);
  console.log(`Slide masters: ${slideMasters.length}`);
  console.log(`Themes: ${themes.length}`);
  console.log(`Notes slides: ${notes.length}`);
  console.log(`Media files: ${media.length}`);

  // Check content type is presentation (not template)
  const ct = await zip.file("[Content_Types].xml")?.async("string");
  if (ct) {
    const isPresentation = ct.includes("presentationml.presentation.main+xml");
    const isTemplate = ct.includes("presentationml.template.main+xml");
    console.log(`Content type = presentation: ${isPresentation ? "YES" : "NO"}`);
    console.log(`Content type = template: ${isTemplate ? "YES (ERROR!)" : "NO (correct)"}`);
  }

  // Check presentation.xml has correct slide count
  const pres = await zip.file("ppt/presentation.xml")?.async("string");
  if (pres) {
    const sldIdMatches = pres.match(/<p:sldId\s/g);
    console.log(`sldId entries in presentation.xml: ${sldIdMatches?.length ?? 0}`);
  }

  // Check slide 1 XML is valid
  if (slides.length > 0) {
    const slide1 = await zip.file(slides[0])?.async("string");
    if (slide1) {
      const hasTitle = slide1.includes('type="title"');
      const hasBody = slide1.includes('type="body"') || slide1.includes("p:ph idx=");
      console.log(`Slide 1 has title placeholder: ${hasTitle}`);
      console.log(`Slide 1 has body/content placeholder: ${hasBody}`);
    }
  }

  // Check slide rels point to correct layouts
  const slideRels = files.filter(f => f.startsWith("ppt/slides/_rels/") && f.endsWith(".xml.rels"));
  console.log(`Slide rels files: ${slideRels.length}`);
  if (slideRels.length > 0) {
    const rel1 = await zip.file(slideRels[0])?.async("string");
    if (rel1) {
      const layoutRef = rel1.match(/Target="..\/slideLayouts\/slideLayout(\d+)\.xml"/);
      console.log(`Slide 1 -> slideLayout${layoutRef?.[1] ?? "?"}.xml`);
    }
  }

  console.log(`\nVERDICT: ${slides.length > 0 && !ct?.includes("template.main") ? "VALID PPTX" : "ISSUES FOUND"}`);
}

async function main() {
  const genDir = path.resolve("generated");
  await verifyPptx(path.join(genDir, "test-dark-deck.pptx"), "Dark Template PPTX");
  await verifyPptx(path.join(genDir, "test-light-deck.pptx"), "Light Template PPTX");
}

main().catch(console.error);
