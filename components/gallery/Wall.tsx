import { profile, wallCard } from "@/data/profile";
import { pieces } from "@/data/rooms";
import Frame from "./Frame";
import Print from "./Print";
import styles from "./Wall.module.css";

export default function Wall() {
  return (
    <>
      <div className={styles.plaster} />
      <div className={styles.shade} />
      <div className={styles.dusk} />
      <div className={styles.scene}>
        <div className={styles.floor} aria-hidden="true" />
        <h1 className={styles.name} aria-label={profile.name}>
          <span>AMNA</span>{" "}
          <span>
            YA<i>H</i>IA
          </span>
        </h1>
        <div className={styles.card} data-aside>
          <strong>{wallCard.title}</strong>
          <span className={styles.long}>{wallCard.text}</span>
          <em>{wallCard.hint}</em>
        </div>
        <nav aria-label="Gallery">
          <ul className={styles.frames}>
            {pieces.map((piece, order) => (
              <Frame key={piece.id} piece={piece} order={order} />
            ))}
          </ul>
        </nav>
        <Bench />
      </div>
    </>
  );
}

function Bench() {
  return (
    <div className={styles.bench} data-aside aria-hidden="true">
      <span className={styles.hide}>
        <Print name="cow" className={styles.print} />
      </span>
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
