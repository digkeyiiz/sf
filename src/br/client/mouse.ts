/**
 * Mouse look: keeps the pointer inside the game and adds up how far the hand moved.
 *
 * A browser hands the pointer over only after a click or a key, and it says no for all kinds of passing reasons:
 * nothing was pressed lately (the chart folded itself away), the other monitor has the focus, Esc was a moment ago.
 * So a "no" means "ask again at the next click". Only a page that can never have the pointer plays with it loose,
 * and there the view keeps turning while the pointer rests against the edge or is out on the next monitor.
 */
type Ask = HTMLElement & { requestPointerLock?: (o?: { unadjustedMovement: boolean }) => Promise<void> | undefined };
const COOL = 1350; // ms a browser wants between Esc and the next lock
const EDGE = 1100; // counts a second while a loose pointer is against the edge

export class MouseLook {
  locked = false;
  /** the browser will not hold the pointer: play with it loose */
  loose = false;
  private x = 0;
  private y = 0;
  private edgeX = 0;
  private edgeY = 0;
  private asking = false;
  private raw = false; // counts straight from the mouse, untouched by the system's acceleration
  private noRaw = false;
  private never = false;
  private refused = 0;
  private last = 0;
  private lastAt = 0;
  private wait = 0;
  constructor(private el: Ask, private o: { raw(): boolean; wanted(): boolean; onLoose(): void }) {}

  ask() {
    if (this.locked || this.asking || this.never) return;
    const raw = this.o.raw() && !this.noRaw;
    const pressed = (navigator as { userActivation?: { isActive: boolean } }).userActivation?.isActive ?? true;
    const no = (e?: { name?: string; message?: string }) => {
      this.asking = false;
      const m = e?.message ?? '';
      if (raw && e?.name === 'NotSupportedError') {
        this.noRaw = true;
        return this.ask();
      }
      if (/sandbox/i.test(m)) {
        this.never = true;
        return this.letLoose();
      }
      if (!pressed || !document.hasFocus()) return;
      if (/exited the lock|immediately/i.test(m)) {
        clearTimeout(this.wait);
        this.wait = window.setTimeout(() => this.o.wanted() && this.ask(), COOL);
      } else if (++this.refused >= 3) this.letLoose();
    };
    this.raw = raw;
    this.asking = true;
    try {
      if (!this.el.requestPointerLock) throw new Error('sandbox');
      const p = raw ? this.el.requestPointerLock({ unadjustedMovement: true }) : this.el.requestPointerLock();
      if (p?.then) p.then(() => (this.asking = false), no);
      else this.asking = false; // older browsers answer with an event only
    } catch (e) {
      no(e as Error);
    }
  }
  private letLoose() {
    if (this.loose || this.locked) return;
    this.loose = true;
    this.hide(this.o.wanted());
    this.o.onLoose();
  }
  /** Only a loose pointer has to be hidden by hand. */
  hide(on: boolean) {
    this.el.style.cursor = on && this.loose ? 'none' : '';
    this.edgeX = this.edgeY = 0;
  }
  /** Tells whether the game just lost the pointer. */
  changed(): boolean {
    const had = this.locked;
    this.locked = document.pointerLockElement === this.el;
    this.x = this.y = this.last = 0;
    if (this.locked) {
      this.refused = 0;
      this.loose = false;
      this.hide(false);
    }
    return had && !this.locked;
  }
  move(e: MouseEvent) {
    const n = Math.abs(e.movementX) + Math.abs(e.movementY);
    // the pointer that the system moves can leap when it is put back to the middle of the window: one huge step out of
    // a calm row. A real flick builds up, and slow frames hand over many steps as one, so size alone proves nothing.
    const leap = !this.raw && n > 400 && n > 8 * (this.last + 20) && e.timeStamp - this.lastAt < 40;
    this.last = n;
    this.lastAt = e.timeStamp;
    if (leap) return;
    this.x += e.movementX;
    this.y += e.movementY;
    if (!this.locked) this.lean(e.clientX, e.clientY, 2);
  }
  /** A loose pointer against the edge of the window, or past it. */
  lean(x: number, y: number, m = 0) {
    this.edgeX = x <= m ? -1 : x >= innerWidth - 1 - m ? 1 : 0;
    this.edgeY = y <= m ? -1 : y >= innerHeight - 1 - m ? 1 : 0;
  }
  add(x: number, y: number) {
    this.x += x;
    this.y += y;
  }
  get dx() {
    return this.x;
  }
  get busy() {
    return !!this.x || !!this.y;
  }
  /** What to turn by this frame. */
  take(dt: number): [number, number] {
    const go = this.loose && !this.locked && this.o.wanted() ? EDGE * dt : 0;
    const r: [number, number] = [this.x + this.edgeX * go, this.y + this.edgeY * go * 0.5];
    this.x = this.y = 0;
    return r;
  }
  dispose() {
    clearTimeout(this.wait);
    if (document.pointerLockElement === this.el) document.exitPointerLock();
  }
}
