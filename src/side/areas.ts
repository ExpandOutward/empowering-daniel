import { LETTER_TEXT, hasObject } from "./inventory";

export type AreaId =
  | "front"
  | "porch"
  | "inside"
  | "kitchen"
  | "mudroom"
  | "backyard"
  | "backporch"
  | "garage"
  | "clubhouse"
  | "tree"
  | "basement"
  | "upstairs"
  | "bedroom"
  | "bathroom"
  | "saferoom"
  | "bedroom1";

export type ExitDir = "up" | "down";
export type ExitMark = "door" | "stairs" | "ladder" | "path" | "tree" | "mat";

export interface ExitZone {
  id: string;
  x: number;
  w: number;
  dest?: AreaId;
  destX?: number;
  destY?: number;
  destFacing?: "left" | "right" | "up" | "down";
  dir: ExitDir;
  mark: ExitMark;
  label: string;
  useY?: number;
  useRange?: number;
  message?: string;
  page?: boolean;
  facing?: "left" | "right" | "up" | "down";
  nearRightOf?: readonly { x: number; y: number }[];
  nearRect?: { x: number; y: number; w: number; h: number };
}

export interface PorchItem {
  id: string;
  kind: "mailbox";
  x: number;
  y: number;
}

export interface AreaDef {
  id: AreaId;
  label: string;
  kind: "front" | "porch" | "inside" | "yard" | "garage" | "tree" | "room" | "room3d";
  worldW: number;
  worldH?: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  spawnX: number;
  spawnY: number;
  feetY?: number;
  walkable?: readonly { x: number; y: number }[];
  obstacles?: readonly (readonly { x: number; y: number }[])[];
  lighting?: {
    brightness: number;
    tint?: readonly [number, number, number];
    tintAmount?: number;
  };
  exits: readonly ExitZone[];
}

export interface UseTarget {
  id: string;
  label: string;
  x: number;
  y: number;
  exit: ExitZone;
}

export const HOUSE = {
  x: 200,
  y: 46,
  w: 248,
  h: 168,
} as const;

export const PORCH_DOOR_X = 128;
export const PORCH_FLOOR_Y = 196;
export const USE_RANGE = 42;

export const PORCH_ITEMS: readonly PorchItem[] = [
  { id: "door-mailbox", kind: "mailbox", x: 158, y: 156 },
];

const INDOOR_FLOOR = { minY: 178, maxY: 258, spawnY: 230 } as const;

