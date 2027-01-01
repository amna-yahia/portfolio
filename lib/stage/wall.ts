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

/** Somebody who only passes a frame is gone by then. */
const GLANCE = 80;

/**
 * Whoever points at a frame may walk in next, so the room behind it is painted.
 * Painting all of them ahead of time would keep the graphics card busy for
 * seconds, and a click in the middle of that would have to wait.
 */
function paintOnApproach(
  { wall }: Elements,
  stage: Stage,
  signal: AbortSignal,
): void {
  let glance = 0;
  function approach(piece?: HTMLElement | null): void {
    clearTimeout(glance);
    if (!piece) return;
    const id = piece.dataset.piece as RoomId;
    glance = window.setTimeout(() => void stage.prepare(id, "paint"), GLANCE);
  }

  wall.addEventListener(
    "pointerover",
    ({ target, relatedTarget, pointerType }) => {
      if (pointerType === "touch") return; // it may only want to scroll
      const piece = pieceAround(target);
      if (piece !== pieceAround(relatedTarget)) approach(piece);
    },
    { signal },
  );
  wall.addEventListener("focusin", ({ target }) => approach(pieceAround(target)), {
    signal,
  });
  approach(pieceAround(wall.querySelector("a:is(:hover, :focus-visible)")));
}

function pieceAround(target: EventTarget | null) {
  return (target as Element | null)?.closest<HTMLElement>("[data-piece]");
}

/** While nobody is on the way: gets the pictures for all rooms. */
export async function prepareQuietly(
  elements: Elements,
  shape: WindowShape,
  stage: Stage,
  signal: AbortSignal,
): Promise<void> {
  if (savesData()) return;
  await stage.atRest();
  void enlargePhotos(elements.wall);
  // A phone has no pointer, and less memory. It paints a room on the way in.
  if (!shape.small.matches) paintOnApproach(elements, stage, signal);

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
    let isThere = false;
    while (!isThere) {
      await stage.atRest();
      await idle();
      if (signal.aborted) return;
      isThere = await stage.prepare(id, "fetch");
    }
  }
}
