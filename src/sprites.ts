import { PAL } from "./palette";
import {
  ctx2d,
  fill,
  flipX,
  hash2,
  makeCanvas,
  px,
  scaleCanvas,
  spriteFromRows,
  type RGB,
} from "./pixel";

const DANIEL_PAL: Record<string, RGB> = {
  K: PAL.outline,
  H: PAL.hair,
  h: PAL.hair2,
  F: PAL.skin,
  f: PAL.skin2,
  E: PAL.eye,
  W: PAL.white,
  B: PAL.shirt,
  b: PAL.shirt2,
  P: PAL.pants,
  p: PAL.pants2,
  S: PAL.shoe,
};

const DOWN_IDLE = [
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  "....KHFFFFHK....",
  "....KFEFFEFK....",
  "....KFFFFFFK....",
  ".....KFFFFK.....",
  "....KKBBBBKK....",
  "...KFBBBBBBFK...",
  "...KfBBBBBBfK...",
  "....KBBBBBBK....",
  "....KPPPPPPK....",
  "....KPPppPPK....",
  "....KPPKKPPK....",
  "....KPPKKPPK....",
  "....KSSKKSSK....",
  ".....KK..KK.....",
];

const DOWN_WALK_A = [
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  "....KHFFFFHK....",
  "....KFEFFEFK....",
  "....KFFFFFFK....",
  ".....KFFFFK.....",
  "....KKBBBBKK....",
  "...KFBBBBBBFK...",
  "...KfBBBBBBfK...",
  "....KBBBBBBK....",
  "....KPPPPPPK....",
  "....KPPppPPK....",
  "...KPPK.KPPK....",
  "...KPPK.KPPK....",
  "...KSSK.KSSK....",
  "....KK...KK.....",
];

const DOWN_WALK_B = [
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  "....KHFFFFHK....",
  "....KFEFFEFK....",
  "....KFFFFFFK....",
  ".....KFFFFK.....",
  "....KKBBBBKK....",
  "...KFBBBBBBFK...",
  "...KfBBBBBBfK...",
  "....KBBBBBBK....",
  "....KPPPPPPK....",
  "....KPPppPPK....",
  "....KPPK.KPPK...",
  "....KPPK.KPPK...",
  "....KSSK.KSSK...",
  ".....KK...KK....",
];

const UP_IDLE = [
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  ".....KHHHHK.....",
  "....KKBBBBKK....",
  "...KFBBBBBBFK...",
  "...KfBBBBBBfK...",
  "....KBBBBBBK....",
  "....KPPPPPPK....",
  "....KPPppPPK....",
  "....KPPKKPPK....",
  "....KPPKKPPK....",
  "....KSSKKSSK....",
  ".....KK..KK.....",
];

const UP_WALK_A = [
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  ".....KHHHHK.....",
  "....KKBBBBKK....",
  "...KFBBBBBBFK...",
  "...KfBBBBBBfK...",
  "....KBBBBBBK....",
  "....KPPPPPPK....",
  "....KPPppPPK....",
  "...KPPK.KPPK....",
  "...KPPK.KPPK....",
  "...KSSK.KSSK....",
  "....KK...KK.....",
];

const UP_WALK_B = [
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  "....KHHHHHHK....",
  "....KHhHHhHK....",
  ".....KHHHHK.....",
  "....KKBBBBKK....",
  "...KFBBBBBBFK...",
  "...KfBBBBBBfK...",
  "....KBBBBBBK....",
  "....KPPPPPPK....",
  "....KPPppPPK....",
  "....KPPK.KPPK...",
  "....KPPK.KPPK...",
  "....KSSK.KSSK...",
  ".....KK...KK....",
];

const RIGHT_IDLE = [
  "................",
  "......KKKKK.....",
  ".....KHHHHHK....",
  ".....KHhHHHK....",
  ".....KHFFFFK....",
  ".....KFFFEFK....",
  ".....KFFFFFK....",
  "......KFFFK.....",
  ".....KKBBBK.....",
  "....KFBBBBFK....",
  "....KfBBBBfK....",
  ".....KBBBBK.....",
  ".....KPPPPK.....",
  ".....KPPpPK.....",
  ".....KPPKPK.....",
  ".....KPPKPK.....",
  ".....KSSKSK.....",
  "......KK.KK.....",
];

