import * as THREE from 'three';
import { BAMBOO, DARK, GREY, KHAKI, LEATHER, ORANGE, REFLECT, RUST, STEEL, box, clamp, mix, mul, type C3 } from './gear';

/**
 * Waistcoats and shoulder straps cut to the body that wears them. The shirt is measured with rays in the pose its bones
 * were bound in, the pattern is laid a finger's width over it and takes the bone weights of the cloth below, so it
 * bends with the back instead of standing off it like a board.
 * Own frame: origin in the middle of the chest, x to the wearer's left hand side of the pattern, y up, z to the front.
 */
export interface Torso { key: string; pos: ArrayLike<number>; si: ArrayLike<number>; sw: ArrayLike<number>; nrm: ArrayLike<number>; tri: number[]; /** the shirt at each level of detail */ far: number[][]; bones: string[]; origin: [number, number] }
type W = Float32Array;
/** one measured point: distance from the axis and whose bones move it */
interface Dot { r: number; w: W }

const TH = 36;
const Y0 = -0.27;
const YN = 10;
const YS = 0.04;
const X0 = 0.045;
const XN = 5;
const XS = 0.02;
const FN = 18;

class Fit {
  private p: Float32Array;
  private rows = new Map<number, number[]>();
  private cols = new Map<number, number[]>();
  private bones: number;
  /** the few bones a shirt hangs on, and where each stands in the skeleton's own list */
  only: number[];
  /** round the ribs: angle by height; over the shoulders: distance from the middle by angle, right side then left */
  round: Dot[][] = [];
  over: Dot[][][] = [];
  /** straight ahead and straight back: x by height */
  flat: Dot[][][] = [];
  private shoulders: number[];
  private to: Int8Array;
  /** how much a point belongs to an arm */
  private arm: (i: number) => number;
  constructor(private T: Torso) {
    const n = T.pos.length / 3;
    this.only = T.bones.flatMap((b, i) => (/^(Hips|Spine.*|Neck|Head|.*Shoulder|LeftArm|RightArm|LeftForeArm|RightForeArm|LeftUpLeg|RightUpLeg)$/.test(b) ? [i] : []));
    this.shoulders = this.only.flatMap((b, i) => (/Shoulder|Arm/.test(T.bones[b]) ? [i] : []));
    const to = new Int8Array(T.bones.length).fill(-1);
    this.only.forEach((b, i) => (to[b] = i));
    this.to = to;
    this.bones = this.only.length;
    this.p = new Float32Array(T.pos.length);
    for (let i = 0; i < n; i++) {
      this.p[i * 3] = -T.pos[i * 3];
      this.p[i * 3 + 1] = T.pos[i * 3 + 1] - T.origin[0];
      this.p[i * 3 + 2] = -(T.pos[i * 3 + 2] - T.origin[1]);
    }
    const limb = new Set(T.bones.map((b, i) => (/Arm|Hand|Leg|Foot|Toe/.test(b) ? i : -1)));
    this.arm = (i: number) => {
      let w = 0;
      for (let c = 0; c < 4; c++) if (limb.has(T.si[i * 4 + c])) w += T.sw[i * 4 + c];
      return w / 255;
    };
    const put = (m: Map<number, number[]>, a: number, b: number, t: number) => {
      for (let k = Math.floor(a / 0.02); k <= Math.floor(b / 0.02); k++) (m.get(k) ?? m.set(k, []).get(k)!).push(t);
    };
    for (let t = 0; t < T.tri.length; t += 3) {
      const v = [T.tri[t], T.tri[t + 1], T.tri[t + 2]];
      const ys = v.map((i) => this.p[i * 3 + 1]);
      const xs = v.map((i) => this.p[i * 3]);
      const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
      if (y1 < -0.3 || y0 > 0.3 || v.some((i) => this.arm(i) > 0.55)) continue;
      put(this.rows, y0, y1, t);
      put(this.cols, Math.min(...xs), Math.max(...xs), t);
    }
    const grid = (n1: number, n2: number, f: (i: number, j: number) => Dot | null, loop: boolean, fallback: number) => {
      const g: Array<Array<Dot | null>> = Array.from({ length: n1 }, (_, i) => Array.from({ length: n2 }, (_2, j) => f(i, j)));
      // a ray that slipped through a gap borrows from its neighbours
      for (let pass = 0; pass < 6; pass++) for (let i = 0; i < n1; i++) for (let j = 0; j < n2; j++) if (!g[i][j]) {
        const q = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].map(([a, b]) => (loop ? g[(a + n1) % n1] : g[a])?.[b]).find(Boolean);
        if (q) g[i][j] = { r: q.r, w: q.w };
      }
      const raw = g.map((c) => c.map((d) => d ?? { r: fallback, w: this.none() }));
      const soft = (s: number[][]) => s.map((c, i) => c.map((_, j) => {
        let a = s[i][j] * 2;
        let k = 2;
        for (const [x, y] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) {
          const v = (loop ? s[(x + n1) % n1] : s[x])?.[y];
          if (v !== undefined) (a += v), k++;
        }
        return a / k;
      }));
      // folds are bridged, never cut into
      const lay = soft(soft(raw.map((c) => c.map((d) => d.r)))).map((c, i) => c.map((v, j) => Math.max(v, raw[i][j].r)));
      const top = soft(lay);
      return raw.map((c, i) => c.map((d, j) => ({ r: Math.max(top[i][j], d.r), w: d.w })));
    };
    this.round = grid(TH, YN, (i, j) => {
      const th = (i / TH) * Math.PI * 2;
      const y = Y0 + j * YS;
      return this.ray(0, y, 0, Math.cos(th), 0, Math.sin(th), this.rows.get(Math.floor(y / 0.02)));
    }, true, 0.15);
    this.over = [1, -1].map((s) => grid(XN, FN + 1, (i, j) => {
      const x = s * (X0 + i * XS);
      const f = (j / FN) * Math.PI;
      return this.ray(x, 0, 0, 0, Math.sin(f), Math.cos(f), this.cols.get(Math.floor(x / 0.02)));
    }, false, 0.13));
    this.flat = [1, -1].map((s) => grid(17, YN, (i, j) => {
      const x = (i - 8) * 0.02;
      const y = Y0 + j * YS;
      return this.ray(x, y, 0, 0, 0, s, this.rows.get(Math.floor(y / 0.02)));
    }, false, 0.1));
  }
  /** Triangles of another cut of the same shirt, as corners with their normals and weights. */
  near(tri: number[]): Pt[][] {
    const { p, T } = this;
    const out: Pt[][] = [];
    for (let t = 0; t < tri.length; t += 3) {
      const v = [tri[t], tri[t + 1], tri[t + 2]];
      if (v.every((i) => p[i * 3 + 1] < HEM) || v.some((i) => p[i * 3 + 1] > 0.3 || p[i * 3 + 1] < -0.6)) continue;
      if (v.every((i) => this.arm(i) > 0.7 || Math.abs(p[i * 3]) > 0.24)) continue;
      out.push(v.map((i) => {
        const w = new Array(this.bones).fill(0) as number[];
        for (let c = 0; c < 4; c++) {
          const b = this.to[T.si[i * 4 + c]];
          if (b >= 0) w[b] += T.sw[i * 4 + c] / 255;
        }
        return [p[i * 3], p[i * 3 + 1], p[i * 3 + 2], -T.nrm[i * 4], T.nrm[i * 4 + 1], -T.nrm[i * 4 + 2], this.arm(i), ...w];
      }));
    }
    return out;
  }
  private none() {
    const w = new Float32Array(this.bones);
    w[this.to[this.T.bones.indexOf('Spine2')]] = 1;
    return w;
  }
  /** The outermost cloth within a few centimetres of the first: over an open jacket, but under a hood that hangs loose. */
  private ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, cand?: number[]): Dot | null {
    if (!cand) return null;
    const { p, T } = this;
    const hits: Array<[number, number, number, number]> = [];
    for (let n = 0; n < cand.length; n++) {
      const t = cand[n];
      const a = T.tri[t] * 3;
      const b = T.tri[t + 1] * 3;
      const c = T.tri[t + 2] * 3;
      // on the far side of the axis: cannot be hit going this way
      if ((p[a] - ox) * dx + (p[a + 1] - oy) * dy + (p[a + 2] - oz) * dz < 0 && (p[b] - ox) * dx + (p[b + 1] - oy) * dy + (p[b + 2] - oz) * dz < 0 && (p[c] - ox) * dx + (p[c + 1] - oy) * dy + (p[c + 2] - oz) * dz < 0) continue;
      const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2];
      const e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
      const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x;
      const det = e1x * hx + e1y * hy + e1z * hz;
      if (Math.abs(det) < 1e-10) continue;
      const sx = ox - p[a], sy = oy - p[a + 1], sz = oz - p[a + 2];
      const u = (sx * hx + sy * hy + sz * hz) / det;
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
      const v = (dx * qx + dy * qy + dz * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const r = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (r > 0.05 && r < 0.32) hits.push([r, t, u, v]);
    }
    if (!hits.length) return null;
    const first = Math.min(...hits.map((h) => h[0]));
    const [r, t, u, v] = hits.filter((h) => h[0] < first + 0.04).reduce((a, b) => (b[0] > a[0] ? b : a));
    const w = new Float32Array(this.bones);
    [1 - u - v, u, v].forEach((k, i) => {
      const o = T.tri[t + i] * 4;
      for (let c = 0; c < 4; c++) {
        const b = this.to[T.si[o + c]];
        if (b >= 0) w[b] += (k * T.sw[o + c]) / 255;
      }
    });
    return { r, w };
  }
  private mixDots(g: Dot[][], a: number, b: number, loop: boolean): Dot {
    const n = g.length;
    const m = g[0].length;
    const y = clamp(b, 0, m - 1.001);
    const x = loop ? ((a % n) + n) % n : clamp(a, 0, n - 1.001);
    const i = Math.floor(x);
    const j = Math.floor(y);
    const [u, v] = [x - i, y - j];
    const w = new Float32Array(this.bones);
    let r = 0;
    for (const [d, k] of [[g[i][j], (1 - u) * (1 - v)], [g[(i + 1) % n][j], u * (1 - v)], [g[i][j + 1], (1 - u) * v], [g[(i + 1) % n][j + 1], u * v]] as Array<[Dot, number]>) {
      r += d.r * k;
      for (let c = 0; c < w.length; c++) w[c] += d.w[c] * k;
    }
    return { r, w };
  }
  /** Point on the cloth at an angle round the body (a quarter turn is the front) and a height. */
  at(th: number, y: number, off: number): [number, number, number, W] {
    const d = this.mixDots(this.round, (th / (Math.PI * 2)) * TH, (y - Y0) / YS, true);
    return [Math.cos(th) * (d.r + off), y, Math.sin(th) * (d.r + off), d.w];
  }
  /** Point on the way over a shoulder: 0 looks forward, half a turn back. */
  up(x: number, f: number, off: number): [number, number, number, W] {
    const d = this.mixDots(this.over[x > 0 ? 0 : 1], (Math.abs(x) - X0) / XS, (f / Math.PI) * FN, false);
    return [x, Math.sin(f) * (d.r + off), Math.cos(f) * (d.r + off), d.w];
  }
  /** Point in front of (side 1) or behind (-1) the body; `stiff` things span the hollow below the ribs. */
  face(x: number, y: number, side: 1 | -1, off: number, stiff: number): [number, number, number, W] {
    const g = this.flat[side > 0 ? 0 : 1];
    const a = x / 0.02 + 8;
    const d = this.mixDots(g, a, (y - Y0) / YS, false);
    if (stiff) {
      let top = 0;
      for (let j = 0; j < YN - 1; j++) top = Math.max(top, this.mixDots(g, a, j, false).r);
      d.r += (top - d.r) * stiff;
    }
    // pockets and plates hang from the back and the chest, a raised arm does not carry them along
    for (const i of this.shoulders) d.w[i] *= 0.2;
    return [x, y, side * (d.r + off), d.w];
  }
}

