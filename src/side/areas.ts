export type AreaId =
  | "front"
  | "porch"
  | "inside"
  | "left"
  | "right"
  | "backyard"
  | "backporch"
  | "garage"
  | "clubhouse"
  | "tree"
  | "basement"
  | "upstairs";

export type ExitDir = "up" | "down";
export type ExitMark = "door" | "stairs" | "ladder" | "path" | "tree";

export interface ExitZone {
  id: string;
  x: number;
  w: number;
  dest: AreaId;
  destX?: number;
  dir: ExitDir;
  mark: ExitMark;
  label: string;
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
  kind: "front" | "porch" | "inside" | "side" | "yard" | "garage" | "tree" | "room";
  worldW: number;
  worldH?: number;
  minX: number;
  maxX: number;
  spawnX: number;
  feetY?: number;
  exits: readonly ExitZone[];
  canReturn: boolean;
}

export const HOUSE = {
  x: 200,
  y: 46,
  w: 248,
  h: 168,
} as const;

export const PORCH_DOOR_X = 128;
export const PORCH_FLOOR_Y = 196;

export const PORCH_ITEMS: readonly PorchItem[] = [
  { id: "door-mailbox", kind: "mailbox", x: 158, y: 156 },
];

export const AREAS: Record<AreaId, AreaDef> = {
  front: {
    id: "front",
    label: "Matt's House",
    kind: "front",
    worldW: 720,
    minX: 16,
    maxX: 704,
    spawnX: HOUSE.x + 118,
    exits: [
      { id: "left", x: 86, w: 76, dest: "left", destX: 90, dir: "up", mark: "path", label: "Left Side" },
      { id: "door", x: 234, w: 56, dest: "porch", destX: 128, dir: "up", mark: "door", label: "Porch" },
      { id: "right", x: 468, w: 148, dest: "right", destX: 90, dir: "up", mark: "path", label: "Right Side" },
    ],
    canReturn: false,
  },
  porch: {
    id: "porch",
    label: "Porch",
    kind: "porch",
    worldW: 480,
    minX: 28,
    maxX: 452,
    spawnX: 128,
    feetY: PORCH_FLOOR_Y,
    exits: [{ id: "door", x: 108, w: 44, dest: "inside", destX: 80, dir: "up", mark: "door", label: "Front Door" }],
    canReturn: true,
  },
  left: {
    id: "left",
    label: "Left Side of House",
    kind: "side",
    worldW: 480,
    minX: 40,
    maxX: 440,
    spawnX: 90,
    exits: [
      { id: "front", x: 56, w: 70, dest: "front", destX: 124, dir: "down", mark: "path", label: "Front Yard" },
      { id: "back", x: 350, w: 70, dest: "backyard", destX: 80, dir: "up", mark: "path", label: "Back Yard" },
    ],
    canReturn: false,
  },
  right: {
    id: "right",
    label: "Right Side of House",
    kind: "side",
    worldW: 480,
    minX: 40,
    maxX: 440,
    spawnX: 90,
    exits: [
      { id: "front", x: 56, w: 70, dest: "front", destX: 542, dir: "down", mark: "path", label: "Front Yard" },
      { id: "back", x: 350, w: 70, dest: "backyard", destX: 640, dir: "up", mark: "path", label: "Back Yard" },
    ],
    canReturn: false,
  },
  backyard: {
    id: "backyard",
    label: "Back Yard",
    kind: "yard",
    worldW: 720,
    minX: 28,
    maxX: 692,
    spawnX: 80,
    exits: [
      { id: "left", x: 40, w: 70, dest: "left", destX: 385, dir: "down", mark: "path", label: "Left Side" },
      { id: "porch", x: 190, w: 64, dest: "backporch", destX: 120, dir: "up", mark: "door", label: "Back Porch" },
      { id: "tree", x: 340, w: 70, dest: "tree", destX: 240, dir: "up", mark: "tree", label: "Tree" },
      { id: "garage", x: 500, w: 70, dest: "garage", destX: 90, dir: "up", mark: "door", label: "Garage" },
      { id: "right", x: 610, w: 70, dest: "right", destX: 385, dir: "down", mark: "path", label: "Right Side" },
    ],
    canReturn: false,
  },
  backporch: {
    id: "backporch",
    label: "Back Porch",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    spawnX: 120,
    exits: [
      { id: "yard", x: 56, w: 64, dest: "backyard", destX: 222, dir: "down", mark: "path", label: "Back Yard" },
      { id: "door", x: 280, w: 56, dest: "inside", destX: 620, dir: "up", mark: "door", label: "Back Door" },
    ],
    canReturn: false,
  },
  inside: {
    id: "inside",
    label: "Main Floor",
    kind: "inside",
    worldW: 720,
    minX: 36,
    maxX: 684,
    spawnX: 80,
    exits: [
      { id: "front", x: 48, w: 64, dest: "porch", destX: 128, dir: "down", mark: "door", label: "Front Door" },
      { id: "basement", x: 200, w: 64, dest: "basement", destX: 120, dir: "down", mark: "stairs", label: "Basement" },
      { id: "upstairs", x: 400, w: 64, dest: "upstairs", destX: 120, dir: "up", mark: "stairs", label: "Upstairs" },
      { id: "back", x: 590, w: 64, dest: "backporch", destX: 308, dir: "down", mark: "door", label: "Back Door" },
    ],
    canReturn: false,
  },
  basement: {
    id: "basement",
    label: "Basement",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    spawnX: 120,
    exits: [{ id: "stairs", x: 88, w: 64, dest: "inside", destX: 232, dir: "up", mark: "stairs", label: "Main Floor" }],
    canReturn: false,
  },
  upstairs: {
    id: "upstairs",
    label: "Upstairs and Safe Room",
    kind: "room",
    worldW: 560,
    minX: 36,
    maxX: 524,
    spawnX: 120,
    exits: [{ id: "stairs", x: 88, w: 64, dest: "inside", destX: 432, dir: "down", mark: "stairs", label: "Main Floor" }],
    canReturn: false,
  },
  garage: {
    id: "garage",
    label: "Garage",
    kind: "garage",
    worldW: 480,
    minX: 36,
    maxX: 444,
    spawnX: 90,
    exits: [
      { id: "yard", x: 56, w: 64, dest: "backyard", destX: 535, dir: "down", mark: "door", label: "Back Yard" },
      { id: "ladder", x: 280, w: 56, dest: "clubhouse", destX: 240, dir: "up", mark: "ladder", label: "Clubhouse" },
    ],
    canReturn: false,
  },
  clubhouse: {
    id: "clubhouse",
    label: "Clubhouse",
    kind: "room",
    worldW: 480,
    minX: 36,
    maxX: 444,
    spawnX: 240,
    exits: [{ id: "ladder", x: 208, w: 64, dest: "garage", destX: 308, dir: "down", mark: "ladder", label: "Garage" }],
    canReturn: false,
  },
  tree: {
    id: "tree",
    label: "Tree Climb",
    kind: "tree",
    worldW: 480,
    worldH: 540,
    minX: 200,
    maxX: 280,
    spawnX: 240,
    exits: [{ id: "yard", x: 200, w: 80, dest: "backyard", destX: 375, dir: "down", mark: "tree", label: "Back Yard" }],
    canReturn: false,
  },
};

export function areaById(id: AreaId): AreaDef {
  return AREAS[id];
}

export function exitAt(area: AreaDef, x: number): ExitZone | null {
  for (const exit of area.exits) {
    if (x >= exit.x && x <= exit.x + exit.w) return exit;
  }
  return null;
}
