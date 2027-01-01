"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { startGallery } from "@/lib/stage/start";
import styles from "./Gallery.module.css";
import { useFirstRoom } from "./useFirstRoom";

type GalleryProps = {
  wall: ReactNode;
  rooms: ReactNode;
};

/**
 * The stage. Everything on it is rendered once, on the server. From then on
 * lib/stage moves it, without React rendering anything again.
 */
export default function Gallery({ wall, rooms }: GalleryProps) {
  const root = useRef<HTMLDivElement>(null);
  const isInside = useFirstRoom() !== null;

  useEffect(() => startGallery(root.current!), []);

  return (
    <div
      ref={root}
      data-inside={isInside || undefined}
      data-placed={!isInside || undefined} // only a room has to be placed first
    >
      <main className={styles.camera} data-stage="camera">
        <div className={styles.wall} data-stage="wall" inert={isInside}>
          {wall}
        </div>
        <div className={styles.layer} data-stage="layer" hidden={!isInside}>
          {rooms}
        </div>
      </main>
    </div>
  );
}
