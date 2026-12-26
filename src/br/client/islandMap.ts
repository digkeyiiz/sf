import { HALF } from '../shared/world';
import { MAP_SEA, MAP_V } from './mapFiles';

/**
 * The island as an air photograph, made from the game's own ground, houses and trees (tools/br-map). One picture of a
 * metre a pixel is always there; closer pieces are fetched when somebody zooms in, and only the ones in view.
 */
const url = (n: string) => `/assets/br-map/${n}.webp?v=${MAP_V}`;
let first: Promise<HTMLImageElement> | null = null;
type Pic = HTMLImageElement | ImageBitmap;
const wide = (i: Pic) => ('naturalWidth' in i ? i.naturalWidth : i.width);
/** A closer piece, unpacked away from the frame that is being drawn. */
async function piece(n: string): Promise<Pic> {
  if (typeof createImageBitmap !== 'function') return picture(n);
  const r = await fetch(url(n));
  if (!r.ok) throw new Error('โหลดไฟล์ไม่สำเร็จ: ' + n);
  return createImageBitmap(await r.blob());
}
function picture(n: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => {
    const i = new Image();
    i.decoding = 'async';
    i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i));
    i.onerror = () => no(new Error('โหลดไฟล์ไม่สำเร็จ: ' + n));
    i.src = url(n);
  });
}
export function islandPhoto(): Promise<HTMLImageElement> {
  first ??= picture('0').catch((e) => {
    first = null;
    throw e;
  });
  return first;
}

const close_ = (i: Pic | null) => void (i && 'close' in i && i.close());

export interface Flat { X(v: number): number; Z(v: number): number; W: number; H: number; /** canvas pixels per CSS pixel */ u: number }

export class IslandMap {
  base: HTMLImageElement | null = null;
  private tiles = new Map<string, { img: Pic | null; at: number; bad: number }>();
  private n = 0;
  /** `keep`: how many close-up pieces stay in memory */
  constructor(private keep: number) {
    void islandPhoto().then((i) => (this.base = i), () => {});
  }

  /** `k`: canvas pixels per metre; `x`, `z`: the spot in the middle. */
  photo(g: CanvasRenderingContext2D, W: number, H: number, x: number, z: number, k: number, close: boolean) {
    this.n++;
    g.fillStyle = MAP_SEA;
    g.fillRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    const x0 = x - W / 2 / k;
    const z0 = z - H / 2 / k;
    if (this.base) this.piece(g, this.base, -HALF, -HALF, HALF * 2, x0, z0, W, H, k);
    if (!close || k < 1.25) return;
    const lv = k < 2.3 ? 1 : 2;
    const n = lv === 1 ? 4 : 8;
    const S = (HALF * 2) / n;
    const lo = (v: number) => Math.max(0, Math.floor((v + HALF) / S));
    const hi = (v: number) => Math.min(n - 1, Math.floor((v + HALF) / S));
    let open = 0;
    for (const t of this.tiles.values()) if (!t.img && !t.bad) open++;
    // the pieces nearest to the middle first
    const want: Array<[number, number, number]> = [];
    for (let j = lo(z0); j <= hi(z0 + H / k); j++) for (let i = lo(x0); i <= hi(x0 + W / k); i++) want.push([i, j, Math.hypot((i + 0.5) * S - HALF - x, (j + 0.5) * S - HALF - z)]);
    want.sort((a, b) => a[2] - b[2]);
    for (const [i, j] of want) {
      const id = `${lv}-${i}-${j}`;
      let t = this.tiles.get(id);
      if ((!t || (t.bad && performance.now() - t.bad > 4000)) && open < 4) {
        open++;
        const q = (t = { img: null, at: this.n, bad: 0 } as { img: Pic | null; at: number; bad: number });
        this.tiles.set(id, q);
        piece(id).then((im) => (this.gone ? close_(im) : (q.img = im)), () => (q.bad = performance.now()));
      }
      if (!t) continue;
      t.at = this.n;
      if (t.img) this.piece(g, t.img, i * S - HALF, j * S - HALF, S, x0, z0, W, H, k);
    }
    if (this.tiles.size > this.keep) {
      const old = [...this.tiles].filter(([, t]) => t.at < this.n).sort((a, b) => a[1].at - b[1].at);
      for (const [id, t] of old.slice(0, this.tiles.size - this.keep)) {
        close_(t.img);
        this.tiles.delete(id);
      }
    }
  }
  /** Draws only the part of a picture that is in view. */
  private piece(g: CanvasRenderingContext2D, i: Pic, wx: number, wz: number, size: number, x0: number, z0: number, W: number, H: number, k: number) {
    const a = Math.max(wx, x0);
    const b = Math.max(wz, z0);
    const c = Math.min(wx + size, x0 + W / k);
    const d = Math.min(wz + size, z0 + H / k);
    if (c <= a || d <= b) return;
    const s = wide(i) / size;
    // whole canvas pixels, or a hairline of sea shows between two pieces
    const X = Math.round((a - x0) * k);
    const Y = Math.round((b - z0) * k);
    g.drawImage(i, (a - wx) * s, (b - wz) * s, (c - a) * s, (d - b) * s, X, Y, Math.round((c - x0) * k) - X, Math.round((d - z0) * k) - Y);
  }
  private gone = false;
  dispose() {
    this.gone = true;
    for (const t of this.tiles.values()) close_(t.img);
    this.tiles.clear();
  }
}

