import assert from "node:assert/strict";
import { test } from "node:test";
import { lace, type Sheet } from "./lacing.ts";

const WIDTH = 1000;

/** Rows of papers, 100 high and 40 apart. */
function board(...papersInRow: number[]): Sheet[] {
  return papersInRow.flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => ({
      left: 60 + (i * 880) / count,
      top: 40 + row * 140,
      width: 880 / count - 20,
      height: 100,
    })),
  );
}

function orderOfPins(sheets: Sheet[]): number[] {
  return lace(sheets, WIDTH, 600).pins.map(({ order }) => order);
}

test("every other row runs backwards", () => {
  assert.deepEqual(orderOfPins(board(2, 3, 2)), [0, 1, 4, 3, 2, 5, 6]);
});

test("in one column the thread just goes down", () => {
  assert.deepEqual(orderOfPins(board(1, 1, 1, 1)), [0, 1, 2, 3]);
});

test("papers that hang a little lower still belong to their row", () => {
  const sheets = board(3);
  sheets[1].top += 60;
  assert.deepEqual(orderOfPins(sheets), [0, 1, 2]);
  assert.equal(lace(sheets, WIDTH, 600).nails.length, 1); // only the loose end
});

test("a pin sits in the middle of the top edge of its paper", () => {
  const [sheet] = board(1);
  const [pin] = lace([sheet], WIDTH, 600).pins;
  assert.deepEqual(pin, {
    x: sheet.left + sheet.width / 2,
    y: sheet.top,
    order: 0,
  });
});

test("the nails stay on the board and off the papers", () => {
  const sheets = board(2, 3, 2);
  for (const { x, y } of lace(sheets, WIDTH, 600).nails) {
    assert.ok(x > 0 && x < WIDTH, `${x} is on the board`);
    const isOnPaper = sheets.some(
      ({ left, top, width, height }) =>
        x > left && x < left + width && y > top && y < top + height,
    );
    assert.ok(!isOnPaper, `${x} ${y} is between the papers`);
  }
});
