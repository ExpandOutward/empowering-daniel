const LEFT_KEYS = new Set(["ArrowLeft", "KeyA", "a", "A"]);
const RIGHT_KEYS = new Set(["ArrowRight", "KeyD", "d", "D"]);
const UP_KEYS = new Set(["ArrowUp", "KeyW", "w", "W"]);
const DOWN_KEYS = new Set(["ArrowDown", "KeyS", "s", "S"]);
const ACTION_KEYS = new Set(["Space", " ", "KeyE", "e", "E"]);
const DEFEND_KEYS = new Set(["ShiftLeft", "ShiftRight", "Shift", "KeyF", "f", "F"]);

export class SideInput {
  private keys = new Set<string>();
  private padX = 0;
  private padY = 0;
  private held = new Set<string>();
  private pressed = new Set<string>();

  constructor(pad: HTMLElement | null) {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);

    if (!pad) return;
    for (const button of pad.querySelectorAll<HTMLButtonElement>("button[data-dir], button[data-act]")) {
      const id = button.dataset.dir ?? button.dataset.act;
      if (!id) continue;
      const press = (event: Event) => {
        event.preventDefault();
        if (!this.held.has(id)) this.pressed.add(id);
        this.held.add(id);
        button.classList.add("active");
        this.syncPad();
      };
      const release = (event: Event) => {
        event.preventDefault();
        this.held.delete(id);
        button.classList.remove("active");
        this.syncPad();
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

  takePress(action: "action" | "defend"): boolean {
    if (!this.pressed.has(action)) return false;
    this.pressed.delete(action);
    return true;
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
    if (!move && !action && !defend) return;
    event.preventDefault();
    this.keys.add(event.code);
    this.keys.add(event.key);
    if (action && !event.repeat) this.pressed.add("action");
    if (defend && !event.repeat) this.pressed.add("defend");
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
  };
}
