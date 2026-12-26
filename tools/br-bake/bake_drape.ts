import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';

/**
 * Lets the clothes hang. The garments come out of bake_avatar.py as a skin a finger's width off the body, so a shirt
 * followed every muscle down to a wasp waist. Here cloth falls from the chest, bags over the belt and the knees and
 * gathers at the cuffs; everything the game measures from it later (waistcoats, straps, coats) fits by itself.
 *
 *   node tools/br-bake/bake_drape.ts    reads raw/avatar.bin.gz and raw/avatar.json (what bake_avatar.py made),
 *                                       writes public/assets/br/. Never run it on its own output.
 */
interface Meta {
  bones: string[];
  sex: Record<'m' | 'f', { inv: number[][]; move: Record<string, [number, number, number]> }>;
  pieces: Record<string, [number, number, number, number, number, number]>;
}
const REC = 28;
const POS = 16000;
const TAU = Math.PI * 2;
const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
/** smooth noise, -1 to 1 */
function noise(x: number, y: number, z: number) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const f = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  let v = 0;
  for (let c = 0; c < 8; c++) {
    const [a, b, d] = [c & 1, (c >> 1) & 1, c >> 2];
    v += hash(i + a, j + b, k + d) * (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (d ? f[2] : 1 - f[2]);
  }
  return v * 2 - 1;
}

/** how far the cloth at the waist stays out, as a part of the chest it hangs from; `tuck`: held in by a belt */
const HANG: Record<string, { k: number; tuck?: boolean }> = {
  combat: { k: 0.88, tuck: true }, tee: { k: 0.9 }, hoodie: { k: 0.96 }, jacket: { k: 0.95 }, open: { k: 0.96 }, tank: { k: 0.82 },
};
/** least radius of a sleeve at the shoulder, the elbow and the wrist, metres */
const SLEEVE: Record<string, [number, number, number]> = { combat: [0.07, 0.061, 0.049], tee: [0.074, 0.07, 0.07], hoodie: [0.08, 0.07, 0.059], jacket: [0.079, 0.069, 0.057], open: [0.081, 0.071, 0.06] };
/** the same for a trouser leg: hip, knee, ankle */
const LEG: Record<string, [number, number, number]> = { cargo: [0.112, 0.1, 0.082], jeans: [0.106, 0.088, 0.074] };

/** Shoulders in from a film hero's to a grown man's: metres off each side, and how thick the arms stay. */
const FRAME = { in: 0.028, arm: 0.9 };

function frame(meta: Meta, bin: ArrayBuffer) {
  const S = meta.sex.m;
  const M = (b: string) => new THREE.Matrix4().fromArray(S.inv[meta.bones.indexOf(b)]).invert();
  const J = (b: string) => new THREE.Vector3().setFromMatrixPosition(M(b));
  const sides = (['Left', 'Right'] as const).map((s) => {
    const along = J(`${s}Arm`).sub(J(`${s}Shoulder`)).normalize();
    return {
      by: along.clone().multiplyScalar(-FRAME.in),
      moved: meta.bones.map((b) => new RegExp(`^${s}(Arm|ForeArm|Hand)`).test(b)),
      thin: meta.bones.map((b) => b === `${s}Arm` || b === `${s}ForeArm`),
      bones: [[J(`${s}Arm`), J(`${s}ForeArm`)], [J(`${s}ForeArm`), J(`${s}Hand`)]],
      name: `${s}Arm`,
    };
  });
  const [p, u, r, best] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const seen = new Set<number>();
  for (const [k, [at, n]] of Object.entries(meta.pieces)) {
    if (!k.startsWith('m/') || seen.has(at)) continue;
    seen.add(at);
    const q = new Int16Array(bin, at, (n * REC) / 2);
    const b = new Uint8Array(bin, at, n * REC);
    for (let i = 0; i < n; i++) for (const s of sides) {
      let w = 0;
      let t = 0;
      for (let c = 0; c < 4; c++) {
        const x = b[i * REC + 24 + c] / 255;
        if (s.moved[b[i * REC + 20 + c]]) w += x;
        if (s.thin[b[i * REC + 20 + c]]) t += x;
      }
      if (!w) continue;
      const o = (i * REC) / 2;
      p.set(q[o], q[o + 1], q[o + 2]).divideScalar(POS);
      let d = 1e9;
      for (const [a, e] of s.bones) {
        u.subVectors(e, a);
        r.subVectors(p, a);
        r.addScaledVector(u, -Math.min(1, Math.max(0, r.dot(u) / u.lengthSq())));
        if (r.length() < d) best.copy(r), (d = r.length());
      }
      p.addScaledVector(best, (FRAME.arm - 1) * t * t).addScaledVector(s.by, w);
      for (let c = 0; c < 3; c++) q[o + c] = Math.round(p.getComponent(c) * POS);
    }
  }
  for (const s of sides) {
    const m = S.move[s.name];
    if (m) {
      const L = Math.hypot(...m);
      S.move[s.name] = m.map((v) => v * (1 - (FRAME.in * 100) / L)) as [number, number, number];
    }
    s.moved.forEach((on, i) => {
      if (on) S.inv[i] = new THREE.Matrix4().fromArray(S.inv[i]).multiply(new THREE.Matrix4().makeTranslation(-s.by.x, -s.by.y, -s.by.z)).toArray();
    });
  }
}

