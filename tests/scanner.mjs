import { test } from "node:test";
import assert from "node:assert/strict";
import { detect, clarify } from "../src/scanner.ts";
// Stub only the canvas copy step for fixtures already below the detection limit.
function fixture(rects) {
  const width = 400,
    height = 300,
    data = new Uint8ClampedArray(width * height * 4).fill(30);
  for (const [x, y, w, h] of rects)
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++)
        data.fill(230, (j * width + i) * 4, (j * width + i) * 4 + 3);
  const previous = globalThis.document;
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        fillRect() {},
        drawImage() {},
        getImageData: () => ({ data }),
      }),
    }),
  };
  try {
    return detect({ width, height });
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
}
test("finds a card and leaves ambiguous scenes uncropped", () => {
  const quad = fixture([[50, 55, 300, 190]]);
  assert.equal(quad.length, 4);
  assert.ok(Math.abs(quad[0][0] - 0.125) < 0.02);
  assert.equal(fixture([]), null);
  assert.equal(
    fixture([
      [100, 15, 175, 110],
      [100, 165, 175, 110],
    ]),
    null,
  );
});
test("detail enhancement preserves opacity and increases local contrast", () => {
  const p = new Uint8ClampedArray(100 * 4).fill(175);
  for (let i = 0; i < 100; i++) p[4 * i + 3] = 255;
  p.fill(60, 220, 223);
  clarify(p, 10, 10);
  assert.ok(p[224] - p[220] > 115);
  assert.ok(p.every((v, i) => i % 4 !== 3 || v === 255));
});
