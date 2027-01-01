import { ctx2d } from "../pixel";
import {
  AREAS,
  areaById,
  canStand,
  nearestUse,
  roomLabel,
  type AreaDef,
  type AreaId,
  type UseTarget,
} from "./areas";
import { SideInput } from "./input";
import { DANIEL_FOOT_HALF_SPAN, drawDaniel, type DanielFacing } from "./danielSprite";
import {
  LETTER_OBJECT,
  SKELETON_KEY_OBJECT,
  addObject,
  hasObject,
  isChestEmptied,
  loadProgress,
  markChestEmptied,
  resetLevelObjects,
  seedDebugInventory,
} from "./inventory";
import { drawPauseMenu, movePauseCursor, pauseSlotLabel, type PauseCursor } from "./pauseMenu";
import { safeRoomLetter, safeRoomProps } from "./safeRoom";
import { VIEW_H, VIEW_W, buildScene, type Scene } from "./scene";

const SPEED = 78;
const CLIMB_SPEED = 70;
const FADE_SPEED = 2.6;
// Front yard only. At spawn feet y=260, head top lands just under the porch top rail.
const FRONT_YARD_SCALE = 2.53;
const FRONT_YARD_NEAR_Y = 260;
const FRONT_YARD_FAR_Y = 196;
const FRONT_YARD_FAR_SCALE = 1.48;
// Back yard. At the garage-door standing spot, head top sits just under the door frame.
const BACK_YARD_NEAR_Y = 266;
const BACK_YARD_FAR_Y = 168;
const BACK_YARD_NEAR_SCALE = 2.58;
const BACK_YARD_FAR_SCALE = 2.5;
// Trunk/root-flare line of the big foreground tree. Feet above this line walk behind it.
const BACK_YARD_TREE_DEPTH_Y = 200;
// Garage. Daniel is ~80px tall at the overhead door and ~94px near the camera.
const GARAGE_FAR_Y = 189;
const GARAGE_NEAR_Y = 266;
const GARAGE_FAR_SCALE = 2.22;
const GARAGE_NEAR_SCALE = 2.61;
// Safe Room. Smaller at the back wall, a bit larger toward the camera.
const SAFEROOM_FAR_Y = 184;
const SAFEROOM_NEAR_Y = 266;
const SAFEROOM_FAR_SCALE = 2.2;
const SAFEROOM_NEAR_SCALE = 2.7;
// Bedroom 1 and Bedroom 2. Back carpet starts lower than the Study Room floor.
const BEDROOM_FAR_Y = 210;
const BEDROOM_NEAR_Y = 265;
const BEDROOM_FAR_SCALE = 2.15;
const BEDROOM_NEAR_SCALE = 2.68;

function frontYardScale(y: number): number {
  const t = Math.max(0, Math.min(1, (FRONT_YARD_NEAR_Y - y) / (FRONT_YARD_NEAR_Y - FRONT_YARD_FAR_Y)));
  return FRONT_YARD_SCALE + (FRONT_YARD_FAR_SCALE - FRONT_YARD_SCALE) * t;
}

function backYardScale(y: number): number {
  const t = Math.max(0, Math.min(1, (BACK_YARD_NEAR_Y - y) / (BACK_YARD_NEAR_Y - BACK_YARD_FAR_Y)));
  return BACK_YARD_NEAR_SCALE + (BACK_YARD_FAR_SCALE - BACK_YARD_NEAR_SCALE) * t;
}

function garageScale(y: number): number {
  const t = Math.max(0, Math.min(1, (GARAGE_NEAR_Y - y) / (GARAGE_NEAR_Y - GARAGE_FAR_Y)));
  return GARAGE_NEAR_SCALE + (GARAGE_FAR_SCALE - GARAGE_NEAR_SCALE) * t;
}

function saferoomScale(y: number): number {
  const t = Math.max(0, Math.min(1, (SAFEROOM_NEAR_Y - y) / (SAFEROOM_NEAR_Y - SAFEROOM_FAR_Y)));
  return SAFEROOM_NEAR_SCALE + (SAFEROOM_FAR_SCALE - SAFEROOM_NEAR_SCALE) * t;
}

function bedroomScale(y: number): number {
  const t = Math.max(0, Math.min(1, (BEDROOM_NEAR_Y - y) / (BEDROOM_NEAR_Y - BEDROOM_FAR_Y)));
  return BEDROOM_NEAR_SCALE + (BEDROOM_FAR_SCALE - BEDROOM_NEAR_SCALE) * t;
}

