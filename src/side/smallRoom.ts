import { ctx2d, fill, makeCanvas } from "../pixel";
import { SIDE } from "./palette";
import { VIEW_H, VIEW_W } from "./scene";
import { clipQuad, fillQuad, lerp, wallPoint, type Point } from "./perspective";

type RGB = readonly [number, number, number];

const WALL: RGB = [118, 96, 74];
const WALL_DARK: RGB = [86, 68, 52];
const WALL_SIDE: RGB = [104, 84, 64];
const WALL_SIDE_DARK: RGB = [78, 62, 48];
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

const VP: Point = { x: 240, y: 112 };
const REAR = { left: 156, right: 324, top: 58, bottom: 164 };
const FLOOR_FRONT_Y = 246;

function alongY(back: Point, y: number): Point {
  const t = (y - VP.y) / (back.y - VP.y);
  return { x: VP.x + (back.x - VP.x) * t, y };
}

function alongX(back: Point, x: number): Point {
  const t = (x - VP.x) / (back.x - VP.x);
  return { x, y: VP.y + (back.y - VP.y) * t };
}

const rearFloorL: Point = { x: REAR.left, y: REAR.bottom };
const rearFloorR: Point = { x: REAR.right, y: REAR.bottom };
const rearCeilL: Point = { x: REAR.left, y: REAR.top };
const rearCeilR: Point = { x: REAR.right, y: REAR.top };
const frontFloorL = alongY(rearFloorL, FLOOR_FRONT_Y);
const frontFloorR = alongY(rearFloorR, FLOOR_FRONT_Y);
const frontCeilL = alongX(rearCeilL, frontFloorL.x);
const frontCeilR = alongX(rearCeilR, frontFloorR.x);

const leftWall: readonly [Point, Point, Point, Point] = [frontCeilL, rearCeilL, rearFloorL, frontFloorL];
const rightWall: readonly [Point, Point, Point, Point] = [rearCeilR, frontCeilR, frontFloorR, rearFloorR];

export const SMALL_ROOM = {
  feetY: 232,
  minX: 128,
  maxX: 392,
  spawnX: 378,
  doorX: 372,
} as const;

export function buildSmallSafeRoom(): HTMLCanvasElement {
  const canvas = makeCanvas(VIEW_W, VIEW_H);
  const ctx = ctx2d(canvas);

  fill(ctx, CEILING, 0, 0, VIEW_W, VIEW_H);
  fillQuad(ctx, WALL_SIDE_DARK, leftWall[0], leftWall[1], leftWall[2], leftWall[3]);
  fillQuad(ctx, WALL_SIDE, rightWall[0], rightWall[1], rightWall[2], rightWall[3]);
  fill(ctx, WALL_DARK, REAR.left, REAR.top, REAR.right - REAR.left, 16);
  fill(ctx, WALL, REAR.left, REAR.top + 16, REAR.right - REAR.left, REAR.bottom - REAR.top - 16);
  drawFloor(ctx);
  drawWindowLight(ctx);

  drawBaseboards(ctx);
  drawWindow(ctx);
  drawCloset(ctx);
  drawExitDoor(ctx);
  drawDesk(ctx);
  return canvas;
}

function drawFloor(ctx: CanvasRenderingContext2D): void {
  fillQuad(ctx, FLOOR, rearFloorL, rearFloorR, frontFloorR, frontFloorL);
  const rows = 16;
  for (let i = 0; i < rows; i++) {
    if (i % 2 === 1) continue;
    const t0 = i / rows;
    const t1 = (i + 1) / rows;
    fillQuad(
      ctx,
      FLOOR_DARK,
      lerp(rearFloorL, frontFloorL, t0),
      lerp(rearFloorR, frontFloorR, t0),
      lerp(rearFloorR, frontFloorR, t1),
      lerp(rearFloorL, frontFloorL, t1),
    );
  }
}

function drawBaseboards(ctx: CanvasRenderingContext2D): void {
  const lift = 5;
  fillQuad(
    ctx,
    TRIM_DARK,
    { x: rearFloorL.x, y: rearFloorL.y - lift },
    { x: rearFloorR.x, y: rearFloorR.y - lift },
    rearFloorR,
    rearFloorL,
  );
  fillQuad(
    ctx,
    TRIM,
    { x: frontFloorL.x, y: frontFloorL.y - lift },
    { x: rearFloorL.x, y: rearFloorL.y - lift },
    rearFloorL,
    frontFloorL,
  );
  fillQuad(
    ctx,
    TRIM,
    { x: rearFloorR.x, y: rearFloorR.y - lift },
    { x: frontFloorR.x, y: frontFloorR.y - lift },
    frontFloorR,
    rearFloorR,
  );
  fill(ctx, TRIM, REAR.left, REAR.top, REAR.right - REAR.left, 4);
  ctx.strokeStyle = `rgb(${TRIM[0]},${TRIM[1]},${TRIM[2]})`;
  ctx.beginPath();
  ctx.moveTo(frontCeilL.x, Math.max(0, frontCeilL.y));
  ctx.lineTo(rearCeilL.x, rearCeilL.y);
  ctx.lineTo(rearCeilR.x, rearCeilR.y);
  ctx.lineTo(frontCeilR.x, Math.max(0, frontCeilR.y));
  ctx.stroke();
}

