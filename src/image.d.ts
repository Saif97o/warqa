export type Point = [number, number];
type C = HTMLCanvasElement;
export function canvas(w: number, h: number): C;
export function jpg(c: C): string;
export function load(src: string): Promise<HTMLImageElement>;
export function fit(i: HTMLImageElement | C, max: number): C;
export function corners(): Point[];
export function valid(p: Point[]): boolean;

export function warp(
  c: C,
  p: Point[],
  enhance?: (pixels: Uint8ClampedArray, w: number, h: number) => void,
): string;
