/**
 * The Santa suit: what turns a red jacket into a coat with a skirt, a belt and fur, plus the pointed hat and the beard.
 * Nothing here comes from a file. Every part is laid onto the body it is for, measured from the cloth and skin already
 * there, and hangs on the same bones.
 */
type V3 = [number, number, number];
export const FS = { fur: 17, beard: 18, belt: 19, gold: 20, coat: 21, leaf: 22 } as const;
export interface Body {
  pos: Float32Array; si: Uint8Array; sw: Uint8Array; slot: Uint8Array;
  /** where each piece begins, in order */
  parts: Array<[string, number]>; n: number;
  bones: string[];
  /** where a bone sits in the resting pose */
  joint(name: string): V3;
  skull: [number, number, number];
  /** triangles of the finest copy */
  tri: number[];
}
export interface Extra { pos: number[]; nrm: number[]; slot: number[]; shade: number[]; si: number[]; sw: number[]; lod: [number[], number[], number[]]; /** beard vertices and the skin they grow on */ follow: Array<[number, number]> }
export interface Festive { coat: boolean; hat: boolean; beard: boolean }

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Soft lumps, 0 to 1. */
function lump(p: V3, f: number): number {
  const [x, y, z] = [p[0] * f, p[1] * f, p[2] * f];
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const e = (t: number) => t * t * (3 - 2 * t);
  const [u, v, w] = [e(x - i), e(y - j), e(z - k)];
  const row = (b: number, c: number) => lerp(hash(i, j + b, k + c), hash(i + 1, j + b, k + c), u);
  return lerp(lerp(row(0, 0), row(1, 0), v), lerp(row(0, 1), row(1, 1), v), w);
}

type Weights = [number[], number[]];

