import { ctx2d, fill, hash2, makeCanvas, px, type RGB } from "../pixel";
import { AREAS, PORCH_FLOOR_Y, PORCH_ITEMS, type AreaDef, type ExitZone } from "./areas";
import { buildBackYard, buildBackYardTreeForeground } from "./backYard";
import { buildFrontYard } from "./frontYard";
import { buildGarage } from "./garage";
import { buildBedroom1, buildBedroom2, buildHall, buildSafeRoom } from "./safeRoom";
import { SIDE } from "./palette";

export const VIEW_W = 480;
export const VIEW_H = 270;
export const WALK_Y = 228;

export interface Scene {
  sky: HTMLCanvasElement;
  farTrees: HTMLCanvasElement;
  yard: HTMLCanvasElement;
  sidewalk: HTMLCanvasElement;
  foreground: HTMLCanvasElement;
  indoor: boolean;
}

function hline(ctx: CanvasRenderingContext2D, color: RGB, x: number, y: number, w: number): void {
  fill(ctx, color, x, y, w, 1);
}

function vline(ctx: CanvasRenderingContext2D, color: RGB, x: number, y: number, h: number): void {
  fill(ctx, color, x, y, 1, h);
}

function line(
  ctx: CanvasRenderingContext2D,
  color: RGB,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): void {
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  while (true) {
    px(ctx, color, x, y);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}

function fillTriangle(
  ctx: CanvasRenderingContext2D,
  color: RGB,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  if (area === 0) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w0 = (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0);
      const w1 = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1);
      const w2 = (x0 - x2) * (y - y2) - (x - x2) * (y0 - y2);
      if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) {
        px(ctx, color, x, y);
      }
    }
  }
}

function paintSiding(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  for (let py = 0; py < h; py++) {
    const band = py % 4;
    const color = band === 0 ? SIDE.siding2 : band === 3 ? SIDE.siding3 : SIDE.siding;
    hline(ctx, color, x, y + py, w);
  }
}

function blob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: RGB,
  seed: number,
): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) {
        const n = hash2(cx + x, cy + y, seed);
        const c = n > 0.88 ? SIDE.leaf3 : n < 0.12 ? SIDE.leaf2 : color;
        px(ctx, c, cx + x, cy + y);
      }
    }
  }
}

function drawWallMailbox(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, SIDE.outline, x - 1, y - 1, 22, 16);
  fill(ctx, SIDE.mail2, x, y, 20, 14);
  fill(ctx, SIDE.mail, x + 1, y + 1, 18, 12);
  fill(ctx, SIDE.mail2, x + 14, y + 5, 4, 5);
  fill(ctx, SIDE.trim2, x + 3, y + 3, 8, 2);
}

function paintLawn(ctx: CanvasRenderingContext2D, w: number, y: number, h: number): void {
  for (let py = 0; py < h; py++) {
    for (let x = 0; x < w; x++) {
      const n = hash2(x, y + py, 3);
      let color: RGB = SIDE.lawn;
      if (n > 0.82) color = SIDE.grass1;
      else if (n > 0.62) color = SIDE.grass0;
      else if (n < 0.12) color = SIDE.grass2;
      else if (n < 0.2) color = SIDE.grass3;
      px(ctx, color, x, y + py);
    }
  }
}


function paintClubhouseHatch(ctx: CanvasRenderingContext2D, x: number, floorY: number): void {
  fill(ctx, SIDE.outline, x - 26, floorY - 2, 52, 28);
  fill(ctx, SIDE.wallIn2, x - 22, floorY + 2, 44, 22);
  fill(ctx, SIDE.trim, x - 28, floorY - 8, 10, 6);
  fill(ctx, SIDE.trunk2, x - 12, floorY - 2, 4, 30);
  fill(ctx, SIDE.trunk, x + 8, floorY - 2, 4, 30);
  for (let y = floorY + 2; y < floorY + 26; y += 6) {
    fill(ctx, SIDE.trunk, x - 12, y, 24, 3);
  }
  ctx.font = "bold 10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4f0e4";
  ctx.fillText("Garage", x, floorY - 72);
}

