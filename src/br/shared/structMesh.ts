import { GN, GS, HALF, type World } from './world.ts';

/**
 * Turns building parts into quads. The order is deterministic, so a visibility
 * + ambient-occlusion file baked offline (struct_ao.bin) lines up 1:1 at runtime.
 */
export interface Quad {
  p: number[]; // 4 corners xyz
  n: [number, number, number];
  vn: number[] | null; // per-corner normals for round parts
  uv: number[]; // 4 corners uv in metres
  t: number;
  m: number;
  detail: boolean;
  solid: boolean;
  bx: number; bz: number; // owning building origin (for chunking)
  baseY: number;
}

const CELL = 2.6;

export function forEachQuad(world: World, cb: (q: Quad) => void) {
  const q: Quad = { p: new Array(12).fill(0), n: [0, 0, 0], vn: null, uv: new Array(8).fill(0), t: 0, m: 0, detail: false, solid: false, bx: 0, bz: 0, baseY: 0 };
  for (const b of world.buildings) {
    q.bx = b.x;
    q.bz = b.z;
    q.baseY = b.y;
    const T = (x: number, y: number, z: number): [number, number, number] => {
      const [a, c] = world.rot(x, z, b.q);
      return [b.x + a, b.y + y, b.z + c];
    };
    const Nn = (x: number, y: number, z: number): [number, number, number] => {
      const [a, c] = world.rot(x, z, b.q);
      return [a, y, c];
    };
    const emit = (a: number[], c: number[], d: number[], e: number[], n: [number, number, number], uv: number[]) => {
      const A = T(a[0], a[1], a[2]);
      const B = T(c[0], c[1], c[2]);
      const C = T(d[0], d[1], d[2]);
      const D = T(e[0], e[1], e[2]);
      q.p = [...A, ...B, ...C, ...D];
      q.n = Nn(n[0], n[1], n[2]);
      q.uv = uv;
      cb(q);
    };
    for (const p of b.prefab.parts) {
      if (p.m < 0) continue;
      q.t = p.t;
      q.m = p.m;
      q.solid = p.c === 1;
      const vol = Math.max(p.w, p.h, p.d);
      q.detail = !p.c && (p.k === 0 || p.k === 4) && vol < 5;
      if (p.k === 0) {
        const x0 = p.x - p.w / 2;
        const x1 = p.x + p.w / 2;
        const y0 = p.y;
        const y1 = p.y + p.h;
        const z0 = p.z - p.d / 2;
        const z1 = p.z + p.d / 2;
        const wood = p.m === 3;
        const face = (ax: 0 | 1 | 2, s: 1 | -1) => {
          if (p.f && !(p.f & (1 << (ax * 2 + (s < 0 ? 1 : 0))))) return;
          // u,v spans in metres, subdivided so baked occlusion has some resolution
          const [u0, u1, v0, v1] = ax === 0 ? [z0, z1, y0, y1] : ax === 1 ? [x0, x1, z0, z1] : [x0, x1, y0, y1];
          const fine = !!p.f && p.f > 63;
          const nu = q.detail && !fine ? 1 : Math.max(1, Math.round((u1 - u0) / CELL));
          const nv = q.detail && !fine ? 1 : Math.max(1, Math.round((v1 - v0) / CELL));
          for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
            const a0 = u0 + ((u1 - u0) * i) / nu;
            const a1 = u0 + ((u1 - u0) * (i + 1)) / nu;
            const b0 = v0 + ((v1 - v0) * j) / nv;
            const b1 = v0 + ((v1 - v0) * (j + 1)) / nv;
            const at = (u: number, v: number): number[] => (ax === 0 ? [s > 0 ? x1 : x0, v, u] : ax === 1 ? [u, s > 0 ? y1 : y0, v] : [u, v, s > 0 ? z1 : z0]);
            const flip = (ax === 0 && s > 0) || (ax === 1 && s > 0) || (ax === 2 && s < 0);
            const L = flip ? [at(a1, b0), at(a0, b0), at(a0, b1), at(a1, b1)] : [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
            let uv = flip ? [a1, b0, a0, b0, a0, b1, a1, b1] : [a0, b0, a1, b0, a1, b1, a0, b1];
            // planks run along the longer side
            if (wood && u1 - u0 < v1 - v0) uv = [uv[1], uv[0], uv[3], uv[2], uv[5], uv[4], uv[7], uv[6]];
            emit(L[0], L[1], L[2], L[3], [ax === 0 ? s : 0, ax === 1 ? s : 0, ax === 2 ? s : 0], uv);
          }
        };
        face(0, 1);
        face(0, -1);
        face(2, 1);
        face(2, -1);
        face(1, 1);
        face(1, -1);
      } else if (p.k === 1) {
        const hw = p.w / 2;
        const hd = p.d / 2;
        const L = Math.hypot(hd, p.h);
        const nn = [p.h / L, hd / L];
        const n = Math.max(2, Math.round(p.w / 3));
        for (const s of [1, -1]) for (let i = 0; i < n; i++) {
          const xa = p.x - hw + (p.w * i) / n;
          const xb = p.x - hw + (p.w * (i + 1)) / n;
          const lo = [xa, p.y, p.z + s * hd];
          const lo2 = [xb, p.y, p.z + s * hd];
          const hi = [xa, p.y + p.h, p.z];
          const hi2 = [xb, p.y + p.h, p.z];
          if (s > 0) emit(lo, lo2, hi2, hi, [0, nn[1], nn[0]], [xa, 0, xb, 0, xb, L, xa, L]);
          else emit(lo2, lo, hi, hi2, [0, nn[1], -nn[0]], [xb, 0, xa, 0, xa, L, xb, L]);
          const e = 0.09;
          const d = (v: number[]) => [v[0], v[1] - e, v[2]];
          if (s > 0) emit(d(lo2), d(lo), d(hi), d(hi2), [0, -nn[1], -nn[0]], [xb, 0, xa, 0, xa, L, xb, L]);
          else emit(d(lo), d(lo2), d(hi2), d(hi), [0, -nn[1], nn[0]], [xa, 0, xb, 0, xb, L, xa, L]);
          // fascia board
          if (s > 0) emit(d(lo), d(lo2), lo2, lo, [0, 0, 1], [xa, 0, xb, 0, xb, e, xa, e]);
          else emit(d(lo2), d(lo), lo, lo2, [0, 0, -1], [xb, 0, xa, 0, xa, e, xb, e]);
        }
        const m = q.m;
        if (m === 4) q.m = 3;
        const inset = p.w > 6 ? 0.55 : 0.1;
        for (const s of [1, -1]) {
          const x = p.x + s * (hw - inset);
          const A = [x, p.y, p.z - hd * 0.9];
          const B = [x, p.y, p.z + hd * 0.9];
          const C = [x, p.y + p.h * 0.9, p.z];
          if (s > 0) emit(B, A, C, C, [1, 0, 0], [hd, 0, -hd, 0, 0, p.h, 0, p.h]);
          else emit(A, B, C, C, [-1, 0, 0], [-hd, 0, hd, 0, 0, p.h, 0, p.h]);
          // seen from inside halls without a ceiling
          const k = (v: number[]) => [v[0] - s * 0.06, v[1], v[2]];
          if (s > 0) emit(k(A), k(B), k(C), k(C), [-1, 0, 0], [-hd, 0, hd, 0, 0, p.h, 0, p.h]);
          else emit(k(B), k(A), k(C), k(C), [1, 0, 0], [hd, 0, -hd, 0, 0, p.h, 0, p.h]);
        }
        q.m = m;
      } else if (p.k === 2) {
        const n = p.w > 2 ? 28 : p.w > 1.2 ? 20 : p.w > 0.5 ? 14 : 8;
        const r = p.w / 2;
        const nv = Math.max(1, Math.round(p.h / 4));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const c = ((i + 1) / n) * Math.PI * 2;
          const am = (a + c) / 2;
          for (let j = 0; j < nv; j++) {
            const ya = p.y + (p.h * j) / nv;
            const yb = p.y + (p.h * (j + 1)) / nv;
            const P = (g: number, y: number) => [p.x + Math.sin(g) * r, y, p.z + Math.cos(g) * r];
            const na = Nn(Math.sin(a), 0, Math.cos(a));
            const nc = Nn(Math.sin(c), 0, Math.cos(c));
            q.vn = [...na, ...nc, ...nc, ...na];
            emit(P(a, ya), P(c, ya), P(c, yb), P(a, yb), [Math.sin(am), 0, Math.cos(am)], [a * r, ya, c * r, ya, c * r, yb, a * r, yb]);
          }
          q.vn = null;
          const y = p.y + p.h;
          emit([p.x, y, p.z], [p.x + Math.sin(a) * r, y, p.z + Math.cos(a) * r], [p.x + Math.sin(c) * r, y, p.z + Math.cos(c) * r], [p.x, y, p.z], [0, 1, 0], [0, 0, Math.sin(a) * r, Math.cos(a) * r, Math.sin(c) * r, Math.cos(c) * r, 0, 0]);
        }
      } else if (p.k === 4) {
        // a filled sack: six-sided, pinched and tied at both ends
        const turn = p.d > p.w; // lies along its longer side
        const [A, B, C] = [(turn ? p.d : p.w) / 2, p.h * 0.55, (turn ? p.w : p.d) / 2];
        const R = [[0, 1], [0.86, 0.72], [0.86, -0.72], [0, -1], [-0.86, -0.72], [-0.86, 0.72]];
        const X = [[-1, 0.42], [-0.74, 0.96], [0.74, 0.96], [1, 0.42]];
        const at = (i: number, j: number) => {
          const l = X[i][0] * A;
          const c = R[j % 6][1] * C * X[i][1];
          return [p.x + (turn ? -c : l), p.y + p.h / 2 + R[j % 6][0] * B * X[i][1], p.z + (turn ? l : c)];
        };
        const nr = (i: number, j: number) => {
          const v = [X[i][0] * (i === 0 || i === 3 ? 0.9 : 0.25), R[j % 6][0], R[j % 6][1] * 0.8];
          const l = Math.hypot(v[0], v[1], v[2]);
          return turn ? Nn(-v[2] / l, v[1] / l, v[0] / l) : Nn(v[0] / l, v[1] / l, v[2] / l);
        };
        for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) {
          q.vn = [...nr(i, j + 1), ...nr(i + 1, j + 1), ...nr(i + 1, j), ...nr(i, j)];
          const m = [R[j][0] + R[(j + 1) % 6][0], R[j][1] + R[(j + 1) % 6][1]];
          const l = Math.hypot(m[0], m[1]);
          const u = (k: number) => X[k][0] * A;
          emit(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j), turn ? [-m[1] / l, m[0] / l, 0] : [0, m[0] / l, m[1] / l], [u(i), (j + 1) * 0.13, u(i + 1), (j + 1) * 0.13, u(i + 1), j * 0.13, u(i), j * 0.13]);
        }
        for (const s of [0, 3]) {
          const n: [number, number, number] = turn ? [0, 0, s ? 1 : -1] : [s ? 1 : -1, 0, 0];
          q.vn = null;
          const o = s ? [3, 2, 1, 0, 5, 4] : [0, 1, 2, 3, 4, 5];
          emit(at(s, o[0]), at(s, o[1]), at(s, o[2]), at(s, o[3]), n, [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]);
          emit(at(s, o[0]), at(s, o[3]), at(s, o[4]), at(s, o[5]), n, [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]);
        }
        q.vn = null;
      } else if (p.k === 5) {
        const c = (i: number) => p.at!.slice(i * 3, i * 3 + 3);
        const v = (i: number) => p.nr!.slice(i * 3, i * 3 + 3) as [number, number, number];
        const m = [0, 1, 2].map((a) => (v(0)[a] + v(1)[a] + v(2)[a] + v(3)[a]) / 4);
        const l = Math.hypot(m[0], m[1], m[2]) || 1;
        q.vn = [0, 1, 2, 3].flatMap((i) => Nn(...v(i)));
        emit(c(0), c(1), c(2), c(3), [m[0] / l, m[1] / l, m[2] / l], p.uv!);
        q.vn = null;
      } else {
        const ax = p.x2! - p.x;
        const ay = p.y2! - p.y;
        const az = p.z2! - p.z;
        const L = Math.hypot(ax, ay, az);
        const d = [ax / L, ay / L, az / L];
        const up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
        let s = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]];
        const sl = Math.hypot(s[0], s[1], s[2]);
        s = s.map((v) => v / sl);
        const u = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]];
        const h = p.w / 2;
        const hv = p.h / 2;
        const ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, c]) => [s[0] * a * h + u[0] * c * hv, s[1] * a * h + u[1] * c * hv, s[2] * a * h + u[2] * c * hv]);
        for (let i = 0; i < 4; i++) {
          const a = ring[i];
          const c = ring[(i + 1) % 4];
          const g = i % 2 ? h : hv;
          const W = i % 2 ? p.h : p.w;
          const nx: [number, number, number] = [(a[0] + c[0]) / (2 * g), (a[1] + c[1]) / (2 * g), (a[2] + c[2]) / (2 * g)];
// wide slabs (stair soffits) are split so the baked light has some resolution
          const ns = p.w > 0.3 ? Math.max(1, Math.ceil(L / 1.1)) : 1;
          for (let j = 0; j < ns; j++) {
            const f = j / ns;
            const g2 = (j + 1) / ns;
            const P = (r: number[], k: number) => [p.x + ax * k + r[0], p.y + ay * k + r[1], p.z + az * k + r[2]];
            emit(P(a, f), P(c, f), P(c, g2), P(a, g2), nx, [0, L * f, W, L * f, W, L * g2, 0, L * g2]);
          }
        }
      }
    }
  }
}

