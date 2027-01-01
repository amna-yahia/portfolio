import { type Piece, type RoomId, tuckOf } from "../../data/rooms.ts";
import type { WindowShape } from "./window-shape";

/**
 * The numbers behind one walk into a frame. Nothing in this file touches the
 * page: rectangles go in, a shot comes out.
 */

type Size = { width: number; height: number };
type Point = { x: number; y: number };
type Rect = Size & { left: number; top: number };

/** Where the picture comes to rest once you are through the frame. */
type Rest = {
  /** Below 1 the picture steps back, so it sits deeper than its frame. */
  scale: number;
  /** How far it moves, in percent of its own size. */
  shiftX: number;
  shiftY: number;
};

/** The print behind the oval portrait. It zooms out until it covers the window. */
type Backdrop = Size & Rest;

export type Shot = {
  view: Size;
  /** How much larger the wall gets on the way in. */
  zoom: number;
  /** The point on the wall the camera walks towards. */
  target: Point;
  /** The picture at full zoom: its size, and where its middle is in the window. */
  picture: Size & Point;
  rest: Rest;
  backdrop?: Backdrop;
};

type ShotInput = {
  piece: Piece;
  /** The frame and its opening, as they hang on the wall. */
  hanging: Rect;
  opening: Rect;
  view: Size;
  shape: WindowShape;
  /** How tall the papers of Beyond frontend are together. Only asked when needed. */
  papersHeight: () => number;
};

/**
 * Where the frame of a piece hangs, and its opening. A frame that leans to the
 * pointer would have to be put straight to measure it, and everybody would see
 * that. So this works it out from the box around it, which doesn't lean.
 */
export function hang(
  piece: Piece,
  { left, top, width }: Omit<Rect, "height">,
): Pick<ShotInput, "hanging" | "opening"> {
  const height = (width * piece.size.height) / piece.size.width;
  const tuck = tuckOf(piece);
  const [from, above, to, below] = piece.opening;
  return {
    hanging: { left, top, width, height },
    opening: {
      left: left + (from - tuck) * width,
      top: top + (above - tuck) * height,
      width: (to - from + 2 * tuck) * width,
      height: (below - above + 2 * tuck) * height,
    },
  };
}

/** A hair more than needed, so the edge of a frame never shows in a corner. */
const MARGIN = 1.02;

/** The leopard skin is 3 by 2, and a little larger than the opening. */
const SKIN = { long: 1.545, short: 1.03 };

/*
 * How two prints lie in their openings, as in Picture.module.css under .sheet
 * and .cover. Widths and heights are shares of the opening's width.
 */
const OLIVE = { top: 0.045, width: 0.87, height: 0.87 * (1996 / 1500) };
const LEOPARD = { left: -0.04, width: 1.19, height: 1.19 * (1376 / 1300) };

export function composeShot(input: ShotInput): Shot {
  const { piece, hanging, opening, view, shape } = input;
  const [left, top, right, bottom] = piece.clear;
  const clear = {
    width: (right - left) * hanging.width,
    height: (bottom - top) * hanging.height,
  };

  const zoom =
    MARGIN *
    Math.max(
      view.width / clear.width,
      view.height / clear.height,
      piece.oval
        ? Math.hypot(view.width / opening.width, view.height / opening.height)
        : 0,
    );

  const seen = view.height / zoom;
  const target = {
    x: hanging.left + ((left + right) / 2) * hanging.width,
    y:
      hanging.top +
      top * hanging.height +
      seen / 2 +
      (clear.height - seen) * (piece.aim ?? 0.5),
  };
  const picture = {
    width: opening.width * zoom,
    height: opening.height * zoom,
    x: view.width / 2 + (opening.left + opening.width / 2 - target.x) * zoom,
    y: view.height / 2 + (opening.top + opening.height / 2 - target.y) * zoom,
  };

  return {
    view,
    zoom,
    target,
    picture,
    rest: restOf(piece.id, { ...input, picture }),
    backdrop: piece.oval ? backdropOf(view, picture, shape) : undefined,
  };
}

