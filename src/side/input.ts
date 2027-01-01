const LEFT_KEYS = new Set(["ArrowLeft", "KeyA", "a", "A"]);
const RIGHT_KEYS = new Set(["ArrowRight", "KeyD", "d", "D"]);
const UP_KEYS = new Set(["ArrowUp", "KeyW", "w", "W"]);
const DOWN_KEYS = new Set(["ArrowDown", "KeyS", "s", "S"]);
const ACTION_KEYS = new Set(["Space", " ", "KeyE", "e", "E"]);
const DEFEND_KEYS = new Set(["ShiftLeft", "ShiftRight", "Shift", "KeyF", "f", "F"]);
const PAUSE_KEYS = new Set(["Escape", "Esc", "KeyP", "p", "P"]);
const PAD_DIRS = ["up", "down", "left", "right"] as const;
const DIR_PARTS: Record<string, readonly string[]> = {
  up: ["up"],
  down: ["down"],
  left: ["left"],
  right: ["right"],
  "up-left": ["up", "left"],
  "up-right": ["up", "right"],
  "down-left": ["down", "left"],
  "down-right": ["down", "right"],
};

export class SideInput {
  private keys = new Set<string>();
  private padX = 0;
  private padY = 0;
  private held = new Set<string>();
  private pressed = new Set<string>();
  private movePad: HTMLElement | null = null;
  private dpadPointer: number | null = null;
  private dpadDir: string | null = null;
  private menuSteps: { x: number; y: number }[] = [];

  constructor(pad: HTMLElement | null) {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);

    if (!pad) return;
    this.movePad = pad.querySelector<HTMLElement>("#move-pad");
    if (this.movePad) {
      this.movePad.addEventListener("pointerdown", this.onDpadDown);
      this.movePad.addEventListener("pointermove", this.onDpadMove);
      this.movePad.addEventListener("pointerup", this.onDpadUp);
      this.movePad.addEventListener("pointercancel", this.onDpadUp);
    }

    for (const button of pad.querySelectorAll<HTMLButtonElement>("button[data-act]")) {
      const id = button.dataset.act;
      if (!id) continue;
      const press = (event: Event) => {
        event.preventDefault();
        if (!this.held.has(id)) this.pressed.add(id);
        this.held.add(id);
        button.classList.add("active");
      };
      const release = (event: Event) => {
        event.preventDefault();
        this.held.delete(id);
        button.classList.remove("active");
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointerleave", release);
      button.addEventListener("pointercancel", release);
    }
  }

  axis(): { x: number; y: number } {
    let x = this.padX;
    let y = this.padY;
    for (const key of this.keys) {
      if (LEFT_KEYS.has(key)) x -= 1;
      if (RIGHT_KEYS.has(key)) x += 1;
      if (UP_KEYS.has(key)) y -= 1;
      if (DOWN_KEYS.has(key)) y += 1;
    }
    return {
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
    };
  }

  takePress(action: "action" | "defend" | "pause"): boolean {
    if (!this.pressed.has(action)) return false;
    this.pressed.delete(action);
    return true;
  }

  pressPause(): void {
    this.pressed.add("pause");
  }

  takeMenuStep(): { x: number; y: number } | null {
    return this.menuSteps.shift() ?? null;
  }

  clearMenuSteps(): void {
    this.menuSteps.length = 0;
  }

  heldDir(dir: "up" | "down"): boolean {
    if (this.held.has(dir)) return true;
    const keys = dir === "up" ? UP_KEYS : DOWN_KEYS;
    for (const key of this.keys) {
      if (keys.has(key)) return true;
    }
    return false;
  }

  private onDpadDown = (event: PointerEvent): void => {
    if (this.dpadPointer !== null) return;
    event.preventDefault();
    this.dpadPointer = event.pointerId;
    this.movePad?.setPointerCapture(event.pointerId);
    this.setDpadFromPoint(event.clientX, event.clientY);
  };

