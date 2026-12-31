import { usePathname } from "next/navigation";
import { useState } from "react";
import { type RoomId, roomAt } from "@/data/rooms";

/**
 * The room this page was loaded for, or null for the wall.
 *
 * It's there so the server can send the room already open. After that the stage
 * opens and closes rooms, so this deliberately never changes.
 */
export function useFirstRoom(): RoomId | null {
  const path = usePathname();
  const [room] = useState(() => roomAt(path));
  return room;
}
