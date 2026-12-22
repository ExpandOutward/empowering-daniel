export type AreaId = "front" | "inside" | "left" | "right";

export interface ExitZone {
  id: string;
  x: number;
  w: number;
  dest: AreaId;
}

export interface AreaDef {
  id: AreaId;
  label: string;
  kind: "front" | "inside" | "side";
  worldW: number;
  minX: number;
  maxX: number;
  spawnX: number;
  exits: readonly ExitZone[];
  canReturn: boolean;
}

export const HOUSE = {
  x: 200,
  y: 46,
  w: 248,
  h: 168,
} as const;

export const AREAS: Record<AreaId, AreaDef> = {
  front: {
    id: "front",
    label: "Matt's House",
    kind: "front",
    worldW: 720,
    minX: 86,
    maxX: 628,
    spawnX: HOUSE.x + 118,
    exits: [
      { id: "left", x: 86, w: 76, dest: "left" },
      { id: "door", x: 234, w: 56, dest: "inside" },
      { id: "right", x: 468, w: 148, dest: "right" },
    ],
    canReturn: false,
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
