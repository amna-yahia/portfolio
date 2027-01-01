import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  type DrawingName,
  drawingOf,
  drawings,
  originalOf,
  printFor,
  printOf,
  widthFor,
} from "./drawings.ts";

const names = Object.keys(drawings) as DrawingName[];

function inPublic(address: string): URL {
  return new URL(`../public${address}`, import.meta.url);
}

/** What an AVIF says about itself. It is made of boxes that start with their length. */
function readPrint(address: string) {
  const file = readFileSync(inPublic(address));
  let end = 0;
  while (end < file.length) end += file.readUInt32BE(end) || Infinity;
  const size = file.indexOf("ispe") + 8;
  return {
    isWhole: end === file.length && end > 0,
    width: file.readUInt32BE(size),
    height: file.readUInt32BE(size + 4),
  };
}

test("every print and every original is there", () => {
  for (const name of names) {
    const addresses = [
      originalOf(name),
      ...drawingOf(name).widths.map((width) => printOf(name, width)),
    ];
    for (const address of addresses) {
      assert.ok(existsSync(inPublic(address)), `${address} is missing`);
    }
  }
});

test("there is no print that nobody asks for", () => {
  const known = names.flatMap((name) =>
    drawingOf(name).widths.map((width) => printOf(name, width).split("/").pop()),
  );
  const left = readdirSync(inPublic("/art/prints/")).filter(
    (file) => !known.includes(file),
  );
  assert.deepEqual(left, []);
});

test("every print is whole, and as large as its name says", () => {
  for (const name of names) {
    const { size, widths } = drawingOf(name);
    for (const width of widths) {
      const address = printOf(name, width);
      const height = Math.round((width * size.height) / size.width);
      assert.deepEqual(readPrint(address), { isWhole: true, width, height }, address);
    }
  }
});

test("the list has the proportions of every drawing", () => {
  for (const name of names) {
    const { original, size } = drawingOf(name);
    if (!original.endsWith(".svg")) continue;
    const [, box] = /viewBox="([^"]+)"/.exec(
      readFileSync(inPublic(originalOf(name)), "utf8"),
    )!;
    const [, , width, height] = box.split(" ").map(Number);
    assert.equal(size.width / size.height, width / height, name);
  }
});

test("a canvas gets the lightest print with enough dots", () => {
  assert.equal(widthFor("leopard", 900), 900);
  assert.equal(widthFor("leopard", 901), 1270);
  assert.equal(printFor("leopard", 901), "/art/prints/leopard-1270.avif");
});

test("when no print is large enough, curves are and photos aren't", () => {
  assert.equal(widthFor("leopard", 9000), 2540);
  assert.equal(printFor("leopard", 9000), "/art/leopard.svg");
  assert.equal(
    printFor("turned-painting", 9000),
    "/art/prints/turned-painting-3200.avif",
  );
});

test("a draft is a drawing of its own", () => {
  for (const name of names) {
    const { draft } = drawingOf(name);
    if (draft) assert.ok(names.includes(draft as DrawingName), `${name}: ${draft}`);
  }
});
