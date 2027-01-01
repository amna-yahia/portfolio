import type { ReactNode } from "react";
import { pathOf, pieceAfter, pieceOf, pieces, type RoomId, WALL_PATH } from "@/data/rooms";
import { classes, percent, vars } from "@/lib/css";
import Picture from "./Picture";
import Print from "./Print";
import styles from "./Room.module.css";

/** The picture you walked into, as large as life. */
export function RoomPicture({ id }: { id: RoomId }) {
  return (
    <>
      <div className={styles.picture} data-part="picture">
        <Picture room={id} isInRoom />
      </div>
      <canvas
        className={styles.sharp}
        data-part="sharp"
        aria-hidden="true"
        hidden
      />
    </>
  );
}

/**
 * The part of a room that scrolls. Where there is no link in it, the browser
 * would make it a stop for the Tab key, and nobody could see where they are.
 */
export function Scroll({ children }: { children: ReactNode }) {
  return (
    <div className={styles.scroll} data-part="scroll" tabIndex={-1}>
      {children}
    </div>
  );
}

/** The top corners of a room: the way back on the left, the plan on the right. */
export function Bar({ id }: { id: RoomId }) {
  return (
    <div className={styles.bar} data-part="bar">
      <BackLink id={id} />
      <Plan current={id} />
    </div>
  );
}

/** The area of the little frame, whatever its shape. */
const MINIATURE = 48;

/**
 * A miniature of the frame you came through. The turned painting has no frame,
 * so its miniature gets one of python, like the strap it hangs from.
 */
function BackLink({ id }: { id: RoomId }) {
  const piece = pieceOf(id);
  const { bare, oval, size, opening } = piece;
  const { width, height } = bare ? { width: 1, height: 1 } : size;
  const [left, top, right, bottom] = bare ? [0.2, 0.2, 0.8, 0.8] : opening;
  const scale = MINIATURE / Math.sqrt(width * height);

  return (
    <a className={styles.back} href={WALL_PATH} data-room-link>
      <span
        className={styles.mini}
        data-bare={bare}
        aria-hidden="true"
        style={vars({
          "--mw": `${(width * scale).toFixed(1)}px`,
          "--mh": `${(height * scale).toFixed(1)}px`,
          "--ol": percent(left),
          "--ot": percent(top),
          "--or": percent(1 - right),
          "--ob": percent(1 - bottom),
          "--round": oval ? "50%" : "1px",
        })}
      >
        <i />
        <Print
          name={piece.bare ? "scales" : `frame-${piece.id}`}
          className={styles.print}
        />
        <svg viewBox="0 0 19 15">
          <path d="M18 7.5H2M8 1.5C6.7 4.5 4.6 6.5 1.5 7.5 4.6 8.5 6.7 10.5 8 13.5" />
        </svg>
      </span>
      <span className={styles.tag}>Back to the gallery</span>
    </a>
  );
}

/** The gallery in the size of a stamp, to walk straight into another room. */
function Plan({ current }: { current: RoomId }) {
  return (
    <nav className={styles.plan} aria-label="Gallery plan" data-part="plan">
      <ul>
        {pieces.map(({ id, title, oval, wide, size }) => (
          <li key={id}>
            <a
              href={pathOf(id)}
              data-room-link
              data-oval={oval}
              aria-label={title}
              aria-current={id === current ? "page" : undefined}
              style={vars({
                "--cx": wide.x,
                "--y": wide.y,
                "--w": wide.width,
                "--ratio": `${size.width}/${size.height}`,
              })}
            >
              <span aria-hidden="true">{title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type WayOnProps = {
  id: RoomId;
  /** Engraved on brass, for rooms where the picture is behind the links. */
  onPlates?: boolean;
  className?: string;
};

/** At the end of a room: back, or on to the next one. Shown where there is no plan. */
export function WayOn({ id, onPlates, className }: WayOnProps) {
  const next = pieceAfter(id);

  return (
    <nav
      className={classes(styles.wayOn, onPlates && styles.plates, className)}
      aria-label="Where to next"
    >
      <a href={WALL_PATH} data-room-link>
        Back to the gallery
      </a>
      {next && (
        <a href={pathOf(next.id)} data-room-link>
          Next: {next.title}
        </a>
      )}
    </nav>
  );
}
