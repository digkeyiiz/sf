import { makeRng, type Rng } from './rng.ts';

/** Structure texture layers (must match public/assets/br/struct_color.jpg). */
export const MAT = { plaster: 0, concrete: 1, brick: 2, wood: 3, tile: 4, steel: 5, floor: 6, metal: 7, goods: 8 } as const;

/** kind: 0 box, 1 gable roof (ridge along local x), 2 cylinder, 3 beam between two points (visual), 4 sandbag, 5 plate given by its corners (visual). m -1: invisible solid, -2: invisible railing (bodies only) */
export interface Part {
  k: 0 | 1 | 2 | 3 | 4 | 5;
  x: number; y: number; z: number; // box: centre x/z, bottom y
  w: number; h: number; d: number;
  m: number;
  t: number;
  c: 0 | 1; // collides
  x2?: number; y2?: number; z2?: number;
  /** kind 5: four corners, their normals and their texture places, counter-clockwise seen from outside */
  at?: number[]; nr?: number[]; uv?: number[];
  /** box: only these faces are drawn (bits +x -x +y -y +z -z); left out: all. 64: cut up small enough for baked shade */
  f?: number;
}

/** Something printed or drawn on a wall. n: which way it faces (0 +z, 1 +x, 2 -z, 3 -x); k: which sheet of the atlas. */
export interface Print { x: number; y: number; z: number; n: 0 | 1 | 2 | 3; w: number; h: number; k: number }
export const PRINT = { calendar: 0, prices: 1, sea: 2, hands: 3, eyes: 4, shots: 5, notice: 6, helmet: 7, island: 8, board: 9, letters: 10, clock: 11, ice: 12, table: 13, boats: 14, board2: 15 } as const;

export interface Prefab {
  parts: Part[];
  prints: Print[];
  loot: Array<{ x: number; y: number; z: number; tier: number }>;
  /** ground-floor route: outside door -> inside -> spots */
  nav: Array<{ out: [number, number]; in: [number, number] }>;
  w: number;
  d: number;
}

export type BuildingType =
  | 'house' | 'house2' | 'stilt' | 'shop' | 'warehouse' | 'office' | 'classroom' | 'tower' | 'shack' | 'hangar' | 'police' | 'clinic' | 'bunker' | 'pillbox';

const WALLS = [0xe9dfc8, 0xd9c9a4, 0xc7d3cf, 0xe6cfae, 0xb9c8d2, 0xe4b99a, 0xcfd8b8, 0xf1ece0, 0xd8b06a];
const ROOFS = [0x9c4a30, 0x7d3a28, 0x3f5b4c, 0x35506b, 0x8a6a4a, 0x6b3b34];
const SHOP = [0xe9dfc8, 0xc9d8d2, 0xe2c79c, 0xd49f7c, 0xa9bfc9, 0xdedbd0, 0xbfae8c, 0xc5876a];
const SIGN = [0xb3261e, 0x1f5fa8, 0x1d7a4c, 0xd08a12, 0x343a46];
const pick = <T,>(r: Rng, a: T[]): T => a[Math.floor(r() * a.length)];