export interface StructChunk {
  cx: number;
  cz: number;
  minY: number;
  maxY: number;
  main: QuadBuffer;
  detail: QuadBuffer;
}
export class QuadBuffer {
  pos: number[] = [];
  nrm: number[] = [];
  uv: number[] = [];
  data: number[] = [];
  ao: number[] = [];
  get quads() {
    return this.pos.length / 12;
  }
}
export const CHUNK = 128;

/** vis+ao: one byte per vertex; a quad whose first byte is 255 with marker 0 is hidden (see bake script). */
export function buildStructChunks(world: World, ao: Uint8Array | null): StructChunk[] {
  const N = (HALF * 2) / CHUNK;
  const map = new Map<number, StructChunk>();
  let o = 0;
  const hidden = ao ? new DataView(ao.buffer, ao.byteOffset).getUint32(0, true) : 0;
  const bits = ao ? ao.subarray(4, 4 + hidden) : null;
  let qi = 0;
  let ai = 4 + hidden;
  forEachQuad(world, (q) => {
    const i = qi++;
    if (bits && !(bits[i >> 3] & (1 << (i & 7)))) return;
    const cx = Math.floor((q.bx + HALF) / CHUNK);
    const cz = Math.floor((q.bz + HALF) / CHUNK);
    const k = cz * N + cx;
    let c = map.get(k);
    if (!c) map.set(k, (c = { cx, cz, minY: 1e9, maxY: -1e9, main: new QuadBuffer(), detail: new QuadBuffer() }));
    const b = q.detail ? c.detail : c.main;
    for (let v = 0; v < 12; v++) b.pos.push(q.p[v]);
    for (let v = 0; v < 8; v++) b.uv.push(q.uv[v]);
    const r = (q.t >> 16) & 255;
    const g = (q.t >> 8) & 255;
    const bl = q.t & 255;
    for (let v = 0; v < 4; v++) {
      const N = q.vn ? v * 3 : -1;
      b.nrm.push(Math.round((N < 0 ? q.n[0] : q.vn![N]) * 127), Math.round((N < 0 ? q.n[1] : q.vn![N + 1]) * 127), Math.round((N < 0 ? q.n[2] : q.vn![N + 2]) * 127), 0);
      b.data.push(r, g, bl, q.m);
      b.ao.push(ao ? ao[ai++] : 255);
      const y = q.p[v * 3 + 1];
      if (y < c.minY) c.minY = y;
      if (y > c.maxY) c.maxY = y;
    }
    o++;
  });
  void o;
  void GN;
  void GS;
  return [...map.values()];
}