const RIGHT_WALK_A = [
  "................",
  "......KKKKK.....",
  ".....KHHHHHK....",
  ".....KHhHHHK....",
  ".....KHFFFFK....",
  ".....KFFFEFK....",
  ".....KFFFFFK....",
  "......KFFFK.....",
  ".....KKBBBK.....",
  "....KFBBBBFK....",
  "....KfBBBBfK....",
  ".....KBBBBK.....",
  ".....KPPPPK.....",
  ".....KPPpPK.....",
  "....KPPK.KPK....",
  "....KPPK.KPK....",
  "....KSSK.KSK....",
  ".....KK...KK....",
];

const RIGHT_WALK_B = [
  "................",
  "......KKKKK.....",
  ".....KHHHHHK....",
  ".....KHhHHHK....",
  ".....KHFFFFK....",
  ".....KFFFEFK....",
  ".....KFFFFFK....",
  "......KFFFK.....",
  ".....KKBBBK.....",
  "....KFBBBBFK....",
  "....KfBBBBfK....",
  ".....KBBBBK.....",
  ".....KPPPPK.....",
  ".....KPPpPK.....",
  ".....KPK.KPPK...",
  ".....KPK.KPPK...",
  ".....KSK.KSSK...",
  "......KK..KK....",
];

export type Facing = "down" | "up" | "left" | "right";

export interface SpriteBank {
  grass: HTMLCanvasElement;
  hedge: HTMLCanvasElement;
  sidewalk: HTMLCanvasElement;
  driveway: HTMLCanvasElement;
  porch: HTMLCanvasElement;
  steps: HTMLCanvasElement;
  house: HTMLCanvasElement;
  bumpOut: HTMLCanvasElement;
  garage: HTMLCanvasElement;
  bush: HTMLCanvasElement;
  mailbox: HTMLCanvasElement;
  treeTrunk: HTMLCanvasElement;
  treeCanopy: HTMLCanvasElement;
  daniel: Record<Facing, HTMLCanvasElement[]>;
}

function tileGrass(): HTMLCanvasElement {
  const canvas = makeCanvas(16, 16);
  const ctx = ctx2d(canvas);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = hash2(x, y, 3);
      let color: RGB = PAL.grass0;
      if (n > 0.82) color = PAL.grass3;
      else if (n > 0.62) color = PAL.grass1;
      else if (n < 0.12) color = PAL.grass2;
      else if (n < 0.2) color = PAL.grass4;
      px(ctx, color, x, y);
    }
  }
  px(ctx, PAL.grass3, 3, 5);
  px(ctx, PAL.grass4, 11, 12);
  px(ctx, PAL.grass1, 7, 2);
  return canvas;
}

function tileHedge(): HTMLCanvasElement {
  const canvas = makeCanvas(16, 16);
  const ctx = ctx2d(canvas);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = hash2(x, y, 9);
      let color: RGB = PAL.hedge1;
      if (n > 0.78) color = PAL.hedge4;
      else if (n > 0.55) color = PAL.hedge2;
      else if (n < 0.18) color = PAL.hedge0;
      else if (n < 0.28) color = PAL.hedge3;
      px(ctx, color, x, y);
    }
  }
  return canvas;
}

function tileSidewalk(): HTMLCanvasElement {
  const canvas = makeCanvas(16, 16);
  const ctx = ctx2d(canvas);
  fill(ctx, PAL.walk0, 0, 0, 16, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = hash2(x, y, 21);
      if (n > 0.88) px(ctx, PAL.walk2, x, y);
      else if (n < 0.1) px(ctx, PAL.walk1, x, y);
    }
  }
  fill(ctx, PAL.walk3, 0, 0, 16, 1);
  fill(ctx, PAL.walk1, 0, 15, 16, 1);
  px(ctx, PAL.walk3, 4, 7);
  px(ctx, PAL.walk3, 5, 8);
  px(ctx, PAL.walk3, 12, 3);
  return canvas;
}

