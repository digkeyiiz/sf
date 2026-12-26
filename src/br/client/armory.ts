import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { GunId } from '../shared/items';

/**
 * Every weapon, drawn for this game from its side profile in millimetres; none follows a real maker's model.
 * u runs forward from the trigger, y up from the bore; the pieces that move are separate geometries.
 */
type P = [number, number, number?];
interface Mat { c: [number, number, number]; r: number; m: number }
// metalness doubles as the finish: 0.05 is wood, up to 0.2 polymer, the rest steel or alloy
const STEEL: Mat = { c: [0.030, 0.031, 0.034], r: 0.46, m: 0.8 };
const ALLOY: Mat = { c: [0.036, 0.037, 0.040], r: 0.58, m: 0.5 };
const DARK: Mat = { c: [0.010, 0.010, 0.011], r: 0.8, m: 0.3 };
const POLY: Mat = { c: [0.022, 0.023, 0.025], r: 0.74, m: 0.1 };
const RUBBER: Mat = { c: [0.013, 0.013, 0.014], r: 0.92, m: 0.1 };
const OLIVE: Mat = { c: [0.066, 0.078, 0.044], r: 0.7, m: 0.1 };
/** green-grey stove enamel, and the pale wood of old rubber trees */
const ENAMEL: Mat = { c: [0.046, 0.060, 0.055], r: 0.55, m: 0.35 };
const TEAK: Mat = { c: [0.205, 0.098, 0.038], r: 0.42, m: 0.05 };
const BRIGHT: Mat = { c: [0.30, 0.305, 0.32], r: 0.32, m: 0.95 };
const SMOKE: Mat = { c: [0.060, 0.045, 0.026], r: 0.2, m: 0.12 };
const BRASS: Mat = { c: [0.46, 0.28, 0.085], r: 0.32, m: 0.92 };
const GLASS: Mat = { c: [0.010, 0.020, 0.026], r: 0.06, m: 0.6 };
const WHITE: Mat = { c: [0.6, 0.6, 0.55], r: 0.6, m: 0.1 };

export interface Weapon {
  body: THREE.BufferGeometry;
  mag: THREE.BufferGeometry | null;
  /** charging handle, bolt or slide: travels back `throw` metres on every shot */
  bolt: THREE.BufferGeometry | null;
  pump: THREE.BufferGeometry | null;
  boltThrow: number;
  /** optic of the bare weapon; hidden when a scope is fitted */
  dot: THREE.BufferGeometry | null;
  /** magnifying scope for guns that take one, on the same mount */
  scope: THREE.BufferGeometry | null;
  muzzle: THREE.Vector3;
  eject: THREE.Vector3;
  /** eye line of the bare sights */
  sight: number;
  /** where the illuminated reticle floats, or null for open sights */
  lens: THREE.Vector3 | null;
  l: [number, number, number];
  r: [number, number, number];
}

/** Trigger to origin: keeps the pistol grip where the hands expect it. */
const U0 = 0.125;
const z = (u: number) => -(u / 1000 + U0);

