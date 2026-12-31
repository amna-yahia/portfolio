"use client";

import { useEffect, useState } from "react";
import styles from "./SectionNav.module.css";

export type NavItem = {
  /** The id of the section this link scrolls to. */
  id: string;
  label: string;
  /** Renders the link as the highlighted call to action. */
  emphasis?: boolean;
};

/**
 * The floating section nav. Works as plain anchor links without JavaScript;
 * with it, the link for the section currently on screen is marked as current.
 */
export default function SectionNav({ items }: { items: NavItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const lastId = sections[sections.length - 1].id;
    const onScreen = new Set<string>();

    const update = () => {
      // At the end of the page the line below can no longer tell the last
      // sections apart: on a tall screen several of them fit at once. The one
      // the visitor asked for (the URL hash) is current if it starts on
      // screen. Otherwise the last one is.
      const atPageEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (!atPageEnd) {
        setActiveId(items.find((item) => onScreen.has(item.id))?.id ?? null);
        return;
      }
      const asked = sections.find(
        (section) => `#${section.id}` === window.location.hash
      );
      const askedIsOnScreen =
        asked !== undefined && asked.getBoundingClientRect().top >= 0;
      setActiveId(askedIsOnScreen ? asked.id : lastId);
    };

    // A section counts as current while it crosses a line just above the
    // middle of the viewport. Sections never overlap, so at most one does.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onScreen.add(entry.target.id);
          else onScreen.delete(entry.target.id);
        }
        update();
      },
      { rootMargin: "-45% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
    };
  }, [items]);

  return (
    <nav className={styles.nav} aria-label="Sections">
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={
                item.emphasis ? `${styles.link} ${styles.emphasis}` : styles.link
              }
              href={`#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
