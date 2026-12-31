"use client";

import { useEffect, useState } from "react";
import { stripePath, TITLE_STRIPE, titleStripePath } from "@/lib/stripes";
import styles from "./SkillsRoom.module.css";

const SHORT_STRIPE = { index: 4, width: 320 };

/**
 * A stripe of the zebra behind one line of skills.
 *
 * It's drawn in the browser, for the width of the window, so the hairs along
 * its edge don't get stretched.
 */
export function Stripe({ index }: { index: number }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const share = innerWidth > innerHeight ? 0.7 : 0.92;
    setWidth(Math.round(innerWidth * share));
  }, []);

  if (!width) return null;
  return (
    <svg
      viewBox={`0 0 ${width} 100`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path fill="currentColor" d={stripePath(index, width)} />
    </svg>
  );
}

/**
 * The dark stripe the title is written on. In a wide window it runs down from
 * the top. In an upright one that would hide the zebra's face, so there it's a
 * short one. The stylesheet shows one of the two.
 *
 * Their shapes never change, but drawn on the server they would add 4 KB to every page.
 */
export function TitleStripe() {
  const [paths, setPaths] = useState<{ long: string; short: string }>();
  useEffect(() => {
    setPaths({
      long: titleStripePath(),
      short: stripePath(SHORT_STRIPE.index, SHORT_STRIPE.width),
    });
  }, []);

  if (!paths) return null;
  return (
    <>
      <svg
        className={styles.long}
        viewBox={`0 0 ${TITLE_STRIPE.width} ${TITLE_STRIPE.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path fill="currentColor" d={paths.long} />
      </svg>
      <svg
        className={styles.short}
        viewBox={`0 0 ${SHORT_STRIPE.width} 100`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path fill="currentColor" d={paths.short} />
      </svg>
    </>
  );
}
