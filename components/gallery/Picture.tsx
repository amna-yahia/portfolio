import type { ReactNode } from "react";
import { profile } from "@/data/profile";
import type { RoomId } from "@/data/rooms";
import Painting from "./Painting";
import styles from "./Picture.module.css";
import Portrait from "./Portrait";
import Print from "./Print";

/**
 * What hangs in each frame.
 *
 * The wall and the room show the same picture, and that is what makes it feel
 * like walking into it. Sizes are relative to the opening of the frame.
 */
const pictures: Record<RoomId, (isInRoom: boolean) => ReactNode> = {
  about: (isInRoom) => (
    <>
      {/* One skin, drawn three times: for the wall, for a phone up close, and for a large window. */}
      <Print
        name={isInRoom ? "leopard-skin-close" : "leopard-skin"}
        large={isInRoom ? "fine/leopard-skin" : undefined}
        className={styles.backdrop}
        part="backdrop"
      />
      <span className={styles.art} data-part="art">
        <span className={styles.medal}>
          <Portrait alt={isInRoom ? `Portrait of ${profile.name}` : ""} />
        </span>
      </span>
    </>
  ),

  experience: () => (
    <span className={`${styles.art} ${styles.sheet}`} data-part="art">
      <Print name="olive" className={styles.print} />
    </span>
  ),

  projects: () => (
    <span className={`${styles.art} ${styles.cover}`} data-part="art">
      <b aria-hidden="true">Projects</b>
      <Print name="leopard" className={styles.print} />
    </span>
  ),

  "beyond-frontend": (isInRoom) => (
    <span className={`${styles.art} ${styles.canvas}`} data-part="art">
      {/* In the room the large one lies on top. Until it's here you see the one from the wall. */}
      <Painting sizes="(max-width: 639px) 90vw, 24vw" />
      {isInRoom && <Painting sizes="110vw" />}
    </span>
  ),

  skills: () => (
    <span className={styles.art} data-part="art">
      <Print name="zebra" className={styles.print} />
    </span>
  ),

  contact: () => (
    <span className={`${styles.art} ${styles.sign}`} data-part="art">
      <b aria-hidden="true">hello?</b>
    </span>
  ),
};

export default function Picture({
  room,
  isInRoom = false,
}: {
  room: RoomId;
  isInRoom?: boolean;
}) {
  return pictures[room](isInRoom);
}