class B {
  parts: Part[] = [];
  loot: Prefab['loot'] = [];
  nav: Prefab['nav'] = [];
  prints: Print[] = [];
  /** (x, z) lies on the wall's face, y is the middle of the sheet */
  print(x: number, y: number, z: number, n: Print['n'], w: number, h: number, k: number) {
    this.prints.push({ x, y, z, n, w, h, k });
  }
  /** The darker oil paint every shop, school and ward has up to elbow height. `at` is the face of the wall, side the way it looks. */
  dado(axis: 'x' | 'z', at: number, from: number, to: number, y: number, side: 1 | -1, t: number, openings: Array<[number, number, number, number, number?]> = [], h = 1.12) {
    const put = (a: number, b: number, hh: number) => {
      if (b - a < 0.05 || hh < 0.05) return;
      if (axis === 'x') this.box((a + b) / 2, y, at + side * 0.006, b - a, hh, 0.012, MAT.plaster, t, 0);
      else this.box(at + side * 0.006, y, (a + b) / 2, 0.012, hh, b - a, MAT.plaster, t, 0);
    };
    let cur = from;
    for (const [c, w, s0] of openings.slice().sort((p, q) => p[0] - q[0])) {
      if (s0 >= h) continue;
      put(cur, c - w / 2 - 0.08, h);
      put(c - w / 2 - 0.08, c + w / 2 + 0.08, s0 - 0.1);
      cur = c + w / 2 + 0.08;
    }
    put(cur, to, h);
  }
  /** Three blades on a rod; y is the ceiling. */
  fan(x: number, y: number, z: number, a = 0.4) {
    this.box(x, y - 0.42, z, 0.03, 0.42, 0.03, MAT.metal, 0xd8dcd8, 0);
    this.box(x, y - 0.52, z, 0.2, 0.11, 0.2, MAT.metal, 0xe6e8e2, 0);
    for (let i = 0; i < 3; i++) {
      const q = a + (i * Math.PI * 2) / 3;
      this.bar(x + Math.cos(q) * 0.1, y - 0.46, z + Math.sin(q) * 0.1, x + Math.cos(q) * 0.66, y - 0.46, z + Math.sin(q) * 0.66, 0.13, 0.012, MAT.metal, 0xcfd6d0);
    }
  }
  /** Fluorescent tube in its tray. */
  tube(x: number, y: number, z: number, along: 'x' | 'z' = 'x') {
    if (along === 'x') this.box(x, y - 0.07, z, 1.24, 0.07, 0.1, MAT.plaster, 0xffffff, 0);
    else this.box(x, y - 0.07, z, 0.1, 0.07, 1.24, MAT.plaster, 0xffffff, 0);
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, m: number, t = 0xffffff, c: 0 | 1 = 1) {
    if (w > 0.001 && h > 0.001 && d > 0.001) this.parts.push({ k: 0, x, y, z, w, h, d, m, t, c });
  }
  cyl(x: number, y: number, z: number, r: number, h: number, m: number, t = 0xffffff, c: 0 | 1 = 1) {
    this.parts.push({ k: 2, x, y, z, w: r * 2, h, d: r * 2, m, t, c });
  }
  beam(x: number, y: number, z: number, x2: number, y2: number, z2: number, th: number, m: number, t = 0xffffff) {
    this.parts.push({ k: 3, x, y, z, w: th, h: th, d: th, m, t, c: 0, x2, y2, z2 });
  }
  /** Gable roof, visual prism + stepped colliders so players and bullets interact with it. */
  gable(x: number, y: number, z: number, w: number, h: number, d: number, m: number, t: number) {
    this.parts.push({ k: 1, x, y, z, w, h, d, m, t, c: 0 });
    const n = Math.max(3, Math.ceil(h / 0.4));
    for (let i = 0; i < n; i++) {
      const dd = d * (1 - (i + 0.5) / n);
      this.parts.push({ k: 0, x, y: y + (i * h) / n, z, w, h: h / n, d: dd, m: -1, t: 0, c: 1 });
    }
    if (w < 3 || (m !== MAT.tile && m !== MAT.steel)) return;
    // what a roof is finished with: a row of cap tiles, boards up the gable, a gutter under each eave
    const hd = d / 2;
    const tl = m === MAT.tile;
    const dark = (t >> 1) & 0x7f7f7f;
    this.bar(x - w / 2 - 0.02, y + h + 0.015, z, x + w / 2 + 0.02, y + h + 0.015, z, 0.3, 0.075, m === MAT.tile ? MAT.concrete : MAT.metal, tl ? dark : 0x9aa2a5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.bar(x + sx * (w / 2 + 0.01), y - 0.03, z + sz * (hd + 0.01), x + sx * (w / 2 + 0.01), y + h - 0.03, z, 0.035, 0.2, tl ? MAT.wood : MAT.metal, tl ? 0x8d7a62 : 0x8b9296);
    for (const sz of [-1, 1]) {
      this.box(x, y - 0.17, z + sz * (hd - 0.03), w, 0.15, 0.025, tl ? MAT.wood : MAT.metal, tl ? 0x8d7a62 : 0x8b9296, 0);
      this.box(x, y - 0.13, z + sz * (hd + 0.05), w - 0.04, 0.1, 0.11, MAT.metal, 0xa9b0b2, 0);
    }
  }
  /** Plaster and paint on the room side of a wall built of something else. `at`: the wall's inner face, side: the way it looks. */
  skin(axis: 'x' | 'z', at: number, from: number, to: number, y: number, h: number, side: 1 | -1, t: number, openings: Array<[number, number, number, number, number?]> = []) {
    const f = 64 | (1 << ((axis === 'x' ? 4 : 0) + (side > 0 ? 0 : 1)));
    const put = (a: number, b: number, y0: number, y1: number) => {
      if (b - a < 0.02 || y1 - y0 < 0.02) return;
      const [u, v] = [(a + b) / 2, at + side * 0.004];
      if (axis === 'x') this.parts.push({ k: 0, x: u, y: y + y0, z: v, w: b - a, h: y1 - y0, d: 0.008, m: MAT.plaster, t, c: 0, f });
      else this.parts.push({ k: 0, x: v, y: y + y0, z: u, w: 0.008, h: y1 - y0, d: b - a, m: MAT.plaster, t, c: 0, f });
    };
    let cur = from;
    for (const [c, w, s0, s1] of openings.slice().sort((p, q) => p[0] - q[0])) {
      put(cur, c - w / 2, 0, h);
      put(c - w / 2, c + w / 2, 0, s0);
      put(c - w / 2, c + w / 2, s1, h);
      cur = c + w / 2;
    }
    put(cur, to, 0, h);
  }
  /** Something stuffed and soft: pillow, cushion, rolled quilt. */
  soft(x: number, y: number, z: number, w: number, h: number, d: number, t: number) {
    this.parts.push({ k: 4, x, y, z, w, h, d, m: MAT.plaster, t, c: 0 });
  }
  /**
   * Wooden shutters folded back against the outside wall and a pair of thin curtains inside, for the windows of a wall.
   * `out`: which way the street lies. The opening itself stays clear.
   */
  windows(axis: 'x' | 'z', at: number, y: number, th: number, out: 1 | -1, openings: Array<[number, number, number, number, number?]>, wood: number, cloth: number) {
    // which faces of a piece anyone can see: 1 to the street, 2 into the room, 4 along the wall, 8 top and bottom
    const put = (u: number, yy: number, v: number, a: number, hh: number, b: number, m: number, t: number, see: number) => {
      const n = axis === 'x' ? 4 : 0; // bits of the axis across the wall
      const l = axis === 'x' ? 0 : 4;
      const o = out > 0 ? n : n + 1;
      const f = (see & 1 ? 1 << o : 0) | (see & 2 ? 1 << (o ^ 1) : 0) | (see & 4 ? 3 << l : 0) | (see & 8 ? 3 << 2 : 0);
      if (axis === 'x') this.parts.push({ k: 0, x: u, y: yy, z: v, w: a, h: hh, d: b, m, t, c: 0, f });
      else this.parts.push({ k: 0, x: v, y: yy, z: u, w: b, h: hh, d: a, m, t, c: 0, f });
    };
    for (const [c, w, s0, s1] of openings) {
      if (s0 < 0.3) continue;
      const L = w / 2 - 0.02;
      const H = s1 - s0;
      const o = at + out * (th / 2 + 0.05);
      const i = at - out * (th / 2 + 0.05);
      for (const s of [-1, 1]) {
        const u = c + s * (w / 2 + 0.09 + L / 2);
        // frame with slats let into it
        for (const q of [-1, 1]) put(u + q * (L / 2 - 0.03), y + s0, o, 0.06, H, 0.035, MAT.wood, wood, 5);
        for (const q of [0, 0.5, 1]) put(u, y + s0 + q * (H - 0.07), o, L - 0.12, 0.07, 0.034, MAT.wood, wood, 1);
        put(u, y + s0 + 0.05, o - out * 0.004, L - 0.12, H - 0.1, 0.014, MAT.wood, (wood >> 2) & 0x3f3f3f, 1);
        for (let k = 1; k < 10; k++) if (k !== 5) put(u, y + s0 + (k / 10) * H, o + out * 0.004, L - 0.13, 0.07, 0.016, MAT.wood, wood, 1);
        // curtain drawn to the side, in folds
        for (let k = 0; k < 4; k++) put(c + s * (w / 2 + 0.06 - k * 0.055), y + s0 - 0.12, i - out * (k % 2) * 0.022, 0.055, H + 0.2, 0.02, MAT.plaster, k % 2 ? cloth : (cloth & 0xfefefe) - ((cloth >> 3) & 0x1f1f1f), k > 1 ? 7 : 2);
      }
      put(c, y + s1 + 0.08, i, w + 0.4, 0.022, 0.022, MAT.metal, 0x8a7a5c, 2);
    }
  }
  /** Rainwater pipe down a corner of the house. */
  pipe(x: number, z: number, y0: number, y1: number, ex: number, ez: number) {
    this.bar(ex, y1, ez, x, y1 - 0.35, z, 0.07, 0.07, MAT.metal, 0xa9b0b2);
    this.box(x, y0, z, 0.07, y1 - 0.35 - y0, 0.07, MAT.metal, 0xa9b0b2, 0);
    for (const f of [0.25, 0.7]) this.box(x, y0 + (y1 - y0) * f, z, 0.1, 0.03, 0.1, MAT.metal, 0x6f7679, 0);
  }
  /**
   * Straight wall with rectangular openings. axis 'x' runs along x at fixed z.
   * openings: [centre along wall, width, sill, head]
   */
  wall(axis: 'x' | 'z', at: number, from: number, to: number, y: number, h: number, th: number, m: number, t: number,
    openings: Array<[number, number, number, number, number?]> = [], trim = 0xf2efe6) {
    const seg = (a: number, b: number, y0: number, y1: number) => {
      const L = b - a;
      if (L <= 0.01 || y1 - y0 <= 0.01) return;
      if (axis === 'x') this.box((a + b) / 2, y + y0, at, L, y1 - y0, th, m, t);
      else this.box(at, y + y0, (a + b) / 2, th, y1 - y0, L, m, t);
    };
    const ops = openings.slice().sort((p, q) => p[0] - q[0]);
    let cur = from;
    for (const [c, w, s0, s1, style] of ops) {
      const a = c - w / 2;
      const b = c + w / 2;
      seg(cur, a, 0, h);
      seg(a, b, 0, s0);
      seg(a, b, s1, h);
      cur = b;
      if (style === 9) continue;
      const f = 0.07;
      const T = th + 0.08;
      const put = (p0: number, p1: number, yy: number, hh: number, tk = T) => {
        if (axis === 'x') this.box((p0 + p1) / 2, y + yy, at, p1 - p0, hh, tk, MAT.metal, trim, 0);
        else this.box(at, y + yy, (p0 + p1) / 2, tk, hh, p1 - p0, MAT.metal, trim, 0);
      };
      put(a - f, a + 0.02, s0, s1 - s0);
      put(b - 0.02, b + f, s0, s1 - s0);
      put(a - f, b + f, s1, f);
      if (s0 > 0.1) {
        put(a - 0.1, b + 0.1, s0 - f + 0.012, f, th + 0.2);
        put(c - 0.02, c + 0.02, s0, s1 - s0, 0.05);
      }
    }
    seg(cur, to, 0, h);
  }
  /** Belt course: closes the slab edge between storeys and reads as facade trim. */
  belt(W: number, D: number, y: number, th: number, m: number, t: number) {
    for (const s of [-1, 1]) {
      this.box(0, y - 0.02, s * (D / 2 - th / 2 + 0.03), W + 0.12, 0.24, th + 0.06, m, t);
      this.box(s * (W / 2 - th / 2 + 0.03), y - 0.02, 0, th + 0.06, 0.24, D - 0.1, m, t);
    }
  }
  /** Sloped or level bar with its own width (horizontal) and thickness. */
  bar(x: number, y: number, z: number, x2: number, y2: number, z2: number, w: number, h: number, m: number, t: number) {
    this.parts.push({ k: 3, x, y, z, w, h, d: w, m, t, c: 0, x2, y2, z2 });
  }
  /** Stops bodies but neither bullets nor the camera: the gaps of a railing. */
  fence(x: number, y: number, z: number, w: number, h: number, d: number) {
    this.box(x, y, z, w, h, d, -2, 0);
  }
  /**
   * Straight flight that starts at (x, z) on level y and climbs towards dir (0 +x, 1 +z, 2 -x, 3 -z).
   * rails: 1 = lower-coordinate side, 2 = higher-coordinate side. foot: buried steps for uneven ground.
   */
  stairs(x: number, z: number, dir: 0 | 1 | 2 | 3, y: number, rise: number, run: number, width: number, m: number, t: number, rails = 0, foot = 0) {
    const n = Math.max(Math.ceil(rise / 0.29), Math.min(Math.ceil(rise / 0.2), Math.floor(run / 0.24)));
    const R = rise / n;
    const L = run / n;
    const f = dir === 0 || dir === 1 ? 1 : -1;
    const alongX = dir % 2 === 0;
    const solid = m !== MAT.wood && m !== MAT.metal;
    const at = (p: number, v: number): [number, number] => (alongX ? [x + f * p, z + v] : [x + v, z + f * p]);
    const slab = (p: number, v: number, yy: number, l: number, w: number, h: number, mm: number, tt: number, c: 0 | 1 = 1) => {
      const [a, b] = at(p, v);
      if (alongX) this.box(a, yy, b, l, h, w, mm, tt, c);
      else this.box(a, yy, b, w, h, l, mm, tt, c);
    };
    const bar = (p0: number, y0: number, p1: number, y1: number, v: number, w: number, h: number, mm: number, tt: number) => {
      const [a, b] = at(p0, v);
      const [c, d] = at(p1, v);
      this.bar(a, y0, b, c, y1, d, w, h, mm, tt);
    };
    const tread = solid ? R + 0.03 : m === MAT.wood ? 0.055 : 0.045;
    for (let i = -foot; i < n; i++) {
      const top = y + (i + 1) * R;
      slab((i + 0.5) * L, 0, top - tread, L + (solid ? 0.01 : 0.03), width, tread, m, t);
      if (solid && i >= 0) slab(i * L + 0.035, 0, top, 0.045, width - 0.06, 0.008, MAT.metal, 0x4a4a48, 0);
    }
    const p0 = -foot * L;
    const y0 = y - foot * R;
    if (solid) {
      // waist slab: a smooth soffit under the steps
      const v = R + 0.05;
      bar(p0, y0 - v / 2, run, y + rise - v / 2, 0, width, v * Math.cos(Math.atan2(rise, run)), m, t);
    } else {
      const w = m === MAT.wood ? 0.055 : 0.05;
      for (const s of [-1, 1]) bar(p0, y0 + R * 0.35, run, y + rise + R * 0.35 - R, s * (width / 2 - w / 2 + 0.012), w, 0.27, m, (t >> 1) & 0x7f7f7f);
    }
    for (const [bit, s] of [[1, -1], [2, 1]]) {
      if (!(rails & bit)) continue;
      const v = s * (width / 2 - 0.035);
      const rm = m === MAT.wood ? MAT.wood : MAT.metal;
      const rt = m === MAT.wood ? 0x7a5a38 : solid ? 0x3c4449 : 0xd8a52a;
      const y1 = y + R;
      const y2 = y + rise + R;
      const e = run;
      bar(0, y1 + 0.88, e, y2 + 0.88, v, 0.05, 0.05, rm, solid ? 0x7b5836 : rt);
      for (const h of m === MAT.wood ? [0.48] : [0.3, 0.58]) bar(0, y1 + h, e, y2 + h, v, 0.025, 0.025, rm, rt);
      const posts = Math.max(2, Math.round(run / 1.0));
      for (let i = 0; i <= posts; i++) {
        const p = Math.min(e - 0.03, Math.max(0.03, (i / posts) * e));
        const yy = y + Math.min(n, Math.floor(p / L) + 1) * R;
        const h = y1 + (p / e) * rise + 0.88 - yy;
        slab(p, v, yy, 0.035, 0.035, h, rm, rt, 0);
      }
      for (let i = 0; i < n; i += 3) {
        const k = Math.min(3, n - i);
        slab((i + k / 2) * L, v + s * 0.01, y + (i + 1) * R - 0.2, k * L, 0.05, 1.05 + (k - 1) * R, -2, 0);
      }
    }
  }
  /** Level railing along an axis-aligned edge. */
  railing(x0: number, z0: number, x1: number, z1: number, y: number, m: number = MAT.metal, t = 0x3c4449, top = 0x7b5836) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    if (L < 0.1) return;
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const n = Math.max(1, Math.round(L / 1.1));
    for (let i = 0; i <= n; i++) this.box(x0 + ((x1 - x0) * i) / n, y, z0 + ((z1 - z0) * i) / n, 0.04, 0.95, 0.04, m, t, 0);
    this.bar(x0, y + 0.95, z0, x1, y + 0.95, z1, 0.055, 0.045, m, top);
    for (const h of [0.14, 0.4, 0.66]) this.bar(x0, y + h, z0, x1, y + h, z1, 0.022, 0.022, m, t);
    this.fence((x0 + x1) / 2, y, (z0 + z1) / 2, alongX ? L : 0.06, 0.97, alongX ? 0.06 : L);
  }
  /** Door leaf standing open inside the room. inward: side of the wall it swings to, hinge: which jamb. */
  leaf(axis: 'x' | 'z', at: number, c: number, w: number, y: number, h: number, th: number, inward: 1 | -1, hinge: 1 | -1, t = 0x7d5c3a, m: number = MAT.wood) {
    const L = w * 0.94;
    const u = c + hinge * (w / 2 + 0.035);
    const v = at + inward * (th / 2 + L / 2);
    const put = (uu: number, yy: number, vv: number, a: number, hh: number, b: number, mm: number, tt: number) => (axis === 'x' ? this.box(uu, yy, vv, a, hh, b, mm, tt, 0) : this.box(vv, yy, uu, b, hh, a, mm, tt, 0));
    put(u, y + 0.02, v, 0.042, h - 0.05, L, m, t);
    for (const [y0, hh] of [[0.18, h * 0.36], [h * 0.52, h * 0.38]]) put(u - hinge * 0.022, y + y0, v, 0.012, hh, L * 0.68, m, (t >> 1) & 0x7f7f7f);
    put(u, y + h * 0.46, v + inward * (L / 2 - 0.07), 0.13, 0.035, 0.035, MAT.metal, 0xb9b08a);
  }
  /** Stair-head room on a flat roof; the flight comes up inside and the door faces +z. */
  stairHead(x0: number, x1: number, z0: number, z1: number, y: number, m: number, t: number) {
    const h = 2.35;
    const th = 0.14;
    const c = (x0 + x1) / 2;
    const w = 1.0;
    this.wall('z', x0 - th / 2, z0 - th, z1 + th, y, h, th, m, t, [[(z0 + z1) / 2 + 0.3, 0.7, 1.35, 1.95]]);
    this.wall('z', x1 + th / 2, z0 - th, z1 + th, y, h, th, m, t);
    this.wall('x', z0 - th / 2, x0, x1, y, h, th, m, t);
    this.wall('x', z1 + th / 2, x0, x1, y, h, th, m, t, [[c, w, 0, 2.1]]);
    this.box(c, y + h, (z0 + z1) / 2, x1 - x0 + 0.6, 0.13, z1 - z0 + 0.75, MAT.concrete, 0xb7b2a7);
    this.leaf('x', z1 + th / 2, c, w, y, 2.1, th, 1, -1, 0x5f7480, MAT.metal);
    this.box(c, y + 2.18, z1 + th + 0.06, 0.24, 0.12, 0.12, MAT.metal, 0xf2efe6, 0);
  }
  crate(x: number, y: number, z: number, s: number, t = 0xa9854f) {
    this.box(x, y, z, s, s, s, MAT.wood, t);
    const e = s / 2;
    const b = s * 0.1;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.box(x + sx * (e - b / 2 + 0.012), y, z + sz * (e - b / 2 + 0.012), b, s, b, MAT.wood, 0x7d6038, 0);
    for (const yy of [0, s - b]) {
      this.box(x, y + yy, z + e, s, b, 0.03, MAT.wood, 0x7d6038, 0);
      this.box(x, y + yy, z - e, s, b, 0.03, MAT.wood, 0x7d6038, 0);
    }
  }
  spot(x: number, y: number, z: number, tier = 1) {
    this.loot.push({ x, y, z, tier });
  }
  done(w: number, d: number): Prefab {
    return { parts: this.parts, prints: this.prints, loot: this.loot, nav: this.nav, w, d };
  }
}