class Kit {
  parts: THREE.BufferGeometry[] = [];
  private put(g: THREE.BufferGeometry, m: Mat) {
    const q = g.index ? g.toNonIndexed() : g;
    const n = q.attributes.position.count;
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', q.attributes.position);
    o.setAttribute('normal', q.attributes.normal);
    const c = new Float32Array(n * 3);
    const p = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      c.set(m.c, i * 3);
      p[i * 2] = m.r;
      p[i * 2 + 1] = m.m;
    }
    o.setAttribute('color', new THREE.BufferAttribute(c, 3));
    o.setAttribute('aPbr', new THREE.BufferAttribute(p, 2));
    this.parts.push(o);
    return this;
  }
  private path(s: THREE.Shape | THREE.Path, pts: P[], r0: number) {
    const n = pts.length;
    pts.forEach((p, i) => {
      const a = pts[(i + n - 1) % n];
      const b = pts[(i + 1) % n];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
      const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const r = Math.min(p[2] ?? r0, la * 0.48, lb * 0.48);
      const e = [p[0] + ((a[0] - p[0]) / la) * r, p[1] + ((a[1] - p[1]) / la) * r];
      const f = [p[0] + ((b[0] - p[0]) / lb) * r, p[1] + ((b[1] - p[1]) / lb) * r];
      if (i) s.lineTo(e[0] / 1000, e[1] / 1000);
      else s.moveTo(e[0] / 1000, e[1] / 1000);
      s.quadraticCurveTo(p[0] / 1000, p[1] / 1000, f[0] / 1000, f[1] / 1000);
    });
    s.closePath();
  }
  /** Side profile pushed out to a width, with softened edges. */
  side(m: Mat, pts: P[], w: number, o: { b?: number; r?: number; x?: number; holes?: P[][]; seg?: number } = {}) {
    const s = new THREE.Shape();
    this.path(s, pts, o.r ?? 2);
    for (const h of o.holes ?? []) {
      const q = new THREE.Path();
      this.path(q, h, 5);
      s.holes.push(q);
    }
    const b = Math.min(o.b ?? 2, w * 0.45) / 1000;
    const g = new THREE.ExtrudeGeometry(s, { depth: w / 1000 - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: o.seg ?? (b > 0.004 ? 3 : 1), curveSegments: 3 });
    g.translate(0, 0, b - w / 2000);
    g.rotateY(Math.PI / 2);
    g.translate((o.x ?? 0) / 1000, 0, -U0);
    return this.put(g, m);
  }
  box(m: Mat, u0: number, u1: number, y0: number, y1: number, w: number, x = 0, b = 0.8) {
    if (b <= 0.6) {
      const g = new THREE.BoxGeometry(w / 1000, (y1 - y0) / 1000, (u1 - u0) / 1000);
      g.translate(x / 1000, (y0 + y1) / 2000, z((u0 + u1) / 2));
      return this.put(g, m);
    }
    return this.side(m, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], w, { x, b, r: 0.6 });
  }
  /** Cross-section (x, y) pushed forward from u0 to u1. */
  front(m: Mat, pts: P[], u0: number, u1: number, holes: P[][] = [], b = 1) {
    const s = new THREE.Shape();
    this.path(s, pts, 2);
    for (const h of holes) {
      const q = new THREE.Path();
      this.path(q, h, 3);
      s.holes.push(q);
    }
    const k = b / 1000;
    const g = new THREE.ExtrudeGeometry(s, { depth: (u1 - u0) / 1000 - 2 * k, bevelEnabled: b > 0, bevelSize: k, bevelThickness: k, bevelOffset: -k, bevelSegments: 1, curveSegments: 3 });
    g.translate(0, 0, z(u1) + k);
    return this.put(g, m);
  }
  /** Turned part: pairs of (u, radius) along the bore direction. */
  turn(m: Mat, prof: Array<[number, number]>, y = 0, x = 0, seg = 18) {
    const g = new THREE.LatheGeometry(prof.map(([u, r]) => new THREE.Vector2(r / 1000, u / 1000)), seg);
    g.rotateX(-Math.PI / 2);
    g.translate(x / 1000, y / 1000, -U0);
    return this.put(g, m);
  }
  tube(m: Mat, u0: number, u1: number, r: number, y = 0, x = 0, seg = 18) {
    return this.turn(m, [[u0, 0.01], [u0, r - 0.6], [u0 + 0.6, r], [u1 - 0.6, r], [u1, r - 0.6], [u1, 0.01]], y, x, seg);
  }
  /** Cylinder across the gun: pins, screws, turrets. */
  pin(m: Mat, u: number, y: number, r: number, w: number, x = 0, seg = 12) {
    const g = new THREE.CylinderGeometry(r / 1000, r / 1000, w / 1000, seg);
    g.rotateZ(Math.PI / 2);
    g.translate(x / 1000, y / 1000, z(u));
    return this.put(g, m);
  }
  post(m: Mat, u: number, x: number, y0: number, y1: number, r: number, seg = 12) {
    const g = new THREE.CylinderGeometry(r / 1000, r / 1000, (y1 - y0) / 1000, seg);
    g.translate(x / 1000, (y0 + y1) / 2000, z(u));
    return this.put(g, m);
  }
  ball(m: Mat, u: number, x: number, y: number, r: number) {
    const g = new THREE.SphereGeometry(r / 1000, 12, 8);
    g.translate(x / 1000, y / 1000, z(u));
    return this.put(g, m);
  }
  /** Picatinny rail on top (dir 1), below (-1) or on a flank (2 right, 3 left). */
  rail(m: Mat, u0: number, u1: number, at: number, dir: 1 | -1 | 2 | 3 = 1) {
    const s = dir === -1 || dir === 3 ? -1 : 1;
    const flank = dir > 1;
    const bar = (a: number, b: number, lo: number, hi: number, w: number) => (flank
      ? this.box(m, a, b, -w / 2, w / 2, hi - lo, s * (at + (lo + hi) / 2), 0.5)
      : this.box(m, a, b, Math.min(at + s * lo, at + s * hi), Math.max(at + s * lo, at + s * hi), w, 0, 0.5));
    bar(u0, u1, 0, 3.4, 15.6);
    for (let u = u0 + 3; u + 5.2 <= u1; u += 10) bar(u, u + 5.2, 3, 6.4, 21);
    return this;
  }
  /** Trigger with its guard. */
  trigger(m: Mat, y: number, u0 = -16, u1 = 36, h = 26) {
    this.side(m, [[u0, y], [u1, y], [u1 - 2, y - h + 6], [u1 - 12, y - h, 8], [u0 + 14, y - h, 10], [u0 + 2, y - h * 0.5, 8]], 9, { b: 1.2, holes: [[[u0 + 5, y - 1.2], [u1 - 4, y - 1.2], [u1 - 6, y - h + 8], [u1 - 14, y - h + 3.4], [u0 + 16, y - h + 3.4], [u0 + 6, y - h * 0.5]]] });
    return this.side(STEEL, [[2, y + 2], [10, y + 2], [7, y - 7, 4], [9, y - 17], [5, y - 18], [1, y - 8, 4]], 6, { b: 1 });
  }
  grip(m: Mat, y: number, du = 0, w = 27) {
    this.side(m, [[-58 + du, y], [-16 + du, y], [-20 + du, y - 14, 8], [-31 + du, y - 34, 8], [-46 + du, y - 90, 5], [-86 + du, y - 82, 7], [-73 + du, y - 40, 14], [-66 + du, y - 14, 6]], w, { b: 7.5 });
    // finger swell and side panels
    for (const x of [-1, 1]) for (let i = 0; i < 6; i++) this.side(RUBBER, [[-70 + du - i * 1.9, y - 30 - i * 8], [-38 + du - i * 2.8, y - 32 - i * 8], [-38.6 + du - i * 2.8, y - 35 - i * 8], [-70.6 + du - i * 1.9, y - 33 - i * 8]], 1.4, { b: 0.3, x: x * (w / 2 - 0.2), r: 0.3 });
    return this;
  }
  /** Open holographic sight: hooded window on a clamp. */
  holo(u: number, y: number) {
    this.box(ALLOY, u - 34, u + 36, y, y + 9, 25, 0, 1.5);
    this.side(ALLOY, [[u - 34, y + 8], [u + 6, y + 8], [u + 6, y + 15], [u - 8, y + 19], [u - 34, y + 17]], 27, { b: 2 });
    this.front(ALLOY, [[-19, y + 8], [19, y + 8], [19, y + 42, 7], [-19, y + 42, 7]], u + 4, u + 34, [[[-14.5, y + 14], [14.5, y + 14], [14.5, y + 38], [-14.5, y + 38]]], 0.8);
    this.pin(STEEL, u - 18, y + 5, 5, 31);
    for (const x of [-6, 6]) this.pin(RUBBER, u - 34, y + 13, 2.6, 4, x);
    return this;
  }
  /** Telescopic sight with rings; r is the objective bell. */
  tele(u: number, y: number, len: number, r: number, base: number) {
    const a = u - len / 2;
    const b = u + len / 2;
    this.turn(ALLOY, [[a, 17], [a, 20.5], [a + 8, 21.5], [a + len * 0.16, 21], [a + len * 0.22, 15.2], [b - len * 0.34, 15.2], [b - len * 0.2, r], [b - 2, r], [b, r - 1], [b, r - 3]], y, 0, 28);
    this.turn(RUBBER, [[a - 14, 17.5], [a - 14, 19.5], [a + 7, 22.2], [a + 7, 19]], y, 0, 28);
    this.turn(GLASS, [[a + 1, 17.2], [a + 2, 0.01]], y, 0, 24).turn(GLASS, [[b - 7, 0.01], [b - 5, r - 2.4]], y, 0, 24);
    const t = a + len * 0.42;
    this.turn(ALLOY, [[t - 15, 15], [t - 13, 18.5], [t + 13, 18.5], [t + 15, 15]], y, 0, 24);
    this.post(ALLOY, t, 0, y + 14, y + 33, 10.5, 20).post(STEEL, t, 0, y + 33, y + 35, 9, 20);
    this.pin(ALLOY, t, y, 10.5, 19, 24, 20);
    for (const k of [a + len * 0.27, b - len * 0.4]) {
      this.turn(STEEL, [[k - 9, 15], [k - 9, 18.6], [k + 9, 18.6], [k + 9, 15]], y, 0, 24);
      this.box(STEEL, k - 9, k + 9, base, y - 12, 18, 0, 1);
      this.pin(BRIGHT, k, base + 6, 3.4, 27);
    }
    return this;
  }
  /** Ventilated flash hider. */
  hider(u0: number, u1: number, r: number, y = 0, slots = 5) {
    this.turn(STEEL, [[u0, 0.01], [u0, r * 0.86], [u0 + 6, r], [u1 - 2, r], [u1, r - 1.4], [u1, r * 0.55], [u1 - 8, r * 0.5], [u1 - 8, 0.01]], y);
    for (let i = 0; i < slots; i++) {
      const a = (i / slots) * Math.PI * 2 + 0.3;
      const g = new THREE.BoxGeometry(0.0028, 0.0012, ((u1 - u0) * 0.52) / 1000);
      g.translate(0, r / 1000, 0);
      g.rotateZ(a);
      g.translate(0, y / 1000, z(u0 + (u1 - u0) * 0.6));
      this.put(g, DARK);
    }
    return this;
  }
  done() {
    const g = mergeGeometries(this.parts, false)!;
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) if (!(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 0.01)) n.setXYZ(i, 0, 1, 0);
    g.computeBoundingSphere();
    return g;
  }
}

