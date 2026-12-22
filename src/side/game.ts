import { ctx2d } from "../pixel";
import { SideInput } from "./input";
import {
  HOUSE,
  VIEW_H,
  VIEW_W,
  WALK_Y,
  WORLD_W,
  buildScene,
  drawStickDaniel,
  type Scene,
} from "./scene";

const SPEED = 78;
const SPAWN_X = HOUSE.x + 118;

interface Player {
  x: number;
  facing: 1 | -1;
  moving: boolean;
  anim: number;
}

export class SideGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scene: Scene;
  private readonly input: SideInput;
  private player: Player;
  private cameraX = 0;
  private last = 0;
  private running = false;

  constructor(canvas: HTMLCanvasElement, pad: HTMLElement | null) {
    this.canvas = canvas;
    this.ctx = ctx2d(canvas);
    this.scene = buildScene();
    this.input = new SideInput(pad);
    this.player = { x: SPAWN_X, facing: 1, moving: false, anim: 0 };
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
    this.player.moving = axis !== 0;
    if (this.player.moving) {
      this.player.facing = axis < 0 ? -1 : 1;
      this.player.x = clamp(this.player.x + axis * SPEED * dt, 36, WORLD_W - 36);
      this.player.anim = (this.player.anim + dt * 2.4) % 1;
    } else {
      this.player.anim = 0;
    }
    this.followCamera(dt);
    this.publishDebug();
  }

  private publishDebug(): void {
    window.__SIDE_STATE__ = {
      x: this.player.x,
      facing: this.player.facing < 0 ? "left" : "right",
      moving: this.player.moving,
      cameraX: this.cameraX,
    };
  }

  private followCamera(dt: number): void {
    const target = clamp(this.player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    const t = 1 - Math.exp(-10 * dt);
    this.cameraX += (target - this.cameraX) * t;
  }

  private snapCamera(): void {
    this.cameraX = clamp(this.player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
  }

  private draw(): void {
    const ctx = this.ctx;
    const cam = this.cameraX;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    const skyX = -Math.round(cam * 0.18);
    const farX = -Math.round(cam * 0.38);
    const worldX = -Math.round(cam);
    const walkX = -Math.round(cam);
    const fgX = -Math.round(cam * 1.18);

    ctx.drawImage(this.scene.sky, skyX, 0);
    ctx.drawImage(this.scene.farTrees, farX, 0);
    ctx.drawImage(this.scene.yard, worldX, 0);
    ctx.drawImage(this.scene.sidewalk, walkX, 0);

    drawStickDaniel(ctx, this.player.x - cam, WALK_Y + 2, this.player.facing, this.player.moving, this.player.anim);

    ctx.drawImage(this.scene.foreground, fgX, 0);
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
