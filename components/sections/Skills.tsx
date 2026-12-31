import { skills } from "@/data/skills";
import styles from "./Skills.module.css";

export default function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="wrap split">
        <header className="sec-head">
          <h2 id="skills-title">
            Skills<span className="dot">.</span>
          </h2>
          <p className="sec-sub">
            Grouped by the kind of work they belong to.
          </p>
        </header>

        <dl className={styles.groups}>
          {skills.map((group) => (
            <div key={group.name} className={styles.group}>
              <dt className={styles.name}>{group.name}</dt>
              <dd>
                <ul className={styles.items}>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                {group.note && <p className={styles.note}>{group.note}</p>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
