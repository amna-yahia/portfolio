import styles from "./SiteHeader.module.css";

export default function SiteHeader() {
  return (
    <header className={styles.bar}>
      <a className={styles.wordmark} href="#top" aria-label="Amna Yahia, back to top">
        amna<span className={styles.dot}>.</span>yahia
      </a>
      <a className={styles.status} href="#contact">
        <span className={styles.light} aria-hidden="true" />
        Open to roles
      </a>
    </header>
  );
}
