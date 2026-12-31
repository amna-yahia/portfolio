import { partOf, requirePart } from "./elements";
import { backdropAt, cameraAt, pictureAt, roomInFrame, type Shot } from "./shot";

/**
 * A film is the set of animations that together walk you into a frame.
 * Leaving is the same film played backwards, so you can turn round half way.
 */

/** Milliseconds from the wall to the room. */
export const TRIP = 1350;
/** The way home is a little quicker, and backwards. */
export const HOMEWARD = -1.25;

const STEPS = 36;

function ease(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

const progress = Array.from({ length: STEPS + 1 }, (_, i) => ease(i / STEPS));

function play(element: HTMLElement, keyframes: Keyframe[]): Animation {
  return element.animate(keyframes, {
    duration: TRIP,
    easing: "linear", // the easing is already in the keyframes
    fill: "both",
  });
}

function move(
  element: HTMLElement,
  transformAt: (progress: number) => string,
): Animation {
  return play(
    element,
    progress.map((at) => ({ transform: transformAt(at) })),
  );
}

/** The camera and the frame. All of it is painted already, so it can start on the next frame. */
export function wallFilm(
  camera: HTMLElement,
  piece: HTMLElement,
  shot: Shot,
): Animation[] {
  const film = [
    move(camera, (at) => cameraAt(shot, at)),
    move(requirePart(piece, "art"), (at) => pictureAt(shot, at)),
  ];

  // The moulding is nearer to you than the wall, so it opens up a little more.
  const moulding = partOf(piece, "moulding");
  if (moulding) film.push(move(moulding, (at) => `scale(${1 + 0.16 * at})`));

  const backdrop = partOf(piece, "backdrop");
  if (backdrop) film.push(move(backdrop, (at) => backdropAt(shot, at)));

  return film;
}

/** The last moment of the walk, held still: the wall from up close, with the room in its frame. */
export function holdCloseUp(film: Animation[], layer: HTMLElement, shot: Shot): Animation[] {
  const inFrame = { transform: roomInFrame(shot) };
  const closeUp = [...film, play(layer, [inFrame, inFrame])];
  for (const animation of closeUp) {
    animation.pause();
    animation.currentTime = TRIP;
  }
  return closeUp;
}

/** The room behind the picture. It can be drawn on the way: nobody sees it in the first half. */
export function roomFilm(
  layer: HTMLElement,
  room: HTMLElement,
  shot: Shot,
): Animation[] {
  const film = [
    play(layer, [
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: 0.52 },
      { opacity: 1, offset: 0.8 },
      { opacity: 1, offset: 1 },
    ]),
    move(requirePart(room, "art"), (at) => pictureAt(shot, at)),
  ];

  const backdrop = partOf(room, "backdrop");
  if (backdrop) film.push(move(backdrop, (at) => backdropAt(shot, at)));

  return film;
}