function paintExit(ctx: CanvasRenderingContext2D, exit: ExitZone, floorY: number): void {
  const x = exit.x + Math.floor(exit.w / 2);
  if (exit.mark === "door") {
    fill(ctx, SIDE.trim, x - 14, floorY - 46, 28, 46);
    fill(ctx, SIDE.door2, x - 11, floorY - 43, 22, 43);
    fill(ctx, SIDE.door, x - 9, floorY - 41, 18, 41);
    px(ctx, SIDE.white, x + 5, floorY - 22);
  } else if (exit.mark === "stairs") {
    for (let i = 0; i < 6; i++) {
      const sx = x - 22 + i * 6;
      const sy = floorY - 8 - i * 6;
      fill(ctx, SIDE.step, sx, sy + 2, 4, floorY - sy - 2);
      fill(ctx, SIDE.step2, sx, sy, 16, 4);
      fill(ctx, SIDE.step3, sx, sy, 16, 1);
    }
  } else if (exit.mark === "ladder") {
    fill(ctx, SIDE.outline, x - 16, floorY - 108, 32, 8);
    fill(ctx, SIDE.trunk2, x - 10, floorY - 100, 4, 100);
    fill(ctx, SIDE.trunk, x + 6, floorY - 100, 4, 100);
    for (let y = floorY - 94; y < floorY - 6; y += 10) {
      fill(ctx, SIDE.trunk, x - 10, y, 20, 3);
    }
  } else if (exit.mark === "mat") {
    fill(ctx, SIDE.post2, x - 22, floorY - 8, 44, 8);
    fill(ctx, SIDE.post, x - 18, floorY - 6, 36, 4);
  } else if (exit.mark === "tree") {
    fill(ctx, SIDE.trunk2, x - 8, floorY - 70, 16, 70);
    fill(ctx, SIDE.trunk, x - 4, floorY - 70, 6, 70);
    blob(ctx, x, floorY - 92, 28, SIDE.leaf1, 4);
    blob(ctx, x - 18, floorY - 78, 18, SIDE.leaf0, 5);
    blob(ctx, x + 18, floorY - 76, 18, SIDE.leaf0, 6);
  } else {
    fill(ctx, SIDE.walk0, x - 18, floorY - 10, 36, 10);
    fill(ctx, SIDE.walk3, x - 18, floorY - 10, 36, 1);
  }

  ctx.font = "bold 10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4f0e4";
  ctx.fillText(exit.label, x, exit.mark === "ladder" ? floorY - 118 : floorY - 86);
}

