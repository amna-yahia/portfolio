import { type DrawingName, drawingOf } from "@/data/drawings";
import { fetchPrint, letGo, pictureOf } from "@/lib/stage/prints";

/** The size of a tooth of the pinking shears, in CSS pixels. */
const TOOTH = 12;
/** Space around the cloth for its shadow. The stylesheet gives the canvas as much extra. */
const AIR = 30;

/** How large each canvas was when it was cut. */
const cut = new WeakMap<HTMLCanvasElement, string>();

/** Dots per CSS pixel. */
function densityOfCloth(): number {
  return Math.min(devicePixelRatio, 2);
}

/** Only gets the print, so it is here by the time somebody wants a swatch of it. */
export async function fetchCloth(name: DrawingName, repeat: number): Promise<void> {
  await fetchPrint(name, repeat * densityOfCloth()).catch(() => {});
}

/**
 * Cuts a swatch out of a print: the cloth, its zigzag edge and its shadow in a
 * single picture, so moving it costs nothing.
 *
 * `repeat` is the width of one repeat of the print, in CSS pixels.
 */
export async function cutSwatch(
  canvas: HTMLCanvasElement,
  name: DrawingName,
  repeat: number,
): Promise<void> {
  const width = canvas.offsetWidth;
  const height = canvas.offsetHeight;
  const density = densityOfCloth();
  const size = [width, height, density].join();
  const isCut = canvas.width > 0 && cut.get(canvas) === size;
  if (!width || isCut) return;

  const pen = canvas.getContext("2d");
  const print = await pictureOf(name, repeat * density).catch(() => null);
  if (!print || !pen) return;

  canvas.width = width * density;
  canvas.height = height * density;
  pen.scale(density, density);

  const edge = zigzag(AIR, AIR, width - AIR, height - AIR);
  pen.shadowColor = "#000c";
  pen.shadowBlur = 16 * density;
  pen.shadowOffsetY = 7 * density;
  pen.fill(edge);
  pen.shadowColor = "transparent";
  pen.clip(edge);

  // Every other repeat is turned over, so the print runs on across the joins.
  const { size: whole } = drawingOf(name);
  const down = (repeat * whole.height) / whole.width;
  for (let column = 0; column * repeat < width; column++) {
    for (let row = 0; row * down < height; row++) {
      pen.save();
      pen.translate(
        (column + (column % 2)) * repeat,
        (row + (row % 2)) * down,
      );
      pen.scale(column % 2 ? -1 : 1, row % 2 ? -1 : 1);
      pen.drawImage(print, 0, 0, repeat + 0.8, down + 0.8);
      pen.restore();
    }
  }

  letGo(print);

  // The raw edge of the cloth.
  pen.strokeStyle = "#eee5ce";
  pen.lineWidth = 3;
  pen.stroke(edge);
  cut.set(canvas, size);
}

function zigzag(
  left: number,
  top: number,
  right: number,
  bottom: number,
): Path2D {
  const path = new Path2D();
  const corners = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
    [left, top],
  ];

  path.moveTo(left, top);
  corners.slice(1).forEach(([toX, toY], i) => {
    const [fromX, fromY] = corners[i];
    const teeth = Math.round(Math.hypot(toX - fromX, toY - fromY) / TOOTH);
    const stepX = (toX - fromX) / teeth;
    const stepY = (toY - fromY) / teeth;
    for (let n = 0; n < teeth; n++) {
      path.lineTo(fromX + stepX * n, fromY + stepY * n);
      path.lineTo(
        fromX + stepX * (n + 0.5) - stepY / 2,
        fromY + stepY * (n + 0.5) + stepX / 2,
      );
    }
  });
  path.closePath();
  return path;
}
