import { fit, valid, type Point } from "./image.js";
const cross = ([x, y]: Point, [a, b]: Point, [c, d]: Point) =>
  (a - x) * (d - y) - (b - y) * (c - x);

// Construct a convex contour, then discard the least significant corners.
function quadrilateral(points: Point[]) {
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function chain(input: Point[]) {
    const result: Point[] = [];
    for (const v of input) {
      while (result.length > 1 && cross(result.at(-2)!, result.at(-1)!, v) <= 0)
        result.pop();
      result.push(v);
    }
    result.pop();
    return result;
  }
  const hull = chain(points).concat(chain(points.reverse()));
  while (hull.length > 4) {
    let index = 0,
      min = Infinity;
    for (let i = 0; i < hull.length; i++) {
      const area = cross(hull.at(i - 1)!, hull[i], hull[(i + 1) % hull.length]);
      if (area < min) {
        min = area;
        index = i;
      }
    }
    hull.splice(index, 1);
  }
  if (hull.length !== 4) return null;
  const start = hull.reduce(
    (best, [x, y], i) => (x + y < hull[best][0] + hull[best][1] ? i : best),
    0,
  );
  return hull.slice(start).concat(hull.slice(0, start));
}

// Search at multiple edge thresholds. A closed region alone isn't sufficient:
// every proposed edge must also have sustained contrast across its normal.
export function detect(
  image: HTMLCanvasElement,
  landscape = true,
): Point[] | null {
  const c = fit(image, 560),
    w = c.width,
    h = c.height,
    n = w * h;
  if (Math.min(w, h) < 70) return null;
  const pixels = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  function contrast(i: number, j: number) {
    let v = 0;
    for (let k = 0; k < 3; k++)
      v = Math.max(v, Math.abs(pixels[i * 4 + k] - pixels[j * 4 + k]));
    return v;
  }
  const gradient = new Uint8Array(n);
  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x;
      gradient[i] = Math.max(
        contrast(i - 2, i + 2),
        contrast(i - w * 2, i + w * 2),
      );
    }
  const candidates: {
    p: Point[];
    area: number;
    score: number;
    cx: number;
    cy: number;
  }[] = [];
  function assess(p: Point[]) {
    const area = (cross(p[0], p[1], p[2]) + cross(p[0], p[2], p[3])) / (2 * n);
    if (
      area < 0.105 ||
      area > 0.965 ||
      p.some(([x, y]) => x < 2 || x > w - 3 || y < 2 || y > h - 3)
    )
      return;
    const lengths = p.map(([x, y], i) =>
      Math.hypot(x - p[(i + 1) % 4][0], y - p[(i + 1) % 4][1]),
    );
    const ratio = (lengths[0] + lengths[2]) / (lengths[1] + lengths[3]);
    if (Math.max(ratio, 1 / ratio) > 2.25 || Math.max(ratio, 1 / ratio) < 1.08)
      return;
    let quality = 0;
    for (let i = 0; i < 4; i++) {
      const [x, y] = p[i],
        [a, b] = p[(i + 1) % 4],
        len = lengths[i],
        dx = (a - x) / len,
        dy = (b - y) / len;
      if (
        len < 30 ||
        len / lengths[(i + 2) % 4] > 1.65 ||
        cross(p[i], p[(i + 1) % 4], p[(i + 2) % 4]) /
          (len * lengths[(i + 1) % 4]) <
          0.69
      )
        return;
      let support = 0;
      for (let j = 2; j < 39; j++) {
        const u = x + ((a - x) * j) / 40,
          v = y + ((b - y) * j) / 40;
        const sample = (r: number) =>
          Math.round(v + r * dx) * w + Math.round(u - r * dy);
        if (contrast(sample(-4), sample(4)) >= 12) support++;
      }
      if (support < 27) return;
      quality += support / 148;
    }
    const cx = p.reduce((a, b) => a + b[0] / 4, 0),
      cy = p.reduce((a, b) => a + b[1] / 4, 0);
    if (ratio < 1 === landscape) p.push(p.shift()!);
    // Include a narrow safety margin near rounded card corners.
    const norm = p.map(([x, y]): Point => [
      Math.min(1, Math.max(0, (cx + (x - cx) * 1.006 + 0.5) / w)),
      Math.min(1, Math.max(0, (cy + (y - cy) * 1.006 + 0.5) / h)),
    ]);
    if (valid(norm))
      candidates.push({ p: norm, area, score: quality + area, cx, cy });
  }
  const q = new Int32Array(n);
  for (const threshold of [55, 25, 11]) {
    const mask = gradient.map((v) => Number(v >= threshold));
    for (let i = 0; i < n; i++) {
      if (!mask[i]) continue;
      let end = 1;
      q[0] = i;
      mask[i] = 0;
      for (let j = 0; j < end; j++) {
        const k = q[j];
        for (let yy = -w; yy <= w; yy += w)
          for (let xx = -1; xx <= 1; xx++) {
            const at = k + yy + xx;
            if (mask[at]) {
              q[end++] = at;
              mask[at] = 0;
            }
          }
      }
      if (end < 0.7 * Math.min(w, h)) continue;
      const left = new Int32Array(h).fill(w),
        right = new Int32Array(h).fill(-1);
      for (let k = 0; k < end; k++) {
        const y = Math.floor(q[k] / w),
          x = q[k] % w;
        left[y] = Math.min(left[y], x);
        right[y] = Math.max(right[y], x);
      }
      const outline: Point[] = [];
      for (let y = 0; y < h; y++)
        if (right[y] >= 0) outline.push([left[y], y], [right[y], y]);
      const p = quadrilateral(outline);
      if (p) assess(p);
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  if (
    !best ||
    candidates.some(
      (v) =>
        v.area > 0.48 * best.area &&
        Math.hypot((v.cx - best.cx) / w, (v.cy - best.cy) / h) > 0.25,
    )
  )
    return null;
  return best.p;
}

// Bounded luminance adjustment and a small unsharp mask, no generated content.
export function clarify(data: Uint8ClampedArray, w: number, h: number) {
  const luma = new Uint8Array(w * h),
    hist = new Uint32Array(256);
  for (let i = 0, k = 0; i < luma.length; i++, k += 4) {
    luma[i] = (77 * data[k] + 150 * data[k + 1] + 29 * data[k + 2]) >> 8;
    hist[luma[i]]++;
  }
  let white = 255,
    total = 0;
  while (white > 0 && (total += hist[white]) < luma.length * 0.035) white--;
  const gain = Math.max(0, Math.min(0.21, (242 - white) / 255));
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        v = luma[i];
      const blur =
        (4 * v +
          2 * (luma[i - 1] + luma[i + 1] + luma[i - w] + luma[i + w]) +
          luma[i - w - 1] +
          luma[i - w + 1] +
          luma[i + w - 1] +
          luma[i + w + 1]) /
        16;
      const detail = Math.max(-13, Math.min(13, (v - blur) * 0.85));
      const delta = detail + gain * v * (1 - v / 300) + 0.075 * (v - 128);
      for (let k = i * 4; k < i * 4 + 3; k++) data[k] += delta;
    }
}
