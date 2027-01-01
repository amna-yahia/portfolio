import type { DrawingName } from "@/data/drawings";
import type { RoomId } from "@/data/rooms";
import { ENTRANCE, PATIENCE } from "@/lib/lights";
import type { Elements } from "./elements";
import { paint } from "./paint";
import { enlargePhotos } from "./photos";
import { savesData } from "./prints";
import type { Stage } from "./stage";
import { idle, wait } from "./time";
import type { WindowShape } from "./window-shape";

/** On the way into a frame everything on the wall gets larger, so it needs dots to spare. */
function densityOf({ dataset }: HTMLCanvasElement, shape: WindowShape): number {
  const density = Math.min(devicePixelRatio, 3);
  // On the densest phones nobody can tell more than this.
  if (shape.small.matches) return Math.min(density * 1.5, 3.6);
  // In a large window you pass close to the mouldings.
  return density * (dataset.part === "moulding" ? 2.6 : 2);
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
        name: canvas.dataset.print as DrawingName,
        width: canvas.offsetWidth,
        height: canvas.offsetHeight,
        density: densityOf(canvas, shape),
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
  const images = thoseInView(
    elements.wall.querySelectorAll<HTMLImageElement>("img"),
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

/** While nobody is waiting: get everything ready for whoever walks into a room. */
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

  // A phone paints a room only when you ask for it. The pictures can be there by then.
  const how = shape.small.matches ? "fetch" : "paint";

  await idle();
  await stage.warmUp();
  if (how === "fetch" && savesData()) return;
  void enlargePhotos(elements.wall);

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
    // From one room you can go straight to the next, so its pictures come all the same.
    await stage.prepare(id, stage.isAtTheWall ? how : "fetch");
  }
}
