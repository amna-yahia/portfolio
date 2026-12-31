import type { RoomId } from "@/data/rooms";
import { SMALL } from "@/lib/stage/window-shape";
import { PortraitFirst } from "./Portrait";

/** Every window that isn't small. */
const LARGE =
  "(min-width: 760px) and (min-aspect-ratio: 171/200), (min-width: 640px) and (min-aspect-ratio: 401/300)";

type Drawing = { name: string; media?: string };

/** The drawings each page can't do without. */
const drawings: Record<RoomId | "wall", Drawing[]> = {
  wall: [{ name: "frame-projects" }, { name: "leopard" }],
  about: [
    { name: "leopard-skin-close", media: SMALL },
    { name: "fine/leopard-skin", media: LARGE },
  ],
  experience: [{ name: "olive" }],
  projects: [{ name: "leopard" }],
  "beyond-frontend": [],
  skills: [{ name: "zebra" }],
  contact: [{ name: "velvet" }],
};

/**
 * Asks for the main picture of a page right away. The stage would ask for it
 * too, but only once the scripts are here, and on a phone that takes a while.
 */
export default function FirstPictures({ room }: { room: RoomId | null }) {
  return (
    <>
      {room === "about" && <PortraitFirst />}
      {drawings[room ?? "wall"].map(({ name, media }) => (
        <link
          key={name}
          rel="preload"
          as="image"
          type="image/svg+xml"
          href={`/art/${name}.svg`}
          media={media}
        />
      ))}
    </>
  );
}
