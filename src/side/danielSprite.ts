import { ctx2d, makeCanvas } from "../pixel";
import { drawStickDaniel } from "./scene";

export const DANIEL_CELL_W = 64;
export const DANIEL_CELL_H = 96;
/** Opaque standing height inside each cell, feet on the bottom baseline. */
export const DANIEL_SPRITE_HEIGHT = 90;
/** Widest foot reach from the cell center, scaled to the old 36px stick height. */
export const DANIEL_FOOT_HALF_SPAN = 8;

export type DanielFacing = "right" | "left" | "down" | "up";

export interface DanielLighting {
  brightness: number;
  tint?: readonly [number, number, number];
  tintAmount?: number;
}

const WALK_BEATS = [1, 0, 2, 0] as const;

let sheet: HTMLCanvasElement | null = null;
let scratch: HTMLCanvasElement | null = null;

export function loadDanielSprite(): Promise<void> {
  if (sheet) return Promise.resolve();
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const canvas = makeCanvas(image.naturalWidth, image.naturalHeight);
      const ctx = ctx2d(canvas);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0);
      sheet = canvas;
      resolve();
    };
    image.onerror = () => resolve();
    image.src = new URL("./shared/daniel-walk.png", document.baseURI).href;
  });
}

export function danielFrameColumn(moving: boolean, anim: number): number {
  if (!moving) return 0;
  const beat = Math.floor(anim * WALK_BEATS.length) % WALK_BEATS.length;
  return WALK_BEATS[beat] ?? 0;
}

export function danielFrameRow(facing: DanielFacing): number {
  if (facing === "down") return 1;
  if (facing === "up") return 2;
  return 0;
}

export function drawDaniel(
  ctx: CanvasRenderingContext2D,
  x: number,
  feetY: number,
  facing: DanielFacing,
  moving: boolean,
  anim: number,
  scale: number,
  lighting?: DanielLighting,
): void {
  const height = 36 * scale;
  if (!sheet) {
    drawStickDaniel(ctx, x, feetY, facing === "left" ? -1 : 1, moving, anim, scale);
    return;
  }

  const drawH = DANIEL_CELL_H * (height / DANIEL_SPRITE_HEIGHT);
  const drawW = DANIEL_CELL_W * (height / DANIEL_SPRITE_HEIGHT);
  const col = danielFrameColumn(moving, anim);
  const row = danielFrameRow(facing);
  const dx = Math.round(x - drawW / 2);
  const dy = Math.round(feetY - drawH);

  ctx.fillStyle = "rgba(20,36,16,0.35)";
  ctx.fillRect(Math.round(x - 7 * scale), Math.round(feetY) - 1, Math.round(14 * scale), 2);

  const target = litFrame(col, row, drawW, drawH, facing === "left", lighting);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(target, dx, dy);
}

function litFrame(
  col: number,
  row: number,
  drawW: number,
  drawH: number,
  mirror: boolean,
  lighting?: DanielLighting,
): HTMLCanvasElement {
  const w = Math.max(1, Math.round(drawW));
  const h = Math.max(1, Math.round(drawH));
  if (!scratch || scratch.width !== w || scratch.height !== h) scratch = makeCanvas(w, h);
  const off = ctx2d(scratch);
  off.imageSmoothingEnabled = false;
  off.clearRect(0, 0, w, h);
  off.save();
  if (mirror) {
    off.translate(w, 0);
    off.scale(-1, 1);
  }
  if (lighting) off.filter = `brightness(${lighting.brightness})`;
  off.drawImage(sheet!, col * DANIEL_CELL_W, row * DANIEL_CELL_H, DANIEL_CELL_W, DANIEL_CELL_H, 0, 0, w, h);
  off.filter = "none";
  off.restore();

  if (lighting?.tint && (lighting.tintAmount ?? 0) > 0) {
    off.globalCompositeOperation = "source-atop";
    const [tr, tg, tb] = lighting.tint;
    off.fillStyle = `rgba(${tr},${tg},${tb},${lighting.tintAmount})`;
    off.fillRect(0, 0, w, h);
    off.globalCompositeOperation = "source-over";
  }
  return scratch;
}
