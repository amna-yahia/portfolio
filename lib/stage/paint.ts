/**
 * Every frame and print is an SVG with thousands of curves. The browser paints
 * each one once, onto a canvas with more dots than the screen can show, and
 * from then on only moves it. Painting the curves again for every step of a
 * zoom is what would make the zoom stutter.
 */

/** The decoded drawings, by address. */
const drawings = new Map<string, Promise<HTMLImageElement>>();

/** What is on each canvas right now. */
const painted = new WeakMap<HTMLCanvasElement, string>();

export function loadDrawing(src: string): Promise<HTMLImageElement> {
  let drawing = drawings.get(src);
  if (!drawing) {
    const image = new Image();
    image.src = src;
    drawing = image.decode().then(
      () => image,
      (error) => {
        drawings.delete(src); // so it can be tried again later
        throw error;
      },
    );
    drawings.set(src, drawing);
  }
  return drawing;
}

type PaintOptions = {
  src: string;
  /** How large it is shown, in CSS pixels. */
  width: number;
  height: number;
  /** Dots per CSS pixel. */
  density: number;
  /** The longest side a canvas may have, in dots. */
  limit?: number;
  /** Turned a quarter: more of the leopard skin fits an upright window that way. */
  turned?: boolean;
};

export async function paint(
  canvas: HTMLCanvasElement,
  { src, width, height, density, limit = 2600, turned = false }: PaintOptions,
): Promise<void> {
  if (!width) return; // nobody can see it, so don't even load it
  const drawing = await loadDrawing(src).catch(() => null);
  if (!drawing) return;

  const size = turned
    ? { width: drawing.naturalHeight, height: drawing.naturalWidth }
    : { width: drawing.naturalWidth, height: drawing.naturalHeight };
  const covers = getComputedStyle(canvas).objectFit === "cover";
  const shown = covers
    ? Math.max(width / size.width, height / size.height)
    : width / size.width;
  const scale = Math.min(
    shown * density,
    limit / Math.max(size.width, size.height),
  );
  const across = Math.round(size.width * scale);
  const down = Math.round(size.height * scale);

  // After a small resize the old painting is still good enough.
  const key = `${src} ${turned}`;
  const fits = Math.abs(canvas.width / across - 1) < 0.08;
  if (painted.get(canvas) === key && fits) return;

  const pen = canvas.getContext("2d");
  if (!pen) return;
  const wasBlank = !painted.has(canvas);
  canvas.width = across;
  canvas.height = down;
  if (turned) {
    pen.translate(across, 0);
    pen.rotate(Math.PI / 2);
    pen.drawImage(drawing, 0, 0, down, across);
  } else {
    pen.drawImage(drawing, 0, 0, across, down);
  }
  painted.set(canvas, key);
  // Somebody may be looking at the empty spot, so it doesn't just pop up.
  const isShown = canvas.getClientRects().length > 0;
  if (wasBlank && isShown) canvas.animate([{ opacity: 0, offset: 0 }], 500);
  await paintNow(canvas);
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
  painted.delete(canvas);
}

/**
 * A large, dense screen can ask for more dots than one canvas should hold. So
 * once you stand still, the part of the print you can see is painted again on
 * a second canvas on top, dot for dot.
 *
 * Returns false when the print is sharp enough as it is.
 */
export async function paintVisiblePart(
  sharp: HTMLCanvasElement,
  canvas: HTMLCanvasElement,
  src: string,
  view: { width: number; height: number },
): Promise<boolean> {
  const drawing = await loadDrawing(src).catch(() => null);
  if (!drawing || !painted.has(canvas)) return false;

  const box = canvas.getBoundingClientRect();
  const { naturalWidth, naturalHeight } = drawing;
  let { width, height } = box;
  if (getComputedStyle(canvas).objectFit === "cover") {
    const scale = Math.max(width / naturalWidth, height / naturalHeight);
    width = naturalWidth * scale;
    height = naturalHeight * scale;
  }

  const density = devicePixelRatio;
  if (canvas.width >= width * density * 0.97) return false;

  // The whole print as it lies on the screen, and the part of it in view.
  const x = box.left + (box.width - width) / 2;
  const y = box.top + (box.height - height) / 2;
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  const across = Math.min(view.width, x + width) - left;
  const down = Math.min(view.height, y + height) - top;
  const pen = sharp.getContext("2d");
  if (!pen || across < 1 || down < 1) return false;

  sharp.width = Math.round(across * density);
  sharp.height = Math.round(down * density);
  sharp.style.cssText = `left:${left}px;top:${top}px;width:${across}px;height:${down}px`;
  pen.drawImage(
    drawing,
    ((left - x) / width) * naturalWidth,
    ((top - y) / height) * naturalHeight,
    (across / width) * naturalWidth,
    (down / height) * naturalHeight,
    0,
    0,
    sharp.width,
    sharp.height,
  );
  await paintNow(sharp);
  return true;
}
