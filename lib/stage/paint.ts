import { type DrawingName, drawingOf, widthFor } from "@/data/drawings";
import { fetchPrint, letGo, type Picture, pictureOf } from "./prints";

/**
 * Every frame and print is painted once, onto a canvas with more dots than the
 * screen can show, and from then on the browser only moves it. Painting them
 * again for every step of a zoom is what would make the zoom stutter.
 *
 * A canvas is exactly as large as the print on it. Shrinking the print to fit
 * would cost time and take the grain out of the fur.
 */

/** With dots to spare, a few less don't matter. So you get the nearest size, not the next one up. */
const ENOUGH = 0.84;

type PaintOptions = {
  name: DrawingName;
  /** How large it is shown, in CSS pixels. */
  width: number;
  height: number;
  /** Dots per CSS pixel. */
  density: number;
  /** About the longest side a canvas may have, in dots. */
  limit?: number;
  /** Turned a quarter: more of the leopard skin fits an upright window that way. */
  turned?: boolean;
};

/** What is on a canvas, or should be. The width is in dots, before any turning. */
type Print = { name: DrawingName; width: number; turned: boolean };

/** What was asked for last, for every canvas. Anything older is too late. */
const orders = new WeakMap<HTMLCanvasElement, { print: Print; done: Promise<void> }>();

/** What is on every canvas right now. */
const painted = new Map<HTMLCanvasElement, Print>();

function isSame(one: Print, other: Print): boolean {
  return (
    one.name === other.name &&
    one.width === other.width &&
    one.turned === other.turned
  );
}

/** How wide the print on a canvas should be, in dots. */
function dotsFor(
  canvas: HTMLCanvasElement,
  { name, width, height, density, limit = 2600, turned }: PaintOptions,
): number {
  const { size } = drawingOf(name);
  const lying = turned ? { width: size.height, height: size.width } : size;
  const covers = getComputedStyle(canvas).objectFit === "cover";
  const shown = covers
    ? Math.max(width / lying.width, height / lying.height)
    : width / lying.width;
  const scale = Math.min(shown * density, limit / Math.max(size.width, size.height));
  return widthFor(name, size.width * scale * ENOUGH);
}

/** Gets the print for a canvas, so it is here by the time it has to be painted. */
export async function fetchFor(
  canvas: HTMLCanvasElement,
  options: PaintOptions,
): Promise<void> {
  if (!options.width) return;
  await fetchPrint(options.name, dotsFor(canvas, options)).catch(() => {});
}

/** Done once the right print is on the canvas, also if somebody asked for it before. */
export function paint(
  canvas: HTMLCanvasElement,
  options: PaintOptions,
): Promise<void> {
  if (!options.width) return Promise.resolve(); // nobody can see it, so don't even load it
  const { name, turned = false } = options;
  const print = { name, width: dotsFor(canvas, options), turned };
  const order = orders.get(canvas);
  if (order && isSame(order.print, print)) return order.done;

  const done = carryOut(canvas, print);
  orders.set(canvas, { print, done });
  return done;
}

async function carryOut(canvas: HTMLCanvasElement, print: Print): Promise<void> {
  // Until it is here, the same drawing in another size is better than nothing.
  const twin = painted.has(canvas) ? undefined : twinOf(print.name);
  if (twin) {
    const [other, { name, width }] = twin;
    put(canvas, other, { name, width, turned: print.turned });
    appear(canvas);
  }

  const picture = await pictureOf(print.name, print.width).catch(() => null);
  const isWanted = orders.get(canvas)?.print === print;
  if (!picture) {
    if (isWanted) orders.delete(canvas); // so it can be tried again later
    return;
  }
  if (isWanted) {
    const isFirst = !painted.has(canvas);
    put(canvas, picture, print);
    if (isFirst) appear(canvas);
  }
  letGo(picture);
  if (isWanted) await paintNow(canvas);
}

/** The widest canvas that has this drawing on it, or else its draft. */
function twinOf(name: DrawingName): [HTMLCanvasElement, Print] | undefined {
  const upright = [...painted].filter(([, print]) => !print.turned);
  const [widest] = [name, drawingOf(name).draft].flatMap((wanted) =>
    upright
      .filter(([, print]) => print.name === wanted)
      .sort(([, one], [, other]) => other.width - one.width),
  );
  return widest;
}

