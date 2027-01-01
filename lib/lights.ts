/**
 * On the first visit the wall comes up out of the dark.
 *
 * All times are in milliseconds. The script below runs before anything else
 * does, so on a slow connection the lights don't have to wait for the gallery:
 * after a moment they come on by themselves.
 */

/** The longest anyone waits in the dark for pictures that are still on their way. */
export const PATIENCE = 1600;

/** The longest they wait for the graphics card. */
const DRAWING = 3000;

/** How long the lights take to come up, with the frames appearing one by one. */
export const ENTRANCE = 2300;

declare global {
  interface Window {
    /** Only there if the lights were off at first. */
    framesAreDrawn?: Promise<void>;
  }
}

/**
 * Turns the lights off before anything is drawn. Only on the first visit to the
 * wall, and not for people who asked for less motion.
 *
 * Drawing the frames for the first time keeps the graphics card busy for up to a
 * second, and nothing can move on the screen meanwhile. So it happens in the
 * dark, right after the first picture, with frames too faint to see. A few
 * frames later the browser has to wait for the card: after eight it is done.
 *
 * One moment is bad for it. A second after a page has arrived, Chrome clears the
 * page before it away, and no script runs until the card is free for that. So
 * there the drawing starts either well before that moment or right after it.
 */
export const dimTheLights = `(() => {
  try {
    const seen = sessionStorage.getItem("seen");
    sessionStorage.setItem("seen", "yes");
    if (seen || location.pathname !== "/") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { dataset } = document.documentElement;
    dataset.lights = "off";
    let drawn;
    window.framesAreDrawn = new Promise((done) => {
      drawn = done;
      setTimeout(done, ${DRAWING});
    });
    setTimeout(async () => {
      await framesAreDrawn;
      if (dataset.lights === "off") dataset.lights = "rising";
    }, ${PATIENCE});
    new PerformanceObserver((paints, observer) => {
      observer.disconnect();
      const isChrome = paints.getEntriesByName("first-paint").length > 0; // only there
      const [answer] = performance.getEntriesByType("navigation");
      const age = performance.now() - (answer?.responseStart ?? 0);
      setTimeout(() => {
        dataset.drawn = "";
        let frames = 8;
        requestAnimationFrame(function next() {
          if (--frames) requestAnimationFrame(next);
          else drawn();
        });
      }, isChrome && age > 300 ? 1100 - age : 0);
    }).observe({ type: "paint", buffered: true });
  } catch {}
})()`;
