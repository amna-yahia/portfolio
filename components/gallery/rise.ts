import { vars } from "@/lib/css";

/**
 * Spread this on anything that should come in softly once you are inside a
 * room. Higher numbers come later.
 */
export function rise(order = 0) {
  return { "data-rise": "", style: vars({ "--d": order }) };
}