function buildPlaceholderYard(area: AreaDef): HTMLCanvasElement {
  const worldH = area.worldH ?? VIEW_H;
  const canvas = makeCanvas(area.worldW, worldH);
  const ctx = ctx2d(canvas);
  const floorY = area.kind === "tree" ? worldH - 42 : WALK_Y + 2;

  if (area.id === "backporch") {
    fill(ctx, SIDE.sky1, 0, 0, area.worldW, 78);
    paintSiding(ctx, 0, 78, area.worldW, 90);
    for (let y = 168; y < VIEW_H; y++) {
      hline(ctx, y % 6 === 0 ? SIDE.walk1 : SIDE.walk0, 0, y, area.worldW);
    }
    fill(ctx, SIDE.outline, 0, 166, area.worldW, 3);
  } else if (area.kind === "tree") {
    fill(ctx, SIDE.sky1, 0, 0, area.worldW, worldH);
    paintLawn(ctx, area.worldW, worldH - 70, 70);
    fill(ctx, SIDE.trunk2, 214, 70, 52, worldH - 112);
    fill(ctx, SIDE.trunk, 228, 70, 16, worldH - 112);
    for (let y = 96; y < worldH - 60; y += 28) {
      fill(ctx, SIDE.trunk2, 206, y, 68, 5);
    }
    blob(ctx, 240, 78, 54, SIDE.leaf1, 8);
    blob(ctx, 196, 108, 32, SIDE.leaf0, 9);
    blob(ctx, 286, 112, 32, SIDE.leaf0, 10);
    line(ctx, SIDE.trunk2, 240, 200, 188, 210);
    line(ctx, SIDE.trunk2, 240, 240, 292, 250);
    line(ctx, SIDE.trunk2, 240, 320, 180, 330);
    line(ctx, SIDE.trunk2, 240, 380, 300, 390);
    blob(ctx, 188, 210, 26, SIDE.leaf1, 11);
    blob(ctx, 292, 250, 26, SIDE.leaf0, 12);
    blob(ctx, 180, 330, 24, SIDE.leaf1, 13);
    blob(ctx, 300, 390, 24, SIDE.leaf0, 14);
  } else if (area.kind === "inside" || area.kind === "room" || area.kind === "garage") {
    const wall = area.kind === "garage" ? SIDE.sideWall : SIDE.wallIn;
    const wall2 = area.kind === "garage" ? SIDE.siding2 : SIDE.wallIn2;
    fill(ctx, wall2, 0, 0, area.worldW, 168);
    fill(ctx, wall, 0, 40, area.worldW, 128);
    for (let y = 168; y < VIEW_H; y++) {
      const color = y % 6 === 0 ? SIDE.floorIn2 : SIDE.floorIn;
      hline(ctx, color, 0, y, area.worldW);
    }
    fill(ctx, SIDE.outline, 0, 166, area.worldW, 3);
    if (area.id === "saferoom") {
      const closetX = 360;
      fill(ctx, SIDE.trim, closetX, 92, 54, 74);
      fill(ctx, SIDE.door2, closetX + 3, 96, 22, 66);
      fill(ctx, SIDE.door, closetX + 27, 96, 22, 66);
      px(ctx, SIDE.white, closetX + 20, 128);
      px(ctx, SIDE.white, closetX + 32, 128);
      ctx.font = "bold 10px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4f0e4";
      ctx.fillText("Closet", closetX + 27, 84);
    }
  } else if (area.kind === "yard") {
    fill(ctx, SIDE.sky1, 0, 0, area.worldW, 150);
    paintLawn(ctx, area.worldW, 150, VIEW_H - 150);
    paintSiding(ctx, 250, 78, 180, 90);
    fill(ctx, SIDE.trim, 248, 78, 184, 3);
  } else {
    paintLawn(ctx, area.worldW, 168, VIEW_H - 168);
    fill(ctx, SIDE.sideWall, 168, 70, 144, 144);
    fill(ctx, SIDE.siding2, 168, 70, 144, 4);
    for (let y = 78; y < 210; y += 4) {
      hline(ctx, SIDE.siding, 172, y, 136);
    }
    fill(ctx, SIDE.trim, 166, 68, 4, 146);
    fill(ctx, SIDE.trim, 310, 68, 4, 146);
  }

  if (area.id === "kitchen") {
    ctx.font = "bold 12px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f0e4";
    ctx.fillText("Kitchen", area.worldW / 4, 58);
    ctx.fillText("Dining Room", (area.worldW * 3) / 4, 58);
    fill(ctx, SIDE.wallIn2, area.worldW / 2 - 2, 40, 4, 126);
  }

  if (area.id === "clubhouse") {
    paintClubhouseHatch(ctx, 240, floorY);
  } else if (area.kind !== "tree") {
    const drawn = new Set<string>();
    for (const exit of area.exits) {
      const key = `${exit.x}:${exit.w}:${exit.mark}`;
      if (drawn.has(key)) continue;
      drawn.add(key);
      paintExit(ctx, exit, floorY);
    }
    if (area.id === "inside") {
      ctx.font = "bold 10px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4f0e4";
      ctx.fillText("Front Porch", 75, floorY - 114);
    }
  } else {
    ctx.font = "bold 10px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f0e4";
    ctx.fillText("Back Yard", 240, worldH - 78);
  }

  fill(ctx, SIDE.outline, 0, 0, 8, worldH);
  fill(ctx, SIDE.outline, area.worldW - 8, 0, 8, worldH);
  return canvas;
}

function emptyLayer(worldW: number): HTMLCanvasElement {
  return makeCanvas(worldW, VIEW_H);
}

function drawPorchDoor(ctx: CanvasRenderingContext2D, x: number, y: number, h: number): void {
  fill(ctx, SIDE.trim, x, y, 40, h);
  fill(ctx, SIDE.door2, x + 3, y + 3, 34, h - 3);
  fill(ctx, SIDE.door, x + 5, y + 5, 30, h - 5);
  fill(ctx, SIDE.trim2, x + 10, y + 10, 20, 16);
  fill(ctx, SIDE.window2, x + 12, y + 12, 16, 12);
  fill(ctx, SIDE.glassHi, x + 13, y + 13, 6, 3);
  px(ctx, SIDE.white, x + 30, y + 32);
}

function drawPorchWindow(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, SIDE.trim, x, y, 52, 40);
  fill(ctx, SIDE.window2, x + 3, y + 3, 46, 34);
  fill(ctx, SIDE.window, x + 5, y + 5, 42, 30);
  fill(ctx, SIDE.glassHi, x + 8, y + 8, 14, 3);
  vline(ctx, SIDE.trim, x + 26, y + 3, 34);
  hline(ctx, SIDE.trim, x + 3, y + 20, 46);
}

