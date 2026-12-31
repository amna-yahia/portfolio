import Print from "@/components/gallery/Print";
import Room from "@/components/gallery/Room";
import { Bar, RoomPicture, Scroll, WayOn } from "@/components/gallery/RoomParts";
import { rise } from "@/components/gallery/rise";
import { invitation, profile } from "@/data/profile";
import { getResume } from "@/lib/resume";
import styles from "./ContactRoom.module.css";

/** The lit sign from the green frame, and four ways to answer it. */
export default function ContactRoom() {
  const resume = getResume();

  return (
    <Room id="contact" className={styles.contact} bar={<Bar id="contact" />}>
      <RoomPicture id="contact" />
      <Scroll>
        <div className={styles.invitation}>
          <h1 id="contact-title" data-part="start" tabIndex={-1} {...rise()}>
            {invitation.question}
          </h1>
          <p className={styles.answer} {...rise(1)}>
            {invitation.answer}
          </p>
          <a
            className={styles.mail}
            href={`mailto:${profile.email}`}
            {...rise(2)}
          >
            {profile.email}
          </a>
          <p className={styles.links} {...rise(3)}>
            {profile.links.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener">
                {label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ))}
            {resume && (
              <a href={resume.href} download={resume.fileName}>
                Download CV
                <span className="visually-hidden"> ({resume.size})</span>
              </a>
            )}
          </p>
          <p className={styles.openTo} {...rise(4)}>
            {invitation.openTo}
          </p>
        </div>
        <WayOn id="contact" className={styles.wayOn} />
        <div className={styles.velvet}>
          <Print name="velvet" className={styles.channels} isLate />
        </div>
      </Scroll>
    </Room>
  );
}