interface Spec { body: Kit; mag?: Kit; bolt?: Kit; pump?: Kit; dot?: Kit; scope?: Kit; throw?: number; muzzle: [number, number]; eject: [number, number, number]; sight: number; lens?: [number, number]; l: [number, number]; r?: [number, number] }

const upMag = (m: Mat, pts: P[], w: number, ribs: P[][] = []) => {
  const k = new Kit().side(m, pts, w, { b: 3 });
  for (const r of ribs) k.side(m, r, w + 1.6, { b: 0.7, r: 1 });
  return k;
};

/** What every gun of the island shares: an eight-sided body, a louvred fore-end like a shutter window, pale rubber wood. */
const oct = (k: Kit, m: Mat, u0: number, u1: number, yb: number, yt: number, w: number, c = 9, b = 1.2) => k.front(m, [[-w / 2 + c, yb, 1], [w / 2 - c, yb, 1], [w / 2, yb + c, 1], [w / 2, yt - c, 1], [w / 2 - c, yt, 1], [-w / 2 + c, yt, 1], [-w / 2, yt - c, 1], [-w / 2, yb + c, 1]], u0, u1, [], b);
function louvre(k: Kit, m: Mat, u0: number, u1: number, yb: number, yt: number, w: number, step = 21) {
  k.box(DARK, u0 + 4, u1 - 4, yb + 5, yt - 5, w - 12);
  k.side(m, [[u0, yb, 4], [u1, yb, 6], [u1, yb + 8], [u0, yb + 8]], w - 4, { b: 3 }).side(m, [[u0, yt - 7], [u1, yt - 7], [u1, yt, 5], [u0, yt, 3]], w - 6, { b: 3 });
  k.box(m, u0, u0 + 7, yb, yt, w).box(m, u1 - 7, u1, yb, yt, w - 2);
  const s = (yt - yb) * 0.34;
  for (let u = u0 + 9; u + 12 + s < u1 - 3; u += step) k.side(m, [[u, yb + 5], [u + 12, yb + 5], [u + 12 + s, yt - 5], [u + s, yt - 5]], w, { b: 2.4 });
  return k;
}
/** Barrel end with stacked rings, the mark of the small-bore guns. */
const rings = (k: Kit, u: number, n: number, r: number, y = 0) => {
  k.tube(STEEL, u, u + n * 11 + 6, r * 0.62, y);
  for (let i = 0; i < n; i++) k.turn(STEEL, [[u + 3 + i * 11, r * 0.5], [u + 3 + i * 11, r - 1], [u + 4 + i * 11, r], [u + 8 + i * 11, r], [u + 9 + i * 11, r - 1], [u + 9 + i * 11, r * 0.5]], y);
  return k;
};
const pad = (k: Kit, u: number, y0: number, y1: number, w: number) => k.side(RUBBER, [[u, y1, 4], [u - 13, y1 - 5, 6], [u - 13, y0 + 6, 6], [u, y0, 4]], w, { b: 5 });
const port = (k: Kit, u0: number, u1: number, y0: number, y1: number, x: number) => k.side(DARK, [[u0, y0], [u1, y0], [u1 + 5, y1], [u0 + 5, y1]], 1.4, { x, b: 0.3 }).side(BRIGHT, [[u0 + 3, y0 + 2], [u1 - 1, y0 + 2], [u1 + 3, y1 - 2], [u0 + 7, y1 - 2]], 1.6, { x: x + 0.3, b: 0.4 });

