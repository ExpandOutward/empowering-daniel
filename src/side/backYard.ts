import { ctx2d, makeCanvas } from "../pixel";

let background: HTMLCanvasElement | null = null;
let treeForeground: HTMLCanvasElement | null = null;

function loadImage(src: string, errorMessage: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = makeCanvas(image.naturalWidth, image.naturalHeight);
      const ctx = ctx2d(canvas);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0);
      resolve(canvas);
    };
    image.onerror = () => reject(new Error(errorMessage));
    image.src = src;
  });
}

export function loadBackYardBackground(): Promise<void> {
  if (background && treeForeground) return Promise.resolve();
  const backgroundSrc = new URL("./level-1-matt/back-yard.png", document.baseURI).href;
  const treeSrc = new URL("./level-1-matt/back-yard-tree-fg.png", document.baseURI).href;
  return Promise.all([
    background ? Promise.resolve(background) : loadImage(backgroundSrc, "Back yard art failed to load"),
    treeForeground ? Promise.resolve(treeForeground) : loadImage(treeSrc, "Back yard tree art failed to load"),
  ]).then(([yard, tree]) => {
    background = yard;
    treeForeground = tree;
  });
}

export function buildBackYard(): HTMLCanvasElement {
  if (!background) {
    throw new Error("Back yard art is not loaded");
  }
  return background;
}

export function buildBackYardTreeForeground(): HTMLCanvasElement {
  if (!treeForeground) {
    throw new Error("Back yard tree art is not loaded");
  }
  return treeForeground;
}