/** Where the big map looks, and how it gets there: the wheel, a drag, two fingers, each with a little weight. */
export class MapView {
  x = 0;
  z = 0;
  k = 0; // CSS pixels per metre
  private goal = 0;
  private hold: { sx: number; sy: number; wx: number; wz: number } | null = null;
  private vx = 0;
  private vz = 0;
  private w = 1;
  private h = 1;
  /** glides along with the player until somebody drags the map */
  follow = false;
  static MAX = 5;

  get min() {
    return Math.min(this.w, this.h) / (HALF * 2);
  }
  get far() {
    return this.goal <= this.min * 1.02;
  }
  size(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    const all = !this.k || this.far;
    this.w = w;
    this.h = h;
    if (all) this.k = this.goal = this.min;
    this.keepIn();
  }
  /** `sx`, `sy`: the spot on screen that must not move, from the middle */
  zoom(f: number, sx = 0, sy = 0, now = false) {
    this.goal = Math.min(MapView.MAX, Math.max(this.min, this.goal * f));
    this.hold = { sx, sy, wx: this.x + sx / this.k, wz: this.z + sy / this.k };
    if (sx || sy) this.follow = false;
    this.vx = this.vz = 0;
    if (now) this.step(1, 0, 0);
  }
  pan(dx: number, dy: number, dt: number) {
    this.hold = null;
    this.follow = false;
    this.x -= dx / this.k;
    this.z -= dy / this.k;
    if (dt > 0) {
      const q = Math.min(1, dt * 18);
      this.vx += (-dx / dt - this.vx) * q;
      this.vz += (-dy / dt - this.vz) * q;
    }
    this.keepIn();
  }
  /** Fingers down: the map stops. */
  grab() {
    this.vx = this.vz = 0;
  }
  all() {
    this.follow = false;
    this.zoom(0);
  }
  /** Close enough to see the houses around the player. */
  me(x: number, z: number) {
    this.goal = Math.max(this.goal, 1.6);
    this.hold = null;
    this.follow = true;
    this.vx = this.vz = 0;
    void x;
    void z;
  }
  step(dt: number, mx: number, mz: number, dragging = false) {
    const q = 1 - Math.exp(-dt * 13);
    if (Math.abs(this.goal / this.k - 1) > 0.001) {
      this.k *= (this.goal / this.k) ** q;
      if (this.hold) {
        this.x = this.hold.wx - this.hold.sx / this.k;
        this.z = this.hold.wz - this.hold.sy / this.k;
      }
    } else {
      this.k = this.goal;
      this.hold = null;
    }
    if (this.follow) {
      this.x += (mx - this.x) * q;
      this.z += (mz - this.z) * q;
    } else if (!dragging && Math.abs(this.vx) + Math.abs(this.vz) > 4) {
      this.x += (this.vx * dt) / this.k;
      this.z += (this.vz * dt) / this.k;
      const f = Math.exp(-dt * 5);
      this.vx *= f;
      this.vz *= f;
    }
    this.keepIn();
  }
  private keepIn() {
    if (!this.k) return;
    const a = Math.max(0, HALF - this.w / 2 / this.k);
    const b = Math.max(0, HALF - this.h / 2 / this.k);
    this.x = Math.min(a, Math.max(-a, this.x));
    this.z = Math.min(b, Math.max(-b, this.z));
  }
  /** Spot under a point of the canvas, in CSS pixels from its corner. */
  at(px: number, py: number): [number, number] {
    return [this.x + (px - this.w / 2) / this.k, this.z + (py - this.h / 2) / this.k];
  }
}
