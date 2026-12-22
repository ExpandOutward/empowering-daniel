import "./style.css";
import { Game } from "./game";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const dpad = document.querySelector<HTMLElement>("#dpad");

if (!canvas) {
  throw new Error("Game canvas missing");
}

const game = new Game(canvas, dpad);
game.start();

declare global {
  interface Window {
    __EMPOWERING_DANIEL__?: { ready: true };
    __DANIEL_STATE__?: { x: number; y: number; facing: string; moving: boolean };
  }
}

window.__EMPOWERING_DANIEL__ = { ready: true };
