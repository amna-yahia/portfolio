import Room from "@/components/gallery/Room";
import { Bar, RoomPicture, Scroll, WayOn } from "@/components/gallery/RoomParts";
import { rise } from "@/components/gallery/rise";
import { pieceOf } from "@/data/rooms";
import { skills } from "@/data/skills";
import { classes } from "@/lib/css";
import { keepNames } from "@/lib/names";
import styles from "./SkillsRoom.module.css";
import { Stripe, TitleStripe } from "./Stripe";

/** One stripe of the zebra for each kind of skill. */
export default function SkillsRoom() {
  return (
    <Room id="skills" className={styles.skills} bar={<Bar id="skills" />}>
      <RoomPicture id="skills" />
      <Scroll>
        <div className={styles.bands}>
          <div className={styles.title} {...rise()}>
            <TitleStripe />
            <h1 id="skills-title" data-part="start" tabIndex={-1}>
              {pieceOf("skills").title}
            </h1>
          </div>
          {skills.map(({ name, items }, index) => {
            const isLight = index % 2 === 1;
            return (
              <div
                key={name}
                className={classes(styles.band, isLight && styles.light)}
                {...rise(index + 1)}
              >
                <Stripe index={index} />
                <h2>{name}</h2>
                <p>{keepNames(items.join(", "))}</p>
              </div>
            );
          })}
        </div>
        <WayOn id="skills" onPlates className={styles.wayOn} />
      </Scroll>
    </Room>
  );
}