/** Collects points with colours and bone weights and hands them over as one skinned geometry. */
class Sew {
  pos: number[] = [];
  col: number[] = [];
  si: number[] = [];
  sw: number[] = [];
  ix: number[] = [];
  constructor(private T: Torso, private only: number[]) {}
  dot(q: [number, number, number, W], c: C3) {
    this.pos.push(-q[0], q[1] + this.T.origin[0], -q[2] + this.T.origin[1]);
    this.col.push(...c);
    const w = q[3];
    const best = [0, 0, 0, 0];
    const at = [0, 0, 0, 0];
    for (let i = 0; i < w.length; i++) {
      let v = w[i];
      let b = i;
      for (let k = 0; k < 4 && v > 0; k++) if (v > best[k]) [best[k], v, at[k], b] = [v, best[k], b, at[k]];
    }
    const sum = best[0] + best[1] + best[2] + best[3] || 1;
    let left = 255;
    for (let k = 3; k > 0; k--) left -= best[k] = Math.round((best[k] / sum) * 255);
    best[0] = left;
    for (let k = 0; k < 4; k++) this.si.push(this.only[at[k]]), this.sw.push(best[k]);
    return this.pos.length / 3 - 1;
  }
  /** Rows of points joined into a surface; `loop` closes every row. */
  net(rows: number[][], loop: boolean, flip = false) {
    for (let j = 0; j + 1 < rows.length; j++) {
      const n = rows[j].length;
      for (let i = 0; i < (loop ? n : n - 1); i++) {
        const [a, b, c, d] = [rows[j][i], rows[j][(i + 1) % n], rows[j + 1][(i + 1) % n], rows[j + 1][i]];
        this.ix.push(...(flip ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
      }
    }
  }
  /** Lays a solid thing on the chest or the back; its own z is the height above the cloth. */
  part(g: THREE.BufferGeometry, F: Fit, side: 1 | -1, off: number, stiff = 0) {
    const p = g.attributes.position;
    const c = g.attributes.color;
    const o = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) this.dot(F.face(p.getX(i), p.getY(i), side, off + p.getZ(i), stiff), [c.getX(i), c.getY(i), c.getZ(i)]);
    const n = g.index ? g.index.count : p.count;
    for (let i = 0; i < n; i += 3) {
      const t = [0, 1, 2].map((k) => o + (g.index ? g.index.getX(i + k) : i + k));
      this.ix.push(...(side > 0 ? t : t.reverse()));
    }
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Uint8BufferAttribute(this.sw, 4, true));
    g.setIndex(this.ix);
    g.computeVertexNormals();
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.3, 0), 1);
    return g;
  }
}

