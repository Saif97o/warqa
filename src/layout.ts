import type { Point } from "./image.js";
export type T = (ar: string, en: string) => string;
export type Photo = {
  original: string;
  src: string;
  points: Point[];
  enhanced?: boolean;
  review?: boolean;
  detected?: boolean;
};
export type Row = { name: string; sides: (Photo | null)[] };
export type Tile = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  side: number;
  row: number;
};
export const defaults = {
  w: 85.6,
  h: 53.98,
  gap: 6,
  copies: 1,
  flip: false,
  borders: false,
};
export type Settings = typeof defaults;
export function layout(rows: Row[], { w, h, gap, copies, flip }: Settings) {
  const pages: Tile[][] = [];
  const parallel = 2 * w + gap <= 190;
  const capacity = Math.floor((277 + gap + 1e-8) / (h + gap));
  let line = 0;
  rows.forEach(({ sides }, row) => {
    if (!sides.some(Boolean)) return;
    for (let n = 0; n < copies; n++) {
      if (
        !parallel &&
        capacity > 1 &&
        line === capacity - 1 &&
        sides.every(Boolean)
      )
        line = capacity;
      sides.forEach((photo, side) => {
        if (!photo) return;
        if (!pages.length || line >= capacity) {
          pages.push([]);
          line = 0;
        }
        const x = parallel
          ? 105 + (side === Number(flip) ? gap / 2 : -gap / 2 - w)
          : 105 - w / 2;
        pages.at(-1)!.push({
          src: photo.src,
          x,
          y: 10 + line * (h + gap),
          w,
          h,
          row,
          side,
        });
        if (!parallel) line++;
      });
      if (parallel) line++;
    }
  });
  return pages;
}
