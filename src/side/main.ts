import "./style.css";
import { SideGame } from "./game";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const pad = document.querySelector<HTMLElement>("#walk-pad");

if (!canvas) {
  throw new Error("Game canvas missing");
}

const game = new SideGame(canvas, pad);
game.start();

declare global {
  interface Window {
    __EMPOWERING_DANIEL_SIDE__?: { ready: true };
    __SIDE_STATE__?: { x: number; facing: string; moving: boolean; cameraX: number };
  }
}

window.__EMPOWERING_DANIEL_SIDE__ = { ready: true };