function furniture(b: B, r: Rng, x: number, y: number, z: number, kind: number) {
  const wood = 0xb08a5c;
  if (kind === 0) {
    b.box(x, y + 0.72, z, 1.5, 0.06, 0.85, MAT.wood, wood);
    for (const sx of [-0.66, 0.66]) for (const sz of [-0.34, 0.34]) b.box(x + sx, y, z + sz, 0.07, 0.72, 0.07, MAT.wood, wood, 0);
    for (const q of [-0.36, 0.36]) b.box(x, y + 0.62, z + q, 1.3, 0.09, 0.03, MAT.wood, 0x8f6f48, 0);
    // two chairs, one pulled out, and what was left on the table
    for (const [cx, cz, s] of [[-0.3, 0.66, 1], [0.36, -0.5, -1]] as const) {
      b.box(x + cx, y + 0.43, z + cz, 0.42, 0.04, 0.42, MAT.wood, 0x8b6b47, 0);
      for (const a of [-0.18, 0.18]) {
        b.box(x + cx + a, y, z + cz - s * 0.18, 0.045, 0.43, 0.045, MAT.wood, 0x6f5334, 0);
        b.box(x + cx + a, y, z + cz + s * 0.19, 0.045, 0.92, 0.045, MAT.wood, 0x6f5334, 0);
      }
      for (const h of [0.6, 0.8]) b.box(x + cx, y + h, z + cz + s * 0.19, 0.34, 0.08, 0.025, MAT.wood, 0x8b6b47, 0);
    }
    b.cyl(x - 0.42, y + 0.78, z - 0.12, 0.13, 0.13, MAT.metal, 0xaeb6b8, 0);
    b.cyl(x - 0.42, y + 0.91, z - 0.12, 0.03, 0.03, MAT.metal, 0x2b2f32, 0);
    b.cyl(x + 0.1, y + 0.78, z + 0.12, 0.11, 0.018, MAT.metal, 0xe8e6de, 0);
    b.cyl(x + 0.34, y + 0.78, z - 0.06, 0.035, 0.24, MAT.metal, 0x3b6f4d, 0);
    b.box(x + 0.52, y + 0.78, z + 0.2, 0.24, 0.02, 0.32, MAT.plaster, 0xd9d2bf, 0);
  } else if (kind === 1) {
    b.box(x, y + 0.14, z, 1.35, 0.3, 2.0, MAT.wood, 0x8b6b47);
    const t = pick(r, [0xbfc9d6, 0xd8c3b3, 0x8fa38c]);
    const s = z < 0 ? -1 : 1; // the head goes to the wall
    b.box(x, y + 0.44, z, 1.28, 0.15, 1.9, MAT.plaster, 0xe6e1d4, 0);
    for (const q of [-1, 1]) b.box(x + q * 0.64, y, z + s * 0.98, 0.07, 1.02, 0.07, MAT.wood, 0x6f5334, 0);
    b.box(x, y + 0.5, z + s * 0.985, 1.24, 0.42, 0.035, MAT.wood, 0x8b6b47, 0);
    b.box(x, y + 0.92, z + s * 0.985, 1.3, 0.06, 0.06, MAT.wood, 0x6f5334, 0);
    for (const q of [-1, 1]) b.soft(x + q * 0.31, y + 0.57, z + s * 0.72, 0.56, 0.15, 0.36, 0xefeae0);
    // blanket: turned down at the top, hanging over both sides, a fold along the foot
    b.box(x, y + 0.585, z - s * 0.22, 1.32, 0.022, 1.36, MAT.plaster, t, 0);
    for (const q of [-1, 1]) b.box(x + q * 0.665, y + 0.3, z - s * 0.22, 0.02, 0.3, 1.36, MAT.plaster, t, 0);
    b.box(x, y + 0.6, z + s * 0.4, 1.33, 0.024, 0.2, MAT.plaster, 0xefeae0, 0);
    b.soft(x + 0.06, y + 0.6, z - s * 0.72, 1.18, 0.11, 0.34, (t >> 1) & 0x7f7f7f);
  } else if (kind === 2) {
    b.box(x, y, z, 1.0, 1.95, 0.42, MAT.wood, 0x8a6a45);
    // plinth, cornice, two framed doors, one of them with a mirror
    b.box(x, y + 1.93, z + 0.02, 1.08, 0.05, 0.5, MAT.wood, 0x6f5334, 0);
    b.box(x, y, z + 0.212, 1.0, 0.09, 0.02, MAT.wood, 0x4f3c26, 0);
    for (const q of [-1, 1]) {
      const c = x + q * 0.245;
      for (const e of [-1, 1]) b.box(c + e * 0.205, y + 0.11, z + 0.222, 0.06, 1.78, 0.022, MAT.wood, 0x9a7950, 0);
      for (const e of [0.11, 0.62, 1.83]) b.box(c, y + e, z + 0.222, 0.36, 0.06, 0.022, MAT.wood, 0x9a7950, 0);
      if (q > 0) b.box(c, y + 0.68, z + 0.216, 0.35, 1.15, 0.012, MAT.metal, 0xb9c6ca, 0);
      b.box(x + q * 0.035, y + 0.98, z + 0.245, 0.018, 0.12, 0.022, MAT.metal, 0xb9a45a, 0);
    }
    b.box(x - 0.2, y + 1.98, z, 0.5, 0.2, 0.34, MAT.plaster, 0xa98a5e, 0);
  } else if (kind === 4) {
    // fridge
    const t = pick(r, [0xe4e6e6, 0xc9d6d2, 0x9fb1b8]);
    b.box(x, y + 0.04, z, 0.64, 1.62, 0.6, MAT.metal, t);
    b.box(x, y + 1.12, z + 0.305, 0.62, 0.015, 0.012, MAT.metal, 0x3a4045, 0);
    b.box(x, y, z, 0.6, 0.05, 0.54, MAT.metal, 0x2b2f32, 0);
    b.box(x + 0.12, y + 1.3, z + 0.306, 0.16, 0.12, 0.008, MAT.plaster, 0xd8a020, 0);
    b.box(x + 0.05, y + 0.86, z + 0.306, 0.12, 0.17, 0.008, MAT.plaster, 0xe9e5da, 0);
    b.soft(x + 0.05, y + 1.66, z, 0.42, 0.18, 0.3, 0xc9b48a);
    for (const h of [0.62, 1.22]) b.box(x - 0.25, y + h, z + 0.32, 0.03, 0.34, 0.035, MAT.metal, 0x50575c, 0);
  } else if (kind === 5) {
    // kitchen counter with a two-burner stove and a basin
    b.box(x, y, z, 1.9, 0.82, 0.52, MAT.brick, 0xffffff);
    b.box(x, y + 0.82, z, 1.96, 0.05, 0.58, MAT.concrete, 0xc9c4b8, 0);
    b.box(x - 0.5, y + 0.87, z, 0.66, 0.09, 0.38, MAT.metal, 0x8d979c, 0);
    for (const s of [-0.16, 0.16]) b.cyl(x - 0.5 + s, y + 0.96, z, 0.085, 0.025, MAT.metal, 0x1b1c1e, 0);
    b.cyl(x + 0.45, y + 0.87, z, 0.2, 0.1, MAT.metal, 0xb9c1c4, 0);
    b.box(x, y + 1.55, z - 0.16, 1.5, 0.04, 0.24, MAT.wood, wood, 0);
    for (let i = 0; i < 5; i++) b.cyl(x - 0.55 + i * 0.27, y + 1.59, z - 0.16, 0.05 + r() * 0.03, 0.12 + r() * 0.12, MAT.metal, pick(r, [0xb3261e, 0xd8a020, 0xe8e6de, 0x3b6f4d]), 0);
  } else if (kind === 6 || kind === 7) {
    // shop shelving, along x or along z
    const along = kind === 6;
    const L = 1.5;
    const g = makeRng(((x * 97 + z * 31 + y * 13) * 100) | 0);
    const put = (u: number, h: number, v: number, w: number, hh: number, d: number, m: number, t: number, c: 0 | 1) => (along ? b.box(x + u, y + h, z + v, w, hh, d, m, t, c) : b.box(x + v, y + h, z + u, d, hh, w, m, t, c));
    put(0, 0, 0, L, 1.75, 0.34, -1, 0, 1);
    for (const s of [-1, 1]) put(s * (L / 2 - 0.02), 0, 0, 0.04, 1.8, 0.36, MAT.metal, 0xb9c1c4, 0);
    for (let k = 0; k < 5; k++) {
      put(0, 0.08 + k * 0.42, 0, L, 0.03, 0.36, MAT.metal, 0xc9d0d2, 0);
      if (k > 3) continue;
      // rows of packaged goods: one block each, the packages themselves are painted by the material
      const y0 = y + 0.11 + k * 0.42;
      for (let i = 0; i < 3; i++) if (g() < 0.86) {
        const hh = 0.17 + g() * 0.13;
        put(-L / 2 + 0.27 + i * 0.48, 0.11 + k * 0.42, (g() - 0.5) * 0.05, 0.44, hh, 0.2 + g() * 0.06, MAT.goods, (Math.floor(g() * 256) << 16) | (Math.floor((((y0 % 1) + 1) % 1) * 255) << 8) | Math.round(hh * 510), 0);
      }
    }
  } else if (kind === 8) {
    // plastic stools round a folding table
    b.box(x, y + 0.7, z, 1.15, 0.05, 0.75, MAT.metal, 0xb9c1c4);
    for (const sx of [-0.48, 0.48]) for (const sz of [-0.28, 0.28]) b.box(x + sx, y, z + sz, 0.035, 0.7, 0.035, MAT.metal, 0x6a7277, 0);
    const t = pick(r, [0xb3261e, 0x1f5fa8, 0x1d7a4c]);
    for (const [sx, sz] of [[-0.35, 0.72], [0.4, 0.68], [0.05, -0.74]]) {
      b.box(x + sx, y + 0.42, z + sz, 0.3, 0.04, 0.3, MAT.plaster, t, 0);
      for (const a of [-0.11, 0.11]) for (const c of [-0.11, 0.11]) b.box(x + sx + a, y, z + sz + c, 0.035, 0.42, 0.035, MAT.plaster, t, 0);
    }
  } else if (kind === 9) {
    // woven floor mat
    const t = pick(r, [0x9a3b32, 0x35506b, 0x5a7a4a, 0xb8863a]);
    b.box(x, y + 0.012, z, 1.9, 0.012, 1.25, MAT.plaster, 0xc9b48a, 0);
    for (let i = 0; i < 5; i++) b.box(x - 0.76 + i * 0.38, y + 0.016, z, 0.12, 0.012, 1.25, MAT.plaster, t, 0);
  } else {
    // settee: wooden frame on legs, arms with a rest on top, loose cushions
    const t = [0x59636b, 0x7a4a3a, 0x5d6a4c, 0x8a7350][Math.abs(Math.round(x * 7 + z * 13)) % 4];
    const lit = t + 0x0c0c0c;
    b.box(x, y, z, 1.7, 0.42, 0.8, -1, 0);
    b.box(x, y + 0.42, z - 0.3, 1.7, 0.42, 0.2, -1, 0);
    for (const q of [-1, 1]) for (const e of [-0.34, 0.34]) b.box(x + q * 0.8, y, z + e, 0.07, 0.6, 0.07, MAT.wood, 0x6f5334, 0);
    b.box(x, y + 0.18, z + 0.36, 1.62, 0.1, 0.04, MAT.wood, 0x7d5f3e, 0);
    b.box(x, y + 0.24, z, 1.6, 0.05, 0.72, MAT.wood, 0x7d5f3e, 0);
    b.box(x, y + 0.24, z - 0.37, 1.6, 0.62, 0.04, MAT.wood, 0x7d5f3e, 0);
    for (const q of [-1, 1]) {
      b.box(x + q * 0.8, y + 0.6, z, 0.1, 0.045, 0.82, MAT.wood, 0x8b6b47, 0);
      b.soft(x + q * 0.385, y + 0.27, z + 0.03, 0.8, 0.19, 0.74, lit);
      b.box(x + q * 0.385, y + 0.3, z + 0.03, 0.74, 0.11, 0.7, MAT.plaster, t, 0);
      b.box(x + q * 0.385, y + 0.45, z - 0.27, 0.72, 0.37, 0.13, MAT.plaster, t, 0);
      b.soft(x + q * 0.385, y + 0.74, z - 0.27, 0.76, 0.14, 0.17, lit);
    }
    b.soft(x - 0.58, y + 0.47, z - 0.1, 0.36, 0.3, 0.16, 0xb8863a);
  }
}

