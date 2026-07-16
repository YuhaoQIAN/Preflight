/**
 * Spike Test: Read .potx layouts
 * Run with: npx tsx scripts/spike-potx-layouts.ts
 */
import { readPotxLayouts } from "../src/core/templates/templateSystem";
import path from "node:path";

const lightPath = path.resolve("private-assets/templates/ey/slides/light/EY_Global_Light_v2.5.potx");
const darkPath = path.resolve("private-assets/templates/ey/slides/dark/EY_Global_Dark_v2.5.potx");

async function main() {
  console.log("=== Light Template Layouts ===");
  const lightLayouts = await readPotxLayouts(lightPath);
  for (const layout of lightLayouts) {
    console.log(`  [${layout.index}] ${layout.name} (${layout.placeholderCount} placeholders) — ${layout.xmlPath}`);
  }
  console.log(`Total: ${lightLayouts.length} layouts\n`);

  console.log("=== Dark Template Layouts ===");
  const darkLayouts = await readPotxLayouts(darkPath);
  for (const layout of darkLayouts) {
    console.log(`  [${layout.index}] ${layout.name} (${layout.placeholderCount} placeholders) — ${layout.xmlPath}`);
  }
  console.log(`Total: ${darkLayouts.length} layouts`);
}

main().catch(console.error);