function drape(meta: Meta, bin: ArrayBuffer) {
  frame(meta, bin);
  for (const sex of ['m', 'f'] as const) {
    const at = (b: string) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(meta.sex[sex].inv[meta.bones.indexOf(b)]).invert());
    const id = (r: RegExp) => meta.bones.map((b) => r.test(b));
    const isArm = id(/Arm|Hand/);
    const limbs = (['Left', 'Right'] as const).map((s) => ({
      arm: [at(`${s}Arm`), at(`${s}ForeArm`), at(`${s}Hand`)], leg: [at(`${s}UpLeg`), at(`${s}Leg`), at(`${s}Foot`)],
      onArm: id(new RegExp(`^${s}(Arm|ForeArm|Hand)`)), onLeg: id(new RegExp(`^${s}(UpLeg|Leg|Foot)`)),
    }));
    const open = (name: string) => {
      const p = meta.pieces[`${sex}/${name}`];
      if (!p) return null;
      const n = p[1];
      const q = new Int16Array(bin, p[0], (n * REC) / 2);
      const b = new Uint8Array(bin, p[0], n * REC);
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = q[(i * REC) / 2 + c] / POS;
      const share = (i: number, on: boolean[]) => {
        let w = 0;
        for (let c = 0; c < 4; c++) if (on[b[i * REC + 20 + c]]) w += b[i * REC + 24 + c] / 255;
        return w;
      };
      return { n, q, b, pos, leg: name.startsWith('legs'), was: pos.slice(), share, tri: new Uint16Array(bin, p[2], p[3]) };
    };
    type Piece = NonNullable<ReturnType<typeof open>>;
    const v = new THREE.Vector3();
    const u = new THREE.Vector3();
    const r = new THREE.Vector3();
    /** pushes a vertex away from the bone inside it to at least the radius cloth has there, folds on top */
    const limb = (P: Piece, i: number, w: number, J: THREE.Vector3[], R: [number, number, number], fold: (s: number) => number, s0: number, s1: number) => {
      v.fromArray(P.was, i * 3);
      let best = 1e9;
      let s = 0;
      const out = new THREE.Vector3();
      for (let k = 0; k < 2; k++) {
        u.subVectors(J[k + 1], J[k]);
        const L = u.length();
        u.divideScalar(L);
        const t = r.subVectors(v, J[k]).dot(u) / L;
        const c = Math.min(1, Math.max(k ? 0 : -0.3, t));
        r.subVectors(v, J[k]).addScaledVector(u, -c * L);
        // the ends of the limb continue as they are
        const off = r.clone().addScaledVector(u, -r.dot(u));
        if (r.length() < best) {
          best = r.length();
          s = k + c;
          out.copy(off);
        }
      }
      const d = out.length();
      if (d < 0.012) return;
      const want = s < 1 ? R[0] + (R[1] - R[0]) * Math.max(0, s) : R[1] + (R[2] - R[1]) * (s - 1);
      const keep = step(s0, s0 + 0.25, s) * (1 - step(s1 - 0.12, s1, s));
      const more = Math.max(0, want - d) * 0.85 + fold(s) * (0.6 + 0.4 * noise(v.x * 9 + 3, v.y * 13, v.z * 9)) * noise(v.x * 11, v.y * 15 + 7, v.z * 11);
      out.multiplyScalar((more * keep * w) / d);
      for (let c = 0; c < 3; c++) P.pos[i * 3 + c] += out.getComponent(c);
    };
    /** The inside of a hem or cuff keeps its distance to the outside. */
    const lining = (P: Piece, inner: number[]) => {
      const set = new Set(inner);
      const outer = Array.from({ length: P.n }, (_, i) => i).filter((i) => !set.has(i));
      for (const i of inner) shift(P, i, P, outer);
    };
    const shift = (P: Piece, i: number, base: Piece, from: number[]) => {
      const near: Array<[number, number]> = [];
      for (const k of from) {
        const d = (base.was[k * 3] - P.was[i * 3]) ** 2 + (base.was[k * 3 + 1] - P.was[i * 3 + 1]) ** 2 + (base.was[k * 3 + 2] - P.was[i * 3 + 2]) ** 2;
        if (near.length < 4 || d < near[3][0]) {
          near.push([d, k]);
          near.sort((a, b) => a[0] - b[0]);
          near.length = Math.min(4, near.length);
        }
      }
      let W = 0;
      const m = [0, 0, 0];
      for (const [d, k] of near) {
        const w = 1 / (d + 1e-6);
        W += w;
        for (let c = 0; c < 3; c++) m[c] += (base.pos[k * 3 + c] - base.was[k * 3 + c]) * w;
      }
      for (let c = 0; c < 3; c++) P.pos[i * 3 + c] = P.was[i * 3 + c] + m[c] / W;
    };
    /** corners that look towards the bone they sit on */
    const inside = (P: Piece) => {
      const out: number[] = [];
      const s8 = new Int8Array(P.b.buffer, P.b.byteOffset, P.b.length);
      const J = limbs.flatMap((l) => [[l.arm[0], l.arm[1]], [l.arm[1], l.arm[2]], [l.leg[0], l.leg[1]], [l.leg[1], l.leg[2]]]);
      const T = [new THREE.Vector3(0, 0.95, 0), new THREE.Vector3(0, 1.3, 0.01)];
      for (let i = 0; i < P.n; i++) {
        v.fromArray(P.was, i * 3);
        let best = 1e9;
        const d = new THREE.Vector3();
        for (const [a, b] of P.share(i, isArm) > 0.4 ? J.filter((_, k) => k % 4 < 2) : P.leg ? J.filter((_, k) => k % 4 > 1) : [T]) {
          u.subVectors(b, a);
          const t = Math.min(1, Math.max(0, r.subVectors(v, a).dot(u) / u.lengthSq()));
          r.subVectors(v, a).addScaledVector(u, -t);
          if (r.length() < best) {
            best = r.length();
            d.copy(r);
          }
        }
        if (d.x * s8[i * REC + 8] + d.y * s8[i * REC + 9] + d.z * s8[i * REC + 10] < -0.35 * 127 * best) out.push(i);
      }
      return out;
    };
    const save = (P: Piece) => {
      // seams are two vertices in one place: both have to end up lit alike
      const key = (i: number) => `${P.q[(i * REC) / 2]},${P.q[(i * REC) / 2 + 1]},${P.q[(i * REC) / 2 + 2]}`;
      const spot = new Map<string, number>();
      const own = Array.from({ length: P.n }, (_, i) => spot.get(key(i)) ?? (spot.set(key(i), i), i));
      const light = (p: Float32Array) => {
        const N = new Float32Array(P.n * 3);
        const [A, B, C] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        for (let t = 0; t < P.tri.length; t += 3) {
          const [a, b, c] = [P.tri[t], P.tri[t + 1], P.tri[t + 2]];
          A.fromArray(p, a * 3);
          B.fromArray(p, b * 3).sub(A);
          C.fromArray(p, c * 3).sub(A);
          B.cross(C);
          for (const x of [a, b, c]) for (let k = 0; k < 3; k++) N[own[x] * 3 + k] += B.getComponent(k);
        }
        return (i: number, o: THREE.Vector3) => o.fromArray(N, own[i] * 3).normalize();
      };
      const [before, after] = [light(P.was), light(P.pos)];
      const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
      const s8 = new Int8Array(P.b.buffer, P.b.byteOffset, P.b.length);
      for (let i = 0; i < P.n; i++) {
        const o = i * REC;
        before(i, a);
        after(i, b);
        v.set(s8[o + 8], s8[o + 9], s8[o + 10]).divideScalar(127).add(b.sub(a)).normalize();
        for (let c = 0; c < 3; c++) {
          s8[o + 8 + c] = Math.round(v.getComponent(c) * 127);
          P.q[o / 2 + c] = Math.round(P.pos[i * 3 + c] * POS);
        }
      }
    };
    /** gives a vertex these shares of the bones, the four largest */
    const carry = (P: Piece, i: number, W: Map<number, number>) => {
      const top = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const sum = top.reduce((a, [, w]) => a + w, 0) || 1;
      let left = 255;
      for (let c = 3; c >= 0; c--) {
        const w = c ? Math.round(((top[c]?.[1] ?? 0) / sum) * 255) : left;
        P.b[i * REC + 20 + c] = top[c]?.[0] ?? top[0][0];
        P.b[i * REC + 24 + c] = w;
        left -= w;
      }
    };
    const carried = (P: Piece, i: number) => {
      const W = new Map<number, number>();
      for (let c = 0; c < 4; c++) {
        const [k, w] = [P.b[i * REC + 20 + c], P.b[i * REC + 24 + c]];
        if (w) W.set(k, (W.get(k) ?? 0) + w);
      }
      return W;
    };
    /** a shirt that hangs loose goes with the pelvis, not with one buttock each */
    const loose = (P: Piece, keep: (x: number, y: number) => number = (x) => 0.22 * step(0.02, 0.1, Math.abs(x))) => {
      const thigh = id(/UpLeg/);
      const hips = meta.bones.indexOf('Hips');
      for (let i = 0; i < P.n; i++) {
        const W = carried(P, i);
        const on = keep(P.was[i * 3], P.was[i * 3 + 1]);
        let off = 0;
        for (const [k, w] of W) if (thigh[k]) {
          W.set(k, w * on);
          off += w * (1 - on);
        }
        if (!off) continue;
        W.set(hips, (W.get(hips) ?? 0) + off);
        carry(P, i, W);
      }
    };
    /** a belt bends exactly like the waistband it goes round, a hair outside it */
    const strap = (name: string, base: Piece) => {
      const P = open(name);
      if (!P) return;
      for (let i = 0; i < P.n; i++) {
        const W = new Map<number, number>();
        for (let j = 0; j < base.n; j++) {
          const e = (base.was[j * 3] - P.was[i * 3]) ** 2 + (base.was[j * 3 + 1] - P.was[i * 3 + 1]) ** 2 + (base.was[j * 3 + 2] - P.was[i * 3 + 2]) ** 2;
          const near = 1 - e / 0.03 ** 2;
          if (near > 0) for (const [k, w] of carried(base, j)) W.set(k, (W.get(k) ?? 0) + (w * near * near) / (e + 1e-4));
        }
        if (W.size) carry(P, i, W);
        const [x, z] = [P.was[i * 3], P.was[i * 3 + 2]];
        const l = Math.hypot(x, z) || 1;
        P.pos[i * 3] += (x / l) * 0.005;
        P.pos[i * 3 + 2] += (z / l) * 0.005;
      }
      save(P);
    };
    /** pockets, zips and patches go wherever the cloth under them went */
    const follow = (name: string, base: Piece, hang = false) => {
      const P = open(name);
      if (!P) return;
      const all = Array.from({ length: base.n }, (_, k) => k);
      for (let i = 0; i < P.n; i++) shift(P, i, base, all);
      if (hang) loose(P);
      save(P);
    };

    for (const [name, h] of Object.entries(HANG)) {
      const P = open(`top-${name}`);
      if (!P) continue;
      const trunk = Array.from({ length: P.n }, (_, i) => 1 - step(0.1, 0.55, P.share(i, isArm)));
      // the middle of the trunk, front to back, at every height
      const band = 0.03;
      const mid = (y: number) => {
        let lo = 1e9;
        let hi = -1e9;
        for (let i = 0; i < P.n; i++) if (trunk[i] > 0.6 && Math.abs(P.was[i * 3 + 1] - y) < band) {
          lo = Math.min(lo, P.was[i * 3 + 2]);
          hi = Math.max(hi, P.was[i * 3 + 2]);
        }
        return lo < hi ? (lo + hi) / 2 : 0;
      };
      const Y0 = 0.94;
      const mids = Array.from({ length: 24 }, (_, k) => mid(Y0 + k * 0.025));
      const cz = (y: number) => {
        const t = Math.min(22.99, Math.max(0, (y - Y0) / 0.025));
        const k = Math.floor(t);
        return mids[k] + (mids[k + 1] - mids[k]) * (t - k);
      };
      // the chest and shoulder blades it hangs from
      const BINS = 24;
      const hoop = (y0: number, y1: number, smooth: number) => {
        let q = new Float32Array(BINS);
        for (let i = 0; i < P.n; i++) {
          const y = P.was[i * 3 + 1];
          if (trunk[i] < 0.5 || y < y0 || y > y1) continue;
          const [x, z] = [P.was[i * 3], P.was[i * 3 + 2] - cz(y)];
          const k = Math.floor(((Math.atan2(x, z) + TAU) % TAU) / TAU * BINS) % BINS;
          q[k] = Math.max(q[k], Math.hypot(x, z));
        }
        for (let k = 0; k < BINS; k++) if (!q[k]) q[k] = Math.max(q[(k + 1) % BINS], q[(k + BINS - 1) % BINS]);
        while (smooth--) q = q.map((_, k) => (q[(k + BINS - 1) % BINS] + 2 * q[k] + q[(k + 1) % BINS]) / 4);
        return (th: number) => {
          const t = ((th + TAU) % TAU) / TAU * BINS - 0.5 + BINS;
          const k = Math.floor(t);
          return q[k % BINS] + (q[(k + 1) % BINS] - q[k % BINS]) * (t - k);
        };
      };
      const ring = hoop(1.26, 1.37, 1);
      const hips = h.tuck ? null : hoop(0.96, 1.06, 2); // an untucked hem hangs round the hips as one hoop, not one side at a time
      const ease = sex === 'f' ? 0.8 : 0.92;
      for (let i = 0; i < P.n; i++) {
        const [x, y] = [P.was[i * 3], P.was[i * 3 + 1]];
        const z = P.was[i * 3 + 2] - cz(y);
        const d = Math.hypot(x, z) || 1;
        const g = 1 - (1 - h.k) * step(1.33, 1.1, y) - (sex === 'f' ? 0.06 * step(1.3, 1.18, y) : 0);
        const low = h.tuck ? step(1.076, 1.122, y) : 1;
        const th = Math.atan2(x, z);
        // long shallow folds that run down from the chest, short ones where it bags over the belt
        const folds = 0.0055 * noise(th * 2.6, y * 5, 3) + (h.tuck ? 0.009 * step(1.2, 1.12, y) : 0.005) * noise(th * 3.4 + 9, y * 17, 1);
        let want = ring(th) * g * step(1.41, 1.33, y);
        const hem = hips ? Math.max(0, hips(th) * step(1.2, 1.04, y) - d) * 0.95 + 0.004 + 0.004 * step(1.0, 1.04, y) * step(1.16, 1.1, y) : 0;
        if (hips) want *= step(0.98, 1.16, y);
        const push = (Math.max(hem, (want - d) * ease) + folds * step(1.42, 1.3, y) + 0.003 * step(1.16, 1.24, y) * step(1.4, 1.34, y)) * trunk[i] * low;
        P.pos[i * 3] += (x / d) * push;
        P.pos[i * 3 + 2] += (z / d) * push;
        const R = SLEEVE[name];
        if (R) for (const l of limbs) {
          const w = step(0.35, 0.85, P.share(i, l.onArm));
          if (w) limb(P, i, w, l.arm, sex === 'f' ? [R[0] * 0.86, R[1] * 0.9, R[2] * 0.95] : R, (s) => 0.004 + 0.005 * Math.exp(-(((s - 1) / 0.25) ** 2)) + 0.004 * Math.exp(-(((s - 1.75) / 0.15) ** 2)), 0.15, name === 'tee' ? 9 : 1.93);
        }
      }
      lining(P, inside(P));
      if (h.tuck) loose(P, (x, y) => 1 - step(0.93, 0.995, y) * (1 - 0.12 * step(0.02, 0.12, Math.abs(x))));
      else loose(P);
      save(P);
      follow(`top-${name}+`, P, !h.tuck);
    }
    for (const [name, R] of Object.entries(LEG)) {
      const P = open(`legs-${name}`);
      if (!P) continue;
      for (let i = 0; i < P.n; i++) for (const l of limbs) {
        const w = step(0.55, 0.95, P.share(i, l.onLeg));
        if (w) limb(P, i, w, l.leg, sex === 'f' ? [R[0] * 0.92, R[1] * 0.92, R[2] * 0.95] : R, (s) => 0.004 + 0.007 * Math.exp(-(((s - 1) / 0.2) ** 2)) + 0.008 * Math.exp(-(((s - 1.72) / 0.16) ** 2)), 0.25, name === 'cargo' ? 1.86 : 9);
      }
      lining(P, inside(P));
      // the waistband is one stiff ring; the split into two legs starts below it
      const band = (x: number, y: number) => 1 - step(0.93, 0.995, y) * (1 - 0.12 * step(0.02, 0.12, Math.abs(x)));
      loose(P, band);
      save(P);
      follow(`legs-${name}+`, P);
      strap(`belt-${name}`, P);
    }
  }
}