function tileDriveway(): HTMLCanvasElement {
  const canvas = makeCanvas(16, 16);
  const ctx = ctx2d(canvas);
  fill(ctx, PAL.drive0, 0, 0, 16, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = hash2(x, y, 33);
      if (n > 0.86) px(ctx, PAL.drive2, x, y);
      else if (n < 0.14) px(ctx, PAL.drive1, x, y);
      else if (n < 0.2) px(ctx, PAL.drive3, x, y);
    }
  }
  return canvas;
}

function tilePorch(): HTMLCanvasElement {
  const canvas = makeCanvas(16, 16);
  const ctx = ctx2d(canvas);
  for (let y = 0; y < 16; y++) {
    const plank = y % 4 === 0 ? PAL.porch1 : y % 4 === 1 ? PAL.porch2 : PAL.porch0;
    fill(ctx, plank, 0, y, 16, 1);
  }
  fill(ctx, PAL.trim, 0, 0, 16, 1);
  return canvas;
}

function tileSteps(): HTMLCanvasElement {
  const canvas = makeCanvas(16, 16);
  const ctx = ctx2d(canvas);
  fill(ctx, PAL.step0, 0, 0, 16, 16);
  fill(ctx, PAL.step1, 0, 0, 16, 2);
  fill(ctx, PAL.walk2, 0, 5, 16, 1);
  fill(ctx, PAL.step1, 0, 8, 16, 2);
  fill(ctx, PAL.walk2, 0, 13, 16, 1);
  return canvas;
}

function drawHippedRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: { n: RGB; s: RGB; e: RGB; w: RGB; ridge: RGB; hip: RGB },
): void {
  const cx = x + Math.floor(w / 2);
  const cy = y + Math.floor(h / 2);
  const ridgeHalf = Math.max(4, Math.floor(Math.min(w, h) / 6));

  for (let py = 0; py < h; py++) {
    for (let px_ = 0; px_ < w; px_++) {
      const gx = x + px_;
      const gy = y + py;
      const dx = gx - cx;
      const dy = gy - cy;
      const nx = Math.abs(dx) / (w / 2);
      const ny = Math.abs(dy) / (h / 2);
      let color = colors.n;
      if (ny >= nx) color = dy < 0 ? colors.n : colors.s;
      else color = dx < 0 ? colors.w : colors.e;
      const shade = hash2(gx, gy, 4);
      if (shade > 0.92) color = colors.ridge;
      px(ctx, color, gx, gy);
    }
  }

  // Hip lines from corners toward the ridge, matching the sketch X.
  const ridgeY = cy;
  const leftRidge = cx - ridgeHalf;
  const rightRidge = cx + ridgeHalf;
  line(ctx, colors.hip, x, y, leftRidge, ridgeY);
  line(ctx, colors.hip, x + 1, y, leftRidge, ridgeY + 1);
  line(ctx, colors.hip, x + w - 1, y, rightRidge, ridgeY);
  line(ctx, colors.hip, x + w - 2, y, rightRidge, ridgeY + 1);
  line(ctx, colors.hip, x, y + h - 1, leftRidge, ridgeY);
  line(ctx, colors.hip, x + 1, y + h - 1, leftRidge, ridgeY - 1);
  line(ctx, colors.hip, x + w - 1, y + h - 1, rightRidge, ridgeY);
  line(ctx, colors.hip, x + w - 2, y + h - 1, rightRidge, ridgeY - 1);
  fill(ctx, colors.ridge, leftRidge, ridgeY, rightRidge - leftRidge + 1, 2);

  // Eave outline
  ctx.strokeStyle = `rgb(${PAL.outline[0]},${PAL.outline[1]},${PAL.outline[2]})`;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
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

function drawHouse(): HTMLCanvasElement {
  const w = 294;
  const h = 238;
  const canvas = makeCanvas(w, h);
  const ctx = ctx2d(canvas);

  fill(ctx, PAL.wall1, 0, 0, w, h);
  drawHippedRoof(ctx, 6, 6, w - 12, h - 28, {
    n: PAL.roof2,
    s: PAL.roof1,
    e: PAL.roof0,
    w: PAL.roof3,
    ridge: PAL.roof4,
    hip: PAL.roof3,
  });

  // South wall band
  fill(ctx, PAL.wall0, 3, h - 25, w - 6, 22);
  fill(ctx, PAL.wall1, 3, h - 25, w - 6, 3);
  fill(ctx, PAL.trim, 3, h - 4, w - 6, 3);

  // Windows on south wall
  drawWindow(ctx, 39, h - 21);
  drawWindow(ctx, 134, h - 21);
  drawWindow(ctx, 230, h - 21);

  // West wall sliver + front door under the porch
  fill(ctx, PAL.wall2, 0, 11, 8, h - 22);
  fill(ctx, PAL.door2, 1, 104, 7, 39);
  fill(ctx, PAL.door, 2, 107, 5, 33);
  px(ctx, PAL.roof4, 5, 123);

  // East wall sliver
  fill(ctx, PAL.wall1, w - 8, 11, 8, h - 22);

  return canvas;
}

function drawWindow(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, PAL.trim, x, y, 20, 14);
  fill(ctx, PAL.window2, x + 1, y + 1, 18, 12);
  fill(ctx, PAL.window, x + 3, y + 3, 14, 8);
  fill(ctx, PAL.white, x + 4, y + 4, 4, 3);
}

