"use client";

import { useEffect, useRef, useState } from "react";
import { vars } from "@/lib/css";
import { lace, type Lacing, type Sheet } from "@/lib/lacing";
import styles from "./BeyondRoom.module.css";

/** The fuchsia thread, laced from pin to pin along the papers it is drawn over. */
export default function Thread() {
  const svg = useRef<SVGSVGElement>(null);
  const [lacing, setLacing] = useState<Lacing | null>(null);

  useEffect(() => {
    const board = svg.current!.parentElement!;
    const papers = [
      ...board.querySelectorAll<HTMLElement>(":scope > header, :scope > article"),
    ];

    // A font that arrives late or a larger text size moves the papers, so the
    // thread is laced again whenever one of them changes.
    const observer = new ResizeObserver(() => {
      if (!board.offsetWidth) return; // the room is closed
      const sheets = papers.map(
        (paper): Sheet => ({
          left: paper.offsetLeft,
          top: paper.offsetTop,
          width: paper.offsetWidth,
          height: paper.offsetHeight,
        }),
      );
      setLacing(lace(sheets, board.offsetWidth, board.offsetHeight));
    });
    [board, ...papers].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svg}
      className={styles.thread}
      viewBox={lacing ? `0 0 ${lacing.width} ${lacing.height}` : undefined}
      aria-hidden="true"
    >
      {lacing && (
        <>
          <path className={styles.shadow} pathLength={1} d={lacing.path} />
          <path className={styles.cord} pathLength={1} d={lacing.path} />
          <path className={styles.twist} d={lacing.path} />
          {lacing.nails.map(({ x, y }) => (
            <Nail key={`${x} ${y}`} x={x} y={y} />
          ))}
          {lacing.pins.map(({ x, y, order }) => (
            <Pin key={order} x={x} y={y} order={order} />
          ))}
        </>
      )}
    </svg>
  );
}

type Position = { x: number; y: number };

/** Brass, through the top of every paper. */
function Pin({ x, y, order }: Position & { order: number }) {
  return (
    <g
      className={styles.pin}
      transform={`translate(${x} ${y})`}
      style={vars({ "--d": order })}
    >
      <circle cx="1" cy="3" r="6.6" fill="#1a110990" />
      <circle r="7" fill="#8d692f" />
      <circle cx="-.4" cy="-.6" r="6" fill="#c89d5c" />
      <circle cx="-1.6" cy="-2.2" r="3.4" fill="#ecd09c" />
      <circle cx="-2.4" cy="-3.1" r="1.4" fill="#fff6dd" />
    </g>
  );
}

/** Iron, where the thread turns to the next row. */
function Nail({ x, y }: Position) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="1" cy="1.6" r="4.6" fill="#1a110980" />
      <circle r="5" fill="#2b2119" />
      <circle cx="-1.4" cy="-1.6" r="1.7" fill="#a08a68" />
    </g>
  );
}