export const AREAS: Record<AreaId, AreaDef> = {
  front: {
    id: "front",
    label: "Matt's House",
    kind: "front",
    worldW: 720,
    minX: 28,
    maxX: 628,
    minY: 212,
    maxY: 266,
    spawnX: HOUSE.x + 118,
    spawnY: 260,
    lighting: { brightness: 0.78, tint: [64, 86, 118], tintAmount: 0.18 },
    // Feet polygon measured from public/level-1-matt/front-yard.png.
    // Front lawn to y=266, step bottom y=256, porch skirt y=239,
    // left tree line, right bush line, and both house walls.
    walkable: [
      { x: 28, y: 266 },
      { x: 52, y: 260 },
      { x: 78, y: 252 },
      { x: 104, y: 242 },
      { x: 128, y: 232 },
      { x: 150, y: 222 },
      { x: 168, y: 214 },
      { x: 180, y: 212 },
      { x: 198, y: 212 },
      { x: 198, y: 256 },
      { x: 292, y: 256 },
      { x: 292, y: 239 },
      { x: 462, y: 239 },
      { x: 470, y: 239 },
      { x: 470, y: 232 },
      { x: 542, y: 232 },
      { x: 556, y: 238 },
      { x: 574, y: 246 },
      { x: 594, y: 254 },
      { x: 614, y: 262 },
      { x: 628, y: 266 },
    ],
    exits: [
      { id: "left", x: 160, w: 28, dest: "backyard", destX: 54, destY: 262, dir: "up", mark: "path", label: "Back Yard", useY: 223, useRange: 22 },
      { id: "door", x: 234, w: 56, dest: "porch", destX: 128, destY: 202, dir: "up", mark: "door", label: "Porch", useY: 256 },
      { id: "right", x: 506, w: 28, dest: "backyard", destX: 640, destY: 242, dir: "up", mark: "path", label: "Back Yard", useY: 232, useRange: 10 },
    ],
  },
  porch: {
    id: "porch",
    label: "Porch",
    kind: "porch",
    worldW: 480,
    minX: 28,
    maxX: 452,
    minY: 196,
    maxY: 214,
    spawnX: 128,
    spawnY: 202,
    feetY: PORCH_FLOOR_Y,
    exits: [
      { id: "door", x: 108, w: 44, dest: "inside", destX: 72, destY: 230, dir: "up", mark: "door", label: "Front Door", useY: 200 },
      { id: "steps", x: 86, w: 82, dest: "front", destX: 318, destY: 260, dir: "down", mark: "stairs", label: "Front Yard", useY: 210 },
    ],
  },
  backyard: {
    id: "backyard",
    label: "Back Yard",
    kind: "yard",
    worldW: 720,
    minX: 18,
    maxX: 704,
    minY: 140,
    maxY: 266,
    spawnX: 280,
    spawnY: 230,
    lighting: { brightness: 0.64, tint: [48, 66, 78], tintAmount: 0.22 },
    // Measured from public/level-1-matt/back-yard.png: grass, gravel, concrete,
    // flat garage wall at y=156, left pines, and right evergreens.
    walkable: [
      { x: 18, y: 266 },
      { x: 22, y: 220 },
      { x: 30, y: 180 },
      { x: 48, y: 158 },
      { x: 90, y: 150 },
      { x: 180, y: 146 },
      { x: 230, y: 142 },
      { x: 270, y: 140 },
      { x: 300, y: 146 },
      { x: 300, y: 156 },
      { x: 495, y: 156 },
      { x: 522, y: 158 },
      { x: 570, y: 164 },
      { x: 630, y: 174 },
      { x: 676, y: 190 },
      { x: 700, y: 220 },
      { x: 708, y: 266 },
    ],
    obstacles: [
      // Trunk base and root flare from public/level-1-matt/back-yard-tree-fg.png.
      // y=258..266 stays walkable so Daniel can pass in front of the tree.
      [
        { x: 104, y: 200 },
        { x: 222, y: 200 },
        { x: 238, y: 210 },
        { x: 250, y: 220 },
        { x: 252, y: 234 },
        { x: 226, y: 246 },
        { x: 226, y: 254 },
        { x: 84, y: 254 },
        { x: 84, y: 226 },
        { x: 92, y: 214 },
        { x: 98, y: 206 },
      ],
    ],
    exits: [
      { id: "left", x: 28, w: 56, dest: "front", destX: 167, destY: 228, dir: "down", mark: "path", label: "Front Yard", useY: 258, useRange: 16 },
      { id: "porch", x: 330, w: 56, dest: "backporch", destX: 120, destY: 230, dir: "down", mark: "path", label: "Back Porch", useY: 258, useRange: 16 },
      { id: "tree", x: 120, w: 72, dest: "tree", destX: 240, dir: "up", mark: "tree", label: "Climb Tree", useY: 260, useRange: 18 },
      { id: "garage", x: 432, w: 40, dest: "garage", destX: 420, destY: 256, dir: "up", mark: "door", label: "Garage", useY: 158, useRange: 14 },
      { id: "explore", x: 240, w: 55, dir: "up", mark: "path", label: "Explore Path", useY: 146, useRange: 18 },
      { id: "right", x: 640, w: 56, dest: "front", destX: 520, destY: 240, dir: "down", mark: "path", label: "Front Yard", useY: 258, useRange: 16 },
    ],
  },
  backporch: {
    id: "backporch",
    label: "Back Porch",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    minY: 178,
    maxY: 258,
    spawnX: 120,
    spawnY: 230,
    exits: [
      { id: "yard", x: 56, w: 64, dest: "backyard", destX: 358, destY: 238, dir: "down", mark: "path", label: "Back Yard" },
      { id: "door", x: 280, w: 56, dest: "mudroom", destX: 330, destY: 230, dir: "up", mark: "door", label: "Back Door" },
    ],
  },
  inside: {
    id: "inside",
    label: "Living Room",
    kind: "inside",
    worldW: 720,
    minX: 36,
    maxX: 684,
    ...INDOOR_FLOOR,
    spawnX: 72,
    exits: [
      { id: "upstairs", x: 40, w: 70, dest: "upstairs", destX: 70, destY: 240, destFacing: "right", dir: "up", mark: "stairs", label: "Upstairs", useY: 190 },
      { id: "porch", x: 40, w: 70, dest: "porch", destX: 128, destY: 202, dir: "down", mark: "stairs", label: "Front Porch", useY: 250 },
      { id: "kitchen", x: 210, w: 64, dest: "kitchen", destX: 200, destY: 230, dir: "up", mark: "door", label: "Kitchen" },
      { id: "dining", x: 560, w: 64, dest: "kitchen", destX: 710, destY: 230, dir: "up", mark: "door", label: "Dining Room" },
    ],
  },
  kitchen: {
    id: "kitchen",
    label: "Kitchen",
    kind: "inside",
    worldW: 960,
    minX: 36,
    maxX: 924,
    ...INDOOR_FLOOR,
    spawnX: 200,
    exits: [
      { id: "basement", x: 36, w: 56, dest: "basement", destX: 120, destY: 230, dir: "up", mark: "door", label: "Basement" },
      { id: "living", x: 168, w: 64, dest: "inside", destX: 242, destY: 230, dir: "down", mark: "path", label: "Living Room" },
      { id: "mudroom", x: 360, w: 56, dest: "mudroom", destX: 90, destY: 230, dir: "up", mark: "door", label: "Mudroom" },
      { id: "dining", x: 680, w: 64, dest: "inside", destX: 592, destY: 230, dir: "down", mark: "path", label: "Living Room" },
    ],
  },
  mudroom: {
    id: "mudroom",
    label: "Mudroom",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    ...INDOOR_FLOOR,
    spawnX: 90,
    exits: [
      { id: "kitchen", x: 56, w: 64, dest: "kitchen", destX: 388, destY: 230, dir: "down", mark: "door", label: "Kitchen" },
      { id: "porch", x: 300, w: 56, dest: "backporch", destX: 308, destY: 230, dir: "down", mark: "door", label: "Back Porch" },
    ],
  },
  basement: {
    id: "basement",
    label: "Basement",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    ...INDOOR_FLOOR,
    spawnX: 120,
    exits: [{ id: "door", x: 88, w: 64, dest: "kitchen", destX: 64, destY: 230, dir: "up", mark: "door", label: "Kitchen" }],
  },
  upstairs: {
    id: "upstairs",
    label: "Hall",
    kind: "room3d",
    worldW: 650,
    minX: 5,
    maxX: 600,
    minY: 227,
    maxY: 264,
    spawnX: 70,
    spawnY: 240,
    lighting: { brightness: 1.0 },
    // Carpet traced from public/level-1-matt/hall.png, inset ~5px from the baseboards and east floor line.
    walkable: [
      { x: 5, y: 227 },
      { x: 522, y: 227 },
      { x: 599, y: 264 },
      { x: 5, y: 264 },
    ],
    exits: [
      {
        id: "stairs",
        x: 0,
        w: 50,
        dest: "inside",
        destX: 72,
        destY: 230,
        dir: "down",
        mark: "stairs",
        label: "Downstairs",
        facing: "left",
        nearRect: { x: 0, y: 227, w: 50, h: 38 },
        useRange: 10,
      },
      {
        id: "bedroom",
        x: 150,
        w: 80,
        dest: "bedroom",
        destX: 152,
        destY: 220,
        destFacing: "down",
        dir: "down",
        mark: "path",
        label: "Bedroom 2",
        useY: 260,
        useRange: 12,
        facing: "down",
      },
      {
        id: "bedroom1",
        x: 285,
        w: 56,
        dest: "bedroom1",
        destX: 325,
        destY: 248,
        destFacing: "up",
        dir: "up",
        mark: "door",
        label: "Bedroom 1",
        useY: 232,
        useRange: 16,
        facing: "up",
      },
      {
        id: "bathroom",
        x: 560,
        w: 42,
        dest: "bathroom",
        destX: 120,
        destY: 230,
        dir: "up",
        mark: "door",
        label: "Bathroom",
        useY: 248,
        useRange: 42,
        facing: "right",
      },
    ],
  },
  bedroom: {
    id: "bedroom",
    label: "Bedroom 2",
    kind: "room3d",
    worldW: 650,
    minX: 8,
    maxX: 642,
    minY: 210,
    maxY: 266,
    spawnX: 152,
    spawnY: 220,
    lighting: { brightness: 1.0 },
    // Carpet traced from public/level-1-matt/bedroom1.png, inset ~5px from the baseboards.
    walkable: [
      { x: 117, y: 210 },
      { x: 547, y: 210 },
      { x: 640, y: 252 },
      { x: 640, y: 266 },
      { x: 8, y: 266 },
      { x: 8, y: 258 },
    ],
    exits: [
      {
        id: "hall",
        x: 124,
        w: 56,
        dest: "upstairs",
        destX: 190,
        destY: 258,
        destFacing: "up",
        dir: "up",
        mark: "door",
        label: "Hall",
        useY: 214,
        useRange: 16,
        facing: "up",
      },
    ],
  },
  bathroom: {
    id: "bathroom",
    label: "Bathroom",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    ...INDOOR_FLOOR,
    spawnX: 120,
    exits: [{ id: "hall", x: 88, w: 64, dest: "upstairs", destX: 530, destY: 248, destFacing: "left", dir: "down", mark: "door", label: "Hall" }],
  },
  saferoom: {
    id: "saferoom",
    label: "Study Room",
    kind: "room3d",
    worldW: 480,
    minX: 16,
    maxX: 464,
    minY: 189,
    maxY: 266,
    spawnX: 240,
    spawnY: 230,
    lighting: { brightness: 1.0 },
    walkable: [
      { x: 107, y: 189 },
      { x: 372, y: 189 },
      { x: 480, y: 243 },
      { x: 480, y: 270 },
      { x: 0, y: 270 },
      { x: 0, y: 239 },
    ],
    obstacles: [
      [
        { x: 0, y: 229 },
        { x: 19, y: 185 },
        { x: 81, y: 170 },
        { x: 118, y: 171 },
        { x: 121, y: 183 },
        { x: 120, y: 213 },
        { x: 84, y: 236 },
        { x: 19, y: 233 },
        { x: 0, y: 233 },
      ],
      [
        { x: 146, y: 184 },
        { x: 202, y: 184 },
        { x: 202, y: 193 },
        { x: 146, y: 193 },
      ],
      [
        { x: 236, y: 176 },
        { x: 302, y: 176 },
        { x: 302, y: 192 },
        { x: 236, y: 192 },
      ],
      [
        { x: 36, y: 254 },
        { x: 63, y: 254 },
        { x: 63, y: 266 },
        { x: 36, y: 266 },
      ],
    ],
    exits: [
      {
        id: "desk",
        x: 121,
        w: 18,
        dir: "up",
        mark: "path",
        label: "Investigate",
        useY: 214,
        useRange: 18,
        facing: "left",
        nearRightOf: [
          { x: 121, y: 183 },
          { x: 120, y: 213 },
          { x: 84, y: 236 },
        ],
        message: "You have no objects to investigate.",
      },
      {
        id: "basket",
        x: 36,
        w: 27,
        dir: "up",
        mark: "path",
        label: "Search",
        useY: 260,
        useRange: 14,
        nearRect: { x: 36, y: 254, w: 27, h: 12 },
        message: "Drafts of a note to Daniel.",
      },
      { id: "bookshelf", x: 146, w: 56, dir: "up", mark: "path", label: "Search", useY: 200, useRange: 12, message: "Books on eastern philosophy and computer programming." },
      { id: "letter", x: 204, w: 32, dir: "up", mark: "path", label: "Read", useY: 197, useRange: 12, message: LETTER_TEXT, page: true },
      { id: "chest", x: 238, w: 64, dir: "up", mark: "path", label: "Search", useY: 198, useRange: 12, message: "There's nothing important here." },
      { id: "small", x: 306, w: 50, dir: "up", mark: "door", label: "Search", useY: 194, useRange: 18, message: "It's locked." },
      { id: "bedroom1", x: 430, w: 40, dest: "bedroom1", destX: 78, destY: 244, destFacing: "right", dir: "down", mark: "door", label: "Bedroom 1", useY: 234, useRange: 18 },
    ],
  },
  bedroom1: {
    id: "bedroom1",
    label: "Bedroom 1",
    kind: "room3d",
    worldW: 650,
    minX: 8,
    maxX: 642,
    minY: 210,
    maxY: 266,
    spawnX: 325,
    spawnY: 248,
    lighting: { brightness: 1.0 },
    // Carpet traced from public/level-1-matt/bedroom1.png, inset ~5px from the baseboards.
    walkable: [
      { x: 117, y: 210 },
      { x: 547, y: 210 },
      { x: 640, y: 252 },
      { x: 640, y: 266 },
      { x: 8, y: 266 },
      { x: 8, y: 258 },
    ],
    exits: [
      {
        id: "saferoom",
        x: 8,
        w: 41,
        dest: "saferoom",
        destX: 440,
        destY: 238,
        destFacing: "left",
        dir: "up",
        mark: "door",
        label: "Study Room",
        useY: 244,
        useRange: 36,
        facing: "left",
      },
      { id: "hall", x: 299, w: 52, dest: "upstairs", destX: 313, destY: 234, destFacing: "down", dir: "down", mark: "path", label: "Hall", useY: 262, useRange: 10 },
    ],
  },
  garage: {
    id: "garage",
    label: "Garage",
    kind: "garage",
    worldW: 480,
    minX: 12,
    maxX: 468,
    minY: 189,
    maxY: 266,
    spawnX: 420,
    spawnY: 256,
    lighting: { brightness: 1.0 },
    // Concrete floor trapezoid measured from public/level-1-matt/garage.png:
    // overhead door seam y=189, angled brick baseboards, and bottom edge y=266.
    walkable: [
      { x: 12, y: 266 },
      { x: 12, y: 236 },
      { x: 107, y: 189 },
      { x: 374, y: 189 },
      { x: 468, y: 236 },
      { x: 468, y: 266 },
    ],
    exits: [
      { id: "yard", x: 386, w: 72, dest: "backyard", destX: 452, destY: 162, dir: "down", mark: "door", label: "Back Yard", useY: 258, useRange: 16 },
    ],
  },
  clubhouse: {
    id: "clubhouse",
    label: "Clubhouse",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    ...INDOOR_FLOOR,
    spawnX: 240,
    exits: [{ id: "ladder", x: 208, w: 64, dest: "garage", destX: 308, destY: 230, dir: "down", mark: "ladder", label: "Garage" }],
  },
  tree: {
    id: "tree",
    label: "Tree Climb",
    kind: "tree",
    worldW: 480,
    worldH: 540,
    minX: 200,
    maxX: 280,
    minY: 78,
    maxY: 498,
    spawnX: 240,
    spawnY: 498,
    exits: [{ id: "yard", x: 200, w: 80, dest: "backyard", destX: 156, destY: 262, dir: "down", mark: "tree", label: "Back Yard" }],
  },
};

