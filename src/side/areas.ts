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
  | "safecloset";

export type ExitDir = "up" | "down";
export type ExitMark = "door" | "stairs" | "ladder" | "path" | "tree" | "mat";

export interface ExitZone {
  id: string;
  x: number;
  w: number;
  dest: AreaId;
  destX?: number;
  destY?: number;
  dir: ExitDir;
  mark: ExitMark;
  label: string;
  useY?: number;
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
    minX: 16,
    maxX: 704,
    minY: 218,
    maxY: 250,
    spawnX: HOUSE.x + 118,
    spawnY: 230,
    exits: [
      { id: "left", x: 86, w: 76, dest: "backyard", destX: 80, destY: 230, dir: "up", mark: "path", label: "Back Yard", useY: 226 },
      { id: "door", x: 234, w: 56, dest: "porch", destX: 128, destY: 202, dir: "up", mark: "door", label: "Porch", useY: 226 },
      { id: "right", x: 468, w: 148, dest: "backyard", destX: 640, destY: 230, dir: "up", mark: "path", label: "Back Yard", useY: 226 },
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
      { id: "steps", x: 86, w: 82, dest: "front", destX: 318, destY: 230, dir: "down", mark: "stairs", label: "Front Yard", useY: 210 },
    ],
  },
  backyard: {
    id: "backyard",
    label: "Back Yard",
    kind: "yard",
    worldW: 720,
    minX: 28,
    maxX: 692,
    minY: 176,
    maxY: 256,
    spawnX: 80,
    spawnY: 230,
    exits: [
      { id: "left", x: 40, w: 70, dest: "front", destX: 124, destY: 230, dir: "down", mark: "path", label: "Front Yard", useY: 220 },
      { id: "porch", x: 190, w: 64, dest: "backporch", destX: 120, destY: 230, dir: "up", mark: "door", label: "Back Porch", useY: 220 },
      { id: "tree", x: 340, w: 70, dest: "tree", destX: 240, dir: "up", mark: "tree", label: "Tree", useY: 220 },
      { id: "garage", x: 500, w: 70, dest: "garage", destX: 90, destY: 230, dir: "up", mark: "door", label: "Garage", useY: 220 },
      { id: "right", x: 610, w: 70, dest: "front", destX: 542, destY: 230, dir: "down", mark: "path", label: "Front Yard", useY: 220 },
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
      { id: "yard", x: 56, w: 64, dest: "backyard", destX: 222, destY: 230, dir: "down", mark: "path", label: "Back Yard" },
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
      { id: "upstairs", x: 40, w: 70, dest: "upstairs", destX: 120, destY: 230, dir: "up", mark: "stairs", label: "Upstairs", useY: 190 },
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
    label: "Upstairs",
    kind: "room",
    worldW: 840,
    minX: 36,
    maxX: 804,
    ...INDOOR_FLOOR,
    spawnX: 120,
    exits: [
      { id: "stairs", x: 88, w: 64, dest: "inside", destX: 72, destY: 230, dir: "down", mark: "stairs", label: "Living Room" },
      { id: "bedroom", x: 250, w: 64, dest: "bedroom", destX: 120, destY: 230, dir: "down", mark: "mat", label: "Bedroom 2" },
      { id: "saferoom", x: 460, w: 56, dest: "saferoom", destX: 232, destY: 230, dir: "up", mark: "door", label: "Bedroom 1" },
      { id: "bathroom", x: 680, w: 56, dest: "bathroom", destX: 120, destY: 230, dir: "up", mark: "door", label: "Bathroom" },
    ],
  },
  bedroom: {
    id: "bedroom",
    label: "Bedroom 2",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    ...INDOOR_FLOOR,
    spawnX: 120,
    exits: [{ id: "hall", x: 88, w: 64, dest: "upstairs", destX: 282, destY: 230, dir: "up", mark: "mat", label: "Upstairs" }],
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
    exits: [{ id: "hall", x: 88, w: 64, dest: "upstairs", destX: 708, destY: 230, dir: "down", mark: "door", label: "Upstairs" }],
  },
  saferoom: {
    id: "saferoom",
    label: "Bedroom 1",
    kind: "room",
    worldW: 840,
    minX: 36,
    maxX: 804,
    ...INDOOR_FLOOR,
    spawnX: 232,
    exits: [
      { id: "small", x: 72, w: 56, dest: "safecloset", destX: 360, destY: 248, dir: "up", mark: "door", label: "Study Room" },
      { id: "hall", x: 200, w: 64, dest: "upstairs", destX: 488, destY: 230, dir: "down", mark: "door", label: "Upstairs" },
    ],
  },
  safecloset: {
    id: "safecloset",
    label: "Study Room",
    kind: "room3d",
    worldW: 480,
    minX: 36,
    maxX: 404,
    minY: 188,
    maxY: 258,
    spawnX: 392,
    spawnY: 248,
    feetY: 248,
    exits: [
      {
        id: "large",
        x: 368,
        w: 40,
        dest: "saferoom",
        destX: 100,
        destY: 230,
        dir: "down",
        mark: "door",
        label: "Bedroom 1",
        useY: 248,
      },
    ],
  },
  garage: {
    id: "garage",
    label: "Garage",
    kind: "garage",
    worldW: 480,
    minX: 36,
    maxX: 444,
    ...INDOOR_FLOOR,
    spawnX: 90,
    exits: [
      { id: "yard", x: 56, w: 64, dest: "backyard", destX: 535, destY: 230, dir: "down", mark: "door", label: "Back Yard" },
      { id: "ladder", x: 280, w: 56, dest: "clubhouse", destX: 240, destY: 230, dir: "up", mark: "ladder", label: "Clubhouse" },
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
    exits: [{ id: "yard", x: 200, w: 80, dest: "backyard", destX: 375, destY: 230, dir: "down", mark: "tree", label: "Back Yard" }],
  },
};

export function areaById(id: AreaId): AreaDef {
  return AREAS[id];
}

export function exitUsePoint(exit: ExitZone, area: AreaDef): { x: number; y: number } {
  return { x: exit.x + exit.w / 2, y: exit.useY ?? area.spawnY };
}

export function canStand(area: AreaDef, x: number, y: number): boolean {
  return x >= area.minX && x <= area.maxX && y >= area.minY && y <= area.maxY;
}

export function nearestUse(area: AreaDef, x: number, y: number): UseTarget | null {
  let best: UseTarget | null = null;
  let bestDist = USE_RANGE;
  for (const exit of area.exits) {
    const point = exitUsePoint(exit, area);
    const dist = Math.hypot(x - point.x, y - point.y);
    if (dist <= bestDist) {
      bestDist = dist;
      best = { id: exit.id, label: exit.label, x: point.x, y: point.y, exit };
    }
  }
  return best;
}

export function roomLabel(area: AreaDef, x: number): string {
  if (area.id === "kitchen" && x >= area.worldW / 2) return "Dining Room";
  return area.label;
}
