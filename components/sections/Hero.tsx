import type { CSSProperties } from "react";
import { profile } from "@/data/profile";
import type { Resume } from "@/lib/resume";
import styles from "./Hero.module.css";

/** One span per letter so each can take its turn in the entrance. */
function Letters({ word, startAt }: { word: string; startAt: number }) {
  return (
    <>
      {Array.from(word).map((letter, index) => (
        <span
          key={index}
          className={styles.letter}
          style={{ "--i": startAt + index } as CSSProperties}
        >
          {letter}
        </span>
      ))}
    </>
  );
}

export default function Hero({ resume }: { resume?: Resume }) {
  return (
    <section id="top" className={styles.hero}>
      <span className={`blob zebra ${styles.blobZebra}`} aria-hidden="true" />
      <span className={`blob cheetah ${styles.blobCheetah}`} aria-hidden="true" />

      <div className={`wrap ${styles.inner}`}>
        <p className={`hand ${styles.hello}`}>hello, I&apos;m</p>

        <h1 className={styles.name}>
          <span className="visually-hidden">{profile.name}</span>
          <span className={`${styles.row} ${styles.first}`} aria-hidden="true">
            <Letters word={profile.firstName} startAt={0} />
          </span>
          <span className={`${styles.row} ${styles.last}`} aria-hidden="true">
            <Letters word={profile.lastName} startAt={profile.firstName.length} />
          </span>
        </h1>

        <svg className={styles.scribble} viewBox="0 0 420 24" aria-hidden="true">
          <path
            d="M6 14 q40 -16 90 -4 t100 2 t100 -6 t118 4"
            fill="none"
            stroke="var(--pink)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M30 20 q60 -10 130 -2 t180 -4"
            fill="none"
            stroke="var(--amber)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".8"
          />
        </svg>

        <p className={styles.title}>{profile.title}</p>
        <ul className={`label ${styles.focus}`}>
          {profile.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className={styles.intro}>{profile.intro}</p>

        <div className={styles.actions}>
          <a className="btn solid" href="#projects">
            View projects
          </a>
          {resume && (
            <a className="btn ghost" href={resume.href} download={resume.fileName}>
              Download resume
            </a>
          )}
          <a className={`link ${styles.contactLink}`} href="#contact">
            Get in touch
          </a>
        </div>
      </div>

      <div className="cheetah-rule" aria-hidden="true" />
    </section>
  );
}
