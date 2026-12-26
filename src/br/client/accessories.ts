/**
 * Procedural 3D character accessories: eyewear (glasses/goggles/cyber visor), face masks
 * (cloth/bandana/respirator/cyber LED), necklaces (seashell/dog tags/Cuban chains/diamond),
 * and waist belts (canvas/leather/tactical pouches/street chain/24K gold VIP).
 * Every piece is fitted directly to the target Male/Female body vertices and skinned to its bones.
 */
import type { Body, Extra } from './festive';

type V3 = [number, number, number];
type Weights = [number[], number[]];

export const AS = {
  outA: 23,
  outB: 24,
  glFrame: 25,
  glLens: 26,
  glGlow: 27,
  mkMain: 28,
  mkAcc: 29,
  mkGlow: 30,
  nkMain: 31,
  nkAcc: 32,
  nkGlow: 33,
  blStrap: 34,
  blBuckle: 35,
  blPouch: 36,
} as const;

export interface AccSpec {
  glasses: number; // k: 0 none, 1 aviator, 2 square, 3 goggles, 4 gold aviator, 5 cyber visor
  mask: number; // k: 0 none, 1 cloth, 2 bandana, 3 respirator, 4 cyber LED
  neck: number; // k: 0 none, 1 seashell on a cord, 2 dog tags, 3 silver Cuban, 4 gold 24K Cuban, 5 diamond pendant
  belt: number; // k: 0 none, 1 canvas, 2 leather+brass, 3 tactical pouches, 4 street chain, 5 24K gold VIP
}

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