  private onDpadMove = (event: PointerEvent): void => {
    if (event.pointerId !== this.dpadPointer) return;
    event.preventDefault();
    this.setDpadFromPoint(event.clientX, event.clientY);
  };

  private onDpadUp = (event: PointerEvent): void => {
    if (event.pointerId !== this.dpadPointer) return;
    event.preventDefault();
    this.dpadPointer = null;
    this.setDpadDir(null);
  };

  private setDpadFromPoint(x: number, y: number): void {
    const pad = this.movePad;
    if (!pad) return;
    const box = pad.getBoundingClientRect();
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) {
      this.setDpadDir(null);
      return;
    }
    const hit = document.elementFromPoint(x, y);
    const button = hit?.closest<HTMLButtonElement>("button[data-dir]");
    const dir = button && pad.contains(button) ? (button.dataset.dir ?? null) : null;
    this.setDpadDir(dir);
  }

  private setDpadDir(dir: string | null): void {
    if (dir === this.dpadDir) return;
    this.dpadDir = dir;
    for (const part of PAD_DIRS) this.held.delete(part);
    const pad = this.movePad;
    if (pad) {
      for (const button of pad.querySelectorAll("button[data-dir]")) {
        button.classList.toggle("active", button.getAttribute("data-dir") === dir);
      }
    }
    if (dir) {
      for (const part of DIR_PARTS[dir] ?? []) this.held.add(part);
      this.queueMenuStep(dir);
    }
    this.syncPad();
  }

  private queueMenuStep(dir: string): void {
    const parts = DIR_PARTS[dir] ?? [];
    let x = 0;
    let y = 0;
    if (parts.includes("left")) x -= 1;
    if (parts.includes("right")) x += 1;
    if (parts.includes("up")) y -= 1;
    if (parts.includes("down")) y += 1;
    if (x !== 0 || y !== 0) this.menuSteps.push({ x, y });
  }

  private syncPad(): void {
    let x = 0;
    let y = 0;
    if (this.held.has("left")) x -= 1;
    if (this.held.has("right")) x += 1;
    if (this.held.has("up")) y -= 1;
    if (this.held.has("down")) y += 1;
    this.padX = x;
    this.padY = y;
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    const move =
      LEFT_KEYS.has(event.code) ||
      RIGHT_KEYS.has(event.code) ||
      UP_KEYS.has(event.code) ||
      DOWN_KEYS.has(event.code) ||
      LEFT_KEYS.has(event.key) ||
      RIGHT_KEYS.has(event.key) ||
      UP_KEYS.has(event.key) ||
      DOWN_KEYS.has(event.key);
    const action = ACTION_KEYS.has(event.code) || ACTION_KEYS.has(event.key);
    const defend = DEFEND_KEYS.has(event.code) || DEFEND_KEYS.has(event.key);
    const pause = PAUSE_KEYS.has(event.code) || PAUSE_KEYS.has(event.key);
    if (!move && !action && !defend && !pause) return;
    event.preventDefault();
    if (pause) {
      if (!event.repeat) this.pressed.add("pause");
      return;
    }
    this.keys.add(event.code);
    this.keys.add(event.key);
    if (action && !event.repeat) this.pressed.add("action");
    if (defend && !event.repeat) this.pressed.add("defend");
    if (move && !event.repeat) {
      let x = 0;
      let y = 0;
      if (LEFT_KEYS.has(event.code) || LEFT_KEYS.has(event.key)) x -= 1;
      if (RIGHT_KEYS.has(event.code) || RIGHT_KEYS.has(event.key)) x += 1;
      if (UP_KEYS.has(event.code) || UP_KEYS.has(event.key)) y -= 1;
      if (DOWN_KEYS.has(event.code) || DOWN_KEYS.has(event.key)) y += 1;
      if (x !== 0 || y !== 0) this.menuSteps.push({ x, y });
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
    this.keys.delete(event.key);
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.held.clear();
    this.pressed.clear();
    this.padX = 0;
    this.padY = 0;
    this.dpadPointer = null;
    this.menuSteps.length = 0;
    this.setDpadDir(null);
  };
}
