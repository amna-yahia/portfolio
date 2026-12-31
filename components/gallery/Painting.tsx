"use client";

import { useState } from "react";
import styles from "./Picture.module.css";

/** The Reverse of a Framed Painting, from the collection of SMK in Copenhagen. */
const FILE =
  "Cornelius_Norbertus_Gijsbrechts_-_Trompe_l%27oeil._The_Reverse_of_a_Framed_Painting_-_Google_Art_Project.jpg";

/** Widths that Wikimedia keeps ready. */
const WIDTHS = [1280, 1920, 3840];

function urlOf(width: number): string {
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/${FILE}/${width}px-${FILE}`;
}

/**
 * This is the only picture that comes from another server, so it may be late,
 * or never come. Until it is here you see bare canvas on its stretcher.
 *
 * It loads once it is on the screen. In the room that is when the room opens,
 * on the wall when the lights come on: the stylesheet hides it until then.
 */
export default function Painting({ sizes }: { sizes: string }) {
  const [isHere, setIsHere] = useState(false);

  // It can be here before React is, and then there is no load event any more.
  function check(image: HTMLImageElement | null) {
    if (image?.complete && image.naturalWidth > 0) setIsHere(true);
  }

  return (
    <img
      ref={check}
      className={styles.painting}
      srcSet={WIDTHS.map((width) => `${urlOf(width)} ${width}w`).join(", ")}
      src={urlOf(WIDTHS[0])}
      sizes={sizes}
      alt=""
      loading="lazy"
      fetchPriority="low"
      referrerPolicy="no-referrer"
      data-late
      data-here={isHere || undefined}
      onLoad={() => setIsHere(true)}
    />
  );
}