const here = new URL('.', import.meta.url);
const meta = JSON.parse(fs.readFileSync(new URL('raw/avatar.json', here), 'utf8')) as Meta;
const raw = gunzipSync(fs.readFileSync(new URL('raw/avatar.bin.gz', here)));
const bin = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) as ArrayBuffer;
drape(meta, bin);

/**
 * Short sleeves and shorts are seen from below, long sleeves from the hand's side when the arm is bent in a run: the inside
 * of the tube gets cloth of its own, dark, facing the limb. Of a long sleeve only the last half up to the cuff.
 */
const extra: Buffer[] = [];
const gone: Array<[number, number]> = []; // blocks nothing points at any more; as zeros they cost nothing to send
let end = bin.byteLength;
for (const sex of ['m', 'f']) for (const [name, on] of [['top-tee', /Arm/], ['legs-shorts', /UpLeg|Leg$/], ...Object.keys(meta.pieces).filter((k) => k.startsWith(sex + '/top-') && !/tee|tank/.test(k)).map((k) => [k.slice(2), /ForeArm|Hand/] as const)] as Array<[string, RegExp]>) {
  const long = name.startsWith('top-') && name !== 'top-tee';
  const p = meta.pieces[`${sex}/${name}`];
  if (!p) continue;
  const [at, n, ix, ...c] = p;
  const old = Buffer.from(bin, at, n * REC);
  const idx = new Uint16Array(bin, ix, c[0] + c[1] + c[2]);
  const J = (b: string) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(meta.sex[sex as 'm'].inv[meta.bones.indexOf(b)]).invert());
  const axes = ['Left', 'Right'].map((s) => (long ? [J(`${s}ForeArm`), J(`${s}Hand`)] : name === 'top-tee' ? [J(`${s}Arm`), J(`${s}ForeArm`)] : [J(`${s}UpLeg`), J(`${s}Leg`)]));
  const tube = Array.from({ length: n }, (_, i) => {
    // the baked hem already turns inwards for a finger's width: that band has no other side to show
    const v = new THREE.Vector3(old.readInt16LE(i * REC), old.readInt16LE(i * REC + 2), old.readInt16LE(i * REC + 4)).divideScalar(POS);
    const [a, e] = axes[v.x * axes[0][0].x > 0 ? 0 : 1];
    const u = e.clone().sub(a);
    v.sub(a);
    if (long && v.dot(u) / u.lengthSq() < 0.45) return false;
    v.addScaledVector(u, -v.dot(u) / u.lengthSq());
    if ((v.x * old.readInt8(i * REC + 8) + v.y * old.readInt8(i * REC + 9) + v.z * old.readInt8(i * REC + 10)) / 127 < 0.5 * v.length()) return false;
    let w = 0;
    for (let k = 0; k < 4; k++) if (on.test(meta.bones[old[i * REC + 20 + k]])) w += old[i * REC + 24 + k];
    return w > 215;
  });
  const twin = new Map<number, number>();
  const verts: Buffer[] = [];
  const copy = (i: number) => {
    let k = twin.get(i);
    if (k === undefined) {
      twin.set(i, (k = n + verts.length));
      const v = Buffer.from(old.subarray(i * REC, i * REC + REC));
      for (let a = 0; a < 3; a++) {
        const nr = v.readInt8(8 + a);
        v.writeInt16LE(Math.round(v.readInt16LE(a * 2) - (nr / 127) * 0.003 * POS), a * 2);
        v.writeInt8(Math.max(-127, -nr), 8 + a);
      }
      v[16] = Math.round(v[16] * 0.5);
      verts.push(v);
    }
    return k;
  };
  const lists: number[][] = [];
  let o = 0;
  for (const count of c) {
    const l = [...idx.subarray(o, o + count)];
    for (let t = o; t < o + count; t += 3) if (tube[idx[t]] && tube[idx[t + 1]] && tube[idx[t + 2]]) l.push(copy(idx[t]), copy(idx[t + 2]), copy(idx[t + 1]));
    lists.push(l);
    o += count;
  }
  const V = Buffer.concat([old, ...verts]);
  const I = Buffer.from(Uint16Array.from(lists.flat()).buffer);
  const pad = Buffer.alloc((4 - ((V.length + I.length) % 4)) % 4);
  meta.pieces[`${sex}/${name}`] = [end, n + verts.length, end + V.length, lists[0].length, lists[1].length, lists[2].length];
  gone.push([at, at + n * REC], [ix, ix + idx.byteLength]);
  extra.push(V, I, pad);
  end += V.length + I.length + pad.length;
}
const to = new URL('../../public/assets/br/', here);
const out = Buffer.concat([Buffer.from(bin), ...extra]);
for (const [a, b] of gone) out.fill(0, a, b);
fs.writeFileSync(new URL('avatar.bin', to), out);
fs.writeFileSync(new URL('avatar.json', to), JSON.stringify(meta));