function backdropOf(
  view: Size,
  picture: Shot["picture"],
  shape: WindowShape,
): Backdrop {
  const size = shape.stacked.matches
    ? { width: SKIN.short * picture.width, height: SKIN.long * picture.width }
    : { width: SKIN.long * picture.height, height: SKIN.short * picture.height };

  return {
    ...size,
    scale:
      Math.max(view.width / size.width, view.height / size.height) * 1.03,
    shiftX: ((view.width / 2 - picture.x) / size.width) * 100,
    shiftY: ((view.height / 2 - picture.y) / size.height) * 100,
  };
}

/* ---------- where each picture comes to rest ---------- */

type Scene = Pick<ShotInput, "view" | "shape" | "papersHeight"> &
  Pick<Shot, "picture">;
type Place = Point & { scale: number };

function restOf(id: RoomId, scene: Scene): Rest {
  const { picture } = scene;
  const place = PLACES[id](scene);
  return {
    scale: place.scale,
    shiftX: ((place.x - picture.x) / picture.width) * 100,
    shiftY: ((place.y - picture.y) / picture.height) * 100,
  };
}

const PLACES: Record<RoomId, (scene: Scene) => Place> = {
  /** Left of the page, or above it. */
  about({ view, picture, shape }) {
    const beside = !shape.stacked.matches;
    const height = beside
      ? Math.min(view.height * 0.76, view.width * 0.46)
      : view.height * (view.height < 700 ? 0.3 : 0.335);
    return {
      scale: height / (0.79 * picture.height), // the medal is 79% of the opening
      x: view.width * (beside ? 0.255 : 0.5),
      y: beside ? view.height * 0.485 : view.height * 0.092 + height / 2,
    };
  },

  /** The whole branch, left of the text or above it. */
  experience({ view, picture, shape }) {
    const beside = !shape.small.matches;
    const height = view.height * (beside ? 0.95 : 0.4);
    const width = view.width * (beside ? 0.43 : 0.86);
    const scale = Math.min(
      height / (OLIVE.height * picture.width),
      width / (OLIVE.width * picture.width),
    );
    // How far the middle of the branch is above the middle of its sheet.
    const middle =
      (0.5 - OLIVE.top) * picture.height - (OLIVE.height / 2) * picture.width;
    return {
      scale,
      x: view.width * (beside ? 0.232 : 0.52),
      y: beside
        ? view.height / 2 + middle * scale
        : view.height * 0.07 + (scale * picture.height) / 2,
    };
  },

  /** The leopard looks out from the right and stays clear of the title. */
  projects({ view, picture }) {
    const floor = picture.y + picture.height / 2; // it stands on the bottom edge
    const beside = view.width > view.height;
    const squarish = !beside && view.width > view.height * 0.85;

    /** Its back is cut off straight, so that side has to end at the window's edge. */
    const atTheEdge = (tall: number) =>
      view.width * 1.035 - tall * (LEOPARD.width / LEOPARD.height);

    let height: number;
    let left: number;
    if (beside) {
      // In a low window its ears stay below the little plan.
      const top = Math.max(view.height * 0.07, 56);
      height = Math.min(floor - top, view.width * 0.66);
      left = atTheEdge(height);
    } else if (squarish) {
      height = view.width * 0.92;
      left = view.width * 0.48 - height * 0.197;
    } else {
      // The words above it need 250px, however short the phone is.
      height = floor - Math.max(view.height * 0.3, 250);
      left = Math.max(view.width / 2 - height * 0.47, atTheEdge(height));
    }

    const scale = height / (LEOPARD.height * picture.width);
    return {
      scale,
      x: left + (0.5 - LEOPARD.left) * scale * picture.width,
      y: floor - (scale * picture.height) / 2,
    };
  },

  /** In a roomy window the painting scrolls with its papers, so it reaches as far down as they do. */
  "beyond-frontend"({ view, picture, shape, papersHeight }) {
    const end = shape.roomy.matches
      ? Math.max(view.height, papersHeight())
      : view.height;
    const scale = Math.max(1, (end + 4) / picture.height);
    return {
      scale,
      x: picture.x,
      y: Math.max(picture.y, end + 2 - (scale * picture.height) / 2),
    };
  },

  /** The eye moves out from behind the stripes. */
  skills({ view, picture, shape }) {
    if (shape.upright.matches) {
      const below = view.height * 1.1 - picture.y + 4;
      return {
        scale: Math.max(1, (below * 2) / picture.height),
        x: picture.x,
        y: picture.y - view.height * 0.1,
      };
    }
    const scale = 1.2;
    return {
      scale,
      x: (picture.width * scale) / 2,
      y: picture.y + view.height * 0.2,
    };
  },

  contact: ({ picture }) => ({ scale: 1, x: picture.x, y: picture.y }),
};

