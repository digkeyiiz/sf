import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Worn protection and packs, all home-made: a craftsman's waistcoat, bamboo slats lashed together, leaf springs from a lorry;
 * a motorbike helmet, a building-site hat, a pot welded from plate; a cloth sling bag, a canvas pack, a rattan basket.
 * Kind 0 is the plain one in grey that takes the colour of a side. Colours are linear and live in the vertices.
 */
export type C3 = [number, number, number];
export const clamp = THREE.MathUtils.clamp;
export const mix = (a: C3, b: C3, k: number): C3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const mul = (a: C3, k: number): C3 => [a[0] * k, a[1] * k, a[2] * k];
export const ORANGE: C3 = [0.52, 0.17, 0.03];
const CANVAS: C3 = [0.045, 0.16, 0.19];
export const KHAKI: C3 = [0.29, 0.21, 0.1];
export const DARK: C3 = [0.022, 0.023, 0.025];
export const LEATHER: C3 = [0.12, 0.05, 0.02];
export const BAMBOO: C3 = [0.37, 0.29, 0.1];
const RATTAN: C3 = [0.36, 0.2, 0.075];
export const STEEL: C3 = [0.11, 0.118, 0.125];
export const RUST: C3 = [0.17, 0.065, 0.025];
export const GREY: C3 = [0.62, 0.62, 0.62];
export const REFLECT: C3 = [0.6, 0.62, 0.5];

