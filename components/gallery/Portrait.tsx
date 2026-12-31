import Image, { getImageProps } from "next/image";
import portrait from "@/public/amna.webp";

const source = {
  src: portrait,
  sizes: "(max-width: 639px) 90vw, 50vw",
};

/**
 * It is on the wall and in About. Both copies wait their turn, because on every
 * page but one something else matters more.
 */
export default function Portrait({ alt }: { alt: string }) {
  return <Image {...source} alt={alt} loading="eager" fetchPriority="low" />;
}

/** On that one page, About, the browser asks for it before anything else. */
export function PortraitFirst() {
  const { srcSet, sizes } = getImageProps({ ...source, alt: "" }).props;
  return (
    <link rel="preload" as="image" imageSrcSet={srcSet} imageSizes={sizes} fetchPriority="high" />
  );
}
