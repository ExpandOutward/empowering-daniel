import { ctx2d } from "../pixel";
import { AREAS, PORCH_DOOR_X, areaById, exitsAt, roomLabel, type AreaDef, type AreaId, type ExitZone } from "./areas";
import { SideInput } from "./input";
import { VIEW_H, VIEW_W, WALK_Y, buildScene, drawStickDaniel, type Scene } from "./scene";

const SPEED = 78;
const CLIMB_SPEED = 70;
const FADE_SPEED = 2.6;
const ENTER_SPEED = 70;

interface Player {
  x: number;
  y: number;
  facing: 1 | -1;
  moving: boolean;
  anim: number;
}

interface ReturnPoint {
  area: AreaId;
  x: number;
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
  private returnStack: ReturnPoint[] = [];
  private entering: ExitZone | null = null;
  private cueBob = 0;
  private exitLocked = false;

  constructor(canvas: HTMLCanvasElement, pad: HTMLElement | null) {
    this.canvas = canvas;
    this.ctx = ctx2d(canvas);
    this.input = new SideInput(pad);
    this.area = AREAS.front;
    this.scene = this.sceneFor(this.area.id);
    this.player = { x: this.area.spawnX, y: WALK_Y + 2, facing: 1, moving: false, anim: 0 };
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
    this.cueBob = (this.cueBob + dt * 3) % 1;
    if (this.fadeMode !== "none") {
      this.updateFade(dt);
      this.publishDebug();
      return;
    }

    if (this.entering) {
      this.updateEnter(dt);
      this.publishDebug();
      return;
    }

    const up = this.input.takePress("up");
    const down = this.input.takePress("down");
    const right = this.input.takePress("right");
    if (this.exitLocked && !this.input.anyHeld()) this.exitLocked = false;
    const here = this.currentExits();

    if (this.area.kind === "tree") {
      this.updateTree(dt, up, down);
      this.publishDebug();
      return;
    }

    const upExit = here.find((exit) => exit.dir === "up");
    if (up && upExit) {
      this.entering = upExit;
      this.player.moving = true;
      this.player.anim = 0;
      this.publishDebug();
      return;
    }

    const downExit = here.find((exit) => exit.dir === "down");
    if (!this.exitLocked && down && downExit) {
      this.entering = downExit;
      this.player.moving = true;
      this.player.anim = 0;
      this.publishDebug();
      return;
    }

    const rightExit = here.find((exit) => exit.alsoRight);
    if (!this.exitLocked && right && rightExit) {
      this.entering = rightExit;
      this.player.moving = true;
      this.player.anim = 0;
      this.publishDebug();
      return;
    }

    const back = this.returnStack[this.returnStack.length - 1];
    if (down && this.area.canReturn && back) {
      this.returnStack.pop();
      this.beginFade(back.area, back.x, null);
      this.publishDebug();
      return;
    }

    const axis = this.input.axis();
    this.player.moving = axis !== 0;
    if (this.player.moving) {
      this.player.facing = axis < 0 ? -1 : 1;
      this.player.x = clamp(this.player.x + axis * SPEED * dt, this.area.minX, this.area.maxX);
      this.player.anim = (this.player.anim + dt * 2.4) % 1;
    } else {
      this.player.anim = 0;
    }
    this.player.y = this.feetY();
    this.followCamera(dt);
    this.publishDebug();
  }

  private updateTree(dt: number, upPress: boolean, downPress: boolean): void {
    const top = 78;
    const bottom = this.treeBottom();
    const climbUp = this.input.heldDir("up");
    const climbDown = this.input.heldDir("down");
    this.player.x = 240;
    if (climbUp) {
      this.player.y = Math.max(top, this.player.y - CLIMB_SPEED * dt);
      this.player.moving = true;
      this.player.anim = (this.player.anim + dt * 2.4) % 1;
    } else if (climbDown) {
      this.player.y = Math.min(bottom, this.player.y + CLIMB_SPEED * dt);
      this.player.moving = true;
      this.player.anim = (this.player.anim + dt * 2.4) % 1;
    } else {
      this.player.moving = false;
      this.player.anim = 0;
    }

    if (downPress && this.player.y >= bottom - 2) {
      const exit = this.area.exits[0];
      this.entering = exit;
    } else if (upPress && this.player.y >= bottom - 2) {
      this.player.y = Math.max(top, this.player.y - 8);
    }
    this.followCamera(dt);
  }