function house(r: Rng, two: boolean): Prefab {
  const b = new B();
  const W = two ? 10.5 : 9 + Math.floor(r() * 3);
  const D = two ? 8.6 : 7.4 + Math.floor(r() * 2);
  const wall = pick(r, WALLS);
  const roof = pick(r, ROOFS);
  const brickBase = r() < 0.45;
  const th = 0.22;
  const P = 0.36;
  const H = 3.0;
  const hw = W / 2;
  const hd = D / 2;
  b.box(0, -1.4, 0, W + 0.5, 1.4 + P, D + 0.5, MAT.concrete, 0xb8b4aa);
  b.box(0, P, 0, W - 0.1, 0.015, D - 0.1, MAT.floor, 0xd6cdbd, 0);
  b.box(0, -0.6, hd + 0.75, 1.8, 0.78, 0.7, MAT.concrete, 0xb0aca2);
  const front: Array<[number, number, number, number]> = [[-hw * 0.52, 1.5, 0.95, 2.2], [0, 1.16, 0, 2.2], [hw * 0.55, 1.5, 0.95, 2.2]];
  const mat = brickBase ? MAT.brick : MAT.plaster;
  const tint = brickBase ? 0xffffff : wall;
  b.wall('x', hd - th / 2, -hw, hw, P, H, th, mat, tint, front);
  const rear: typeof front = [[-hw * 0.4, 1.5, 0.95, 2.2], [hw * 0.62, 1.1, 0, 2.2]];
  b.wall('x', -hd + th / 2, -hw, hw, P, H, th, mat, tint, rear);
  const shut = [0x6f8a7c, 0x8a5f3c, 0x5f7f96, 0x7a4a34, 0x9a8a62][Math.floor(W * 7 + roof) % 5];
  const cloth = [0xc9a58a, 0x9fb1b8, 0xb9b58c, 0xc7b7a0][(wall >> 3) % 4];
  b.windows('x', hd - th / 2, P, th, 1, front, shut, cloth);
  b.windows('x', -hd + th / 2, P, th, -1, rear, shut, cloth);
  b.windows('z', -hw + th / 2, P, th, -1, [[0, 1.4, 0.95, 2.2]], shut, cloth);
  b.windows('z', hw - th / 2, P, th, 1, [[hd * 0.35, 1.4, 0.95, 2.2]], shut, cloth);
  if (brickBase) {
    const paint = [0xe3dcc6, 0xcfd9cf, 0xd9cdb6, 0xc6d3d6][(roof >> 2) % 4];
    b.skin('x', hd - th, -hw + th, hw - th, P, H, -1, paint, front);
    b.skin('x', -hd + th, -hw + th, hw - th, P, H, 1, paint, rear);
    b.skin('z', -hw + th, -hd + th, hd - th, P, H, 1, paint, [[0, 1.4, 0.95, 2.2]]);
    b.skin('z', hw - th, -hd + th, hd - th, P, H, -1, paint, [[hd * 0.35, 1.4, 0.95, 2.2]]);
  }
  // skirting along the inner faces
  b.dado('x', hd - th, -hw + th, hw - th, P, -1, 0x7d6a52, front, 0.11);
  b.dado('x', -hd + th, -hw + th, hw - th, P, 1, 0x7d6a52, rear, 0.11);
  b.dado('z', -hw + th, -hd + th, hd - th, P, 1, 0x7d6a52, [], 0.11);
  b.dado('z', hw - th, -hd + th, hd - th, P, -1, 0x7d6a52, [], 0.11);
  b.wall('z', -hw + th / 2, -hd + th, hd - th, P, H, th, mat, tint, [[0, 1.4, 0.95, 2.2]]);
  b.wall('z', hw - th / 2, -hd + th, hd - th, P, H, th, mat, tint, [[hd * 0.35, 1.4, 0.95, 2.2]]);
  b.nav.push({ out: [0, hd + 2.0], in: [0, hd - 1.4] }, { out: [hw * 0.62, -hd - 1.8], in: [hw * 0.62, -hd + 1.4] });
  b.leaf('x', hd - th / 2, 0, 1.16, P, 2.2, th, -1, -1, 0x7a5a38);
  b.leaf('x', -hd + th / 2, hw * 0.62, 1.1, P, 2.2, th, 1, 1, 0x7a5a38);
  const px = two ? -0.9 : hw * 0.12;
  b.wall('z', px, -hd + th, hd * 0.12, P, H, 0.14, MAT.plaster, 0xe8e2d4, [[-hd * 0.35, 1.05, 0, 2.15]]);
  furniture(b, r, -hw + 1.3, P, -hd + 1.5, 1);
  furniture(b, r, -hw + 1.4, P, hd - 1.2, r() < 0.5 ? 3 : 0);
  if (!two) furniture(b, r, hw - 0.9, P, -hd * 0.1, 0);
  furniture(b, r, -hw * 0.3, P, -hd + 0.5, 2);
  furniture(b, r, (px + hw * 0.62 - 0.55) / 2, P, -hd + th + 0.32, 5);
  if (!two) furniture(b, r, hw - 0.62, P, -hd + th + 0.36, 4);
  else furniture(b, r, hw * 0.52, P, hd - 1.7, 8);
  furniture(b, r, -hw * 0.5, P, hd * 0.2, 9);
  b.print(px - 0.07, P + 1.55, hd * 0.0, 3, 0.4, 0.58, PRINT.calendar);
  b.print(-hw + th, P + 1.6, -hd * 0.64, 1, 0.82, 0.56, W > 10 ? PRINT.sea : PRINT.boats);
  b.fan(-hw * 0.48, P + H, hd * 0.25);
  b.spot(-hw + 2.4, P, -hd + 1.8, 1);
  b.spot(-hw * 0.45, P, hd - 1.6, 1);
  b.spot(hw - 1.4, P, hd - 1.3, 1);
  let top = P + H;
  if (two) {
    // stair well along the right wall
    const sx = hw - th - 0.62;
    const run = 4.3;
    b.stairs(sx, -hd + th + 1.35, 1, P, H + 0.2, run, 1.2, MAT.wood, 0xa07d52, 1);
    const holeZ0 = -hd + th + 1.2;
    const holeZ1 = holeZ0 + run + 0.15;
    const hx0 = sx - 0.65;
    b.box((-hw + hx0) / 2, top, 0, hx0 + hw, 0.2, D, MAT.floor, 0xcfc6b6);
    b.box((hx0 + hw) / 2, top, (-hd + holeZ0) / 2, hw - hx0, 0.2, holeZ0 + hd, MAT.floor, 0xcfc6b6);
    b.box((hx0 + hw) / 2, top, (holeZ1 + hd) / 2, hw - hx0, 0.2, hd - holeZ1, MAT.floor, 0xcfc6b6);
    b.railing(hx0 - 0.03, holeZ0, hx0 - 0.03, holeZ1, top + 0.2, MAT.wood, 0x8c6b45, 0x6d4f31);
    b.railing(hx0, holeZ0 - 0.03, hw - th, holeZ0 - 0.03, top + 0.2, MAT.wood, 0x8c6b45, 0x6d4f31);
    b.belt(W, D, top, th, MAT.concrete, 0xc9c4b8);
    top += 0.2;
    const H2 = 2.8;
    b.wall('x', hd - th / 2, -hw, hw, top, H2, th, MAT.plaster, wall, [[-hw * 0.52, 1.5, 0.9, 2.15], [hw * 0.1, 1.05, 0, 2.15], [hw * 0.6, 1.5, 0.9, 2.15]]);
    b.wall('x', -hd + th / 2, -hw, hw, top, H2, th, MAT.plaster, wall, [[-hw * 0.4, 1.5, 0.9, 2.15], [hw * 0.45, 1.5, 0.9, 2.15]]);
    b.wall('z', -hw + th / 2, -hd + th, hd - th, top, H2, th, MAT.plaster, wall, [[0, 1.4, 0.9, 2.15]]);
    b.wall('z', hw - th / 2, -hd + th, hd - th, top, H2, th, MAT.plaster, wall, [[hd * 0.6, 1.2, 0.9, 2.15]]);
    b.windows('x', hd - th / 2, top, th, 1, [[-hw * 0.52, 1.5, 0.9, 2.15], [hw * 0.6, 1.5, 0.9, 2.15]], shut, cloth);
    b.windows('x', -hd + th / 2, top, th, -1, [[-hw * 0.4, 1.5, 0.9, 2.15], [hw * 0.45, 1.5, 0.9, 2.15]], shut, cloth);
    b.windows('z', -hw + th / 2, top, th, -1, [[0, 1.4, 0.9, 2.15]], shut, cloth);
    // balcony
    b.box(hw * 0.1, top - 0.2, hd + 0.7, 4.2, 0.18, 1.4, MAT.concrete, 0xc4c0b6);
    b.box(hw * 0.1, top + 0.0, hd + 1.36, 4.2, 0.9, 0.07, MAT.wood, 0x9a7a50);
    for (const s of [-1, 1]) b.box(hw * 0.1 + s * 2.07, top, hd + 0.7, 0.07, 0.9, 1.4, MAT.wood, 0x9a7a50);
    b.leaf('x', hd - th / 2, hw * 0.1, 1.05, top, 2.15, th, -1, -1, 0x8a6a45);
    // bedroom on the left, family room by the stairs
    const bx = -1.15;
    b.wall('z', bx, -hd + th, hd - th, top, H2, 0.12, MAT.plaster, 0xe8e2d4, [[0.5, 1.1, 0, 2.1]]);
    b.leaf('z', bx, 0.5, 1.1, top, 2.1, 0.12, -1, -1, 0x8a6a45);
    furniture(b, r, -hw + 1.3, top, hd - 1.6, 1);
    furniture(b, r, -hw + 1.3, top, -hd + 0.5, 2);
    furniture(b, r, -2.3, top, -hd + 0.75, 0);
    furniture(b, r, 0.95, top, -hd + 0.75, 3);
    furniture(b, r, 1.0, top, -1.6, 9);
    b.print(bx - 0.06, top + 1.55, -1.7, 3, 0.86, 0.58, PRINT.boats);
    b.print(bx + 0.06, top + 1.6, -1.5, 1, 0.36, 0.36, PRINT.clock);
    b.spot(-hw + 2.6, top, -hd + 1.6, 2);
    b.spot(1.2, top, 0.6, 2);
    b.spot(-hw + 2.6, top, hd - 2.6, 1);
    top += H2;
  } else {
    // front porch
    b.box(0, P + 2.55, hd + 1.1, W * 0.62, 0.1, 2.2, MAT.steel, roof);
    for (const s of [-1, 1]) b.box(s * W * 0.29, -0.6, hd + 2.05, 0.13, P + 3.1, 0.13, MAT.wood, 0x8a6d48);
  }
  b.box(0, top, 0, W, 0.12, D, MAT.wood, 0xc9b896);
  b.gable(0, top + 0.12, 0, W + 1.1, D * 0.27, D + 1.3, MAT.tile, roof);
  for (const s of [-1, 1]) b.pipe(s * (hw + 0.05), -s * (hd - 0.3), 0.05, top + 0.05, s * (hw + 0.2), -s * (hd + 0.66));
  // wall-mounted AC unit with its grille, bracket and pipe, the power meter, water jar
  b.box(-hw - 0.2, P + 2.2, -hd * 0.5, 0.36, 0.55, 0.85, MAT.metal, 0xe4e6e6, 0);
  b.box(-hw - 0.386, P + 2.26, -hd * 0.5 + 0.1, 0.012, 0.43, 0.46, MAT.metal, 0x3a4045, 0);
  for (let i = 0; i < 6; i++) b.box(-hw - 0.395, P + 2.29 + i * 0.07, -hd * 0.5 + 0.1, 0.01, 0.018, 0.46, MAT.metal, 0xc9cdcd, 0);
  for (const q of [-0.3, 0.3]) b.box(-hw - 0.2, P + 2.14, -hd * 0.5 + q, 0.42, 0.05, 0.04, MAT.metal, 0x6f7679, 0);
  b.box(-hw - 0.03, 0.2, -hd * 0.5 + 0.36, 0.05, P + 2.0, 0.06, MAT.plaster, 0xd9d6cc, 0);
  b.box(hw * 0.27, P + 1.5, hd + 0.06, 0.2, 0.28, 0.1, MAT.metal, 0x9aa2a5, 0);
  b.box(hw * 0.27, P + 1.78, hd + 0.03, 0.03, 1.1, 0.03, MAT.metal, 0x55595a, 0);
  b.cyl(hw + 0.85, -0.3, -hd * 0.4, 0.42, 1.15, MAT.concrete, 0x9a7358);
  return b.done(W, D);
}

/** Thai-style wooden house on stilts. */
function stilt(r: Rng): Prefab {
  const b = new B();
  const W = 8.4;
  const D = 6.6;
  const F = 2.15;
  const wood = pick(r, [0xb58a5a, 0x9c7650, 0xc49a6a]);
  const roof = pick(r, ROOFS);
  const hw = W / 2;
  const hd = D / 2;
  for (const x of [-hw + 0.3, 0, hw - 0.3]) for (const z of [-hd + 0.3, hd - 0.3, hd + 1.9]) b.box(x, -1.6, z, 0.26, F + 1.6 + (z > hd ? 2.3 : 0), 0.26, MAT.wood, 0x7a5a3a);
  b.box(0, F, 1.1, W, 0.16, D + 2.2, MAT.wood, wood);
  const y = F + 0.16;
  const th = 0.13;
  b.wall('x', hd - th / 2, -hw, hw, y, 2.6, th, MAT.wood, wood, [[-hw * 0.5, 1.2, 0.85, 2.0], [hw * 0.25, 1.1, 0, 2.1]], 0x6d4f31);
  b.wall('x', -hd + th / 2, -hw, hw, y, 2.6, th, MAT.wood, wood, [[-hw * 0.45, 1.2, 0.85, 2.0], [hw * 0.45, 1.2, 0.85, 2.0]], 0x6d4f31);
  b.wall('z', -hw + th / 2, -hd + th, hd - th, y, 2.6, th, MAT.wood, wood, [[0, 1.2, 0.85, 2.0]], 0x6d4f31);
  b.wall('z', hw - th / 2, -hd + th, hd - th, y, 2.6, th, MAT.wood, wood, [[0, 1.2, 0.85, 2.0]], 0x6d4f31);
  const shut = [0x5f7f96, 0x6f8a7c, 0x7a5a3a][Math.floor(roof / 7) % 3];
  b.windows('x', hd - th / 2, y, th, 1, [[-hw * 0.5, 1.2, 0.85, 2.0]], shut, 0xb9a58a);
  b.windows('x', -hd + th / 2, y, th, -1, [[-hw * 0.45, 1.2, 0.85, 2.0], [hw * 0.45, 1.2, 0.85, 2.0]], shut, 0xb9a58a);
  b.windows('z', -hw + th / 2, y, th, -1, [[0, 1.2, 0.85, 2.0]], shut, 0xb9a58a);
  b.windows('z', hw - th / 2, y, th, 1, [[0, 1.2, 0.85, 2.0]], shut, 0xb9a58a);
  for (const s of [-1, 1]) b.box(s * hw, y, hd + 1.1, 0.07, 0.85, 2.2, MAT.wood, 0x85633f);
  b.box(-hw * 0.32, y, hd + 2.16, W * 0.68, 0.85, 0.07, MAT.wood, 0x85633f);
  b.stairs(hw * 0.68, hd + 2.2 + 3.1, 3, -0.15, F + 0.31, 3.1, 1.5, MAT.wood, 0x8f6c45, 3, 6);
  b.leaf('x', hd - th / 2, hw * 0.25, 1.1, y, 2.1, th, -1, 1, 0x7a5a38);
  furniture(b, r, -hw + 1.2, y, -hd + 1.4, 1);
  furniture(b, r, hw - 1.1, y, -hd + 0.8, 2);
  b.print(0, y + 1.5, -hd + th, 0, 0.4, 0.58, PRINT.calendar);
  b.spot(-hw + 2.5, y, -hd + 1.6, 1);
  b.spot(hw * 0.4, y, -0.6, 2);
  b.spot(-hw * 0.4, y, hd + 1.1, 1);
  b.crate(-hw + 1.4, 0, 0, 0.9);
  b.spot(0.8, 0, -0.5, 0);
  b.box(0, y + 2.6, 0, W, 0.1, D, MAT.wood, wood);
  b.gable(0, y + 2.7, 0, W + 1.4, D * 0.46, D + 1.1, MAT.tile, roof);
  b.parts.push({ k: 1, x: 0, y: y + 2.35, z: hd + 1.1, w: W + 0.8, h: 0.55, d: 2.7, m: MAT.steel, t: roof, c: 0 });
  b.nav.push({ out: [hw * 0.68, hd + 6.2], in: [hw * 0.68, hd + 1.2] });
  return b.done(W, D);
}

