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

/** Layout tuned to the landscape sketch of Matt's yard. House is ~40% larger and shifted toward the front yard. */
export const LAYOUT = {
  hedge: 32,
  leftGap: { y: 228, h: 56 },
  driveGap: { y: 252, h: 96 },
  house: { x: 186, y: 116, w: 294, h: 238 },
  porch: { x: 96, y: 141, w: 90, h: 188 },
  porchSteps: { x: 108, y: 118, w: 40, h: 24 },
  bumpOut: { x: 480, y: 116, w: 76, h: 92 },
  backPorch: { x: 480, y: 208, w: 98, h: 76 },
  steps: { x: 480, y: 284, w: 98, h: 36 },
  garage: { x: 640, y: 348, w: 96, h: 100 },
  driveway: { x: 612, y: 252, w: 156, h: 96 },
  street: { x: 748, y: 0, w: 20, h: 512 },
  sidewalkLeft: { x: 0, y: 236, w: 96, h: 32 },
  sidewalkWrapN: { x: 64, y: 72, w: 546, h: 32 },
  sidewalkWrapW: { x: 64, y: 72, w: 32, h: 164 },
  sidewalkWrapE: { x: 578, y: 72, w: 32, h: 328 },
  sidewalkToGarage: { x: 610, y: 368, w: 30, h: 36 },
  bushTL: { x: 40, y: 40, w: 28, h: 24 },
  bushBL: { x: 40, y: 448, w: 28, h: 24 },
  mailbox: { x: 44, y: 214, w: 16, h: 16 },
  tree: { x: 500, y: 416, w: 28, h: 28 },
  spawn: { x: 52, y: 252 },
} as const;

export interface World {
  ground: HTMLCanvasElement;
  solids: Rect[];
  spawn: { x: number; y: number };
}

function fillFrontPorch(ctx: CanvasRenderingContext2D, tile: HTMLCanvasElement): void {
  const p = LAYOUT.porch;
  drawTiled(ctx, tile, p.x, p.y, p.w, p.h);
  // Skirt and railing along the west edge, leaving the north steps open.
  fill(ctx, PAL.post2, p.x, p.y + 36, 4, p.h - 36);
  fill(ctx, PAL.post, p.x + 1, p.y + 38, 2, p.h - 40);
  for (let y = p.y + 42; y < p.y + p.h - 6; y += 6) {
    fill(ctx, PAL.post, p.x + 4, y, 8, 2);
  }
  fill(ctx, PAL.post2, p.x, p.y + p.h - 4, p.w, 4);
}