function drawWindow(ctx: CanvasRenderingContext2D): void {
  const u0 = 0.34;
  const u1 = 0.7;
  const v0 = 0.16;
  const v1 = 0.48;
  const a = wallPoint(leftWall, u0, v0);
  const b = wallPoint(leftWall, u1, v0);
  const c = wallPoint(leftWall, u1, v1);
  const d = wallPoint(leftWall, u0, v1);
  fillQuad(
    ctx,
    TRIM,
    wallPoint(leftWall, u0 - 0.03, v0 - 0.03),
    wallPoint(leftWall, u1 + 0.03, v0 - 0.03),
    wallPoint(leftWall, u1 + 0.03, v1 + 0.03),
    wallPoint(leftWall, u0 - 0.03, v1 + 0.03),
  );
  clipQuad(ctx, a, b, c, d, () => {
    const top = Math.min(a.y, b.y, c.y, d.y) - 2;
    const bot = Math.max(a.y, b.y, c.y, d.y) + 2;
    const left = Math.min(a.x, b.x, c.x, d.x) - 2;
    const right = Math.max(a.x, b.x, c.x, d.x) + 2;
    fill(ctx, SIDE.sky1, left, top, right - left, bot - top);
    fill(ctx, SIDE.sky2, left, top, right - left, Math.round((bot - top) * 0.35));
    const groundY = Math.round(top + (bot - top) * 0.72);
    fill(ctx, SIDE.grass1, left, groundY, right - left, bot - groundY);
    const tx = Math.round((left + right) / 2);
    fill(ctx, SIDE.trunk, tx - 2, groundY - 16, 4, 16);
    fill(ctx, SIDE.leaf1, tx - 12, groundY - 30, 24, 16);
    fill(ctx, SIDE.leaf0, tx - 8, groundY - 34, 16, 8);
    fill(ctx, SIDE.leaf2, tx - 14, groundY - 24, 10, 8);
  });
  const midTop = lerp(a, b, 0.5);
  const midBot = lerp(d, c, 0.5);
  ctx.strokeStyle = `rgb(${TRIM[0]},${TRIM[1]},${TRIM[2]})`;
  ctx.beginPath();
  ctx.moveTo(midTop.x, midTop.y);
  ctx.lineTo(midBot.x, midBot.y);
  ctx.stroke();
  const midLeft = lerp(a, d, 0.55);
  const midRight = lerp(b, c, 0.55);
  ctx.beginPath();
  ctx.moveTo(midLeft.x, midLeft.y);
  ctx.lineTo(midRight.x, midRight.y);
  ctx.stroke();
}

function drawCloset(ctx: CanvasRenderingContext2D): void {
  const x = 276;
  const y = 92;
  fill(ctx, TRIM, x - 2, y - 2, 40, 72);
  fill(ctx, WOOD_DARK, x, y, 36, 70);
  fill(ctx, WOOD, x + 2, y + 2, 15, 66);
  fill(ctx, WOOD_HI, x + 19, y + 2, 15, 66);
  fill(ctx, SIDE.white, x + 13, y + 34, 2, 2);
  fill(ctx, SIDE.white, x + 21, y + 34, 2, 2);
}

function drawExitDoor(ctx: CanvasRenderingContext2D): void {
  const frame = wallRect(rightWall, 0.28, 0.18, 0.78, 0.96);
  const door = wallRect(rightWall, 0.33, 0.22, 0.73, 0.94);
  fillQuad(ctx, TRIM, frame[0], frame[1], frame[2], frame[3]);
  fillQuad(ctx, WOOD_DARK, door[0], door[1], door[2], door[3]);
  fillQuad(
    ctx,
    WOOD,
    wallPoint(rightWall, 0.37, 0.26),
    wallPoint(rightWall, 0.69, 0.26),
    wallPoint(rightWall, 0.69, 0.9),
    wallPoint(rightWall, 0.37, 0.9),
  );
  const knob = wallPoint(rightWall, 0.4, 0.58);
  fill(ctx, SIDE.white, Math.round(knob.x), Math.round(knob.y), 3, 3);
}

function wallRect(
  wall: readonly [Point, Point, Point, Point],
  u0: number,
  v0: number,
  u1: number,
  v1: number,
): [Point, Point, Point, Point] {
  return [wallPoint(wall, u0, v0), wallPoint(wall, u1, v0), wallPoint(wall, u1, v1), wallPoint(wall, u0, v1)];
}

function floorPoint(u: number, depth: number): Point {
  const left = lerp(rearFloorL, frontFloorL, depth);
  const right = lerp(rearFloorR, frontFloorR, depth);
  return lerp(left, right, u);
}

