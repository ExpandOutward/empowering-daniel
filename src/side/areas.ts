export type AreaId = "front" | "porch" | "inside" | "left" | "right";

export interface ExitZone {
  id: string;
  x: number;
  w: number;
  dest: AreaId;
  destX?: number;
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
  kind: "front" | "porch" | "inside" | "side";
  worldW: number;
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
      { id: "left", x: 86, w: 76, dest: "left" },
      { id: "door", x: 234, w: 56, dest: "porch", destX: 128 },
      { id: "right", x: 468, w: 148, dest: "right" },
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
    exits: [{ id: "door", x: 108, w: 44, dest: "inside", destX: 240 }],
    canReturn: true,
  },
  inside: {
    id: "inside",
    label: "Inside the House",
    kind: "inside",
    worldW: 480,
    minX: 40,
    maxX: 440,
    spawnX: 240,
    exits: [],
    canReturn: true,
  },
  left: {
    id: "left",
    label: "Left Side of House",
    kind: "side",
    worldW: 480,
    minX: 40,
    maxX: 440,
    spawnX: 240,
    exits: [],
    canReturn: true,
  },
  right: {
    id: "right",
    label: "Right Side of House",
    kind: "side",
    worldW: 480,
    minX: 40,
    maxX: 440,
    spawnX: 240,
    exits: [],
    canReturn: true,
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