type Pt = number[]; // x y z, normal, share of the arm, weights of the shirt's bones
/** From farther off the shirt has so few triangles that anything finer would show it through: there the pattern is cut out of the shirt itself. */
function far(S: Sew, F: Fit, T: Torso, vestKind: number, bagKind: number, lod: number) {
  const lift = lod === 1 ? 0.012 : 0.018;
  const body0 = (p: Pt) => 0.72 - p[6];
  const wide = (p: Pt) => 0.2 - Math.abs(p[0]);
  const cut = (out: number, col: C3, ...keep: Array<(p: Pt) => number>) => {
    for (const t of F.near(T.far[lod])) {
      let poly = t;
      for (const f of [body0, wide, ...keep]) {
        const next: Pt[] = [];
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i];
          const b = poly[(i + 1) % poly.length];
          const [u, v] = [f(a), f(b)];
          if (u >= 0) next.push(a);
          if (u >= 0 !== v >= 0) next.push(a.map((q, k) => q + (b[k] - q) * (u / (u - v))));
        }
        poly = next;
      }
      if (poly.length < 3) continue;
      const ix = poly.map((p) => {
        const l = Math.hypot(p[3], p[4], p[5]) || 1;
        // a bent belly pushes the middle of a large triangle outwards, farther than the new corners know
        const o = out + 0.022 * clamp(p[5] / l, 0, 1);
        return S.dot([p[0] + (p[3] / l) * o, p[1] + (p[4] / l) * o, p[2] + (p[5] / l) * o, Float32Array.from(p.slice(7))], col);
      });
      for (let i = 2; i < ix.length; i++) S.ix.push(ix[0], ix[i - 1], ix[i]);
    }
  };
  // straight cuts only: a curved line would lose its middle on triangles this large
  const above = (y: number) => (p: Pt) => p[1] - y;
  const below = (y: number) => (p: Pt) => y - p[1];
  const right = (x: number, s = 1) => (p: Pt) => p[0] * s - x;
  const left = (x: number, s = 1) => (p: Pt) => x - p[0] * s;
  const CHEST = -0.015;
  if (vestKind >= 0) {
    const plain = vestKind < 2;
    const c: C3 = vestKind === 0 ? GREY : vestKind === 1 ? ORANGE : vestKind === 2 ? [0.05, 0.055, 0.045] : DARK;
    const c1 = mul(c, 0.92);
    if (plain) {
      cut(lift, c1, above(HEM), below(-0.128));
      cut(lift, vestKind ? REFLECT : mul(GREY, 1.35), above(-0.128), below(-0.09));
      cut(lift, c1, above(-0.09), below(CHEST));
    } else {
      cut(lift, vestKind === 2 ? mul(BAMBOO, 0.8) : mul(STEEL, 0.95), above(HEM), below(CHEST), right(-0.125), left(0.125));
      for (const s of [1, -1]) cut(lift, c1, above(HEM), below(CHEST), right(0.125, s));
    }
    for (const s of [1, -1]) cut(lift, c1, above(CHEST), below(0.17), right(0.05, s), left(0.124, s));
  }
  if (bagKind >= 0) {
    const c: C3 = bagKind === 1 ? mul(KHAKI, 0.8) : bagKind === 0 ? mul(GREY, 0.4) : LEATHER;
    const out = lift + (vestKind >= 0 ? 0.009 : 0);
    const line = (p: Pt) => p[0] * 0.66 - p[1] * 0.75 + 0.01;
    if (bagKind === 1) cut(out, c, (p) => 0.024 - line(p), (p) => line(p) + 0.024, above(HEM), below(0.17));
    else for (const s of [1, -1]) cut(out, c, above(-0.05), below(0.17), right(0.066, s), left(0.1, s));
  }
}