export function areaById(id: AreaId): AreaDef {
  return AREAS[id];
}

export function exitUsePoint(exit: ExitZone, area: AreaDef): { x: number; y: number } {
  return { x: exit.x + exit.w / 2, y: exit.useY ?? area.spawnY };
}

export function canStand(area: AreaDef, x: number, y: number, footHalfSpan = 0): boolean {
  if (area.walkable && area.walkable.length >= 3) {
    // Center and both foot edges must be clear, then the rest of the span.
    if (!canStandPoint(area, x, y)) return false;
    if (footHalfSpan <= 0) return true;
    const left = x - footHalfSpan;
    const right = x + footHalfSpan;
    if (!canStandPoint(area, left, y) || !canStandPoint(area, right, y)) return false;
    for (let sample = left; sample < right; sample += 1) {
      if (!canStandPoint(area, sample, y)) return false;
    }
    return true;
  }
  if (footHalfSpan > 0) {
    return (
      x - footHalfSpan >= area.minX &&
      x + footHalfSpan <= area.maxX &&
      y >= area.minY &&
      y <= area.maxY
    );
  }
  return x >= area.minX && x <= area.maxX && y >= area.minY && y <= area.maxY;
}

function canStandPoint(area: AreaDef, x: number, y: number): boolean {
  if (!area.walkable || !pointInWalkable(area.walkable, x, y)) return false;
  if (!area.obstacles) return true;
  return !area.obstacles.some((obstacle) => pointInWalkable(obstacle, x, y));
}

