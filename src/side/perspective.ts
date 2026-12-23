import { fill, px, type RGB } from "../pixel";

export interface Point {
  x: number;
  y: number;
}

export function fillQuad(
  ctx: CanvasRenderingContext2D,
  color: RGB,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
): void {
  ctx.fillStyle = `rgb(${color[0]},${color[1]},${color[2]})`;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
}

export function strokeQuad(
  ctx: CanvasRenderingContext2D,
  color: RGB,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
): void {
  ctx.strokeStyle = `rgb(${color[0]},${color[1]},${color[2]})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(a.x + 0.5, a.y + 0.5);
  ctx.lineTo(b.x + 0.5, b.y + 0.5);
  ctx.lineTo(c.x + 0.5, c.y + 0.5);
  ctx.lineTo(d.x + 0.5, d.y + 0.5);
  ctx.closePath();
  ctx.stroke();
}

export function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

export function wallPoint(wall: readonly [Point, Point, Point, Point], u: number, v: number): Point {
  const top = lerp(wall[0], wall[1], u);
  const bot = lerp(wall[3], wall[2], u);
  return lerp(top, bot, v);
}

export function fillWallRect(
  ctx: CanvasRenderingContext2D,
  color: RGB,
  wall: readonly [Point, Point, Point, Point],
  u0: number,
  v0: number,
  u1: number,
  v1: number,
): void {
  fillQuad(
    ctx,
    color,
    wallPoint(wall, u0, v0),
    wallPoint(wall, u1, v0),
    wallPoint(wall, u1, v1),
    wallPoint(wall, u0, v1),
  );
}

export function clipQuad(
  ctx: CanvasRenderingContext2D,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  draw: () => void,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.clip();
  draw();
  ctx.restore();
}

export function shadeFloor(
  ctx: CanvasRenderingContext2D,
  base: RGB,
  dark: RGB,
  leftBack: Point,
  rightBack: Point,
  rightFront: Point,
  leftFront: Point,
): void {
  fillQuad(ctx, base, leftBack, rightBack, rightFront, leftFront);
  const rows = 18;
  for (let i = 0; i < rows; i++) {
    const t0 = i / rows;
    const t1 = (i + 1) / rows;
    const l0 = lerp(leftBack, leftFront, t0);
    const r0 = lerp(rightBack, rightFront, t0);
    const l1 = lerp(leftBack, leftFront, t1);
    const r1 = lerp(rightBack, rightFront, t1);
    if (i % 2 === 0) fillQuad(ctx, dark, l0, r0, r1, l1);
  }
}

export function dot(ctx: CanvasRenderingContext2D, color: RGB, p: Point): void {
  px(ctx, color, Math.round(p.x), Math.round(p.y));
}

export { fill };
