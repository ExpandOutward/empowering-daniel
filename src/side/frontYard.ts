import { ctx2d, makeCanvas } from "../pixel";

let background: HTMLCanvasElement | null = null;

export function loadFrontYardBackground(): Promise<void> {
  if (background) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = makeCanvas(image.naturalWidth, image.naturalHeight);
      const ctx = ctx2d(canvas);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0);
      background = canvas;
      resolve();
    };
    image.onerror = () => reject(new Error("Front yard art failed to load"));
    image.src = new URL("./level-1-matt/front-yard.png", document.baseURI).href;
  });
}

export function buildFrontYard(): HTMLCanvasElement {
  if (!background) {
    throw new Error("Front yard art is not loaded");
  }
  return background;
}