function isBedroom(id: string): boolean {
  return id === "bedroom1" || id === "bedroom";
}

// Hall. Back carpet starts near y=227; front edge is y=264.
const HALL_FAR_Y = 225;
const HALL_NEAR_Y = 266;
const HALL_FAR_SCALE = 2.15;
const HALL_NEAR_SCALE = 2.68;

function hallScale(y: number): number {
  const t = Math.max(0, Math.min(1, (HALL_NEAR_Y - y) / (HALL_NEAR_Y - HALL_FAR_Y)));
  return HALL_NEAR_SCALE + (HALL_FAR_SCALE - HALL_NEAR_SCALE) * t;
}

function isHall(id: string): boolean {
  return id === "upstairs";
}

/** Desk front edge: (0,233) -> (19,233) -> (84,236) -> (120,213) -> (121,183). */
function saferoomDeskFrontY(x: number): number {
  const px = Math.max(0, x);
  if (px <= 19) return 233;
  if (px <= 84) return 233 + ((236 - 233) * (px - 19)) / (84 - 19);
  if (px <= 120) return 236 + ((213 - 236) * (px - 84)) / (120 - 84);
  if (px >= 121) return 183;
  return 213 + (183 - 213) * (px - 120);
}

function danielBehindSaferoomDesk(x: number, y: number): boolean {
  const hs = DANIEL_FOOT_HALF_SPAN * saferoomScale(y);
  const xe = x - hs;
  return xe <= 121 && y < saferoomDeskFrontY(xe);
}

interface Player {
  x: number;
  y: number;
  facing: DanielFacing;
  moving: boolean;
  anim: number;
}

type FadeMode = "none" | "out" | "in";

