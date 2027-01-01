/**
 * The stage tells a room what happens to it. Rooms with something of their own
 * to do, like the covered buttons in About, listen for it.
 */
type RoomEvent =
  /** Somebody is on the way in, and what they see first is painted. */
  | "room:entered"
  /** You are standing in the room, and its pictures are painted. */
  | "room:ready"
  /** You are gone, and nobody sees the room any more. */
  | "room:left";

export function tellRoom(room: HTMLElement, event: RoomEvent): void {
  room.dispatchEvent(new CustomEvent(event));
}

export function onRoomEvent(
  within: Element,
  event: RoomEvent,
  react: () => void,
  signal: AbortSignal,
): void {
  within
    .closest("[data-room]")
    ?.addEventListener(event, react, { signal });
}
