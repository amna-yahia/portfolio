import Room from "@/components/gallery/Room";
import { Bar, RoomPicture, Scroll } from "@/components/gallery/RoomParts";
import { rise } from "@/components/gallery/rise";
import { profile } from "@/data/profile";
import styles from "./AboutRoom.module.css";
import Stories from "./Stories";

/** The leopard wall. This room is one screen, so the way back never leaves it. */
export default function AboutRoom() {
  const { latin, arabic } = profile.nickname;

  return (
    <Room id="about" className={styles.about} bar={<Bar id="about" />}>
      <RoomPicture id="about" />
      <p className={styles.plate} {...rise()}>
        {latin}{" "}
        <span lang="ar" dir="rtl">
          {arabic}
        </span>
        , on leopard
      </p>
      <Scroll>
        <Stories />
      </Scroll>
    </Room>
  );
}