export function accessories(B: Body, spec: AccSpec): Extra {
  const out: Extra = { pos: [], nrm: [], slot: [], shade: [], si: [], sw: [], lod: [[], [], []], follow: [] };
  if (!spec.glasses && !spec.mask && !spec.neck && !spec.belt) return out;

  const bone = (n: string) => Math.max(0, B.bones.indexOf(n));
  const P = (i: number): V3 => [B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2]];
  const solid = (n: string): Weights => [[bone(n), 0, 0, 0], [255, 0, 0, 0]];
  const range = (match: string): [number, number] => {
    const i = B.parts.findIndex(([n]) => n.includes(match));
    return i < 0 ? [0, 0] : [B.parts[i][1], B.parts[i + 1]?.[1] ?? B.n];
  };
  const collect = (match: string, ok: (p: V3, slot: number) => boolean) => {
    const r: number[] = [];
    for (let pi = 0; pi < B.parts.length; pi++) {
      if (!B.parts[pi][0].includes(match)) continue;
      const a = B.parts[pi][1];
      const b = B.parts[pi + 1]?.[1] ?? B.n;
      for (let i = a; i < b; i++) if (ok(P(i), B.slot[i])) r.push(i);
    }
    return r;
  };

  /** Smooth multi-vertex bone skinning sampler. */
  const as = (list: number[], reach = 0.05) => {
    const from = Uint32Array.from(list);
    const D = new Float32Array(from.length);
    const pos = B.pos;
    return (p: V3): Weights => {
      if (!from.length) return solid('Spine2');
      let bd = 1e9;
      const [px, py, pz] = p;
      for (let q = 0, m = from.length; q < m; q++) {
        const i = from[q] * 3;
        const dx = pos[i] - px;
        const dy = pos[i + 1] - py;
        const dz = pos[i + 2] - pz;
        const d = dx * dx + dy * dy + dz * dz;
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
      if (w.length) w[0] += 255 - w.reduce((a, b) => a + b, 0);
      while (top.length < 4) top.push([0, 0]);
      return [top.map(([b]) => b), [...w, 0, 0, 0].slice(0, 4)];
    };
  };

  const net = (
    n: number,
    k: number,
    ring: boolean,
    at: (i: number, j: number) => V3,
    wt: (p: V3) => Weights,
    slot: number,
    opt: { flip?: boolean; lo?: [number, number]; far?: [number, number]; shade?: (i: number, j: number) => number; grow?: (i: number, j: number) => number; double?: boolean } = {}
  ) => {
    const base = out.pos.length / 3 + B.n;
    const w = ring ? n : n + 1;
    const p: V3[] = [];
    for (let j = 0; j <= k; j++) for (let i = 0; i < w; i++) p.push(at(i, j));
    const N: V3[] = p.map(() => [0, 0, 0]);
    const id = (i: number, j: number) => j * w + (ring ? ((i % n) + n) % n : i);
    const tri = (l: number, si: number, sj: number) => {
      for (let j = 0; j < k; j += sj) for (let i = 0; i < n; i += si) {
        const j2 = Math.min(k, j + sj);
        const i2 = ring ? i + si : Math.min(n, i + si);
        const [a, b, c, d] = [id(i, j), id(i2, j), id(i2, j2), id(i, j2)];
        const t = opt.flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d];
        for (const v of t) out.lod[l].push(base + v);
        if (opt.double) {
          const rev = opt.flip ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
          for (const v of rev) out.lod[l].push(base + v);
        }
        if (l === 0) for (let q = 0; q < 6; q += 3) {
          const m = cross(sub(p[t[q + 1]], p[t[q]]), sub(p[t[q + 2]], p[t[q]]));
          for (let e = 0; e < 3; e++) N[t[q + e]] = add(N[t[q + e]], m);
        }
      }
    };
    tri(0, 1, 1);
    tri(1, ...(opt.lo ?? [Math.max(1, Math.min(2, n)), Math.max(1, Math.min(2, k))]));
    tri(2, ...(opt.far ?? [Math.max(1, Math.min(4, n)), Math.max(1, Math.min(4, k))]));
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

  /** Smooth 3D tube along an open or closed polyline. */
  const tube = (
    pts: V3[],
    rad: number | ((t: number, a: number) => number),
    segs: number,
    closed: boolean,
    wt: (p: V3) => Weights,
    slot: number,
    grow = -1,
    shade = 1
  ) => {
    const m = pts.length;
    if (m < 2) return;
    const steps = closed ? m : m - 1;
    const frames: Array<{ p: V3; u: V3; v: V3 }> = [];
    let u: V3 = [0, 1, 0];
    for (let j = 0; j <= steps; j++) {
      const idx = closed ? j % m : j;
      const prev = pts[closed ? (idx - 1 + m) % m : Math.max(0, idx - 1)];
      const next = pts[closed ? (idx + 1) % m : Math.min(m - 1, idx + 1)];
      const d = unit(sub(next, prev));
      if (Math.abs(dot(u, d)) > 0.92) u = [1, 0, 0];
      u = unit(add(u, d, -dot(u, d)));
      const v = unit(cross(d, u));
      frames.push({ p: pts[idx], u, v });
    }
    const rFn = typeof rad === 'number' ? () => rad : rad;
    net(
      segs,
      steps,
      true,
      (i, j) => {
        const { p, u: U, v: W } = frames[j];
        const a = (i / segs) * 6.2832;
        const r = rFn(j / steps, a);
        return add(add(p, U, Math.cos(a) * r), W, Math.sin(a) * r);
      },
      wt,
      slot,
      {
        flip: true,
        lo: [Math.max(1, Math.floor(segs / 4)), Math.max(1, Math.min(2, steps))],
        far: [Math.max(1, Math.floor(segs / 3)), Math.max(1, Math.min(4, steps))],
        shade: () => shade,
        grow: grow >= 0 ? () => grow : undefined,
      }
    );
  };

  /** Solid 3D box rotated by optional euler/basis (right, up, fwd). */
  const box = (
    c: V3,
    hx: number,
    hy: number,
    hz: number,
    wt: (p: V3) => Weights,
    slot: number,
    basis?: [V3, V3, V3],
    grow = -1,
    shade = 1
  ) => {
    const [rx, ry, rz]: [V3, V3, V3] = basis ?? [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const pt = (x: number, y: number, z: number): V3 => add(add(add(c, rx, x), ry, y), rz, z);
    const faces: Array<[V3, V3, V3, V3]> = [
      [pt(-hx, -hy, -hz), pt(hx, -hy, -hz), pt(hx, hy, -hz), pt(-hx, hy, -hz)], // front (-z)
      [pt(hx, -hy, hz), pt(-hx, -hy, hz), pt(-hx, hy, hz), pt(hx, hy, hz)], // back (+z)
      [pt(-hx, hy, -hz), pt(hx, hy, -hz), pt(hx, hy, hz), pt(-hx, hy, hz)], // top (+y)
      [pt(-hx, -hy, hz), pt(hx, -hy, hz), pt(hx, -hy, -hz), pt(-hx, -hy, -hz)], // bottom (-y)
      [pt(hx, -hy, -hz), pt(hx, -hy, hz), pt(hx, hy, hz), pt(hx, hy, -hz)], // +x
      [pt(-hx, -hy, hz), pt(-hx, -hy, -hz), pt(-hx, hy, -hz), pt(-hx, hy, hz)], // -x
    ];
    for (const [p0, p1, p2, p3] of faces) {
      net(
        1,
        1,
        false,
        (i, j) => (j === 0 ? (i === 0 ? p0 : p1) : i === 0 ? p3 : p2),
        wt,
        slot,
        { flip: true, lo: [1, 1], far: [1, 1], shade: () => shade, grow: grow >= 0 ? () => grow : undefined }
      );
    }
  };

  /** Solid capped cylinder along axis `ax` of length `L` and radius `r`. */
  const cyl = (c: V3, ax: V3, r: number, halfL: number, segs: number, wt: (p: V3) => Weights, slot: number, grow = -1) => {
    const d = unit(ax);
    const ref: V3 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = unit(cross(d, ref));
    const v = unit(cross(d, u));
    net(
      segs,
      3,
      true,
      (i, j) => {
        const a = (i / segs) * 6.2832;
        const rr = j === 0 || j === 3 ? 0.0005 : r;
        const hh = j <= 1 ? -halfL : halfL;
        return add(add(add(c, d, hh), u, Math.cos(a) * rr), v, Math.sin(a) * rr);
      },
      wt,
      slot,
      { flip: true, lo: [2, 1], far: [4, 3], grow: grow >= 0 ? () => grow : undefined }
    );
  };

  const [hx, hy, hz] = B.skull;

  // Shared head measurements for glasses & masks
  let faceSkin: number[] = [];
  let cheek = (_a: number, _y: number): [V3, number] => [[hx, hy, hz - 0.1], 0];
  let ex = 0.031;
  let ey = hy - 0.008;
  let ez = hz - 0.095;
  let earX = 0.078;
  let earZ = hz + 0.004;

  if (spec.glasses || spec.mask) {
    faceSkin = collect('/skin', (p) => p[1] > hy - 0.19 && p[2] < hz + 0.09);
    const [ea, eb] = range('/eyes');
    if (eb > ea) {
      let sx = 0;
      let sy = 0;
      let nPos = 0;
      let minZ = 1e9;
      for (let i = ea; i < eb; i++) {
        const p = P(i);
        if (p[0] > hx + 0.005) {
          sx += p[0] - hx;
          sy += p[1];
          nPos++;
        }
        if (p[2] < minZ) minZ = p[2];
      }
      if (nPos > 0) {
        ex = clamp(sx / nPos, 0.025, 0.038);
        ey = sy / nPos;
        ez = minZ;
      }
    }
    // Measure ear/temple outer width near eye height
    let maxX = 0;
    let sumEz = 0;
    let cntE = 0;
    for (const i of faceSkin) {
      const p = P(i);
      if (Math.abs(p[1] - ey) < 0.025 && Math.abs(p[2] - hz) < 0.04) {
        if (Math.abs(p[0] - hx) > maxX) maxX = Math.abs(p[0] - hx);
        if (Math.abs(p[0] - hx) > 0.062) {
          sumEz += p[2];
          cntE++;
        }
      }
    }
    earX = clamp(maxX > 0.05 ? maxX : 0.077, 0.066, 0.092);
    earZ = cntE ? sumEz / cntE : hz + 0.002;

    cheek = (a: number, y: number): [V3, number] => {
      const d: V3 = [Math.sin(a), 0, -Math.cos(a)];
      let bd = 1e9;
      let at = faceSkin[0] ?? 0;
      for (const i of faceSkin) {
        const py = B.pos[i * 3 + 1];
        if (Math.abs(py - y) > 0.042) continue;
        const v = P(i);
        const x = v[0] - hx;
        const z = v[2] - (hz + 0.01);
        const r = Math.hypot(x, z) || 1;
        const off = Math.acos(clamp((x * d[0] + z * d[2]) / r, -1, 1)) * 0.092;
        const e = Math.hypot(off, py - y) - r * 0.12;
        if (e < bd) {
          bd = e;
          at = i;
        }
      }
      return [P(at), at];
    };
  }

  // =========================================================================
  // 1. EYEWEAR (แว่น: Aviator, Square, Tactical Goggles, Gold VIP, Cyber Visor)
  // =========================================================================
  if (spec.glasses > 0) {
    const k = spec.glasses;
    const head = () => solid('Head');
    const [noseP, noseV] = cheek(0, ey - 0.002);
    const lz = Math.min(ez - 0.014, noseP[2] - 0.008);
    const templeX = earX - 0.002;

    const addTemples = (anchorX: number, anchorY: number, anchorZ: number, rArm: number, slot: number) => {
      for (const sg of [-1, 1]) {
        const pts: V3[] = [
          [hx + sg * anchorX, anchorY, anchorZ],
          [hx + sg * (templeX + 0.003), anchorY + 0.002, lerp(anchorZ, earZ, 0.48)],
          [hx + sg * (templeX + 0.004), anchorY + 0.004, earZ + 0.005],
          [hx + sg * (templeX + 0.001), anchorY - 0.011, earZ + 0.025],
          [hx + sg * (templeX - 0.003), anchorY - 0.024, earZ + 0.028],
        ];
        tube(pts, rArm, 6, false, head, slot, noseV);
      }
    };

    if (k === 1 || k === 2 || k === 4) {
      // Framed sunglasses: k=1 Aviator, k=2 Square Wayfarer, k=4 Luxury Gold Aviator
      const isSq = k === 2;
      const rRim = isSq ? 0.0031 : k === 4 ? 0.0023 : 0.0019;
      const lensW = isSq ? 0.0245 : 0.026;
      const lensH = isSq ? 0.0175 : 0.0205;
      const cxOff = ex + 0.002;
      const lensPt = (sg: number, a: number, rScale = 1): V3 => {
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        let lx: number;
        let ly: number;
        if (isSq) {
          // Rounded square superellipse
          const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.56);
          const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.56);
          lx = sx * lensW * rScale;
          ly = sy * lensH * rScale * (1 - 0.08 * (sg * sx < 0 ? 1 : 0));
        } else {
          // Classic aviator teardrop: wider & lower toward the outer cheek
          const drop = sa < 0 ? 1 + 0.24 * clamp((sg * ca + 0.35) * 0.7, 0, 1) : 0.88;
          lx = ca * lensW * rScale;
          ly = sa * lensH * drop * rScale;
        }
        const wrapZ = Math.abs(lx) * 0.16 + (sg * lx > 0 ? Math.abs(lx) * 0.14 : 0);
        return [hx + sg * cxOff + lx, ey - (isSq ? 0.001 : 0.002) + ly, lz + wrapZ];
      };
      const N = 22;
      for (const sg of [-1, 1]) {
        const rimPts = Array.from({ length: N }, (_, i) => lensPt(sg, (i / N) * 6.2832, 1));
        tube(rimPts, rRim, 6, true, head, AS.glFrame, noseV);
        // Slightly convex glossy tinted lens pane
        net(
          N,
          2,
          true,
          (i, j) => {
            const p = lensPt(sg, (i / N) * 6.2832, j === 0 ? 0.02 : j === 1 ? 0.58 : 0.96);
            return [p[0], p[1], p[2] - (j === 0 ? 0.0022 : j === 1 ? 0.0015 : 0)];
          },
          head,
          AS.glLens,
          { flip: true, lo: [2, 1], far: [4, 2], double: true, grow: () => noseV }
        );
      }
      // Nose bridge (+ top brow bar for aviator)
      const inX = cxOff - lensW * 0.92;
      tube(
        [[hx - inX, ey + 0.003, lz + 0.001], [hx, ey + 0.005, lz - 0.001], [hx + inX, ey + 0.003, lz + 0.001]],
        rRim * 0.92,
        6,
        false,
        head,
        AS.glFrame,
        noseV
      );
      if (!isSq) {
        tube(
          [[hx - inX - 0.004, ey + lensH * 0.8, lz + 0.001], [hx, ey + lensH * 0.84, lz - 0.001], [hx + inX + 0.004, ey + lensH * 0.8, lz + 0.001]],
          rRim * 0.85,
          6,
          false,
          head,
          AS.glFrame,
          noseV
        );
      }
      addTemples(cxOff + lensW * 0.96, ey + (isSq ? 0.006 : 0.004), lz + 0.007, isSq ? 0.0028 : 0.0018, AS.glFrame);
    } else if (k === 3) {
      // Tactical wrap-around ballistic goggles + head strap
      const N = 22;
      const gPt = (u: number, v: number, depth = 0): V3 => {
        const a = lerp(-0.92, 0.92, u);
        const h = lerp(-0.021, 0.022, v);
        // Nose notch along bottom center
        const notch = v < 0.25 ? Math.exp(-Math.pow(a / 0.24, 2)) * 0.011 * (1 - v / 0.25) : 0;
        const rad = Math.hypot(templeX, lz - hz) + 0.004 - depth;
        return [hx + Math.sin(a) * Math.min(templeX + 0.006, rad * 0.92), ey + h + notch, hz - Math.cos(a) * (Math.abs(lz - hz) + 0.004 - depth)];
      };
      // Curved tinted ballistic shield lens
      net(N, 4, false, (i, j) => gPt(i / N, j / 4, 0.002), head, AS.glLens, { flip: false, lo: [2, 2], far: [4, 4], double: true, grow: () => noseV });
      // Thick top & bottom goggle frame rim
      for (const v of [0, 1]) {
        const rim = Array.from({ length: N + 1 }, (_, i) => gPt(i / N, v, 0));
        tube(rim, 0.0055, 6, false, head, AS.glFrame, noseV);
      }
      // Side shrouds back toward brow/temples
      net(
        N,
        2,
        false,
        (i, j) => gPt(i / N, 1, j * 0.011),
        head,
        AS.glFrame,
        { flip: true, lo: [2, 1], far: [4, 2], grow: () => noseV }
      );
      // Elastic goggle strap wrapping around skull
      const strapPts: V3[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = lerp(0.92, 6.2832 - 0.92, i / 24);
        const rx = templeX + 0.014;
        const rz = 0.114;
        strapPts.push([hx + Math.sin(a) * rx, ey + 0.002, hz + 0.006 - Math.cos(a) * rz]);
      }
      net(
        24,
        2,
        false,
        (i, j) => [strapPts[i][0], strapPts[i][1] + (j - 1) * 0.012, strapPts[i][2]],
        head,
        AS.glFrame,
        { flip: false, lo: [2, 1], far: [4, 2], double: true, grow: () => noseV }
      );
    } else if (k === 5) {
      // Glowing Cyber Visor VIP: sleek curved shield + bright emissive neon top/bottom bars
      const N = 24;
      const vPt = (u: number, v: number, off = 0): V3 => {
        const a = lerp(-1.05, 1.05, u);
        const taper = 1 - 0.22 * Math.abs(u * 2 - 1);
        const h = lerp(-0.0185, 0.0175, v) * taper;
        const notch = v < 0.2 ? Math.exp(-Math.pow(a / 0.22, 2)) * 0.006 * (1 - v / 0.2) : 0;
        const rx = templeX + 0.005 + off;
        const rz = Math.abs(lz - hz) + 0.004 + off;
        return [hx + Math.sin(a) * rx, ey + h + notch, hz - Math.cos(a) * rz];
      };
      net(N, 4, false, (i, j) => vPt(i / N, j / 4, 0), head, AS.glLens, { flip: false, lo: [2, 2], far: [4, 4], double: true, grow: () => noseV });
      // Neon glowing visor edge bars
      tube(Array.from({ length: N + 1 }, (_, i) => vPt(i / N, 1, 0.0015)), 0.0026, 6, false, head, AS.glGlow, noseV);
      tube(Array.from({ length: N + 1 }, (_, i) => vPt(i / N, 0.06, 0.0012)), 0.0018, 6, false, head, AS.glGlow, noseV);
      // Angular dark cyber housing temples + side LED pods
      addTemples(templeX + 0.001, ey + 0.003, hz - Math.cos(1.05) * (Math.abs(lz - hz) + 0.004), 0.0038, AS.glFrame);
      for (const sg of [-1, 1]) {
        box([hx + sg * (templeX + 0.005), ey + 0.003, lerp(lz, earZ, 0.52)], 0.004, 0.008, 0.018, head, AS.glFrame, undefined, noseV);
        box([hx + sg * (templeX + 0.008), ey + 0.003, lerp(lz, earZ, 0.52)], 0.002, 0.003, 0.013, head, AS.glGlow, undefined, noseV);
      }
    }
  }

  // =========================================================================
  // 2. FACE MASKS (ที่ปิดปาก: Cloth, Bandana/Pha Khao Ma, Respirator, Cyber LED)
  // =========================================================================
  if (spec.mask > 0) {
    const k = spec.mask;
    const headWt = as(faceSkin, 0.048);
    const noseY = ey - 0.017;
    const chinY = hy - 0.106;
    const [, noseV] = cheek(0, noseY);

    if (k === 1 || k === 2) {
      // k=1: Black surgical/cloth mask; k=2: Folded triangle bandana (Pha Khao Ma / Street)
      const isBandana = k === 2;
      const N = 22;
      const M = 10;
      const maxA = isBandana ? 1.48 : 1.14;
      const grid: V3[][] = [];
      const followIdx: number[][] = [];
      for (let j = 0; j <= M; j++) {
        const v = j / M;
        const row: V3[] = [];
        const frow: number[] = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const a = lerp(-maxA, maxA, u);
          const sa = Math.abs(a) / maxA;
          // Top edge peaks neatly over nose bridge, slopes smoothly across cheeks
          const yTop = noseY - 0.008 * smooth(0.12, 0.85, sa);
          // Bottom edge wraps under chin (cloth) or drapes down to V-point on neck (bandana)
          const yBot = isBandana
            ? lerp(chinY - 0.048, chinY + 0.018, smooth(0.0, 0.92, sa))
            : lerp(chinY - 0.005, chinY + 0.022, smooth(0.2, 0.95, sa));
          const y = lerp(yTop, yBot, v);
          const [p, sv] = cheek(a, Math.max(chinY - 0.006, y));
          const o: V3 = unit([Math.sin(a), 0, -Math.cos(a)]);
          const noseRidge = Math.exp(-Math.pow(a / 0.34, 2)) * (0.008 + 0.004 * Math.sin(v * Math.PI));
          const drape = isBandana ? v * v * (1 - sa * 0.65) * 0.014 : 0;
          const pleat = isBandana ? Math.sin(v * 20 + a * 2) * 0.0014 : Math.sin(v * 26) * 0.0012 * (1 - sa * 0.4);
          const baseOff = isBandana ? 0.0075 : 0.006;
          // For bandana lower V drape below chin, project cleanly down rather than snapping into neck cavity
          const px = isBandana && y < chinY ? lerp(p[0], p[0] * 0.96, v) : p[0];
          const pz = isBandana && y < chinY ? Math.min(p[2], cheek(a, chinY)[0][2] + (chinY - y) * 0.12) : p[2];
          const q = add([px, y, pz], o, baseOff + noseRidge + drape + pleat);
          row.push(q);
          frow.push(v < 0.72 ? sv : -1);
        }
        grid.push(row);
        followIdx.push(frow);
      }
      // Smooth horizontally once for crisp cloth contour
      for (let j = 0; j <= M; j++) {
        for (let i = 1; i < N; i++) {
          for (let c = 0; c < 3; c++) grid[j][i][c] = grid[j][i][c] * 0.56 + (grid[j][i - 1][c] + grid[j][i + 1][c]) * 0.22;
        }
      }
      net(N, M, false, (i, j) => grid[j][i], headWt, AS.mkMain, {
        flip: false,
        lo: [2, 2],
        far: [4, 5],
        double: true,
        shade: (_i, j) => 0.88 + 0.14 * Math.sin((j / M) * Math.PI),
        grow: (i, j) => followIdx[j][i],
      });
      if (!isBandana) {
        // Elastic ear-loops connecting mask corners cleanly to ears
        for (const sg of [-1, 1]) {
          const iEdge = sg < 0 ? 0 : N;
          const topC = grid[1][iEdge];
          const botC = grid[M - 2][iEdge];
          const earTop: V3 = [hx + sg * (earX + 0.004), ey - 0.004, earZ + 0.008];
          const earBot: V3 = [hx + sg * (earX + 0.003), ey - 0.038, earZ + 0.008];
          tube([topC, earTop, earBot, botC], 0.0014, 5, false, headWt, AS.mkAcc, noseV);
        }
      } else {
        // Bandana back tie strap around nape
        const tiePts: V3[] = [];
        for (let i = 0; i <= 14; i++) {
          const a = lerp(maxA, 6.2832 - maxA, i / 14);
          tiePts.push([hx + Math.sin(a) * (earX + 0.002), noseY - 0.022, hz + 0.01 - Math.cos(a) * 0.088]);
        }
        tube(tiePts, 0.008, 6, false, headWt, AS.mkMain);
      }
    } else if (k === 3 || k === 4) {
      // k=3: Tactical Respirator with dual side filter canisters; k=4: Cyber LED Armored Half-Mask VIP
      const isCyber = k === 4;
      const N = 20;
      const M = 8;
      const maxA = 1.24;
      const grid: V3[][] = [];
      for (let j = 0; j <= M; j++) {
        const v = j / M;
        const row: V3[] = [];
        for (let i = 0; i <= N; i++) {
          const a = lerp(-maxA, maxA, i / N);
          const sa = Math.abs(a) / maxA;
          const yTop = noseY + 0.002 - 0.012 * smooth(0.15, 0.85, sa);
          const yBot = lerp(chinY - 0.007, chinY + 0.018, smooth(0.15, 0.9, sa));
          const y = lerp(yTop, yBot, v);
          const [p] = cheek(a, Math.max(chinY - 0.004, y));
          const o: V3 = unit([Math.sin(a), 0, -Math.cos(a)]);
          const snout = Math.exp(-Math.pow(a / 0.42, 2)) * Math.sin(v * Math.PI) * (isCyber ? 0.018 : 0.022);
          row.push(add(p, o, 0.009 + snout));
        }
        grid.push(row);
      }
      net(N, M, false, (i, j) => grid[j][i], headWt, AS.mkMain, {
        flip: false,
        lo: [2, 2],
        far: [4, 4],
        double: true,
        shade: (_i, j) => 0.85 + 0.18 * Math.sin((j / M) * Math.PI),
        grow: () => noseV,
      });
      // Neck & crown retention straps
      for (const yOff of [-0.012, -0.056]) {
        const sPts: V3[] = [];
        for (let i = 0; i <= 16; i++) {
          const a = lerp(maxA, 6.2832 - maxA, i / 16);
          sPts.push([hx + Math.sin(a) * (earX + 0.004), noseY + yOff, hz + 0.012 - Math.cos(a) * 0.096]);
        }
        tube(sPts, 0.0045, 5, false, headWt, AS.mkMain);
      }
      const centerFront = grid[Math.floor(M * 0.55)][Math.floor(N / 2)];
      if (!isCyber) {
        // Respirator central exhaust valve + dual angled side filter canisters
        cyl(add(centerFront, [0, 0, -0.006]), [0, -0.15, -1], 0.014, 0.008, 12, headWt, AS.mkAcc, noseV);
        for (const sg of [-1, 1]) {
          const sidePt = grid[Math.floor(M * 0.58)][sg < 0 ? Math.floor(N * 0.24) : Math.floor(N * 0.76)];
          const dir: V3 = unit([sg * 0.72, -0.14, -0.68]);
          const fCenter = add(sidePt, dir, 0.015);
          cyl(fCenter, dir, 0.023, 0.012, 14, headWt, AS.mkMain, noseV);
          cyl(add(fCenter, dir, 0.011), dir, 0.020, 0.003, 14, headWt, AS.mkAcc, noseV);
        }
      } else {
        // Cyber VIP mask: glowing neon vent strips + side cheek LED arcs
        for (const dy of [-0.010, 0, 0.010]) {
          const bar: V3[] = [];
          for (let q = -4; q <= 4; q++) {
            const ci = Math.floor(N / 2) + q;
            const p = grid[Math.floor(M * 0.52)][ci];
            bar.push([p[0], p[1] + dy, p[2] - 0.004]);
          }
          tube(bar, 0.0020, 5, false, headWt, AS.mkGlow, noseV);
        }
        for (const sg of [-1, 1]) {
          const p = grid[Math.floor(M * 0.45)][sg < 0 ? 3 : N - 3];
          box(add(p, [sg * 0.004, 0, -0.004]), 0.005, 0.012, 0.005, headWt, AS.mkGlow, undefined, noseV);
        }
      }
    }
  }

  // =========================================================================
  // 3. NECKLACES (สร้อย: Seashell, Dog Tags, Silver Cuban, 24K Gold VIP, Diamond VIP)
  // =========================================================================
  if (spec.neck > 0) {
    const k = spec.neck;
    const neckY = B.joint('Neck')[1];
    const spine2Y = B.joint('Spine2')[1];
    // Measure strictly against bare neck/chest skin & inner shirt (exclude bulky outer jackets)
    const innerTop = collect('/top-', (p) => p[1] > spine2Y - 0.06 && p[1] < neckY + 0.09 && Math.abs(p[0]) < 0.14)
      .filter((vi) => B.slot[vi] !== AS.outA && B.slot[vi] !== AS.outB);
    const skinChest = collect('/skin', (p) => p[1] > spine2Y - 0.06 && p[1] < neckY + 0.09 && Math.abs(p[0]) < 0.14);
    const upperVerts = [...skinChest, ...innerTop];
    const nkWt = as(upperVerts.length ? upperVerts : collect('/skin', (p) => p[1] > spine2Y - 0.05), 0.055);
    const cz = B.joint('Neck')[2];
    const hangDrop = k === 3 || k === 4 ? 0.115 : 0.138;

    // Measure actual anatomical neck half-width from skin right at neck height so chain hugs collarbone inside open jackets
    let neckHalfW = 0.062;
    for (const vi of skinChest) {
      const py = B.pos[vi * 3 + 1];
      if (Math.abs(py - (neckY + 0.025)) < 0.022 && Math.abs(B.pos[vi * 3]) < 0.10) {
        neckHalfW = Math.max(neckHalfW, Math.abs(B.pos[vi * 3]));
      }
    }
    const rxNeck = clamp(neckHalfW + 0.012, 0.066, 0.084);
    const pad = k === 4 ? 0.0095 : k === 3 ? 0.008 : 0.0065;

    // Surface Z probe at any (x, y) on front (-z) or back (+z) of chest/neck
    const surfaceZ = (px: number, py: number, isFront: boolean): number => {
      let best = isFront ? 1e9 : -1e9;
      let hit = false;
      for (const vi of upperVerts) {
        const vx = B.pos[vi * 3];
        const vy = B.pos[vi * 3 + 1];
        if (Math.abs(vx - px) > 0.028 || Math.abs(vy - py) > 0.024) continue;
        const vz = B.pos[vi * 3 + 2];
        if (isFront ? vz < best : vz > best) {
          best = vz;
          hit = true;
        }
      }
      return hit ? best : cz + (isFront ? -0.075 : 0.065);
    };

    const N = 36;
    const loop: V3[] = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832; // 0 = front (-z), PI = back (+z)
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const front = Math.pow(Math.max(0, ca), 1.35);
      const y = neckY + 0.008 - front * hangDrop;
      // Narrow gently down the front chest in a natural U-drape, staying strictly inside open-jacket lapels
      const rx = rxNeck * (1 - front * 0.12);
      const px = sa * rx;
      const isFront = ca >= -0.05;
      const sz = surfaceZ(px, y, isFront);
      // Push outward along front/back + slight lateral margin on sides so chain never touches skin/shirt
      const pz = isFront ? sz - pad : sz + pad;
      loop.push([px + Math.sign(sa) * (1 - Math.abs(ca)) * pad * 0.65, y, pz]);
    }
    // Smooth loop gently, then enforce front clearance so smoothing never pulls the chain back inside the chest
    for (let q = 0; q < 2; q++) {
      const prev = loop.map((v) => [...v] as V3);
      for (let i = 0; i < N; i++) {
        for (let c = 0; c < 3; c++) loop[i][c] = prev[i][c] * 0.52 + (prev[(i + 1) % N][c] + prev[(i - 1 + N) % N][c]) * 0.24;
      }
    }
    for (let i = 0; i < N; i++) {
      const ca = Math.cos((i / N) * 6.2832);
      if (ca > 0) {
        const minFrontZ = surfaceZ(loop[i][0], loop[i][1], true) - pad;
        if (loop[i][2] > minFrontZ) loop[i][2] = minFrontZ;
      }
    }
    const p0 = loop[0];

    if (k === 1) {
      // Twisted cord + a ribbed fan shell picked up on the beach
      tube(loop, 0.0024, 6, true, nkWt, AS.nkMain);
      const top: V3 = [p0[0], p0[1] - 0.003, p0[2] - 0.0025];
      const RIB = 9;
      net(RIB * 2, 5, false, (i, j) => {
        const a = (i / (RIB * 2) - 0.5) * 2.36;
        const t = j / 5;
        const up = i % 2;
        const r = 0.0275 * t * (1 + (j === 5 ? 0.05 * up : 0));
        return [top[0] + Math.sin(a) * r, top[1] - Math.cos(a) * r, top[2] - Math.sin(Math.min(1, t * 1.05) * 2.5) * 0.0058 * Math.cos(a * 0.8) - up * 0.0011 * t];
      }, nkWt, AS.nkAcc, { double: true, lo: [2, 1], far: [3, 5], shade: (i, j) => (i % 2 ? 1 : 0.7) * (j === 3 ? 0.86 : 1) });
      // the two ears of the hinge, and the knot that holds it
      box([top[0], top[1] - 0.0012, top[2]], 0.0075, 0.0024, 0.0016, nkWt, AS.nkAcc, undefined, -1, 0.85);
      cyl([top[0], top[1] + 0.002, top[2]], [1, 0, 0], 0.0034, 0.0028, 8, nkWt, AS.nkMain);
    } else if (k === 2) {
      // Military ball chain + twin overlapping metallic dog tags
      tube(loop, (t) => 0.0019 + 0.0005 * Math.sin(t * 220), 6, true, nkWt, AS.nkMain);
      const c1: V3 = [p0[0] - 0.004, p0[1] - 0.018, p0[2] - 0.003];
      const c2: V3 = [p0[0] + 0.006, p0[1] - 0.022, p0[2] - 0.0065];
      box(c1, 0.0095, 0.016, 0.0014, nkWt, AS.nkAcc, [[0.97, 0.24, 0], [-0.24, 0.97, 0], [0, 0, 1]]);
      box(c2, 0.0095, 0.016, 0.0014, nkWt, AS.nkAcc, [[0.96, -0.26, 0], [0.26, 0.96, 0], [0, 0, 1]]);
    } else if (k === 3) {
      // Silver Cuban link chain
      tube(loop, (t, a) => 0.0052 * (1 + 0.22 * Math.sin(t * 165) * Math.cos(a * 2)), 8, true, nkWt, AS.nkMain);
    } else if (k === 4) {
      // Heavy 24K Gold Cuban VIP chain + luxury medallion
      tube(loop, (t, a) => 0.0074 * (1 + 0.26 * Math.sin(t * 140) * Math.cos(a * 2)), 8, true, nkWt, AS.nkMain);
      const c: V3 = [p0[0], p0[1] - 0.020, p0[2] - 0.005];
      cyl(c, [0, 0, -1], 0.017, 0.004, 16, nkWt, AS.nkAcc);
      cyl(add(c, [0, 0, -0.002]), [0, 0, -1], 0.011, 0.003, 12, nkWt, AS.nkMain);
    } else if (k === 5) {
      // Imperial Glowing Diamond Crystal Pendant VIP
      tube(loop, (t) => 0.0036 + 0.0006 * Math.sin(t * 180), 6, true, nkWt, AS.nkMain);
      const c: V3 = [p0[0], p0[1] - 0.022, p0[2] - 0.006];
      // Multi-faceted glowing crystal octahedron
      net(
        8,
        2,
        true,
        (i, j) => {
          const a = (i / 8) * 6.2832;
          const r = j === 1 ? 0.014 : 0.0004;
          const y = j === 0 ? 0.020 : j === 1 ? 0 : -0.022;
          return [c[0] + Math.sin(a) * r, c[1] + y, c[2] + Math.cos(a) * r * 0.65];
        },
        nkWt,
        AS.nkGlow,
        { flip: true, lo: [2, 1], far: [2, 1] }
      );
      // Platinum prong mount at top of crystal
      box([c[0], c[1] + 0.017, c[2]], 0.005, 0.006, 0.005, nkWt, AS.nkAcc);
    }
  }

  // =========================================================================
  // 4. BELTS (เข็มขัด: Canvas, Leather+Brass, Tactical Pouches, Street Chain, 24K Gold VIP)
  // =========================================================================
  if (spec.belt > 0) {
    const k = spec.belt;
    const legsVerts = collect('/legs-', () => true);
    let maxLegY = B.joint('Hips')[1] + 0.05;
    if (legsVerts.length) {
      let hi = -1e9;
      for (const i of legsVerts) if (B.pos[i * 3 + 1] > hi) hi = B.pos[i * 3 + 1];
      maxLegY = hi;
    }
    const by = maxLegY - 0.024;
    const cz = -0.012;
    const waistSrc = [
      ...collect('/legs-', (p) => Math.abs(p[1] - by) < 0.045 && Math.abs(p[0]) < 0.28),
      ...collect('/top-', (p) => Math.abs(p[1] - by) < 0.045 && Math.abs(p[0]) < 0.28),
      ...collect('/skin', (p) => Math.abs(p[1] - by) < 0.045 && Math.abs(p[0]) < 0.28),
    ];
    const A = 48;
    const R = new Float32Array(A);
    for (const i of waistSrc) {
      const v = P(i);
      const a = Math.atan2(v[0], v[2] - cz);
      const idx = Math.round((a / 6.2832) * A + A) % A;
      const d = Math.hypot(v[0], v[2] - cz);
      for (let o = -2; o <= 2; o++) R[(idx + o + A) % A] = Math.max(R[(idx + o + A) % A], d * (1 - Math.abs(o) * 0.01));
    }
    // Fill & smooth ring
    const known = [...R];
    for (let i = 0; i < A; i++) if (!known[i]) {
      let a = 1;
      let b = 1;
      while (a < A && !known[(i - a + A) % A]) a++;
      while (b < A && !known[(i + b) % A]) b++;
      R[i] = lerp(known[(i - a + A) % A] || 0.14, known[(i + b) % A] || 0.14, a / (a + b));
    }
    const sm = new Float32Array(A);
    for (let q = 0; q < 3; q++) {
      for (let i = 0; i < A; i++) sm[i] = R[i] * 0.5 + (R[(i + 1) % A] + R[(i - 1 + A) % A]) * 0.25;
      for (let i = 0; i < A; i++) R[i] = Math.max(R[i] * 0.99, sm[i]);
    }
    const atRing = (i: number, y: number, extra = 0): V3 => {
      const idx = ((i % A) + A) % A;
      const a = (idx / A) * 6.2832;
      const r = R[idx] + extra;
      return [Math.sin(a) * r, y, Math.cos(a) * r + cz];
    };
    const hipBone = bone('Hips');
    const spBone = bone('Spine');
    const strapWt = (p: V3): Weights => {
      const s = Math.round(clamp((p[1] - (by - 0.02)) / 0.06, 0, 0.35) * 255);
      return [[hipBone, spBone, 0, 0], [255 - s, s, 0, 0]];
    };

    const hb = k === 3 ? 0.022 : k === 5 ? 0.020 : 0.0185;
    const thick = k === 3 ? 0.011 : 0.0085;
    net(
      A,
      4,
      true,
      (i, j) => atRing(i, by + [hb, hb, 0, -hb, -hb][j], [0.002, thick, thick + 0.0015, thick, 0.002][j]),
      strapWt,
      AS.blStrap,
      { flip: true, far: [4, 4], shade: (_i, j) => (j === 2 ? 1.0 : 0.86) }
    );

    // Front buckle (index A/2 => a = PI => front -z)
    const fPt = atRing(A / 2, by, thick + 0.002);
    if (k === 1 || k === 3) {
      // Tactical flat / Cobra buckle
      box([0, by, fPt[2] - 0.004], 0.028, hb + 0.004, 0.0055, strapWt, AS.blBuckle);
      box([-0.031, by, fPt[2] - 0.003], 0.004, hb + 0.006, 0.004, strapWt, AS.blStrap);
      box([0.031, by, fPt[2] - 0.003], 0.004, hb + 0.006, 0.004, strapWt, AS.blStrap);
    } else if (k === 2 || k === 4) {
      // Classic framed metal buckle + prong + keeper loop
      const bw = 0.027;
      const bh = hb + 0.0045;
      const e = 0.0055;
      box([0, by + bh - e / 2, fPt[2] - 0.004], bw, e / 2, 0.0045, strapWt, AS.blBuckle);
      box([0, by - bh + e / 2, fPt[2] - 0.004], bw, e / 2, 0.0045, strapWt, AS.blBuckle);
      box([-bw + e / 2, by, fPt[2] - 0.004], e / 2, bh, 0.0045, strapWt, AS.blBuckle);
      box([bw - e / 2, by, fPt[2] - 0.004], e / 2, bh, 0.0045, strapWt, AS.blBuckle);
      box([0.003, by, fPt[2] - 0.005], bw * 0.55, 0.0025, 0.003, strapWt, AS.blBuckle);
      // Keeper loop to the side
      box([0.044, by, fPt[2] + 0.001], 0.0055, hb + 0.002, 0.0055, strapWt, AS.blStrap);
    } else if (k === 5) {
      // Luxury 24K Gold VIP oversized beveled crest buckle + metallic studs around belt
      box([0, by, fPt[2] - 0.005], 0.036, hb + 0.006, 0.006, strapWt, AS.blBuckle);
      box([0, by, fPt[2] - 0.009], 0.022, hb - 0.002, 0.003, strapWt, AS.blStrap);
      box([0, by, fPt[2] - 0.011], 0.011, hb - 0.006, 0.003, strapWt, AS.blBuckle);
      for (const idx of [6, 12, 18, 30, 36, 42]) {
        const sp = atRing(idx, by, thick + 0.0025);
        box(sp, 0.004, 0.004, 0.004, strapWt, AS.blBuckle);
      }
    }

    if (k === 3) {
      // Tactical utility belt side & rear pouches
      const addPouch = (ringIdx: number, w: number, h: number, d: number) => {
        const a = (ringIdx / A) * 6.2832;
        const outD: V3 = [Math.sin(a), 0, Math.cos(a)];
        const tanD: V3 = [Math.cos(a), 0, -Math.sin(a)];
        const c = atRing(ringIdx, by - 0.026, thick + d + 0.001);
        box(c, w, h, d, strapWt, AS.blPouch, [tanD, [0, 1, 0], outD]);
        // Top flap lip
        box(add(c, [0, h - 0.007, 0]), w + 0.002, 0.009, d + 0.003, strapWt, AS.blStrap, [tanD, [0, 1, 0], outD]);
      };
      addPouch(13, 0.028, 0.044, 0.016); // left hip pouch
      addPouch(35, 0.028, 0.044, 0.016); // right hip pouch
      addPouch(0, 0.042, 0.036, 0.017); // rear utility pack
    } else if (k === 4) {
      // Street wallet chain draped cleanly on right hip (angles around 27..38)
      const cPts: V3[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const ringIdx = lerp(26, 37, t);
        const sag = Math.sin(t * Math.PI) * 0.088;
        const p = atRing(ringIdx, by - sag, thick + 0.008 + Math.sin(t * Math.PI) * 0.006);
        cPts.push(p);
      }
      tube(cPts, (t) => 0.0032 + 0.0008 * Math.sin(t * 95), 6, false, strapWt, AS.blBuckle);
    }
  }

  return out;
}
