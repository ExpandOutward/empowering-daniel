import { Input } from "./input";
import { ctx2d } from "./pixel";
import { buildSprites, type Facing, type SpriteBank } from "./sprites";
import {
  VIEW_H,
  VIEW_W,
  WORLD_H,
  WORLD_W,
  LAYOUT,
  blocked,
  buildWorld,
  drawTreeCanopy,
  drawWorldObjects,
  type Rect,
  type World,
} from "./world";

const SPEED = 96;
const PLAYER_W = 14;
const PLAYER_H = 11;
const SPRITE_W = 23;
const SPRITE_H = 26;

interface Player {
  x: number;
  y: number;
  facing: Facing;
  moving: boolean;
  anim: number;
}

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sprites: SpriteBank;
  private readonly world: World;
  private readonly input: Input;
  private player: Player;
  private cameraX = 0;
  private cameraY = 0;
  private last = 0;
  private running = false;

  constructor(canvas: HTMLCanvasElement, dpad: HTMLElement | null) {
    this.canvas = canvas;
    this.ctx = ctx2d(canvas);
    this.sprites = buildSprites();
    this.world = buildWorld(this.sprites);
    this.input = new Input(dpad);
    this.player = {
      x: this.world.spawn.x,
      y: this.world.spawn.y,
      facing: "right",
      moving: false,
      anim: 0,
    };
    this.publishDebug();
    this.snapCamera();
    this.resize();
    window.addEventListener("resize", this.resize);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.frame);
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
    const axis = this.input.axis();
    this.player.moving = axis.x !== 0 || axis.y !== 0;
    if (this.player.moving) {
      if (Math.abs(axis.x) > Math.abs(axis.y)) {
        this.player.facing = axis.x < 0 ? "left" : "right";
      } else if (axis.y !== 0) {
        this.player.facing = axis.y < 0 ? "up" : "down";
      }
      this.tryMove(axis.x * SPEED * dt, axis.y * SPEED * dt);
      this.player.anim += dt * 8;
    } else {
      this.player.anim = 0;
    }
    this.followCamera(dt);
    this.publishDebug();
  }

  private publishDebug(): void {
    window.__DANIEL_STATE__ = {
      x: this.player.x,
      y: this.player.y,
      facing: this.player.facing,
      moving: this.player.moving,
    };
  }

  private feetBox(x: number, y: number): Rect {
    return {
      x: x - PLAYER_W / 2,
      y: y - PLAYER_H,
      w: PLAYER_W,
      h: PLAYER_H,
    };
  }

  private tryMove(dx: number, dy: number): void {
    const nextX = this.player.x + dx;
    if (!blocked(this.world.solids, this.feetBox(nextX, this.player.y))) {
      this.player.x = nextX;
    }
    const nextY = this.player.y + dy;
    if (!blocked(this.world.solids, this.feetBox(this.player.x, nextY))) {
      this.player.y = nextY;
    }
  }

  private followCamera(dt: number): void {
    const targetX = clamp(this.player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    const targetY = clamp(this.player.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
    const t = 1 - Math.exp(-10 * dt);
    this.cameraX += (targetX - this.cameraX) * t;
    this.cameraY += (targetY - this.cameraY) * t;
  }

  private snapCamera(): void {
    this.cameraX = clamp(this.player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    this.cameraY = clamp(this.player.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
  }

  private draw(): void {
    const ctx = this.ctx;
    const camX = Math.round(this.cameraX);
    const camY = Math.round(this.cameraY);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.drawImage(this.world.ground, -camX, -camY);

    drawWorldObjects(ctx, this.sprites, camX, camY);

    const frames = this.sprites.daniel[this.player.facing];
    const frame = this.player.moving ? 1 + (Math.floor(this.player.anim) % 2) : 0;
    const sprite = frames[frame] ?? frames[0];
    const sx = Math.round(this.player.x - SPRITE_W / 2 - camX);
    const sy = Math.round(this.player.y - SPRITE_H - camY);

    // Y-sort the backyard tree canopy so Daniel can walk behind it.
    if (this.player.y < LAYOUT.tree.y + LAYOUT.tree.h) {
      ctx.drawImage(sprite, sx, sy);
      drawTreeCanopy(ctx, this.sprites, camX, camY);
    } else {
      drawTreeCanopy(ctx, this.sprites, camX, camY);
      ctx.drawImage(sprite, sx, sy);
    }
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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