function buildPorch(area: AreaDef): HTMLCanvasElement {
  const canvas = makeCanvas(area.worldW, VIEW_H);
  const ctx = ctx2d(canvas);
  const floorY = PORCH_FLOOR_Y;
  const doorH = 56;
  const doorX = 108;
  const doorY = floorY - doorH;

  fill(ctx, SIDE.porchShade, 0, 0, area.worldW, 48);
  fillTriangle(ctx, SIDE.porchRoof2, 240, 6, 8, 44, 240, 44);
  fillTriangle(ctx, SIDE.roof2, 240, 6, 240, 44, 472, 44);
  line(ctx, SIDE.trim, 240, 4, 6, 44);
  line(ctx, SIDE.trim, 240, 4, 474, 44);
  fill(ctx, SIDE.trim, 4, 44, 472, 6);
  fill(ctx, SIDE.outline, 4, 50, 472, 2);

  paintSiding(ctx, 16, 52, area.worldW - 32, floorY - 52);
  fill(ctx, SIDE.sidingDark, 16, 52, area.worldW - 32, 4);
  fill(ctx, SIDE.trim, 12, 52, 4, floorY - 52);
  fill(ctx, SIDE.trim, area.worldW - 16, 52, 4, floorY - 52);

  const posts = [28, 292, 424];
  for (const px0 of posts) {
    fill(ctx, SIDE.post2, px0, 52, 10, floorY - 52);
    fill(ctx, SIDE.post, px0 + 2, 52, 5, floorY - 52);
    fill(ctx, SIDE.post3, px0 + 2, 52, 2, floorY - 52);
  }

  drawPorchDoor(ctx, doorX, doorY, doorH);
  drawPorchWindow(ctx, 318, 128);

  for (const item of PORCH_ITEMS) {
    if (item.kind === "mailbox") drawWallMailbox(ctx, item.x, item.y);
  }

  for (let y = floorY; y < VIEW_H; y++) {
    const color = y % 5 === 0 ? SIDE.siding2 : SIDE.siding;
    hline(ctx, color, 0, y, area.worldW);
  }
  fill(ctx, SIDE.outline, 0, floorY, area.worldW, 2);
  fill(ctx, SIDE.outline, 0, 0, 8, VIEW_H);
  fill(ctx, SIDE.outline, area.worldW - 8, 0, 8, VIEW_H);
  return canvas;
}

function buildPorchForeground(area: AreaDef): HTMLCanvasElement {
  const canvas = makeCanvas(area.worldW, VIEW_H);
  const ctx = ctx2d(canvas);
  const railTop = PORCH_FLOOR_Y + 10;
  const gapL = 86;
  const gapR = 168;

  fill(ctx, SIDE.post, 16, railTop, gapL - 16, 4);
  fill(ctx, SIDE.post, gapR, railTop, area.worldW - 16 - gapR, 4);
  fill(ctx, SIDE.post3, 16, railTop, gapL - 16, 1);
  fill(ctx, SIDE.post3, gapR, railTop, area.worldW - 16 - gapR, 1);
  for (let x = 20; x < gapL - 4; x += 10) {
    fill(ctx, SIDE.post2, x, railTop + 4, 3, 12);
  }
  for (let x = gapR + 6; x < area.worldW - 20; x += 10) {
    fill(ctx, SIDE.post2, x, railTop + 4, 3, 12);
  }
  fill(ctx, SIDE.post2, 16, railTop + 15, gapL - 16, 3);
  fill(ctx, SIDE.post2, gapR, railTop + 15, area.worldW - 16 - gapR, 3);

  const steps = [
    { x: 92, y: PORCH_FLOOR_Y + 2, w: 70, h: 8 },
    { x: 84, y: PORCH_FLOOR_Y + 10, w: 86, h: 8 },
    { x: 76, y: PORCH_FLOOR_Y + 18, w: 102, h: 8 },
    { x: 68, y: PORCH_FLOOR_Y + 26, w: 118, h: 10 },
  ];
  for (const step of steps) {
    fill(ctx, SIDE.step2, step.x, step.y, step.w, step.h);
    fill(ctx, SIDE.step3, step.x, step.y, step.w, 2);
    fill(ctx, SIDE.step, step.x + 2, step.y + 2, step.w - 4, step.h - 3);
  }
  return canvas;
}

