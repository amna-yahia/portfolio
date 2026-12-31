import Room from "@/components/gallery/Room";
import { Bar, RoomPicture, Scroll, WayOn } from "@/components/gallery/RoomParts";
import { rise } from "@/components/gallery/rise";
import { experience, type Stop } from "@/data/experience";
import { pieceOf } from "@/data/rooms";
import styles from "./ExperienceRoom.module.css";

/** A branch with an olive for every stop. The riper, the more recent. */
export default function ExperienceRoom() {
  return (
    <Room
      id="experience"
      className={styles.experience}
      bar={<Bar id="experience" />}
    >
      <RoomPicture id="experience" />
      <Scroll>
        <div className={styles.years}>
          <h1 id="experience-title" data-part="start" tabIndex={-1} {...rise()}>
            {pieceOf("experience").title}
          </h1>
          <ol>
            {experience.map((stop, index) => (
              <li key={stop.place} className={styles.stop} {...rise(index + 1)}>
                <Olive ripeness={stop.olive} />
                <div>
                  <h2>{stop.place}</h2>
                  <p className={styles.when}>
                    {stop.role}, <span>{stop.period}</span>
                  </p>
                  <p>{stop.text}</p>
                  {stop.points && (
                    <ul>
                      {stop.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <WayOn id="experience" className={styles.wayOn} />
        </div>
      </Scroll>
    </Room>
  );
}

/** From the shadow on the skin to the light on it. */
const SKINS: Record<Stop["olive"], [string, string, string, string]> = {
  ripe: ["#5b0a2d", "#9b0047", "#c34d7c", "#e39ab6"],
  turning: ["#5b0a2d", "#8a3a32", "#a9803c", "#c9c07a"],
  green: ["#40460f", "#6c7212", "#979a4e", "#c7c69b"],
};

function Olive({ ripeness }: { ripeness: Stop["olive"] }) {
  const [shade, skin, sheen, light] = SKINS[ripeness];

  return (
    <svg className={styles.olive} viewBox="0 0 60 76" aria-hidden="true">
      <path
        fill="none"
        stroke="#7a5a33"
        strokeWidth="3.4"
        strokeLinecap="round"
        d="M33 13C33 8 36 4 41 2"
      />
      <path
        fill={shade}
        d="M31 11c14-1 24 13 24 31S45 74 30 74 5 61 5 43 17 12 31 11Z"
      />
      <path
        fill={skin}
        d="M30 13c12 0 20 12 20 27S42 68 29 68 8 57 8 41s10-28 22-28Z"
      />
      <path
        fill={sheen}
        d="M24 22c6-3 11 1 11 9s-5 17-11 18-9-6-8-13 3-11 8-14Z"
      />
      <path
        fill={light}
        d="M25 27c3-1 5 1 4 5s-3 8-6 8-3-4-2-7 2-5 4-6Z"
      />
    </svg>
  );
}