function pointInWalkable(poly: readonly { x: number; y: number }[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (onSegment(a, b, x, y)) return true;
    const crosses = a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

function onSegment(
  a: { x: number; y: number },
  b: { x: number; y: number },
  x: number,
  y: number,
): boolean {
  const cross = (x - a.x) * (b.y - a.y) - (y - a.y) * (b.x - a.x);
  if (Math.abs(cross) > 0.01) return false;
  const dot = (x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y);
  if (dot < 0) return false;
  const len = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  return dot <= len;
}

function distToSegment(
  x: number,
  y: number,
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len));
  return Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t));
}

function polylineXAtY(line: readonly { x: number; y: number }[], y: number): number | null {
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i];
    const b = line[i + 1];
    const minY = Math.min(a.y, b.y);
    const maxY = Math.max(a.y, b.y);
    if (y < minY || y > maxY) continue;
    if (a.y === b.y) return Math.max(a.x, b.x);
    return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  }
  return null;
}

/** Distance from the horizontal foot segment [x-hs, x+hs] at y to an axis-aligned rect. */
function distSegmentToRect(
  x: number,
  y: number,
  hs: number,
  rect: { x: number; y: number; w: number; h: number },
): number {
  const left = x - hs;
  const right = x + hs;
  const rectRight = rect.x + rect.w;
  const rectBottom = rect.y + rect.h;
  let dx = 0;
  if (right < rect.x) dx = rect.x - right;
  else if (left > rectRight) dx = left - rectRight;
  let dy = 0;
  if (y < rect.y) dy = rect.y - y;
  else if (y > rectBottom) dy = y - rectBottom;
  return Math.hypot(dx, dy);
}

