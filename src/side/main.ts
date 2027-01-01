import "./style.css";
import { loadBackYardBackground } from "./backYard";
import { loadDanielSprite } from "./danielSprite";
import { loadFrontYardBackground } from "./frontYard";
import { loadGarageBackground } from "./garage";
import { SideGame } from "./game";
import { loadSafeRoomArt } from "./safeRoom";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const pad = document.querySelector<HTMLElement>("#walk-pad");

if (!canvas) {
  throw new Error("Game canvas missing");
}

void Promise.all([loadFrontYardBackground(), loadBackYardBackground(), loadGarageBackground(), loadSafeRoomArt(), loadDanielSprite()]).then(() => {
  const game = new SideGame(canvas, pad);
  game.start();
});

declare global {
  interface Window {
    __EMPOWERING_DANIEL_SIDE__?: { ready: true };
    __SIDE_STATE__?: {
      area: string;
      label: string;
      x: number;
      y: number;
      facing: string;
      moving: boolean;
      cameraX: number;
      minX: number;
      maxX: number;
      worldW: number;
      exit: string | null;
      cue: "action" | null;
      prompt: string | null;
      fading: boolean;
      paused: boolean;
      pauseRow: number;
      pauseCol: number;
      pauseLabel: string | null;
      message: string | null;
      page: string | null;
    };
  }
}

window.__EMPOWERING_DANIEL_SIDE__ = { ready: true };