/** Slightly rounded, shaded block; lighter on top. */
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: C3, rx = 0, rz = 0) => {
  const big = w * h > 0.012;
  const g = big ? new THREE.BoxGeometry(w, h, d, 3, 3, 2) : new THREE.BoxGeometry(w, h, d);
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (w / 2);
    const v = p.getY(i) / (h / 2);
    p.setX(i, p.getX(i) * (1 - 0.05 * v * v));
    p.setZ(i, p.getZ(i) * (1 - 0.18 * u * u * v * v));
    col.set(mul(c, 0.78 + 0.22 * (v * 0.5 + 0.5)), i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  g.computeVertexNormals();
  return g;
};
export const tint = (g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => C3) => {
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
};
export const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, c: C3, n = 7) => {
  const g = new THREE.CylinderGeometry(r, r, a.distanceTo(b), n, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return tint(g, () => c);
};
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
function weld(parts: THREE.BufferGeometry[]) {
  const g = mergeGeometries(parts.map((q) => (q.index ? q.toNonIndexed() : q)).map((q) => {
    for (const k of Object.keys(q.attributes)) if (!['position', 'color', 'normal'].includes(k)) q.deleteAttribute(k);
    return q;
  }), false)!;
  g.computeBoundingSphere();
  return g;
}
/** Surface through a grid of points, inside and outside. */
function sheet(N: number, M: number, at: (i: number, j: number) => [number, number, number], col: (i: number, j: number) => C3, flip = false) {
  const pos: number[] = [];
  const c: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    pos.push(...at(i, j));
    c.push(...col(i, j));
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const k = j * (N + 1) + i;
    const f = [k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2];
    idx.push(...(flip ? f.reverse() : f));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const A = 0.182;
const D = 0.138;
/** Cloth round the ribs, cut out under the arms, that everything else is fixed to. */
function shell(c: C3, band?: C3) {
  const N = 28;
  const M = 9;
  const pt = (inner: boolean) => (i: number, j: number): [number, number, number] => {
    const th = (i / N) * Math.PI * 2;
    const x = Math.cos(th);
    const s = Math.sin(th);
    const q = 1 / Math.pow(Math.pow(Math.abs(x), 2.5) + Math.pow(Math.abs(s), 2.5), 1 / 2.5);
    const side = Math.pow(Math.abs(x), 2.2);
    const y = -0.18 + (0.185 - 0.17 * side + 0.18) * (j / M);
    const r = inner ? -0.012 : 0;
    const taper = 1 - 0.1 * Math.max(0, y / 0.185) * (1 - side);
    return [x * q * (A + r) * taper, y, s * q * (D + r)];
  };
  const col = (k: number) => (_: number, j: number): C3 => mul(band && (j === 3 || j === 4) ? band : c, k * (0.8 + 0.2 * (j / M)) * (j === 0 || j === M ? 0.65 : 1));
  const p = [sheet(N, M, pt(false), col(1)), sheet(N, M, pt(true), col(0.4), true)];
  for (const x of [-0.105, 0.105]) p.push(box(0.055, 0.02, 0.15, x, 0.2, 0.055, mul(c, 0.8), 0.42), box(0.055, 0.02, 0.15, x, 0.2, -0.062, mul(c, 0.8), -0.42));
  return p;
}
export function vestGeometry(kind: number) {
  const F = D + 0.012;
  const K = -0.165;
  if (kind === 1 || kind === 0) {
    const c = kind ? ORANGE : GREY;
    const p = shell(c, kind ? REFLECT : mul(GREY, 1.35));
    for (const x of [-0.082, 0.082]) {
      p.push(box(0.1, 0.09, 0.02, x, -0.105, F, mul(c, 0.86)), box(0.104, 0.03, 0.024, x, -0.062, F + 0.002, mul(c, 0.72)));
      p.push(box(0.085, 0.07, 0.016, x, 0.055, F - 0.012, mul(c, 0.88)), box(0.09, 0.022, 0.02, x, 0.092, F - 0.012, mul(c, 0.72)));
    }
    p.push(box(0.008, 0.34, 0.008, 0, 0.0, F, DARK));
    p.push(box(0.009, 0.06, 0.009, 0.06, 0.085, F + 0.004, kind ? [0.02, 0.09, 0.4] : DARK), box(0.009, 0.06, 0.009, 0.074, 0.083, F + 0.004, kind ? [0.4, 0.3, 0.03] : DARK));
    // folding rule in its loop, padded back
    p.push(box(0.022, 0.13, 0.012, -0.148, -0.1, 0.085, kind ? [0.45, 0.34, 0.05] : mul(GREY, 0.7)), box(0.27, 0.27, 0.035, 0, 0.0, K, mul(c, 0.92)), box(0.2, 0.06, 0.008, 0, -0.01, K - 0.02, kind ? REFLECT : mul(GREY, 1.35)));
    return weld(p);
  }
  if (kind === 2) {
    const p = shell([0.05, 0.055, 0.045]);
    for (const [z, s] of [[F + 0.006, 1], [K, -1]] as const) {
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 0.031;
        const h = 0.3 - Math.abs(i - 4) * 0.012;
        const bend = Math.abs(i - 4) ** 2 * 0.0016;
        const c = mix(BAMBOO, [0.3, 0.27, 0.12], (i * 7) % 4 / 4);
        p.push(rod(v(x, -0.02 - h / 2, z - s * bend), v(x, -0.02 + h / 2, z - s * bend), 0.0165, c, 8));
        for (const y of [-0.1, 0.03]) p.push(tint(new THREE.CylinderGeometry(0.0185, 0.0185, 0.009, 8).translate(x, y + ((i * 5) % 3) * 0.018, z - s * bend), () => mul(c, 0.6)));
      }
      for (const y of [-0.125, -0.02, 0.085]) p.push(box(0.285, 0.014, 0.008, 0, y, z + s * 0.016, [0.24, 0.17, 0.09]), box(0.285, 0.006, 0.01, 0, y + 0.001, z + s * 0.017, [0.1, 0.07, 0.035]));
    }
    return weld(p);
  }
  const p = shell(DARK);
  for (const [z, s] of [[F + 0.004, 1], [K + 0.012, -1]] as const) {
    for (let i = 0; i < 5; i++) {
      const y = -0.14 + i * 0.066;
      const w = [0.27, 0.3, 0.31, 0.3, 0.24][i];
      p.push(sheet(10, 2, (a, b) => {
        const u = a / 10 - 0.5;
        return [u * w * s, y - 0.036 + b * 0.036, z + s * (0.02 - u * u * 0.13 + (b === 1 ? 0.004 : 0))];
      }, (a, b) => mix(mul(STEEL, 0.8 + 0.3 * (b / 2)), RUST, clamp(((a * 13 + i * 7 + b * 5) % 9) / 9 - 0.55, 0, 0.45)), s > 0));
      p.push(box(w * 0.94, 0.006, 0.02, 0, y - 0.036, z + s * 0.006, mul(STEEL, 0.5)));
      for (const x of [-0.36, 0.36]) p.push(tint(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 6).rotateX(Math.PI / 2).translate(w * x, y, z + s * 0.012), () => [0.24, 0.245, 0.25]));
    }
    for (const x of [-0.06, 0.06]) p.push(box(0.026, 0.33, 0.006, x, -0.01, z + s * 0.024, LEATHER));
  }
  return weld(p);
}

