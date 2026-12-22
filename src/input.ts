export interface InputState {
  x: number;
  y: number;
}

const KEY_X: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  KeyA: -1,
  KeyD: 1,
  a: -1,
  d: 1,
  A: -1,
  D: 1,
};

const KEY_Y: Record<string, number> = {
  ArrowUp: -1,
  ArrowDown: 1,
  KeyW: -1,
  KeyS: 1,
  w: -1,
  s: 1,
  W: -1,
  S: 1,
};

export class Input {
  private keys = new Set<string>();
  private pad = { x: 0, y: 0 };
  private heldDirs = new Set<string>();

  constructor(dpad: HTMLElement | null) {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);

    if (dpad) {
      const buttons = [...dpad.querySelectorAll<HTMLButtonElement>("button[data-dir]")];
      for (const button of buttons) {
        const dir = button.dataset.dir;
        if (!dir) continue;
        const press = (event: Event) => {
          event.preventDefault();
          this.heldDirs.add(dir);
          button.classList.add("active");
          this.syncPad();
        };
        const release = (event: Event) => {
          event.preventDefault();
          this.heldDirs.delete(dir);
          button.classList.remove("active");
          this.syncPad();
        };
        button.addEventListener("pointerdown", press);
        button.addEventListener("pointerup", release);
        button.addEventListener("pointerleave", release);
        button.addEventListener("pointercancel", release);
      }
    }
  }

  axis(): InputState {
    let x = this.pad.x;
    let y = this.pad.y;
    for (const key of this.keys) {
      x += KEY_X[key] ?? 0;
      y += KEY_Y[key] ?? 0;
    }
    x = Math.max(-1, Math.min(1, x));
    y = Math.max(-1, Math.min(1, y));
    if (x !== 0 && y !== 0) {
      const inv = Math.SQRT1_2;
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  private syncPad(): void {
    let x = 0;
    let y = 0;
    if (this.heldDirs.has("left")) x -= 1;
    if (this.heldDirs.has("right")) x += 1;
    if (this.heldDirs.has("up")) y -= 1;
    if (this.heldDirs.has("down")) y += 1;
    this.pad.x = x;
    this.pad.y = y;
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) {
      if (KEY_X[event.code] || KEY_Y[event.code] || KEY_X[event.key] || KEY_Y[event.key]) {
        event.preventDefault();
      }
      return;
    }
    if (KEY_X[event.code] || KEY_Y[event.code] || KEY_X[event.key] || KEY_Y[event.key]) {
      event.preventDefault();
      this.keys.add(event.code);
      this.keys.add(event.key);
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
    this.keys.delete(event.key);
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.heldDirs.clear();
    this.pad.x = 0;
    this.pad.y = 0;
  };
}
