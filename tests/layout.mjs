import { test } from "node:test";
import assert from "node:assert/strict";
import { layout, defaults } from "../src/layout.ts";
const card = { src: "sample" },
  row = { sides: [card, card] };
test("Empty, paired and single sided", () => {
  assert.deepEqual(layout([], defaults), []);
  assert.deepEqual(
    layout([row], { ...defaults, copies: 5 }).map((p) => p.length),
    [8, 2],
  );
  assert.equal(layout([{ sides: [null, card] }], defaults)[0][0].side, 1);
  assert.equal(layout([row], { ...defaults, flip: true })[0][1].x, 108);
});
test("A4 stays inside 10 mm inset", () => {
  for (const w of [30, 85.6, 95, 120, 190])
    for (const h of [20, 53.98, 88, 277])
      for (const gap of [0, 6, 20]) {
        const tiles = layout([row], {
          ...defaults,
          w,
          h,
          gap,
          copies: 9,
        }).flat();
        assert.equal(tiles.length, 18);
        for (const t of tiles)
          assert.ok(
            t.x >= 9.999 &&
              t.y >= 10 &&
              t.x + w <= 200.001 &&
              t.y + h <= 287.001,
          );
      }
});
