import { education, roles } from "@/data/experience";
import styles from "./Experience.module.css";

export default function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="wrap split">
        <header className="sec-head">
          <h2 id="experience-title">
            Experience<span className="dot">.</span>
          </h2>
          <p className="sec-sub">
            Where I&apos;ve worked and what I&apos;ve been responsible for.
          </p>
        </header>

        <ol className={styles.timeline} role="list">
          {roles.map((role) => (
            <li key={`${role.company}-${role.period}`} className={styles.entry}>
              <p className={`hand ${styles.when}`}>{role.period}</p>
              <h3 className={styles.role}>{role.title}</h3>
              <p className={styles.where}>{role.company}</p>
              <p className={styles.summary}>{role.summary}</p>
              <ul className={`bullets ${styles.points}`} role="list">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {role.more && (
                <p className={styles.more}>
                  <a className="link" href={role.more.href}>
                    {role.more.label}
                  </a>
                </p>
              )}
            </li>
          ))}

          <li className={styles.entry}>
            <p className={`hand ${styles.when}`}>{education.period}</p>
            <h3 className={styles.role}>{education.degree}</h3>
            <p className={styles.where}>{education.school}</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