/** oil paint for the lower walls */
const DADO = [0x7aa99c, 0x8fb0c4, 0xc49f62, 0xb58270, 0x8aa974];

function shop(r: Rng): Prefab {
  const b = new B();
  const units = 3 + Math.floor(r() * 3);
  const U = 4.6;
  const D = 10.5;
  const H = 3.15;
  const W = units * U;
  const hd = D / 2;
  const th = 0.2;
  const floors = 2 + (r() < 0.6 ? 1 : 0);
  b.box(0, -1.4, 0, W + 0.2, 1.52, D + 0.2, MAT.concrete, 0xaeaaa0);
  b.box(0, -1.4, hd + 1.1, W + 0.2, 1.48, 2.2, MAT.concrete, 0xa39f96);
  const G = 0.12;
  // every flight climbs the same way, one above the other, so there is a full storey of headroom
  const z0 = -hd + 1.6;
  const run = 4.4;
  const SW = 1.2;
  for (let u = 0; u < units; u++) {
    const cx = -W / 2 + U * (u + 0.5);
    const tint = pick(r, SHOP);
    const open = r() < 0.72;
    const stairsUnit = u % 2 === 0;
    const xl = cx - U / 2;
    const xr = cx + U / 2;
    const sx = xr - th / 2 - SW / 2;
    const hx0 = sx - SW / 2 - 0.06;
    // the faces of the side walls this unit sees
    const fl = xl + (u ? th / 2 : th);
    const fr = xr - (u < units - 1 ? th / 2 : th);
    for (let f = 0; f < floors; f++) {
      const y = G + f * H;
      if (f === 0 || !stairsUnit) b.box(cx, y, 0, U - 0.02, 0.015, D, MAT.floor, 0xcfc8ba, 0);
      else {
        b.box((xl + hx0) / 2, y, 0, hx0 - xl, 0.015, D, MAT.floor, 0xcfc8ba, 0);
        b.box((hx0 + xr) / 2, y, (z0 + run + 0.1 + hd) / 2, xr - hx0, 0.015, hd - z0 - run - 0.1, MAT.floor, 0xcfc8ba, 0);
        b.box((hx0 + xr) / 2, y, (-hd + z0 - 0.1) / 2, xr - hx0, 0.015, z0 - 0.1 + hd, MAT.floor, 0xcfc8ba, 0);
      }
      if (f === 0) {
        if (open) b.wall('x', hd - th / 2, xl, xr, y, H - 0.2, th, MAT.plaster, tint, [[cx, 3.4, 0, 2.5, 9]]);
        else {
          b.wall('x', hd - th / 2, xl, xr, y, H - 0.2, th, MAT.plaster, tint, [[cx + 1.3, 1.05, 0, 2.2]]);
          b.leaf('x', hd - th / 2, cx + 1.3, 1.05, y, 2.2, th, -1, -1, 0x6f7f86, MAT.metal);
          b.box(cx - 0.6, y, hd + 0.02, 2.4, 2.45, 0.06, MAT.steel, 0x9aa3a8, 0);
        }
        b.box(cx, y + 2.55, hd + 1.0, U - 0.1, 0.09, 2.0, MAT.steel, pick(r, SIGN));
        b.box(cx, y + 2.68, hd + 0.52, U - 0.7, 0.94, 0.14, MAT.metal, pick(r, SIGN), 0);
      } else {
        b.wall('x', hd - th / 2, xl, xr, y, H - 0.2, th, MAT.plaster, tint, [[cx - 0.95, 1.35, 0.85, 2.2], [cx + 0.95, 1.35, 0.85, 2.2]]);
        b.box(cx, y - 0.02, hd + 0.18, U, 0.16, 0.5, MAT.concrete, 0xc9c5ba, 0);
        if (r() < 0.5) b.box(cx + 1.6, y + 0.35, hd + 0.3, 0.8, 0.52, 0.4, MAT.metal, 0xdfe2e2, 0);
      }
      b.wall('x', -hd + th / 2, xl, xr, y, H - 0.2, th, MAT.plaster, tint, f === 0 ? [[cx - 1.2, 1.05, 0, 2.15]] : [[cx, 1.4, 0.95, 2.15]]);
      if (f === 0) b.leaf('x', -hd + th / 2, cx - 1.2, 1.05, y, 2.15, th, 1, 1, 0x7a5c3c);
      // slab above, with a stair hole on stair units
      const sy = y + H - 0.2;
      if (stairsUnit) {
        const last = f === floors - 1;
        const h0 = last ? z0 + 0.6 : z0 - 0.1;
        b.stairs(sx, z0, 1, y, H, run, SW, MAT.concrete, 0xbab5aa, 1);
        b.box((xl + hx0) / 2, sy, 0, hx0 - xl, 0.2, D, MAT.concrete, 0xc8c3b8);
        b.box((hx0 + xr) / 2, sy, (-hd + h0) / 2, xr - hx0, 0.2, h0 + hd, MAT.concrete, 0xc8c3b8);
        b.box((hx0 + xr) / 2, sy, (z0 + run + 0.02 + hd) / 2, xr - hx0, 0.2, hd - z0 - run - 0.02, MAT.concrete, 0xc8c3b8);
        if (last) b.stairHead(hx0, xr - th / 2, h0, z0 + run + 1.35, y + H, MAT.plaster, tint);
        else b.railing(hx0 - 0.03, z0 + 0.55, hx0 - 0.03, z0 + run + 0.02, y + H);
      } else b.box(cx, sy, 0, U, 0.2, D, MAT.concrete, 0xc8c3b8);
      const paint = DADO[(u * 2 + f * 3) % DADO.length];
      const door: Array<[number, number, number, number]> = f > 0 ? [[hd - 2.6, 1.15, 0, 2.15]] : [];
      const pane: Array<[number, number, number, number]> = f > 0 ? [[0, 6, 0.95, 2.15]] : [];
      b.dado('z', fl, -hd + th, hd - th, y, 1, paint, u ? door : pane);
      b.dado('z', fr, -hd + th, hd - th, y, -1, paint, u < units - 1 ? door : pane);
      b.dado('x', -hd + th, fl, fr, y, 1, paint, f === 0 ? [[cx - 1.2, 1.05, 0, 2.15]] : [[cx, 1.4, 0.95, 2.15]]);
      const white = 0xf3f0e6;
      if (stairsUnit) {
        b.box((fl + hx0) / 2, sy - 0.02, 0, hx0 - fl, 0.02, D - 0.4, MAT.plaster, white, 0);
        b.box((hx0 + fr) / 2, sy - 0.02, (z0 + run + 0.02 + hd - th) / 2, fr - hx0, 0.02, hd - th - z0 - run - 0.02, MAT.plaster, white, 0);
      } else b.box((fl + fr) / 2, sy - 0.02, 0, fr - fl, 0.02, D - 0.4, MAT.plaster, white, 0);
      b.tube(cx - 0.7, sy - 0.02, f ? 2.6 : 0.4);
      if (f === 0) {
        b.fan(cx - 0.7, sy - 0.02, 2.6, u);
        b.print(fl + 0.012, y + 1.72, -0.5, 1, 1.5, 0.95, u % 3 === 1 ? PRINT.ice : PRINT.prices);
        b.print(fl + 0.012, y + 1.55, 1.2, 1, 0.4, 0.58, PRINT.calendar);
        if (!stairsUnit) b.print(fr - 0.012, y + 2.15, 0.2, 3, 0.36, 0.36, PRINT.clock);
      } else if (stairsUnit) b.print(fl + 0.012, y + 1.6, 3.4 - (u ? 2.6 : 0), 1, 0.86, 0.58, f > 1 ? PRINT.sea : PRINT.boats);
      else b.print(cx - 1.1, y + 1.65, -0.9 + 0.06, 0, 0.86, 0.58, f > 1 ? PRINT.boats : PRINT.sea);
      if (f === 0) {
        if (r() < 0.6) b.box(xl + 0.55, y, -0.5, 0.6, 1.0, 3.4, MAT.wood, 0x96764c);
        furniture(b, r, xl + 0.36, y, 2.6, 7);
        if (r() < 0.6) furniture(b, r, xl + 0.36, y, -3.4, 7);
        if (!stairsUnit) {
          furniture(b, r, xr - 0.36, y, 1.8, 7);
          furniture(b, r, xr - 0.36, y, -1.4, 7);
          if (r() < 0.6) furniture(b, r, cx + 1.1, y, -hd + 0.52, 5);
        } else if (r() < 0.6) furniture(b, r, cx + 1.1, y, 3.1, 8);
        b.spot(cx - 0.6, y, -1.5 + r() * 2, 1);
      } else {
        const tier = f > 1 ? 2 : 1;
        const use = Math.floor(r() * 3);
        if (stairsUnit) {
          // landing side is the living room, the back is for sleeping or storage
          b.spot(cx - 1.0, y, 1.6, tier);
          if (use < 2) {
            furniture(b, r, cx - 1.3, y, -hd + 1.3, 1);
            furniture(b, r, cx - 1.6, y, -1.75, 2);
            furniture(b, r, cx - 1.15, y, hd - 0.9, 0);
            furniture(b, r, cx - 1.1, y, 0.1, 9);
          } else {
            furniture(b, r, xl + 0.36, y, -3.7, 7);
            furniture(b, r, xl + 0.36, y, -1.9, 7);
            b.crate(cx - 1.55, y, 0.2, 0.8);
            b.crate(cx - 1.5, y + 0.8, 0.22, 0.6);
          }
        } else {
          // partition with a doorway between a front and a back room
          const pz = -0.9;
          b.wall('x', pz, xl + th / 2, xr - th / 2, y, H - 0.2, 0.12, MAT.plaster, 0xe8e2d4, [[cx + 0.75, 1.15, 0, 2.15]]);
          b.leaf('x', pz, cx + 0.75, 1.15, y, 2.15, 0.12, -1, 1, 0x8a6a45);
          if (use < 2) {
            furniture(b, r, cx - 1.1, y, pz + 0.55, 3);
            furniture(b, r, cx - 0.9, y, 1.55, 9);
            furniture(b, r, cx + 0.4, y, hd - 0.85, use ? 0 : 8);
            furniture(b, r, cx - 1.4, y, -hd + 1.35, 1);
            furniture(b, r, cx + 1.5, y, -hd + 0.45, 2);
          } else {
            furniture(b, r, cx - 1.2, y, pz + 0.6, 0);
            furniture(b, r, xl + 0.36, y, 4.1, 7);
            furniture(b, r, xl + 0.36, y, -3.4, 7);
            furniture(b, r, xr - 0.36, y, -3.6, 7);
            b.crate(cx + 1.5, y, hd - 0.85, 0.85);
          }
          b.spot(cx + 0.6, y, 1.2, tier);
          b.spot(cx + 0.2, y, -2.7, tier);
        }
      }
      // dividers, upper floors connect to the neighbour through a doorway
      if (u < units - 1) b.wall('z', xr, -hd + th, hd - th, y, H - 0.2, th, MAT.plaster, 0xe3ddcf, f > 0 ? [[hd - 2.6, 1.15, 0, 2.15]] : []);
    }
    b.nav.push({ out: [open ? cx : cx + 1.3, hd + 2.4], in: [open ? cx : cx + 1.3, hd - 1.6] });
    if (r() < 0.6) {
      b.cyl(cx - 0.9, G + floors * H, -hd + 1.4, 0.75, 1.7, MAT.metal, 0x9fb4c0);
    }
  }
  const T = G + floors * H;
  for (let f = 1; f <= floors; f++) for (const s of [-1, 1]) b.box(s * (W / 2 - 0.07), G + f * H - 0.22, 0, 0.2, 0.24, D - 0.1, MAT.concrete, 0xbab5a8);
  const endTint = pick(r, SHOP);
  for (const s of [-1, 1]) for (let f = 0; f < floors; f++) b.wall('z', s * (W / 2 - th / 2), -hd + th, hd - th, G + f * H, H - 0.2, th, MAT.plaster, endTint, f > 0 ? [[s > 0 && units % 2 ? 2.7 : 0, 1.2, 0.95, 2.1]] : []);
  b.box(0, T, hd - 0.1, W, 0.95, 0.2, MAT.plaster, endTint);
  b.box(0, T, -hd + 0.1, W, 0.95, 0.2, MAT.plaster, endTint);
  for (const s of [-1, 1]) b.box(s * (W / 2 - 0.1), T, 0, 0.2, 0.95, D - 0.4, MAT.plaster, endTint);
  // roof clutter: washing line and planters
  const lx = -W / 2 + U * 1.5;
  for (const s of [-1, 1]) b.box(lx + s * 1.5, T, 3.2, 0.06, 1.75, 0.06, MAT.metal, 0x8d979c, 0);
  for (const z of [3.1, 3.3]) b.beam(lx - 1.5, T + 1.7, z, lx + 1.5, T + 1.7, z, 0.012, MAT.metal, 0xd8d8d0);
  for (let i = 0; i < 4; i++) b.box(lx - 1.05 + i * 0.7, T + 0.98 + r() * 0.2, 3.1 + (i % 2) * 0.2, 0.5, 0.72 - r() * 0.2, 0.015, MAT.plaster, pick(r, [0x9fb4c8, 0xc9897a, 0xe6e0d2, 0x6f8a6a, 0xd0b060]), 0);
  b.spot(-W / 2 + U * 1.5, T, 1.6, 2);
  return b.done(W, D + 2);
}

