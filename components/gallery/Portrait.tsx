import Image, { getImageProps } from "next/image";
import { profile } from "@/data/profile";
import portrait from "@/public/amna.webp";

/** On the wall it is not much larger than a coin. */
const ON_THE_WALL =
  "(max-width: 639px) 45vw, (max-width: 759px) and (max-aspect-ratio: 4/3) 45vw, (max-aspect-ratio: 17/20) 31vw, 20vw";
const UP_CLOSE = "(max-width: 639px) 90vw, 50vw";

/** It hangs on the wall and in About. Neither copy is asked for before the styles are here. */
export default function Portrait({ isInRoom }: { isInRoom: boolean }) {
  return (
    <>
      <Image
        src={portrait}
        sizes={ON_THE_WALL}
        data-sizes-up-close={UP_CLOSE} // the stage gets that one later
        alt=""
        loading="lazy"
        fetchPriority="low"
      />
      {/* Lies on top. Until it's here you see the one from the wall. */}
      {isInRoom && (
        <Image
          src={portrait}
          sizes={UP_CLOSE}
          alt={`Portrait of ${profile.name}`}
          loading="lazy"
        />
      )}
    </>
  );
}

/** On the page About, the browser asks for the large one before anything else. */
export function PortraitFirst() {
  const { srcSet, sizes } = getImageProps({ src: portrait, sizes: UP_CLOSE, alt: "" }).props;
  return (
    <link rel="preload" as="image" imageSrcSet={srcSet} imageSizes={sizes} fetchPriority="high" />
  );
}
