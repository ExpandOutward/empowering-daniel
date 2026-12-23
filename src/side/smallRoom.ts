import { ctx2d, makeCanvas } from "../pixel";
import { VIEW_H, VIEW_W } from "./scene";

let background: HTMLCanvasElement | null = null;

export function loadSmallRoomBackground(): Promise<void> {
  if (background) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = makeCanvas(VIEW_W, VIEW_H);
      const ctx = ctx2d(canvas);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0, VIEW_W, VIEW_H);
      background = canvas;
      resolve();
    };
    image.onerror = () => reject(new Error("Small room art failed to load"));
    image.src = new URL("./small-room.png", document.baseURI).href;
  });
}

export function buildSmallSafeRoom(): HTMLCanvasElement {
  if (!background) {
    throw new Error("Small room art is not loaded");
  }
  return background;
}
