/**
 * The six frames on the gallery wall, in the order you walk past them.
 *
 * Lengths on the wall are in "wall units". In a 16:10 window the wall is 100
 * units wide and 62.5 high.
 */

export type RoomId =
  | "about"
  | "experience"
  | "projects"
  | "beyond-frontend"
  | "skills"
  | "contact";

/** The edges of a box, as fractions of the size of the frame around it. */
export type Box = readonly [
  left: number,
  top: number,
  right: number,
  bottom: number,
];

/** The middle of a frame's top edge, and its width. In wall units. */
export type Spot = { x: number; y: number; width: number };

export type Piece = {
  title: string;
  /** The second line on the brass plate. */
  line: string;
  /** For search results and link previews. */
  summary: string;
  /** Where it hangs in a 16:10 window. */
  wide: Spot;
  /** Where it hangs in a square window. Anything in between is a mix of both. */
  square: Spot;
  /** In a window taller than a square: the share of the extra height above it. */
  drop: number;
  /** How far it answers the pointer, in degrees. */
  tilt: number;
  swing: number;
  /** The size of the drawing. Only the proportions matter. */
  size: { width: number; height: number };
  /** The hole in the frame. */
  opening: Box;
  /** The part of that hole no carving reaches into. */
  clear: Box;
  oval?: boolean;
  /** Which part of a tall picture to walk towards: 0 is the top, 1 the bottom. */
  aim?: number;
} & (
  | { id: Exclude<RoomId, "beyond-frontend">; bare?: false }
  /** A picture without a frame. It hangs from a strap. */
  | { id: "beyond-frontend"; bare: true }
);

export const pieces: readonly Piece[] = [
  {
    id: "about",
    title: "About me",
    line: "Who I am, on leopard",
    summary:
      "Three buttons, three short stories about Amna Yahia, a software engineer from Cairo.",
    wide: { x: 12.9, y: 15.6, width: 20 },
    square: { x: 14.5, y: 18.5, width: 25 },
    drop: 0.3,
    tilt: 6,
    swing: -0.9,
    size: { width: 1257, height: 1551 },
    opening: [0.2325, 0.2081, 0.7623, 0.8059],
    clear: [0.2794, 0.2475, 0.7113, 0.7569],
    oval: true,
  },
  {
    id: "experience",
    title: "Experience",
    line: "Two jobs, one degree",
    summary:
      "Software Engineer at YOUXEL Technology. Before that, Frontend Developer at Cultiv Bureau and a degree in Information Systems from Cairo University.",
    wide: { x: 28.9, y: 34, width: 13.8 },
    square: { x: 28.4, y: 49.5, width: 14.8 },
    drop: 0.55,
    tilt: 8,
    swing: 0.5,
    size: { width: 1347, height: 1613 },
    opening: [0.1081, 0.0884, 0.8977, 0.9137],
    clear: [0.1177, 0.0908, 0.8933, 0.9093],
  },
  {
    id: "projects",
    title: "Projects",
    line: "Five products I worked on",
    summary:
      "TORUK, an AI agent platform: what I built on it, and in which layer. Also WorkHole, Rwafi, TechTrax and my graduation project, SiteCraft.",
    wide: { x: 51.8, y: 5.4, width: 29.6 },
    square: { x: 54.4, y: 11, width: 36.5 },
    drop: 0.3,
    tilt: 3.5,
    swing: 0,
    size: { width: 1286, height: 1985 },
    opening: [0.1002, 0.1677, 0.8897, 0.8987],
    clear: [0.1259, 0.201, 0.8687, 0.8695],
    aim: 1,
  },
  {
    id: "beyond-frontend",
    title: "Beyond frontend",
    line: "APIs, data, AI and releases",
    summary:
      "Backend, AI engineering, an SDK, its release pipeline, integrations and architecture: the work behind the interfaces I build.",
    wide: { x: 81.6, y: 18, width: 21.6 },
    square: { x: 85.5, y: 22, width: 23.6 },
    drop: 0.3,
    tilt: 2.6,
    swing: 0,
    size: { width: 4405, height: 3396 },
    opening: [0, 0, 1, 1],
    clear: [0, 0, 1, 1],
    bare: true,
  },
  {
    id: "skills",
    title: "Skills",
    line: "What I work with",
    summary:
      "What I work with, from React and TypeScript to NestJS, PostgreSQL and AI agents.",
    wide: { x: 75.4, y: 39, width: 12.8 },
    square: { x: 80.3, y: 45.5, width: 13.8 },
    drop: 0.5,
    tilt: 4,
    swing: -0.4,
    size: { width: 1382, height: 1571 },
    opening: [0.1714, 0.1463, 0.8326, 0.8652],
    clear: [0.1714, 0.1463, 0.8319, 0.8645],
  },
  {
    id: "contact",
    title: "Contact",
    line: "Write to me",
    summary:
      "Write to Amna Yahia, a software engineer in Cairo. Open to roles in Egypt, remote work and relocation.",
    wide: { x: 90, y: 39.6, width: 10.8 },
    square: { x: 91.6, y: 69, width: 11.8 },
    drop: 0.6,
    tilt: 9,
    swing: 0.8,
    size: { width: 1086, height: 1331 },
    opening: [0.2224, 0.1694, 0.7785, 0.8246],
    clear: [0.2224, 0.1694, 0.7785, 0.8246],
  },
];

/** The picture is tucked under its frame a little, so no gap can show. */
export function tuckOf(piece: Piece): number {
  if (piece.bare) return 0;
  return piece.oval ? 0.014 : 0.008;
}

export function pieceOf(id: RoomId): Piece {
  return pieces.find((piece) => piece.id === id)!;
}

/** What comes after a room, on the way round the gallery. */
export function pieceAfter(id: RoomId): Piece | undefined {
  return pieces[pieces.findIndex((piece) => piece.id === id) + 1];
}

export const WALL_PATH = "/";

export function pathOf(id: RoomId): string {
  return `/${id}`;
}

/** The room an address points to, or null for the wall. */
export function roomAt(path: string): RoomId | null {
  const id = path.replace(/^\/|\/$/g, "");
  return pieces.find((piece) => piece.id === id)?.id ?? null;
}
