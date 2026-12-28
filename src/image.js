function canvas(w, h) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
const jpg = (c) => c.toDataURL("image/jpeg", 0.96);
async function load(url) {
  let i = new Image();
  i.src = url;
  await i.decode();
  return i;
}
function fit(img, max) {
  let k = Math.min(1, max / Math.max(img.width, img.height)),
    c = canvas(Math.round(img.width * k), Math.round(img.height * k)),
    g = c.getContext("2d");
  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const corners = () => [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
function valid(p) {
  return p.every(([x, y], i) => {
    let [a, b] = p[(i + 1) % 4],
      [c, d] = p[(i + 2) % 4];
    return (a - x) * (d - y) - (b - y) * (c - x) > 0.009;
  });
}
// Estimate the border colour and find the largest contrasting connected region.
function find(src) {
  let c = fit(src, 480),
    w = c.width,
    h = c.height,
    n = w * h,
    d = c.getContext("2d").getImageData(0, 0, w, h).data;
  let edges = [];
  for (let i = 0; i < n; i++)
    if (i % w < 3 || i % w >= w - 3 || i < 3 * w || i >= n - 3 * w)
      edges.push(i);
  const median = (a) => a.sort((x, y) => x - y)[a.length >> 1],
    bg = [0, 1, 2].map((k) => median(edges.map((i) => d[i * 4 + k]))),
    dist = (i) => Math.max(...bg.map((a, k) => Math.abs(a - d[4 * i + k]))),
    th = Math.max(28, median(edges.map(dist)) * 2.6);
  let mask = Uint8Array.from({ length: n }, (_, i) => (dist(i) > th ? 1 : 0)),
    q = new Int32Array(n),
    best = 0,
    p = null;
  for (let i = 0; i < n; i++)
    if (mask[i]) {
      let end = 1;
      q[0] = i;
      mask[i] = 0;
      for (let j = 0; j < end; j++) {
        let v = q[j];
        for (let a of [
          v - w,
          v + w,
          v % w ? v - 1 : -1,
          v % w < w - 1 ? v + 1 : -1,
        ])
          if (mask[a]) {
            mask[a] = 0;
            q[end++] = a;
          }
      }
      if (end < 0.065 * n || end <= best) continue;
      let r = [],
        score = [-Infinity, -Infinity, -Infinity, -Infinity];
      for (let j = 0; j < end; j++) {
        let x = q[j] % w,
          y = Math.floor(q[j] / w);
        [-x - y, x - y, x + y, y - x].forEach((s, k) => {
          if (s > score[k]) {
            score[k] = s;
            r[k] = [x / w, y / h];
          }
        });
      }
      if (valid(r)) {
        best = end;
        p = r;
      }
    }
  return p;
}
// Inverse projective mapping with bilinear interpolation.
function warp(c, p) {
  let [[x, y], [a, b], [e, f], [l, m]] = p,
    dx = a - e,
    dy = b - f,
    ex = l - e,
    ey = m - f,
    s = x - a + e - l,
    t = y - b + f - m,
    det = dx * ey - dy * ex,
    G = (s * ey - t * ex) / det,
    H = (dx * t - dy * s) / det,
    A = a - x + G * a,
    B = l - x + H * l,
    D = b - y + G * b,
    E = m - y + H * m;
  let w = c.width,
    h = c.height,
    dist = (i, j) =>
      Math.hypot((p[i][0] - p[j][0]) * w, (p[i][1] - p[j][1]) * h),
    W = Math.ceil(Math.max(dist(0, 1), dist(2, 3))),
    L = Math.ceil(Math.max(dist(0, 3), dist(1, 2))),
    o = canvas(W, L),
    g = o.getContext("2d"),
    im = g.createImageData(W, L),
    d = c.getContext("2d").getImageData(0, 0, w, h).data;
  for (let j = 0, k = 0; j < L; j++)
    for (let i = 0; i < W; i++) {
      let u = i / W,
        v = j / L,
        z = 1 + G * u + H * v,
        X = Math.min(w - 1.001, Math.max(0, (w * (A * u + B * v + x)) / z)),
        Y = Math.min(h - 1.001, Math.max(0, (h * (D * u + E * v + y)) / z)),
        r = 4 * ((Y | 0) * w + (X | 0)),
        rx = X % 1,
        ry = Y % 1;
      for (let ch = 0; ch < 3; ch++, r++)
        im.data[k++] =
          (1 - ry) * (d[r] * (1 - rx) + d[r + 4] * rx) +
          ry * (d[r + w * 4] * (1 - rx) + d[r + w * 4 + 4] * rx);
      im.data[k++] = 255;
    }
  g.putImageData(im, 0, 0);
  return jpg(o);
}
export { canvas, jpg, load, fit, corners, valid, find, warp };