const BUILD: Record<GunId, () => Spec> = {
  // assault carbine, small bore: straight magazine raked forward, triangular open stock
  ac5() {
    const k = new Kit();
    oct(k, ENAMEL, -72, 130, -31, 26, 33);
    port(k, 40, 88, -8, 9, 16.6);
    k.side(ENAMEL, [[26, -28], [94, -28], [107, -64, 3], [42, -64, 3]], 28, { b: 3 }).trigger(ENAMEL, -30, -18, 30, 27).grip(POLY, -29, -2, 27);
    for (const [u, y] of [[-56, -16], [4, -18], [112, -14], [112, 12]] as const) k.pin(STEEL, u, y, 3.4, 34.5);
    k.side(STEEL, [[-44, -14], [-26, -18], [-26, -23], [-44, -20]], 38, { b: 0.8 }).rail(ALLOY, -62, 122, 25);
    louvre(k, POLY, 132, 322, -25, 23, 41);
    k.turn(STEEL, [[128, 12], [140, 12], [140, 9], [400, 8.6], [400, 7.6], [432, 7.6]]).side(STEEL, [[330, -10], [352, -10], [346, 12], [336, 12]], 17, { b: 2.4 });
    rings(k, 424, 5, 12.5);
    k.side(ALLOY, [[300, 24], [316, 24], [312, 40, 2], [305, 40, 2]], 5, { b: 1 }).box(WHITE, 304.4, 305.4, 36, 39.4, 2.4, 0, 0.2);
    k.side(ALLOY, [[-70, 22, 5], [-70, -14, 4], [-104, -22, 8], [-262, -90, 8], [-280, -88, 5], [-280, 18, 6], [-262, 24, 6]], 25, { b: 5, holes: [[[-116, 6], [-256, 8], [-256, -66], [-126, -10]]] });
    k.side(POLY, [[-112, 25], [-244, 27], [-244, 33, 4], [-120, 31, 4]], 24, { b: 3 });
    pad(k, -278, -92, 22, 33);
    const mag = upMag(ENAMEL, [[44, -50], [92, -50], [134, -178, 4], [86, -188, 4]], 21, [[[62, -98], [110, -98], [112, -104], [64, -104]], [[72, -130], [120, -130], [122, -136], [74, -136]]]);
    mag.side(RUBBER, [[82, -184], [136, -173], [139, -182], [84, -195]], 26, { b: 2 });
    const bolt = new Kit().side(STEEL, [[70, 13], [86, 13], [90, 20], [74, 20]], 12, { x: -21, b: 1.6 }).ball(RUBBER, 80, -29, 16.5, 5.4);
    return { body: k, mag, bolt, throw: 0.05, dot: new Kit().holo(32, 31.4), scope: new Kit().tele(32, 63, 190, 22, 31.4), muzzle: [486, 0], eject: [64, 2, 18], sight: 57, lens: [56, 57], l: [228, -30] };
  },
  // assault carbine, large bore: gas piston under the barrel, scalloped wood, stepped steel magazine
  ac7() {
    const k = new Kit();
    k.side(STEEL, [[-84, 10, 6], [-84, -34, 3], [138, -34, 3], [138, 12, 3], [112, 26, 10], [-52, 26, 12]], 34, { b: 5 });
    k.side(STEEL, [[-60, 22], [104, 22], [98, 30, 4], [-50, 30, 4]], 15, { b: 3 });
    port(k, 34, 92, -4, 12, 17);
    for (const x of [-1, 1]) k.side(STEEL, [[-74, -12], [22, -12], [16, -20], [-74, -20]], 2.4, { x: x * 17, b: 1 });
    for (const [u, y] of [[-66, -27], [-8, -26], [16, -26], [124, -26], [124, 4]] as const) k.pin(BRIGHT, u, y, 2.8, 35.4);
    k.side(STEEL, [[-44, -2], [-26, -6], [-22, -16], [-40, -12]], 39, { b: 1 }).trigger(STEEL, -33, -18, 36, 27).side(TEAK, [[-60, -32, 4], [-18, -32, 4], [-26, -62, 14], [-48, -118, 8], [-88, -108, 10], [-74, -62, 16]], 30, { b: 9 });
    // piston tube below, barrel above it, scalloped rubber wood around both
    k.turn(STEEL, [[136, 11], [150, 11], [150, 9.4], [430, 9.4], [430, 8.2], [476, 8.2]]).tube(STEEL, 138, 356, 9.4, -24);
    k.side(TEAK, [[142, 12, 5], [142, -34, 8], [168, -44, 10], [192, -36, 10], [214, -46, 10], [240, -37, 10], [262, -46, 10], [290, -38, 8], [312, -34, 8], [318, 8, 6]], 43, { b: 12 });
    k.side(TEAK, [[146, 12, 4], [306, 11, 4], [298, 27, 8], [156, 29, 8]], 32, { b: 9 });
    for (let u = 172; u < 292; u += 20) k.side(DARK, [[u, 15], [u + 11, 15], [u + 15, 22], [u + 4, 22]], 33, { b: 0.5 });
    k.box(STEEL, 316, 326, -36, 14, 36, 0, 1.5).side(STEEL, [[346, -33], [366, -33], [372, 10], [350, 12]], 19, { b: 3 });
    k.side(STEEL, [[420, 6], [440, 6], [436, 24], [424, 24]], 13, { b: 2 }).turn(STEEL, [[424, 9], [424, 11], [436, 11], [436, 9], [424, 9]], 34).post(STEEL, 430, 0, 25, 34, 1.3);
    k.side(STEEL, [[-44, 28], [-18, 28], [-22, 44, 3], [-40, 44, 3]], 21, { b: 2, holes: [[[-34, 34], [-27, 34], [-28, 40], [-33, 40]]] });
    // bell with long slots
    k.turn(STEEL, [[470, 9], [474, 12], [520, 15.5], [530, 15.5], [532, 14], [532, 7], [522, 6], [522, 0.01]]);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; k.box(DARK, 484, 520, Math.sin(a) * 13 - 1.8, Math.sin(a) * 13 + 1.8, 3.6, Math.cos(a) * 13, 0.3); }
    k.side(TEAK, [[-82, 8, 6], [-82, -33, 5], [-118, -40, 14], [-150, -76, 16], [-190, -88, 12], [-300, -100, 8], [-304, 10, 8], [-240, 16, 10], [-120, 6, 20]], 37, { b: 10, holes: [[[-128, -20], [-196, -26], [-210, -52], [-196, -66], [-166, -60], [-138, -38]]] });
    pad(k, -300, -104, 12, 36);
    const mag = upMag(STEEL, [[36, -28], [98, -28], [104, -110, 3], [112, -110, 3], [118, -194, 4], [54, -198, 4], [48, -112, 3], [40, -112, 3]], 26, [[[42, -60], [102, -60], [102, -66], [42, -66]], [[52, -140], [114, -140], [115, -146], [52, -146]], [[54, -168], [116, -168], [117, -174], [54, -174]]]);
    mag.side(STEEL, [[52, -194], [121, -190], [122, -199], [52, -205]], 30, { b: 1.6 });
    const bolt = new Kit().side(STEEL, [[72, 13], [86, 13], [88, 20], [74, 20]], 16, { x: 23, b: 1.5 }).ball(STEEL, 80, 34, 16.5, 6);
    return { body: k, mag, bolt, throw: 0.07, dot: new Kit().box(STEEL, -10, 66, 28, 34, 20).holo(30, 33), scope: new Kit().box(STEEL, -10, 66, 28, 34, 20).tele(24, 63, 190, 21, 33), muzzle: [532, 0], eject: [66, 6, 18], sight: 59, lens: [54, 59], l: [236, -44], r: [-50, -72] };
  },
  // long rifle: one piece of wood from butt to the first band
  rf5() {
    const k = new Kit();
    k.side(TEAK, [[-86, 2, 6], [-60, -4, 8], [150, -8], [420, -8, 4], [424, -26, 6], [300, -38, 14], [150, -44, 10], [34, -44, 6], [-24, -44, 8], [-62, -56, 18], [-120, -74, 24], [-352, -118, 8], [-358, 2, 8], [-330, 12, 8], [-190, 2, 30]], 40, { b: 12 });
    oct(k, STEEL, -78, 150, -12, 25, 31);
    port(k, 40, 88, -2, 14, 15.6);
    k.rail(STEEL, -40, 96, 24).box(STEEL, 28, 100, -56, -40, 27, 0, 2).trigger(STEEL, -42, -18, 38, 27);
    k.turn(STEEL, [[148, 13], [166, 13], [176, 10], [560, 8.6], [560, 7.6], [600, 7.6]]);
    k.side(TEAK, [[158, 0, 4], [398, 0, 4], [392, 18, 7], [164, 22, 8]], 32, { b: 9 });
    for (let u = 186; u < 380; u += 26) k.side(DARK, [[u, 6], [u + 14, 6], [u + 18, 14], [u + 4, 14]], 33, { b: 0.5 });
    for (const u of [398, 256]) k.side(STEEL, [[u, -36 + (u > 300 ? 9 : -6)], [u + 13, -36 + (u > 300 ? 9 : -6)], [u + 13, 20], [u, 20]], 42, { b: 6 });
    k.side(STEEL, [[528, 6], [552, 6], [546, 30, 2], [536, 30, 2]], 7, { b: 1.4 }).box(WHITE, 535.4, 536.4, 25, 29, 2.4, 0, 0.2);
    k.turn(STEEL, [[592, 8], [594, 11], [640, 11], [642, 10], [642, 6], [634, 5.4], [634, 0.01]]);
    for (const x of [-1, 1]) for (const u of [602, 618]) k.side(DARK, [[u, -5], [u + 9, -5], [u + 9, 5], [u, 5]], 2, { x: x * 10.4, b: 0.4, r: 3 });
    pad(k, -354, -122, 4, 36);
    for (const x of [-1, 1]) k.pin(BRIGHT, -30, -30, 4, 2, x * 20).pin(BRIGHT, 128, -26, 4, 2, x * 20).pin(BRIGHT, -290, -56, 5, 2, x * 18);
    const mag = upMag(STEEL, [[34, -48], [94, -48], [98, -118, 4], [40, -122, 4]], 22, [[[44, -66], [88, -66], [90, -108], [48, -110]]]);
    const bolt = new Kit().pin(STEEL, 74, 12, 4.4, 18, 22).ball(STEEL, 74, 32, 12, 6.4);
    return { body: k, mag, bolt, throw: 0.055, dot: new Kit().holo(28, 30.4), scope: new Kit().tele(30, 63, 210, 23, 30.4), muzzle: [642, 0], eject: [64, 6, 17], sight: 56, lens: [52, 56], l: [250, -38], r: [-56, -52] };
  },
  // self-loading marksman rifle: long louvred chassis, square brake
  dm7() {
    const k = new Kit();
    oct(k, ENAMEL, -120, 176, -34, 27, 37, 10);
    port(k, 44, 104, -6, 13, 18.6);
    k.side(ENAMEL, [[28, -32], [112, -32], [116, -52, 3], [30, -52, 3]], 32, { b: 3 }).trigger(ENAMEL, -33, -18, 32, 27).grip(TEAK, -32, -4, 30);
    louvre(k, ENAMEL, 178, 452, -30, 25, 46, 25);
    k.turn(STEEL, [[176, 14], [470, 13], [640, 11.4], [640, 10]], 0, 0, 22);
    k.box(STEEL, 632, 698, -13, 13, 34, 0, 3);
    for (const u of [642, 660, 678]) k.box(DARK, u, u + 10, -8, 8, 35.4, 0, 0.4);
    k.turn(DARK, [[698.6, 6.4], [698.8, 0.01]], 0, 0, 14);
    k.box(ALLOY, -196, -118, -18, 14, 24, 0, 4).side(ENAMEL, [[-168, 26, 8], [-168, -40, 8], [-196, -70, 14], [-316, -98, 8], [-330, -96, 5], [-330, 24, 6]], 38, { b: 8, holes: [[[-206, -6], [-300, -4], [-300, -66], [-224, -46]]] });
    k.side(TEAK, [[-182, 30, 6], [-310, 30, 6], [-300, 46, 8], [-190, 46, 8]], 34, { b: 7 });
    for (const u of [-206, -286]) k.post(STEEL, u, 0, 22, 34, 4.4);
    pad(k, -328, -100, 28, 38);
    k.tele(36, 72, 320, 27, 27).side(STEEL, [[-30, 26], [104, 26], [96, 35], [-22, 35]], 23, { b: 2 });
    const mag = upMag(STEEL, [[36, -44], [106, -44], [111, -122, 4], [44, -126, 4]], 27, [[[46, -60], [98, -60], [102, -112], [54, -114]]]);
    mag.side(RUBBER, [[42, -122], [114, -118], [115, -128], [42, -133]], 31, { b: 2 });
    const bolt = new Kit().side(STEEL, [[118, 14], [134, 14], [138, 21], [122, 21]], 12, { x: -23, b: 1.6 }).ball(RUBBER, 128, -31, 17.5, 6);
    return { body: k, mag, bolt, throw: 0.05, muzzle: [700, 0], eject: [78, 4, 20], sight: 72, l: [316, -34], r: [-54, -80] };
  },
  // bolt action: broad teak stock with a thumb hole, tapering barrel, spool on the end
  sn8() {
    const k = new Kit();
    k.side(TEAK, [[392, -4, 5], [390, -30, 10], [330, -40, 14], [150, -52, 12], [44, -52, 6], [-20, -50, 8], [-34, -66, 10], [-58, -120, 10], [-92, -122, 10], [-104, -92, 16], [-160, -84, 24], [-346, -116, 8], [-352, 10, 10], [-318, 18, 10], [-196, 14, 20], [-120, -8, 14], [-84, -10, 5]], 46, { b: 12, holes: [[[-84, -28], [-150, -30], [-172, -48], [-152, -62], [-108, -60], [-84, -48]]] });
    pad(k, -348, -122, 12, 42);
    k.side(TEAK, [[-196, 20], [-322, 24], [-316, 40, 9], [-204, 36, 9]], 32, { b: 8 });
    k.turn(STEEL, [[-92, 0.01], [-92, 14], [-86, 18], [196, 18], [200, 15]], 2).side(STEEL, [[-84, -8], [196, -8], [196, 5], [-84, 5]], 33, { b: 2 });
    k.side(DARK, [[58, -2], [140, -2], [146, 14], [64, 14]], 11, { x: 13, b: 2 }).side(STEEL, [[-56, 18], [176, 18], [168, 26], [-46, 26]], 22, { b: 2 });
    k.turn(STEEL, [[198, 16], [250, 14.4], [770, 10.4], [770, 9]], 2, 0, 22);
    k.turn(STEEL, [[762, 10], [764, 17], [774, 17], [776, 12.5], [808, 12.5], [810, 17], [822, 17], [824, 15], [824, 7.4], [816, 6.6], [816, 0.01]], 2, 0, 22);
    for (const u of [782, 795]) for (const x of [-1, 1]) k.side(DARK, [[u, -4], [u + 7, -4], [u + 7, 8], [u, 8]], 2, { x: x * 11.8, b: 0.4, r: 3 });
    for (let u = 176; u < 350; u += 29) for (const x of [-1, 1]) k.side(DARK, [[u, -26], [u + 13, -26], [u + 19, -15], [u + 6, -15]], 1.4, { x: x * 22.6, b: 0.3, r: 3 });
    k.trigger(STEEL, -49, -14, 40, 28).tele(44, 68, 350, 29, 25);
    k.side(STEEL, [[330, -38], [366, -32], [366, -44], [330, -50]], 32, { b: 2 });
    for (const x of [-15, 15]) k.tube(ALLOY, 176, 346, 4.8, -56, x, 12).ball(RUBBER, 172, x, -56, 8);
    const mag = upMag(STEEL, [[62, -48], [150, -48], [152, -88, 5], [68, -92, 5]], 28, [[[72, -60], [142, -60], [143, -66], [72, -66]]]);
    const bolt = new Kit().turn(BRIGHT, [[-132, 0.01], [-132, 9], [-124, 12.5], [-94, 12.5], [-94, 0.01]], 2).pin(STEEL, -64, -4, 5, 28, 25).pin(STEEL, -70, -16, 4.4, 14, 42).ball(TEAK, -72, 52, -22, 10.5);
    return { body: k, mag, bolt, throw: 0.085, muzzle: [824, 2], eject: [102, 8, 20], sight: 68, l: [270, -36], r: [-58, -84] };
  },
  // submachine gun: a plain tube, wire stock, knob to hold on to
  sm9() {
    const k = new Kit();
    k.turn(ENAMEL, [[-104, 0.01], [-104, 17], [-98, 20], [150, 20], [152, 17]], 2, 0, 20).turn(STEEL, [[-112, 0.01], [-112, 14], [-104, 14], [-104, 17]], 2, 0, 20);
    k.side(ENAMEL, [[-92, -8], [118, -8], [112, -32, 4], [40, -34], [-84, -34, 5]], 29, { b: 4 });
    port(k, 44, 90, -2, 14, 19.4);
    k.trigger(ENAMEL, -32, -18, 32, 26).grip(POLY, -31, -4, 26);
    // slotted jacket
    k.turn(STEEL, [[150, 15.5], [152, 17], [312, 17], [316, 14], [316, 6]], 2, 0, 20).turn(STEEL, [[312, 7.2], [346, 7.2], [348, 6], [342, 5], [342, 0.01]], 2);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.26; for (let u = 166; u < 300; u += 28) k.box(DARK, u, u + 17, 2 + Math.sin(a) * 16 - 2.6, 2 + Math.sin(a) * 16 + 2.6, 5.2, Math.cos(a) * 16, 0.4); }
    k.side(TEAK, [[206, -12, 4], [246, -12, 4], [244, -40, 10], [238, -92, 12], [212, -92, 12], [208, -40, 10]], 27, { b: 11 });
    k.side(STEEL, [[296, 18], [312, 18], [308, 36, 2], [301, 36, 2]], 6, { b: 1.2 }).side(STEEL, [[-78, 21], [-52, 21], [-56, 34, 3], [-74, 34, 3]], 18, { b: 2 }).rail(STEEL, -34, 60, 20.6);
    for (const y of [6, -26]) for (const x of [-12]) k.tube(STEEL, -286, -100, 3.8, y, x, 10).tube(STEEL, -286, -100, 3.8, y, -x, 10);
    k.side(STEEL, [[-280, 12, 4], [-292, 10, 4], [-292, -60, 6], [-280, -62, 4]], 34, { b: 3.5 });
    const mag = upMag(STEEL, [[62, -26], [100, -26], [106, -186, 3], [68, -190, 3]], 20, [[[70, -52], [94, -52], [98, -170], [76, -172]]]);
    mag.side(STEEL, [[66, -186], [109, -182], [110, -190], [66, -196]], 24, { b: 1.4 });
    const bolt = new Kit().pin(STEEL, 118, 16, 4, 20, -20).ball(RUBBER, 118, -31, 16, 5.6);
    return { body: k, mag, bolt, throw: 0.05, dot: new Kit().holo(14, 27), scope: new Kit().tele(14, 58, 170, 20, 27), muzzle: [348, 2], eject: [70, 6, 20], sight: 53, lens: [38, 53], l: [226, -60] };
  },
  // tall magazine behind the grip, so the whole gun is as short as an arm
  sl9() {
    const k = new Kit();
    k.side(POLY, [[-262, 28, 8], [-268, -46, 10], [-240, -64, 10], [-170, -56, 8], [-110, -48, 8], [-84, -40, 8], [100, -34, 8], [150, -22, 8], [156, 18, 6], [130, 30, 8]], 43, { b: 9 });
    for (const x of [-1, 1]) {
      k.side(DARK, [[-250, -14, 4], [-196, -14, 4], [-186, 6, 4], [-250, 6, 4]], 1.6, { x: x * 21, b: 0.5 });
      for (let u = 24; u < 130; u += 21) k.side(ENAMEL, [[u, -16], [u + 11, -16], [u + 19, 8], [u + 8, 8]], 1.8, { x: x * 21.2, b: 0.6 });
    }
    k.side(DARK, [[-150, 0], [-98, 0], [-92, 15], [-146, 15]], 1.6, { x: 21.2, b: 0.4 });
    k.trigger(POLY, -36, -20, 34, 28).grip(POLY, -36, 0, 28);
    k.side(POLY, [[88, -32, 6], [128, -28, 6], [112, -76, 12], [84, -80, 12]], 30, { b: 11 });
    // carrying handle with the sight in it
    k.side(ENAMEL, [[-92, 27], [-72, 27], [-52, 52], [66, 52], [86, 27], [106, 27], [78, 64, 8], [-66, 64, 8]], 20, { b: 3 }).rail(ALLOY, -48, 60, 63);
    k.turn(STEEL, [[154, 10], [186, 10], [186, 7.6], [204, 7.6]]);
    rings(k, 196, 3, 12);
    pad(k, -262, -62, 26, 42);
    const mag = upMag(SMOKE, [[-150, -40], [-108, -40], [-114, -214, 4], [-158, -210, 4]], 24, [[[-152, -74], [-110, -74], [-110, -79], [-152, -79]], [[-154, -120], [-112, -120], [-112, -125], [-154, -125]], [[-156, -166], [-113, -166], [-113, -171], [-156, -171]]]);
    mag.side(RUBBER, [[-162, -206], [-110, -211], [-110, -221], [-162, -216]], 28, { b: 2 });
    const bolt = new Kit().side(STEEL, [[100, 26], [114, 26], [112, 36, 3], [102, 36, 3]], 15, { b: 2 });
    return { body: k, mag, bolt, throw: 0.045, dot: new Kit().holo(4, 69.4), scope: new Kit().tele(4, 100, 160, 20, 69.4), muzzle: [235, 0], eject: [-122, 6, 22], sight: 95, lens: [28, 95], l: [102, -52] };
  },
  // pump gun: pale wood turned like a stair rail
  sg12() {
    const k = new Kit();
    k.side(STEEL, [[-70, 14, 10], [-70, -30, 5], [60, -33], [140, -33, 4], [146, 22, 5], [-36, 27, 12]], 34, { b: 7 });
    port(k, 46, 122, -10, 13, 16.6);
    for (const [u, y] of [[-36, -22], [40, -24]] as const) k.pin(BRIGHT, u, y, 3, 35);
    k.turn(STEEL, [[142, 15], [160, 14], [560, 11.6], [560, 13], [572, 13], [574, 11], [574, 9.2], [568, 9], [568, 0.01]], 8, 0, 22);
    k.turn(STEEL, [[142, 13], [470, 13], [470, 15.4], [500, 15.4], [506, 12], [506, 0.01]], -21, 0, 22);
    k.side(STEEL, [[462, -38], [480, -38], [484, 22], [466, 22]], 15, { b: 3 }).side(STEEL, [[548, 18], [562, 18], [558, 31, 2], [552, 31, 2]], 5, { b: 1 }).ball(BRASS, 555, 0, 32, 3);
    k.side(STEEL, [[-30, 27], [130, 24], [130, 29], [-30, 32]], 11, { b: 1 }).box(STEEL, -28, -14, 30, 38, 17).box(DARK, -29, -13, 33, 39, 5);
    k.trigger(STEEL, -32, -20, 40, 30);
    k.side(TEAK, [[-66, 10, 6], [-68, -28, 6], [-108, -48, 16], [-134, -72, 14], [-176, -72, 20], [-330, -108, 8], [-338, 2, 10], [-316, 10, 8], [-160, 0, 30]], 40, { b: 12 });
    pad(k, -334, -112, 4, 37);
    const pump = new Kit().turn(TEAK, [[222, 13], [222, 20], [232, 26], [256, 26], [262, 22], [276, 22], [282, 26], [306, 26], [312, 22], [326, 22], [332, 26], [352, 26], [362, 20], [362, 13]], -21, 0, 22);
    for (const x of [-11, 11]) pump.side(BRIGHT, [[112, -22], [226, -22], [226, -16], [112, -16]], 2.4, { x, b: 0.5 });
    return { body: k, pump, muzzle: [574, 8], eject: [84, 4, 20], sight: 35, l: [292, -42], r: [-84, -40] };
  },
  // service pistol: slanted slide, wooden panels
  pt9() {
    const k = new Kit();
    k.side(ENAMEL, [[-88, -14, 5], [118, -14, 2], [112, -30, 4], [58, -33, 6], [42, -34], [37, -58, 8], [26, -64, 6], [-4, -64, 10], [-14, -44, 6], [-22, -48, 6], [-40, -124, 5], [-88, -118, 6], [-74, -56, 16], [-98, -30, 8]], 27, { b: 5, holes: [[[-8, -36], [35, -36], [31, -56], [23, -59.6], [-1, -59.6], [-8, -48]]] });
    for (const x of [-1, 1]) k.side(TEAK, [[-78, -44, 6], [-30, -46, 5], [-46, -116, 4], [-82, -112, 4], [-70, -66, 12]], 5, { x: x * 13.4, b: 2 }).pin(BRASS, -58, -80, 3, 2, x * 16.2);
    k.side(STEEL, [[2, -34], [10, -34], [6, -44, 4], [9, -55], [4, -55], [0, -44, 4]], 7, { b: 1 }).side(STEEL, [[-98, -12], [-86, -12], [-90, 10, 3], [-104, 14, 3], [-106, 6, 2]], 8, { b: 1.5 });
    k.tube(STEEL, 40, 128, 6.4, 0).turn(DARK, [[124, 0.01], [128.6, 4.6]], 0, 0, 14);
    const bolt = new Kit().side(STEEL, [[-92, -13], [122, -13, 2], [116, 13, 4], [-86, 13, 4]], 27, { b: 4 });
    for (const x of [-1, 1]) {
      for (let u = -80; u < -44; u += 7) bolt.side(DARK, [[u, -9], [u + 3, -9], [u + 9, 8], [u + 6, 8]], 1.2, { x: x * 13.4, b: 0.2, r: 0.3 });
      for (let u = 62; u < 104; u += 13) bolt.side(DARK, [[u, -6], [u + 5, -6], [u + 9, 5], [u + 4, 5]], 1.2, { x: x * 13.4, b: 0.2, r: 1 });
    }
    bolt.side(DARK, [[-2, -1], [36, -1], [40, 11], [2, 11]], 9, { x: 9.6, b: 1.5 }).side(STEEL, [[-80, 12], [-66, 12], [-68, 21], [-78, 21]], 18, { b: 1 }).box(DARK, -81, -65, 17, 22, 4).side(STEEL, [[100, 12], [108, 12], [106, 20], [102, 20]], 4, { b: 0.8 }).box(WHITE, 99.4, 100.6, 16, 19, 2.2, 0, 0.2);
    const mag = new Kit().side(STEEL, [[-82, -56], [-36, -56], [-46, -122], [-86, -116]], 18, { b: 2 }).side(RUBBER, [[-40, -122], [-90, -116], [-92, -126], [-42, -133]], 26, { b: 2.5 });
    return { body: k, mag, bolt, throw: 0.036, muzzle: [129, 0], eject: [18, 10, 12], sight: 22, l: [-28, -70], r: [-48, -72] };
  },
  // light machine gun: round drum, handle on top, short legs
  lm5() {
    const k = new Kit();
    oct(k, ENAMEL, -96, 176, -36, 30, 40, 10);
    port(k, 50, 104, -8, 10, 20);
    k.side(ENAMEL, [[24, -34], [102, -34], [106, -58, 3], [28, -58, 3]], 36, { b: 3 }).trigger(ENAMEL, -35, -18, 28, 27).grip(POLY, -34, -4, 29);
    for (const [u, y] of [[-78, -20], [-78, 14], [150, -22], [150, 16]] as const) k.pin(STEEL, u, y, 4, 41.4);
    k.rail(ALLOY, -84, 60, 29);
    k.turn(STEEL, [[174, 17], [190, 17], [190, 13.4], [520, 12.4], [520, 10.6], [566, 10.6]], 0, 0, 22);
    louvre(k, ENAMEL, 178, 380, -30, 18, 48, 24);
    k.tube(STEEL, 380, 470, 7, -21).side(STEEL, [[456, -28], [484, -28], [478, 14], [462, 14]], 22, { b: 3 });
    rings(k, 556, 5, 15);
    k.side(STEEL, [[430, 10], [446, 10], [442, 34, 2], [433, 34, 2]], 6, { b: 1.2 });
    // carrying handle leans to the left
    k.pin(STEEL, 146, 30, 4, 34, -14).tube(TEAK, 96, 176, 9.4, 38, -34, 14).side(STEEL, [[140, 20], [152, 20], [152, 42], [140, 42]], 5, { x: -27, b: 1.4 });
    // legs folded forward
    for (const x of [-13, 13]) k.tube(ALLOY, 250, 452, 5, -42, x, 12).side(RUBBER, [[236, -36, 4], [256, -36, 4], [256, -52, 5], [236, -52, 5]], 13, { x, b: 4 });
    k.box(STEEL, 440, 462, -50, -28, 38, 0, 3);
    k.side(ENAMEL, [[-94, 26, 6], [-94, -34, 5], [-126, -46, 12], [-276, -94, 8], [-298, -92, 5], [-298, 24, 6]], 36, { b: 7, holes: [[[-140, 2], [-272, 4], [-272, -62], [-150, -28]]] });
    pad(k, -296, -98, 28, 40);
    const mag = new Kit().pin(ENAMEL, 66, -114, 62, 58, 0, 28).pin(STEEL, 66, -114, 50, 61, 0, 28).pin(ENAMEL, 66, -114, 40, 63, 0, 28).pin(STEEL, 66, -114, 9, 66, 0, 14).side(ENAMEL, [[38, -46], [94, -46], [98, -74], [34, -74]], 27, { b: 2 });
    for (let i = 0; i < 8; i++) mag.pin(DARK, 66 + Math.cos(i * 0.785) * 28, -114 + Math.sin(i * 0.785) * 28, 4.6, 64.4, 0, 8);
    const bolt = new Kit().side(STEEL, [[108, -4], [124, -4], [128, 5], [112, 5]], 13, { x: 26, b: 1.6 }).ball(RUBBER, 118, 35, 0.5, 6.4);
    return { body: k, mag, bolt, throw: 0.06, dot: new Kit().holo(-12, 35.4), scope: new Kit().tele(-10, 67, 190, 22, 35.4), muzzle: [617, 0], eject: [76, 0, 22], sight: 61, lens: [12, 61], l: [286, -40] };
  },
  // heavy machine gun: water-pipe jacket, tin box of belted rounds at its side
  hm7() {
    const k = new Kit();
    k.side(ENAMEL, [[-110, 36, 6], [-110, -40, 6], [150, -40, 4], [190, -30, 6], [190, 36, 6]], 54, { b: 5 });
    k.side(STEEL, [[-60, 34], [150, 34], [140, 50, 6], [-50, 50, 6]], 44, { b: 5 });
    for (const [u, y] of [[-94, -26], [-94, 22], [170, -16], [170, 24], [40, -30]] as const) k.pin(BRIGHT, u, y, 4.6, 56);
    k.side(DARK, [[36, -6], [112, -6], [116, 14], [40, 14]], 1.6, { x: 27, b: 0.4 }).trigger(STEEL, -39, -20, 34, 30).grip(TEAK, -38, -2, 32);
    k.turn(STEEL, [[188, 22], [196, 25], [470, 25], [476, 21], [476, 13]], 0, 0, 24);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; for (let u = 214; u < 456; u += 34) k.pin(DARK, u + (i % 2) * 17, Math.sin(a) * 24, 6, 6, Math.cos(a) * 24, 10); }
    k.turn(STEEL, [[470, 13], [610, 12], [610, 17], [618, 21], [660, 25], [666, 23], [666, 9], [656, 8], [656, 0.01]], 0, 0, 22);
    k.side(STEEL, [[440, 24], [458, 24], [454, 48, 2], [444, 48, 2]], 8, { b: 1.4 }).side(STEEL, [[-44, 50], [-22, 50], [-26, 68, 3], [-40, 68, 3]], 26, { b: 2, holes: [[[-37, 56], [-28, 56], [-29, 63], [-36, 63]]] });
    // the handle folds down to the left, out of the line of sight
    k.tube(TEAK, 60, 150, 11, 50, -44, 14);
    for (const u of [66, 138]) k.box(STEEL, u, u + 9, 43, 51, 30, -30, 1.4);
    for (const x of [-1, 1]) k.tube(ALLOY, 236, 470, 7, -48, x * 19, 12).side(RUBBER, [[218, -38, 5], [246, -38, 5], [246, -60, 6], [218, -60, 6]], 18, { x: x * 19, b: 5 });
    k.box(STEEL, 452, 480, -58, -20, 52, 0, 4);
    k.box(STEEL, -196, -108, -16, 18, 28, 0, 4).side(TEAK, [[-190, 24, 8], [-190, -40, 10], [-226, -70, 14], [-312, -92, 8], [-316, 22, 8]], 42, { b: 11 });
    pad(k, -312, -96, 26, 44);
    const mag = new Kit().box(OLIVE, 0, 132, -140, -44, 78, -42, 3).box(OLIVE, -3, 135, -56, -46, 82, -42, 2).side(STEEL, [[56, -140], [76, -140], [76, -40], [56, -40]], 3, { x: -83, b: 0.6 });
    for (let i = 0; i < 7; i++) mag.tube(BRASS, 30, 92, 5.4, -40 + i * 5.2, -46 + i * 3.4 - i * i * 0.3, 8).turn(STEEL, [[92, 4], [104, 2.6], [112, 0.4]], -40 + i * 5.2, -46 + i * 3.4 - i * i * 0.3, 8);
    const bolt = new Kit().pin(STEEL, 128, 4, 5.4, 26, 36).ball(RUBBER, 128, 52, 4, 8);
    return { body: k, mag, bolt, throw: 0.08, dot: new Kit().holo(16, 50), scope: new Kit().tele(16, 82, 190, 23, 50), muzzle: [668, 0], eject: [78, 2, 28], sight: 76, lens: [40, 76], l: [330, -44], r: [-54, -86] };
  },
};

