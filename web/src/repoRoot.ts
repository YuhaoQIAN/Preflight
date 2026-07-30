/**
 * Repo root resolution for the Preflight monorepo.
 *
 * The Next.js app lives in `<root>/web`, while shared assets live at the
 * monorepo root: `private-assets/` (EY templates), `generated/` (exported
 * artifacts), `docs/`, `scripts/`, and `.qoder/` (skill pack).
 *
 * Server-side code must resolve those assets from the monorepo root, NOT from
 * `process.cwd()` (which is `<root>/web` when running `next dev/build/start`).
 * This helper walks up from cwd to the first directory containing both
 * `private-assets` and `.qoder`, so it stays correct regardless of cwd.
 */
import path from "node:path";
import { existsSync } from "node:fs";

function findRepoRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    if (
      existsSync(path.join(dir, "private-assets")) &&
      existsSync(path.join(dir, ".qoder"))
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  // Fallback: assume the app runs from <root>/web.
  return path.resolve(process.cwd(), "..");
}

/** Absolute path to the Preflight monorepo root. */
export const repoRoot = findRepoRoot();
