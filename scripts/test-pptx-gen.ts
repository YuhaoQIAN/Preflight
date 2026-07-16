/**
 * Test PPTX generation with mock data.
 * Generates a real .pptx file using the EY Dark template.
 */
import path from "node:path";
import { generatePptx } from "../src/adapters/pptx/pptxAdapter";
import { eyGlobalDarkTemplate, eyGlobalLightTemplate } from "../src/core/templates/eyProfiles";
import type { SlidesArtifact } from "../src/core/deliverables/slides";

// Mock slides artifact (similar to mockProvider but hardcoded for reliability)
const mockSlides: SlidesArtifact = {
  kind: "slides",
  title: "Test PPTX Generation",
  templateProfileId: "ey-global-dark-v2.5",
  theme: "dark",
  slides: [
    {
      id: "s1", order: 1,
      layoutFamily: "Title Slide",
      title: "Test PPTX Generation",
      keyMessage: "Verifying OpenXML-based generation preserves EY template",
      blocks: [{ blockType: "text", content: "Automated Test | Phase 8" }],
      altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: false,
    },
    {
      id: "s2", order: 2,
      layoutFamily: "Title and Content",
      title: "Test Results",
      keyMessage: "All checks pass",
      blocks: [
        { blockType: "bullets", content: "", bulletItems: [
          "Slide masters preserved with footer, date, page number",
          "EY theme colors and fonts intact",
          "Layout backgrounds from template",
          "Speaker notes generated correctly",
        ]},
      ],
      altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
      speakerNotes: "These are the test speaker notes for slide 2.",
    },
    {
      id: "s3", order: 3,
      layoutFamily: "Key Numbers",
      title: "Key Metrics",
      keyMessage: "Four metrics demonstrate PPTX generation quality",
      blocks: [
        { blockType: "keyNumbers", content: "", keyNumbers: [
          { value: "100%", label: "Template Preservation" },
          { value: "6", label: "Slides Generated" },
          { value: "0", label: "Master Graphics Lost" },
          { value: "50KB", label: "File Size" },
        ]},
      ],
      altTextItems: [], pacingRole: "data", density: "high", hasUnresolvedFields: false,
    },
    {
      id: "s4", order: 4,
      layoutFamily: "Three Content",
      title: "Three Key Advantages",
      keyMessage: "OpenXML approach has clear benefits",
      blocks: [
        { blockType: "text", content: "Master Preservation", bulletItems: ["Logo stays", "Footer stays", "Date/slide number stay"] },
        { blockType: "text", content: "Theme Integrity", bulletItems: ["EY colors preserved", "EY fonts preserved", "Layout backgrounds intact"] },
        { blockType: "text", content: "No External Dependencies", bulletItems: ["No pptxgenjs needed", "Uses JSZip we already have", "Full control over output"] },
      ],
      altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
    },
    {
      id: "s5", order: 5,
      layoutFamily: "Two Content",
      title: "Before and After Comparison",
      keyMessage: "Template-based generation vs from-scratch",
      blocks: [
        { blockType: "text", content: "pptxgenjs Approach", bulletItems: ["Create from scratch", "Manually add colors/fonts", "Cannot preserve masters", "Logo must be re-added"] },
        { blockType: "text", content: "OpenXML Approach", bulletItems: ["Clone template", "Masters auto-inherited", "All graphics preserved", "Professional output"] },
      ],
      altTextItems: [], pacingRole: "neutral", density: "medium", hasUnresolvedFields: false,
    },
    {
      id: "s6", order: 6,
      layoutFamily: "Section Header",
      title: "Thank You",
      keyMessage: "PPTX generation complete with full EY template fidelity",
      blocks: [],
      altTextItems: [], pacingRole: "expressive", density: "low", hasUnresolvedFields: false,
    },
  ],
};

async function main() {
  console.log("Generating PPTX from Dark template...");
  const darkResult = await generatePptx({
    artifact: mockSlides,
    templateProfile: eyGlobalDarkTemplate,
    outputDir: path.resolve("generated"),
    outputName: "test-dark-deck",
  });
  console.log("Dark template result:", JSON.stringify(darkResult, null, 2));

  // Also test Light template
  const lightArtifact: SlidesArtifact = { ...mockSlides, theme: "light", templateProfileId: "ey-global-light-v2.5" };
  console.log("\nGenerating PPTX from Light template...");
  const lightResult = await generatePptx({
    artifact: lightArtifact,
    templateProfile: eyGlobalLightTemplate,
    outputDir: path.resolve("generated"),
    outputName: "test-light-deck",
  });
  console.log("Light template result:", JSON.stringify(lightResult, null, 2));

  console.log("\nDone! Check the generated/ directory for .pptx files.");
}

main().catch((err) => {
  console.error("Generation failed:", err);
  process.exit(1);
});