/** Upright stick with enough joints to bend with the back. */
const stick = (x: number, y0: number, y1: number, r: number, c: C3, n: number, seg: number) => {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, n, seg).translate(x, (y0 + y1) / 2, 0);
  const a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length / 3; i++) a.set(mul(c, 0.86 + 0.14 * Math.sin(g.attributes.position.getY(i) * 60 + x * 90)), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
};

const TOP = (th: number) => {
  const side = Math.pow(Math.abs(Math.cos(th)), 2.4);
  const mid = Math.exp(-((Math.cos(th) / 0.3) ** 2));
  return Math.sin(th) > 0 ? 0.062 - 0.105 * side - 0.055 * mid : 0.078 - 0.121 * side;
};
const HEM = -0.252;

function vest(S: Sew, F: Fit, kind: number) {
  const plain = kind < 2;
  const c: C3 = kind === 0 ? GREY : kind === 1 ? ORANGE : kind === 2 ? [0.05, 0.055, 0.045] : DARK;
  const lit = kind ? REFLECT : mul(GREY, 1.35);
  const N = 36;
  const off = 0.0165;
  // colour changes on a doubled row, so stripes keep a hard edge
  const rows: Array<[number | null, C3, number]> = [];
  rows.push([HEM + 0.004, mul(c, 0.35), 0.001], [HEM, mul(c, 0.72), off], [-0.19, c, off], [-0.128, c, off]);
  if (plain) rows.push([-0.128, lit, off], [-0.09, lit, off], [-0.09, c, off]);
  for (const k of [0.25, 0.5, 0.75, 1]) rows.push([null, k === 1 ? mul(c, 0.72) : c, k]);
  rows.push([null, mul(c, 0.35), 2]);
  S.net(rows.map(([y, k, m]) => Array.from({ length: N }, (_, i) => {
    const th = ((i + 0.5) / N) * Math.PI * 2;
    const top = TOP(th);
    const h = y ?? (m === 2 ? top - 0.004 : -0.09 + (top + 0.09) * m);
    const o = y !== null ? m : m === 2 ? 0.001 : off;
    return S.dot(F.at(th, h, o), k);
  })), true);
  // over the shoulders
  const M = 14;
  const half = 0.031;
  for (const s of [1, -1]) {
    const across = [-1.02, -1, 0, 1, 1.02];
    const line = (u: number) => Array.from({ length: M + 1 }, (_, i) => {
      const f = 0.24 + (i / M) * (Math.PI - 0.5);
      const edge = Math.abs(u) > 1;
      const x = s * (0.087 + u * half);
      return S.dot(F.up(x, f, edge ? 0 : off + 0.0015), mul(c, edge ? 0.35 : u ? 0.74 : 0.95));
    });
    S.net(across.map(line), false, s > 0);
  }
  const add = (g: THREE.BufferGeometry, side: 1 | -1, stiff = 0) => S.part(g, F, side, off, stiff);
  if (plain) {
    for (const x of [-0.078, 0.078]) {
      add(box(0.092, 0.084, 0.02, x, -0.2, 0, mul(c, 0.86)), 1);
      add(box(0.096, 0.024, 0.023, x, -0.162, 0, mul(c, 0.7)), 1);
      add(box(0.074, 0.056, 0.012, x, -0.042, 0, mul(c, 0.88)), 1);
      add(box(0.078, 0.017, 0.016, x, -0.012, 0, mul(c, 0.7)), 1);
    }
    add(stick(0, HEM + 0.01, 0.004, 0.0042, DARK, 5, 6), 1);
    // a pen and a pencil, the folding rule, the padded back with its stripe
    add(stick(0.062, -0.03, 0.022, 0.0042, kind ? [0.02, 0.09, 0.4] : DARK, 6, 1), 1, 0);
    add(stick(0.075, -0.03, 0.018, 0.0042, kind ? [0.4, 0.3, 0.03] : DARK, 6, 1), 1, 0);
    add(box(0.02, 0.1, 0.018, -0.128, -0.185, 0, kind ? [0.45, 0.34, 0.05] : mul(GREY, 0.7)), 1);
    add(box(0.21, 0.19, 0.022, 0, -0.07, 0, mul(c, 0.9)), -1);
    add(box(0.17, 0.034, 0.008, 0, -0.005, 0.0125, lit), -1);
    return;
  }
  for (const side of [1, -1] as const) {
    if (kind === 2) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5;
        const h = 0.045 - Math.abs(u) * 0.05 - (side > 0 ? Math.exp(-((u / 0.12) ** 2)) * 0.03 : -0.012);
        add(stick(u * 0.25, -0.238 + Math.abs(u) * 0.03, h, 0.0155, mix(BAMBOO, [0.3, 0.27, 0.12], ((i * 7) % 4) / 4), 8, 5), side, 0.5);
        // the knots of the cane
        for (const y of [-0.185, -0.11, -0.035]) add(stick(u * 0.25, y + ((i * 5) % 3) * 0.018, y + ((i * 5) % 3) * 0.018 + 0.008, 0.0178, mul(BAMBOO, 0.55), 8, 1), side, 0.5);
      }
      for (const y of [-0.2, -0.105, -0.008]) add(box(0.275, 0.013, 0.012, 0, y, 0.0155, [0.24, 0.17, 0.09]), side, 0.5);
    } else {
      for (let i = 0; i < 5; i++) {
        const y = -0.212 + i * 0.0575;
        const w = [0.24, 0.27, 0.28, 0.26, 0.19][i];
        add(box(w, 0.054, 0.01, 0, y, 0.006 + (i % 2) * 0.004, mix(STEEL, RUST, ((i * 7) % 5) / 14), 0.1 * side), side, 0.4);
        for (const x of [-0.38, 0.38]) add(stick(w * x, y - 0.006, y + 0.006, 0.008, [0.24, 0.245, 0.25], 6, 1), side, 0.4);
      }
      for (const x of [-0.06, 0.06]) add(box(0.024, 0.29, 0.006, x, -0.095, 0.016, LEATHER), side, 0.4);
    }
  }
}