function warehouse(r: Rng, hangar = false): Prefab {
  const b = new B();
  const W = hangar ? 22 : 26;
  const D = hangar ? 20 : 15;
  const H = hangar ? 7.2 : 6;
  const hw = W / 2;
  const hd = D / 2;
  const th = 0.25;
  const tint = pick(r, [0xb7c0c4, 0x8ea3a6, 0xc2b59a, 0x9db09a]);
  b.box(0, -1.4, 0, W + 0.6, 1.5, D + 0.6, MAT.concrete, 0xaaa69c);
  const G = 0.1;
  const brick = !hangar && r() < 0.5;
  const base = brick ? MAT.brick : MAT.concrete;
  for (const s of [-1, 1]) {
    const win: Array<[number, number, number, number, number?]> = hangar ? [] : [-0.68, -0.25, 0.25, 0.68].map((k) => [k * hw, 2.4, 3.2, 4.6]);
    b.wall('x', s * (hd - th / 2), -hw, hw, G, 2.4, th, base, brick ? 0xffffff : 0xc6c2b8, s > 0 ? [[-hw * 0.7, 1.2, 0, 2.2]] : [[hw * 0.7, 1.2, 0, 2.2]]);
    b.wall('x', s * (hd - th / 2), -hw, hw, G + 2.4, H - 2.4, th * 0.7, MAT.steel, tint, win.map(([c, w, a, q]) => [c, w, a - 2.4, q - 2.4]));
    b.wall('z', s * (hw - th / 2), -hd + th, hd - th, G, H, th, MAT.steel, tint, [[0, hangar ? 12 : 4.6, 0, hangar ? 6 : 4.2]]);
    b.nav.push({ out: [s * (hw + 3), 0], in: [s * (hw - 3), 0] });
  }
  for (let i = 0; i <= 4; i++) {
    const x = -hw + 0.35 + (i * (W - 0.7)) / 4;
    for (const s of [-1, 1]) b.box(x, G, s * (hd - 0.42), 0.28, H, 0.28, MAT.metal, 0x5d6a70);
    b.beam(x, G + H, -hd + 0.4, x, G + H, hd - 0.4, 0.2, MAT.metal, 0x5d6a70);
    b.beam(x, G + H, -hd + 0.4, x, G + H + D * 0.12, 0, 0.14, MAT.metal, 0x5d6a70);
    b.beam(x, G + H, hd - 0.4, x, G + H + D * 0.12, 0, 0.14, MAT.metal, 0x5d6a70);
  }
  b.gable(0, G + H, 0, W + 0.8, D * 0.13, D + 0.9, MAT.steel, tint);
  const rows = hangar ? 3 : 6;
  for (let i = 0; i < rows; i++) {
    const x = -hw + 3 + r() * (W - 6);
    const z = (r() < 0.5 ? -1 : 1) * (hd - 2.2 - r() * 1.4);
    const s = 1.1 + r() * 0.3;
    const top = r() < 0.6;
    const side = r() < 0.55;
    // keep the run-up to the mezzanine stairs and the side doors clear
    if (!hangar && z < 0 && x < -hw + 12.4) continue;
    if (Math.abs(x + s * 0.5 - (z > 0 ? -hw * 0.7 : hw * 0.7)) < 2.4) continue;
    b.crate(x, G, z, s);
    if (top) b.crate(x + 0.1, G + s, z, s * 0.85);
    if (side) b.crate(x + s + 0.1, G, z + 0.1, s);
  }
  for (let i = 0; i < (hangar ? 4 : 6); i++) b.spot(-hw + 3 + r() * (W - 6), G, (r() - 0.5) * 4, hangar ? 3 : 1 + (r() < 0.4 ? 1 : 0));
  if (!hangar) {
    // mezzanine
    const m = 3.1;
    b.box(-hw + 3, G + m, -hd + 3.4, 5.4, 0.16, 6, MAT.metal, 0x737c80);
    for (const x of [-hw + 0.6, -hw + 5.5]) for (const z of [-hd + 0.7, -hd + 6.2]) b.box(x, G, z, 0.16, m, 0.16, MAT.metal, 0x596266);
    b.stairs(-hw + 5.7 + 4.4, -hd + 1.4, 2, G, m + 0.16, 4.4, 1.3, MAT.metal, 0x7b8488, 3);
    const my = G + m + 0.16;
    b.railing(-hw + 0.3, -hd + 6.36, -hw + 5.7, -hd + 6.36, my, MAT.metal, 0xd8a52a, 0xd8a52a);
    b.railing(-hw + 5.67, -hd + 2.1, -hw + 5.67, -hd + 6.36, my, MAT.metal, 0xd8a52a, 0xd8a52a);
    furniture(b, r, -hw + 1.3, my, -hd + 5.2, 0);
    furniture(b, r, -hw + 0.9, my, -hd + 0.55, 2);
    b.spot(-hw + 2.6, G + m + 0.16, -hd + 3.2, 3);
    b.spot(-hw + 4.2, G + m + 0.16, -hd + 4.6, 2);
  }
  return b.done(W, D);
}

/** Long single-storey house on a plinth: an office, or a row of classrooms behind a covered walk. */
function row(r: Rng, school: boolean): Prefab {
  const b = new B();
  const W = school ? 24 : 16;
  const D = school ? 7.4 : 7.6;
  const hw = W / 2;
  const hd = D / 2;
  const P = school ? 0.45 : 0.3;
  const H = 3;
  const th = 0.2;
  const tint = school ? 0xf0e3b4 : pick(r, [0xd9e2d6, 0xe6dcc6, 0xcfdbe0]);
  const roof = school ? 0x8e3b2c : pick(r, [0x3f6f8a, 0x5d6f4c, 0x8a4a34]);
  const rooms = school ? 3 : 2;
  const cell = W / rooms;
  b.box(0, -1.4, 0, W + 0.4, 1.4 + P, D + 0.4, MAT.concrete, 0xb7b2a7);
  b.box(0, P, 0, W - 0.1, 0.015, D - 0.1, MAT.floor, 0xc8c0b0, 0);
  // the covered walk along the front
  const walk = school ? 2.1 : 1.5;
  b.box(0, -1.4, hd + 0.2 + walk / 2, W + 0.4, 1.4 + P, walk, MAT.concrete, 0xaea99e);
  for (let i = 0; i <= rooms * 2; i++) b.box(-hw + 0.12 + (i * (W - 0.24)) / (rooms * 2), P, hd + walk, 0.18, H + 0.1, 0.18, MAT.plaster, school ? 0xe9d9a0 : tint);
  const front: Array<[number, number, number, number]> = [];
  const back: Array<[number, number, number, number]> = [];
  for (let k = 0; k < rooms; k++) {
    const c = -hw + cell * (k + 0.5);
    front.push([c - cell * 0.32, 1.1, 0, 2.2], [c + cell * 0.02, 1.7, 0.95, 2.25], [c + cell * 0.32, 1.5, 0.95, 2.25]);
    back.push([c - cell * 0.27, 1.6, 0.95, 2.25], k === 1 ? [c + cell * 0.2, 1.1, 0, 2.2] : [c + cell * 0.2, 1.6, 0.95, 2.25]);
    b.leaf('x', hd - th / 2, c - cell * 0.32, 1.1, P, 2.2, th, -1, -1, school ? 0x3f6f8a : 0x7a5a38);
    b.nav.push({ out: [c - cell * 0.32, hd + walk + 1.6], in: [c - cell * 0.32, hd - 1.4] });
    if (school) {
      // blackboard, the teacher's table and rows of desks
      const side = -hw + cell * k + (k ? 0.1 : th) + 0.04;
      b.box(side, P + 0.95, -0.4, 0.05, 1.15, 3.2, MAT.plaster, 0x24473a, 0);
      b.box(side + 0.01, P + 0.88, -0.4, 0.09, 0.06, 3.3, MAT.wood, 0x9a7750, 0);
      b.print(side + 0.027, P + 0.95 + 0.575, -0.4, 1, 3.1, 1.06, k % 2 ? PRINT.board2 : PRINT.board);
      furniture(b, r, side + 1.5, P, -hd + 1.2, 0);
      for (let u = 0; u < 3; u++) for (let v = 0; v < 2; v++) {
        const x = side + 3.4 + u * 1.35;
        const z = -1.7 + v * 1.7;
        b.box(x, P + 0.68, z, 0.5, 0.04, 0.95, MAT.wood, 0xb58a5a);
        for (const sz of [-0.42, 0.42]) b.box(x, P, z + sz, 0.44, 0.68, 0.035, MAT.metal, 0x6a7277, 0);
        b.box(x + 0.56, P + 0.42, z, 0.36, 0.035, 0.9, MAT.wood, 0xa77b4c, 0);
        for (const sz of [-0.38, 0.38]) b.box(x + 0.56, P, z + sz, 0.3, 0.42, 0.03, MAT.metal, 0x6a7277, 0);
      }
    } else {
      furniture(b, r, c - 1.9, P, -hd + 1.1, 0);
      furniture(b, r, c + (k ? 3.05 : 1.7), P, -hd + 1.3, k ? 1 : 0); // the second room has the back door
      furniture(b, r, c + 0.2, P, -hd + 0.45, 2);
      furniture(b, r, c + 2.4, P, hd - 1.2, k ? 8 : 3);
    }
    {
      const paint = school ? 0x86b4c8 : 0xa3b394;
      const lx = -hw + cell * k + (k ? 0.07 : th);
      const rx = -hw + cell * (k + 1) - (k < rooms - 1 ? 0.07 : th);
      b.dado('z', lx, -hd + th, hd - th, P, 1, paint, k ? [[hd - 1.5, 1.0, 0, 2.1]] : [[0.4, 1.3, 0.95, 2.25]]);
      b.dado('z', rx, -hd + th, hd - th, P, -1, paint, k < rooms - 1 ? [[hd - 1.5, 1.0, 0, 2.1]] : [[0.4, 1.3, 0.95, 2.25]]);
      b.dado('x', hd - th, lx, rx, P, -1, paint, front.slice(-3));
      b.dado('x', -hd + th, lx, rx, P, 1, paint, back.slice(-2));
      b.fan(c, P + H, -0.3, k);
      b.tube(c - 2, P + H, -0.3, 'z');
      b.tube(c + 2, P + H, -0.3, 'z');
      if (school) {
        b.print(rx - 0.012, P + 1.68, -1.7, 3, 1.25, 0.88, PRINT.letters);
        b.print(rx - 0.012, P + 1.62, k < rooms - 1 ? 0.3 : 1.9, 3, 0.62, 0.88, k ? PRINT.island : PRINT.table);
        b.print(lx + 0.012, P + 2.45, -0.4, 1, 0.36, 0.36, PRINT.clock);
      } else {
        b.print(lx + 0.012, P + 1.6, -1.5, 1, 0.42, 0.6, PRINT.calendar);
        b.print(rx - 0.012, P + 1.68, -1.6, 3, 1.3, 0.9, PRINT.notice);
      }
    }
    b.spot(c - cell * 0.1, P, hd - 1.3, 1 + (r() < 0.45 ? 1 : 0));
    b.spot(c + cell * 0.3, P, 0.6, 1 + (r() < 0.35 ? 2 : 0));
    if (k) {
      const x = -hw + cell * k;
      b.wall('z', x, -hd + th, hd - th, P, H, 0.14, MAT.plaster, 0xeee8da, [[hd - 1.5, 1.0, 0, 2.1]]);
      b.leaf('z', x, hd - 1.5, 1.0, P, 2.1, 0.14, 1, 1, 0x7a5a38);
    }
  }
  b.wall('x', hd - th / 2, -hw, hw, P, H, th, MAT.plaster, tint, front, school ? 0x3f6f8a : 0xf2efe6);
  b.wall('x', -hd + th / 2, -hw, hw, P, H, th, MAT.plaster, tint, back, school ? 0x3f6f8a : 0xf2efe6);
  for (const s of [-1, 1]) b.wall('z', s * (hw - th / 2), -hd + th, hd - th, P, H, th, MAT.plaster, tint, [[0.4, 1.3, 0.95, 2.25]], school ? 0x3f6f8a : 0xf2efe6);
  const bx = -hw + cell * 1.5 + cell * 0.2;
  b.box(bx, -0.6, -hd - 0.55, 1.6, 0.6 + P * 0.55, 0.7, MAT.concrete, 0xaaa69b);
  b.leaf('x', -hd + th / 2, bx, 1.1, P, 2.2, th, 1, 1, 0x5b6a5a, MAT.metal);
  b.nav.push({ out: [bx, -hd - 2], in: [bx, -hd + 1.3] });
  if (school) for (const x of [-cell, 0, cell]) b.box(x, -0.5, hd + walk + 0.55, 2.2, 0.5 + P * 0.5, 0.7, MAT.concrete, 0xaaa69b);
  b.box(0, P + H, walk / 2, W, 0.12, D + walk, MAT.wood, 0xd8d2c4);
  b.gable(0, P + H + 0.12, walk / 2, W + 1, 1.9, D + walk + 1.1, school ? MAT.tile : MAT.steel, roof);
  b.box(0, P + H - 0.5, hd + walk + 0.12, W * 0.42, 0.62, 0.08, MAT.plaster, school ? 0x2f5f86 : 0x3f5b4c, 0);
  return b.done(W, D + walk * 2);
}

