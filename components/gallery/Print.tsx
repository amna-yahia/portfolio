import type { Part } from "@/lib/stage/elements";

type PrintProps = {
  /** The drawing in public/art, without its extension. */
  name: string;
  /** A finer version for inside a room, on screens with the memory for it. */
  large?: string;
  /** A finer version the wall changes to once everything else is done. */
  fine?: string;
  className?: string;
  part?: Part;
  /** Out of sight on the way in, so it is painted once you are there. */
  isLate?: boolean;
};

function drawing(name: string): string {
  return `/art/${name}.svg`;
}

/**
 * A drawing that the stage paints onto a canvas (see lib/stage/paint.ts).
 * All of them are decoration, so they are hidden from screen readers.
 */
export default function Print({
  name,
  large,
  fine,
  className,
  part,
  isLate,
}: PrintProps) {
  return (
    <>
      <canvas
        className={className}
        data-part={part}
        data-print={drawing(name)}
        data-print-large={large && drawing(large)}
        data-print-fine={fine && drawing(fine)}
        data-late={isLate}
        aria-hidden="true"
      />
      <noscript>
        <img className={className} src={drawing(name)} alt="" />
      </noscript>
    </>
  );
}
