import {
  ARMOR_SLOTS,
  FRUIT_SLOTS,
  OBJECT_SLOT_COUNT,
  getLevelObjects,
  isArmorUnlocked,
  isFruitUnlocked,
} from "./inventory";
import { VIEW_H, VIEW_W } from "./scene";

export const PAUSE_ROWS = [OBJECT_SLOT_COUNT, ARMOR_SLOTS.length, FRUIT_SLOTS.length] as const;

const SLOT = 32;
const GAP = 4;
const ROW_LABELS = ["Objects", "Armor of God", "Fruit of the Spirit"] as const;

export interface PauseCursor {
  row: number;
  col: number;
}

export function clampPauseCursor(cursor: PauseCursor): PauseCursor {
  const row = Math.max(0, Math.min(PAUSE_ROWS.length - 1, cursor.row));
  const col = Math.max(0, Math.min(PAUSE_ROWS[row] - 1, cursor.col));
  return { row, col };
}

export function movePauseCursor(cursor: PauseCursor, dx: number, dy: number): PauseCursor {
  const next = { ...cursor };
  if (dy !== 0) next.row += dy > 0 ? 1 : -1;
  if (dx !== 0) next.col += dx > 0 ? 1 : -1;
  return clampPauseCursor(next);
}

export function pauseSlotLabel(cursor: PauseCursor): string {
  const slot = clampPauseCursor(cursor);
  if (slot.row === 0) {
    return getLevelObjects()[slot.col]?.name ?? "Empty";
  }
  if (slot.row === 1) {
    const armor = ARMOR_SLOTS[slot.col];
    return isArmorUnlocked(armor.id) ? armor.name : "???";
  }
  const fruit = FRUIT_SLOTS[slot.col];
  return isFruitUnlocked(fruit.id) ? fruit.name : "???";
}

export function pauseSlotDescription(cursor: PauseCursor): string {
  const slot = clampPauseCursor(cursor);
  if (slot.row === 0) {
    return getLevelObjects()[slot.col]?.description ?? "???";
  }
  if (slot.row === 1) {
    const armor = ARMOR_SLOTS[slot.col];
    return isArmorUnlocked(armor.id) ? armor.description : "???";
  }
  const fruit = FRUIT_SLOTS[slot.col];
  return isFruitUnlocked(fruit.id) ? fruit.description : "???";
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return ["???"];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${line} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) line = next;
    else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function slotFilled(row: number, col: number): boolean {
  if (row === 0) return Boolean(getLevelObjects()[col]);
  if (row === 1) return isArmorUnlocked(ARMOR_SLOTS[col].id);
  return isFruitUnlocked(FRUIT_SLOTS[col].id);
}

export function drawPauseMenu(ctx: CanvasRenderingContext2D, cursor: PauseCursor): void {
  const selected = clampPauseCursor(cursor);
  ctx.fillStyle = "rgba(8, 12, 8, 0.78)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.font = "bold 14px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(12,16,10,0.55)";
  ctx.fillRect(VIEW_W / 2 - 120, 8, 240, 20);
  ctx.fillStyle = "#f4f0e4";
  ctx.fillText("Paused", VIEW_W / 2, 22);

  const left = 16;
  const rowTops = [46, 104, 162];
  for (let row = 0; row < PAUSE_ROWS.length; row++) {
    const count = PAUSE_ROWS[row];
    const top = rowTops[row];
    ctx.font = "bold 11px Trebuchet MS, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4f0e4";
    ctx.fillText(ROW_LABELS[row], left, top);

    const slotTop = top + 6;
    for (let col = 0; col < count; col++) {
      const x = left + col * (SLOT + GAP);
      const active = selected.row === row && selected.col === col;
      ctx.fillStyle = active ? "#f4f0e4" : "#8fbf6a";
      ctx.fillRect(x, slotTop, SLOT, SLOT);
      ctx.fillStyle = "rgba(12, 18, 12, 0.92)";
      ctx.fillRect(x + 2, slotTop + 2, SLOT - 4, SLOT - 4);
      if (slotFilled(row, col)) {
        ctx.fillStyle = row === 0 ? "#d7c48a" : "#8fbf6a";
        ctx.fillRect(x + 8, slotTop + 8, SLOT - 16, SLOT - 16);
      }
    }
  }

  const boxX = 196;
  const boxY = 208;
  const boxW = VIEW_W - 16 - boxX;
  const boxH = 52;
  ctx.fillStyle = "#8fbf6a";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.fillStyle = "rgba(12, 18, 12, 0.92)";
  ctx.fillRect(boxX + 2, boxY + 2, boxW - 4, boxH - 4);

  const name = pauseSlotLabel(selected);
  const detail = pauseSlotDescription(selected);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f4f0e4";
  ctx.font = "bold 12px Trebuchet MS, sans-serif";
  ctx.fillText(name, boxX + 8, boxY + 16, boxW - 16);
  ctx.font = "11px Trebuchet MS, sans-serif";
  const lines = wrapText(ctx, detail, boxW - 16);
  ctx.fillText(lines[0] ?? "???", boxX + 8, boxY + 32, boxW - 16);
  if (lines[1]) ctx.fillText(lines[1], boxX + 8, boxY + 44, boxW - 16);
}
