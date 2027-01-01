import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

/** A few letters that change as soon as one of the prints does. */
function editionOfPrints() {
  const folder = new URL("public/art/prints/", import.meta.url);
  const hash = createHash("sha256");
  for (const file of readdirSync(folder).sort()) {
    hash.update(readFileSync(new URL(file, folder)));
  }
  return hash.digest("hex").slice(0, 8);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // Part of every print's address. Without it, somebody who was here yesterday
    // could see the old print on the wall and the new one in its room.
    EDITION_OF_PRINTS: editionOfPrints(),
  },
  images: {
    // AVIF first where the browser takes it, WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        // The frames and prints rarely change, so a browser can keep them for a
        // day and look for a newer one in the background after that.
        source: "/art/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