/** The same place for a picture that has scrolled away with its room. */
export function scrolledRest(shot: Shot, scrolled: number): Rest {
  return {
    ...shot.rest,
    shiftY: shot.rest.shiftY - (scrolled / shot.picture.height) * 100,
  };
}

/* ---------- where everything is along the way ----------
   Progress runs from 0, on the wall, to 1, inside. The zoom grows by equal
   ratios, because that is what feels like an even speed. */

/** How far a move has come when the zoom that goes with it is part of the way. */
function share(scale: number, progress: number): number {
  if (Math.abs(scale - 1) < 0.001) return progress;
  return (Math.pow(scale, progress) - 1) / (scale - 1);
}

export function cameraAt(shot: Shot, progress: number): string {
  const { view, zoom, target } = shot;
  const part = share(zoom, progress);
  const x = (view.width / 2 - zoom * target.x) * part;
  const y = (view.height / 2 - zoom * target.y) * part;
  return `translate(${x}px, ${y}px) scale(${Math.pow(zoom, progress)})`;
}

/**
 * Where a room is while the camera moves: in the opening of its frame, at a
 * fraction of its size. Up close, the camera makes up for exactly that.
 */
export function roomInFrame({ view, zoom, target }: Shot): string {
  const x = target.x - view.width / (2 * zoom);
  const y = target.y - view.height / (2 * zoom);
  return `translate(${x}px, ${y}px) scale(${1 / zoom})`;
}

export function pictureAt({ rest }: Shot, progress: number): string {
  const part = share(rest.scale, progress);
  return `translate(${rest.shiftX * part}%, ${rest.shiftY * part}%) scale(${Math.pow(rest.scale, progress)})`;
}

/**
 * The leopard skin shrinks on the way in, but it always has to reach the edges
 * of the part of the opening you can still see.
 */
export function backdropAt(shot: Shot, progress: number): string {
  const { view, zoom, target, picture, backdrop } = shot;
  if (!backdrop) return "none";

  const part = share(backdrop.scale, progress);
  const camera = {
    scale: Math.pow(zoom, progress),
    part: share(zoom, progress),
  };

  /** The scale needed in one direction. Lengths are at full zoom, from the middle of the opening. */
  function needed(axis: "x" | "y"): number {
    const side = axis === "x" ? "width" : "height";
    const shift = axis === "x" ? backdrop!.shiftX : backdrop!.shiftY;
    const middle = view[side] / 2;
    const travelled = (middle - zoom * target[axis]) * camera.part;
    const edge = (at: number) =>
      ((at - travelled) / camera.scale - target[axis]) * zoom +
      middle -
      picture[axis];

    const from = Math.max(edge(0), -picture[side] / 2);
    const to = Math.min(edge(view[side]), picture[side] / 2);
    const offset = ((shift * part) / 100) * backdrop![side];
    return (2 * Math.max(to - offset, offset - from)) / backdrop![side];
  }

  const scale = Math.max(
    Math.pow(backdrop.scale, progress),
    MARGIN * Math.max(needed("x"), needed("y")),
  );
  return `translate(${backdrop.shiftX * part}%, ${backdrop.shiftY * part}%) scale(${scale})`;
}
