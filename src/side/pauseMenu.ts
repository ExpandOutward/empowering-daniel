import {
  ARMOR_SLOTS,
  FRUIT_SLOTS,
  OBJECT_SLOT_COUNT,
  getLevelObjects,
  isArmorUnlocked,
  isFruitUnlocked,
} from "./inventory";
import { objectIcon } from "./safeRoom";
import { VIEW_H, VIEW_W } from "./scene";

const FRUIT_ROW_A = 5;
const FRUIT_ROW_B = FRUIT_SLOTS.length - FRUIT_ROW_A;

export const PAUSE_ROWS = [OBJECT_SLOT_COUNT, ARMOR_SLOTS.length, FRUIT_ROW_A, FRUIT_ROW_B] as const;

const SLOT = 32;
const GAP = 4;
const ROW_LABELS = ["Objects", "Armor of God", "Fruit of the Spirit", ""] as const;
const ROW_TOPS = [42, 94, 146, 0] as const;
const FRUIT_B_SLOT_TOP = 192;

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

function fruitIndex(row: number, col: number): number {
  return row === 2 ? col : FRUIT_ROW_A + col;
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
  const fruit = FRUIT_SLOTS[fruitIndex(slot.row, slot.col)];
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
  const fruit = FRUIT_SLOTS[fruitIndex(slot.row, slot.col)];
  return isFruitUnlocked(fruit.id) ? fruit.description : "???";
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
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
  }
  return lines.length > 0 ? lines : ["???"];
}

function slotFilled(row: number, col: number): boolean {
  if (row === 0) return Boolean(getLevelObjects()[col]);
  if (row === 1) return isArmorUnlocked(ARMOR_SLOTS[col].id);
  return isFruitUnlocked(FRUIT_SLOTS[fruitIndex(row, col)].id);
}

function slotTopFor(row: number): number {
  if (row === 3) return FRUIT_B_SLOT_TOP;
  return ROW_TOPS[row] + 6;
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
  for (let row = 0; row < PAUSE_ROWS.length; row++) {
    const count = PAUSE_ROWS[row];
    const label = ROW_LABELS[row];
    if (label) {
      ctx.font = "bold 11px Trebuchet MS, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#f4f0e4";
      ctx.fillText(label, left, ROW_TOPS[row]);
    }

    const slotTop = slotTopFor(row);
    for (let col = 0; col < count; col++) {
      const x = left + col * (SLOT + GAP);
      const active = selected.row === row && selected.col === col;
      ctx.fillStyle = active ? "#f4f0e4" : "#8fbf6a";
      ctx.fillRect(x, slotTop, SLOT, SLOT);
      ctx.fillStyle = "rgba(12, 18, 12, 0.92)";
      ctx.fillRect(x + 2, slotTop + 2, SLOT - 4, SLOT - 4);
      if (row === 0) {
        const item = getLevelObjects()[col];
        const icon = item?.icon ? objectIcon(item.icon) : null;
        if (icon) {
          const max = SLOT - 8;
          const scale = Math.min(1, max / icon.width, max / icon.height);
          const dw = Math.max(1, Math.round(icon.width * scale));
          const dh = Math.max(1, Math.round(icon.height * scale));
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(icon, x + Math.round((SLOT - dw) / 2), slotTop + Math.round((SLOT - dh) / 2), dw, dh);
        } else if (item) {
          ctx.fillStyle = "#d7c48a";
          ctx.fillRect(x + 8, slotTop + 8, SLOT - 16, SLOT - 16);
        }
      } else if (slotFilled(row, col)) {
        ctx.fillStyle = "#8fbf6a";
        ctx.fillRect(x + 8, slotTop + 8, SLOT - 16, SLOT - 16);
      }
    }
  }

  const armorRight = left + PAUSE_ROWS[1] * SLOT + (PAUSE_ROWS[1] - 1) * GAP;
  const boxX = armorRight + 8;
  const boxY = ROW_TOPS[1];
  const boxW = VIEW_W - 16 - boxX;
  const boxH = FRUIT_B_SLOT_TOP + SLOT - boxY;
  ctx.fillStyle = "#8fbf6a";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.fillStyle = "rgba(12, 18, 12, 0.92)";
  ctx.fillRect(boxX + 2, boxY + 2, boxW - 4, boxH - 4);

  const name = pauseSlotLabel(selected);
  const detail = pauseSlotDescription(selected);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f4f0e4";
  ctx.font = "bold 12px Trebuchet MS, sans-serif";
  ctx.fillText(name, boxX + 8, boxY + 18, boxW - 16);
  ctx.font = "10px Trebuchet MS, sans-serif";
  const lines = wrapText(ctx, detail, boxW - 16);
  const lineH = 11;
  const maxLines = Math.max(1, Math.floor((boxH - 36) / lineH));
  for (let i = 0; i < Math.min(lines.length, maxLines); i++) {
    if (lines[i]) ctx.fillText(lines[i], boxX + 8, boxY + 32 + i * lineH, boxW - 16);
  }
}