function paintPadTimber(ctx: CanvasRenderingContext2D): void {
  const d = LAYOUT.driveway;
  fill(ctx, PAL.timber2, d.x, d.y, d.w, 4);
  fill(ctx, PAL.timber, d.x, d.y + 1, d.w, 2);
  fill(ctx, PAL.timber2, d.x, d.y + d.h - 4, d.w, 4);
  fill(ctx, PAL.timber, d.x, d.y + d.h - 3, d.w, 2);
  fill(ctx, PAL.timber2, d.x, d.y, 4, d.h);
  fill(ctx, PAL.timber, d.x + 1, d.y, 2, d.h);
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

  drawTiled(ctx, sprites.street, LAYOUT.street.x, LAYOUT.street.y, LAYOUT.street.w, LAYOUT.street.h);

  const d = LAYOUT.driveway;
  drawTiled(ctx, sprites.gravel, d.x, d.y, d.w, d.h);
  paintPadTimber(ctx);
  // Gravel pad through the right hedge opening onto the back street
  drawTiled(ctx, sprites.gravel, WORLD_W - LAYOUT.hedge, LAYOUT.driveGap.y, LAYOUT.hedge, LAYOUT.driveGap.h);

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

  fillFrontPorch(ctx, sprites.porch);
  drawTiled(ctx, sprites.steps, LAYOUT.porchSteps.x, LAYOUT.porchSteps.y, LAYOUT.porchSteps.w, LAYOUT.porchSteps.h);
  fill(ctx, PAL.post, LAYOUT.porch.x + 6, LAYOUT.porch.y + 4, 5, 8);
  fill(ctx, PAL.post, LAYOUT.porch.x + LAYOUT.porch.w - 12, LAYOUT.porch.y + 4, 5, 8);
  fill(ctx, PAL.post, LAYOUT.porch.x + 6, LAYOUT.porch.y + LAYOUT.porch.h - 14, 5, 8);
  fill(ctx, PAL.post, LAYOUT.porch.x + LAYOUT.porch.w - 12, LAYOUT.porch.y + LAYOUT.porch.h - 14, 5, 8);
  drawTiled(ctx, sprites.porch, LAYOUT.backPorch.x, LAYOUT.backPorch.y, LAYOUT.backPorch.w, LAYOUT.backPorch.h);
  fill(ctx, PAL.post2, LAYOUT.backPorch.x + LAYOUT.backPorch.w - 4, LAYOUT.backPorch.y, 4, LAYOUT.backPorch.h);
  for (let y = LAYOUT.backPorch.y + 6; y < LAYOUT.backPorch.y + LAYOUT.backPorch.h - 4; y += 6) {
    fill(ctx, PAL.post, LAYOUT.backPorch.x + LAYOUT.backPorch.w - 10, y, 8, 2);
  }
  drawTiled(ctx, sprites.steps, LAYOUT.steps.x, LAYOUT.steps.y, LAYOUT.steps.w, LAYOUT.steps.h);
  fill(ctx, PAL.post2, LAYOUT.steps.x, LAYOUT.steps.y, 3, LAYOUT.steps.h);
  fill(ctx, PAL.post2, LAYOUT.steps.x + LAYOUT.steps.w - 3, LAYOUT.steps.y, 3, LAYOUT.steps.h);

  paintHedges(ctx, sprites.hedge);
  // Re-cut openings after hedge paint so paths stay clear
  drawTiled(ctx, sprites.sidewalk, 0, LAYOUT.sidewalkLeft.y, LAYOUT.hedge + 4, LAYOUT.sidewalkLeft.h);
  drawTiled(
    ctx,
    sprites.gravel,
    WORLD_W - LAYOUT.hedge - 4,
    LAYOUT.driveGap.y,
    LAYOUT.hedge + 4,
    LAYOUT.driveGap.h,
  );
  drawTiled(ctx, sprites.street, LAYOUT.street.x, LAYOUT.driveGap.y, LAYOUT.street.w, LAYOUT.driveGap.h);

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

  // Porch roof sits over the covered porch but leaves the north steps and door readable.
  ctx.drawImage(sprites.porchRoof, LAYOUT.porch.x + 10 - cameraX, LAYOUT.porch.y + 40 - cameraY);

  // Front door at the north end of the porch, facing the steps
  const doorX = LAYOUT.house.x - cameraX - 4;
  const doorY = LAYOUT.house.y - cameraY + 34;
  fill(ctx, PAL.trim, doorX - 1, doorY - 2, 12, 42);
  fill(ctx, PAL.door2, doorX, doorY, 10, 38);
  fill(ctx, PAL.door, doorX + 2, doorY + 3, 6, 32);
  px(ctx, PAL.roof4, doorX + 7, doorY + 18);

  // Back deck door on the east face, kept clear of the bay awning
  const backX = LAYOUT.backPorch.x - cameraX + LAYOUT.backPorch.w - 12;
  const backY = LAYOUT.backPorch.y - cameraY + 16;
  fill(ctx, PAL.trim, backX - 1, backY - 2, 12, 40);
  fill(ctx, PAL.door2, backX, backY, 10, 36);
  fill(ctx, PAL.door, backX + 2, backY + 3, 6, 30);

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
