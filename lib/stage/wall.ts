import type { RoomId } from "@/data/rooms";
import { ENTRANCE, PATIENCE } from "@/lib/lights";
import type { Elements } from "./elements";
import { loadDrawing, paint } from "./paint";
import type { Stage } from "./stage";
import { idle, wait } from "./time";
import type { WindowShape } from "./window-shape";

function wallDensity(shape: WindowShape): number {
  return Math.min(devicePixelRatio, 3) * (shape.small.matches ? 1.5 : 2);
}

function thoseInView<Found extends Element>(
  found: Iterable<Found>,
  { view }: Elements,
): Found[] {
  return [...found].filter((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return bottom > 0 && top < view.height;
  });
}

export async function paintWall(
  elements: Elements,
  shape: WindowShape,
  which: "all" | "in view" = "all",
): Promise<void> {
  const all = elements.wall.querySelectorAll<HTMLCanvasElement>("canvas[data-print]");
  const prints = which === "all" ? [...all] : thoseInView(all, elements);
  await Promise.all(
    prints.map((canvas) =>
      paint(canvas, {
        src: canvas.dataset.print!,
        width: canvas.offsetWidth,
        height: canvas.offsetHeight,
        density: wallDensity(shape),
      }),
    ),
  );
}

/**
 * Turns on the lights as soon as everything in view is ready to be seen, and
 * hangs the rest after that. A phone shows one frame at first, so that is the
 * only one it waits for. Whatever is late fades in when it gets here.
 */
export async function openTheWall(
  elements: Elements,
  shape: WindowShape,
): Promise<void> {
  const page = document.documentElement;
  // The painting comes from Wikimedia's server, so nobody waits for that one.
  const images = thoseInView(
    elements.wall.querySelectorAll<HTMLImageElement>("img:not([data-late])"),
    elements,
  );
  const inView = Promise.allSettled([
    document.fonts.ready,
    paintWall(elements, shape, "in view"),
    ...images.map((image) => image.decode()),
  ]);
  const everything = inView.then(() => paintWall(elements, shape));

  // The time since the visitor asked for the page, not since this script came.
  await Promise.race([inView, wait(PATIENCE - performance.now())]);
  await window.framesAreDrawn;
  if (page.dataset.lights === "off") page.dataset.lights = "rising";
  if (page.dataset.lights === "rising") await wait(ENTRANCE);
  page.dataset.lights = "on";
  await everything;
}

/**
 * While nobody is waiting: paint the rooms, and then the frames once more in
 * twice as many tones, for when you pass close to them.
 */
export async function prepareQuietly(
  elements: Elements,
  shape: WindowShape,
  stage: Stage,
  signal: AbortSignal,
): Promise<void> {
  async function untilQuiet(): Promise<void> {
    do {
      // The graphics card needs a moment for the last print, and the browser
      // calls itself idle meanwhile. A click now would have to wait for it.
      await wait(300);
      await idle();
    } while (stage.isMoving);
  }

  await idle();
  await stage.warmUp();
  if (shape.small.matches) {
    if (!savesData()) await fetchForTheRooms(elements, signal);
    return;
  }

  // The largest prints come first.
  const rooms: RoomId[] = [
    "projects",
    "about",
    "experience",
    "skills",
    "contact",
    "beyond-frontend",
  ];
  for (const id of rooms) {
    await untilQuiet();
    if (signal.aborted) return;
    if (stage.isAtTheWall) await stage.prepare(id);
  }

  if (savesData()) return;
  const mouldings =
    elements.wall.querySelectorAll<HTMLCanvasElement>("canvas[data-print-fine]");
  for (const canvas of mouldings) {
    const src = canvas.dataset.printFine!;
    const isThere = await loadDrawing(src).catch(() => null);
    await untilQuiet();
    if (signal.aborted) return;
    if (!isThere) continue;
    canvas.dataset.print = src;
    await paint(canvas, {
      src,
      width: canvas.offsetWidth,
      height: canvas.offsetHeight,
      density: wallDensity(shape) * 1.3,
    });
  }

  await untilQuiet();
  if (!signal.aborted) await stage.warmUp(); // the finer frames are new to the browser
}

/** A phone paints a room only when you ask for it. The drawings can be there by then. */
async function fetchForTheRooms(
  { rooms }: Elements,
  signal: AbortSignal,
): Promise<void> {
  const prints = rooms.flatMap((room) => [
    ...room.querySelectorAll<HTMLCanvasElement>("canvas[data-print]"),
  ]);
  for (const { dataset } of prints) {
    if (signal.aborted) return;
    await loadDrawing(dataset.print!).catch(() => null);
  }
}

function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return connection?.saveData === true;
}
