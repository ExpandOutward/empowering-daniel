export type RGB = readonly [number, number, number];

export function rgb(color: RGB, alpha = 255): string {
  return `rgba(${color[0]},${color[1]},${color[2]},${alpha / 255})`;
}

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.imageSmoothingEnabled = false;
  return canvas;
}

export function ctx2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

export function fill(ctx: CanvasRenderingContext2D, color: RGB, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = rgb(color);
  ctx.fillRect(x, y, w, h);
}

export function px(ctx: CanvasRenderingContext2D, color: RGB, x: number, y: number): void {
  ctx.fillStyle = rgb(color);
  ctx.fillRect(x, y, 1, 1);
}

export function hash2(x: number, y: number, seed = 0): number {
  let n = Math.imul(x + seed * 17, 374761393) + Math.imul(y + seed * 31, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