function put(
  canvas: HTMLCanvasElement,
  picture: Picture | HTMLCanvasElement,
  print: Print,
): void {
  // Chrome smooths text in grey only, and not in colour, where it lies on a
  // canvas from the graphics card. One that is meant to be read from isn't.
  const isUnderText = canvas.dataset.underText !== undefined;
  const pen = canvas.getContext("2d", { willReadFrequently: isUnderText });
  if (!pen) return;
  const { name, width, turned } = print;
  const { size } = drawingOf(name);
  const height = Math.round((width * size.height) / size.width);

  canvas.width = turned ? height : width;
  canvas.height = turned ? width : height;
  if (turned) {
    pen.translate(height, 0);
    pen.rotate(Math.PI / 2);
  }
  pen.drawImage(picture, 0, 0, width, height);
  painted.set(canvas, print);
}

/** Somebody may be looking at the empty spot, so a print doesn't just pop up. */
function appear(canvas: HTMLCanvasElement): void {
  const isShown = canvas.getClientRects().length > 0;
  if (isShown) canvas.animate([{ opacity: 0, offset: 0 }], 500);
}

/** Makes the browser do the work now, and not the first time the canvas is needed. */
async function paintNow(canvas: HTMLCanvasElement): Promise<void> {
  try {
    (await createImageBitmap(canvas)).close();
  } catch {
    // Nothing is lost: it will be painted when it is first shown.
  }
}

/** Gives the memory back. Phones have less of it. */
export function wipe(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
  orders.delete(canvas);
  painted.delete(canvas);
}

/**
 * A large, dense screen can ask for more dots than one canvas should hold. So
 * once you stand still, the part of the print you can see is painted again on
 * a second canvas on top, dot for dot. Returns false when the print is sharp
 * already.
 */
export async function paintVisiblePart(
  sharp: HTMLCanvasElement,
  canvas: HTMLCanvasElement,
  name: DrawingName,
  view: { width: number; height: number },
): Promise<boolean> {
  const density = devicePixelRatio;
  const { original, size, widths } = drawingOf(name);
  // A photo has no more dots than its largest print.
  if (!painted.has(canvas) || !original.endsWith(".svg")) return false;

  /** The whole print as it lies on the screen. */
  function place() {
    const box = canvas.getBoundingClientRect();
    let { width, height } = box;
    if (getComputedStyle(canvas).objectFit === "cover") {
      const scale = Math.max(width / size.width, height / size.height);
      width = size.width * scale;
      height = size.height * scale;
    }
    return {
      x: box.left + (box.width - width) / 2,
      y: box.top + (box.height - height) / 2,
      width,
      height,
    };
  }

  // With just as many dots as the screen a print looks soft, because its dots
  // and those of the screen don't lie in the same places. It needs a few more.
  const dots = place().width * density;
  if (canvas.width >= dots * 1.05) return false;
  const widest = widths[widths.length - 1];
  const wanted = Math.max(Math.min(dots * 1.15, widest), dots * 0.97);
  const picture = await pictureOf(name, wanted).catch(() => null);
  if (!picture) return false;

  const { x, y, width, height } = place();
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  const across = Math.min(view.width, x + width) - left;
  const down = Math.min(view.height, y + height) - top;
  const pen = sharp.getContext("2d");
  const isInView = across >= 1 && down >= 1;
  if (pen && isInView) {
    sharp.width = Math.round(across * density);
    sharp.height = Math.round(down * density);
    sharp.style.cssText = `left:${left}px;top:${top}px;width:${across}px;height:${down}px`;
    pen.drawImage(
      picture,
      ((left - x) / width) * picture.width,
      ((top - y) / height) * picture.height,
      (across / width) * picture.width,
      (down / height) * picture.height,
      0,
      0,
      sharp.width,
      sharp.height,
    );
    await paintNow(sharp);
  }
  letGo(picture);
  return isInView;
}
