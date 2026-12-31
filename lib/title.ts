import { profile } from "@/data/profile";
import { pieceOf, type RoomId } from "@/data/rooms";

/** The title of a page: a room, or the wall when there is none. */
export function titleOf(room: RoomId | null): string {
  return room
    ? `${pieceOf(room).title} | ${profile.name}`
    : `${profile.name} | ${profile.title}`;
}
