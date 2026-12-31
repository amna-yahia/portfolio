import Image from "next/image";
import { about, principles } from "@/data/about";
import portrait from "@/public/amna.webp";
import styles from "./About.module.css";

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <div className={styles.row}>
          <div>
            <header className="sec-head">
              <h2 id="about-title">
                About<span className="dot">.</span>
              </h2>
            </header>
            <p className={styles.lead}>{about.lead}</p>
            <p className={styles.now}>
              <span className={`hand ${styles.nowLabel}`}>{about.now.label}</span>
              {about.now.text}
            </p>
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph} className={styles.paragraph}>
                {paragraph}
              </p>
            ))}
          </div>

          <figure className={styles.visual}>
            <span className={styles.patch} aria-hidden="true" />
            <div className={styles.arch}>
              <Image
                className={styles.photo}
                src={portrait}
                alt="Amna Yahia smiling in warm sunlight, shading her eyes with one hand."
                /* The frame is 280px wide, or 64vw on screens narrower than
                   438px, and the CSS zooms the photo 1.45x inside it, so ask
                   for that much. */
                sizes="(max-width: 437px) 93vw, 406px"
                placeholder="blur"
              />
            </div>
            <span className={`tape ${styles.tapeLeft}`} aria-hidden="true" />
            <span className={`tape ${styles.tapeRight}`} aria-hidden="true" />
            <figcaption className={`hand ${styles.caption}`}>
              that&apos;s me, Amona{" "}
              <span lang="ar" dir="rtl" className={styles.arabic}>
                أمونة
              </span>
            </figcaption>
          </figure>
        </div>

        <div className={styles.approach}>
          <h3 className={styles.approachTitle}>{principles.heading}</h3>
          <ul className={styles.principles}>
            {principles.items.map((principle) => (
              <li key={principle.title} className={styles.principle}>
                <h4 className={styles.principleTitle}>{principle.title}</h4>
                <p className={styles.principleBody}>{principle.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
