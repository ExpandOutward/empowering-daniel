import { ctx2d, makeCanvas } from "../pixel";
import { VIEW_H, VIEW_W } from "./scene";

export interface SafeRoomProp {
  image: HTMLCanvasElement;
  x: number;
  y: number;
  frontY: number;
}

interface LoadedArt {
  room: HTMLCanvasElement;
  sky: HTMLCanvasElement;
  window: HTMLCanvasElement;
  doorRear: HTMLCanvasElement;
  doorEast: HTMLCanvasElement;
  chest: HTMLCanvasElement;
  desk: HTMLCanvasElement;
  basket: HTMLCanvasElement;
  bookshelf: HTMLCanvasElement;
  letter: HTMLCanvasElement;
  letterIcon: HTMLCanvasElement;
  keyIcon: HTMLCanvasElement;
  bedroom: HTMLCanvasElement;
}

let art: LoadedArt | null = null;
let background: HTMLCanvasElement | null = null;
let bedroomBackground: HTMLCanvasElement | null = null;
let props: SafeRoomProp[] | null = null;

function loadImage(file: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = makeCanvas(image.naturalWidth, image.naturalHeight);
      const ctx = ctx2d(canvas);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0);
      resolve(canvas);
    };
    image.onerror = () => reject(new Error(`Safe Room art failed to load: ${file}`));
    image.src = new URL(`./level-1-matt/${file}`, document.baseURI).href;
  });
}

export function loadSafeRoomArt(): Promise<void> {
  if (art) return Promise.resolve();
  return Promise.all([
    loadImage("safe-room.png"),
    loadImage("saferoom/window-sky.png"),
    loadImage("saferoom/window-blinds-up-west.png"),
    loadImage("saferoom/door-rear.png"),
    loadImage("saferoom/door-east.png"),
    loadImage("saferoom/chest-rear.png"),
    loadImage("saferoom/desk-west-wall.png"),
    loadImage("saferoom/waste-basket.png"),
    loadImage("saferoom/bookshelf-rear.png"),
    loadImage("saferoom/letter.png"),
    loadImage("saferoom/letter-icon.png"),
    loadImage("saferoom/key-icon.png"),
    loadImage("bedroom1.png"),
  ]).then(([room, sky, windowArt, doorRear, doorEast, chest, desk, basket, bookshelf, letter, letterIcon, keyIcon, bedroom]) => {
    art = { room, sky, window: windowArt, doorRear, doorEast, chest, desk, basket, bookshelf, letter, letterIcon, keyIcon, bedroom };
  });
}

function requireArt(): LoadedArt {
  if (!art) throw new Error("Safe Room art is not loaded");
  return art;
}

export function buildSafeRoom(): HTMLCanvasElement {
  if (background) return background;
  const loaded = requireArt();
  const canvas = makeCanvas(VIEW_W, VIEW_H);
  const ctx = ctx2d(canvas);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(loaded.room, 0, 0);
  ctx.drawImage(loaded.sky, 42, 72);
  ctx.drawImage(loaded.window, 42, 72);
  ctx.drawImage(loaded.doorRear, 306, 95);
  ctx.drawImage(loaded.doorEast, 428, 88);
  background = canvas;
  return canvas;
}

export function buildBedroom1(): HTMLCanvasElement {
  if (bedroomBackground) return bedroomBackground;
  const loaded = requireArt();
  const canvas = makeCanvas(loaded.bedroom.width, loaded.bedroom.height);
  const ctx = ctx2d(canvas);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(loaded.bedroom, 0, 0);
  bedroomBackground = canvas;
  return canvas;
}

export function safeRoomProps(): readonly SafeRoomProp[] {
  if (props) return props;
  const loaded = requireArt();
  props = [
    { image: loaded.chest, x: 238, y: 153, frontY: 190 },
    { image: loaded.bookshelf, x: 146, y: 87, frontY: 193 },
    { image: loaded.desk, x: 20, y: 170, frontY: 240 },
    { image: loaded.basket, x: 38, y: 234, frontY: 265 },
  ];
  return props;
}

export function safeRoomLetter(): { image: HTMLCanvasElement; x: number; y: number } {
  return { image: requireArt().letter, x: 210, y: 118 };
}

export function objectIcon(path: string): HTMLCanvasElement | null {
  if (path === "level-1-matt/saferoom/letter-icon.png") return requireArt().letterIcon;
  if (path === "level-1-matt/saferoom/key-icon.png") return requireArt().keyIcon;
  return null;
}
