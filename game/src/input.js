// Keyboard and pointer state. Held keys answer movement every frame; taps are
// collected so a quick press can never be missed by a slow frame.

const JUMP_KEYS = new Set(['ArrowUp', 'KeyW', 'Space']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
const BLOCK_SCROLL = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

export class Controls {
  constructor(element) {
    this.held = new Set();
    this.tapped = new Set();
    this.pointerClicks = 0;
    this.firstGesture = null;
    this.element = element;

    window.addEventListener('keydown', (event) => {
      if (BLOCK_SCROLL.has(event.code)) event.preventDefault();
      if (this.firstGesture) {
        this.firstGesture();
        this.firstGesture = null;
      }
      if (!event.repeat) this.tapped.add(event.code);
      this.held.add(event.code);
    });

    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });

    window.addEventListener('blur', () => this.held.clear());

    element.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (this.firstGesture) {
        this.firstGesture();
        this.firstGesture = null;
      }
      this.pointerClicks++;
      element.focus?.();
    });
  }

  down(...codes) {
    return codes.some((code) => this.held.has(code));
  }

  tap(...codes) {
    return codes.some((code) => this.tapped.has(code));
  }

  consume(...codes) {
    let found = false;
    for (const code of codes) {
      if (this.tapped.delete(code)) found = true;
    }
    return found;
  }

  get jumpHeld() {
    return this.down(...JUMP_KEYS);
  }

  get duckHeld() {
    return this.down(...DUCK_KEYS);
  }

  jumpPressed() {
    return this.consume(...JUMP_KEYS);
  }

  dashPressed() {
    return this.consume('ShiftLeft', 'ShiftRight', 'KeyX');
  }

  takePointer() {
    if (this.pointerClicks <= 0) return false;
    this.pointerClicks = 0;
    return true;
  }

  takeAnyStart() {
    const key = this.consume('Enter', 'NumpadEnter', 'Space', 'KeyR');
    const click = this.takePointer();
    return key || click;
  }

  endFrame() {
    this.tapped.clear();
  }
}
