import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/profile";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: `Page not found | ${profile.name}`,
};

export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <p className="hand">nothing here</p>
      <h1 className={styles.title}>This page doesn&apos;t exist.</h1>
      <p className={styles.body}>
        The link may be old, or the address may have a typo.
      </p>
      <Link className="btn solid" href="/">
        Back to the portfolio
      </Link>
    </main>
  );
}
