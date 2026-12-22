import { PAL } from "./palette";
import { ctx2d, fill, makeCanvas, px, rgb } from "./pixel";
import { drawTiled, type SpriteBank } from "./sprites";

export const WORLD_W = 768;
export const WORLD_H = 512;
export const VIEW_W = 768;
export const VIEW_H = 512;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Layout tuned to the landscape sketch of Matt's yard. */
export const LAYOUT = {
  hedge: 32,
  leftGap: { y: 228, h: 56 },
  driveGap: { y: 36, h: 88 },
  house: { x: 300, y: 150, w: 210, h: 170 },
  porch: { x: 236, y: 168, w: 64, h: 134 },
  bumpOut: { x: 510, y: 150, w: 54, h: 66 },
  backPorch: { x: 510, y: 216, w: 70, h: 54 },
  steps: { x: 510, y: 270, w: 70, h: 26 },
  garage: { x: 648, y: 328, w: 84, h: 92 },
  driveway: { x: 636, y: 32, w: 132, h: 296 },
  sidewalkLeft: { x: 0, y: 236, w: 236, h: 32 },
  sidewalkWrapN: { x: 220, y: 108, w: 360, h: 28 },
  sidewalkWrapW: { x: 220, y: 108, w: 28, h: 128 },
  sidewalkWrapE: { x: 552, y: 108, w: 28, h: 162 },
  sidewalkToGarage: { x: 580, y: 276, w: 68, h: 28 },
  bushTL: { x: 40, y: 40, w: 28, h: 24 },
  bushBL: { x: 40, y: 448, w: 28, h: 24 },
  mailbox: { x: 156, y: 214, w: 16, h: 16 },
  tree: { x: 340, y: 400, w: 28, h: 28 },
  spawn: { x: 52, y: 252 },
} as const;

export interface World {
  ground: HTMLCanvasElement;
  solids: Rect[];
  spawn: { x: number; y: number };
}

function fillTrapezoidPorch(ctx: CanvasRenderingContext2D, tile: HTMLCanvasElement): void {
  const p = LAYOUT.porch;
  for (let y = p.y; y < p.y + p.h; y++) {
    const t = (y - p.y) / p.h;
    const inset = Math.round(Math.abs(t - 0.5) * 28);
    const x = p.x + inset;
    const w = p.w - inset;
    drawTiled(ctx, tile, x, y, w, 1);
  }
  ctx.strokeStyle = rgb(PAL.trim);
  ctx.beginPath();
  ctx.moveTo(p.x + 14.5, p.y + 0.5);
  ctx.lineTo(p.x + p.w - 0.5, p.y + 0.5);
  ctx.lineTo(p.x + p.w - 0.5, p.y + p.h - 0.5);
  ctx.lineTo(p.x + 14.5, p.y + p.h - 0.5);
  ctx.lineTo(p.x + 0.5, p.y + p.h / 2);
  ctx.closePath();
  ctx.stroke();
}

function paintHedges(ctx: CanvasRenderingContext2D, tile: HTMLCanvasElement): void {
  const H = LAYOUT.hedge;
  drawTiled(ctx, tile, 0, 0, WORLD_W, H);
  drawTiled(ctx, tile, 0, WORLD_H - H, WORLD_W, H);
  drawTiled(ctx, tile, 0, 0, H, WORLD_H);
  drawTiled(ctx, tile, WORLD_W - H, 0, H, WORLD_H);

  // Openings: restore grass, then sidewalk / driveway through the gap.
  fill(ctx, PAL.grass0, 0, LAYOUT.leftGap.y, H, LAYOUT.leftGap.h);
  fill(ctx, PAL.grass0, WORLD_W - H, LAYOUT.driveGap.y, H, LAYOUT.driveGap.h);

  // Inner hedge lip highlight
  ctx.fillStyle = rgb(PAL.hedge4);
  for (let x = H; x < WORLD_W - H; x += 3) {
    px(ctx, PAL.hedge4, x, H);
    px(ctx, PAL.hedge2, x + 1, H + 1);
    px(ctx, PAL.hedge4, x, WORLD_H - H - 1);
  }
}