function drawDesk(ctx: CanvasRenderingContext2D): void {
  const backNear = lerp(frontFloorL, rearFloorL, 0.34);
  const backFar = lerp(frontFloorL, rearFloorL, 0.62);
  const frontNear = { x: backNear.x + 52, y: backNear.y + 10 };
  const frontFar = { x: backFar.x + 46, y: backFar.y + 8 };
  const riseNear = 50;
  const riseFar = 42;
  const topBackNear = { x: backNear.x, y: backNear.y - riseFar };
  const topBackFar = { x: backFar.x, y: backFar.y - riseFar };
  const topFrontNear = { x: frontNear.x, y: frontNear.y - riseNear };
  const topFrontFar = { x: frontFar.x, y: frontFar.y - riseNear };

  fillQuad(ctx, WOOD_DARK, topFrontNear, topFrontFar, frontFar, frontNear);
  fillQuad(ctx, WOOD, topBackFar, topFrontFar, frontFar, backFar);
  fillQuad(ctx, WOOD_HI, topBackNear, topBackFar, topFrontFar, topFrontNear);

  for (const [foot, top] of [
    [frontNear, topFrontNear],
    [frontFar, topFrontFar],
    [backNear, topBackNear],
    [backFar, topBackFar],
  ] as const) {
    fill(ctx, WOOD_DARK, Math.round(foot.x) - 2, Math.round(top.y), 4, Math.round(foot.y - top.y));
    fill(ctx, WOOD, Math.round(foot.x) - 1, Math.round(top.y), 2, Math.round(foot.y - top.y));
  }

  drawBible(ctx, topBackNear, topBackFar, topFrontNear, topFrontFar);
}

function drawBible(
  ctx: CanvasRenderingContext2D,
  backNear: Point,
  backFar: Point,
  frontNear: Point,
  frontFar: Point,
): void {
  const cx = (backNear.x + backFar.x + frontNear.x + frontFar.x) / 4;
  const cy = (backNear.y + backFar.y + frontNear.y + frontFar.y) / 4 - 2;
  const coverW = 64;
  const coverH = 32;
  const left = Math.round(cx - coverW / 2);
  const top = Math.round(cy - coverH / 2);
  const right = left + coverW;
  const bot = top + coverH;
  const spine = Math.round(cx);

  fill(ctx, COVER, left, top, coverW, coverH);
  fill(ctx, [124, 60, 48], left + 1, top + 1, coverW - 2, 2);
  fill(ctx, [58, 24, 22], left + 1, bot - 2, coverW - 2, 1);

  const pageTop = top + 4;
  const pageBot = bot - 4;
  const pageH = pageBot - pageTop;
  const pageLeft = left + 4;
  const pageRight = right - 4;

  ctx.fillStyle = `rgb(${PAGE[0]},${PAGE[1]},${PAGE[2]})`;
  ctx.beginPath();
  ctx.moveTo(pageLeft + 2, pageTop + 1);
  ctx.quadraticCurveTo(pageLeft - 3, pageTop + pageH * 0.45, pageLeft + 1, pageBot - 1);
  ctx.quadraticCurveTo(pageLeft + 10, pageBot + 2, spine - 4, pageBot - 2);
  ctx.quadraticCurveTo(spine - 6, pageTop + pageH * 0.55, spine - 4, pageTop + 2);
  ctx.quadraticCurveTo(pageLeft + 12, pageTop - 1, pageLeft + 2, pageTop + 1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(spine + 4, pageTop + 2);
  ctx.quadraticCurveTo(spine + 6, pageTop + pageH * 0.55, spine + 4, pageBot - 2);
  ctx.quadraticCurveTo(pageRight - 10, pageBot + 2, pageRight - 1, pageBot - 1);
  ctx.quadraticCurveTo(pageRight + 3, pageTop + pageH * 0.45, pageRight - 2, pageTop + 1);
  ctx.quadraticCurveTo(pageRight - 12, pageTop - 1, spine + 4, pageTop + 2);
  ctx.closePath();
  ctx.fill();

  fill(ctx, COVER, spine - 2, pageTop, 4, pageH);
  fill(ctx, [58, 24, 22], spine - 1, pageTop + 1, 2, pageH - 2);

  ctx.strokeStyle = `rgb(${PAGE_LINE[0]},${PAGE_LINE[1]},${PAGE_LINE[2]})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const y = pageTop + 6 + i * 4;
    const inset = i === 3 ? 3 : 0;
    ctx.beginPath();
    ctx.moveTo(pageLeft + 6, y);
    ctx.lineTo(spine - 7 - inset, y);
    ctx.moveTo(spine + 7, y);
    ctx.lineTo(pageRight - 6 - inset, y);
    ctx.stroke();
  }
  fill(ctx, [176, 42, 40], spine - 1, pageBot - 1, 3, 11);
}

function drawWindowLight(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "rgba(255, 236, 180, 0.14)";
  ctx.beginPath();
  const a = floorPoint(0.04, 0.4);
  const b = floorPoint(0.28, 0.4);
  const c = floorPoint(0.4, 0.95);
  const d = floorPoint(0.02, 0.95);
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
}
