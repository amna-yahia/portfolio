import type { CSSProperties } from "react";

type CustomProperties = Record<`--${string}`, string | number>;

/** Lets a style prop carry custom properties, which React's types don't know. */
export function vars(properties: CustomProperties): CSSProperties {
  return properties as CSSProperties;
}

export function percent(fraction: number): string {
  return `${(fraction * 100).toFixed(3)}%`;
}

export function classes(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}
