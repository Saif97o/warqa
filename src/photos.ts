import { detect, clarify } from "./scanner";
import { fit, load, jpg, corners, warp, canvas } from "./image.js";
import type { Photo, Row } from "./layout";
export async function readPhoto(
  file: File,
  auto: boolean,
  enhanced: boolean,
  landscape: boolean,
): Promise<Photo> {
  if (
    !/^image\/(png|jpeg|webp)$/.test(file.type) ||
    file.size > 30 * 1024 * 1024
  )
    throw Error();
  const url = URL.createObjectURL(file);
  try {
    const img = await load(url);
    const c = fit(img, 2400);
    if (Math.min(c.width, c.height) < 20) throw Error();
    const p = auto ? detect(c, landscape) : null,
      original = jpg(c);
    const points = p ?? corners();
    return {
      original,
      points,
      enhanced,
      review: auto && !p,
      detected: !!p,
      src:
        p || enhanced
          ? warp(c, points, enhanced ? clarify : undefined)
          : original,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function example(): Row {
  return {
    name: "",
    sides: [0, 1].map((i) => {
      const c = canvas(1200, 757),
        g = c.getContext("2d")!;
      g.fillStyle = i ? "#143343" : "#373567";
      g.fillRect(0, 0, 1200, 757);
      for (let x = 0; x < 40; x++) {
        g.beginPath();
        g.arc(950, 200, 100 + x * 12, 0, 7);
        g.strokeStyle = "#ffffff30";
        g.lineWidth = 3;
        g.stroke();
      }
      g.fillStyle = i ? "#90efda" : "#cfbdff";
      g.font = "bold 48px sans-serif";
      g.fillText("WARQA    /    SAMPLE", 65, 110);
      g.font = "bold 100px sans-serif";
      g.fillText(i ? "BACK" : "FRONT", 65, 653);
      for (let n = 0; n < 4; n++)
        g.fillRect(65, 220 + n * 48, 460 - n * 68, 14);
      const src = jpg(c);
      return { original: src, src, points: corners() };
    }),
  };
}
