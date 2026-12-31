import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/profile";
import { WALL_PATH } from "@/data/rooms";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: `Page not found | ${profile.name}`,
};

/** An empty frame on the same wall. */
export default function NotFound() {
  return (
    <main className={styles.wall}>
      <div className={styles.frame}>
        <img src="/art/frame-contact.svg" alt="" />
        <p aria-hidden="true">404</p>
      </div>
      <h1>Nothing hangs here.</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Link href={WALL_PATH}>Back to the gallery</Link>
    </main>
  );
}