export function buildScene(area: AreaDef = AREAS.front): Scene {
  if (area.id === "backyard") {
    return {
      sky: emptyLayer(VIEW_W + 240),
      farTrees: emptyLayer(VIEW_W + 360),
      yard: buildBackYard(),
      sidewalk: emptyLayer(area.worldW),
      foreground: buildBackYardTreeForeground(),
      indoor: false,
    };
  }
  if (area.kind === "front") {
    return {
      sky: emptyLayer(VIEW_W + 240),
      farTrees: emptyLayer(VIEW_W + 360),
      yard: buildFrontYard(),
      sidewalk: emptyLayer(area.worldW),
      foreground: emptyLayer(area.worldW),
      indoor: false,
    };
  }
  if (area.kind === "porch") {
    return {
      sky: emptyLayer(VIEW_W + 240),
      farTrees: emptyLayer(VIEW_W + 360),
      yard: buildPorch(area),
      sidewalk: emptyLayer(area.worldW),
      foreground: buildPorchForeground(area),
      indoor: false,
    };
  }
  if (area.kind === "room3d") {
    return {
      sky: emptyLayer(VIEW_W + 240),
      farTrees: emptyLayer(VIEW_W + 360),
      yard:
        area.id === "saferoom"
          ? buildSafeRoom()
          : area.id === "bedroom1"
            ? buildBedroom1()
            : area.id === "upstairs"
              ? buildHall()
              : buildBedroom2(),
      sidewalk: emptyLayer(area.worldW),
      foreground: emptyLayer(area.worldW),
      indoor: true,
    };
  }
  if (area.kind === "garage") {
    return {
      sky: emptyLayer(VIEW_W + 240),
      farTrees: emptyLayer(VIEW_W + 360),
      yard: buildGarage(),
      sidewalk: emptyLayer(area.worldW),
      foreground: emptyLayer(area.worldW),
      indoor: true,
    };
  }
  const worldH = area.worldH ?? VIEW_H;
  return {
    sky: emptyLayer(VIEW_W + 240),
    farTrees: emptyLayer(VIEW_W + 360),
    yard: buildPlaceholderYard(area),
    sidewalk: emptyLayer(area.worldW),
    foreground: emptyLayer(area.worldW + 80),
    indoor: area.kind === "inside" || area.kind === "room" || worldH > VIEW_H,
  };
}

export function drawStickDaniel(
  ctx: CanvasRenderingContext2D,
  x: number,
  feetY: number,
  facing: 1 | -1,
  moving: boolean,
  anim: number,
  scale = 1,
): void {
  const ox = Math.round(x);
  const oy = Math.round(feetY);
  const swing = moving ? Math.sin(anim * Math.PI * 2) : 0;
  const bob = moving ? Math.round(Math.abs(Math.sin(anim * Math.PI * 2)) * scale) : 0;
  const headY = oy - Math.round(36 * scale) + bob;
  const hipY = oy - Math.round(14 * scale) + bob;
  const neckY = oy - Math.round(28 * scale) + bob;
  const head = Math.max(8, Math.round(8 * scale));

  ctx.fillStyle = "rgba(20,36,16,0.35)";
  ctx.fillRect(ox - Math.round(7 * scale), oy - 1, Math.round(14 * scale), 2);

  fill(ctx, SIDE.stick, ox - Math.round(head / 2), headY, head, head);
  fill(ctx, SIDE.white, ox - Math.round(head / 2) + 1, headY + 1, head - 2, head - 2);
  px(ctx, SIDE.stick, ox + (facing > 0 ? 1 : -2), headY + Math.round(head / 2));

  vline(ctx, SIDE.stick, ox, neckY, hipY - neckY + 1);
  vline(ctx, SIDE.stick, ox + 1, neckY, hipY - neckY + 1);

  const arm = Math.round(swing * 5 * scale) * facing;
  line(ctx, SIDE.stick, ox, neckY + Math.round(3 * scale), ox - Math.round(7 * scale), neckY + Math.round(12 * scale) + arm);
  line(ctx, SIDE.stick, ox + 1, neckY + Math.round(3 * scale), ox + Math.round(8 * scale), neckY + Math.round(12 * scale) - arm);

  const leg = Math.round(swing * 6 * scale);
  line(ctx, SIDE.stick, ox, hipY, ox - Math.round(5 * scale) + leg, oy);
  line(ctx, SIDE.stick, ox + 1, hipY, ox + Math.round(5 * scale) - leg, oy);
  hline(ctx, SIDE.stick, ox - Math.round(7 * scale) + leg, oy, Math.round(4 * scale));
  hline(ctx, SIDE.stick, ox + Math.round(3 * scale) - leg, oy, Math.round(4 * scale));
}
