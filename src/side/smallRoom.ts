import { ctx2d, fill, makeCanvas } from "../pixel";
import { SIDE } from "./palette";
import { VIEW_H, VIEW_W } from "./scene";
import {
  clipQuad,
  fillQuad,
  fillWallRect,
  lerp,
  shadeFloor,
  strokeQuad,
  wallPoint,
  type Point,
} from "./perspective";

const WALL: RGB = [118, 96, 74];
const WALL_DARK: RGB = [86, 68, 52];
const WALL_SIDE: RGB = [102, 82, 62];
const WALL_SIDE_DARK: RGB = [74, 58, 44];
const CEILING: RGB = [64, 52, 42];
const FLOOR: RGB = [132, 96, 62];
const FLOOR_DARK: RGB = [108, 76, 48];
const TRIM: RGB = [214, 204, 184];
const TRIM_DARK: RGB = [168, 156, 136];
const WOOD: RGB = [122, 78, 46];
const WOOD_DARK: RGB = [86, 54, 32];
const WOOD_HI: RGB = [156, 108, 66];
const PAGE: RGB = [236, 230, 210];
const PAGE_LINE: RGB = [168, 156, 132];
const COVER: RGB = [92, 42, 36];

type RGB = readonly [number, number, number];

const rear: readonly [Point, Point, Point, Point] = [
  { x: 132, y: 52 },
  { x: 348, y: 52 },
  { x: 348, y: 158 },
  { x: 132, y: 158 },
];
const leftWall: readonly [Point, Point, Point, Point] = [
  { x: 28, y: 28 },
  { x: 132, y: 52 },
  { x: 132, y: 158 },
  { x: 8, y: 214 },
];
const rightWall: readonly [Point, Point, Point, Point] = [
  { x: 348, y: 52 },
  { x: 452, y: 28 },
  { x: 472, y: 214 },
  { x: 348, y: 158 },
];

export function buildSmallSafeRoom(): HTMLCanvasElement {
  const canvas = makeCanvas(VIEW_W, VIEW_H);
  const ctx = ctx2d(canvas);

  fill(ctx, CEILING, 0, 0, VIEW_W, VIEW_H);
  fillQuad(ctx, WALL_SIDE_DARK, leftWall[0], leftWall[1], leftWall[2], leftWall[3]);
  fillQuad(ctx, WALL_SIDE, rightWall[0], rightWall[1], rightWall[2], rightWall[3]);
  fill(ctx, WALL_DARK, 132, 52, 216, 18);
  fill(ctx, WALL, 132, 70, 216, 88);

  shadeFloor(
    ctx,
    FLOOR,
    FLOOR_DARK,
    { x: 132, y: 158 },
    { x: 348, y: 158 },
    { x: 468, y: 248 },
    { x: 12, y: 248 },
  );
  drawWindowLight(ctx);

  fillQuad(ctx, TRIM, { x: 28, y: 28 }, { x: 132, y: 52 }, { x: 132, y: 58 }, { x: 24, y: 36 });
  fillQuad(ctx, TRIM, { x: 348, y: 52 }, { x: 452, y: 28 }, { x: 456, y: 36 }, { x: 348, y: 58 });
  fill(ctx, TRIM, 132, 52, 216, 5);
  fillQuad(ctx, TRIM_DARK, { x: 12, y: 206 }, { x: 132, y: 152 }, { x: 132, y: 158 }, { x: 8, y: 214 });
  fillQuad(ctx, TRIM_DARK, { x: 348, y: 152 }, { x: 468, y: 206 }, { x: 472, y: 214 }, { x: 348, y: 158 });
  fill(ctx, TRIM_DARK, 132, 152, 216, 6);

  drawWindow(ctx);
  drawCloset(ctx);
  drawExitDoor(ctx);
  drawDesk(ctx);

  strokeQuad(ctx, SIDE.outline, leftWall[0], leftWall[1], leftWall[2], leftWall[3]);
  strokeQuad(ctx, SIDE.outline, rightWall[0], rightWall[1], rightWall[2], rightWall[3]);
  strokeQuad(ctx, SIDE.outline, rear[0], rear[1], rear[2], rear[3]);
  return canvas;
}

