export function wait(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

export function nextFrame(): Promise<void> {
  return new Promise((done) => requestAnimationFrame(() => done()));
}

/** Waits until the browser has nothing better to do. */
export function idle(): Promise<void> {
  return new Promise((done) => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => done(), { timeout: 1200 });
    } else {
      setTimeout(done, 200); // Safari
    }
  });
}