export class SideGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input: SideInput;
  private readonly scenes = new Map<AreaId, Scene>();
  private area: AreaDef;
  private scene: Scene;
  private player: Player;
  private cameraX = 0;
  private cameraY = 0;
  private last = 0;
  private running = false;
  private fade = 0;
  private fadeMode: FadeMode = "none";
  private pendingArea: AreaId | null = null;
  private pendingX: number | null = null;
  private pendingY: number | null = null;
  private pendingFacing: DanielFacing | null = null;
  private cueBob = 0;
  private actionLock = 0;
  private paused = false;
  private pauseCursor: PauseCursor = { row: 0, col: 0 };
  private message: string | null = null;
  private pageText: string | null = null;
  private readonly pageLayer: HTMLElement | null;
  private readonly pageTextEl: HTMLElement | null;
  private pendingLetter = false;
  private bookshelfStep = 0;

  constructor(canvas: HTMLCanvasElement, pad: HTMLElement | null) {
    this.canvas = canvas;
    this.ctx = ctx2d(canvas);
    this.input = new SideInput(pad);
    this.pageLayer = document.querySelector<HTMLElement>("#page-layer");
    this.pageTextEl = document.querySelector<HTMLElement>("#page-text");
    this.area = AREAS.front;
    this.scene = this.sceneFor(this.area.id);
    this.player = { x: this.area.spawnX, y: this.area.spawnY, facing: "right", moving: false, anim: 0 };
    loadProgress();
    resetLevelObjects();
    if (new URLSearchParams(window.location.search).get("debugInventory") === "1") {
      seedDebugInventory();
    }
    const pauseBtn = document.querySelector<HTMLButtonElement>("#pause-btn");
    pauseBtn?.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      this.input.pressPause();
    });
    this.snapCamera();
    this.publishDebug();
    this.resize();
    window.addEventListener("resize", this.resize);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.frame);
  }

  private sceneFor(id: AreaId): Scene {
    const cached = this.scenes.get(id);
    if (cached) return cached;
    const scene = buildScene(areaById(id));
    this.scenes.set(id, scene);
    return scene;
  }

  private frame = (now: number): void => {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.draw();
    requestAnimationFrame(this.frame);
  };

  private update(dt: number): void {
    const pausePress = this.input.takePress("pause");
    const action = this.input.takePress("action");
    const defend = this.input.takePress("defend");

    if (pausePress) {
      this.closeDialogue();
      this.setPaused(!this.paused);
      this.publishDebug();
      return;
    }

    if (this.paused) {
      if (defend) this.setPaused(false);
      else this.updatePauseCursor();
      this.publishDebug();
      return;
    }

    if (this.message || this.pageText) {
      this.actionLock = Math.max(0, this.actionLock - dt);
      if ((action || defend) && this.actionLock <= 0) {
        if (action && this.advanceBookshelfDialogue()) {
          this.actionLock = 0.25;
        } else {
          this.closeDialogue();
          this.actionLock = 0.25;
        }
      }
      this.player.moving = false;
      this.input.clearMenuSteps();
      this.publishDebug();
      return;
    }

    this.input.clearMenuSteps();
    this.cueBob = (this.cueBob + dt * 3) % 1;
    this.actionLock = Math.max(0, this.actionLock - dt);

    if (this.fadeMode !== "none") {
      this.updateFade(dt);
      this.publishDebug();
      return;
    }

    if (this.area.kind === "tree") {
      this.updateTree(dt, action);
      this.publishDebug();
      return;
    }

    const axis = this.input.axis();
    this.player.moving = axis.x !== 0 || axis.y !== 0;
    if (this.player.moving) {
      this.faceFromAxis(axis.x, axis.y);
      const beforeX = this.player.x;
      const beforeY = this.player.y;
      this.tryMove(axis.x * SPEED * dt, axis.y * SPEED * dt);
      const traveled = Math.hypot(this.player.x - beforeX, this.player.y - beforeY);
      const stride = 34 * this.danielScale();
      this.player.anim = (this.player.anim + traveled / stride) % 1;
    } else {
      this.player.anim = 0;
    }

    if (action && this.actionLock <= 0) this.useNearest();
    this.followCamera(dt);
    this.publishDebug();
  }

  private tryMove(dx: number, dy: number): void {
    if (this.slideMove(dx, dy)) return;
    // A full step can catch on an angled tree or bush edge. Try a shorter step.
    if (this.slideMove(dx * 0.5, dy * 0.5)) return;
    this.slideMove(dx * 0.25, dy * 0.25);
  }

  private danielScale(): number {
    if (this.area.id === "front") return frontYardScale(this.player.y);
    if (this.area.id === "backyard") return backYardScale(this.player.y);
    if (this.area.id === "garage") return garageScale(this.player.y);
    if (this.area.id === "saferoom") return saferoomScale(this.player.y);
    if (isBedroom(this.area.id)) return bedroomScale(this.player.y);
    if (isHall(this.area.id)) return hallScale(this.player.y);
    if (this.area.kind === "room3d") return 3.45;
    return 1;
  }

  private faceFromAxis(axisX: number, axisY: number): void {
    if (Math.abs(axisX) >= Math.abs(axisY)) this.player.facing = axisX < 0 ? "left" : "right";
    else this.player.facing = axisY < 0 ? "up" : "down";
  }

  private canStandAt(x: number, y: number): boolean {
    const halfSpan =
      this.area.id === "front"
        ? DANIEL_FOOT_HALF_SPAN * frontYardScale(y)
        : this.area.id === "backyard"
          ? DANIEL_FOOT_HALF_SPAN * backYardScale(y)
          : this.area.id === "garage"
            ? DANIEL_FOOT_HALF_SPAN * garageScale(y)
            : this.area.id === "saferoom"
              ? DANIEL_FOOT_HALF_SPAN * saferoomScale(y)
              : isBedroom(this.area.id)
                ? DANIEL_FOOT_HALF_SPAN * bedroomScale(y)
                : isHall(this.area.id)
                  ? DANIEL_FOOT_HALF_SPAN * hallScale(y)
                  : 0;
    return canStand(this.area, x, y, halfSpan);
  }

  private slideMove(dx: number, dy: number): boolean {
    const x = this.player.x;
    const y = this.player.y;
    if (this.canStandAt(x + dx, y + dy)) {
      this.player.x = x + dx;
      this.player.y = y + dy;
      return true;
    }
    let moved = false;
    if (dx !== 0 && this.canStandAt(x + dx, y)) {
      this.player.x = x + dx;
      moved = true;
    }
    if (dy !== 0 && this.canStandAt(this.player.x, y + dy)) {
      this.player.y = y + dy;
      moved = true;
    }
    if (moved) return true;

    // A straight step can catch on a widening foot span or a sloped yard edge.
    // Nudge just far enough to keep sliding, without rounding a flat wall.
    if (dy !== 0 && !this.canStandAt(x, y + dy)) {
      // Cap follows the steepest yard edge, and stays too small to round the porch.
      const offset = this.edgeNudge(x, y + dy, Math.abs(dy) * 6, dx, true);
      if (offset !== null && this.takeEdgeStep(x, y, dx, dy, offset, dy, true)) return true;
    }
    if (dx !== 0 && dy === 0 && !this.canStandAt(x + dx, y)) {
      const offset = this.edgeNudge(x + dx, y, Math.abs(dx) * 1.5, 0, false);
      if (offset !== null && this.takeEdgeStep(x, y, dx, dy, dx, offset, false)) return true;
    }
    return false;
  }

  /** Keep an edge slide, but never let the diagonal step exceed the requested step length. */
  private takeEdgeStep(
    x: number,
    y: number,
    dx: number,
    dy: number,
    moveX: number,
    moveY: number,
    horizontalNudge: boolean,
  ): boolean {
    const stepLen = Math.hypot(dx, dy);
    let mx = moveX;
    let my = moveY;
    const dist = Math.hypot(mx, my);
    if (dist > stepLen && dist > 0) {
      const k = stepLen / dist;
      mx *= k;
      my *= k;
    }
    if (this.canStandAt(x + mx, y + my)) {
      this.player.x = x + mx;
      this.player.y = y + my;
      return true;
    }

    // The shortened step landed on a corner. Hug the edge at that shorter reach.
    const hug = horizontalNudge
      ? this.edgeNudge(x, y + my, Math.abs(my) * 6, dx, true)
      : this.edgeNudge(x + mx, y, Math.abs(mx) * 1.5, 0, false);
    if (hug === null) return false;
    let hx = horizontalNudge ? hug : mx;
    let hy = horizontalNudge ? my : hug;
    const hugDist = Math.hypot(hx, hy);
    if (hugDist > stepLen && hugDist > 0) {
      const k = stepLen / hugDist;
      hx *= k;
      hy *= k;
    }
    if (!this.canStandAt(x + hx, y + hy)) return false;
    this.player.x = x + hx;
    this.player.y = y + hy;
    return true;
  }

  /** Smallest ±0.5px offset, up to cap, where the nudged point can stand. */
  private edgeNudge(x: number, y: number, cap: number, prefer: number, horizontal: boolean): number | null {
    for (let mag = 0.5; mag <= cap + 1e-6; mag += 0.5) {
      const neg = horizontal ? this.canStandAt(x - mag, y) : this.canStandAt(x, y - mag);
      const pos = horizontal ? this.canStandAt(x + mag, y) : this.canStandAt(x, y + mag);
      if (!neg && !pos) continue;
      if (neg && pos) return prefer > 0 ? mag : -mag;
      return neg ? -mag : mag;
    }
    return null;
  }

  private useNearest(): void {
    const target = this.currentUse();
    if (!target) return;
    if (target.exit?.message) {
      this.pendingLetter = target.exit.id === "letter";
      this.bookshelfStep = target.exit.id === "bookshelf" ? 1 : 0;
      const text =
        target.exit.id === "chest"
          ? isChestEmptied()
            ? "There's nothing important here."
            : "Skeleton Key"
          : target.exit.message;
      if (target.exit.id === "chest" && !isChestEmptied()) {
        addObject(SKELETON_KEY_OBJECT);
        markChestEmptied();
      }
      if (target.exit.page) this.showPage(text);
      else this.message = text;
      this.player.moving = false;
      this.actionLock = 0.25;
      return;
    }
    if (target.exit?.dest) {
      const dest = target.exit.dest;
      const destArea = areaById(dest);
      const arriveX = target.exit.destX ?? destArea.spawnX;
      const arriveY = dest === "tree" ? (destArea.worldH ?? VIEW_H) - 42 : (target.exit.destY ?? destArea.spawnY);
      this.beginFade(dest, arriveX, arriveY, target.exit.destFacing ?? null);
    }
  }

  private updateTree(dt: number, action: boolean): void {
    const top = 78;
    const bottom = this.treeBottom();
    const climbUp = this.input.heldDir("up");
    const climbDown = this.input.heldDir("down");
    this.player.x = 240;
    if (climbUp) {
      this.player.facing = "up";
      const beforeY = this.player.y;
      this.player.y = Math.max(top, this.player.y - CLIMB_SPEED * dt);
      this.player.moving = true;
      this.player.anim = (this.player.anim + Math.abs(this.player.y - beforeY) / 34) % 1;
    } else if (climbDown) {
      this.player.facing = "down";
      const beforeY = this.player.y;
      this.player.y = Math.min(bottom, this.player.y + CLIMB_SPEED * dt);
      this.player.moving = true;
      this.player.anim = (this.player.anim + Math.abs(this.player.y - beforeY) / 34) % 1;
    } else {
      this.player.moving = false;
      this.player.anim = 0;
    }

    if (action && this.actionLock <= 0 && this.player.y >= bottom - 2) {
      const exit = this.area.exits[0];
      if (exit.dest) this.beginFade(exit.dest, exit.destX ?? 375, exit.destY ?? 230);
    }
    this.followCamera(dt);
  }

  private beginFade(area: AreaId, x: number, y: number | null, facing: DanielFacing | null = null): void {
    this.fadeMode = "out";
    this.pendingArea = area;
    this.pendingX = x;
    this.pendingY = y;
    this.pendingFacing = facing;
  }

  private updateFade(dt: number): void {
    if (this.fadeMode === "out") {
      this.fade = Math.min(1, this.fade + FADE_SPEED * dt);
      if (this.fade >= 1 && this.pendingArea && this.pendingX !== null) {
        this.loadArea(this.pendingArea, this.pendingX, this.pendingY, this.pendingFacing);
        this.fadeMode = "in";
      }
      return;
    }
    if (this.fadeMode === "in") {
      this.fade = Math.max(0, this.fade - FADE_SPEED * dt);
      if (this.fade <= 0) {
        this.fade = 0;
        this.fadeMode = "none";
        this.pendingArea = null;
        this.pendingX = null;
        this.pendingY = null;
        this.pendingFacing = null;
      }
    }
  }

  private loadArea(id: AreaId, x: number, y: number | null, facing: DanielFacing | null = null): void {
    this.area = areaById(id);
    this.scene = this.sceneFor(id);
    const nextY = y ?? this.area.spawnY;
    this.player.x = x;
    this.player.y = nextY;
    if (!this.canStandAt(this.player.x, this.player.y)) {
      this.player.x = this.area.spawnX;
      this.player.y = this.area.spawnY;
    }
    if (facing) this.player.facing = facing;
    this.player.moving = false;
    this.player.anim = 0;
    this.actionLock = 0.35;
    this.closeDialogue();
    this.snapCamera();
  }

  private currentUse(): UseTarget | null {
    if (this.area.kind === "tree") {
      if (this.player.y < this.treeBottom() - 2) return null;
      const exit = this.area.exits[0];
      return { id: exit.id, label: exit.label, x: 240, y: this.player.y, exit };
    }
    const footHalfSpan =
      this.area.id === "saferoom"
        ? DANIEL_FOOT_HALF_SPAN * saferoomScale(this.player.y)
        : isBedroom(this.area.id)
          ? DANIEL_FOOT_HALF_SPAN * bedroomScale(this.player.y)
          : isHall(this.area.id)
            ? DANIEL_FOOT_HALF_SPAN * hallScale(this.player.y)
            : 0;
    return nearestUse(this.area, this.player.x, this.player.y, this.player.facing, footHalfSpan);
  }

  private publishDebug(): void {
    const target = this.fadeMode === "none" ? this.currentUse() : null;
    window.__SIDE_STATE__ = {
      area: this.area.id,
      label: roomLabel(this.area, this.player.x),
      x: this.player.x,
      y: this.player.y,
      facing: this.player.facing,
      moving: this.player.moving,
      cameraX: this.cameraX,
      minX: this.area.minX,
      maxX: this.area.maxX,
      worldW: this.area.worldW,
      exit: target?.exit?.id ?? null,
      cue: target ? "action" : null,
      prompt: target ? `Action: ${target.label}` : null,
      fading: this.fadeMode !== "none",
      paused: this.paused,
      pauseRow: this.pauseCursor.row,
      pauseCol: this.pauseCursor.col,
      pauseLabel: this.paused ? pauseSlotLabel(this.pauseCursor) : null,
      message: this.message,
      page: this.pageText,
    };
  }

  private followCamera(dt: number): void {
    const maxCam = Math.max(0, this.area.worldW - VIEW_W);
    const target = clamp(this.player.x - VIEW_W / 2, 0, maxCam);
    const t = 1 - Math.exp(-10 * dt);
    this.cameraX += (target - this.cameraX) * t;
    this.cameraX = clamp(this.cameraX, 0, maxCam);

    const worldH = this.area.worldH ?? VIEW_H;
    const maxCamY = Math.max(0, worldH - VIEW_H);
    const targetY = clamp(this.player.y - VIEW_H * 0.62, 0, maxCamY);
    this.cameraY += (targetY - this.cameraY) * t;
    this.cameraY = clamp(this.cameraY, 0, maxCamY);
  }

  private snapCamera(): void {
    const maxCam = Math.max(0, this.area.worldW - VIEW_W);
    this.cameraX = clamp(this.player.x - VIEW_W / 2, 0, maxCam);
    const worldH = this.area.worldH ?? VIEW_H;
    const maxCamY = Math.max(0, worldH - VIEW_H);
    this.cameraY = clamp(this.player.y - VIEW_H * 0.62, 0, maxCamY);
  }

  private draw(): void {
    const ctx = this.ctx;
    const cam = this.cameraX;
    const camY = this.cameraY;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    ctx.drawImage(this.scene.yard, -Math.round(cam), -Math.round(camY));

    if (this.area.id === "saferoom" && !hasObject("letter")) {
      const letter = safeRoomLetter();
      ctx.drawImage(letter.image, letter.x - Math.round(cam), letter.y - Math.round(camY));
    }

    const props = this.area.id === "saferoom" ? safeRoomProps() : [];
    for (const prop of props) {
      if (!this.propCoversDaniel(prop)) ctx.drawImage(prop.image, prop.x - Math.round(cam), prop.y - Math.round(camY));
    }

    drawDaniel(
      ctx,
      this.player.x - cam,
      this.player.y - camY,
      this.player.facing,
      this.player.moving,
      this.player.anim,
      this.danielScale(),
      this.area.lighting,
    );

    for (const prop of props) {
      if (this.propCoversDaniel(prop)) ctx.drawImage(prop.image, prop.x - Math.round(cam), prop.y - Math.round(camY));
    }

    if (this.area.kind === "porch") {
      ctx.drawImage(this.scene.foreground, -Math.round(cam), 0);
    }
    if (this.area.id === "backyard" && this.player.y < BACK_YARD_TREE_DEPTH_Y) {
      ctx.drawImage(this.scene.foreground, -Math.round(cam), -Math.round(camY));
    }

    if (this.area.kind !== "front" && this.area.kind !== "porch") {
      ctx.font = "bold 14px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(12,16,10,0.55)";
      ctx.fillRect(VIEW_W / 2 - 120, 8, 240, 20);
      ctx.fillStyle = "#f4f0e4";
      ctx.fillText(roomLabel(this.area, this.player.x), VIEW_W / 2, 22);
    }

    this.drawPrompt(ctx, cam, camY);
    this.drawMessage(ctx);

    if (this.fade > 0) {
      ctx.fillStyle = `rgba(8,10,8,${this.fade})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    if (this.paused) drawPauseMenu(ctx, this.pauseCursor);
    this.syncPageLayer();
  }

  private showPage(text: string): void {
    this.pageText = text;
    this.syncPageLayer();
  }

  private closeDialogue(): void {
    this.message = null;
    this.pageText = null;
    this.bookshelfStep = 0;
    this.takeLetterIfPending();
    this.syncPageLayer();
  }

  private advanceBookshelfDialogue(): boolean {
    if (this.bookshelfStep !== 1 || !this.message) return false;
    this.message = "There are also hand written journals.";
    this.bookshelfStep = 2;
    return true;
  }

  private syncPageLayer(): void {
    if (!this.pageLayer || !this.pageTextEl) return;
    const open = Boolean(this.pageText) && !this.paused;
    this.pageLayer.hidden = !open;
    this.pageTextEl.textContent = open ? this.pageText : "";
  }

  private setPaused(paused: boolean): void {
    this.paused = paused;
    this.player.moving = false;
    this.input.clearMenuSteps();
    if (paused) this.pauseCursor = { row: 0, col: 0 };
  }

  private updatePauseCursor(): void {
    let step = this.input.takeMenuStep();
    while (step) {
      if (step.y !== 0) this.pauseCursor = movePauseCursor(this.pauseCursor, 0, step.y);
      else if (step.x !== 0) this.pauseCursor = movePauseCursor(this.pauseCursor, step.x, 0);
      step = this.input.takeMenuStep();
    }
  }

  private drawMessage(ctx: CanvasRenderingContext2D): void {
    if (!this.message || this.paused || this.pageText) return;
    const text = this.message;
    ctx.font = "bold 12px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    const width = Math.min(VIEW_W - 24, Math.max(220, Math.ceil(ctx.measureText(text).width) + 24));
    const x = Math.round((VIEW_W - width) / 2);
    const y = VIEW_H - 36;
    ctx.fillStyle = "#8fbf6a";
    ctx.fillRect(x, y, width, 26);
    ctx.fillStyle = "rgba(12,16,10,0.82)";
    ctx.fillRect(x + 2, y + 2, width - 4, 22);
    ctx.fillStyle = "#f4f0e4";
    ctx.fillText(text, VIEW_W / 2, y + 17);
  }

  private drawPrompt(ctx: CanvasRenderingContext2D, cam: number, camY: number): void {
    if (this.fadeMode !== "none" || this.message || this.pageText) return;
    const target = this.currentUse();
    const text = target ? `Action: ${target.label}` : "";
    if (!text) return;
    const bob = Math.round(Math.sin(this.cueBob * Math.PI * 2) * 2);
    const anchorX = Math.round(this.player.x - cam);
    const depthScale =
      this.area.id === "backyard"
        ? backYardScale(this.player.y)
        : this.area.id === "garage"
          ? garageScale(this.player.y)
          : this.area.id === "saferoom"
            ? saferoomScale(this.player.y)
            : isBedroom(this.area.id)
              ? bedroomScale(this.player.y)
              : isHall(this.area.id)
                ? hallScale(this.player.y)
            : frontYardScale(this.player.y);
    const depthNearScale =
      this.area.id === "backyard"
        ? BACK_YARD_NEAR_SCALE
        : this.area.id === "garage"
          ? GARAGE_NEAR_SCALE
          : this.area.id === "saferoom"
            ? SAFEROOM_NEAR_SCALE
            : isBedroom(this.area.id)
              ? BEDROOM_NEAR_SCALE
              : isHall(this.area.id)
                ? HALL_NEAR_SCALE
            : FRONT_YARD_SCALE;
    const lift =
      this.area.kind === "room3d" && this.area.id !== "saferoom" && !isBedroom(this.area.id) && !isHall(this.area.id)
        ? 150
        : this.area.id === "front" || this.area.id === "backyard" || this.area.id === "garage" || this.area.id === "saferoom" || isBedroom(this.area.id) || isHall(this.area.id)
          ? Math.round((Math.round(36 * depthNearScale) + 16) * (depthScale / depthNearScale))
          : 52;
    const y = Math.round(this.player.y - camY - lift + bob);
    ctx.font = "bold 11px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    const width = Math.ceil(ctx.measureText(text).width) + 12;
    const half = width / 2;
    const x = Math.round(Math.max(half + 2, Math.min(VIEW_W - half - 2, anchorX)));
    ctx.fillStyle = "rgba(12,16,10,0.72)";
    ctx.fillRect(x - width / 2, y - 12, width, 16);
    ctx.fillStyle = "#f4f0e4";
    ctx.fillText(text, x, y);
  }

  private takeLetterIfPending(): void {
    if (!this.pendingLetter) return;
    this.pendingLetter = false;
    addObject(LETTER_OBJECT);
  }

  private propCoversDaniel(prop: { x: number; frontY: number }): boolean {
    if (prop.x === 20) return danielBehindSaferoomDesk(this.player.x, this.player.y);
    return this.player.y < prop.frontY;
  }

  private treeBottom(): number {
    return (this.area.worldH ?? VIEW_H) - 42;
  }

  private resize = (): void => {
    const stage = this.canvas.closest("#stage") ?? this.canvas.parentElement;
    const availW = Math.max(160, (stage?.clientWidth ?? window.innerWidth) - 8);
    const availH = Math.max(120, (stage?.clientHeight ?? window.innerHeight) - 8);
    let scale = Math.min(availW / VIEW_W, availH / VIEW_H);
    if (scale >= 1) scale = Math.max(1, Math.floor(scale));
    this.canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
    this.canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
    if (this.pageTextEl) {
      const pageSize = Math.max(14, Math.round(this.canvas.clientWidth * 0.034));
      this.pageTextEl.style.fontSize = `${pageSize}px`;
    }
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
