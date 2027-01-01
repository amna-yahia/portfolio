import { roomAt, WALL_PATH } from "@/data/rooms";
import { titleOf } from "@/lib/title";
import { type Elements, findElements, partOf, requirePart } from "./elements";
import { onRoomEvent } from "./room-events";
import { Stage } from "./stage";
import { openTheWall, paintWall, prepareQuietly } from "./wall";
import { watchWindow, type WindowShape } from "./window-shape";

/**
 * Brings the gallery to life. Returns a function that stops it again.
 *
 * The address decides where you are. Links, Back, Forward and Escape all
 * change the address first, and the stage follows it.
 */
export function startGallery(root: HTMLElement): () => void {
  const switchedOff = new AbortController();
  const { signal } = switchedOff;
  const elements = findElements(root);
  const shape = watchWindow();
  const stage = new Stage(elements, shape);

  function follow(event?: PopStateEvent): void {
    const goal = roomAt(location.pathname);
    document.title = titleOf(goal);
    // After a swipe on a phone, the browser has already slid the new view in.
    if (event?.hasUAVisualTransition) stage.jumpTo(goal);
    else stage.goTo(goal);
  }

  followTheAddress(root, follow, signal);
  followTheWindow(elements, shape, stage, signal);
  watchReading(elements, shape, signal);
  holdTheTabKey(stage, signal);
  followTheTabKey(elements, signal);
  if (shape.hover.matches) leanToThePointer(elements, signal);

  void openTheDoors(elements, shape, stage, signal);

  return () => {
    switchedOff.abort();
    stage.dispose();
  };
}

/** What you came for is drawn first: the wall, or the room the address points to. */
async function openTheDoors(
  elements: Elements,
  shape: WindowShape,
  stage: Stage,
  signal: AbortSignal,
): Promise<void> {
  const room = roomAt(location.pathname);
  if (room) {
    // Whoever leaves before the picture is there wants to see the wall.
    const left = new Promise<void>((done) => {
      onRoomEvent(elements.roomOf(room), "room:left", done, signal);
    });
    await Promise.race([stage.arrive(room), left]);
  }
  if (!signal.aborted) await openTheWall(elements, shape);
  if (!signal.aborted) await prepareQuietly(elements, shape, stage, signal);
}

function followTheAddress(
  root: HTMLElement,
  follow: (event?: PopStateEvent) => void,
  signal: AbortSignal,
): void {
  function go(path: string): void {
    if (path !== location.pathname) history.pushState(null, "", path);
    follow();
  }

  addEventListener("popstate", follow, { signal });

  // These are ordinary links to ordinary pages. Without this script, or with a
  // modifier key held down, they do what links always do.
  root.addEventListener(
    "click",
    (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "a[data-room-link]",
      );
      const isPlain =
        event.button === 0 &&
        !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
      if (!link || !isPlain) return;
      event.preventDefault();
      go(link.pathname);
    },
    { signal },
  );

  addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !roomAt(location.pathname)) return;
      go(WALL_PATH);
    },
    { signal },
  );
}

function followTheWindow(
  elements: Elements,
  shape: WindowShape,
  stage: Stage,
  signal: AbortSignal,
): void {
  function paintAgain(): void {
    if (signal.aborted) return;
    void paintWall(elements, shape);
    stage.repaint();
  }

  let afterwards = 0;
  addEventListener(
    "resize",
    () => {
      stage.resize();
      clearTimeout(afterwards);
      afterwards = window.setTimeout(paintAgain, 250);
    },
    { signal },
  );
  // Only the prints that got lost on the way. What is painted already stays.
  addEventListener("online", paintAgain, { signal });
}

/** The way back and the little plan step aside while you read. */
function watchReading(
  { rooms }: Elements,
  shape: WindowShape,
  signal: AbortSignal,
): void {
  for (const room of rooms) {
    const scroll = requirePart(room, "scroll");
    let last = 0;
    scroll.addEventListener(
      "scroll",
      () => {
        const { scrollTop } = scroll;
        room.toggleAttribute("data-scrolled", scrollTop > 60);
        if (Math.abs(scrollTop - last) < 7) return;
        room.toggleAttribute("data-down", scrollTop > 60 && scrollTop > last);
        last = scrollTop;
      },
      { signal, passive: true },
    );

    // Reading keys keep working while the way back or the plan has the focus.
    partOf(room, "bar")?.addEventListener(
      "keydown",
      (event) => {
        const page = scroll.clientHeight * 0.88;
        const distances: Record<string, number> = {
          PageDown: page,
          PageUp: -page,
          ArrowDown: 64,
          ArrowUp: -64,
          End: scroll.scrollHeight,
          Home: -scroll.scrollHeight,
        };
        const distance = distances[event.key];
        if (!distance) return;
        event.preventDefault();
        scroll.scrollBy({
          top: distance,
          behavior: shape.calm.matches ? "auto" : "smooth",
        });
      },
      { signal },
    );
  }
}

/**
 * On the way nobody sees where the focus goes, and the wall would scroll under
 * the camera to follow it. So the Tab key has to wait until you are there.
 */
function holdTheTabKey(stage: Stage, signal: AbortSignal): void {
  addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab" && !stage.isAtRest) event.preventDefault();
    },
    { signal },
  );
}

/**
 * The ring that shows the focus is around the plate below a frame. When the
 * page is zoomed in, a frame can be taller than the window, and the browser
 * only scrolls to its top.
 */
function followTheTabKey({ wall }: Elements, signal: AbortSignal): void {
  wall.addEventListener(
    "keyup",
    ({ key, target }) => {
      if (key !== "Tab") return;
      const frame = (target as Element).closest<HTMLElement>("[data-piece] > a");
      if (frame) partOf(frame, "plaque")?.scrollIntoView({ block: "nearest" });
    },
    { signal },
  );
}

/** A frame turns towards the pointer. The stylesheet decides how far. */
function leanToThePointer({ wall }: Elements, signal: AbortSignal): void {
  for (const frame of wall.querySelectorAll<HTMLElement>("[data-piece] > a")) {
    frame.addEventListener(
      "pointermove",
      (event) => {
        const box = frame.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        frame.style.setProperty("--pointer-x", x.toFixed(3));
        frame.style.setProperty("--pointer-y", y.toFixed(3));
      },
      { signal },
    );
    frame.addEventListener(
      "pointerleave",
      () => {
        frame.style.removeProperty("--pointer-x");
        frame.style.removeProperty("--pointer-y");
      },
      { signal },
    );
  }
}
