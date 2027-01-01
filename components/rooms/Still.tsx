import Print from "@/components/gallery/Print";
import type { DrawingName } from "@/data/drawings";
import type { StillName } from "@/data/projects";
import { vars } from "@/lib/css";
import styles from "./Still.module.css";

type Drawing = {
  print: DrawingName;
  ground: string;
  /** Width divided by height. */
  shape: number;
  /** Which part of the print shows, in percent of the picture. */
  left: string;
  top: string;
  width: string;
};

const DRAWINGS: Record<StillName, Drawing> = {
  suitcase: {
    print: "cow",
    ground: "var(--olive)",
    shape: 5 / 4,
    left: "-26.4%",
    top: "23.8%",
    width: "131.2%",
  },
  "coffee-pot": {
    print: "leopard-skin",
    ground: "var(--fuchsia)",
    shape: 1,
    left: "6%",
    top: "8%",
    width: "125%",
  },
  stethoscope: {
    print: "scales",
    ground: "var(--ivory)",
    shape: 5 / 7,
    left: "-30.8%",
    top: "19%",
    width: "139.3%",
  },
  shop: {
    print: "zebra",
    ground: "var(--moss)",
    shape: 5 / 4,
    left: "-3.7%",
    top: "5.9%",
    width: "148.8%",
  },
};

/** A small framed picture: one of the prints, cut to a shape, with line work on top. */
export default function Still({ name, alt }: { name: StillName; alt: string }) {
  const { print, ground, shape, left, top, width } = DRAWINGS[name];

  return (
    <div
      className={styles.still}
      style={vars({
        "--ground": ground,
        "--shape": shape,
        "--stretch": Math.sqrt(shape).toFixed(3),
        "--mask": `url("/art/stills/${name}-mask.svg")`,
        "--left": left,
        "--top": top,
        "--width": width,
      })}
    >
      <div className={styles.cut}>
        <Print name={print} className={styles.print} isLate />
      </div>
      <img src={`/art/stills/${name}.svg`} alt={alt} loading="lazy" />
    </div>
  );
}