export function buildWorld(sprites: SpriteBank): World {
  const ground = makeCanvas(WORLD_W, WORLD_H);
  const ctx = ctx2d(ground);

  drawTiled(ctx, sprites.grass, 0, 0, WORLD_W, WORLD_H);

  const d = LAYOUT.driveway;
  drawTiled(ctx, sprites.driveway, d.x, d.y, d.w, d.h);
  // Driveway through the upper-right hedge opening
  drawTiled(ctx, sprites.driveway, WORLD_W - LAYOUT.hedge, LAYOUT.driveGap.y, LAYOUT.hedge, LAYOUT.driveGap.h);

  const walks: Rect[] = [
    LAYOUT.sidewalkLeft,
    LAYOUT.sidewalkWrapN,
    LAYOUT.sidewalkWrapW,
    LAYOUT.sidewalkWrapE,
    LAYOUT.sidewalkToGarage,
  ];
  for (const walk of walks) {
    drawTiled(ctx, sprites.sidewalk, walk.x, walk.y, walk.w, walk.h);
  }
  drawTiled(ctx, sprites.sidewalk, 0, LAYOUT.leftGap.y + 8, LAYOUT.hedge, 32);

  fillTrapezoidPorch(ctx, sprites.porch);
  drawTiled(ctx, sprites.porch, LAYOUT.backPorch.x, LAYOUT.backPorch.y, LAYOUT.backPorch.w, LAYOUT.backPorch.h);
  drawTiled(ctx, sprites.steps, LAYOUT.steps.x, LAYOUT.steps.y, LAYOUT.steps.w, LAYOUT.steps.h);

  paintHedges(ctx, sprites.hedge);
  // Re-cut openings after hedge paint so paths stay clear
  drawTiled(ctx, sprites.sidewalk, 0, LAYOUT.sidewalkLeft.y, LAYOUT.hedge + 4, LAYOUT.sidewalkLeft.h);
  drawTiled(
    ctx,
    sprites.driveway,
    WORLD_W - LAYOUT.hedge - 4,
    LAYOUT.driveGap.y,
    LAYOUT.hedge + 4,
    LAYOUT.driveGap.h,
  );

  // Soft shadows under buildings
  ctx.fillStyle = "rgba(20,36,16,0.28)";
  ctx.fillRect(LAYOUT.house.x + 6, LAYOUT.house.y + LAYOUT.house.h, LAYOUT.house.w, 6);
  ctx.fillRect(LAYOUT.garage.x + 4, LAYOUT.garage.y + LAYOUT.garage.h, LAYOUT.garage.w, 5);

  const H = LAYOUT.hedge;
  const solids: Rect[] = [
    // Perimeter hedges with openings left as gaps, plus outer lips so Daniel cannot leave the map.
    { x: 0, y: 0, w: WORLD_W, h: H },
    { x: 0, y: WORLD_H - H, w: WORLD_W, h: H },
    { x: 0, y: 0, w: H, h: LAYOUT.leftGap.y },
    { x: 0, y: LAYOUT.leftGap.y + LAYOUT.leftGap.h, w: H, h: WORLD_H - (LAYOUT.leftGap.y + LAYOUT.leftGap.h) },
    { x: WORLD_W - H, y: 0, w: H, h: LAYOUT.driveGap.y },
    {
      x: WORLD_W - H,
      y: LAYOUT.driveGap.y + LAYOUT.driveGap.h,
      w: H,
      h: WORLD_H - (LAYOUT.driveGap.y + LAYOUT.driveGap.h),
    },
    // Invisible walls across the openings
    { x: 0, y: LAYOUT.leftGap.y, w: 6, h: LAYOUT.leftGap.h },
    { x: WORLD_W - 6, y: LAYOUT.driveGap.y, w: 6, h: LAYOUT.driveGap.h },
    LAYOUT.house,
    LAYOUT.bumpOut,
    LAYOUT.garage,
    LAYOUT.bushTL,
    LAYOUT.bushBL,
    LAYOUT.mailbox,
    LAYOUT.tree,
  ];

  return { ground, solids, spawn: { ...LAYOUT.spawn } };
}

export function drawWorldObjects(
  ctx: CanvasRenderingContext2D,
  sprites: SpriteBank,
  cameraX: number,
  cameraY: number,
): void {
  ctx.drawImage(sprites.house, LAYOUT.house.x - cameraX, LAYOUT.house.y - cameraY);
  ctx.drawImage(sprites.bumpOut, LAYOUT.bumpOut.x - cameraX, LAYOUT.bumpOut.y - cameraY);

  // Front door marker on the porch, facing the sidewalk
  const doorX = LAYOUT.house.x - cameraX - 2;
  const doorY = LAYOUT.house.y - cameraY + 74;
  fill(ctx, PAL.door2, doorX, doorY, 6, 26);
  fill(ctx, PAL.door, doorX + 1, doorY + 2, 4, 22);
  px(ctx, PAL.roof4, doorX + 4, doorY + 12);

  // Back porch door on the east face of the bump-out / porch
  const backX = LAYOUT.bumpOut.x - cameraX + LAYOUT.bumpOut.w - 6;
  const backY = LAYOUT.backPorch.y - cameraY + 12;
  fill(ctx, PAL.door2, backX, backY, 6, 24);
  fill(ctx, PAL.door, backX + 1, backY + 2, 4, 20);

  ctx.drawImage(sprites.garage, LAYOUT.garage.x - cameraX, LAYOUT.garage.y - cameraY);
  ctx.drawImage(sprites.bush, LAYOUT.bushTL.x - cameraX, LAYOUT.bushTL.y - cameraY);
  ctx.drawImage(sprites.bush, LAYOUT.bushBL.x - cameraX, LAYOUT.bushBL.y - cameraY);
  ctx.drawImage(sprites.mailbox, LAYOUT.mailbox.x - cameraX, LAYOUT.mailbox.y - cameraY);
  ctx.drawImage(sprites.treeTrunk, LAYOUT.tree.x - 8 - cameraX, LAYOUT.tree.y - 16 - cameraY);
}

export function drawTreeCanopy(
  ctx: CanvasRenderingContext2D,
  sprites: SpriteBank,
  cameraX: number,
  cameraY: number,
): void {
  ctx.drawImage(sprites.treeCanopy, LAYOUT.tree.x - 52 - cameraX, LAYOUT.tree.y - 92 - cameraY);
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function blocked(solids: Rect[], box: Rect): boolean {
  return solids.some((solid) => overlaps(box, solid));
}