const cache = new Map<GunId, Weapon>();
export function weapon(id: GunId): Weapon {
  const hit = cache.get(id);
  if (hit) return hit;
  const s = BUILD[id]();
  const v = (u: number, y: number, x = 0) => new THREE.Vector3(x / 1000, y / 1000, z(u));
  const at = (p: [number, number], x: number): [number, number, number] => [x, p[1] / 1000, z(p[0])];
  const w: Weapon = {
    body: s.body.done(), mag: s.mag?.done() ?? null, bolt: s.bolt?.done() ?? null, pump: s.pump?.done() ?? null, dot: s.dot?.done() ?? null, scope: s.scope?.done() ?? null,
    boltThrow: s.throw ?? 0.04, muzzle: v(s.muzzle[0], s.muzzle[1]), eject: v(s.eject[0], s.eject[1], s.eject[2]), sight: s.sight / 1000, lens: s.lens ? v(s.lens[0], s.lens[1]) : null,
    l: at(s.l, -0.02), r: at(s.r ?? [-50, -78], 0.008),
  };
  cache.set(id, w);
  return w;
}
/** Everything in one mesh, for the gun on somebody else's shoulder or on the ground. */
export function wholeWeapon(id: GunId): THREE.BufferGeometry {
  const w = weapon(id);
  const g = mergeGeometries([w.body, w.mag, w.bolt, w.pump, w.dot].filter(Boolean) as THREE.BufferGeometry[], false)!;
  g.computeBoundingSphere();
  return g;
}
