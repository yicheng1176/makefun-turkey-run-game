// Keyboard and mouse input: arrow keys / WASD to move, Space to jump,
// Enter to start, R to restart, M to mute. Clicks land on the on-screen
// buttons (Start, Restart, Mute). Exposes one snapshot per frame.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.justPressed = new Set();
    this.clicks = [];
    this.canvas = canvas;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    const key = event.key.toLowerCase();
    // justPressed is an edge: a quick tap between two frames still counts.
    if (!event.repeat) this.justPressed.add(key);
    this.keys.add(key);
  }

  onKeyUp(event) {
    this.keys.delete(event.key.toLowerCase());
  }

  onMouseDown(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.clicks.push({
      x: (event.clientX - rect.left) * (this.canvas.width / rect.width),
      y: (event.clientY - rect.top) * (this.canvas.height / rect.height),
    });
  }

  get held() {
    return {
      left: this.keys.has('arrowleft') || this.keys.has('a'),
      right: this.keys.has('arrowright') || this.keys.has('d'),
      up: this.keys.has('arrowup') || this.keys.has('w'),
      down: this.keys.has('arrowdown') || this.keys.has('s'),
      jump: this.keys.has(' ') || this.keys.has('arrowup') || this.keys.has('w'),
    };
  }

  pressed(key) {
    return this.keys.has(key.toLowerCase());
  }

  justPressedKey(key) {
    return this.justPressed.has(key.toLowerCase());
  }

  endFrame() {
    this.justPressed.clear();
  }

  consumeClicks() {
    const taken = this.clicks;
    this.clicks = [];
    return taken;
  }

  clearKeys() {
    this.keys.clear();
  }
}
