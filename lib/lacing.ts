/**
 * How one thread runs through all the papers of Beyond frontend.
 *
 * It follows each row from pin to pin, turns on two nails in the margin and
 * comes back along the next row. That way it never crosses a line of text,
 * whatever the window does to the rows.
 */

export type Sheet = { left: number; top: number; width: number; height: number };

type Point = { x: number; y: number };

export type Lacing = {
  width: number;
  height: number;
  path: string;
  nails: Point[];
  /** One for each paper, in the order the thread reaches them. `order` is the paper's own number. */
  pins: (Point & { order: number })[];
};

/** The furthest a nail stays from the edge of the board, if there is room. */
const MARGIN = 34;

type Numbered = Sheet & { order: number };

export function lace(sheets: Sheet[], width: number, height: number): Lacing {
  const rows = toRows(sheets.map((sheet, order) => ({ ...sheet, order })));
  // Every other row runs from right to left.
  const runs = rows.map((row, i) => (i % 2 ? row.toReversed() : row));

  const pins: Lacing["pins"] = [];
  const nails: Point[] = [];
  const stops: Point[] = [];

  runs.forEach((row, i) => {
    if (i > 0) {
      const above = runs[i - 1].at(-1)!;
      const x = turningPoint(above, width, i % 2 === 1);
      const turn = [
        { x, y: above.top + 6 },
        { x, y: row[0].top - 4 },
      ];
      nails.push(...turn);
      stops.push(...turn);
    }
    for (const { left, top, width: across, order } of row) {
      const pin = { x: left + across / 2, y: top };
      pins.push({ ...pin, order });
      stops.push(pin);
    }
  });

  const last = runs.at(-1)!.at(-1)!;
  const endsRight = runs.length % 2 === 1;
  const free = endsRight ? width - last.left - last.width : last.left;
  const out = Math.min(MARGIN, free / 2);
  const end = {
    x: endsRight ? last.left + last.width + out : last.left - out,
    y: last.top + 5,
  };
  nails.push(end);
  stops.push(end);

  return {
    width,
    height,
    path: hang(stops) + looseEnd(Math.min(1, free / 60)),
    nails: nails.map(round),
    pins: pins.map((pin) => ({ ...round(pin), order: pin.order })),
  };
}

/** Papers belong to one row as long as each starts above the end of the ones before it. */
function toRows(sheets: Numbered[]): Numbered[][] {
  const rows: Numbered[][] = [];
  for (const sheet of sheets) {
    const row = rows.at(-1);
    const isBeside = row?.some(({ top, height }) => sheet.top < top + height);
    if (row && isBeside) row.push(sheet);
    else rows.push([sheet]);
  }
  return rows;
}

/** Half way into the margin, but no further from its edge than it has to be. */
function turningPoint(sheet: Sheet, width: number, onTheRight: boolean): number {
  const free = onTheRight ? width - sheet.left - sheet.width : sheet.left;
  const out = Math.max(Math.min(MARGIN, free / 2), free - MARGIN);
  return onTheRight ? sheet.left + sheet.width + out : sheet.left - out;
}

/** A thread between two points sags a little, and more when they are far apart. */
function hang(stops: Point[]): string {
  return stops
    .map((stop, i) => {
      if (i === 0) return `M${text(stop)}`;
      const from = stops[i - 1];
      const sag = Math.min(12, Math.abs(stop.x - from.x) * 0.03);
      const middle = {
        x: (from.x + stop.x) / 2,
        y: (from.y + stop.y) / 2 + sag,
      };
      return `Q${text(middle)} ${text(stop)}`;
    })
    .join("");
}

function looseEnd(size: number): string {
  const curve = [9, 20, -8, 34, 1, 52].map((n) => decimal(n * size));
  const tip = [14, 18, 6, 38].map((n) => decimal(n * size));
  return `c${curve.join(" ")}s${tip.join(" ")}`;
}

function decimal(n: number): number {
  return Number(n.toFixed(1));
}

function round({ x, y }: Point): Point {
  return { x: decimal(x), y: decimal(y) };
}

function text(point: Point): string {
  const { x, y } = round(point);
  return `${x} ${y}`;
}