/** Crown over the head: `low(front)` gives how far down it comes at every angle, front is +1 at the brow. */
function dome(c: (th: number, v: number) => C3, o: { r?: [number, number, number, number]; low: (f: number, ear: number) => number; rib?: (th: number) => number; N?: number; M?: number }) {
  const [rx, ry, front, back] = o.r ?? [0.14, 0.146, 0.158, 0.166];
  const N = o.N ?? 36;
  const M = o.M ?? 9;
  const at = (inset: number) => (i: number, j: number): [number, number, number] => {
    const th = (i / N) * Math.PI * 2;
    const f = Math.sin(th);
    const ear = Math.pow(Math.abs(Math.cos(th)), 3);
    const a = Math.acos(clamp(o.low(f, ear) / ry, -0.95, 0.95)) * (j / M);
    const q = Math.sin(a);
    const k = (o.rib?.(th) ?? 0) * q;
    return [Math.cos(th) * q * (rx - inset + k), Math.cos(a) * (ry - inset + k * 0.4), f * q * ((f > 0 ? front : back) - inset + k)];
  };
  const out = (i: number, j: number) => c((i / N) * Math.PI * 2, j / M);
  if (N < 20) return [sheet(N, M, at(0), out, true)];
  return [sheet(N, M, at(0), out, true), sheet(N, M, at(0.01), () => DARK)];
}
const straps = (c: C3) => [-1, 1].flatMap((x) => [[0.055, 0.07], [-0.07, 0.035]].map(([z0, z1]) => rod(v(x * 0.118, 0.01, z0), v(x * 0.05, -0.12, z1), 0.0045, c, 5)));
/** Helmets for people farther off: the outside alone, or the dark lining would shine through the coarse shell. */
export function farHelmet(kind: number, lod: number) {
  const [N, M] = lod === 1 ? [16, 4] : [8, 2];
  const brim = (c: C3, low: number, w: (f: number) => number, rx: number, rz: number) => sheet(N, 1, (i, j) => {
    const th = (i / N) * Math.PI * 2;
    const f = Math.sin(th);
    return [Math.cos(th) * (rx + w(f) * j), low - w(f) * j * 0.22, f * (rz + w(f) * j)];
  }, () => c, true);
  if (kind === 1) return weld([...dome((th, q) => (Math.abs(Math.cos(th) * Math.sin(q * 1.9)) < 0.1 ? [0.55, 0.45, 0.4] : [0.42, 0.045, 0.03]), { r: [0.147, 0.152, 0.163, 0.172], low: (f, ear) => (f > 0 ? 0.035 * f : 0.1 * f) * (1 - ear) - 0.075 * ear, N, M }), brim([0.3, 0.032, 0.022], 0.047, (f) => 0.062 * Math.max(0, f), 0.139, 0.155)]);
  if (kind === 3) return weld(dome((th, q) => mix(mul(STEEL, 0.9 + 0.25 * (1 - q)), RUST, clamp(Math.sin(th * 5 + q * 7) * 0.4, 0, 0.4)), { r: [0.15, 0.158, 0.168, 0.176], low: (f, ear) => (f > 0 ? 0.02 * f : 0.085 * f) * (1 - ear) - 0.05 * ear, N, M }));
  const c: C3 = kind ? [0.62, 0.36, 0.025] : [0.8, 0.8, 0.8];
  return weld([...dome((_, q) => mul(c, 0.86 + 0.14 * (1 - q)), { r: [0.142, 0.158, 0.16, 0.166], low: () => 0.022, N, M }), brim(mul(c, 0.9), 0.024, (f) => 0.018 + 0.05 * Math.pow(Math.max(0, f), 1.6), 0.139, 0.16)]);
}
export function helmetGeometry(kind: number) {
  if (kind === 1) {
    // open-face motorbike helmet: glossy, a stripe over the top, a clear peak tipped up
    const p = dome(() => [0.42, 0.045, 0.03], { r: [0.147, 0.152, 0.163, 0.172], low: (f, ear) => (f > 0 ? 0.035 * f : 0.1 * f) * (1 - ear) - 0.075 * ear });
    // the stripe over the top
    p.push(sheet(4, 18, (i, j) => {
      const a = -1.75 + (j / 18) * 3.05;
      const x = (i / 4 - 0.5) * 0.044;
      const k = Math.sqrt(1 - (x / 0.147) ** 2) + 0.009;
      return [x, Math.cos(a) * 0.152 * k, Math.sin(a) * (a > 0 ? 0.163 : 0.172) * k];
    }, () => [0.62, 0.6, 0.55]));
    // a short peak in front, thin and slightly turned down
    const peak = (low: number) => (i: number, j: number): [number, number, number] => {
      const u = i / 14;
      const th = 0.42 + u * (Math.PI - 0.84);
      const w = 0.062 * Math.pow(Math.sin(u * Math.PI), 0.55) * (j / 3);
      return [Math.cos(th) * (0.141 + w * 0.7), 0.047 - low - w * 0.22 - (j / 3) * 0.004 * (1 - Math.sin(th)), Math.sin(th) * (0.156 + w)];
    };
    p.push(sheet(14, 3, peak(0), () => [0.3, 0.032, 0.022], true), sheet(14, 3, peak(0.005), () => [0.05, 0.02, 0.018]));
    for (const x of [-1, 1]) p.push(tint(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10).rotateZ(Math.PI / 2).translate(x * 0.139, 0.045, 0.062), () => [0.3, 0.3, 0.3]));
    return weld([...p, ...straps(DARK)]);
  }
  if (kind === 2 || kind === 0) {
    // building-site hat: three ribs over the crown and a brim that is longest in front
    const c: C3 = kind ? [0.62, 0.36, 0.025] : [0.8, 0.8, 0.8];
    const p = dome((_, q) => mul(c, 0.86 + 0.14 * (1 - q)), { r: [0.142, 0.158, 0.16, 0.166], low: () => 0.022, rib: (th) => 0 * th });
    for (const x of [-0.034, 0, 0.034]) p.push(sheet(2, 14, (i, j) => {
      const a = -1.3 + (j / 14) * 2.6;
      const at = x + (i - 1) * 0.0095;
      const k = Math.sqrt(1 - (at / 0.142) ** 2);
      const up = i === 1 ? 0.0065 * Math.min(1, 7 * (1 - Math.abs(j / 7 - 1))) : -0.001;
      return [at, Math.cos(a) * (0.158 * k + up), Math.sin(a) * ((a > 0 ? 0.16 : 0.166) * k + up)];
    }, () => mul(c, 1.05)));
    p.push(sheet(36, 2, (i, j) => {
      const th = (i / 36) * Math.PI * 2;
      const f = Math.sin(th);
      const w = (0.018 + 0.05 * Math.pow(Math.max(0, f), 1.6)) * (j / 2);
      return [Math.cos(th) * (0.139 + w), 0.024 - w * 0.22, f * ((f > 0 ? 0.157 : 0.163) + w)];
    }, () => mul(c, 0.9), true), sheet(36, 1, (i, j) => {
      const th = (i / 36) * Math.PI * 2;
      const f = Math.sin(th);
      const w = (0.018 + 0.05 * Math.pow(Math.max(0, f), 1.6)) * j;
      return [Math.cos(th) * (0.137 + w), 0.019 - w * 0.22, f * ((f > 0 ? 0.155 : 0.161) + w)];
    }, () => mul(c, 0.4)));
    return weld([...p, ...straps(DARK)]);
  }
  // welded from eight flat plates, with beads along the seams and a bolted brow plate
  const p = dome((th, q) => mix(mul(STEEL, 0.85 + 0.25 * (1 - q)), RUST, clamp(Math.sin(th * 5 + q * 7) * 0.4 + (q > 0.85 ? 0.25 : 0), 0, 0.5)), { r: [0.15, 0.158, 0.168, 0.176], low: (f, ear) => (f > 0 ? 0.02 * f : 0.085 * f) * (1 - ear) - 0.05 * ear, N: 8, M: 3 });
  p[0] = (() => {
    const g = p[0].toNonIndexed();
    g.computeVertexNormals();
    return g;
  })();
  for (let i = 0; i < 8; i++) {
    const th = (i / 8) * Math.PI * 2;
    const f = Math.sin(th);
    for (let j = 0; j < 5; j++) {
      const a0 = 0.12 + (j / 5) * 1.25;
      const a1 = 0.12 + ((j + 1) / 5) * 1.25;
      const pt = (a: number) => v(Math.cos(th) * Math.sin(a) * 0.15, Math.cos(a) * 0.158, f * Math.sin(a) * (f > 0 ? 0.168 : 0.176));
      p.push(rod(pt(a0), pt(a1), 0.0036, [0.2, 0.205, 0.21], 5));
    }
  }
  p.push(box(0.17, 0.05, 0.008, 0, 0.055, 0.166, mul(STEEL, 1.2), -0.3));
  for (const x of [-0.07, 0.07]) p.push(tint(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 6).rotateX(Math.PI / 2 - 0.3).translate(x, 0.055, 0.172), () => [0.26, 0.265, 0.27]));
  return weld([...p, ...straps(LEATHER)]);
}

