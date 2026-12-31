import { statSync } from "node:fs";
import path from "node:path";

/**
 * Resume downloads.
 *
 * The PDFs live in /public/resume. A version only shows up on the site if its
 * file is actually there, so a missing PDF can never turn into a dead link.
 * This runs on the server while the page is rendered (at build time for the
 * static build), never in the browser.
 */

type ResumeSource = {
  id: string;
  /** The role this version is written for. */
  label: string;
  /** File name inside /public/resume. */
  file: string;
};

const RESUME_DIR = "resume";

/** Order matters: the first one that exists is the primary download. */
const SOURCES: ResumeSource[] = [
  {
    id: "software-engineer",
    label: "Software Engineer",
    file: "Amna-Yahia-Software-Engineer.pdf",
  },
  {
    id: "ai-product-engineer",
    label: "AI Product Engineer",
    file: "Amna-Yahia-AI-Product-Engineer.pdf",
  },
];

export type Resume = {
  id: string;
  label: string;
  href: string;
  fileName: string;
  /** For example "PDF, 84 KB". */
  meta: string;
};

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function getResumes(): Resume[] {
  const dir = path.join(process.cwd(), "public", RESUME_DIR);

  return SOURCES.flatMap((source) => {
    const stats = statSync(path.join(dir, source.file), {
      throwIfNoEntry: false,
    });
    if (!stats?.isFile()) return [];

    return [
      {
        id: source.id,
        label: source.label,
        href: `/${RESUME_DIR}/${source.file}`,
        fileName: source.file,
        meta: `PDF, ${formatSize(stats.size)}`,
      },
    ];
  });
}