function exitDistance(exit: ExitZone, area: AreaDef, x: number, y: number, footHalfSpan: number): number | null {
  const range = exit.useRange ?? USE_RANGE;
  if (exit.nearRightOf && exit.nearRightOf.length >= 2) {
    if (y < 190 || y > 238) return null;
    const edgeX = polylineXAtY(exit.nearRightOf, y);
    if (edgeX === null || x < edgeX) return null;
    let dist = Infinity;
    for (let i = 0; i < exit.nearRightOf.length - 1; i++) {
      dist = Math.min(dist, distToSegment(x, y, exit.nearRightOf[i], exit.nearRightOf[i + 1]));
    }
    return dist <= range ? dist : null;
  }
  if (exit.nearRect) {
    if (area.walkable && !canStandPoint(area, x, y)) return null;
    const dist = distSegmentToRect(x, y, footHalfSpan, exit.nearRect);
    return dist <= range ? dist : null;
  }
  const point = exitUsePoint(exit, area);
  const dist = Math.hypot(x - point.x, y - point.y);
  return dist <= range ? dist : null;
}

export function nearestUse(
  area: AreaDef,
  x: number,
  y: number,
  facing?: "left" | "right" | "up" | "down",
  footHalfSpan = 0,
): UseTarget | null {
  let best: UseTarget | null = null;
  let bestDist = Infinity;
  for (const exit of area.exits) {
    if (exit.facing && facing !== exit.facing) continue;
    if (exit.id === "letter" && hasObject("letter")) continue;
    const dist = exitDistance(exit, area, x, y, footHalfSpan);
    if (dist === null || dist > bestDist) continue;
    const point = exitUsePoint(exit, area);
    bestDist = dist;
    best = { id: exit.id, label: exit.label, x: point.x, y: point.y, exit };
  }
  return best;
}

export function roomLabel(area: AreaDef, x: number): string {
  if (area.id === "kitchen" && x >= area.worldW / 2) return "Dining Room";
  return area.label;
}
