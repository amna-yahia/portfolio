/**
 * On the first visit the wall comes up out of the dark.
 *
 * Both times are in milliseconds. The script below runs before anything else
 * does, so on a slow connection the lights don't have to wait for the gallery:
 * after a moment they come on by themselves.
 */

/** The longest anyone waits in the dark. */
export const PATIENCE = 1600;

/** How long the lights take to come up, with the frames appearing one by one. */
export const ENTRANCE = 2300;

/**
 * Turns the lights off before anything is drawn. Only on the first visit to the
 * wall, and not for people who asked for less motion.
 */
export const dimTheLights = `(() => {
  try {
    const seen = sessionStorage.getItem("seen");
    sessionStorage.setItem("seen", "yes");
    if (seen || location.pathname !== "/") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { dataset } = document.documentElement;
    dataset.lights = "off";
    setTimeout(() => {
      if (dataset.lights === "off") dataset.lights = "rising";
    }, ${PATIENCE});
  } catch {}
})()`;
