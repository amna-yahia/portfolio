import { profile } from "@/data/profile";
import styles from "./SiteFooter.module.css";

export default function SiteFooter() {
  return (
    <footer>
      <div className="cheetah-rule" aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        <p>Designed and built by {profile.name}.</p>
        <p>Next.js, TypeScript, and hand-written CSS.</p>
        <a className="link" href="#top">
          Back to top
        </a>
      </div>
    </footer>
  );
}