/** The straps of whatever hangs on the back. */
function straps(S: Sew, F: Fit, bag: number, over: number) {
  const c: C3 = bag === 1 ? mul(KHAKI, 0.8) : bag === 0 ? mul(GREY, 0.4) : LEATHER;
  const half = bag === 1 ? 0.021 : 0.017;
  const n = 12;
  const m = 16;
  const lanes: Array<[number, number, number]> = [[-1.02, -0.007, 0.4], [-1, 0, 0.8], [0, 0.002, 1], [1, 0, 0.8], [1.02, -0.007, 0.4]];
  const paint = (k: number): C3 => mul(c, k);
  for (const s of bag === 1 ? [1] : [1, -1]) {
    const x = 0.082;
    // over the shoulder, down to the collar bone
    S.net(lanes.map(([u, o, k]) => Array.from({ length: n + 1 }, (_, i) => S.dot(F.up(s * (x + u * half), 0.16 + (i / n) * (Math.PI - 0.5), over + o), paint(k)))), false, s > 0);
    // then under the arm to the bottom of the pack, or right across the chest to the other hip
    const [a0, a1] = bag === 1 ? [Math.PI / 2 - 0.6, Math.PI + 0.75] : [Math.PI / 2 - s * 0.6, Math.PI / 2 - s * 2.55];
    const [y0, y1] = bag === 1 ? [0.035, -0.17] : [0.03, -0.17];
    const slope = bag === 1 ? 0.8 : 0.45;
    S.net(lanes.map(([u, o, k]) => Array.from({ length: m + 1 }, (_, i) => {
      const t = i / m;
      const e = bag === 1 ? t : Math.pow(t, 0.8);
      const th = a0 + (a1 - a0) * t;
      return S.dot(F.at(th - Math.sign(a1 - a0) * u * half * slope * 4 * (1 - t), y0 + (y1 - y0) * e + u * half * (0.35 + 0.65 * t), over + o), paint(k));
    })), false, a1 < a0);
  }
}

