"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CopyButton.module.css";

type Status = "idle" | "copied" | "failed";

const RESET_AFTER_MS = 2000;

/**
 * Copies a value to the clipboard. A mailto link does nothing for someone
 * who reads their mail in a browser tab, so the address can be copied too.
 */
export default function CopyButton({
  value,
  what,
}: {
  value: string;
  /** What is being copied, for the accessible name: "email address". */
  what: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  async function copy() {
    let next: Status = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    setStatus(next);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setStatus("idle"), RESET_AFTER_MS);
  }

  const visibleLabel =
    status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy";
  const announcement =
    status === "copied"
      ? `Copied ${what}`
      : status === "failed"
        ? `Could not copy ${what}. Select it and copy it by hand.`
        : "";

  return (
    <>
      <button
        type="button"
        className={styles.button}
        onClick={copy}
        data-status={status}
      >
        {visibleLabel}
        {status === "idle" && <span className="visually-hidden"> {what}</span>}
      </button>
      <span className="visually-hidden" role="status">
        {announcement}
      </span>
    </>
  );
}