  private updateEnter(dt: number): void {
    if (!this.entering) return;
    this.player.moving = true;
    this.player.anim = (this.player.anim + dt * 2.4) % 1;
    const climbing = this.entering.mark === "ladder" || this.entering.mark === "tree";
    if (this.entering.dir === "down" && climbing) this.player.y += ENTER_SPEED * dt;
    else this.player.y -= ENTER_SPEED * dt;

    const done =
      this.entering.dir === "down" && climbing
        ? this.player.y >= this.feetY() + 24
        : this.player.y <= this.feetY() - 28;
    if (!done) return;

    const dest = this.entering.dest;
    const destArea = areaById(dest);
    const arriveX = this.entering.destX ?? destArea.spawnX;
    const arriveY = dest === "tree" ? (destArea.worldH ?? VIEW_H) - 42 : null;
    if (this.area.id === "front" && dest === "porch") {
      this.returnStack.push({ area: "front", x: this.player.x });
    }
    if (this.area.id === "porch" && dest === "inside") {
      this.returnStack.push({ area: "porch", x: PORCH_DOOR_X });
    }
    const top = this.returnStack[this.returnStack.length - 1];
    if (dest === "porch" && top?.area === "porch") this.returnStack.pop();
    this.entering = null;
    this.beginFade(dest, arriveX, arriveY);
  }

  private beginFade(area: AreaId, x: number, y: number | null): void {
    this.fadeMode = "out";
    this.pendingArea = area;
    this.pendingX = x;
    this.pendingY = y;
  }

  private updateFade(dt: number): void {
    if (this.fadeMode === "out") {
      this.fade = Math.min(1, this.fade + FADE_SPEED * dt);
      if (this.fade >= 1 && this.pendingArea && this.pendingX !== null) {
        this.loadArea(this.pendingArea, this.pendingX, this.pendingY);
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
      }
    }
  }

  private loadArea(id: AreaId, x: number, y: number | null): void {
    this.area = areaById(id);
    this.scene = this.sceneFor(id);
    this.player.x = clamp(x, this.area.minX, this.area.maxX);
    this.player.y = y ?? this.feetY();
    this.player.moving = false;
    this.player.anim = 0;
    this.exitLocked = id === "safecloset";
    this.snapCamera();
  }

  private currentExits(): ExitZone[] {
    if (this.area.kind === "tree") {
      return this.player.y >= this.treeBottom() - 2 ? [this.area.exits[0]] : [];
    }
    return exitsAt(this.area, this.player.x);
  }

