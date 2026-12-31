import Print from "@/components/gallery/Print";
import Room from "@/components/gallery/Room";
import { Bar, RoomPicture, Scroll, WayOn } from "@/components/gallery/RoomParts";
import { rise } from "@/components/gallery/rise";
import { beyondIntro, papers } from "@/data/beyond";
import { pieceOf } from "@/data/rooms";
import styles from "./BeyondRoom.module.css";
import Thread from "./Thread";

/** The back of the painting, with papers pinned to it and one thread through all of them. */
export default function BeyondRoom() {
  return (
    <Room
      id="beyond-frontend"
      className={styles.beyond}
      bar={<Bar id="beyond-frontend" />}
    >
      <Scroll>
        <div className={styles.papers} data-part="papers">
          <RoomPicture id="beyond-frontend" />
          <header className={`${styles.paper} ${styles.title}`} {...rise()}>
            <span className={styles.skin}>
              <Print name="scales" className={styles.print} />
            </span>
            <h1 id="beyond-frontend-title" data-part="start" tabIndex={-1}>
              {pieceOf("beyond-frontend").title}
            </h1>
            <p>{beyondIntro}</p>
          </header>
          {papers.map(({ title, text, mine }, index) => (
            <article key={title} className={styles.paper} {...rise(index + 1)}>
              <h2>{title}</h2>
              <p>{text}</p>
              <p className={styles.mine}>{mine}</p>
            </article>
          ))}
          <Thread />
          <WayOn id="beyond-frontend" onPlates className={styles.wayOn} />
        </div>
      </Scroll>
    </Room>
  );
}