function tower(r: Rng): Prefab {
  const b = new B();
  const S = 3.4;
  const H = 6.2;
  const hs = S / 2;
  for (const x of [-hs, hs]) for (const z of [-hs, hs]) b.box(x, -1.4, z, 0.24, H + 4.0, 0.24, MAT.wood, 0x7f6646);
  for (const s of [-1, 1]) for (const y of [0.4, 3.2]) {
    b.beam(-hs, y, s * hs, hs, y + 2.4, s * hs, 0.1, MAT.wood, 0x7f6646);
    b.beam(s * hs, y, hs, s * hs, y + 2.4, -hs, 0.1, MAT.wood, 0x7f6646);
  }
  b.box(0, H, 0, S + 0.7, 0.16, S + 0.7, MAT.wood, 0x9c8058);
  const y = H + 0.16;
  for (const s of [-1, 1]) {
    b.box(0, y, s * (hs + 0.28), S + 0.7, 1.0, 0.1, MAT.wood, 0x93774f);
  }
  b.box(-hs - 0.28, y, 0, 0.1, 1.0, S + 0.5, MAT.wood, 0x93774f);
  b.box(hs + 0.28, y, -1.2, 0.1, 1.0, S - 1.9, MAT.wood, 0x93774f);
  // dog-leg stairs on the open side: out along +z, a half landing, back towards -z
  const mid = H / 2 + 0.08;
  const a = hs + 1.05;
  const c = a + 1.16;
  b.stairs(a, -hs - 1.2, 1, 0, mid, 4.2, 1.1, MAT.wood, 0x8e724b, 3, 4);
  b.box((a + c) / 2, mid - 0.16, hs + 0.42, 2.3, 0.16, 1.44, MAT.wood, 0x8e724b);
  b.railing(a - 0.55, hs + 1.12, c + 0.57, hs + 1.12, mid, MAT.wood, 0x7a5a38, 0x6d4f31);
  b.railing(c + 0.56, hs - 0.28, c + 0.56, hs + 1.12, mid, MAT.wood, 0x7a5a38, 0x6d4f31);
  b.railing(a - 0.56, hs - 0.28, a - 0.56, hs + 1.12, mid, MAT.wood, 0x7a5a38, 0x6d4f31);
  const back = hs - 0.3 - 3.4;
  b.stairs(c, hs - 0.3, 3, mid, y - mid, 3.4, 1.1, MAT.wood, 0x8e724b, 3);
  // top landing and the gangway back to the cabin
  b.box((a + c) / 2, H, back - 0.62, 2.3, 0.16, 1.28, MAT.wood, 0x8e724b);
  b.box(hs + 0.78, H, (back - 1.26 + 1.2) / 2, 0.86, 0.16, 1.2 - back + 1.26, MAT.wood, 0x8e724b);
  b.railing(hs + 0.35, back - 1.22, c + 0.57, back - 1.22, y, MAT.wood, 0x7a5a38, 0x6d4f31);
  b.railing(c + 0.56, back - 1.22, c + 0.56, back - 0.04, y, MAT.wood, 0x7a5a38, 0x6d4f31);
  b.railing(hs + 1.2, back + 0.04, hs + 1.2, 1.16, y, MAT.wood, 0x7a5a38, 0x6d4f31);
  b.railing(hs + 0.35, 1.16, hs + 1.2, 1.16, y, MAT.wood, 0x7a5a38, 0x6d4f31);
  for (const [px, pz] of [[c + 0.5, hs + 1.06], [a - 0.5, hs + 1.06], [c + 0.5, back - 1.16], [hs + 0.36, back - 1.16]]) b.box(px, -1.4, pz, 0.16, 1.4 + (pz > 0 ? mid - 0.16 : H), 0.16, MAT.wood, 0x7f6646);
  b.gable(0, y + 2.5, 0, S + 1.4, 0.8, S + 1.4, MAT.steel, 0x5f6a55);
  b.spot(0, y, 0, 3);
  b.spot(-1, y, 0.8, 1);
  b.spot(0, 0, 0, 1);
  void r;
  return b.done(S + 5, S + 3.6);
}

function shack(r: Rng): Prefab {
  const b = new B();
  const tint = pick(r, [0xb0a088, 0x93a19c, 0xa88b6a]);
  const W = 5;
  const D = 4;
  b.box(0, -1.2, 0, W + 0.2, 1.3, D + 0.2, MAT.concrete, 0xa8a49a);
  b.wall('x', D / 2 - 0.05, -W / 2, W / 2, 0.1, 2.5, 0.1, MAT.steel, tint, [[0.8, 1.2, 0, 2.1]], 0x6d5a40);
  b.wall('x', -D / 2 + 0.05, -W / 2, W / 2, 0.1, 2.5, 0.1, MAT.steel, tint, [[-0.8, 1.1, 0.95, 1.9]], 0x6d5a40);
  for (const s of [-1, 1]) b.wall('z', s * (W / 2 - 0.05), -D / 2 + 0.1, D / 2 - 0.1, 0.1, 2.5, 0.1, MAT.wood, 0xa08058, []);
  b.box(0, 2.6, 0.15, W + 0.8, 0.1, D + 1.1, MAT.steel, pick(r, ROOFS));
  b.crate(-1.6, 0.1, -1.1, 0.8);
  b.spot(0.4, 0.1, -0.8, 1);
  b.spot(-0.9, 0.1, 0.6, 1);
  b.nav.push({ out: [0.8, D / 2 + 1.8], in: [0.8, D / 2 - 1.2] });
  return b.done(W, D);
}

/**
 * A public building of plain concrete: the police station (three floors) and the hospital (two, wider, with a drive-up
 * canopy). They carry their names in words only; no badge, seal or cross of any real service is drawn.
 */
function civic(r: Rng, clinic: boolean): Prefab {
  const b = new B();
  const W = clinic ? 28 : 18;
  const D = 12;
  const H = 3.3;
  const hw = W / 2;
  const hd = D / 2;
  const th = 0.26;
  const G = 0.3;
  const tint = clinic ? 0xe6ece8 : 0xe2d3b0;
  const floors = clinic ? 2 : 3;
  /** inner walls: where along the front, where their door is */
  const inner: Array<[number, number]> = clinic ? [[-9, 1.5], [-3.6, 1.5], [3.6, 3.6], [8.6, 3.6]] : [[-3, 1.5], [4, 3.6]];
  b.box(0, -1.4, 0, W + 0.6, 1.7, D + 0.6, MAT.concrete, 0xaca89e);
  b.box(0, -0.6, hd + 0.9, 4, 0.75, 1.1, MAT.concrete, 0xb4b0a6);
  for (let f = 0; f < floors; f++) {
    const y = G + f * H;
    if (f === 0) b.box(0, y, 0, W - 0.1, 0.015, D - 0.1, MAT.floor, 0xc9c2b2, 0);
    else {
      const x1 = hw - th - 1.56;
      b.box((-hw + 0.05 + x1) / 2, y, 0, x1 + hw - 0.05, 0.015, D - 0.1, MAT.floor, 0xc9c2b2, 0);
      b.box((x1 + hw - 0.05) / 2, y, (0.72 + hd - 0.05) / 2, hw - 0.05 - x1, 0.015, hd - 0.05 - 0.72, MAT.floor, 0xc9c2b2, 0);
    }
    const wins = (clinic ? [-0.83, -0.6, -0.39, 0.39, 0.6, 0.83] : [-0.8, -0.48, 0.48, 0.8]).map((k) => [k * hw, 1.7, 0.95, 2.35] as [number, number, number, number]);
    b.wall('x', hd - th / 2, -hw, hw, y, H - 0.2, th, MAT.concrete, tint, [...wins, f === 0 ? [0, 2.4, 0, 2.4] : [0, 2.6, 0.95, 2.35]]);
    b.wall('x', -hd + th / 2, -hw, hw, y, H - 0.2, th, MAT.concrete, tint, [...wins, f === 0 ? [0, 1.2, 0, 2.2] : [0, 1.7, 0.95, 2.35]]);
    b.wall('z', -hw + th / 2, -hd + th, hd - th, y, H - 0.2, th, MAT.concrete, tint, [[-2, 1.6, 0.95, 2.35], [2.4, 1.6, 0.95, 2.35]]);
    b.wall('z', hw - th / 2, -hd + th, hd - th, y, H - 0.2, th, MAT.concrete, tint, [[3.6, 1.4, 0.95, 2.35]]);
    for (const [x, dz] of inner) {
      b.wall('z', x, -hd + th, hd - th, y, H - 0.2, 0.16, MAT.plaster, clinic ? 0xdfe9e6 : 0xe2dccd, [[dz, 1.2, 0, 2.2]]);
      b.leaf('z', x, dz, 1.2, y, 2.2, 0.16, -1, x < 0 ? -1 : 1, clinic ? 0x7fa3a0 : 0x6e5438);
    }
    const sx = hw - th - 0.75;
    const z0 = -hd + 1.7;
    const run = 5;
    const last = f === floors - 1;
    b.stairs(sx, z0, 1, y, H, run, 1.5, MAT.concrete, 0xb5b0a4, 1);
    const hx0 = sx - 0.81;
    const h0 = last ? z0 + 0.9 : z0 - 0.1;
    const sy = y + H - 0.2;
    b.box((-hw + hx0) / 2, sy, 0, hx0 + hw, 0.2, D, MAT.concrete, 0xc4c0b2);
    b.box((hx0 + hw) / 2, sy, (-hd + h0) / 2, hw - hx0, 0.2, h0 + hd, MAT.concrete, 0xc4c0b2);
    b.box((hx0 + hw) / 2, sy, (z0 + run + 0.02 + hd) / 2, hw - hx0, 0.2, hd - z0 - run - 0.02, MAT.concrete, 0xc4c0b2);
    if (last) b.stairHead(hx0, hw - th, h0, z0 + run + 1.4, y + H, MAT.concrete, tint);
    else b.railing(hx0 - 0.03, z0 + 0.55, hx0 - 0.03, z0 + run + 0.02, y + H);
    const paint = clinic ? 0x8ec0b2 : 0x9a6b55;
    const faces: number[] = [-hw + th];
    for (const [x] of inner) faces.push(x - 0.08, x + 0.08);
    faces.push(hw - th);
    const doorsF = [...wins, f === 0 ? [0, 2.4, 0, 2.4] : [0, 2.6, 0.95, 2.35]] as Array<[number, number, number, number]>;
    const doorsB = [...wins, f === 0 ? [0, 1.2, 0, 2.2] : [0, 1.7, 0.95, 2.35]] as Array<[number, number, number, number]>;
    const between = (l: Array<[number, number, number, number]>, a: number, c: number) => l.filter((q) => q[0] > a && q[0] < c);
    for (let i = 0; i < faces.length; i += 2) {
      const [a, c] = [faces[i], faces[i + 1]];
      const la = i ? [[inner[i / 2 - 1][1], 1.2, 0, 2.2]] : [[-2, 1.6, 0.95, 2.35], [2.4, 1.6, 0.95, 2.35]];
      const lc = i / 2 < inner.length ? [[inner[i / 2][1], 1.2, 0, 2.2]] : [[3.6, 1.4, 0.95, 2.35]];
      b.dado('z', a, -hd + th, hd - th, y, 1, paint, la as typeof wins);
      b.dado('z', c, -hd + th, hd - th, y, -1, paint, lc as typeof wins);
      b.dado('x', hd - th, a, c, y, -1, paint, between(doorsF, a, c));
      b.dado('x', -hd + th, a, c, y, 1, paint, between(doorsB, a, c));
      if (i / 2 < inner.length) {
        b.tube((a + c) / 2, sy - 0.02, 2, 'z');
        b.tube((a + c) / 2, sy - 0.02, -2, 'z');
      }
      if (c - a > 4.4 && c < hx0) b.fan((a + c) / 2, sy - 0.02, 0, i);
    }
    const white = 0xf3f1e8;
    b.box((-hw + th + hx0) / 2, sy - 0.02, 0, hx0 + hw - th, 0.02, D - th * 2, MAT.plaster, white, 0);
    b.box((hx0 + hw - th) / 2, sy - 0.02, (z0 + run + 0.02 + hd - th) / 2, hw - th - hx0, 0.02, hd - th - z0 - run - 0.02, MAT.plaster, white, 0);
    if (clinic) {
      b.print(-3.6 + 0.092, y + 1.72, -1, 1, 0.72, 1.02, PRINT.hands);
      b.print(3.6 - 0.092, y + 1.72, -0.6, 3, 0.72, 1.02, PRINT.shots);
      b.print(-9 - 0.092, y + 1.72, -1.4, 3, 0.56, 0.84, PRINT.eyes);
      b.print(-9 + 0.092, y + 1.72, -1.2, 1, 0.72, 1.02, f ? PRINT.shots : PRINT.hands);
      b.print(8.6 - 0.092, y + 1.72, -0.4, 3, 0.56, 0.84, PRINT.eyes);
      b.print(2.3, y + 2.55, -hd + th + 0.012, 0, 0.4, 0.4, PRINT.clock);
    } else {
      b.print(-3 + 0.092, y + 1.72, -1.4, 1, 1.75, 1.2, PRINT.notice);
      b.print(4 - 0.092, y + 1.75, 0.6, 3, 0.74, 1.04, PRINT.helmet);
      b.print(4 - 0.092, y + 1.75, -1.6, 3, 1.15, 1.15, PRINT.island);
      b.print(1.6, y + 2.55, -hd + th + 0.012, 0, 0.4, 0.4, PRINT.clock);
      b.print(-3 - 0.092, y + 1.6, -1.2, 3, 0.42, 0.6, PRINT.calendar);
    }
    if (clinic) {
      // wards: beds in a row; downstairs a long counter faces the entrance
      for (const x of [-hw + 1.4, -hw + 3.5]) furniture(b, r, x, y, -hd + 1.5, 1);
      furniture(b, r, -6.4, y, -hd + 1.5, 1);
      furniture(b, r, 6.2, y, -hd + 1.5, f ? 1 : 0);
      furniture(b, r, -6.3, y, hd - 1.1, 0);
      furniture(b, r, 6.4, y, hd - 1.1, 2);
      if (!f) {
        b.box(0.2, y, -2.2, 3.6, 1.05, 0.6, MAT.wood, 0xb9c9c4);
        b.box(0.2, y + 1.05, -2.2, 3.8, 0.05, 0.75, MAT.floor, 0xdfe5e2, 0);
      }
      b.spot(-hw + 2.4, y, 1.6, 2);
      b.spot(-6.2, y, 0.8, 2 + (f ? 1 : 0));
      b.spot(6.2, y, 0.9, 2);
      b.spot(10, y, 2.4, 1);
    } else furniture(b, r, -hw + 1.6, y, -hd + 1.6, f ? 1 : 0);
    furniture(b, r, 2.2, y, -hd + 1.2, 0); // clear of the back door
    if (!clinic) furniture(b, r, -4.4, y, hd - 0.6, 2);
    if (f === 0) {
      if (!clinic) furniture(b, r, -0.6, y, 2.6, 3);
      furniture(b, r, -hw + 1.5, y, hd - 1.6, 8);
    } else {
      furniture(b, r, 2.9, y, hd - 1.1, 0);
      furniture(b, r, -1.2, y, hd - 1.1, 0);
      if (!clinic) furniture(b, r, -hw + 1.6, y, 3.6, f === 1 ? 1 : 0);
      furniture(b, r, 2.9, y, -hd + 0.55, 2);
    }
    furniture(b, r, clinic ? 9.7 : 5.0, y, -hd + 0.55, 2);
    b.spot(-hw + 2, y, 1, 2 + (f > 0 ? 1 : 0));
    b.spot(0.5, y, 0.5, 2);
    b.spot(0.5, y, -hd + 2.4, 3);
  }
  b.leaf('x', -hd + th / 2, 0, 1.2, G, 2.2, th, 1, 1, 0x5b6a5a, MAT.metal);
  for (const s of [-1, 1] as const) b.leaf('x', hd - th / 2, s * 0.6, 1.2, G, 2.4, th, -1, s, 0x5b6a5a, MAT.metal);
  // a painted band and the board with the name over the door
  for (const s of [-1, 1]) b.box(0, G + H - 0.16, s * (hd + 0.02), W + 0.1, 0.2, 0.06, MAT.plaster, clinic ? 0x2f8a7a : 0x7a2f2a, 0);
  b.box(0, G + H + 0.12, hd + (clinic ? 4.3 : 0.1), clinic ? 9 : 7.6, 0.78, 0.1, MAT.plaster, clinic ? 0x1f6f62 : 0x6a2420, 0);
  if (clinic) {
    // the canopy patients are driven under
    b.box(0, G + H - 0.35, hd + 2.2, 9.4, 0.3, 4.2, MAT.concrete, 0xd4d8d4);
    for (const sx of [-4.3, 4.3]) b.box(sx, -1, hd + 4, 0.42, G + H + 0.7, 0.42, MAT.concrete, 0xd4d8d4);
  }
  const T = G + floors * H;
  for (let f = 1; f < floors; f++) b.belt(W, D, G + f * H - 0.2, th, MAT.concrete, 0xa9a48f);
  for (const s of [-1, 1]) {
    b.box(0, T, s * (hd - 0.12), W, 1.0, 0.24, MAT.concrete, tint);
    b.box(s * (hw - 0.12), T, 0, 0.24, 1.0, D - 0.48, MAT.concrete, tint);
  }
  b.box(-4, T, -2, 3.2, 1.3, 2.2, MAT.metal, 0xb9bdbd);
  b.cyl(1, T, 2, 0.12, 6.5, MAT.metal, 0xb0b0b0, 0);
  b.spot(-1, T, 2.5, 3);
  b.nav.push({ out: [0, hd + 2.6], in: [0, hd - 1.6] }, { out: [0, -hd - 2], in: [0, -hd + 1.6] });
  return b.done(W, clinic ? D + 9 : D);
}

