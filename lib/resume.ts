import { statSync } from "node:fs";
import path from "node:path";

/** The file in public/resume. */
const FILE = "Amna-Yahia-Software-Engineer.pdf";

/**
 * The resume download, or null when the file isn't there, so the site never
 * links to a missing PDF. This runs while the pages are built, never in the
 * browser.
 */
export function getResume() {
  const file = path.join(process.cwd(), "public", "resume", FILE);
  const stats = statSync(file, { throwIfNoEntry: false });
  if (!stats) return null;

  return {
    href: `/resume/${FILE}`,
    fileName: FILE,
    size: `PDF, ${Math.ceil(stats.size / 1024)} KB`,
  };
}
