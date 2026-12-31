const NAMES = [
  "Material UI",
  "Tailwind CSS",
  "React Query",
  "RTK Query",
  "Redux Toolkit",
  "REST APIs",
  "right-to-left",
];

const NO_BREAK_SPACE = "\u00a0";
const WORD_JOINER = "\u2060";

/** Keeps the names in a text whole, so no line ends in the middle of one. */
export function keepNames(text: string): string {
  return NAMES.reduce(
    (kept, name) =>
      kept.replaceAll(
        name,
        name.replaceAll(" ", NO_BREAK_SPACE).replaceAll("-", `-${WORD_JOINER}`),
      ),
    text,
  );
}