const CAMO = [0x8f9478, 0x7c8468, 0x9a957c];
/** Firing slit: high enough to shoot from standing, low enough to look out of when the knees are bent a little. */
const SLIT: [number, number] = [1.18, 1.78];

/** Command bunker in the middle of the field: two rooms, slits all round, steps to a roof behind sandbags. */
function bunker(r: Rng): Prefab {
  const b = new B();
  const W = 15;
  const D = 9.6;
  const H = 2.7;
  const T = 0.5;
  const t = 0xb1ad9d;
  const hw = W / 2;
  const hd = D / 2;
  const slit = (c: number, w = 1.9): [number, number, number, number, number] => [c, w, SLIT[0], SLIT[1], 9];
  const door = (c: number): [number, number, number, number, number] => [c, 1.5, 0, 2.2, 9];
  b.box(0, -0.5, 0, W, 0.56, D, MAT.floor, 0xa9a596);
  for (const s of [-1, 1]) {
    b.wall('x', s * (hd - T / 2), -hw, hw, 0.06, H, T, MAT.concrete, t, [slit(-5.2), slit(-1.9), slit(1.9), slit(5.2)]);
    b.wall('z', s * (hw - T / 2), -hd + T, hd - T, 0.06, H, T, MAT.concrete, t, [door(s * 2.7), slit(-s * 1.9)]);
  }
  // cross wall with one opening, so nobody sees from door to door
  b.wall('z', 0, -hd + T, hd - T, 0.06, H, 0.3, MAT.concrete, 0xa5a192, [[0, 1.7, 0, 2.2, 9]]);
  b.box(0, H + 0.06, 0, W + 0.7, 0.34, D + 0.7, MAT.concrete, 0x9d998a);
  // lintels over the slits and a painted band, seen from far away
  for (const s of [-1, 1]) for (const x of [-5.2, -1.9, 1.9, 5.2]) b.box(x, SLIT[1] + 0.06, s * (hd + 0.09), 2.3, 0.16, 0.22, MAT.concrete, 0x8f8b7d, 0);
  // furniture: ammunition, a table, a cot
  b.crate(-6.5, 0.06, 3.85, 0.8, 0x6f7a4e);
  b.crate(-6.55, 0.06, 3.08, 0.62, 0x6f7a4e);
  b.crate(6.5, 0.06, -3.85, 0.8, 0x6f7a4e);
  b.box(3.6, 0.06, 0, 1.9, 0.78, 0.9, MAT.wood, 0x8a6b45);
  b.box(-3.6, 0.06, 0, 1.9, 0.78, 0.9, MAT.wood, 0x8a6b45);
  b.box(3.4, 0.84, 0.1, 0.5, 0.3, 0.34, MAT.metal, 0x4e5a3c, 0);
  // steps to the roof on both long sides, mirrored
  const top = H + 0.4;
  b.stairs(-hw + 0.6, hd + 0.35 + 0.62, 0, 0, top, 4.6, 1.2, MAT.concrete, 0xa7a395, 2, 1);
  b.box(-hw + 0.6 + 4.6 + 0.7, top - 0.24, hd + 0.35 + 0.62, 1.42, 0.24, 1.24, MAT.concrete, 0x9d998a);
  b.stairs(hw - 0.6, -hd - 0.35 - 0.62, 2, 0, top, 4.6, 1.2, MAT.concrete, 0xa7a395, 1, 1);
  b.box(hw - 0.6 - 4.6 - 0.7, top - 0.24, -hd - 0.35 - 0.62, 1.42, 0.24, 1.24, MAT.concrete, 0x9d998a);
  // waist-high bags on the roof, open where the steps arrive
  const bags = (x0: number, z0: number, n: number, alongX: boolean) => {
    for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) {
      const o = i * 0.62 + (row % 2 ? 0.3 : 0);
      b.parts.push({ k: 4, x: alongX ? x0 + o : x0, y: top + row * 0.25, z: alongX ? z0 : z0 + o, w: alongX ? 0.64 : 0.44, h: 0.26, d: alongX ? 0.44 : 0.64, m: MAT.plaster, t: [0xa48f68, 0x98845e, 0xae9a73][(i + row) % 3], c: 0 });
    }
    const L = n * 0.62;
    b.box(alongX ? x0 + L / 2 - 0.3 : x0, top, alongX ? z0 : z0 + L / 2 - 0.3, alongX ? L : 0.4, 0.76, alongX ? 0.4 : L, -1, 0);
  };
  bags(0.9, hd, 9, true);
  bags(-6.4, -hd, 9, true);
  bags(-hw, -4.1, 9, false);
  bags(hw, -1.2, 9, false);
  b.nav.push({ out: [-hw - 1.4, -2.7], in: [-hw + 1.6, -2.7] }, { out: [hw + 1.4, 2.7], in: [hw - 1.6, 2.7] });
  b.spot(-5, 0.06, 2, 2);
  b.spot(5, 0.06, -2, 2);
  b.spot(-2, 0.06, -3, 2);
  b.spot(2, 0.06, 3, 1);
  b.spot(0, top, 0, 3);
  void r;
  return b.done(W + 1, D + 3.6);
}

/** Small strongpoint: one room, slits on three sides, door at the back (-x). */
function pillbox(r: Rng): Prefab {
  const b = new B();
  const W = 6;
  const D = 5.2;
  const H = 2.5;
  const T = 0.46;
  const t = 0xa8a897;
  b.box(0, -0.5, 0, W, 0.56, D, MAT.floor, 0xa9a596);
  for (const s of [-1, 1]) b.wall('x', s * (D / 2 - T / 2), -W / 2, W / 2, 0.06, H, T, MAT.concrete, t, [[0.7, 2.2, SLIT[0], SLIT[1], 9]]);
  b.wall('z', W / 2 - T / 2, -D / 2 + T, D / 2 - T, 0.06, H, T, MAT.concrete, t, [[0, 2.7, SLIT[0], SLIT[1], 9]]);
  b.wall('z', -W / 2 + T / 2, -D / 2 + T, D / 2 - T, 0.06, H, T, MAT.concrete, t, [[0.8, 1.45, 0, 2.15, 9]]);
  b.box(0, H + 0.06, 0, W + 0.6, 0.32, D + 0.6, MAT.concrete, 0x96937f);
  b.box(0.2, H + 0.38, 0, W - 1.2, 0.2, D - 1.2, MAT.concrete, 0x8d8a77);
  // earth and nets on top hide it from the air
  for (let i = 0; i < 7; i++) b.box(-2.2 + r() * 4.6, H + 0.44, -1.8 + r() * 3.6, 0.8 + r() * 0.9, 0.16 + r() * 0.12, 0.7 + r() * 0.8, MAT.plaster, pick(r, CAMO), 0);
  b.crate(-1.9, 0.06, -1.65, 0.7, 0x6f7a4e);
  b.nav.push({ out: [-W / 2 - 1.3, 0.8], in: [-W / 2 + 1.5, 0.8] });
  b.spot(0.6, 0.06, 0, 2);
  b.spot(-1, 0.06, 1, 1);
  return b.done(W, D);
}

export function makePrefab(type: BuildingType, seed: number): Prefab {
  const r = makeRng(seed);
  switch (type) {
    case 'house': return house(r, false);
    case 'house2': return house(r, true);
    case 'stilt': return stilt(r);
    case 'shop': return shop(r);
    case 'warehouse': return warehouse(r);
    case 'hangar': return warehouse(r, true);
    case 'office': return row(r, false);
    case 'classroom': return row(r, true);
    case 'tower': return tower(r);
    case 'police': return civic(r, false);
    case 'clinic': return civic(r, true);
    case 'bunker': return bunker(r);
    case 'pillbox': return pillbox(r);
    default: return shack(r);
  }
}