function drawBumpOut(): HTMLCanvasElement {
  const w = 76;
  const h = 92;
  const canvas = makeCanvas(w, h);
  const ctx = ctx2d(canvas);
  fill(ctx, PAL.wall1, 0, 0, w, h);
  drawHippedRoof(ctx, 3, 3, w - 6, h - 20, {
    n: PAL.roof2,
    s: PAL.roof0,
    e: PAL.roof1,
    w: PAL.roof3,
    ridge: PAL.roof4,
    hip: PAL.roof3,
  });
  fill(ctx, PAL.wall0, 2, h - 17, w - 4, 15);
  fill(ctx, PAL.trim, 2, h - 3, w - 4, 3);
  drawWindow(ctx, 28, h - 16);
  return canvas;
}

function drawGarage(): HTMLCanvasElement {
  const w = 84;
  const h = 92;
  const canvas = makeCanvas(w, h);
  const ctx = ctx2d(canvas);
  fill(ctx, PAL.wall1, 0, 0, w, h);
  drawHippedRoof(ctx, 3, 3, w - 6, h - 18, {
    n: PAL.roof2,
    s: PAL.garage0,
    e: PAL.roof0,
    w: PAL.roof3,
    ridge: PAL.roof4,
    hip: PAL.roof3,
  });
  fill(ctx, PAL.wall0, 2, h - 16, w - 4, 14);
  // Garage door faces left
  fill(ctx, PAL.trim, 0, 28, 8, 48);
  fill(ctx, PAL.garageDoor2, 1, 30, 6, 44);
  fill(ctx, PAL.garageDoor, 2, 32, 4, 40);
  for (let y = 36; y < 70; y += 6) {
    fill(ctx, PAL.garageDoor2, 2, y, 4, 1);
  }
  return canvas;
}

function drawBush(): HTMLCanvasElement {
  const canvas = makeCanvas(28, 24);
  const ctx = ctx2d(canvas);
  const blob = (cx: number, cy: number, r: number, color: RGB) => {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r + 1) px(ctx, color, cx + x, cy + y);
      }
    }
  };
  blob(10, 14, 8, PAL.bush2);
  blob(18, 13, 8, PAL.bush0);
  blob(14, 10, 8, PAL.bush1);
  blob(12, 9, 4, PAL.hedge4);
  blob(18, 11, 3, PAL.hedge2);
  return canvas;
}

function drawMailbox(): HTMLCanvasElement {
  const rows = [
    "................",
    "................",
    "...KKKKKKKKKK...",
    "..KMMMMMMMMMMK..",
    "..KMmmmmmmmmMK..",
    "..KMMMMMMMMMMK..",
    "..KMMMMMMMMMMK..",
    "...KKKKKKKKKK...",
    ".......KK.......",
    ".......KK.......",
    ".......KK.......",
    ".......KK.......",
    ".......KK.......",
    "......KTTK......",
    ".....KTTTTK.....",
    "................",
  ];
  return spriteFromRows(rows, {
    K: PAL.outline,
    M: PAL.mail,
    m: PAL.mail2,
    T: PAL.metal2,
  });
}