/** Soft sewn volume with sagging corners. */
const soft = (w: number, h: number, d: number, x: number, y: number, z: number, c: C3, k = 0.09, sag = 0) => {
  const fine = Math.min(w, h) > 0.12;
  const g = fine ? new THREE.BoxGeometry(w, h, d, 6, 6, 3) : new THREE.BoxGeometry(w, h, d, 2, 2, 1);
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (w / 2);
    const q = p.getY(i) / (h / 2);
    const r = p.getZ(i) / (d / 2);
    const s = (1 - k * (u * u * q * q + q * q * r * r + u * u * r * r)) * (1 + sag * (1 - q) * 0.5 - sag * 0.4);
    const wr = 1 + 0.025 * Math.sin(q * 9 + u * 3) * (1 - q * q);
    p.setXYZ(i, p.getX(i) * s * wr + x, p.getY(i) * (1 - k * u * u * 0.4) + y, p.getZ(i) * s * wr + z);
    col.set(mul(c, 0.72 + 0.28 * (q * 0.5 + 0.5)), i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};
/** `loose`: lying about, with its own strap; on a back the straps are cut to the body. */
export function bagGeometry(kind: number, loose = true) {
  if (kind === 1) {
    // cloth bag slung across: a woven stripe along the flap
    const stripe: C3[] = [[0.3, 0.03, 0.03], [0.55, 0.45, 0.25], [0.04, 0.07, 0.2], [0.55, 0.45, 0.25], [0.3, 0.03, 0.03]];
    return weld([soft(0.34, 0.3, 0.13, 0, -0.06, 0, KHAKI, 0.13, 0.22), soft(0.33, 0.15, 0.02, 0, 0.02, -0.072, mul(KHAKI, 0.9), 0.05), ...stripe.map((c, i) => soft(0.332, 0.014, 0.012, 0, 0.055 - i * 0.0155, -0.08, c, 0)), ...(loose ? [rod(v(-0.15, 0.08, 0.01), v(0.12, 0.34, 0.05), 0.011, mul(KHAKI, 0.7)), rod(v(0.12, 0.34, 0.05), v(0.17, 0.06, 0.02), 0.011, mul(KHAKI, 0.7))] : [])]);
  }
  if (kind === 2 || kind === 0) {
    const c = kind ? CANVAS : GREY;
    const t = kind ? LEATHER : mul(GREY, 0.4);
    return weld([soft(0.31, 0.42, 0.17, 0, 0, 0, c, 0.1), soft(0.33, 0.15, 0.19, 0, 0.17, -0.004, mul(c, 0.86), 0.12), soft(0.2, 0.17, 0.07, 0, -0.1, -0.108, mul(c, 0.9), 0.08), soft(0.21, 0.05, 0.08, 0, -0.022, -0.11, mul(c, 0.72), 0.05),
      ...[-0.082, 0.082].flatMap((x) => [soft(0.024, 0.26, 0.012, x, 0.07, -0.1, t, 0), soft(0.036, 0.022, 0.018, x, -0.05, -0.104, [0.4, 0.29, 0.1], 0)]), rod(v(-0.05, 0.25, 0.03), v(0.05, 0.25, 0.03), 0.01, t)]);
  }
  // rattan basket: weavers go in front of and behind the stakes in turn
  const p: THREE.BufferGeometry[] = [];
  const N = 40;
  const M = 22;
  const rim = (y: number) => 0.125 + 0.05 * ((y + 0.24) / 0.5);
  const wv = (i: number, j: number): [number, number, number] => {
    const th = (i / N) * Math.PI * 2;
    const y = -0.24 + (j / M) * 0.5;
    const r = rim(y) + 0.0045 * (((i >> 1) + j) % 2 ? 1 : -1);
    return [Math.cos(th) * r * 1.08, y, Math.sin(th) * r * 0.8];
  };
  p.push(sheet(N, M, wv, (i, j) => mul(mix(RATTAN, [0.24, 0.12, 0.045], ((i * 3 + j * 5) % 7) / 9), ((i >> 1) + j) % 2 ? 1.06 : 0.55)), sheet(N, 4, (i, j) => {
    const [x, , z] = wv(i, 0);
    return [x * 0.92, -0.24 + (j / 4) * 0.5, z * 0.92];
  }, () => mul(RATTAN, 0.25), true));
  for (const [y, r] of [[0.262, 0.013], [0.0, 0.007], [-0.24, 0.011]]) p.push(tint(new THREE.TorusGeometry(rim(y) + 0.004, r, 6, 32).rotateX(Math.PI / 2).scale(1.08, 1, 0.8).translate(0, y, 0), () => mul(RATTAN, 0.7)));
  for (const x of [-0.09, 0.09]) p.push(rod(v(x, 0.24, 0.125), v(x * 1.3, -0.1, 0.13), 0.011, LEATHER));
  p.push(soft(0.27, 0.1, 0.2, 0, 0.24, 0, [0.3, 0.05, 0.05], 0.3));
  return weld(p);
}
