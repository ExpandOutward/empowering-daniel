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
  bedroomWindowUp: HTMLCanvasElement;
  bedroomWindowUpMask: HTMLCanvasElement;
  bedroomWindowDown: HTMLCanvasElement;
  bedroomWindowDownMask: HTMLCanvasElement;
  bedroomWindowEast: HTMLCanvasElement;
  bedroomWindowEastMask: HTMLCanvasElement;
  bedroomDoorWest: HTMLCanvasElement;
  bedroomDoorRear: HTMLCanvasElement;
  hall: HTMLCanvasElement;
  hallDoorRear: HTMLCanvasElement;
  hallDoorEast: HTMLCanvasElement;
  skyMirrored: HTMLCanvasElement;
}

let art: LoadedArt | null = null;
let background: HTMLCanvasElement | null = null;
let bedroom1Background: HTMLCanvasElement | null = null;
let bedroom2Background: HTMLCanvasElement | null = null;
let hallBackground: HTMLCanvasElement | null = null;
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
    loadImage("bedroom1/window-blinds-up-rear.png"),
    loadImage("bedroom1/window-blinds-up-rear-glass-mask.png"),
    loadImage("bedroom1/window-blinds-down-rear.png"),
    loadImage("bedroom1/window-blinds-down-rear-glass-mask.png"),
    loadImage("bedroom1/window-east-mirrored.png"),
    loadImage("bedroom1/window-east-mirrored-glass-mask.png"),
    loadImage("bedroom1/door-west.png"),
    loadImage("bedroom2/door-rear.png"),
    loadImage("hall.png"),
    loadImage("hall/door-rear.png"),
    loadImage("hall/hallway-east-door.png"),
  ]).then(([room, sky, windowArt, doorRear, doorEast, chest, desk, basket, bookshelf, letter, letterIcon, keyIcon, bedroom, bedroomWindowUp, bedroomWindowUpMask, bedroomWindowDown, bedroomWindowDownMask, bedroomWindowEast, bedroomWindowEastMask, bedroomDoorWest, bedroomDoorRear, hall, hallDoorRear, hallDoorEast]) => {
    art = {
      room,
      sky,
      window: windowArt,
      doorRear,
      doorEast,
      chest,
      desk,
      basket,
      bookshelf,
      letter,
      letterIcon,
      keyIcon,
      bedroom,
      bedroomWindowUp,
      bedroomWindowUpMask,
      bedroomWindowDown,
      bedroomWindowDownMask,
      bedroomWindowEast,
      bedroomWindowEastMask,
      bedroomDoorWest,
      bedroomDoorRear,
      hall,
      hallDoorRear,
      hallDoorEast,
      skyMirrored: mirrorX(sky),
    };
  });
}

function requireArt(): LoadedArt {
  if (!art) throw new Error("Safe Room art is not loaded");
  return art;
}

function mirrorX(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = makeCanvas(source.width, source.height);
  const ctx = ctx2d(canvas);
  ctx.imageSmoothingEnabled = false;
  ctx.translate(source.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(source, 0, 0);
  return canvas;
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

export function buildBedroom2(): HTMLCanvasElement {
  if (bedroom2Background) return bedroom2Background;
  const loaded = requireArt();
  const canvas = makeCanvas(loaded.bedroom.width, loaded.bedroom.height);
  const ctx = ctx2d(canvas);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(loaded.bedroom, 0, 0);
  drawEastWindow(ctx, loaded);
  ctx.drawImage(loaded.bedroomDoorRear, 124, 102);
  bedroom2Background = canvas;
  return canvas;
}

export function buildHall(): HTMLCanvasElement {
  if (hallBackground) return hallBackground;
  const loaded = requireArt();
  const canvas = makeCanvas(loaded.hall.width, loaded.hall.height);
  const ctx = ctx2d(canvas);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(loaded.hall, 0, 0);
  ctx.drawImage(loaded.hallDoorRear, 285, 120);
  ctx.drawImage(loaded.hallDoorEast, 556, 103);
  hallBackground = canvas;
  return canvas;
}

function maskToAlpha(mask: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = makeCanvas(mask.width, mask.height);
  const ctx = ctx2d(canvas);
  ctx.drawImage(mask, 0, 0);
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const glass = pixels.data[i];
    pixels.data[i] = 255;
    pixels.data[i + 1] = 255;
    pixels.data[i + 2] = 255;
    pixels.data[i + 3] = glass;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function drawMaskedSky(
  ctx: CanvasRenderingContext2D,
  sky: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const layer = makeCanvas(w, h);
  const layerCtx = ctx2d(layer);
  // Sky is a photo-like daylight plate; smooth scaling matches the approved mockup.
  layerCtx.imageSmoothingEnabled = true;
  layerCtx.imageSmoothingQuality = "high";
  layerCtx.drawImage(sky, 0, 0, w, h);
  layerCtx.imageSmoothingEnabled = false;
  layerCtx.globalCompositeOperation = "destination-in";
  if (mask.width === w && mask.height === h) {
    layerCtx.drawImage(maskToAlpha(mask), 0, 0);
  } else {
    layerCtx.imageSmoothingEnabled = true;
    layerCtx.imageSmoothingQuality = "high";
    layerCtx.drawImage(maskToAlpha(mask), 0, 0, w, h);
    layerCtx.imageSmoothingEnabled = false;
  }
  ctx.drawImage(layer, x, y);
}

function drawEastWindow(ctx: CanvasRenderingContext2D, loaded: LoadedArt): void {
  const w = 49;
  const h = 96;
  drawMaskedSky(ctx, loaded.skyMirrored, loaded.bedroomWindowEastMask, 590, 101, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(loaded.bedroomWindowEast, 590, 101, w, h);
  ctx.imageSmoothingEnabled = false;
}

export function buildBedroom1(): HTMLCanvasElement {
  if (bedroom1Background) return bedroom1Background;
  const loaded = requireArt();
  const canvas = makeCanvas(loaded.bedroom.width, loaded.bedroom.height);
  const ctx = ctx2d(canvas);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(loaded.bedroom, 0, 0);
  drawMaskedSky(ctx, loaded.sky, loaded.bedroomWindowUpMask, 252, 112, loaded.bedroomWindowUp.width, loaded.bedroomWindowUp.height);
  ctx.drawImage(loaded.bedroomWindowUp, 252, 112);
  drawMaskedSky(ctx, loaded.sky, loaded.bedroomWindowDownMask, 344, 112, loaded.bedroomWindowDown.width, loaded.bedroomWindowDown.height);
  ctx.drawImage(loaded.bedroomWindowDown, 344, 112);
  drawEastWindow(ctx, loaded);
  ctx.drawImage(loaded.bedroomDoorWest, 8, 98);
  bedroom1Background = canvas;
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
