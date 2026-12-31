/* Two small line icons, drawn to match the 2px rules used across the site.
   Both are decorative: the text next to them already says what the link does. */

const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 18 18",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

/** An external link. */
export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M5 13 13 5M6 5h7v7" />
    </svg>
  );
}

/** A file download. */
export function ArrowDown({ className }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M9 3v9M5 8.5 9 12.5l4-4M4 15h10" />
    </svg>
  );
}
