"use client";

import type { ReactNode } from "react";
import type { RoomId } from "@/data/rooms";
import { classes } from "@/lib/css";
import styles from "./Room.module.css";
import { useFirstRoom } from "./useFirstRoom";

type RoomProps = {
  id: RoomId;
  /** The way back and the plan. They come first, also for the keyboard. */
  bar: ReactNode;
  className?: string;
  children: ReactNode;
};

/** The walls of a room. What is in it is rendered on the server and passed in. */
export default function Room({ id, bar, className, children }: RoomProps) {
  const isOpen = useFirstRoom() === id || undefined;

  return (
    <section
      className={classes(styles.room, className)}
      aria-labelledby={`${id}-title`}
      data-room={id}
      data-open={isOpen}
      data-settled={isOpen}
    >
      {bar}
      {children}
    </section>
  );
}
