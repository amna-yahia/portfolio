import type { RoomId } from "@/data/rooms";

/** The parts of a frame or a room that the stage moves, paints or reads. */
export type Part =
  | "hanging"
  | "opening"
  | "moulding"
  | "plaque"
  | "art"
  | "backdrop"
  | "picture"
  | "sharp"
  | "scroll"
  | "bar"
  | "papers"
  | "start";

/**
 * Looks up what the stage works with. React renders these elements once and
 * then leaves them alone, so a data attribute is all the two have to agree on.
 */
export function findElements(root: HTMLElement) {
  function find(selector: string): HTMLElement {
    const element = root.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`The stage is missing ${selector}`);
    return element;
  }

  const camera = find('[data-stage="camera"]');

  return {
    root,
    camera,
    wall: find('[data-stage="wall"]'),
    layer: find('[data-stage="layer"]'),
    rooms: [...root.querySelectorAll<HTMLElement>("[data-room]")],
    pieceOf: (id: RoomId) => find(`[data-piece="${id}"]`),
    roomOf: (id: RoomId) => find(`[data-room="${id}"]`),
    /**
     * How large the window is. The camera fills it, so it can tell. innerWidth
     * can't: in Safari it shrinks while somebody zooms in with two fingers.
     */
    get view() {
      return { width: camera.offsetWidth, height: camera.offsetHeight };
    },
  };
}

export type Elements = ReturnType<typeof findElements>;

export function partOf(parent: HTMLElement, part: Part): HTMLElement | null {
  return parent.querySelector<HTMLElement>(`[data-part="${part}"]`);
}

/** For the parts every frame or room has. */
export function requirePart(parent: HTMLElement, part: Part): HTMLElement {
  const element = partOf(parent, part);
  if (!element) throw new Error(`The stage is missing a part: ${part}`);
  return element;
}
