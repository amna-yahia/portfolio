/**
 * Everything the stage paints: the frames and their shadows, the animal prints
 * and one old painting.
 *
 * Most of it is drawn in curves, thousands of them, and a browser needs a long
 * time to paint those. So it gets finished prints of them, in the width it
 * needs. scripts/make-prints.mjs makes those prints.
 */

type Drawing = {
  /** In public/art. A browser that can't read AVIF gets this one. */
  original: string;
  /** Only the proportions matter. */
  size: { width: number; height: number };
  /** How wide its prints are, in dots. */
  widths: readonly number[];
  /** A lighter drawing of the same thing, to look at until this one is here. */
  draft?: string;
};

/** Each step has twice as many dots as the one before. */
const STEPS = [58, 80, 115, 160, 225, 320, 450, 640, 900, 1270, 1800, 2540];

function steps(from: number, to: number): number[] {
  return STEPS.filter((width) => width >= from && width <= to);
}

/** The small prints of a frame are for the way back to the wall. */
const MINIATURES = steps(58, 160);

/** Shadows are soft, so one print of each is enough. */
function shadow(original: string, width: number, height: number): Drawing {
  return { original, size: { width, height }, widths: [width] };
}

export const drawings = {
  "frame-about": {
    original: "frame-about.svg",
    size: { width: 1257, height: 1551 },
    widths: [...MINIATURES, ...steps(450, 1800)],
  },
  "frame-about-cast": shadow("frame-about-cast.webp", 420, 500),
  "frame-about-shadow": shadow("frame-about-shadow.webp", 560, 666),

  "frame-experience": {
    original: "frame-experience.svg",
    size: { width: 1347, height: 1613 },
    widths: [...MINIATURES, ...steps(320, 1270)],
  },
  "frame-experience-cast": shadow("frame-experience-cast.webp", 420, 487),
  "frame-experience-shadow": shadow("frame-experience-shadow.webp", 560, 649),

  "frame-projects": {
    original: "frame-projects.svg",
    size: { width: 1286, height: 1985 },
    widths: [...MINIATURES, ...steps(640, 1800)],
  },
  "frame-projects-cast": shadow("frame-projects-cast.webp", 420, 605),
  "frame-projects-shadow": shadow("frame-projects-shadow.webp", 560, 806),

  "frame-skills": {
    original: "frame-skills.svg",
    size: { width: 1382, height: 1571 },
    widths: [...MINIATURES, ...steps(320, 1270)],
  },
  "frame-skills-cast": shadow("frame-skills-cast.webp", 420, 467),
  "frame-skills-shadow": shadow("frame-skills-shadow.webp", 560, 622),

  "frame-contact": {
    original: "frame-contact.svg",
    size: { width: 1086, height: 1331 },
    widths: [...MINIATURES, ...steps(225, 640)],
  },
  "frame-contact-cast": shadow("frame-contact-cast.webp", 420, 497),
  "frame-contact-shadow": shadow("frame-contact-shadow.webp", 560, 662),

  leopard: {
    original: "leopard.svg",
    size: { width: 1300, height: 1376 },
    widths: steps(640, 2540),
  },

  // One skin, drawn three times: for the wall, for a phone up close, and for a large window.
  "leopard-skin": {
    original: "leopard-skin.svg",
    size: { width: 1000, height: 667 },
    widths: steps(320, 1800),
  },
  "leopard-skin-close": {
    original: "leopard-skin-close.svg",
    size: { width: 1000, height: 667 },
    widths: [1800, 2200],
    draft: "leopard-skin",
  },
  "leopard-skin-fine": {
    original: "fine/leopard-skin.svg",
    size: { width: 2400, height: 1600 },
    widths: [1800, 2540, 3400],
    draft: "leopard-skin",
  },

  olive: {
    original: "olive.svg",
    size: { width: 1500, height: 1996 },
    widths: steps(225, 1800),
  },
  zebra: {
    original: "zebra.svg",
    size: { width: 1200, height: 1548 },
    widths: steps(225, 2540),
  },
  scales: {
    original: "scales.svg",
    size: { width: 760, height: 740 },
    widths: steps(58, 900),
  },
  cow: {
    original: "cow.svg",
    size: { width: 1400, height: 571 },
    widths: steps(450, 1800),
  },
  velvet: {
    original: "velvet.svg",
    size: { width: 2090, height: 770 },
    widths: [1800, 2540, 3400],
  },

  "turned-painting": {
    original: "turned-painting.jpg",
    size: { width: 4405, height: 3396 },
    widths: [...steps(450, 1270), 2160, 2700, 3200],
  },
} satisfies Record<string, Drawing>;

export type DrawingName = keyof typeof drawings;

export function drawingOf(name: DrawingName): Drawing {
  return drawings[name];
}

export function originalOf(name: DrawingName): string {
  return `/art/${drawings[name].original}`;
}

export function printOf(name: DrawingName, width: number): string {
  return `/art/prints/${name}-${width}.avif`;
}

/** The width of the lightest print with at least this many dots, or else of the widest. */
export function widthFor(name: DrawingName, dots: number): number {
  const { widths } = drawingOf(name);
  return widths.find((width) => width >= dots) ?? widths[widths.length - 1];
}

/** The address of a picture with at least this many dots, if there is one. */
export function printFor(name: DrawingName, dots: number): string {
  const width = widthFor(name, dots);
  // Only curves are sharp at any size.
  const isTooSmall = width < dots && drawingOf(name).original.endsWith(".svg");
  return isTooSmall ? originalOf(name) : printOf(name, width);
}
