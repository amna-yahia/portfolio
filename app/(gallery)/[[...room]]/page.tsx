import type { Metadata, ResolvingMetadata } from "next";
import FirstPictures from "@/components/gallery/FirstPictures";
import { profile, wallCard } from "@/data/profile";
import { pathOf, pieceOf, pieces, type RoomId, WALL_PATH } from "@/data/rooms";
import { linkPreview } from "@/lib/site";
import { titleOf } from "@/lib/title";

type PageProps = { params: Promise<{ room?: [RoomId] }> };

/** The wall and the six rooms. Any other address is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ room: [] }, ...pieces.map(({ id }) => ({ room: [id] }))];
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { room } = await params;
  const id = room?.[0] ?? null;
  const title = titleOf(id);
  const description = id
    ? pieceOf(id).summary
    : `${profile.name}, ${profile.title.toLowerCase()} in ${profile.city}. ${wallCard.text}`;
  const url = id ? pathOf(id) : WALL_PATH;
  // A page's own preview replaces the whole one above it, picture included.
  const images = (await parent).openGraph?.images;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...linkPreview, title, description, url, images },
  };
}

/** Every address has a page of its own, but what you see is in the layout. */
export default async function Page({ params }: PageProps) {
  const { room } = await params;
  return <FirstPictures room={room?.[0] ?? null} />;
}
