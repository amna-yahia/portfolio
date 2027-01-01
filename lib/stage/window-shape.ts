/** Phones and upright tablets. */
const SMALL =
  "(max-width: 639px), (max-width: 759px) and (max-aspect-ratio: 4/3), (max-aspect-ratio: 17/20)";

/**
 * The window shapes the camera and the painter need to know about.
 *
 * The rooms' stylesheets ask the same questions, so change both together. The
 * wall has a hang of its own for phones, and decides that in its stylesheets.
 */
export function watchWindow() {
  return {
    /** Prints can be smaller, and Experience puts its branch above the words. */
    small: matchMedia(SMALL),
    /** Rooms put the picture above the words. */
    upright: matchMedia(
      "(max-width: 639px), (max-width: 759px) and (max-aspect-ratio: 4/3), (max-aspect-ratio: 1/1)",
    ),
    /** About puts its page under the portrait. A phone held sideways has no room for that. */
    stacked: matchMedia(
      "(max-width: 759px) and (max-aspect-ratio: 4/3), (max-aspect-ratio: 1/1)",
    ),
    /** Beyond frontend shows all of its papers at once. */
    roomy: matchMedia("(min-width: 1000px) and (aspect-ratio > 1/1)"),
    /** The visitor asked for less motion. */
    calm: matchMedia("(prefers-reduced-motion: reduce)"),
    /** There is a pointer that can rest on something. */
    hover: matchMedia("(hover: hover)"),
  };
}

export type WindowShape = ReturnType<typeof watchWindow>;

/** Phones and tablets have less memory, so they only hold the pictures of the last room. */
export function holdsOneRoom({ small, hover }: WindowShape): boolean {
  return small.matches || !hover.matches;
}