  private publishDebug(): void {
    const here = this.currentExits();
    const dirs = new Set(here.map((exit) => exit.dir));
    const cue = dirs.has("up") && dirs.has("down") ? "both" : here[0]?.dir ?? (this.area.canReturn ? "down" : null);
    window.__SIDE_STATE__ = {
      area: this.area.id,
      label: roomLabel(this.area, this.player.x),
      x: this.player.x,
      y: this.player.y,
      facing: this.player.facing < 0 ? "left" : "right",
      moving: this.player.moving,
      cameraX: this.cameraX,
      minX: this.area.minX,
      maxX: this.area.maxX,
      worldW: this.area.worldW,
      exit: here[0]?.id ?? null,
      cue,
      fading: this.fadeMode !== "none" || this.entering !== null,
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

    if (this.scene.indoor || this.area.kind === "porch" || this.area.kind === "tree" || this.area.kind === "yard" || this.area.kind === "garage" || this.area.kind === "room" || this.area.kind === "side") {
      ctx.drawImage(this.scene.yard, -Math.round(cam), -Math.round(camY));
    } else if (this.area.kind === "front") {
      const skyX = -Math.round(cam * 0.18);
      const farX = -Math.round(cam * 0.38);
      const worldX = -Math.round(cam);
      ctx.drawImage(this.scene.sky, skyX, 0);
      ctx.drawImage(this.scene.farTrees, farX, 0);
      ctx.drawImage(this.scene.yard, worldX, 0);
      ctx.drawImage(this.scene.sidewalk, worldX, 0);
    } else {
      ctx.drawImage(this.scene.yard, -Math.round(cam), -Math.round(camY));
    }

    drawStickDaniel(
      ctx,
      this.player.x - cam,
      this.player.y - camY,
      this.player.facing,
      this.player.moving,
      this.player.anim,
      this.area.kind === "room3d" ? 3.15 : 1,
    );

    if (this.area.kind === "front") {
      ctx.drawImage(this.scene.foreground, -Math.round(cam * 1.18), 0);
    } else if (this.area.kind === "porch") {
      ctx.drawImage(this.scene.foreground, -Math.round(cam), 0);
    }

    if (this.area.kind !== "front" && this.area.kind !== "porch") {
      ctx.font = "bold 14px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(12,16,10,0.55)";
      ctx.fillRect(VIEW_W / 2 - 120, 8, 240, 20);
      ctx.fillStyle = "#f4f0e4";
      ctx.fillText(roomLabel(this.area, this.player.x), VIEW_W / 2, 22);
    }

    this.drawCue(ctx, cam, camY);

    if (this.fade > 0) {
      ctx.fillStyle = `rgba(8,10,8,${this.fade})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  private drawCue(ctx: CanvasRenderingContext2D, cam: number, camY: number): void {
    if (this.fadeMode !== "none" || this.entering) return;
    const bob = Math.round(Math.sin(this.cueBob * Math.PI * 2) * 2);
    const x = Math.round(this.player.x - cam);
    const here = this.currentExits();
    if (here.length > 0) {
      const y = Math.round(this.player.y - camY - (this.area.kind === "room3d" ? 150 : 52) + bob);
      const up = here.some((exit) => exit.dir === "up");
      const down = here.some((exit) => exit.dir === "down");
      const right = here.some((exit) => exit.alsoRight);
      if (right && down) {
        drawArrow(ctx, x - 12, y, "right");
        drawArrow(ctx, x + 12, y, "down");
      } else if (up && down) {
        drawArrow(ctx, x - 12, y, "up");
        drawArrow(ctx, x + 12, y, "down");
      } else {
        drawArrow(ctx, x, y, up ? "up" : "down");
      }
      return;
    }
    if (this.area.canReturn) {
      drawArrow(ctx, x, Math.round(this.player.y - camY - 52 + bob), "down");
    }
  }

  private feetY(): number {
    if (this.area.kind === "tree") return this.treeBottom();
    return this.area.feetY ?? WALK_Y + 2;
  }

  private treeBottom(): number {
    return (this.area.worldH ?? VIEW_H) - 42;
  }

  private resize = (): void => {
    const stage = this.canvas.parentElement;
    const availW = Math.max(160, (stage?.clientWidth ?? window.innerWidth) - 8);
    const availH = Math.max(120, (stage?.clientHeight ?? window.innerHeight) - 8);
    let scale = Math.min(availW / VIEW_W, availH / VIEW_H);
    if (scale >= 1) scale = Math.max(1, Math.floor(scale));
    this.canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
    this.canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  };
}

function drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, dir: "up" | "down" | "right"): void {
  ctx.fillStyle = "rgba(12,16,10,0.7)";
  ctx.fillRect(x - 8, y - 8, 16, 16);
  ctx.fillStyle = "#f4f0e4";
  if (dir === "right") {
    ctx.fillRect(x - 6, y - 1, 8, 3);
    ctx.fillRect(x + 1, y - 4, 2, 9);
    ctx.fillRect(x + 3, y - 3, 2, 7);
    ctx.fillRect(x + 5, y - 2, 2, 5);
    ctx.fillRect(x + 7, y - 1, 1, 3);
  } else if (dir === "up") {
    ctx.fillRect(x - 1, y - 2, 3, 8);
    ctx.fillRect(x - 4, y - 2, 9, 2);
    ctx.fillRect(x - 3, y - 4, 7, 2);
    ctx.fillRect(x - 2, y - 6, 5, 2);
    ctx.fillRect(x - 1, y - 7, 3, 1);
  } else {
    ctx.fillRect(x - 1, y - 6, 3, 8);
    ctx.fillRect(x - 4, y + 1, 9, 2);
    ctx.fillRect(x - 3, y + 3, 7, 2);
    ctx.fillRect(x - 2, y + 5, 5, 2);
    ctx.fillRect(x - 1, y + 7, 3, 1);
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