function drawTreeTrunk(): HTMLCanvasElement {
  const canvas = makeCanvas(36, 48);
  const ctx = ctx2d(canvas);
  fill(ctx, PAL.shadow, 4, 40, 28, 6);
  fill(ctx, PAL.trunk2, 13, 6, 12, 36);
  fill(ctx, PAL.trunk, 15, 6, 7, 36);
  fill(ctx, PAL.trunk2, 10, 38, 18, 6);
  fill(ctx, PAL.trunk, 8, 40, 6, 4);
  fill(ctx, PAL.trunk, 24, 40, 6, 4);
  px(ctx, PAL.porch1, 18, 16);
  px(ctx, PAL.porch1, 19, 24);
  px(ctx, PAL.trunk2, 17, 30);
  return canvas;
}

function drawTreeCanopy(): HTMLCanvasElement {
  const canvas = makeCanvas(128, 116);
  const ctx = ctx2d(canvas);
  const blob = (cx: number, cy: number, r: number, color: RGB) => {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (d <= r * r) {
          const n = hash2(cx + x, cy + y, 12);
          px(ctx, n > 0.88 ? PAL.leaf3 : n < 0.12 ? PAL.leaf2 : color, cx + x, cy + y);
        }
      }
    }
  };
  blob(64, 68, 36, PAL.leaf2);
  blob(40, 62, 26, PAL.leaf0);
  blob(88, 60, 26, PAL.leaf0);
  blob(64, 42, 28, PAL.leaf1);
  blob(46, 36, 18, PAL.leaf1);
  blob(82, 38, 18, PAL.leaf0);
  blob(64, 26, 16, PAL.leaf3);
  blob(54, 48, 12, PAL.leaf3);
  blob(76, 50, 10, PAL.leaf1);
  px(ctx, PAL.hedge4, 52, 28);
  px(ctx, PAL.hedge4, 70, 32);
  px(ctx, PAL.leaf3, 42, 54);
  px(ctx, PAL.hedge4, 90, 48);
  return canvas;
}

const DANIEL_SPRITE_W = 23;
const DANIEL_SPRITE_H = 26;

function danielFrame(rows: readonly string[]): HTMLCanvasElement {
  return scaleCanvas(spriteFromRows(rows, DANIEL_PAL), DANIEL_SPRITE_W, DANIEL_SPRITE_H);
}

export function buildSprites(): SpriteBank {
  const down = [DOWN_IDLE, DOWN_WALK_A, DOWN_WALK_B].map(danielFrame);
  const up = [UP_IDLE, UP_WALK_A, UP_WALK_B].map(danielFrame);
  const right = [RIGHT_IDLE, RIGHT_WALK_A, RIGHT_WALK_B].map(danielFrame);
  const left = right.map(flipX);

  return {
    grass: tileGrass(),
    hedge: tileHedge(),
    sidewalk: tileSidewalk(),
    driveway: tileDriveway(),
    porch: tilePorch(),
    steps: tileSteps(),
    house: drawHouse(),
    bumpOut: drawBumpOut(),
    garage: drawGarage(),
    bush: drawBush(),
    mailbox: drawMailbox(),
    treeTrunk: drawTreeTrunk(),
    treeCanopy: drawTreeCanopy(),
    daniel: { down, up, left, right },
  };
}

export function drawTiled(
  ctx: CanvasRenderingContext2D,
  tile: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const tw = tile.width;
  const th = tile.height;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.ceil(x + w);
  const y1 = Math.ceil(y + h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();
  for (let ty = y0 - (y0 % th); ty < y1; ty += th) {
    for (let tx = x0 - (x0 % tw); tx < x1; tx += tw) {
      ctx.drawImage(tile, tx, ty);
    }
  }
  ctx.restore();
}

