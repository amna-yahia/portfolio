import assert from "node:assert/strict";
import { test } from "node:test";
import { type Piece, pieces } from "../../data/rooms.ts";
import { cameraAt, composeShot, roomInFrame } from "./shot.ts";
import type { WindowShape } from "./window-shape.ts";

const WINDOWS = [
  { width: 1440, height: 900 },
  { width: 1920, height: 969 },
  { width: 934, height: 934 },
  { width: 390, height: 844 },
];

const noMatch = { matches: false } as MediaQueryList;
const shape: WindowShape = {
  small: noMatch,
  upright: noMatch,
  stacked: noMatch,
  roomy: noMatch,
  calm: noMatch,
  hover: noMatch,
};

/** A walk into a frame that hangs where it does in a 16:10 window. */
function walkInto(piece: Piece, view: { width: number; height: number }) {
  const unit = Math.min(view.width / 100, view.height / 62.5);
  const { x, y, width } = piece.wide;
  const hanging = {
    left: (x - width / 2) * unit,
    top: y * unit,
    width: width * unit,
    height: (width * unit * piece.size.height) / piece.size.width,
  };
  const [left, top, right, bottom] = piece.opening;
  const opening = {
    left: hanging.left + left * hanging.width,
    top: hanging.top + top * hanging.height,
    width: (right - left) * hanging.width,
    height: (bottom - top) * hanging.height,
  };
  return composeShot({
    piece,
    hanging,
    opening,
    view,
    shape,
    papersHeight: () => view.height,
  });
}

for (const piece of pieces) {
  test(`${piece.title}: at the end of the walk the picture fills the window`, () => {
    for (const view of WINDOWS) {
      const { picture } = walkInto(piece, view);
      for (const x of [0, view.width]) {
        for (const y of [0, view.height]) {
          // From the middle of the picture to a corner of the window. 1 is the edge.
          const across = Math.abs(x - picture.x) / (picture.width / 2);
          const down = Math.abs(y - picture.y) / (picture.height / 2);
          const reach = piece.oval
            ? Math.hypot(across, down)
            : Math.max(across, down);
          assert.ok(reach <= 1, `${view.width}x${view.height}: ${reach}`);
        }
      }
    }
  });
}

test("the camera starts from the wall as it is", () => {
  const shot = walkInto(pieces[0], WINDOWS[0]);
  assert.equal(cameraAt(shot, 0), "translate(0px, 0px) scale(1)");
});

/** The numbers in "translate(x, y) scale(zoom)". */
function read(transform: string): number[] {
  return transform.match(/-?[\d.]+(?:e-?\d+)?/g)!.map(Number);
}

test("up close, a room in its frame has exactly the size of the window", () => {
  for (const piece of pieces) {
    const shot = walkInto(piece, WINDOWS[0]);
    const [cameraX, cameraY, zoom] = read(cameraAt(shot, 1));
    const [roomX, roomY, scale] = read(roomInFrame(shot));
    assert.ok(Math.abs(zoom * scale - 1) < 1e-9);
    assert.ok(Math.abs(cameraX + zoom * roomX) < 0.01);
    assert.ok(Math.abs(cameraY + zoom * roomY) < 0.01);
  }
});

test("the camera ends with its target in the middle of the window", () => {
  for (const piece of pieces) {
    const shot = walkInto(piece, WINDOWS[0]);
    const [x, y, zoom] = read(cameraAt(shot, 1));
    assert.ok(Math.abs(shot.target.x * zoom + x - shot.view.width / 2) < 0.01);
    assert.ok(Math.abs(shot.target.y * zoom + y - shot.view.height / 2) < 0.01);
  }
});
