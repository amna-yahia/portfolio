/**
 * Makes the finished prints in public/art/prints, in the widths that
 * data/drawings.ts asks for.
 *
 *   node scripts/make-prints.mjs             makes the ones that are missing
 *   node scripts/make-prints.mjs leopard     makes one drawing again
 *   node scripts/make-prints.mjs --all       makes all of them again
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { drawings, originalOf, printOf } from "../data/drawings.ts";

const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));

/** Some prints are made from something better than what browsers can get. */
const SOURCES = {
  // These have twice as many tones, for when you pass close to them.
  "frame-about": "/art/fine/frame-about.svg",
  "frame-experience": "/art/fine/frame-experience.svg",
  "frame-projects": "/art/fine/frame-projects.svg",
  "frame-skills": "/art/fine/frame-skills.svg",
  // The whole painting is 6.5 MB, so it stays at Wikimedia Commons.
  "turned-painting":
    "https://upload.wikimedia.org/wikipedia/commons/8/82/Cornelius_Norbertus_Gijsbrechts_-_Trompe_l%27oeil._The_Reverse_of_a_Framed_Painting_-_Google_Art_Project.jpg",
};

/** At this quality I can't tell a print from its drawing, not even enlarged. */
const QUALITY = 60;
/** In its room the painting fills the window. Prints that large can do with less. */
const LARGE_PHOTO = { 2160: 50, 2700: 45, 3200: 45 };

// Next.js brings sharp along, so it isn't a dependency of its own.
const next = createRequire(import.meta.url).resolve("next/package.json");
const sharp = createRequire(next)("sharp");

/** A picture as plain dots: red, green, blue and how solid it is. */
async function dotsOf(image) {
  const { data, info } = await image
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: 4 };
}

function pictureOf({ data, width, height, channels }) {
  return sharp(data, { raw: { width, height, channels } });
}

/**
 * Draws the curves at exactly this size. Drawing them larger and shrinking the
 * result would be smoother, but it takes the grain out of the fur.
 */
function draw(svg, width, height) {
  const text = svg.toString();
  const [tag] = text.match(/<svg\b[^>]*>/);
  const [, box] = tag.match(/viewBox="([^"]+)"/);
  const sized = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}" preserveAspectRatio="none" fill-rule="evenodd">`;
  return sharp(Buffer.from(text.replace(tag, sized)), {
    limitInputPixels: false,
    unlimited: true,
  });
}

/** Shrinking a photo makes it a little soft. This brings the threads of the canvas back. */
function crisp(photo) {
  const amount = 0.66;
  const spread = 0.8;
  const around = [-2, -1, 0, 1, 2];
  const soft = around.flatMap((y) =>
    around.map((x) => Math.exp(-(x * x + y * y) / (2 * spread * spread))),
  );
  const sum = soft.reduce((total, weight) => total + weight);
  const kernel = soft.map(
    (weight, i) => (i === 12 ? 1 + amount : 0) - (amount * weight) / sum,
  );
  return photo.convolve({ width: 5, height: 5, kernel, scale: 1 });
}

/**
 * Where a drawing is see-through there is black underneath, and compressed
 * black leaves a dark rim. So the colours next to it run on underneath.
 */
async function runOn(dots) {
  const { data, width, height } = dots;
  const blurred = [];
  for (const reach of [2, 8, 32, 120]) {
    // Averages of the colours that are there, heavier where they are solid.
    const solid = await pictureOf(dots)
      .extractChannel(3)
      .blur(reach)
      .raw()
      .toBuffer();
    const weighed = Buffer.alloc(width * height * 3);
    for (let dot = 0; dot < width * height; dot++) {
      const alpha = data[dot * 4 + 3] / 255;
      for (let c = 0; c < 3; c++) weighed[dot * 3 + c] = data[dot * 4 + c] * alpha;
    }
    const colours = await pictureOf({ data: weighed, width, height, channels: 3 })
      .blur(reach)
      .raw()
      .toBuffer();
    blurred.push({ solid, colours });
  }
  for (let dot = 0; dot < width * height; dot++) {
    if (data[dot * 4 + 3] > 4) continue;
    const near = blurred.find(({ solid }) => solid[dot] > 12);
    for (let c = 0; c < 3; c++) {
      data[dot * 4 + c] = near
        ? Math.min(255, (near.colours[dot * 3 + c] * 255) / near.solid[dot])
        : 128;
    }
  }
  return dots;
}

/** Every source is read once, however many prints there are of it. */
const sources = new Map();
function sourceOf(name) {
  const from = SOURCES[name] ?? originalOf(name);
  if (!sources.has(name)) {
    sources.set(
      name,
      from.startsWith("https:")
        ? fetch(from, { headers: { "user-agent": "make-prints/1.0" } }).then(async (answer) => {
            if (!answer.ok) throw new Error(`${from} answered ${answer.status}`);
            return Buffer.from(await answer.arrayBuffer());
          })
        : readFile(path.join(PUBLIC, from)),
    );
  }
  return sources.get(name).then((data) => ({ data, isDrawing: from.endsWith(".svg") }));
}

async function makePrint(name, width) {
  const { size, original } = drawings[name];
  const height = Math.round((width * size.height) / size.width);
  const isLargePhoto = original.endsWith(".jpg") && width in LARGE_PHOTO;
  const { data, isDrawing } = await sourceOf(name);

  let dots = await dotsOf(
    isDrawing ? draw(data, width, height) : sharp(data).resize(width, height, { fit: "fill" }),
  );
  if (isLargePhoto) dots = await dotsOf(crisp(pictureOf(dots).removeAlpha()));

  let isSolid = true;
  for (let i = 3; i < dots.data.length && isSolid; i += 4) isSolid = dots.data[i] === 255;
  if (!isSolid && isDrawing) dots = await runOn(dots);

  const picture = isSolid ? pictureOf(dots).removeAlpha() : pictureOf(dots);
  const quality = isLargePhoto ? LARGE_PHOTO[width] : QUALITY;
  const file = await picture
    .avif({ quality, effort: 6, chromaSubsampling: "4:4:4" })
    .toBuffer();
  await writeFile(path.join(PUBLIC, printOf(name, width)), file);
  return file.length;
}

const wanted = process.argv.slice(2);
await mkdir(path.join(PUBLIC, "art/prints"), { recursive: true });

const jobs = Object.entries(drawings).flatMap(([name, { widths }]) =>
  widths
    .filter(
      (width) =>
        wanted.includes("--all") ||
        wanted.includes(name) ||
        (wanted.length === 0 && !existsSync(path.join(PUBLIC, printOf(name, width)))),
    )
    .map((width) => ({ name, width })),
);

/** Large ones first, a few at a time. */
jobs.sort((a, b) => b.width - a.width);
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const bytes = await makePrint(job.name, job.width);
      console.log(`${printOf(job.name, job.width)}  ${Math.round(bytes / 1024)} KB`);
    }
  }),
);
