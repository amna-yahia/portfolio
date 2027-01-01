import { type DrawingName, originalOf } from "@/data/drawings";
import type { Part } from "@/lib/stage/elements";

type PrintProps = {
  name: DrawingName;
  /** A finer drawing for inside a room, on screens with the memory for it. */
  large?: DrawingName;
  className?: string;
  part?: Part;
  /** Out of sight on the way in, so it is painted once you are there. */
  isLate?: boolean;
  /** Text lies on top of it. */
  isUnderText?: boolean;
};

/**
 * Something the stage paints onto a canvas (see lib/stage/paint.ts). All of it
 * is decoration, so it is hidden from screen readers.
 */
export default function Print({
  name,
  large,
  className,
  part,
  isLate,
  isUnderText,
}: PrintProps) {
  return (
    <>
      <canvas
        className={className}
        data-part={part}
        data-print={name}
        data-print-large={large}
        data-late={isLate}
        data-under-text={isUnderText || undefined}
        aria-hidden="true"
      />
      <noscript>
        <img className={className} src={originalOf(name)} alt="" />
      </noscript>
    </>
  );
}
