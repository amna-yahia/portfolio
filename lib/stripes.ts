/**
 * Draws zebra stripes: a shape with two edges of short hairs that lean towards
 * the tip. Every stripe has its own length and bend, and always the same one.
 */

type Point = readonly [x: number, y: number];

/** Random numbers that come out the same every time. */
function chance(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Hairs along an edge. The points go in the order they are drawn, with the
 * outside on the left.
 */
function hairs(
  edge: Point[],
  lean: 1 | -1,
  random: () => number,
  size = 1,
): string {
  return edge
    .slice(1)
    .map(([x, y], i) => {
      const [fromX, fromY] = edge[i];
      const distance = Math.hypot(x - fromX, y - fromY) || 1;
      const alongX = (x - fromX) / distance;
      const alongY = (y - fromY) / distance;
      const length = (6 + 20 * random() ** 2) * lean * size;
      const out = (1 + 5 * random() ** 1.5) * size;
      const tip: Point = [
        fromX + alongX * length + alongY * out,
        fromY + alongY * length - alongX * out,
      ];
      return `L${text(tip)}L${text([x, y])}`;
    })
    .join("");
}

function text([x, y]: Point): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

/* How each of the stripes differs from the others. */
const SHORTER_BY = [0.028, 0.075, 0.012, 0.06, 0.1, 0, 0.045];
const BENDS = [16, -10, 9, -17, 12, -8, 15];
const WAVES = [3, 5, 2, 4];

/** A stripe that is 100 high and tapers off on the right. */
export function stripePath(index: number, width: number): string {
  const random = chance(977 * (index + 3));
  const end = width * (1 - SHORTER_BY[index % SHORTER_BY.length]);
  const taper = end - width * 0.19; // where it starts to narrow
  const bend = BENDS[index % BENDS.length];
  const wave = WAVES[index % WAVES.length];

  const upper: Point[] = [];
  const lower: Point[] = [];
  for (let x = 0; x < end; x += 4 + 5 * random()) {
    const tip = Math.max(0, (x - taper) / (end - taper));
    const half = 43 * (1 - tip) ** 0.6;
    const middle = 50 + bend * tip ** 2;
    const along = x / width;
    const ripple = wave * (1 - tip);
    upper.push([x, middle - half + ripple * Math.sin(along * 9 + index * 2)]);
    lower.unshift([
      x,
      middle + half + ripple * Math.sin(along * 7 + index * 3 + 2),
    ]);
  }

  return [
    `M0 ${upper[0][1].toFixed(1)}`,
    hairs(upper, 1, random),
    `L${end.toFixed(1)} ${50 + bend}L${text(lower[0])}`,
    hairs(lower, -1, random),
    "Z",
  ].join("");
}

export const TITLE_STRIPE = { width: 500, height: 600 };

/** Its right edge, from top to bottom. The left one is outside the window. */
const TITLE_EDGE: Point[] = [
  [190, 0],
  [214, 70],
  [250, 122],
  [300, 190],
  [352, 262],
  [398, 318],
  [446, 372],
  [478, 430],
  [492, 512],
  [566, 600],
];

export function titleStripePath(): string {
  const random = chance(4211);
  const edge: Point[] = [];
  for (let i = 0; i < TITLE_EDGE.length - 1; i++) {
    const near = [
      TITLE_EDGE[Math.max(0, i - 1)],
      TITLE_EDGE[i],
      TITLE_EDGE[i + 1],
      TITLE_EDGE[Math.min(TITLE_EDGE.length - 1, i + 2)],
    ];
    for (let t = 0; t < 1; t += 0.075 + 0.06 * random()) {
      edge.push([
        smooth(near.map(([x]) => x), t),
        smooth(near.map(([, y]) => y), t),
      ]);
    }
  }
  return `M0 0L${text(edge[0])}${hairs(edge, 1, random, 1.25)}L0 ${TITLE_STRIPE.height}Z`;
}

/** A Catmull-Rom curve: passes through the two middle values, without corners. */
function smooth([a, b, c, d]: number[], t: number): number {
  return (
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t ** 2 +
      (3 * b - a - 3 * c + d) * t ** 3)
  );
}
