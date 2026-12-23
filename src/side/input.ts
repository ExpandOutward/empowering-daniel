const LEFT_KEYS = new Set(["ArrowLeft", "KeyA", "a", "A"]);
const RIGHT_KEYS = new Set(["ArrowRight", "KeyD", "d", "D"]);
const UP_KEYS = new Set(["ArrowUp", "KeyW", "w", "W"]);
const DOWN_KEYS = new Set(["ArrowDown", "KeyS", "s", "S"]);

export class SideInput {
  private keys = new Set<string>();
  private pad = 0;
  private held = new Set<string>();
  private pressed = new Set<string>();

  constructor(pad: HTMLElement | null) {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);

    if (!pad) return;
    const buttons = [...pad.querySelectorAll<HTMLButtonElement>("button[data-dir]")];
    for (const button of buttons) {
      const dir = button.dataset.dir;
      if (!dir) continue;
      const press = (event: Event) => {
        event.preventDefault();
        if (!this.held.has(dir)) this.pressed.add(dir);
        this.held.add(dir);
        button.classList.add("active");
        this.syncPad();
      };
      const release = (event: Event) => {
        event.preventDefault();
        this.held.delete(dir);
        button.classList.remove("active");
        this.syncPad();
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointerleave", release);
      button.addEventListener("pointercancel", release);
    }
  }

  axis(): number {
    let x = this.pad;
    for (const key of this.keys) {
      if (LEFT_KEYS.has(key)) x -= 1;
      if (RIGHT_KEYS.has(key)) x += 1;
    }
    return Math.max(-1, Math.min(1, x));
  }

  takePress(dir: "up" | "down" | "right"): boolean {
    if (!this.pressed.has(dir)) return false;
    this.pressed.delete(dir);
    return true;
  }

  anyHeld(): boolean {
    return this.held.size > 0 || this.keys.size > 0 || this.pad !== 0;
  }

  heldDir(dir: "up" | "down"): boolean {
    if (this.held.has(dir)) return true;
    const keys = dir === "up" ? UP_KEYS : DOWN_KEYS;
    for (const key of this.keys) {
      if (keys.has(key)) return true;
    }
    return false;
  }

  private syncPad(): void {
    let x = 0;
    if (this.held.has("left")) x -= 1;
    if (this.held.has("right")) x += 1;
    this.pad = x;
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    const walk =
      LEFT_KEYS.has(event.code) ||
      RIGHT_KEYS.has(event.code) ||
      LEFT_KEYS.has(event.key) ||
      RIGHT_KEYS.has(event.key);
    const up = UP_KEYS.has(event.code) || UP_KEYS.has(event.key);
    const down = DOWN_KEYS.has(event.code) || DOWN_KEYS.has(event.key);
    if (walk || up || down) {
      event.preventDefault();
      this.keys.add(event.code);
      this.keys.add(event.key);
      if (up && !event.repeat) this.pressed.add("up");
      if (down && !event.repeat) this.pressed.add("down");
      const right = RIGHT_KEYS.has(event.code) || RIGHT_KEYS.has(event.key);
      if (right && !event.repeat) this.pressed.add("right");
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
    this.pad = 0;
  };
}
