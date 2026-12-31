import { type Box, pathOf, type Piece } from "@/data/rooms";
import { percent, vars } from "@/lib/css";
import styles from "./Frame.module.css";
import Picture from "./Picture";
import Print from "./Print";

/** The inner edge of a moulding. You see it while you walk through the frame. */
const LIP = 0.062;
/** The shadow images have this much air around the frame. */
const SHADOW_AIR = 0.12;

/** The picture is tucked under its frame a little, so no gap can show. */
function tuckOf(piece: Piece): number {
  if (piece.bare) return 0;
  return piece.oval ? 0.014 : 0.008;
}

function grow([left, top, right, bottom]: Box, x: number, y: number) {
  return {
    left: percent(left - x),
    top: percent(top - y),
    width: percent(right - left + x * 2),
    height: percent(bottom - top + y * 2),
  };
}

/** Where the frame hangs and how it moves. The stylesheet does the sums. */
function measurements({ wide, square, clear, size, ...piece }: Piece) {
  const [left, top, right, bottom] = clear;
  return {
    "--cx": wide.x,
    "--y": wide.y,
    "--w": wide.width,
    "--dx": (square.x - wide.x).toFixed(2),
    "--dy": (square.y - wide.y).toFixed(2),
    "--dw": (square.width - wide.width).toFixed(2),
    "--ds": piece.drop,
    "--tilt": piece.tilt,
    "--swing": `${piece.swing}deg`,
    "--ratio": `${size.width}/${size.height}`,
    "--mx": percent((left + right) / 2),
    "--my": percent((top + bottom) / 2),
    "--pad": percent(SHADOW_AIR),
    "--pad-y": percent((SHADOW_AIR * size.width) / size.height),
  } as const;
}

export default function Frame({
  piece,
  order,
}: {
  piece: Piece;
  order: number;
}) {
  const { id, size, opening } = piece;
  const tuck = tuckOf(piece);
  const picture = (
    <span
      className={styles.opening}
      data-part="opening"
      style={grow(opening, tuck, tuck)}
    >
      <Picture room={id} />
    </span>
  );

  return (
    <li
      className={styles.piece}
      data-piece={id}
      data-oval={piece.oval}
      data-bare={piece.bare}
      style={vars({ ...measurements(piece), "--i": order })}
    >
      <a className={styles.frame} href={pathOf(id)} data-room-link>
        <span
          className={styles.hanging}
          data-part="hanging"
          aria-hidden="true"
        >
          {piece.bare ? (
            <>
              {picture}
              <span className={styles.strap}>
                <Print name="scales" className={styles.print} />
              </span>
            </>
          ) : (
            <>
              {/* On the wall lies the shadow of the whole frame, on the picture only that of the moulding. */}
              <img
                className={`${styles.cast} ${styles.far}`}
                src={`/art/frame-${id}-cast.webp`}
                alt=""
                fetchPriority="low"
              />
              <span
                className={styles.lip}
                style={grow(opening, LIP, (LIP * size.width) / size.height)}
              />
              {picture}
              <img
                className={`${styles.cast} ${styles.near}`}
                src={`/art/frame-${id}-shadow.webp`}
                alt=""
                fetchPriority="low"
              />
              <Print
                name={`frame-${id}`}
                fine={piece.fine ? `fine/frame-${id}` : undefined}
                className={styles.moulding}
                part="moulding"
              />
            </>
          )}
        </span>
        <span className={styles.plaque} data-part="plaque">
          {piece.title}
          <span className="visually-hidden">. </span>
          <span className={styles.more}>{piece.line}</span>
        </span>
      </a>
    </li>
  );
}