export function festive(B: Body, on: Festive): Extra {
  const out: Extra = { pos: [], nrm: [], slot: [], shade: [], si: [], sw: [], lod: [[], [], []], follow: [] };
  const bone = (n: string) => B.bones.indexOf(n);
  const range = (name: string): [number, number] => {
    const i = B.parts.findIndex(([n]) => n.endsWith(name));
    return i < 0 ? [0, 0] : [B.parts[i][1], B.parts[i + 1]?.[1] ?? B.n];
  };
  const P = (i: number): V3 => [B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2]];
  const list = (name: string, ok: (p: V3, slot: number) => boolean) => {
    const [a, b] = range(name);
    const r: number[] = [];
    for (let i = a; i < b; i++) if (ok(P(i), B.slot[i])) r.push(i);
    return r;
  };
  /** Bones of the nearest of these vertices, evened out over a few of them, so a trim moves with the cloth it is sewn to. */
  const as = (list: number[], reach = 0.045) => {
    const from = Uint32Array.from(list);
    const D = new Float32Array(from.length);
    const pos = B.pos;
    return (p: V3): Weights => {
    let bd = 1e9;
    const px = p[0];
    const py = p[1];
    const pz = p[2];
    for (let q = 0, m = from.length; q < m; q++) {
      const i = from[q] * 3;
      const x = pos[i] - px;
      const y = pos[i + 1] - py;
      const z = pos[i + 2] - pz;
      const d = x * x + y * y + z * z;
      D[q] = d;
      if (d < bd) bd = d;
    }
    bd = Math.sqrt(bd);
    const lim = (bd + reach) ** 2;
    const sum = new Map<number, number>();
    for (let q = 0; q < from.length; q++) if (D[q] < lim) {
      const i = from[q];
      const k = Math.max(0, 1 - (Math.sqrt(D[q]) - bd) / reach) ** 2;
      if (k) for (let c = 0; c < 4; c++) if (B.sw[i * 4 + c]) sum.set(B.si[i * 4 + c], (sum.get(B.si[i * 4 + c]) ?? 0) + B.sw[i * 4 + c] * k);
    }
    const top = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const all = top.reduce((a, [, w]) => a + w, 0) || 1;
    const w = top.map(([, v]) => Math.round((v / all) * 255));
    w[0] += 255 - w.reduce((a, b) => a + b, 0);
    while (top.length < 4) top.push([0, 0]);
    return [top.map(([b]) => b), [...w, 0, 0, 0].slice(0, 4)];
    };
  };
  const solid = (n: string): Weights => [[bone(n), 0, 0, 0], [255, 0, 0, 0]];
  /**
   * A net of n by k cells. `at(i, j)` gives the place; `ring` closes it round n. Triangles face the side
   * that n turning into k points away from; `flip` turns them round.
   */
  const net = (n: number, k: number, ring: boolean, at: (i: number, j: number) => V3, wt: (p: V3) => Weights, slot: number, opt: { flip?: boolean; lo?: [number, number]; far?: [number, number]; shade?: (i: number, j: number) => number; grow?: (i: number, j: number) => number } = {}) => {
    const base = out.pos.length / 3 + B.n;
    const w = ring ? n : n + 1;
    const p: V3[] = [];
    for (let j = 0; j <= k; j++) for (let i = 0; i < w; i++) p.push(at(i, j));
    const N: V3[] = p.map(() => [0, 0, 0]);
    const id = (i: number, j: number) => j * w + (ring ? i % n : i);
    const tri = (l: number, si: number, sj: number) => {
      for (let j = 0; j < k; j += sj) for (let i = 0; i < n; i += si) {
        const [a, b, c, d] = [id(i, j), id(i + si, j), id(i + si, j + sj), id(i, j + sj)];
        const t = opt.flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d];
        for (const v of t) out.lod[l].push(base + v);
        if (l === 0) for (let q = 0; q < 6; q += 3) {
          const m = cross(sub(p[t[q + 1]], p[t[q]]), sub(p[t[q + 2]], p[t[q]]));
          for (let e = 0; e < 3; e++) N[t[q + e]] = add(N[t[q + e]], m);
        }
      }
    };
    tri(0, 1, 1);
    tri(1, ...(opt.lo ?? [2, 2]));
    tri(2, ...(opt.far ?? [4, k]));
    p.forEach((v, q) => {
      const [i, j] = [q % w, Math.floor(q / w)];
      const [si, sw] = wt(v);
      const m = unit(N[q]);
      out.pos.push(...v);
      out.nrm.push(...m);
      out.slot.push(slot);
      out.shade.push(Math.round(212 * (opt.shade?.(i, j) ?? 1)));
      out.si.push(...si);
      out.sw.push(...sw);
      const g = opt.grow?.(i, j) ?? -1;
      if (g >= 0) out.follow.push([base + q, g]);
    });
  };
  /** A band of fur along a line: half round, uneven, thick `h` and `w` to either side of the line. */
  const fur = (n: number, ring: boolean, line: (t: number) => { p: V3; out: V3; side: V3 }, w: number, h: number, wt: (p: V3) => Weights, slot: number = FS.fur, ends = false) => {
    const at = (i: number, j: number): V3 => {
      const { p, out: o, side } = line(i / n);
      const a = (j / 6) * Math.PI;
      const e = ends ? Math.sqrt(clamp(Math.min(i, n - i) / 1.6)) : 1;
      const q = add(add(p, side, Math.cos(a) * w * e), o, (Math.sin(a) * h - 0.003) * e);
      const k = (lump(q, 46) - 0.5) * 0.75 + (lump(q, 95) - 0.5) * 0.4;
      return add(add(q, o, k * h * (0.35 + Math.sin(a) * 0.65)), side, Math.cos(a) * w * k * 0.5);
    };
    // the outside is where the fur points, whichever way the line runs
    const m = Math.floor(n / 2);
    const flip = dot(cross(sub(at(m + 1, 3), at(m, 3)), sub(at(m, 4), at(m, 3))), line(m / n).out) < 0;
    net(n, 6, ring, at, wt, slot, { flip, lo: [2, 2], far: [4, 3], shade: (_i, j) => 0.72 + 0.3 * Math.sin((j / 6) * Math.PI) });
  };

  if (on.coat) {
    const J = range('/top-jacket');
    const jacket = list('/top-jacket', () => true);
    const trunk = jacket.filter((i) => Math.abs(B.pos[i * 3]) < 0.25);
    const legs = list('/legs-cargo', () => true);
    void J;
    // --- how far the body reaches in every direction, at any height
    const A = 48;
    const reach = (from: number[], y: number, dy: number, cz: number) => {
      const r = new Float32Array(A);
      for (const i of from) {
        if (Math.abs(B.pos[i * 3 + 1] - y) > dy || Math.abs(B.pos[i * 3]) > 0.27) continue;
        const v = P(i);
        const a = Math.atan2(v[0], v[2] - cz);
        const k = Math.round((a / 6.2832) * A + A) % A;
        const d = Math.hypot(v[0], v[2] - cz);
        for (let o = -2; o <= 2; o++) r[(k + o + A) % A] = Math.max(r[(k + o + A) % A], d * (1 - Math.abs(o) * 0.012));
      }
      // where the cloth has no vertex, the line runs straight from one neighbour to the next
      const known = [...r];
      for (let i = 0; i < A; i++) if (!known[i]) {
        let a = 1;
        let b = 1;
        while (a < A && !known[(i - a + A) % A]) a++;
        while (b < A && !known[(i + b) % A]) b++;
        r[i] = lerp(known[(i - a + A) % A], known[(i + b) % A], a / (a + b));
      }
      const s = new Float32Array(A);
      for (let q = 0; q < 3; q++) {
        for (let i = 0; i < A; i++) s[i] = r[i] * 0.5 + (r[(i + 1) % A] + r[(i + A - 1) % A]) * 0.25;
        for (let i = 0; i < A; i++) r[i] = Math.max(r[i] * 0.985, s[i]);
      }
      return r;
    };
    const cz = -0.012;
    // the ribbing below the waist belongs to a jacket, not to a coat
    for (const i of trunk) if (B.slot[i] === 3 && B.pos[i * 3 + 1] < 1.2) B.slot[i] = FS.coat;
    // the belt is pulled tight: the hem of the jacket and the top of the trousers go in under it
    const above = reach(trunk, 1.12, 0.045, cz);
    const waist = reach(trunk, 1.03, 0.035, cz).map((r, i) => Math.min(r, above[i] * 1.012 + 0.001));
    const cinch = (from: number[], under: number, full: (y: number) => number) => {
      for (const i of from) {
        const k = full(B.pos[i * 3 + 1]);
        if (k <= 0) continue;
        const [x, z] = [B.pos[i * 3], B.pos[i * 3 + 2] - cz];
        const r = Math.hypot(x, z);
        const t = waist[Math.round((Math.atan2(x, z) / 6.2832) * A + A) % A] - under;
        if (r <= t || r < 1e-4) continue;
        const q = lerp(1, t / r, k);
        B.pos[i * 3] = x * q;
        B.pos[i * 3 + 2] = z * q + cz;
      }
    };
    cinch(trunk, 0.003, (y) => smooth(1.125, 1.075, y));
    cinch(legs, 0.01, (y) => smooth(0.965, 1.015, y));
    // and neither of them is moved by a thigh any more where the belt holds it
    const [hb, lb, rb] = ['Hips', 'LeftUpLeg', 'RightUpLeg'].map(bone);
    for (const i of [...trunk, ...legs]) {
      const k = smooth(1.02, 1.05, B.pos[i * 3 + 1]);
      if (!k || B.pos[i * 3 + 1] > 1.13) continue;
      let took = 0;
      let to = -1;
      for (let c = 0; c < 4; c++) {
        const b = B.si[i * 4 + c];
        if (b === hb) to = c;
        if ((b === lb || b === rb) && B.sw[i * 4 + c]) {
          const d = Math.round(B.sw[i * 4 + c] * k);
          B.sw[i * 4 + c] -= d;
          took += d;
          if (to < 0 && !B.sw[i * 4 + c]) to = c;
        }
      }
      if (!took) continue;
      if (to < 0) to = 3;
      if (B.si[i * 4 + to] !== hb) B.si[i * 4 + to] = hb;
      B.sw[i * 4 + to] += took;
    }
    const hips = [0.99, 0.94, 0.89, 0.84].map((y) => reach(legs, y, 0.035, cz));
    const TOP = 1.058;
    const LOW = 0.8;
    // the skirt hangs from the widest place above it and never cuts into a thigh
    const hang = (i: number, y: number) => {
      const t = clamp((TOP - y) / (TOP - LOW));
      let r = waist[i] + 0.006;
      for (let k = 0; k < hips.length; k++) if (0.99 - k * 0.05 > y - 0.03) r = Math.max(r, hips[k][i] + 0.016);
      const a = (i / A) * 6.2832;
      const fold = Math.sin(a * 7 + 0.6) * 0.6 + Math.sin(a * 11 + 2.1) * 0.4;
      return lerp(waist[i] + 0.007, r, smooth(0, 0.35, t)) + 0.026 * t * t + fold * 0.0075 * t;
    };
    const around = (i: number, y: number, extra = 0): V3 => {
      const a = (i / A) * 6.2832;
      const r = hang(((i % A) + A) % A, y) + extra;
      return [Math.sin(a) * r, y, Math.cos(a) * r + cz];
    };
    // hips above, more and more of the thigh below it; in the middle both thighs pull
    const drape = (p: V3): Weights => {
      const f = smooth(1.05, 0.93, p[1]) * 0.93;
      const l = smooth(0.085, -0.085, p[0]);
      return [[bone('Hips'), bone('LeftUpLeg'), bone('RightUpLeg'), 0], [Math.round(255 * (1 - f)), Math.round(255 * f * l), 255 - Math.round(255 * (1 - f)) - Math.round(255 * f * l), 0]];
    };
    net(A, 6, true, (i, j) => around(i, lerp(TOP, LOW, j / 6)), drape, FS.coat, { flip: true, far: [4, 3], shade: (_i, j) => 1 - 0.1 * (j ? 0 : 1) });
    net(A, 3, true, (i, j) => around(i, lerp(TOP, LOW, j / 3), -0.007), drape, FS.coat, { lo: [4, 3], far: [8, 3], shade: (_i, j) => 0.35 + 0.1 * j });
    // --- fur along the hem
    fur(A, true, (t) => {
      const p = around(t * A, LOW + 0.012);
      return { p, out: unit([p[0], 0, p[2] - cz]), side: [0, 1, 0] };
    }, 0.034, 0.02, drape);
    // --- belt over the seam, with a square buckle
    const by = 1.044;
    const sash = as(trunk.filter((i) => B.pos[i * 3 + 1] < 1.09));
    const strap = (p: V3): Weights => {
      // the thighs would pull a belt apart
      const [s, w] = sash(p);
      const h = bone('Hips');
      const o: Weights = [[h, 0, 0, 0], [255, 0, 0, 0]];
      let c = 1;
      s.forEach((b, i) => {
        if (/Spine/.test(B.bones[b] ?? '') && w[i] && c < 4) {
          o[0][c] = b;
          o[1][c] = Math.min(o[1][0], w[i]);
          o[1][0] -= o[1][c++];
        }
      });
      return o;
    };
    const HB = 0.027;
    net(A, 4, true, (i, j) => around(i, by + [HB, HB, 0, -HB, -HB][j], [0.001, 0.009, 0.0105, 0.009, 0.001][j]), strap, FS.belt, { flip: true, far: [4, 4], shade: () => 1 });
    const fz = around(A / 2, by, 0.0105)[2];
    const plate = (x0: number, x1: number, y0: number, y1: number, z: number, t: number) => net(4, 2, true, (i, j) => {
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]][i];
      const k = j === 2 ? 0.86 : 1;
      const m = [(x0 + x1) / 2, (y0 + y1) / 2];
      return [m[0] + (c[0] - m[0]) * k, m[1] + (c[1] - m[1]) * k, z - [0, t, t + 0.0015][j]];
    }, strap, FS.gold, { lo: [1, 2], far: [1, 2] });
    const face = (x0: number, x1: number, y0: number, y1: number, z: number) => net(1, 1, false, (i, j) => [i ? x1 : x0, j ? y1 : y0, z], strap, FS.gold, { flip: true, lo: [1, 1], far: [1, 1] });
    const bw = 0.043;
    const bh = 0.037;
    const e = 0.0115;
    for (const [x0, x1, y0, y1] of [[-bw, bw, bh - e, bh], [-bw, bw, -bh, -bh + e], [-bw, -bw + e, -bh, bh], [bw - e, bw, -bh, bh], [-0.004, bw - 0.004, -0.004, 0.004]]) {
      plate(x0, x1, by + y0, by + y1, fz + 0.003, 0.0085);
      face(x0 * 0.98, x1 * 0.98, by + y0 + 0.0008, by + y1 - 0.0008, fz + 0.003 - 0.0101);
    }
    // --- down the front, from the collar to the hem
    const own = new Uint8Array(B.n);
    for (const v of trunk) own[v] = 1;
    const cloth: number[] = [];
    for (let i = 0; i < B.tri.length; i += 3) {
      const [a, b, c] = [B.tri[i], B.tri[i + 1], B.tri[i + 2]];
      if (own[a] && own[b] && own[c] && Math.min(Math.abs(B.pos[a * 3]), Math.abs(B.pos[b * 3]), Math.abs(B.pos[c * 3])) < 0.06) cloth.push(a, b, c);
    }
    /** The cloth seen from the front at a place, or 0. */
    const look = (x: number, y: number) => {
      let z = 0;
      for (let i = 0; i < cloth.length; i += 3) {
        const [ya, yb, yc] = [B.pos[cloth[i] * 3 + 1], B.pos[cloth[i + 1] * 3 + 1], B.pos[cloth[i + 2] * 3 + 1]];
        if ((ya < y && yb < y && yc < y) || (ya > y && yb > y && yc > y)) continue;
        const [a, b, c] = [P(cloth[i]), P(cloth[i + 1]), P(cloth[i + 2])];
        const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
        if (Math.abs(d) < 1e-9) continue;
        const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
        const v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
        if (u < 0 || v < 0 || u + v > 1) continue;
        z = Math.min(z, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
      }
      return z;
    };
    const HI = 1.545;
    const LO = 1.06;
    const seam = Array.from({ length: 41 }, (_, i) => Math.min(...[-0.016, 0, 0.016].map((x) => look(x, lerp(HI, LO, i / 40)))));
    for (let i = 39; i >= 0; i--) if (seam[i] > -0.03) seam[i] = seam[i + 1];
    for (let q = 0; q < 2; q++) for (let i = 1; i < 40; i++) seam[i] = Math.min(seam[i] + 0.002, (seam[i - 1] + seam[i] * 2 + seam[i + 1]) / 4);
    const front = (y: number) => {
      const t = clamp((HI - y) / (HI - LO)) * 40;
      const i = Math.min(39, Math.floor(t));
      return lerp(seam[i], seam[i + 1], t - i);
    };
    const chest = as(trunk);
    const edge = (y: number): V3 => (y > 1.075 ? [0, y, front(y) - 0.0025] : around(A / 2, Math.min(y, TOP), 0.002));
    const down = (hi: number, lo: number, n: number, wt: (p: V3) => Weights) => fur(n, false, (t) => {
      const y = lerp(hi, lo, t);
      const p = edge(y);
      const d = sub(edge(y - 0.012), edge(y + 0.012));
      return { p, out: unit([0, d[2], -d[1] * -1]), side: [-1, 0, 0] };
    }, 0.027, 0.014, wt, FS.fur);
    down(1.54, 1.078, 28, chest);
    down(1.003, LOW + 0.02, 12, drape);
    // --- collar
    const neck = trunk.filter((i) => B.slot[i] === 3 && B.pos[i * 3 + 1] > 1.5);
    const NC: V3 = [0, 1.55, 0.045];
    const ringAt = (a: number): V3 => {
      const d: V3 = [Math.sin(a), 0, Math.cos(a)];
      let best = 0;
      let y = 0;
      let w = 0;
      for (const i of neck) {
        const v = sub(P(i), NC);
        const r = Math.hypot(v[0], v[2]);
        const c = (v[0] * d[0] + v[2] * d[2]) / (r || 1);
        if (c < 0.93) continue;
        best = Math.max(best, r);
        y += v[1];
        w++;
      }
      return [NC[0] + d[0] * best, NC[1] + (w ? y / w : 0) - 0.004, NC[2] + d[2] * best];
    };
    const round = Array.from({ length: 32 }, (_, i) => ringAt((i / 32) * 6.2832));
    for (let q = 0; q < 2; q++) for (let i = 0; i < 32; i++) for (let c = 0; c < 3; c++) round[i][c] = round[i][c] * 0.5 + (round[(i + 1) % 32][c] + round[(i + 31) % 32][c]) * 0.25;
    fur(32, true, (t) => {
      const i = Math.round(t * 32) % 32;
      const p = round[i];
      const d = unit([p[0] - NC[0], 0, p[2] - NC[2]]);
      return { p, out: unit([d[0], 0.35, d[2]]), side: unit([-d[0] * 0.35, 1, -d[2] * 0.35]) };
    }, 0.036, 0.021, chest);
    // --- cuffs, square to the forearm
    for (const s of ['Left', 'Right']) {
      const el = B.joint(`${s}ForeArm`);
      const ax = unit(sub(B.joint(`${s}Hand`), el));
      const rib = jacket.filter((i) => B.slot[i] === 3 && Math.sign(B.pos[i * 3]) === Math.sign(B.joint(`${s}Hand`)[0]) && Math.abs(B.pos[i * 3]) > 0.35);
      let along = 0;
      let c: V3 = [0, 0, 0];
      for (const i of rib) {
        c = add(c, P(i), 1 / rib.length);
        along += dot(sub(P(i), el), ax) / rib.length;
      }
      const rad = rib.map((i) => {
        const v = sub(P(i), c);
        return len(add(v, ax, -dot(v, ax)));
      }).sort((x, y) => x - y)[Math.floor(rib.length * 0.8)];
      const u = unit(cross(ax, [0, 1, 0]));
      const v = cross(ax, u);
      const wt = as(rib);
      void along;
      fur(24, true, (t) => {
        const a = t * 6.2832;
        const o = add([u[0] * Math.cos(a), u[1] * Math.cos(a), u[2] * Math.cos(a)], v, Math.sin(a));
        return { p: add(add(c, ax, -0.004), o, rad), out: o, side: ax };
      }, 0.034, 0.018, wt);
    }
    // --- fur round the top of the boots
    for (const s of ['Left', 'Right']) {
      const sg = Math.sign(B.joint(`${s}Leg`)[0]);
      const hem = legs.filter((i) => Math.sign(B.pos[i * 3]) === sg && B.pos[i * 3 + 1] < 0.31);
      const shaft = list('/feet-boots', (p, sl) => Math.sign(p[0]) === sg && p[1] > 0.24 && sl === 6);
      const all = [...hem, ...shaft];
      let x = 0;
      let z = 0;
      for (const i of all) {
        x += B.pos[i * 3] / all.length;
        z += B.pos[i * 3 + 2] / all.length;
      }
      const r = new Float32Array(24);
      for (const i of all) {
        const [dx, dz] = [B.pos[i * 3] - x, B.pos[i * 3 + 2] - z];
        const k = Math.round((Math.atan2(dx, dz) / 6.2832) * 24 + 24) % 24;
        for (let o = -1; o <= 1; o++) r[(k + o + 24) % 24] = Math.max(r[(k + o + 24) % 24], Math.hypot(dx, dz));
      }
      const m = [...r].reduce((a, b) => a + b, 0) / 24;
      for (let i = 0; i < 24; i++) r[i] = lerp(r[i] || m, m, 0.35);
      const wt = as(all);
      fur(24, true, (t) => {
        const i = Math.round(t * 24) % 24;
        const a = (i / 24) * 6.2832;
        const o: V3 = [Math.sin(a), 0, Math.cos(a)];
        return { p: [x + o[0] * r[i], 0.258, z + o[2] * r[i]], out: o, side: [0, 1, 0] };
      }, 0.05, 0.021, wt);
    }
  }

  const [hx, hy, hz] = B.skull;
  if (on.hat) {
    const head = () => solid('Head');
    // the bag of the hat: up over the crown, over to one side and down past the ear
    const C: V3[] = [[hx, hy + 0.045, hz + 0.002], [hx, hy + 0.085, hz + 0.008], [hx - 0.006, hy + 0.132, hz + 0.018], [hx - 0.035, hy + 0.178, hz + 0.034], [hx - 0.082, hy + 0.19, hz + 0.05], [hx - 0.13, hy + 0.158, hz + 0.062], [hx - 0.155, hy + 0.1, hz + 0.066], [hx - 0.162, hy + 0.045, hz + 0.064]];
    const R = [0.113, 0.111, 0.094, 0.068, 0.05, 0.036, 0.025, 0.014];
    const cat = (a: number[], t: number) => {
      const s = clamp(t) * (a.length - 1);
      const i = Math.min(a.length - 2, Math.floor(s));
      const f = s - i;
      const [p0, p1, p2, p3] = [a[Math.max(0, i - 1)], a[i], a[i + 1], a[Math.min(a.length - 1, i + 2)]];
      return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3);
    };
    const at = (t: number): V3 => [0, 1, 2].map((k) => cat(C.map((v) => v[k]), t)) as V3;
    // carried along the line without twisting
    const K = 32;
    const frame: Array<{ p: V3; u: V3; v: V3 }> = [];
    let u: V3 = [1, 0, 0];
    for (let j = 0; j <= K; j++) {
      const t = j / K;
      const d = unit(sub(at(t + 0.02), at(t - 0.02)));
      u = unit(add(u, d, -dot(u, d)));
      frame.push({ p: at(t), u, v: cross(d, u) });
    }
    net(32, K, true, (i, j) => {
      const { p, u: U, v: W } = frame[j];
      const a = (i / 32) * 6.2832;
      const t = j / K;
      const r = cat(R, t);
      // heads are longer than they are wide; cloth sags into creases where it turns over
      const q = add(add(p, U, Math.cos(a) * r * lerp(0.95, 1, smooth(0.1, 0.5, t))), W, Math.sin(a) * r * lerp(1.1, 1, smooth(0.1, 0.5, t)));
      const crease = Math.sin(t * 44 + Math.sin(a) * 1.6 + a) * 0.0034 * smooth(0.22, 0.42, t) * smooth(1, 0.8, t) + (lump(q, 30) - 0.5) * 0.007 * smooth(0.12, 0.35, t);
      return add(q, unit(sub(q, p)), crease);
    }, head, 9, { lo: [2, 2], far: [4, 4], shade: (_i, j) => (j < 4 ? 0.72 : 1) });
    // rolled fur round the head, a little higher at the back
    fur(32, true, (t) => {
      const a = t * 6.2832;
      const o: V3 = [Math.sin(a), 0, Math.cos(a)];
      const p: V3 = [hx + o[0] * 0.105, hy + 0.047 + o[2] * -0.006, hz + 0.004 + o[2] * 0.124];
      return { p, out: unit([o[0], -0.05, o[2]]), side: [0, 1, 0] };
    }, 0.031, 0.024, head);
    ball(add(at(1), [0, -0.022, 0]), 0.037, head);
    // a sprig of holly on the fur, on the side the point does not fall to
    const hs = 0.62;
    const hc: V3 = [hx + Math.sin(hs) * 0.131, hy + 0.05, hz + 0.004 - Math.cos(hs) * 0.15];
    const ho = unit([Math.sin(hs), 0.1, -Math.cos(hs)]);
    const hr = unit(cross([0, 1, 0], ho));
    const hu = cross(ho, hr);
    for (const [ang, l] of [[0.5, 0.05], [2.75, 0.046], [1.62, 0.04]]) {
      const dir = add([hr[0] * Math.cos(ang), hr[1] * Math.cos(ang), hr[2] * Math.cos(ang)], hu, Math.sin(ang));
      const wide = cross(ho, dir);
      net(8, 2, false, (i, j) => {
        const t = i / 8;
        // points along the edge, a fold down the middle
        const w = Math.sin(Math.PI * clamp(t * 0.94 + 0.03)) ** 0.8 * l * 0.3 * (i & 1 ? 1.25 : 0.72);
        return add(add(add(hc, dir, 0.004 + t * l), wide, (j - 1) * w), ho, (j === 1 ? -0.003 : 0.003) + 0.008 * Math.sin(t * 2.4) + 0.002);
      }, head, FS.leaf, { lo: [2, 1], far: [8, 2], shade: () => 1 });
    }
    for (const [x, y] of [[-0.006, -0.002], [0.0075, -0.0035], [0.001, 0.0085]]) ball(add(add(add(hc, hr, x), hu, y), ho, 0.007), 0.0072, head, 9, 8);
  }
  function ball(c: V3, r: number, wt: (p: V3) => Weights, slot: number = FS.fur, n = 16) {
    const k = slot === FS.fur ? 10 : 6;
    net(n, k, true, (i, j) => {
      const a = (i / n) * 6.2832;
      const b = (j / k) * Math.PI;
      const d: V3 = [Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a)];
      const q = add(c, d, r);
      return add(c, d, slot === FS.fur ? r * (0.88 + lump(q, 70) * 0.34) : r);
    }, wt, slot, { flip: true, lo: [2, 2], far: [4, k / 2], shade: () => 1 });
  }

  if (on.beard) {
    const skin = list('/skin', (p) => p[1] > 1.5 && p[2] < 0.06);
    const head = as(skin);
    /** Face at an angle round the head and a height, and the skin vertex it belongs to. */
    const cheek = (a: number, y: number): [V3, number] => {
      const d: V3 = [Math.sin(a), 0, -Math.cos(a)];
      let bd = 1e9;
      let at = skin[0];
      for (const i of skin) {
        if (Math.abs(B.pos[i * 3 + 1] - y) > 0.05) continue;
        const v = P(i);
        const x = v[0] - hx;
        const z = v[2] - (hz + 0.012);
        const r = Math.sqrt(x * x + z * z) || 1;
        const off = Math.acos(clamp((x * d[0] + z * d[2]) / r, -1, 1)) * 0.09;
        const e = Math.sqrt(off * off + (v[1] - y) ** 2) - r * 0.12;
        if (e < bd) {
          bd = e;
          at = i;
        }
      }
      return [P(at), at];
    };
    // heights are measured from the mouth: both sexes and every face keep theirs at the same place below the skull
    const mouth = hy - 0.055;
    const N = 28;
    const M = 12;
    const reachA = 1.5;
    const roots = Array.from({ length: N + 1 }, (_, i) => {
      const a = lerp(-reachA, reachA, i / N);
      const s = Math.abs(a) / reachA;
      // from the sideburns down along the cheek to just under the lower lip
      const y = mouth - 0.013 + 0.075 * smooth(0.28, 1, s);
      const [p, v] = cheek(a, y);
      return { a, s, y, p, v };
    });
    for (let q = 0; q < 2; q++) for (let i = 1; i < N; i++) for (let c = 0; c < 3; c += 2) roots[i].p[c] = roots[i].p[c] * 0.5 + (roots[i - 1].p[c] + roots[i + 1].p[c]) * 0.25;
    net(N, M, false, (i, j) => {
      const { a, s, y, p } = roots[i];
      const t = j / M;
      const o: V3 = unit([Math.sin(a), 0, -Math.cos(a)]);
      // full in the middle, thin at the ears; it falls onto the chest and tucks in underneath
      const long = lerp(0.04, 0.168, Math.sqrt(1 - s * s * 0.98) ** 1.15);
      const fat = lerp(0.042, 0.012, smooth(0.25, 1, s)) * Math.sin(Math.PI * clamp(0.14 + t * 0.86)) ** 0.7;
      const pull = smooth(0.35, 1, t);
      const q: V3 = [lerp(p[0], p[0] * 0.62, pull * (1 - s * 0.3)), y - long * t, lerp(p[2], p[2] * lerp(0.86, 1, s) + 0.004, pull)];
      const wave = Math.sin(i * 1.9 + t * 5 + Math.sin(i * 0.7) * 2) * 0.0035 * smooth(0.1, 0.5, t) + (lump(q, 60) - 0.5) * 0.012;
      return add(q, o, fat + wave - (j === 0 ? 0.004 : 0));
    }, head, FS.beard, { flip: false, lo: [2, 2], far: [4, 4], shade: (_i, j) => 0.8 + 0.2 * smooth(0, 0.4, j / M), grow: (i, j) => (j < 6 ? roots[i].v : -1) });
    // moustache: two locks that part under the nose and curl up at the ends
    for (const sg of [-1, 1]) {
      const top = cheek(0, mouth + 0.017)[0];
      const line = (t: number): V3 => {
        const a = sg * lerp(0.03, 0.72, t);
        const y = mouth + 0.0155 - 0.021 * Math.sin(t * 2.2) + 0.012 * t * t * t;
        const p = cheek(a, y)[0];
        return [lerp(p[0], sg * lerp(0.002, 0.058, t), 0.8), y, lerp(p[2], top[2] + t * t * 0.045, 0.75)];
      };
      const pts = Array.from({ length: 13 }, (_, i) => line(i / 12));
      net(12, 8, false, (i, j) => {
        const t = i / 12;
        const p = pts[i];
        const d = unit(sub(pts[Math.min(12, i + 1)], pts[Math.max(0, i - 1)]));
        const o = unit([Math.sin(sg * t * 0.75), 0, -Math.cos(t * 0.75)]);
        const up = unit(cross(o, d));
        const r = 0.0125 * Math.sin(Math.PI * clamp(0.16 + t * 0.84)) ** 0.75 + 0.0008;
        const b = (j / 8) * 6.2832;
        const q = add(add(p, up, Math.cos(b) * r), o, Math.sin(b) * r * 0.95 + 0.006);
        return add(q, o, (lump(q, 120) - 0.5) * 0.003);
      }, head, FS.beard, { flip: sg > 0, lo: [2, 2], far: [4, 4], shade: () => 1 });
    }
  }
  return out;
}
