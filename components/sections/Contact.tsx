import CopyButton from "@/components/CopyButton";
import { ArrowDown, ArrowUpRight } from "@/components/icons";
import { contact, profile } from "@/data/profile";
import type { Resume } from "@/lib/resume";
import styles from "./Contact.module.css";

export default function Contact({ resumes }: { resumes: Resume[] }) {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <span className={`blob cheetah ${styles.blob}`} aria-hidden="true" />

      <div className={`wrap ${styles.grid}`}>
        <div>
          <header className="sec-head">
            <h2 id="contact-title">
              Contact<span className="dot">.</span>
            </h2>
          </header>
          <p className={styles.lead}>{contact.lead}</p>
          <p className={styles.body}>{contact.body}</p>
          <p className={styles.email}>
            <a className={`link ${styles.address}`} href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <CopyButton value={profile.email} what="email address" />
          </p>
        </div>

        <div className={styles.card}>
          <span className={`tape ${styles.tape}`} aria-hidden="true" />

          <h3 className="label">Profiles</h3>
          <ul className={styles.rows}>
            {profile.links.map((link) => (
              <li key={link.label}>
                <a
                  className={styles.row}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.rowText}>
                    <span className={styles.rowTitle}>{link.label}</span>
                    <span className={styles.rowMeta}>{link.handle}</span>
                    <span className="visually-hidden">(opens in a new tab)</span>
                  </span>
                  <ArrowUpRight className={styles.icon} />
                </a>
              </li>
            ))}
          </ul>

          {resumes.length > 0 && (
            <>
              <h3 className={`label ${styles.second}`}>Resume</h3>
              <ul className={styles.rows}>
                {resumes.map((resume) => (
                  <li key={resume.id}>
                    <a className={styles.row} href={resume.href} download={resume.fileName}>
                      <span className={styles.rowText}>
                        <span className={styles.rowTitle}>{resume.label}</span>
                        <span className={styles.rowMeta}>
                          <span className="visually-hidden">resume, download </span>
                          {resume.meta}
                        </span>
                      </span>
                      <ArrowDown className={`${styles.icon} ${styles.iconDown}`} />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