function drawWindow(ctx: CanvasRenderingContext2D): void {
  const u0 = 0.28;
  const u1 = 0.72;
  const v0 = 0.18;
  const v1 = 0.58;
  const a = wallPoint(leftWall, u0, v0);
  const b = wallPoint(leftWall, u1, v0);
  const c = wallPoint(leftWall, u1, v1);
  const d = wallPoint(leftWall, u0, v1);
  fillWallRect(ctx, TRIM, leftWall, u0 - 0.04, v0 - 0.04, u1 + 0.04, v1 + 0.04);
  clipQuad(ctx, a, b, c, d, () => {
    fill(ctx, SIDE.sky1, 0, 0, VIEW_W, VIEW_H);
    fill(ctx, SIDE.sky2, 0, 70, VIEW_W, 40);
    fill(ctx, SIDE.leaf1, 28, 78, 28, 18);
    fill(ctx, SIDE.leaf0, 20, 86, 16, 12);
    fill(ctx, SIDE.leaf2, 48, 86, 16, 12);
    fill(ctx, SIDE.trunk, 40, 96, 5, 18);
    fill(ctx, SIDE.sky0, 0, 112, VIEW_W, 16);
  });
  const midTop = lerp(a, b, 0.5);
  const midBot = lerp(d, c, 0.5);
  ctx.strokeStyle = `rgb(${TRIM[0]},${TRIM[1]},${TRIM[2]})`;
  ctx.beginPath();
  ctx.moveTo(midTop.x, midTop.y);
  ctx.lineTo(midBot.x, midBot.y);
  ctx.stroke();
  const midLeft = lerp(a, d, 0.5);
  const midRight = lerp(b, c, 0.5);
  ctx.beginPath();
  ctx.moveTo(midLeft.x, midLeft.y);
  ctx.lineTo(midRight.x, midRight.y);
  ctx.stroke();
}

function drawCloset(ctx: CanvasRenderingContext2D): void {
  const x = 292;
  const y = 86;
  fill(ctx, TRIM, x - 2, y - 2, 42, 68);
  fill(ctx, WOOD_DARK, x, y, 38, 64);
  fill(ctx, WOOD, x + 2, y + 2, 16, 60);
  fill(ctx, WOOD_HI, x + 20, y + 2, 16, 60);
  fill(ctx, SIDE.white, x + 14, y + 30, 2, 2);
  fill(ctx, SIDE.white, x + 22, y + 30, 2, 2);
}

function drawExitDoor(ctx: CanvasRenderingContext2D): void {
  fillWallRect(ctx, TRIM, rightWall, 0.34, 0.22, 0.78, 0.92);
  fillWallRect(ctx, WOOD_DARK, rightWall, 0.38, 0.26, 0.74, 0.9);
  fillWallRect(ctx, WOOD, rightWall, 0.42, 0.3, 0.7, 0.88);
  const knob = wallPoint(rightWall, 0.48, 0.58);
  fill(ctx, SIDE.white, Math.round(knob.x), Math.round(knob.y), 2, 2);
}

function drawDesk(ctx: CanvasRenderingContext2D): void {
  fillQuad(ctx, WOOD_DARK, { x: 34, y: 176 }, { x: 118, y: 168 }, { x: 128, y: 178 }, { x: 40, y: 188 });
  fillQuad(ctx, WOOD, { x: 36, y: 172 }, { x: 116, y: 164 }, { x: 126, y: 174 }, { x: 42, y: 184 });
  fillQuad(ctx, WOOD_HI, { x: 36, y: 172 }, { x: 116, y: 164 }, { x: 118, y: 167 }, { x: 38, y: 175 });
  fill(ctx, WOOD_DARK, 44, 184, 5, 26);
  fill(ctx, WOOD_DARK, 112, 176, 5, 28);
  fill(ctx, WOOD, 45, 184, 2, 24);
  fill(ctx, WOOD, 113, 176, 2, 26);

  fillQuad(ctx, COVER, { x: 48, y: 146 }, { x: 82, y: 142 }, { x: 84, y: 164 }, { x: 50, y: 168 });
  fillQuad(ctx, COVER, { x: 84, y: 142 }, { x: 120, y: 146 }, { x: 118, y: 168 }, { x: 82, y: 164 });
  fillQuad(ctx, PAGE, { x: 52, y: 148 }, { x: 81, y: 145 }, { x: 82, y: 162 }, { x: 53, y: 165 });
  fillQuad(ctx, PAGE, { x: 85, y: 145 }, { x: 116, y: 148 }, { x: 115, y: 165 }, { x: 84, y: 162 });
  fill(ctx, COVER, 82, 144, 3, 20);
  fill(ctx, [168, 48, 42], 83, 162, 2, 8);
  for (let i = 0; i < 4; i++) {
    fill(ctx, PAGE_LINE, 56, 151 + i * 3, 20, 1);
    fill(ctx, PAGE_LINE, 90, 151 + i * 3, 20, 1);
  }
}

function drawWindowLight(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "rgba(255, 236, 180, 0.16)";
  ctx.beginPath();
  ctx.moveTo(70, 168);
  ctx.lineTo(150, 168);
  ctx.lineTo(190, 248);
  ctx.lineTo(40, 248);
  ctx.closePath();
  ctx.fill();
}