const fits = new Map<string, Fit>();
const fitOf = (T: () => Torso, body: string) => fits.get(body) ?? fits.set(body, new Fit(T())).get(body)!;
const backs = new Map<string, [number, number, number]>();
/** Where a pack rests, in the frame the body was bound in: height, depth, and how far the back leans there. */
export function wornBack(T: () => Torso, body: string): [number, number, number] {
  let b = backs.get(body);
  if (!b) {
    const F = fitOf(T, body);
    const o = T().origin;
    const [, , hi] = F.face(0, 0.06, -1, 0, 0);
    const [, , lo] = F.face(0, -0.16, -1, 0, 0);
    backs.set(body, (b = [o[0] - 0.045, o[1] - Math.min(hi, lo, F.face(0, -0.05, -1, 0, 0)[2]), Math.atan2(hi - lo, 0.22) * 0.6]));
  }
  return b;
}
const made = new Map<string, THREE.BufferGeometry | null>();
let rest = 0;
/** What this body wears over its shirt; null when that is nothing, undefined for "ask again in a moment". `vestKind` and `bagKind` -1: none. */
export function wornGeometry(T: () => Torso, body: string, vestKind: number, bagKind: number, lod: number, now = false): THREE.BufferGeometry | null | undefined {
  const key = `${body},${vestKind},${bagKind},${lod}`;
  const hit = made.get(key);
  if (hit !== undefined) return hit;
  if (vestKind < 0 && bagKind < 0) return null;
  // cutting one takes a few milliseconds: never two in the same frame, however many people walk into view
  if (!now && performance.now() < rest) return undefined;
  const t = T();
  const F = fitOf(T, body);
  const S = new Sew(t, F.only);
  if (lod) far(S, F, t, vestKind, bagKind, lod);
  else {
    if (vestKind >= 0) vest(S, F, vestKind);
    if (bagKind >= 0) straps(S, F, bagKind, vestKind >= 0 ? 0.0255 : 0.007);
  }
  const g = S.done();
  made.set(key, g);
  rest = performance.now() + 30;
  return g;
}
