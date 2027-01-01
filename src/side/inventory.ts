export const OBJECT_SLOT_COUNT = 10;

export const ARMOR_SLOTS = [
  { id: "belt-of-truth", name: "Belt of Truth", description: "???" },
  { id: "breastplate-of-righteousness", name: "Breastplate of Righteousness", description: "???" },
  { id: "shoes-of-the-gospel-of-peace", name: "Shoes of the Gospel of Peace", description: "???" },
  { id: "shield-of-faith", name: "Shield of Faith", description: "???" },
  { id: "helmet-of-salvation", name: "Helmet of Salvation", description: "???" },
  { id: "sword-of-the-spirit", name: "Sword of the Spirit", description: "???" },
] as const;

export const FRUIT_SLOTS = [
  { id: "love", name: "Love", description: "???" },
  { id: "joy", name: "Joy", description: "???" },
  { id: "peace", name: "Peace", description: "???" },
  { id: "longsuffering", name: "Longsuffering", description: "???" },
  { id: "kindness", name: "Kindness", description: "???" },
  { id: "goodness", name: "Goodness", description: "???" },
  { id: "faithfulness", name: "Faithfulness", description: "???" },
  { id: "gentleness", name: "Gentleness", description: "???" },
  { id: "self-control", name: "Self-Control", description: "???" },
] as const;

export type ArmorId = (typeof ARMOR_SLOTS)[number]["id"];
export type FruitId = (typeof FRUIT_SLOTS)[number]["id"];

export interface LevelObject {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export const LETTER_TEXT =
  "Hi Daniel...\n\nThanks for coming. I think I got everything covered. You probably won't find anything but feel free to look around.\n\n\n- Matt";

export const LETTER_OBJECT: LevelObject = {
  id: "letter",
  name: "Letter",
  description: LETTER_TEXT,
  icon: "level-1-matt/saferoom/letter-icon.png",
};

export const SKELETON_KEY_OBJECT: LevelObject = {
  id: "skeleton-key",
  name: "Skeleton Key",
  description: "???",
  icon: "level-1-matt/saferoom/key-icon.png",
};

interface ProgressSave {
  armor: Record<ArmorId, boolean>;
  fruit: Record<FruitId, boolean>;
  objects: LevelObject[];
  chestEmptied: boolean;
}

const STORAGE_KEY = "ed-progress-v1";

let levelObjects: LevelObject[] = [];
let armor = emptyArmor();
let fruit = emptyFruit();
let chestEmptied = false;
let loaded = false;

function emptyArmor(): Record<ArmorId, boolean> {
  return {
    "belt-of-truth": false,
    "breastplate-of-righteousness": false,
    "shoes-of-the-gospel-of-peace": false,
    "shield-of-faith": false,
    "helmet-of-salvation": false,
    "sword-of-the-spirit": false,
  };
}

function emptyFruit(): Record<FruitId, boolean> {
  return {
    love: false,
    joy: false,
    peace: false,
    longsuffering: false,
    kindness: false,
    goodness: false,
    faithfulness: false,
    gentleness: false,
    "self-control": false,
  };
}

function isArmorId(id: string): id is ArmorId {
  return ARMOR_SLOTS.some((slot) => slot.id === id);
}

function isFruitId(id: string): id is FruitId {
  return FRUIT_SLOTS.some((slot) => slot.id === id);
}

function savedObject(id: string): LevelObject | null {
  if (id === LETTER_OBJECT.id) return { ...LETTER_OBJECT };
  if (id === SKELETON_KEY_OBJECT.id) return { ...SKELETON_KEY_OBJECT };
  return null;
}

function readSave(): ProgressSave {
  const fallback = { armor: emptyArmor(), fruit: emptyFruit(), objects: [] as LevelObject[], chestEmptied: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ProgressSave>;
    const nextArmor = emptyArmor();
    const nextFruit = emptyFruit();
    if (parsed.armor && typeof parsed.armor === "object") {
      for (const slot of ARMOR_SLOTS) nextArmor[slot.id] = parsed.armor[slot.id] === true;
    }
    if (parsed.fruit && typeof parsed.fruit === "object") {
      for (const slot of FRUIT_SLOTS) nextFruit[slot.id] = parsed.fruit[slot.id] === true;
    }
    const objects: LevelObject[] = [];
    if (Array.isArray(parsed.objects)) {
      for (const entry of parsed.objects) {
        const known = entry && typeof entry.id === "string" ? savedObject(entry.id) : null;
        if (known && !objects.some((item) => item.id === known.id)) objects.push(known);
      }
    }
    return {
      armor: nextArmor,
      fruit: nextFruit,
      objects,
      chestEmptied: parsed.chestEmptied === true || objects.some((item) => item.id === SKELETON_KEY_OBJECT.id),
    };
  } catch {
    return fallback;
  }
}

function writeSave(): void {
  const save: ProgressSave = {
    armor: { ...armor },
    fruit: { ...fruit },
    objects: levelObjects.filter((item) => savedObject(item.id)).map((item) => ({ ...item })),
    chestEmptied,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}

export function loadProgress(): void {
  if (loaded) return;
  const save = readSave();
  armor = save.armor;
  fruit = save.fruit;
  chestEmptied = save.chestEmptied;
  levelObjects = save.objects.map((item) => ({ ...item }));
  loaded = true;
}

export function resetLevelObjects(): void {
  loadProgress();
  const save = readSave();
  chestEmptied = save.chestEmptied;
  levelObjects = save.objects.map((item) => ({ ...item }));
}

export function addObject(item: LevelObject): boolean {
  if (levelObjects.length >= OBJECT_SLOT_COUNT) return false;
  if (levelObjects.some((entry) => entry.id === item.id)) return false;
  levelObjects = [...levelObjects, { id: item.id, name: item.name, description: item.description, icon: item.icon }];
  if (savedObject(item.id)) writeSave();
  return true;
}

export function hasObject(id: string): boolean {
  return levelObjects.some((entry) => entry.id === id);
}

export function isChestEmptied(): boolean {
  loadProgress();
  return chestEmptied || hasObject(SKELETON_KEY_OBJECT.id);
}

export function markChestEmptied(): void {
  loadProgress();
  if (chestEmptied) return;
  chestEmptied = true;
  writeSave();
}

export function unlockArmor(id: ArmorId): void {
  loadProgress();
  if (!isArmorId(id) || armor[id]) return;
  armor = { ...armor, [id]: true };
  writeSave();
}

export function unlockFruit(id: FruitId): void {
  loadProgress();
  if (!isFruitId(id) || fruit[id]) return;
  fruit = { ...fruit, [id]: true };
  writeSave();
}

export function getLevelObjects(): readonly LevelObject[] {
  return levelObjects;
}

export function isArmorUnlocked(id: ArmorId): boolean {
  loadProgress();
  return armor[id];
}

export function isFruitUnlocked(id: FruitId): boolean {
  loadProgress();
  return fruit[id];
}

/** Screenshot helper. Seeds memory only and does not write localStorage. */
export function seedDebugInventory(): void {
  loadProgress();
  resetLevelObjects();
  addObject({ id: "house-key", name: "House Key", description: "???" });
  addObject({ id: "note", name: "Note", description: "???" });
  armor = { ...armor, "belt-of-truth": true, "shield-of-faith": true, "sword-of-the-spirit": true };
  fruit = { ...fruit, love: true, joy: true, "self-control": true };
}
