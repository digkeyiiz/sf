import { tr } from '../../i18n';
import { PINS, type PinKind } from '../shared/pins';

const HOLD = 220; // ms: a tap points, holding asks what
export const pinSvg = (k: PinKind) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PINS[k].d}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Hold the ping key or button and six meanings open around the middle; a short push picks one, letting go sends it. */
export class PingPie {
  open = false;
  private el: HTMLDivElement | null = null;
  private timer = 0;
  private x = 0;
  private y = 0;
  private sel: PinKind | null = null;
  private down = false;
  constructor(private box: HTMLElement, private o: { send(k?: PinKind): void; can(): boolean; tick(): void }) {}

  press() {
    if (this.down) return;
    this.down = true;
    this.x = this.y = 0;
    this.sel = null;
    this.timer = window.setTimeout(() => this.o.can() && this.show(), HOLD);
  }
  release() {
    if (!this.down) return;
    this.down = false;
    clearTimeout(this.timer);
    const was = this.open;
    this.hide();
    if (!was) this.o.send();
    else if (this.sel !== null) this.o.send(this.sel);
  }
  cancel() {
    this.down = false;
    clearTimeout(this.timer);
    this.hide();
  }
  move(dx: number, dy: number) {
    if (!this.open) return;
    this.x += dx;
    this.y += dy;
    const l = Math.hypot(this.x, this.y);
    // the push is short however far the hand goes, so turning back is just as short
    if (l > 90) {
      this.x *= 90 / l;
      this.y *= 90 / l;
    }
    const n = PINS.length;
    const k = l < 26 ? null : (Math.round((Math.atan2(this.x, -this.y) / (Math.PI * 2)) * n + n) % n) as PinKind;
    if (k === this.sel) return;
    this.sel = k;
    if (k !== null) this.o.tick();
    this.mark();
  }
  private show() {
    this.open = true;
    if (!this.el) {
      const d = (this.el = document.createElement('div'));
      d.className = 'br-pie';
      d.innerHTML = PINS.map((p, i) => {
        const a = (i / PINS.length) * Math.PI * 2;
        return `<div style="--x:${Math.sin(a).toFixed(3)};--y:${(-Math.cos(a)).toFixed(3)};--c:${p.hue}">${pinSvg(i as PinKind)}<b></b></div>`;
      }).join('');
      this.box.appendChild(d);
    }
    this.el.querySelectorAll('b').forEach((b, i) => (b.textContent = tr(PINS[i].name)));
    this.el.classList.add('on');
    this.mark();
  }
  private hide() {
    this.open = false;
    this.el?.classList.remove('on');
  }
  private mark() {
    [...(this.el?.children ?? [])].forEach((c, i) => c.classList.toggle('sel', i === this.sel));
  }
  dispose() {
    this.cancel();
    this.el?.remove();
  }
}
