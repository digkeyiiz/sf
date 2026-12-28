import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { angDiff, clamp, lerp } from '../shared/rng';
import { VEHICLES, VROW, readVehicle, vehicleToWorld, wheelSpots, type Vehicle, type VehicleRow } from '../shared/vehicle';
import { fixNormals } from './guns';
import { coarse } from './lod';

/**
 * Everyday Thai vehicles, all modelled in code after no particular make: a pickup, the shared taxi and the
 * greengrocer built on it, a motorcycle with and without a sidecar tray, a three-wheeled taxi, a long-tail boat.
 */
type C3 = [number, number, number];
const PAINT = -1; // colour marker: use the truck's own paint
const BLACK: C3 = [0.018, 0.019, 0.02];
const STEEL: C3 = [0.32, 0.33, 0.34];
const sm = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function finish(g: THREE.BufferGeometry, col: C3 | typeof PAINT, rough: number, metal: number) {
  const q = g.index ? g.toNonIndexed() : g;
  const n = q.attributes.position.count;
  const c = new Float32Array(n * 3);
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    c.set(col === PAINT ? [1, 1, 1] : col, i * 3);
    p.set([rough, metal, col === PAINT ? 1 : 0], i * 3);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', q.attributes.position);
  o.setAttribute('normal', q.attributes.normal);
  o.setAttribute('color', new THREE.BufferAttribute(c, 3));
  o.setAttribute('aPbr', new THREE.BufferAttribute(p, 3));
  return o;
}
const T = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));

/** Smooth sheet over a parametric grid. */
function sheet(us: number[], vs: number[], f: (u: number, v: number) => C3, col: C3 | typeof PAINT, rough: number, metal: number, flip = false) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (const v of vs) for (const u of us) pos.push(...f(u, v));
  const W = us.length;
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = j * W + i;
    if (flip) idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
    else idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return finish(g, col, rough, metal);
}
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function box(w: number, h: number, d: number, m: THREE.Matrix4, col: C3 | typeof PAINT, rough: number, metal: number, bevel = 0) {
  let g: THREE.BufferGeometry;
  if (bevel) {
    const s = new THREE.Shape();
    const x = w / 2 - bevel;
    const y = h / 2 - bevel;
    s.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y).closePath();
    g = new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
    g.translate(0, 0, -d / 2 + bevel);
    g.deleteAttribute('uv');
  } else g = new THREE.BoxGeometry(w, h, d);
  g.applyMatrix4(m);
  return finish(g, col, rough, metal);
}
function tube(pts: C3[], r: number, col: C3, rough: number, metal: number, seg = 24) {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.12), seg, r, 8);
  return finish(g, col, rough, metal);
}

/** Letters on a number plate, seven strokes each: top, upper right, lower right, bottom, lower left, upper left, middle. The game's own initials and a made-up number. */
const GLYPH: Record<string, string> = { S: '1011011', I: '0110000', 4: '0110011', 0: '1111110', 7: '1110000', 1: '0110000' };
function plate(P: THREE.BufferGeometry[], m: THREE.Matrix4, w: number, h: number, D: number) {
  const put = (bw: number, bh: number, d: number, x: number, y: number, z: number, c: C3, r = 0.45) => P.push(box(bw, bh, d, m.clone().multiply(T(x, y, z)), c, r, 0.1));
  put(w, h, 0.01, 0, 0, 0, [0.60, 0.60, 0.57]);
  if (D < 1) return;
  const INK: C3 = [0.02, 0.02, 0.022];
  const e = h * 0.035;
  for (const q of [-1, 1]) {
    put(w * 0.96, e, 0.002, 0, q * h * 0.45, 0.006, INK);
    put(e, h * 0.9, 0.002, q * w * 0.48, 0, 0.006, INK);
  }
  const txt = 'SI 4071';
  const [cw, ch, k] = [w * 0.088, h * 0.46, h * 0.075];
  [...txt].forEach((t, i) => {
    const on = GLYPH[t];
    if (!on) return;
    const x = (i - 3) * w * 0.127;
    const y = h * 0.11;
    const at: Array<[number, number, number, number]> = [[0, ch / 2, cw, k], [cw / 2, ch / 4, k, ch / 2 + k], [cw / 2, -ch / 4, k, ch / 2 + k], [0, -ch / 2, cw, k], [-cw / 2, -ch / 4, k, ch / 2 + k], [-cw / 2, ch / 4, k, ch / 2 + k], [0, 0, cw, k]];
    const mid = t === 'I' || t === '1' ? -cw / 2 : 0;
    at.forEach(([gx, gy, gw, gh], j) => on[j] === '1' && put(gw, gh, 0.002, x + gx + mid, y + gy, 0.006, INK));
  });
  put(w * 0.46, h * 0.075, 0.002, 0, -h * 0.31, 0.006, INK); // the province, too small to read
}

const SILL = 0.44;
const shoulder = (z: number) => lerp(0.98, 1.1, sm(-2.5, -1.15, z)) + 0.03 * sm(-1.15, -0.6, z) + 0.035 * sm(0.96, 1.06, z);

function truckBody(type: number, D: number): THREE.BufferGeometry {
  const S = VEHICLES[type];
  const plain = type === 0;
  const RA = S.wheel + 0.1;
  const P: THREE.BufferGeometry[] = [];
  const zF = (u: number) => -2.58 + 0.17 * Math.pow(Math.abs(u), 4);
  const halfW = (z: number) => 0.925 - 0.125 * Math.pow(clamp((-1.75 - z) / 0.7, 0, 1), 2) - 0.035 * Math.pow(clamp((z - 2.0) / 0.5, 0, 1), 2);
  const bottom = (z: number) => {
    let y = SILL + 0.05 * sm(-2.0, -2.4, z) + 0.2 * sm(1.95, 2.45, z);
    for (const a of [S.axF, S.axR]) {
      const d = Math.abs(z - a);
      if (d < RA) y = Math.max(y, S.wheel + Math.sqrt(RA * RA - d * d));
    }
    return y;
  };
  const sideX = (y: number, z: number) => {
    let x = halfW(z) * (1 - 0.05 * Math.pow((y - 0.8) / 0.38, 2)) - 0.014 * sm(0.9, 0.96, y);
    for (const a of [S.axF, S.axR]) {
      const d = Math.hypot(z - a, y - S.wheel) - RA;
      if (d > -0.02 && d < 0.13) x += 0.03 * (1 - Math.pow(clamp(d / 0.13, 0, 1), 1.5));
    }
    return x;
  };
  // z samples cluster around the arches so they stay round
  const zs = new Set<number>(range(-2.41, 2.5, Math.round(46 * D)));
  for (const a of [S.axF, S.axR]) for (let i = 0; i <= Math.round(16 * D); i++) zs.add(a - Math.cos((i / Math.round(16 * D)) * Math.PI) * (RA - 0.0005));
  for (const a of [S.axF, S.axR]) zs.add(a - RA - 0.001).add(a + RA + 0.001);
  const Z = [...zs].sort((a, b) => a - b);
  const V = range(0, 1, Math.round(12 * D));
  for (const s of [-1, 1]) P.push(sheet(Z, V, (z, v) => {
    const y = lerp(bottom(z), shoulder(z), v);
    return [s * sideX(y, z), y, z];
  }, PAINT, 0.24, 0.12, s > 0));
  const topX = (z: number) => sideX(shoulder(z), z);
  const U = range(-1, 1, Math.round(16 * D));
  // hood
  P.push(sheet(U, range(0, 1, Math.round(10 * D)), (u, v) => {
    const z = lerp(zF(u) + 0.02, -1.06, v);
    const w = topX(Math.max(-2.41, z));
    return [u * w, shoulder(z) + 0.06 * (1 - u * u) + 0.014 * sm(0.62, 0.5, Math.abs(u)) * sm(0, 0.12, v), z];
  }, PAINT, 0.22, 0.12, true));
  // nose
  P.push(sheet(U, range(0, 1, 6), (u, v) => {
    const y = lerp(0.44, shoulder(-2.5) + 0.06 * (1 - u * u), v);
    return [u * lerp(sideX(y, -2.41), topX(-2.41), v), y, zF(u) + 0.02 * v * v - 0.012 * Math.sin(v * Math.PI)];
  }, PAINT, 0.26, 0.12, true));
  // grille and lamps sit a hair in front of the nose
  const face = (u0: number, u1: number, y0: number, y1: number, off: number, col: C3, r: number, m: number, n = 10) => sheet(range(u0, u1, n), [y0, y1], (u, y) => [u * lerp(sideX(y, -2.41), topX(-2.41), 0.5), y, zF(u) - off], col, r, m, true);
  P.push(face(-0.62, 0.62, 0.70, 0.94, 0.016, [0.01, 0.011, 0.012], 0.6, 0.2));
  for (const y of [0.735, 0.795, 0.855, 0.915]) P.push(face(-0.6, 0.6, y - 0.012, y + 0.012, 0.03, [0.2, 0.205, 0.21], 0.25, 0.85));
  P.push(box(0.2, 0.075, 0.02, T(0, 0.825, -2.63), [0.45, 0.46, 0.47], 0.2, 0.95));
  for (const s of [-1, 1]) {
    const a = s < 0 ? -0.97 : 0.64;
    P.push(face(a, a + 0.33, 0.765, 0.93, 0.018, [0.02, 0.022, 0.025], 0.12, 0.3, 6));
    // the lamp: a bright bowl, a second one for the high beam, an amber corner, bars pressed into the glass
    P.push(face(a + 0.03, a + 0.3, 0.785, 0.91, 0.022, [0.30, 0.31, 0.33], 0.16, 0.85, 6));
    const am = s < 0 ? a + 0.03 : a + 0.255;
    P.push(face(am, am + 0.045, 0.785, 0.91, 0.03, [0.62, 0.24, 0.03], 0.1, 0.1, 2));
    if (D >= 1) for (const [q, rr] of [[0.115, 0.054], [0.215, 0.045]] as const) {
      const u = s < 0 ? a + 0.33 - q : a + q;
      const X = u * topX(-2.41);
      const tilt = Math.atan2(zF(u + 0.02) - zF(u - 0.02), 0.04 * topX(-2.41));
      const M = T(X, 0.848, zF(u) - 0.03, 0, -tilt, 0);
      const ring = (r0: number, r1: number, z0: number, z1: number, c: C3, ro: number, me: number) => {
        const g = new THREE.LatheGeometry([new THREE.Vector2(r0, z0), new THREE.Vector2(r1, z1)], 18);
        g.rotateX(-Math.PI / 2);
        g.applyMatrix4(M);
        for (const flip of [false, true]) {
          const h = g.clone();
          if (flip) {
            const ix = h.index!.array as Uint16Array;
            for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
            h.computeVertexNormals();
          }
          P.push(finish(h, c, ro, me));
        }
      };
      ring(rr, rr * 0.86, 0.012, 0.010, [0.55, 0.56, 0.58], 0.12, 0.95);
      ring(rr * 0.86, rr * 0.30, 0.010, -0.012, [0.82, 0.84, 0.88], 0.08, 0.9);
      ring(rr * 0.30, 0.0005, -0.004, 0.006, [0.92, 0.93, 0.90], 0.2, 0.0);
    }
    P.push(finish(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16).applyMatrix4(T(s * 0.62, 0.55, -2.69, Math.PI / 2)), [0.75, 0.78, 0.8], 0.1, 0.4));
  }
  // bumpers wrap around the corners
  const bumper = (front: boolean) => {
    const prof: Array<[number, number]> = [[0.02, 0.43], [0.13, 0.45], [0.15, 0.56], [0.13, 0.665], [0.0, 0.685]];
    const col: C3 | typeof PAINT = front ? PAINT : BLACK;
    P.push(sheet(range(-1, 1, Math.round(18 * D)), range(0, prof.length - 1, prof.length - 1), (u, i) => {
      const [o, y] = prof[Math.round(i)];
      const w = 0.9 + o * 0.35 * Math.abs(u);
      return front ? [u * w, y, zF(u) - o + 0.32 * Math.pow(Math.abs(u), 14)] : [u * (w - 0.02), lerp(0.55, 0.74, (y - 0.43) / 0.255), 2.5 + o * 0.9 - 0.25 * Math.pow(Math.abs(u), 14)];
    }, col, front ? 0.3 : 0.7, 0.1, front));
  };
  bumper(true);
  bumper(false);
  P.push(face(-0.5, 0.5, 0.46, 0.6, 0.158, [0.012, 0.013, 0.014], 0.7, 0.1));
  // tailgate, lamps; the shared taxi is open at the back
  if (type !== 1) P.push(sheet(U, range(0, 1, 4), (u, v) => [u * 0.86, lerp(0.64, shoulder(2.5), v), 2.5 + 0.012 * Math.sin(v * Math.PI)], PAINT, 0.26, 0.12));
  if (type !== 1) P.push(box(1.3, 0.26, 0.024, T(0, 0.945, 2.518), PAINT, 0.3, 0.12, 0.01), box(0.24, 0.05, 0.03, T(0, 1.02, 2.535), BLACK, 0.5, 0.2, 0.008), box(0.42, 0.018, 0.03, T(0, 0.825, 2.54), BLACK, 0.5, 0.2, 0.006));
  if (type !== 1) plate(P, T(0, 0.745, 2.535), 0.36, 0.135, D);
  plate(P, T(0, 0.55, -2.752, 0, Math.PI, 0), 0.34, 0.125, D);
  for (const s of [-1, 1]) P.push(box(0.1, 0.32, 0.07, T(s * 0.845, 0.94, 2.485), [0.36, 0.008, 0.007], 0.1, 0.05, 0.02), box(0.085, 0.06, 0.075, T(s * 0.845, 0.835, 2.488), [0.62, 0.62, 0.60], 0.1, 0.1, 0.02), box(0.085, 0.06, 0.075, T(s * 0.845, 1.05, 2.488), [0.60, 0.20, 0.02], 0.1, 0.05, 0.02));
  if (D >= 1) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) P.push(box(0.088, 0.004, 0.004, T(s * 0.845, 0.80 + i * 0.034, 2.527), [0.10, 0.006, 0.005], 0.3, 0));
  // bed interior
  const bz0 = 1.02;
  const bz1 = 2.45;
  P.push(box(1.62, 0.04, bz1 - bz0, T(0, 0.72, (bz0 + bz1) / 2), BLACK, 0.85, 0.1));
  for (let i = -6; i <= 6; i++) P.push(box(0.05, 0.016, bz1 - bz0 - 0.04, T(i * 0.118, 0.745, (bz0 + bz1) / 2), [0.026, 0.027, 0.028], 0.8, 0.1));
  for (const s of [-1, 1]) {
    P.push(box(0.03, 0.46, bz1 - bz0, T(s * 0.8, 0.94, (bz0 + bz1) / 2), [0.03, 0.031, 0.032], 0.8, 0.1));
    P.push(box(0.14, 0.03, bz1 - bz0 + 0.06, T(s * 0.85, shoulder(1.8) + 0.004, (bz0 + bz1) / 2 + 0.01), BLACK, 0.7, 0.1, 0.01));
    P.push(box(0.2, 0.3, 0.78, T(s * 0.72, 0.87, S.axR), [0.028, 0.029, 0.03], 0.8, 0.1, 0.05));
  }
  P.push(box(1.66, 0.46, 0.04, T(0, 0.94, bz0), PAINT, 0.3, 0.1));
  if (type !== 1) P.push(box(1.66, 0.44, 0.03, T(0, 0.94, bz1 + 0.01), [0.03, 0.031, 0.032], 0.8, 0.1), box(1.66, 0.03, 0.07, T(0, shoulder(2.45) + 0.004, 2.47), BLACK, 0.7, 0.1, 0.01));
  // greenhouse: rounded loft leaning in toward the roof
  const E = 0.42;
  const pw = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), E);
  const loft = (a: number, h: number, off = 0): C3 => {
    const e = Math.pow(h, 1.12);
    const hw = lerp(0.845, 0.665, e) + off;
    const f = lerp(-1.1, -0.36, h) - off;
    const b = lerp(1.0, 0.82, e) + off;
    return [hw * pw(Math.cos(a)), 1.1 + h * 0.67 + 0.012 * Math.sin(h * Math.PI), (f + b) / 2 + ((b - f) / 2) * pw(Math.sin(a))];
  };
  const ring = range(-Math.PI, Math.PI, Math.round(72 * D));
  P.push(sheet(ring, range(0, 1, 6), (a, h) => loft(a, h), [0.012, 0.016, 0.018], 0.05, 0.0, true));
  const band = (a0: number, a1: number, h0: number, h1: number, col: C3 | typeof PAINT = PAINT, off = 0.014, n = 8) => P.push(sheet(range(a0, a1, n), range(h0, h1, 6), (a, h) => loft(a, h, off), col, 0.24, 0.12, true));
  for (const [a0, a1] of [[0.62, 1.02], [Math.PI - 1.02, Math.PI - 0.62], [-1.0, -0.66], [-Math.PI + 0.66, -Math.PI + 1.0]]) band(a0, a1, 0, 1);
  for (const c of [0, Math.PI]) band(c - 0.0016, c + 0.0016, 0, 1, BLACK, 0.012, 4);
  band(-Math.PI, Math.PI, 0, 0.05, BLACK, 0.016, Math.round(72 * D));
  band(-Math.PI, Math.PI, 0.9, 1, PAINT, 0.016, Math.round(72 * D));
  P.push(sheet(ring, [0, 0.35, 0.65, 0.88, 1], (a, r) => {
    const e = loft(a, 1, 0.016);
    const c: C3 = [0, 1.77, 0.23];
    return [lerp(c[0], e[0], r), e[1] + 0.05 * (1 - r * r * r), lerp(c[2], e[2], r)];
  }, PAINT, 0.24, 0.12, false));
  if (D >= 1) {
    const LINE: C3 = [0.02, 0.02, 0.02]; // wider and paler than the gap really is, or it breaks into dots a few steps away
    const hoodY = (u: number, z: number) => shoulder(z) + 0.06 * (1 - u * u) + 0.014 * sm(0.62, 0.5, Math.abs(u)) + 0.0025;
    for (const s of [-1, 1]) {
      P.push(sheet([-0.011, 0.011], range(-2.36, -1.09, 12), (o, z) => [s * 0.88 * topX(z) + o, hoodY(0.88, z) + 0.009, z], LINE, 0.9, 0, true));
      // wipers parked at the foot of the windscreen
      const [x0, x1] = s < 0 ? [-0.62, -0.06] : [0.05, 0.6];
      P.push(tube([[x0, 1.155, -1.075], [(x0 + x1) / 2, 1.175, -1.085], [x1, 1.165, -1.07]], 0.007, BLACK, 0.7, 0, 6));
    }
    P.push(sheet(range(-0.88, 0.88, 14), [-0.016, 0.016], (u, o) => [u * topX(-2.38), hoodY(u, zF(u) + 0.14) + 0.009, zF(u) + 0.14 + o], LINE, 0.9, 0, true));
    P.push(sheet(range(-0.9, 0.9, 14), [-1.105, -1.075], (u, z) => [u * topX(z), hoodY(u, z), z], [0.012, 0.012, 0.013], 0.85, 0, true));
  }
  // door shut lines, handles, mirrors, side steps, arch trims
  for (const s of [-1, 1]) {
    for (const z of [-1.02, -0.05, 0.93]) P.push(sheet([z - 0.005, z + 0.005], range(Math.max(0.47, bottom(z) + 0.01), shoulder(z) - 0.004, 8), (q, y) => [s * (sideX(y, q) + 0.0025), y, q], [0.004, 0.004, 0.004], 0.9, 0, s > 0));
    P.push(sheet(range(-1.02, 0.93, 14), [0.476, 0.484], (q, y) => [s * (sideX(y, q) + 0.0025), y, q], [0.004, 0.004, 0.004], 0.9, 0, s > 0));
    for (const z of [-0.2, 0.75]) P.push(box(0.03, 0.028, 0.17, T(s * (sideX(1.0, z) + 0.014), 1.0, z), [0.3, 0.31, 0.32], 0.3, 0.7, 0.008));
    P.push(box(0.17, 0.15, 0.1, T(s * 1.0, 1.24, -0.88, 0, s * -0.25), PAINT, 0.3, 0.1, 0.03), box(0.14, 0.12, 0.01, T(s * 1.0, 1.24, -0.826, 0, s * -0.25), [0.5, 0.53, 0.56], 0.04, 0.9), box(0.12, 0.03, 0.04, T(s * 0.88, 1.18, -0.88), BLACK, 0.6, 0.1));
    P.push(tube([[s * 0.82, 0.42, -0.98], [s * 0.93, 0.36, -0.85], [s * 0.93, 0.36, 0.72], [s * 0.82, 0.42, 0.86]], 0.034, STEEL, 0.35, 0.8, Math.round(20 * D)));
    for (const a of [S.axF, S.axR]) {
      const g = new THREE.TorusGeometry(RA + 0.008, 0.026, 6, Math.round(26 * D), Math.PI);
      g.rotateY(Math.PI / 2);
      g.translate(s * (sideX(S.wheel + RA, a) - 0.004), S.wheel, a);
      P.push(finish(g, BLACK, 0.8, 0));
      const l = new THREE.CylinderGeometry(RA - 0.01, RA - 0.01, 0.36, Math.round(20 * D), 1, true, Math.PI / 2, Math.PI);
      l.rotateZ(Math.PI / 2);
      l.scale(-1, 1, 1);
      l.computeVertexNormals();
      l.translate(s * 0.7, S.wheel, a);
      P.push(finish(l, [0.008, 0.008, 0.008], 1, 0));
      P.push(box(0.3, 0.3, 0.02, T(s * 0.76, S.wheel - 0.02, a + RA - 0.03), [0.012, 0.012, 0.012], 0.95, 0));
    }
  }
  // chassis, axles, exhaust
  P.push(box(1.1, 0.24, 4.7, T(0, 0.54, 0), [0.01, 0.01, 0.01], 0.95, 0.1), box(1.7, 0.18, 1.9, T(0, 0.52, -0.05), [0.01, 0.01, 0.01], 0.95, 0.1));
  for (const a of [S.axF, S.axR]) P.push(finish(new THREE.CylinderGeometry(0.05, 0.05, S.track * 2, 8).applyMatrix4(T(0, S.wheel, a, 0, 0, Math.PI / 2)), [0.03, 0.03, 0.03], 0.8, 0.4));
  P.push(tube([[0.45, 0.4, 1.6], [0.5, 0.4, 2.2], [0.5, 0.39, 2.62]], 0.03, STEEL, 0.4, 0.8, 8));
  P.push(tube([[-0.86, 1.15, -0.95], [-0.9, 1.6, -1.05], [-0.92, 2.1, -0.9]], 0.004, BLACK, 0.5, 0.2, 6));
  if (plain) {
    // a plain hoop behind the cab to tie loads to
    for (const y of [1.34, 1.62]) P.push(tube([[-0.74, y, 1.1], [0.74, y, 1.1]], 0.018, BLACK, 0.4, 0.4, 2));
    P.push(tube([[-0.78, 1.12, 1.1], [-0.76, 1.6, 1.1], [-0.66, 1.76, 1.1], [0.66, 1.76, 1.1], [0.76, 1.6, 1.1], [0.78, 1.12, 1.1]], 0.026, BLACK, 0.35, 0.4, Math.round(24 * D)));
  } else if (type === 1) benches(P, D);
  else grocer(P, D);
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  g.computeBoundingSphere();
  return g;
}

/** Shared taxi: roof on posts, two padded benches face to face, a step at the back to jump on. */
function benches(P: THREE.BufferGeometry[], D: number) {
  const n = (v: number) => Math.max(3, Math.round(v * D));
  const CREAM: C3 = [0.62, 0.56, 0.42];
  const roof = (u: number, v: number, d: number): C3 => [u * 0.95, 2.13 - 0.1 * Math.pow(Math.abs(u), 3) - 0.04 * Math.pow(Math.abs(v - 0.5) * 2, 6) - d, lerp(0.84, 2.78, v)];
  P.push(sheet(range(-1, 1, n(14)), range(0, 1, n(10)), (u, v) => roof(u, v, 0), PAINT, 0.28, 0.12, true));
  P.push(sheet(range(-1, 1, n(14)), range(0, 1, 2), (u, v) => roof(u, v, 0.035), CREAM, 0.7, 0, false));
  for (const s of [-1, 1]) {
    P.push(box(0.02, 0.11, 1.94, T(s * 0.95, 2.0, 1.81), CREAM, 0.45, 0.05, 0.006), box(0.024, 0.035, 1.94, T(s * 0.952, 2.0, 1.81), [0.62, 0.05, 0.03], 0.45, 0.05));
    for (const z of [0.98, 1.72, 2.48]) P.push(tube([[s * 0.86, 1.1, z], [s * 0.88, 1.6, z], [s * 0.9, 2.02, z]], 0.02, [0.5, 0.51, 0.52], 0.2, 0.9, 4));
    for (const y of [1.36, 1.56]) P.push(tube([[s * 0.872, y, 0.98], [s * 0.872, y, 2.48]], 0.014, [0.5, 0.51, 0.52], 0.2, 0.9, 2));
    // bench with a pleated red cover
    P.push(box(0.36, 0.07, 1.36, T(s * 0.6, 1.0, 1.74), [0.3, 0.018, 0.018], 0.42, 0, 0.02), box(0.06, 0.2, 1.36, T(s * 0.83, 1.24, 1.74), [0.3, 0.018, 0.018], 0.42, 0, 0.02));
    for (let i = 0; i < 6; i++) P.push(box(0.37, 0.006, 0.012, T(s * 0.6, 1.036, 1.16 + i * 0.232), [0.12, 0.01, 0.01], 0.6, 0));
    for (const z of [1.2, 2.28]) P.push(box(0.04, 0.25, 0.04, T(s * 0.5, 0.86, z), STEEL, 0.4, 0.7));
    P.push(tube([[s * 0.3, 1.99, 0.95], [s * 0.3, 1.99, 2.7]], 0.012, [0.5, 0.51, 0.52], 0.2, 0.9, 2));
    P.push(tube([[s * 0.72, 0.48, 2.62], [s * 0.76, 1.2, 2.66], [s * 0.76, 2.03, 2.62]], 0.018, [0.5, 0.51, 0.52], 0.2, 0.9, 6));
    P.push(tube([[s * 0.72, 2.18, 0.92], [s * 0.72, 2.3, 1.0], [s * 0.72, 2.3, 2.6], [s * 0.72, 2.14, 2.7]], 0.014, STEEL, 0.4, 0.8, n(12)));
  }
  for (const z of [1.0, 1.55, 2.1, 2.6]) P.push(tube([[-0.72, 2.24, z], [0.72, 2.24, z]], 0.012, STEEL, 0.4, 0.8, 2));
  P.push(box(1.5, 0.035, 0.32, T(0, 0.46, 2.76), [0.2, 0.2, 0.2], 0.45, 0.7, 0.01), box(1.5, 0.05, 0.03, T(0, 0.49, 2.92), [0.6, 0.45, 0.03], 0.5, 0.1));
  // somebody's rice sacks and a rolled mat on the roof
  for (const [x, z, a, c] of [[-0.3, 1.3, 0.1, [0.6, 0.58, 0.5]], [0.22, 1.36, -0.2, [0.55, 0.54, 0.47]], [-0.02, 1.95, 1.5, [0.12, 0.3, 0.42]]] as Array<[number, number, number, C3]>) P.push(finish(new THREE.SphereGeometry(1, n(12), n(8)).scale(0.24, 0.11, 0.38).applyMatrix4(T(x, 2.34, z, 0, a)), c, 0.95, 0));
}
/** The greengrocer: steel racks around the bed, awnings, everything edible hung up in bags. */
function grocer(P: THREE.BufferGeometry[], D: number) {
  const n = (v: number) => Math.max(3, Math.round(v * D));
  let k = 7;
  const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  const BAR: C3 = [0.11, 0.2, 0.17];
  for (const s of [-1, 1]) {
    for (const z of [0.98, 1.74, 2.5]) P.push(box(0.035, 1.12, 0.035, T(s * 0.88, 1.64, z), BAR, 0.5, 0.4));
    for (const y of [1.36, 1.72, 2.16]) P.push(box(0.03, 0.03, 1.56, T(s * 0.88, y, 1.74), BAR, 0.5, 0.4));
    // striped awning held out on two struts
    for (let i = 0; i < 9; i++) for (const f of [false, true]) P.push(sheet([0, 1], [0, 1], (u, v) => [s * lerp(0.9, 1.34, u), 2.2 - 0.2 * u * u - (f ? 0.008 : 0), 0.94 + (i + v) * 0.178], i % 2 ? [0.62, 0.58, 0.48] : [0.1, 0.36, 0.2], 0.85, 0, s > 0 === f));
    for (const z of [1.0, 2.48]) P.push(tube([[s * 0.88, 1.8, z], [s * 1.32, 2.0, z]], 0.01, BAR, 0.5, 0.4, 2));
    // crates on the shelf along the side, heaped with one thing each
    const kinds: C3[] = [[0.6, 0.05, 0.02], [0.2, 0.36, 0.05], [0.72, 0.42, 0.03], [0.17, 0.04, 0.2], [0.34, 0.46, 0.16]];
    for (let c = 0; c < 5; c++) {
      const z = 1.13 + c * 0.305;
      P.push(box(0.3, 0.13, 0.28, T(s * 0.72, 1.2, z), c % 2 ? [0.05, 0.2, 0.42] : [0.42, 0.06, 0.04], 0.6, 0, 0.01));
      for (let i = 0; i < n(12); i++) P.push(finish(new THREE.IcosahedronGeometry(0.036 + rnd() * 0.012, 1).translate(s * (0.62 + rnd() * 0.2), 1.27 + rnd() * 0.05, z - 0.1 + rnd() * 0.2), kinds[(c + (s > 0 ? 2 : 0)) % 5].map((v) => v * (0.8 + rnd() * 0.4)) as C3, 0.4, 0));
    }
    // clear bags of vegetables on two rails
    for (const y of [1.7, 2.14]) for (let i = 0; i < 9; i++) {
      const z = 1.06 + i * 0.17;
      const r = 0.062 + rnd() * 0.022;
      const c: C3 = ([[0.16, 0.34, 0.07], [0.44, 0.5, 0.26], [0.55, 0.12, 0.05], [0.62, 0.5, 0.3], [0.1, 0.24, 0.05]] as C3[])[Math.floor(rnd() * 5)];
      P.push(finish(new THREE.SphereGeometry(1, n(9), n(7)).scale(r, r * 1.45, r).translate(s * (0.95 + rnd() * 0.03), y - 0.17, z), c, 0.22, 0));
      P.push(finish(new THREE.ConeGeometry(r * 0.5, 0.09, 6, 1, true).translate(s * 0.95, y - 0.045, z), [0.6, 0.62, 0.6], 0.25, 0));
    }
  }
  for (const f of [false, true]) P.push(sheet(range(-1, 1, 6), [0.9, 2.58], (u, z) => [u * 0.92, 2.24 - 0.05 * u * u - (f ? 0.012 : 0), z], f ? [0.5, 0.5, 0.46] : PAINT, 0.5, 0.1, !f));
  for (const z of [0.98, 2.5]) P.push(box(1.76, 0.03, 0.03, T(0, 2.16, z), BAR, 0.5, 0.4));
  // greens, a bunch of bananas, foam boxes with fish on ice, brooms at the back
  for (let i = 0; i < 7; i++) P.push(finish(new THREE.ConeGeometry(0.09, 0.3, n(8)).applyMatrix4(T(-0.4 + i * 0.13, 1.06, 1.14 + (i % 2) * 0.08, 2.9 + rnd() * 0.4, rnd() * 6)), [0.1 + rnd() * 0.06, 0.3 + rnd() * 0.1, 0.05], 0.7, 0));
  for (let i = 0; i < 12; i++) P.push(tube([[0.1 + (i % 6) * 0.035, 1.92 - (i > 5 ? 0.13 : 0), 2.44], [0.09 + (i % 6) * 0.037, 1.85 - (i > 5 ? 0.13 : 0), 2.52], [0.1 + (i % 6) * 0.035, 1.76 - (i > 5 ? 0.13 : 0), 2.5]], 0.017, [0.72, 0.5, 0.05], 0.55, 0, 4));
  for (const [x, z] of [[-0.2, 1.75], [0.22, 1.72]]) P.push(box(0.4, 0.3, 0.56, T(x, 0.9, z), [0.78, 0.78, 0.76], 0.8, 0, 0.02), box(0.42, 0.05, 0.58, T(x, 1.07, z), [0.8, 0.8, 0.78], 0.8, 0, 0.015));
  for (let i = 0; i < 3; i++) P.push(tube([[-0.6 + i * 0.07, 1.2, 2.56], [-0.62 + i * 0.08, 2.1, 2.52]], 0.012, [0.5, 0.36, 0.17], 0.7, 0, 2), finish(new THREE.ConeGeometry(0.07, 0.3, 7).applyMatrix4(T(-0.6 + i * 0.07, 1.15, 2.57)), [0.42, 0.3, 0.12], 0.95, 0));
  // spring scale and the loudspeaker that plays the tune
  P.push(finish(new THREE.CylinderGeometry(0.08, 0.08, 0.05, n(16)).applyMatrix4(T(-0.12, 1.96, 2.55, Math.PI / 2)), [0.12, 0.3, 0.18], 0.4, 0.3), finish(new THREE.CylinderGeometry(0.068, 0.068, 0.055, n(16)).applyMatrix4(T(-0.12, 1.96, 2.556, Math.PI / 2)), [0.8, 0.8, 0.76], 0.4, 0));
  P.push(finish(new THREE.CylinderGeometry(0.15, 0.13, 0.03, n(18)).translate(-0.12, 1.6, 2.55), [0.55, 0.56, 0.57], 0.3, 0.9), tube([[-0.12, 1.88, 2.55], [-0.12, 1.62, 2.55]], 0.005, STEEL, 0.4, 0.8, 2));
  for (const f of [false, true]) P.push(sheet(range(-Math.PI, Math.PI, n(18)), range(0, 1, 6), (a, v) => {
    const r = 0.045 + 0.15 * Math.pow(v, 2.4) - (f ? 0.006 : 0);
    return [0.3 + Math.cos(a) * r, 2.0 + Math.sin(a) * r, 0.0 - v * 0.34];
  }, f ? [0.3, 0.3, 0.31] : [0.52, 0.53, 0.54], 0.45, 0.4, !f));
  P.push(finish(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12).applyMatrix4(T(0.3, 2.0, 0.06, Math.PI / 2)), [0.3, 0.3, 0.31], 0.5, 0.4), box(0.05, 0.14, 0.05, T(0.3, 1.87, 0.0), BLACK, 0.6, 0.2));
}
interface BarSpec {
  /** Steering stem pivot in vehicle-body coordinates */
  pivot: C3;
  /** Steering stem rake tilt around +X (radians, tilting +Y toward +Z) */
  rake: number;
  /** Right (+1) grip position in bar-local coordinates (pre-rotated by -rake; negate x for left -1) */
  gripLocal: C3;
}
function makeBarSpec(pivot: C3, rake: number, rightGripBody: C3): BarSpec {
  const dx = rightGripBody[0] - pivot[0];
  const dy = rightGripBody[1] - pivot[1];
  const dz = rightGripBody[2] - pivot[2];
  const co = Math.cos(rake);
  const si = Math.sin(rake);
  return {
    pivot,
    rake,
    gripLocal: [dx, dy * co + dz * si, -dy * si + dz * co],
  };
}
const BAR_SPEC: Partial<Record<number, BarSpec>> = {
  // Sidecar (type 2): bike centre line X = 0.4, grip at (0.4 ± 0.29, 1.055, -0.325)
  2: makeBarSpec([0.4, 0.96, -0.49], Math.atan2(0.25, 0.67), [0.69, 1.055, -0.325]),
  // Tuk-tuk (type 4): centre line X = 0, grip at (±0.285, 1.006, -0.627)
  4: makeBarSpec([0, 0.98, -0.80], Math.atan2(0.20, 0.53), [0.285, 1.006, -0.627]),
  // Motorcycle (type 5): centre line X = 0, grip at (±0.29, 1.055, -0.325)
  5: makeBarSpec([0, 0.96, -0.49], Math.atan2(0.25, 0.67), [0.29, 1.055, -0.325]),
};

function finishBars(P: THREE.BufferGeometry[], spec: BarSpec): THREE.BufferGeometry {
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  g.translate(-spec.pivot[0], -spec.pivot[1], -spec.pivot[2]);
  g.rotateX(-spec.rake);
  // offset +1 in Y so carMaterial's height-based mud splash treats upper bars/mirrors as clean (compensated by child mesh y = -1)
  g.translate(0, 1, 0);
  g.computeBoundingSphere();
  return g;
}

/** Pivoting front fork, mudguard, steering column, handlebars and dash pod for the tuk-tuk. */
function tukBars(type: number, D: number): THREE.BufferGeometry {
  const S = VEHICLES[type];
  const P: THREE.BufferGeometry[] = [];
  const n = (v: number) => Math.max(3, Math.round(v * D));
  const CHROME: C3 = [0.55, 0.56, 0.57];
  for (const s of [-1, 1]) P.push(tube([[s * 0.07, S.wheel, S.axF], [s * 0.07, 0.5, -1.06], [s * 0.05, 0.62, -0.98]], 0.02, CHROME, 0.2, 0.9, n(6)));
  for (const f of [false, true]) P.push(sheet(range(-1, 1, 4), range(0.2, 2.6, n(14)), (u, a) => [u * 0.075, S.wheel + Math.sin(a) * (S.wheel + 0.045 - 0.02 * u * u - (f ? 0.006 : 0)), S.axF - Math.cos(a) * (S.wheel + 0.045 - 0.02 * u * u - (f ? 0.006 : 0))], PAINT, 0.3, 0.1, f));
  P.push(tube([[0, 0.45, -1.0], [0, 0.98, -0.8]], 0.024, BLACK, 0.5, 0.4, 3), tube([[-0.31, 1.0, -0.6], [-0.18, 1.03, -0.74], [0.18, 1.03, -0.74], [0.31, 1.0, -0.6]], 0.013, CHROME, 0.2, 0.9, n(12)));
  P.push(box(0.2, 0.1, 0.08, T(0, 1.0, -0.86, 0.4), BLACK, 0.4, 0.1, 0.02), box(0.1, 0.05, 0.004, T(0, 1.02, -0.815, 0.4), [0.5, 0.53, 0.5], 0.2, 0.1));
  return finishBars(P, BAR_SPEC[type]!);
}

/** Three-wheeled taxi: blunt nose, canvas-lined roof on bent tube, a wide bench for two at the back. */
function tukBody(type: number, D: number): THREE.BufferGeometry {
  const S = VEHICLES[type];
  const P: THREE.BufferGeometry[] = [];
  const n = (v: number) => Math.max(3, Math.round(v * D));
  const CHROME: C3 = [0.55, 0.56, 0.57];
  const GOLD: C3 = [0.72, 0.47, 0.04];
  const VINYL: C3 = [0.06, 0.012, 0.014];
  const both = (us: number[], vs: number[], f: (u: number, v: number) => C3, c: C3 | typeof PAINT, inner: C3, r = 0.26) => P.push(sheet(us, vs, f, c, r, 0.12, false), sheet(us, vs, f, inner, 0.8, 0.05, true));
  // floor pan and the frame under it
  P.push(box(1.12, 0.05, 2.2, T(0, 0.27, 0.22), [0.05, 0.05, 0.05], 0.9, 0.1), box(0.5, 0.1, 2.3, T(0, 0.2, 0.15), [0.02, 0.02, 0.02], 0.8, 0.3));
  for (let i = -4; i <= 4; i++) P.push(box(0.03, 0.012, 1.0, T(i * 0.11, 0.302, -0.3), [0.16, 0.16, 0.16], 0.5, 0.7));
  // nose: a curved shield, low splash panel, one stripe
  const nose = (u: number, y: number, d = 0): C3 => [u * lerp(0.4, 0.54, sm(0.3, 0.9, y)), y, -1.02 - 0.13 * sm(0.2, 0.75, y) + 0.24 * Math.pow(Math.abs(u), 2.6) - d];
  both(range(-1, 1, n(18)), range(0.36, 0.98, n(8)), (u, y) => nose(u, y), PAINT, [0.03, 0.03, 0.03]);
  P.push(sheet(range(-1, 1, n(18)), [0.6, 0.64], (u, y) => nose(u, y, 0.006), GOLD, 0.4, 0.1), sheet(range(-1, 1, n(18)), [0.95, 0.985], (u, y) => nose(u, y, 0.01), CHROME, 0.2, 0.9));
  const lamp = (x: number, y: number, z: number, r: number, c: C3) => P.push(finish(new THREE.CylinderGeometry(r * 1.16, r, 0.07, n(18)).applyMatrix4(T(x, y, z, Math.PI / 2)), CHROME, 0.15, 0.9), finish(new THREE.SphereGeometry(r, n(14), n(8), 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1).applyMatrix4(T(x, y, z - 0.034, -Math.PI / 2)), c, 0.08, 0.3));
  for (const s of [-1, 1]) lamp(s * 0.26, 0.77, -1.16, 0.075, [0.82, 0.84, 0.86]), lamp(s * 0.4, 0.77, -1.08, 0.036, [0.75, 0.3, 0.02]);
  // screen frame and roof
  P.push(tube([[-0.52, 0.95, -0.94], [-0.53, 1.5, -0.8], [-0.44, 1.68, -0.74], [0.44, 1.68, -0.74], [0.53, 1.5, -0.8], [0.52, 0.95, -0.94]], 0.02, CHROME, 0.2, 0.9, n(26)));
  P.push(tube([[-0.2, 1.0, -0.95], [0.12, 1.3, -0.87]], 0.006, BLACK, 0.5, 0.3, 2));
  const roof = (u: number, v: number): C3 => [u * 0.68, 1.82 - 0.1 * Math.pow(Math.abs(u), 3) - 0.05 * Math.pow(Math.abs(v - 0.55) * 1.9, 4), lerp(-0.98, 1.44, v)];
  P.push(sheet(range(-1, 1, n(14)), range(0, 1, n(14)), roof, PAINT, 0.34, 0.08, true), sheet(range(-1, 1, n(14)), range(0, 1, n(6)), (u, v) => {
    const p = roof(u, v);
    return [p[0] * 0.985, p[1] - 0.03, p[2]];
  }, [0.3, 0.05, 0.05], 0.8, 0, false));
  for (const s of [-1, 1]) {
    // scalloped canvas edge
    for (let i = 0; i < 12; i++) for (const f of [false, true]) P.push(sheet(range(0, 1, 4), [0, 1], (u, v) => [s * 0.682, 1.715 - v * (0.07 + 0.045 * Math.sin(u * Math.PI)), -0.94 + (i + u) * 0.196], i % 2 ? GOLD : [0.7, 0.66, 0.55], 0.8, 0, s > 0 === f));
    for (const [z0, z1, y0] of [[0.18, 0.2, 0.3], [1.32, 1.34, 0.8]]) P.push(tube([[s * 0.6, y0, z0], [s * 0.63, 1.2, z0], [s * 0.62, 1.72, z1]], 0.018, CHROME, 0.2, 0.9, n(6)));
    // side of the tub with its wheel arch
    const top = 0.76;
    both(range(0.24, 1.4, n(26)), range(0, 1, n(6)), (z, v) => {
      const d = Math.abs(z - S.axR);
      const y0 = Math.max(0.3, d < 0.33 ? S.wheel + Math.sqrt(0.33 * 0.33 - d * d) : 0.3);
      return [s * (0.62 + 0.03 * Math.sin(v * Math.PI)), lerp(y0, top + 0.1 * sm(0.7, 1.2, z), v), z];
    }, PAINT, [0.05, 0.05, 0.05]);
    P.push(sheet(range(0.24, 1.4, n(10)), [0.685, 0.72], (z, y) => [s * 0.655, y + 0.09 * sm(0.7, 1.2, z), z], GOLD, 0.4, 0.1, s > 0), sheet(range(0.24, 1.4, n(10)), [0.685, 0.72], (z, y) => [s * 0.655, y + 0.09 * sm(0.7, 1.2, z), z], GOLD, 0.4, 0.1, s < 0));
    P.push(tube([[s * 0.62, 0.78, 0.26], [s * 0.64, 1.02, 0.34], [s * 0.64, 1.04, 1.2], [s * 0.62, 0.9, 1.34]], 0.014, CHROME, 0.2, 0.9, n(12)));
    P.push(box(0.09, 0.12, 0.04, T(s * 0.52, 0.66, 1.42), [0.42, 0.012, 0.01], 0.12, 0.1, 0.012), box(0.09, 0.05, 0.04, T(s * 0.52, 0.56, 1.42), [0.75, 0.3, 0.03], 0.12, 0.1, 0.01));
    P.push(tube([[s * 0.5, 0.96, -0.98], [s * 0.66, 1.06, -0.96]], 0.007, BLACK, 0.5, 0.3, 2), box(0.12, 0.09, 0.02, T(s * 0.7, 1.1, -0.95, 0, s * -0.2), BLACK, 0.4, 0.2, 0.01), box(0.1, 0.07, 0.004, T(s * 0.7, 1.1, -0.938, 0, s * -0.2), [0.5, 0.53, 0.56], 0.04, 0.9));
  }
  both(range(-1, 1, n(12)), range(0, 1, n(6)), (u, v) => [u * 0.63, lerp(0.34, 0.86, v), 1.4 + 0.02 * Math.sin(v * Math.PI) - 0.03 * Math.pow(Math.abs(u), 6)], PAINT, [0.05, 0.05, 0.05]);
  plate(P, T(0, 0.52, 1.428), 0.34, 0.13, D);
  P.push(tube([[-0.6, 0.33, 1.42], [-0.5, 0.33, 1.52], [0.5, 0.33, 1.52], [0.6, 0.33, 1.42]], 0.022, CHROME, 0.2, 0.9, n(12)));
  // driver's stool over the engine box, bench with a pleated back
  P.push(box(0.46, 0.2, 0.42, T(0, 0.41, -0.1), [0.035, 0.035, 0.035], 0.7, 0.2, 0.02), box(0.44, 0.08, 0.4, T(0, 0.55, -0.1), VINYL, 0.4, 0, 0.03));
  P.push(box(1.16, 0.26, 0.44, T(0, 0.43, 0.92), [0.035, 0.035, 0.035], 0.7, 0.2), box(1.14, 0.1, 0.5, T(0, 0.61, 0.9), [0.34, 0.03, 0.03], 0.42, 0, 0.035));
  for (let i = 0; i < 7; i++) P.push(box(0.155, 0.5, 0.09, T(-0.486 + i * 0.162, 0.9, 1.24, 0.12), [0.34, 0.03, 0.03], 0.42, 0, 0.035));
  for (const x of [-0.42, 0.42]) P.push(tube([[x, 0.98, 0.32], [x * 1.1, 1.7, 0.3]], 0.009, CHROME, 0.2, 0.9, 2));
  P.push(finish(new THREE.CylinderGeometry(0.035, 0.035, S.track * 2, 8).applyMatrix4(T(0, S.wheel, S.axR, 0, 0, Math.PI / 2)), [0.03, 0.03, 0.03], 0.8, 0.4), tube([[0.2, 0.2, 0.3], [0.25, 0.18, 1.0], [0.25, 0.2, 1.5]], 0.022, STEEL, 0.4, 0.8, 6));
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  g.computeBoundingSphere();
  return g;
}

/** Pivoting front fork, front fender, headlight cowl, handlebars, grips, levers and mirrors for motorcycle & sidecar. */
function salengBars(type: number, D: number): THREE.BufferGeometry {
  const S = VEHICLES[type];
  const P: THREE.BufferGeometry[] = [];
  const X = S.bike ? 0 : 0.4;
  const n = (v: number) => Math.max(4, Math.round(v * D));
  const cyl = (r0: number, r1: number, h: number, m: THREE.Matrix4, col: C3 | typeof PAINT, ro: number, me: number, k = 16) => P.push(finish(new THREE.CylinderGeometry(r0, r1, h, n(k)).applyMatrix4(m), col, ro, me));
  const CHROME: C3 = [0.55, 0.56, 0.57];
  const ALU: C3 = [0.24, 0.245, 0.25];
  for (const s of [-1, 1]) {
    P.push(tube([[X + s * 0.075, S.wheel, S.axF], [X + s * 0.075, 0.55, -0.64], [X + s * 0.07, 0.94, -0.5]], 0.021, CHROME, 0.18, 0.9, n(8)));
    P.push(tube([[X + s * 0.075, S.wheel + 0.02, S.axF - 0.01], [X + s * 0.075, 0.5, -0.665]], 0.029, ALU, 0.35, 0.7, 4));
  }
  for (const f of [false, true]) P.push(sheet(range(-1, 1, n(6)), range(0.35, 2.55, n(14)), (u, a) => [X + u * 0.075, S.wheel + Math.sin(a) * (S.wheel + 0.05 - 0.028 * u * u + (f ? -0.006 : 0)), S.axF - Math.cos(a) * (S.wheel + 0.05 - 0.028 * u * u + (f ? -0.006 : 0))], PAINT, 0.26, 0.1, f));
  P.push(box(0.24, 0.17, 0.2, T(X, 1.0, -0.5, 0.18), PAINT, 0.22, 0.12, 0.055));
  cyl(0.078, 0.078, 0.03, T(X, 1.0, -0.605, Math.PI / 2 + 0.12), CHROME, 0.12, 0.9, 20);
  cyl(0.068, 0.068, 0.034, T(X, 1.0, -0.609, Math.PI / 2 + 0.12), [0.85, 0.87, 0.9], 0.05, 0.3, 20);
  for (const s of [-1, 1]) P.push(box(0.085, 0.045, 0.03, T(X + s * 0.17, 0.99, -0.57, 0, s * -0.3), [0.75, 0.3, 0.03], 0.15, 0.1, 0.012));
  P.push(box(0.17, 0.03, 0.1, T(X, 1.09, -0.45, -0.5), [0.01, 0.01, 0.012], 0.1, 0.1, 0.01));
  P.push(tube([[X - 0.34, 1.05, -0.3], [X - 0.2, 1.07, -0.38], [X, 1.05, -0.46], [X + 0.2, 1.07, -0.38], [X + 0.34, 1.05, -0.3]], 0.0125, CHROME, 0.2, 0.9, n(20)));
  for (const s of [-1, 1]) {
    cyl(0.019, 0.019, 0.12, T(X + s * 0.29, 1.055, -0.325, 0, s * -0.5, Math.PI / 2), BLACK, 0.85, 0, 10);
    P.push(tube([[X + s * 0.2, 1.065, -0.41], [X + s * 0.31, 1.045, -0.37]], 0.005, CHROME, 0.2, 0.9, 3));
    P.push(tube([[X + s * 0.19, 1.07, -0.38], [X + s * 0.25, 1.2, -0.4], [X + s * 0.31, 1.27, -0.38]], 0.006, BLACK, 0.4, 0.4, 6));
    P.push(box(0.11, 0.075, 0.018, T(X + s * 0.33, 1.3, -0.37, 0.1, s * -0.15), BLACK, 0.4, 0.2, 0.008), box(0.094, 0.06, 0.004, T(X + s * 0.33, 1.3, -0.359, 0.1, s * -0.15), [0.5, 0.53, 0.56], 0.04, 0.9));
  }
  return finishBars(P, BAR_SPEC[type]!);
}

/** Underbone motorcycle welded to a steel sidecar tray, the everyday delivery rig of a Thai market. */
function salengBody(type: number, D: number): THREE.BufferGeometry {
  const S = VEHICLES[type];
  const P: THREE.BufferGeometry[] = [];
  const X = S.bike ? 0 : 0.4; // the bike's centre line
  const n = (v: number) => Math.max(4, Math.round(v * D));
  const cyl = (r0: number, r1: number, h: number, m: THREE.Matrix4, col: C3 | typeof PAINT, ro: number, me: number, k = 16) => P.push(finish(new THREE.CylinderGeometry(r0, r1, h, n(k)).applyMatrix4(m), col, ro, me));
  const CHROME: C3 = [0.55, 0.56, 0.57];
  const ALU: C3 = [0.24, 0.245, 0.25];
  // rear fender
  for (const f of [false, true]) P.push(sheet(range(-1, 1, n(6)), range(0.9, 3.0, n(14)), (u, a) => [X + u * 0.085, S.wheel + Math.sin(a) * (S.wheel + 0.06 - 0.028 * u * u + (f ? -0.006 : 0)), S.axR - Math.cos(a) * (S.wheel + 0.06 - 0.028 * u * u + (f ? -0.006 : 0))], BLACK, 0.26, 0.1, f));
  // leg shield sweeps down from the headstock
  for (const f of [false, true]) P.push(sheet(range(-1, 1, n(12)), range(0, 1, n(12)), (u, v) => {
    const w = lerp(0.12, 0.27, sm(0, 0.35, v)) * (1 - 0.42 * sm(0.55, 1, v));
    return [X + u * w, lerp(0.95, 0.3, v), lerp(-0.47, -0.3, Math.pow(v, 0.8)) + 0.12 * u * u + (f ? 0.012 : 0)];
  }, PAINT, 0.22, 0.12, f));
  // --- spine, seat, tail
  P.push(sheet(range(-Math.PI, Math.PI, n(16)), range(0, 1, n(10)), (a, v) => [X + Math.cos(a) * lerp(0.075, 0.1, v), lerp(0.62, 0.56, Math.sin(v * Math.PI)) + 0.06 * v + Math.sin(a) * 0.085, lerp(-0.38, 0.1, v)], PAINT, 0.24, 0.12, true));
  for (const s of [-1, 1]) for (const f of [false, true]) P.push(sheet(range(0, 1, n(14)), range(0, 1, 5), (u, v) => {
    const top = 0.74 + 0.05 * u;
    return [X + s * (lerp(0.12, 0.075, u * u) + 0.02 * Math.sin(v * Math.PI) - (f ? 0.008 : 0)), lerp(lerp(0.44, 0.66, sm(0, 0.8, u)), top, v), lerp(-0.02, 0.86, u)];
  }, PAINT, 0.24, 0.12, s > 0 !== f));
  P.push(sheet(range(-1, 1, n(10)), range(0, 1, n(16)), (u, v) => [X + u * lerp(0.095, 0.125, sm(0, 0.5, v)) * (1 - 0.25 * sm(0.85, 1, v)), 0.76 + 0.045 * sm(0, 0.12, v) * (1 - Math.pow(Math.abs(u), 3)) + 0.045 * sm(0.45, 0.6, v) - 0.03 * sm(0.9, 1, v), lerp(-0.04, 0.82, v)], [0.018, 0.018, 0.02], 0.72, 0, true));
  for (const s of [-1, 1]) P.push(sheet(range(0, 1, n(16)), [0, 1], (v, y) => [X + s * lerp(0.095, 0.125, sm(0, 0.5, v)) * (1 - 0.25 * sm(0.85, 1, v)), lerp(0.7, 0.76 + 0.045 * sm(0.45, 0.6, v) - 0.03 * sm(0.9, 1, v), y), lerp(-0.04, 0.82, v)], [0.018, 0.018, 0.02], 0.72, 0, s > 0));
  P.push(box(0.13, 0.07, 0.04, T(X, 0.76, 0.875, -0.25), [0.42, 0.012, 0.01], 0.12, 0.1, 0.015));
  plate(P, T(X, 0.58, 0.95, -0.2), 0.17, 0.115, D);
  P.push(tube([[X - 0.1, 0.8, 0.55], [X - 0.11, 0.87, 0.75], [X - 0.08, 0.87, 0.93], [X + 0.08, 0.87, 0.93], [X + 0.11, 0.87, 0.75], [X + 0.1, 0.8, 0.55]], 0.011, CHROME, 0.2, 0.9, n(18)));
  // --- engine and running gear
  P.push(box(0.2, 0.17, 0.27, T(X, 0.35, 0.02), ALU, 0.45, 0.6, 0.03));
  cyl(0.075, 0.075, 0.24, T(X, 0.35, 0.03, 0, 0, Math.PI / 2), [0.3, 0.305, 0.31], 0.35, 0.7, 18);
  for (let i = 0; i < 5; i++) P.push(box(0.15, 0.15, 0.014, T(X, 0.385, -0.13 - i * 0.026, 0.12), ALU, 0.5, 0.6));
  P.push(tube([[X + 0.02, 0.34, -0.24], [X + 0.05, 0.22, -0.18], [X + 0.12, 0.2, 0.1], [X + 0.14, 0.24, 0.35]], 0.016, CHROME, 0.25, 0.9, n(14)));
  cyl(0.05, 0.036, 0.46, T(X + 0.145, 0.3, 0.6, Math.PI / 2 - 0.16), CHROME, 0.22, 0.85, 14);
  P.push(box(0.022, 0.1, 0.5, T(X - 0.1, 0.32, 0.36, -0.03), BLACK, 0.4, 0.2, 0.01));
  for (const s of [-1, 1]) {
    P.push(tube([[X + s * 0.09, 0.33, 0.14], [X + s * 0.09, S.wheel, S.axR]], 0.018, BLACK, 0.5, 0.3, 3));
    cyl(0.028, 0.028, 0.25, T(X + s * 0.1, 0.46, 0.53, 0.32), [0.4, 0.05, 0.03], 0.4, 0.4, 10);
    P.push(tube([[X + s * 0.1, 0.32, 0.6], [X + s * 0.1, 0.64, 0.48]], 0.012, CHROME, 0.2, 0.9, 3));
    P.push(tube([[X, 0.29, 0.06], [X + s * 0.2, 0.29, 0.07]], 0.013, BLACK, 0.7, 0.2, 3));
  }
  if (S.bike) {
    // wire basket up front, side stand, a helmet hook nobody uses
    const WIRE: C3 = [0.3, 0.31, 0.32];
    for (const y of [0.9, 1.0, 1.12]) {
      const w = lerp(0.1, 0.15, (y - 0.9) / 0.22);
      P.push(tube([[-w, y, -0.66], [-w, y, -0.9], [w, y, -0.9], [w, y, -0.66], [-w, y, -0.66]], y > 1.1 ? 0.007 : 0.003, WIRE, 0.4, 0.8, n(18)));
    }
    for (let i = 0; i < 7; i++) for (const z of [-0.66, -0.9]) P.push(tube([[lerp(-0.1, 0.1, i / 6), 0.9, z], [lerp(-0.15, 0.15, i / 6), 1.12, z]], 0.0025, WIRE, 0.4, 0.8, 2));
    for (const s of [-1, 1]) for (const z of [-0.72, -0.78, -0.84]) P.push(tube([[s * 0.1, 0.9, z], [s * 0.15, 1.12, z]], 0.0025, WIRE, 0.4, 0.8, 2));
    P.push(box(0.2, 0.006, 0.24, T(0, 0.9, -0.78), WIRE, 0.5, 0.7));
    P.push(tube([[-0.08, 0.28, 0.12], [-0.22, 0.02, 0.2]], 0.011, STEEL, 0.4, 0.8, 2));
    const g = mergeGeometries(P, false)!;
    P.forEach((x) => x.dispose());
    fixNormals(g);
    g.computeBoundingSphere();
    return g;
  }
  // --- sidecar: welded square tube, plank floor, side rails, ice box
  const RUST: C3 = [0.05, 0.13, 0.2];
  const bar = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, t = 0.032) => {
    const a = new THREE.Vector3(x0, y0, z0);
    const b = new THREE.Vector3(x1, y1, z1);
    const L = a.distanceTo(b);
    const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.sub(a).normalize()), new THREE.Vector3(1, 1, 1));
    P.push(box(t, t, L, m, RUST, 0.5, 0.35));
  };
  const x0 = -0.72;
  const x1 = 0.12;
  const z0 = -0.62;
  const z1 = 1.04;
  for (const x of [x0, x1]) bar(x, 0.42, z0, x, 0.42, z1);
  for (const z of [z0, 0.2, z1]) bar(x0, 0.42, z, x1, 0.42, z);
  for (const [x, z] of [[x0, z0], [x0, 0.2], [x0, z1], [x1, z0], [x1, z1]]) bar(x, 0.42, z, x, 0.8, z);
  bar(x0, 0.8, z0, x0, 0.8, z1);
  bar(x0, 0.61, z0, x0, 0.61, z1, 0.02);
  for (const z of [z0, z1]) {
    bar(x0, 0.8, z, x1, 0.8, z);
    bar(x0, 0.61, z, x1, 0.61, z, 0.02);
  }
  for (const z of [-0.2, 0.5]) bar(x1, 0.42, z, X - 0.06, 0.4, z * 0.7 + 0.05, 0.028);
  bar(x1, 0.8, z0 + 0.06, X - 0.04, 0.66, -0.3, 0.026);
  bar(x0, 0.42, 0.34, -0.8, S.wheel, 0.34, 0.03);
  for (let i = 0; i < 7; i++) P.push(box((x1 - x0) / 7 - 0.012, 0.018, z1 - z0 - 0.02, T(x0 + ((i + 0.5) * (x1 - x0)) / 7, 0.447, (z0 + z1) / 2), i % 2 ? [0.17, 0.115, 0.066] : [0.2, 0.138, 0.082], 0.85, 0, 0.004));
  P.push(box(0.4, 0.26, 0.27, T(-0.46, 0.587, -0.45), [0.055, 0.19, 0.42], 0.45, 0, 0.025), box(0.42, 0.045, 0.29, T(-0.46, 0.735, -0.45), [0.72, 0.73, 0.72], 0.5, 0, 0.018));
  arch2(P, -0.82, S.wheel, 0.34, S.wheel + 0.05, 0.075, n);
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  g.computeBoundingSphere();
  return g;
}
/** Mudguard over the outrigger wheel. */
function arch2(P: THREE.BufferGeometry[], X: number, y: number, z: number, R: number, w: number, n: (v: number) => number) {
  for (const f of [false, true]) P.push(sheet(range(-1, 1, 3), range(0.35, 2.8, n(14)), (u, a) => [X + u * w, y + Math.sin(a) * (R + (f ? -0.006 : 0)), z - Math.cos(a) * (R + (f ? -0.006 : 0))], [0.05, 0.13, 0.2], 0.5, 0.3, f));
}
/** Wooden long-tail hull with an upswept bow painted in bands. Waterline is y = 0. */
function boatBody(D: number): THREE.BufferGeometry {
  const P: THREE.BufferGeometry[] = [];
  const n = (v: number) => Math.max(4, Math.round(v * D));
  const Z0 = -4.35;
  const Z1 = 4.1;
  const W = (z: number) => 0.74 * Math.pow(1 - Math.pow(clamp((-z - 0.6) / 3.78, 0, 1), 2.3), 0.72) * (1 - 0.2 * sm(1.5, 4.1, z)) + 0.02;
  const top = (z: number) => 0.47 + 1.15 * Math.pow(clamp((-z - 1.5) / 2.85, 0, 1), 2.4) + 0.1 * sm(2.4, 4.1, z);
  const bot = (z: number) => -0.24 + 1.28 * Math.pow(clamp((-z - 2.2) / 2.15, 0, 1), 2.1) + 0.12 * sm(2.6, 4.1, z);
  const rib = (z: number, v: number, off = 0): C3 => {
    const a = Math.abs(v);
    return [Math.sign(v) * (W(z) - off) * Math.pow(a, 0.62), lerp(bot(z) + off, top(z), Math.pow(a, 2.1)), z];
  };
  const TEAK: C3 = [0.23, 0.125, 0.056];
  const HONEY: C3 = [0.31, 0.178, 0.082];
  const DARK: C3 = [0.068, 0.038, 0.022];
  const BRASS: C3 = [0.58, 0.42, 0.16];
  const zs = range(Z0, Z1, n(44));
  // dark tarred keel bottom & outer strakes
  P.push(sheet(range(-0.8, 0.8, n(18)), zs, (v, z) => rib(z, v), DARK, 0.56, 0, false));
  // external hardwood keel spine curving up into the iconic upswept bow (stem post)
  P.push(tube(range(Z0 + 0.02, Z1 - 0.1, n(28)).map((z) => [0, bot(z) - 0.015, z] as C3), 0.028, DARK, 0.68, 0, n(64)));
  for (const s of [-1, 1]) {
    P.push(sheet(s < 0 ? range(-1, -0.8, 4) : range(0.8, 1, 4), zs, (v, z) => rib(z, v), PAINT, 0.28, 0, false));
    // crisp double waterline accent stripe (ivory + warm ochre)
    P.push(sheet(s < 0 ? range(-0.875, -0.848, 1) : range(0.848, 0.875, 1), zs, (v, z) => {
      const p = rib(z, v);
      return [p[0] * 1.014 + s * 0.004, p[1], p[2]];
    }, [0.76, 0.70, 0.52], 0.38, 0, false));
    P.push(sheet(s < 0 ? range(-0.842, -0.822, 1) : range(0.822, 0.842, 1), zs, (v, z) => {
      const p = rib(z, v);
      return [p[0] * 1.012 + s * 0.004, p[1] - 0.01, p[2]];
    }, [0.68, 0.38, 0.04], 0.42, 0, false));
    // carved lacquered teak gunwale capping + outer rub rail
    P.push(tube(range(Z0 + 0.02, Z1, n(26)).map((z) => [s * W(z), top(z) + 0.012, z] as C3), 0.030, HONEY, 0.42, 0, n(70)));
    P.push(tube(range(Z0 + 0.35, Z1 - 0.05, n(18)).map((z) => [s * (W(z) + 0.012), top(z) - 0.075, z] as C3), 0.014, TEAK, 0.52, 0, n(44)));
    // brass mooring cleats near bow & stern
    for (const cz of [-2.45, 2.75]) {
      const cx = s * (W(cz) - 0.01);
      const cy = top(cz) + 0.042;
      P.push(box(0.028, 0.018, 0.14, T(cx, cy, cz), BRASS, 0.32, 0.88, 0.004));
    }
  }
  P.push(sheet(range(-1, 1, n(18)), zs, (v, z) => rib(z, v, 0.03), TEAK, 0.62, 0, true));
  // wooden bow stem cap (iconic southern Thai upswept prow, finished in lacquered teak + brass tip)
  P.push(box(0.095, 0.16, 0.095, T(0, top(Z0) + 0.06, Z0 + 0.03, -0.35), HONEY, 0.38, 0, 0.018));
  P.push(finish(new THREE.CylinderGeometry(0.028, 0.038, 0.09, n(12)).applyMatrix4(T(0, top(Z0) + 0.16, Z0 + 0.01, -0.32)), BRASS, 0.25, 0.92));
  // structural ribs, beveled duckboard planks, thwarts with side knees, transom
  for (let z = -3.1; z < 3.9; z += 0.58) P.push(sheet(range(-1, 1, n(12)), [z - 0.024, z + 0.024], (v, q) => {
    const p = rib(q, v, 0.062);
    return [p[0], p[1], q];
  }, DARK, 0.72, 0, true));
  for (let i = -3; i <= 3; i++) P.push(sheet([i * 0.155 - 0.072, i * 0.155 + 0.072], range(-2.75, 3.7, n(22)), (x, z) => [x * Math.min(1, (W(z) - 0.06) / 0.62), 0.166 + 0.002 * (i & 1), z], i & 1 ? TEAK : HONEY, 0.58, 0, true));
  for (const z of [-2.2, -0.78, 0.6, 2.05]) {
    P.push(box(W(z) * 2 - 0.05, 0.038, 0.25, T(0, 0.405, z), HONEY, 0.48, 0, 0.01));
    // triangular side seat knees bracing each bench to the hull ribs
    for (const s of [-1, 1]) P.push(box(0.04, 0.11, 0.07, T(s * (W(z) - 0.08), 0.345, z, 0, 0, s * 0.35), DARK, 0.68, 0, 0.005));
  }
  for (const f of [false, true]) P.push(sheet(range(-1, 1, n(12)), [0, 1], (v, k) => {
    const p = rib(Z1, v);
    return [p[0], lerp(p[1], top(Z1), k), Z1 - (f ? 0 : 0.03)];
  }, DARK, 0.54, 0, f));
  // cambered foredeck with brass fairlead & hatch seam
  P.push(sheet(range(-1, 1, n(8)), range(-3.98, -2.85, n(10)), (u, z) => [u * (W(z) - 0.02), top(z) - 0.045 + 0.022 * (1 - u * u), z], HONEY, 0.44, 0, true));
  P.push(box(0.28, 0.018, 0.22, T(0, top(-3.2) - 0.018, -3.2, -0.18), TEAK, 0.56, 0, 0.006));
  P.push(finish(new THREE.TorusGeometry(0.022, 0.008, 6, 12).applyMatrix4(T(0, top(-3.2) - 0.004, -3.14, Math.PI / 2 - 0.18)), BRASS, 0.28, 0.9));
  // painted bands around the bow, crisp glossy owner's colours
  const band = (z0: number, z1: number, c: C3) => {
    for (const q of [-1, 1]) P.push(sheet(q < 0 ? range(-1, 0, n(9)) : range(0, 1, n(9)), range(z0, z1, 2), (v, z) => {
      const p = rib(z, v);
      return [p[0] + q * 0.006, p[1] - 0.004, p[2]];
    }, c, 0.30, 0, false));
  };
  band(-4.3, -3.98, [0.68, 0.06, 0.03]);
  band(-3.98, -3.9, [0.78, 0.72, 0.55]);
  band(-3.9, -3.62, [0.025, 0.26, 0.34]);
  band(-3.62, -3.54, [0.78, 0.72, 0.55]);
  band(-3.54, -3.34, [0.80, 0.48, 0.03]);
  // authentic deck gear: coiled rope, rescue life-ring, bailer bucket, wooden paddle, red fuel jerrycan + engine mount
  for (let i = 0; i < 4; i++) P.push(finish(new THREE.TorusGeometry(0.155 - i * 0.022, 0.017, 6, n(20)).applyMatrix4(T(-0.22, 0.19 + i * 0.026, -2.58, Math.PI / 2)), [0.46, 0.36, 0.2], 0.88, 0));
  // bright orange life-ring resting beside the rear bench
  P.push(finish(new THREE.TorusGeometry(0.20, 0.048, 8, n(22)).applyMatrix4(T(-0.56, 0.49, 1.32, 0.08, Math.PI / 2 - 0.18, 0.18)), [0.76, 0.18, 0.04], 0.42, 0));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    P.push(finish(new THREE.TorusGeometry(0.20, 0.050, 6, 6, 0.36).applyMatrix4(T(0, 0, 0, 0, 0, a - 0.18)).applyMatrix4(T(-0.56, 0.49, 1.32, 0.08, Math.PI / 2 - 0.18, 0.18)), [0.82, 0.80, 0.74], 0.38, 0));
  }
  // wooden paddle stowed neatly along the right gunwale
  P.push(tube([[-0.5, 0.42, 0.0], [-0.48, 0.43, 1.75]], 0.014, HONEY, 0.5, 0, 6));
  P.push(box(0.11, 0.014, 0.42, T(-0.48, 0.43, 1.94, 0, 0, 0.25), TEAK, 0.55, 0, 0.004));
  // blue bailer bucket + red fuel jerrycan near the stern engine
  P.push(finish(new THREE.CylinderGeometry(0.13, 0.1, 0.2, n(16)).applyMatrix4(T(0.33, 0.27, 2.25)), [0.03, 0.18, 0.50], 0.46, 0));
  P.push(box(0.19, 0.28, 0.28, T(-0.28, 0.31, 3.05, 0, 0.18), [0.58, 0.04, 0.03], 0.38, 0, 0.02));
  P.push(box(0.06, 0.045, 0.06, T(-0.26, 0.465, 3.0), [0.06, 0.06, 0.06], 0.6, 0, 0.006));
  // transom swivel post with steel collar plate
  P.push(box(0.13, 0.30, 0.13, T(0, 0.52, 3.72), DARK, 0.56, 0, 0.012));
  P.push(box(0.15, 0.04, 0.15, T(0, 0.66, 3.72), [0.35, 0.36, 0.38], 0.35, 0.85, 0.006));
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  g.computeBoundingSphere();
  return g;
}
/** Car engine on a swivel with its long propeller shaft; origin is the pivot. */
function tailGeometry(D: number): THREE.BufferGeometry {
  const P: THREE.BufferGeometry[] = [];
  const n = (v: number) => Math.max(4, Math.round(v * D));
  const IRON: C3 = [0.095, 0.10, 0.108];
  const CHROME: C3 = [0.62, 0.63, 0.66];
  const BRASS: C3 = [0.62, 0.46, 0.16];
  const add = (g: THREE.BufferGeometry, c: C3, r: number, m: number) => P.push(finish(g, c, r, m));
  // gimbal swivel bracket + rubber damper mount
  P.push(box(0.08, 0.18, 0.24, T(0, 0.06, 0), [0.22, 0.23, 0.24], 0.42, 0.78, 0.01));
  P.push(box(0.28, 0.25, 0.52, T(0, 0.27, -0.16, 0.12), IRON, 0.46, 0.65, 0.03), box(0.21, 0.095, 0.43, T(0, 0.435, -0.16, 0.12), [0.42, 0.035, 0.02], 0.30, 0.48, 0.025));
  // chrome valve cover nuts, spark caps & alternator pulley
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.022, 0.022, 0.068, 10).applyMatrix4(T(0.03, 0.495, -0.32 + i * 0.1, 0.12)), CHROME, 0.24, 0.92);
  add(new THREE.CylinderGeometry(0.135, 0.135, 0.055, n(20)).applyMatrix4(T(0, 0.28, -0.45, Math.PI / 2 + 0.12)), IRON, 0.45, 0.68);
  add(new THREE.CylinderGeometry(0.045, 0.045, 0.065, n(12)).applyMatrix4(T(0, 0.28, -0.48, Math.PI / 2 + 0.12)), CHROME, 0.25, 0.9);
  add(new THREE.CylinderGeometry(0.095, 0.095, 0.12, n(16)).applyMatrix4(T(-0.17, 0.42, -0.1)), CHROME, 0.24, 0.9);
  // curved exhaust stack with heat-shield collar
  P.push(tube([[0.14, 0.33, -0.2], [0.24, 0.36, -0.05], [0.25, 0.6, 0.05], [0.25, 0.88, 0.17]], 0.027, [0.18, 0.12, 0.08], 0.6, 0.72, n(14)));
  P.push(tube([[0.25, 0.64, 0.07], [0.25, 0.84, 0.15]], 0.034, CHROME, 0.28, 0.88, n(10)));
  // long stainless propeller shaft + bracing strut + sculpted brass 3-blade propeller + hub nut
  P.push(tube([[0, 0.22, 0.1], [0, -0.1, 1.2], [0, -0.92, 3.55]], 0.031, [0.36, 0.37, 0.39], 0.28, 0.88, n(10)));
  P.push(tube([[0, 0.08, 0.3], [0, -0.32, 1.35], [0, -0.75, 2.75]], 0.013, [0.24, 0.24, 0.26], 0.42, 0.78, n(6)));
  add(new THREE.ConeGeometry(0.034, 0.085, 10).applyMatrix4(T(0, -0.92, 3.60, Math.PI / 2)), BRASS, 0.22, 0.94);
  for (let i = 0; i < 3; i++) P.push(box(0.062, 0.185, 0.012, T(0, 0, 0, 0, 0.52).premultiply(T(0, 0.095, 0)).premultiply(T(0, -0.92, 3.56, 0, 0, (i * Math.PI * 2) / 3)), BRASS, 0.24, 0.94));
  // skipper tiller arm + grippy rubber handle
  P.push(tube([[0.02, 0.3, -0.38], [0.04, 0.34, -0.75], [0.05, 0.3, -1.12]], 0.018, [0.22, 0.22, 0.24], 0.45, 0.68, n(8)));
  P.push(tube([[0.05, 0.3, -1.0], [0.052, 0.293, -1.16]], 0.025, BLACK, 0.85, 0, 4));
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  g.computeBoundingSphere();
  return g;
}
const bodyFor = (type: number, D: number) => (VEHICLES[type].boat ? boatBody(D) : type === 4 ? tukBody(type, D) : VEHICLES[type].open ? salengBody(type, D) : truckBody(type, D));
const barsFor = (type: number, D: number) => (type === 4 ? tukBars(type, D) : type === 2 || type === 5 ? salengBars(type, D) : undefined);

function wheelGeometry(R: number, D: number, w = 0.13): THREE.BufferGeometry {
  const P: THREE.BufferGeometry[] = [];
  const prof = [[0.60, w * 0.72], [0.66, w * 0.94], [0.80, w * 1.02], [0.93, w * 0.92], [0.985, w * 0.72], [0.985, 0], [0.985, -w * 0.72], [0.93, -w * 0.92], [0.80, -w * 1.02], [0.66, -w * 0.94], [0.60, -w * 0.72]].map(([r, x]) => new THREE.Vector2(r * R, x));
  const tire = new THREE.LatheGeometry(prof, Math.round(36 * D));
  tire.rotateZ(-Math.PI / 2);
  const ti = tire.index!.array as Uint16Array;
  for (let i = 0; i < ti.length; i += 3) [ti[i], ti[i + 1]] = [ti[i + 1], ti[i]];
  tire.computeVertexNormals();
  P.push(finish(tire, [0.022, 0.022, 0.023], 0.92, 0));
  const n = Math.round(30 * D);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(w * 0.72, 0.022, 0.045);
      g.applyMatrix4(T(s * w * 0.44, 0, 0, 0, s * 0.35, 0));
      g.translate(0, R * 0.988, s * 0.02);
      g.rotateX(a);
      P.push(finish(g, [0.016, 0.016, 0.017], 0.95, 0));
    }
  }
  const rim = new THREE.LatheGeometry([[0.62, w * 0.7], [0.6, w * 0.5], [0.56, w * 0.3], [0.55, -w * 0.6]].map(([r, x]) => new THREE.Vector2(r * R, x)), Math.round(32 * D));
  rim.rotateZ(-Math.PI / 2);
  rim.scale(1, 1, 1);
  P.push(finish(rim, [0.3, 0.31, 0.32], 0.35, 0.85));
  const inv = rim.clone();
  if (inv.index) {
    const ix = inv.index.array as Uint16Array;
    for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  }
  inv.computeVertexNormals();
  P.push(finish(inv, [0.3, 0.31, 0.32], 0.35, 0.85));
  // both faces get spokes so the same wheel fits left and right
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const g = new THREE.BoxGeometry(0.03, R * 0.5, 0.075);
      g.applyMatrix4(T(s * w * 0.42, R * 0.32, 0, 0, 0, s * 0.12));
      g.rotateX((i / 6) * Math.PI * 2);
      P.push(finish(g, [0.36, 0.37, 0.38], 0.3, 0.85));
    }
    P.push(finish(new THREE.CylinderGeometry(R * 0.16, R * 0.2, 0.05, 14).applyMatrix4(T(s * w * 0.46, 0, 0, 0, 0, Math.PI / 2)), [0.1, 0.1, 0.105], 0.4, 0.7));
  }
  P.push(finish(new THREE.CylinderGeometry(R * 0.4, R * 0.4, 0.03, 18).applyMatrix4(T(0, 0, 0, 0, 0, Math.PI / 2)), [0.1, 0.09, 0.085], 0.55, 0.7));
  const g = mergeGeometries(P, false)!;
  P.forEach((x) => x.dispose());
  fixNormals(g);
  return g;
}

const COLORS = [0xbdbcb5, 0x23272b, 0x7d1712, 0x1f3d5c, 0x6f747a];
/** Taxis and shops on wheels are painted to be seen. */
const LIVERY: Record<number, number[]> = {
  1: [0xb3261a, 0x1d5b99, 0x1f7046, 0xbdbcb5, 0xd18a14],
  4: [0x1c5fa8, 0x1f7a45, 0xb3261a, 0x6b2c86, 0x12808a],
  5: [0xb3261a, 0x23272b, 0x1d5b99, 0xbdbcb5, 0xd18a14],
  6: [0xbdbcb5, 0x1d5b99, 0xbdbcb5, 0x1f7046, 0xb3261a],
};
const paintOf = (type: number, paint: number) => (LIVERY[type] ?? COLORS)[paint % 5];

export interface VehicleSkin { near: THREE.BufferGeometry; far: THREE.BufferGeometry; wheel: THREE.BufferGeometry; bars?: THREE.BufferGeometry }

/** Repaint, road dirt and burnt-out state live in one shader so every truck shares a program. */
function carMaterial(color: number, noise: THREE.Texture, adopt: (m: THREE.Material) => void, burnt = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true });
  adopt(m);
  const prev = m.onBeforeCompile;
  const uP = { value: new THREE.Color(color) };
  const uB = { value: burnt ? 1 : 0 };
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.uniforms.uPaint = uP;
    s.uniforms.uBurn = uB;
    s.uniforms.uNoise = { value: noise };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPbr; varying vec3 vPbr; varying vec3 vOp; varying vec3 vOc; varying vec3 vOn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = aPbr; vOp = position; vOn = normal; vOc = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPbr; varying vec3 vOp; varying vec3 vOc; varying vec3 vOn; uniform vec3 uPaint; uniform float uBurn; uniform sampler2D uNoise; float brDirt; bool brPane;
        float cn3(vec3 p){ return mix(texture2D(uNoise, p.zy * vec2(0.21, 0.33)).r, texture2D(uNoise, p.xz * 0.27 + 0.4).g, 0.5); }
        // what shows through a cab: the far windows, or seats and dashboard in the dark
        vec3 brCab(vec3 o, vec3 d) {
          vec3 lo = vec3(-0.74, 0.5, -0.98), hi = vec3(0.74, 1.76, 0.92), e = max((lo - o) / d, (hi - o) / d);
          float t = min(e.x, min(e.y, e.z)); vec3 q = o + d * t;
          float open = step(1.17, q.y) * step(q.y, 1.68) * (t == e.y ? 0.0 : 1.0) * (t == e.x ? step(-0.86, q.z) * smoothstep(0.05, 0.08, abs(q.z + 0.03)) * step(q.z, 0.80) : step(abs(q.x), 0.62));
          vec3 far = mix(vec3(0.13, 0.15, 0.10), vec3(0.42, 0.50, 0.56), smoothstep(-0.10, 0.22, d.y + (q.y - 1.42) * 0.35)) * open;
          vec3 dim = vec3(0.020, 0.019, 0.018) * (0.6 + 1.2 * smoothstep(0.7, 1.4, q.y));
          float tz = (0.34 - o.z) / d.z; vec3 s = o + d * tz; // seat backs and head rests
          if (tz > 0.0 && tz < t) { float sx = abs(abs(s.x) - 0.36); if ((sx < 0.23 && s.y < 1.30) || (sx < 0.12 && s.y < 1.50 && s.y > 1.32)) { far = vec3(0.0); dim = vec3(0.034, 0.032, 0.030); } }
          return far * 0.42 + dim;
        }`)
      .replace('#include <color_fragment>', `
        bool paint = vPbr.z > 0.5; brPane = vPbr.x < 0.052 && vPbr.y < 0.01; vec3 on = normalize(vOn);
        diffuseColor.rgb = paint ? uPaint * vColor.r : vColor.rgb;
        float dn = cn3(vOp) * 0.6 + cn3(vOp * 4.3 + 3.0) * 0.4;
        float splash = smoothstep(1.02, 0.34, vOp.y + (dn - 0.5) * 0.5), film = smoothstep(0.35, 0.95, on.y) * (0.10 + 0.22 * smoothstep(0.42, 0.62, dn)) + 0.20 * smoothstep(0.5, 0.95, on.z) * smoothstep(1.5, 0.6, vOp.y);
        brDirt = clamp(splash * 0.95 + 0.10 * dn + film, 0.0, 0.88) * (1.0 - uBurn);
        if (paint) { float sun = smoothstep(0.6, 0.98, on.y) * smoothstep(0.40, 0.66, cn3(vOp * 1.7 + 9.0)); vec3 fade = mix(vec3(dot(diffuseColor.rgb, vec3(0.33))), diffuseColor.rgb, 0.80) * 1.08 + 0.012; diffuseColor.rgb = mix(diffuseColor.rgb, fade, sun * 0.8); }
        vec3 soil = mix(vec3(0.19, 0.125, 0.07), vec3(0.30, 0.255, 0.20), clamp(film * 2.0 - splash, 0.0, 1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, soil, brDirt * (0.62 + 0.50 * dn));
        if (brPane) {
          float wipe = on.z < -0.35 ? 1.0 - smoothstep(0.50, 0.53, min(length(vOp.xy - vec2(-0.40, 1.13)), length(vOp.xy - vec2(0.24, 1.13)))) : 0.0;
          brDirt = (0.03 + 0.12 * smoothstep(0.45, 0.7, dn) + 0.14 * smoothstep(1.30, 1.12, vOp.y)) * (1.0 - 0.85 * wipe) * (1.0 - uBurn);
          diffuseColor.rgb = mix(vec3(0.004), vec3(0.24, 0.215, 0.175), brDirt);
        }
        if (uBurn > 0.5) diffuseColor.rgb = mix(vec3(0.018, 0.017, 0.016), vec3(0.16, 0.065, 0.028), smoothstep(0.52, 0.8, dn) * 0.8);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(brPane ? mix(0.05, 0.4, brDirt) : mix(paint ? max(vPbr.x, 0.42) : vPbr.x, 0.95, max(brDirt, uBurn)), 0.045, 1.0); if (uBurn > 0.5) roughnessFactor = 0.95;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.y * (1.0 - brDirt) * (1.0 - uBurn);')
      .replace('#include <opaque_fragment>', `
        if (uBurn < 0.5 && (paint || brPane)) {
          // clear lacquer over the colour, and glass: both mirror the sky, more so at a glancing angle
          vec3 vN = normal, vV = normalize(vViewPosition); float nv = saturate(dot(vN, vV)), fr = 0.045 + 0.955 * pow(1.0 - nv, 5.0); if (brPane) fr = 0.075 + 0.925 * pow(1.0 - nv, 5.0);
          #ifdef USE_ENVMAP
          vec3 sky = min(getIBLRadiance(vV, vN, brPane ? 0.03 : 0.07), vec3(1.25)); outgoingLight = outgoingLight * (1.0 - fr * 0.6) + sky * fr * (1.0 - brDirt);
          #endif
          if (brPane) { vec3 vd = normalize(vOp - vOc); outgoingLight += (abs(vOp.x) < 0.9 && vOp.y > 1.05 && vOp.y < 1.85 && abs(vOp.z) < 1.2 ? brCab(vOp + vd * 0.02, vd) : vec3(0.10, 0.12, 0.11)) * (1.0 - fr) * (1.0 - brDirt) * clamp(dot(getIBLIrradiance((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), vec3(0.33)) * 0.55, 0.02, 1.4); }
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'br-car2';
  return m;
}

export interface Car {
  /** the engine turns over with nobody at the wheel */
  idle?: boolean;
  id: number;
  type: number;
  paint: number;
  x: number; y: number; z: number;
  yaw: number; pitch: number; roll: number;
  v: number;
  steer: number;
  slip: number;
  hp: number;
  dead: boolean;
  driver: number;
  mask: number;
  /** burst tyres, a bit each */
  flat: number;
  deadAt: number;
  buf: Array<{ t: number; r: VehicleRow }>;
  spin: number;
  smoke: number;
  dust: number;
  g: THREE.Group | null;
  body: THREE.Mesh | null;
  bars: THREE.Object3D | null;
  wheels: THREE.Mesh[];
  sus: Springs;
  /** smoothed visual steering angle (-1..1) so front wheels & outboard motors turn smoothly */
  visSteer: number;
  /** smoothed longitudinal acceleration in m/s² */
  accel: number;
}

/** The body on its springs: height, nose and lean away from the wheels, their speeds, and what the vehicle did a frame ago. */
interface Springs { y: number; p: number; r: number; vy: number; vp: number; vr: number; lx: number; ly: number; lz: number; lv: number; lyaw: number; gy: number; drop: number[]; on: boolean }
const springs = (): Springs => ({ y: 0, p: 0, r: 0, vy: 0, vp: 0, vr: 0, lx: 0, ly: 0, lz: 0, lv: 0, lyaw: 0, gy: 0, drop: [], on: false });
/** per-vehicle suspension personality: [dive, lean, heaveStiff, heaveDamp, pitchStiff, rollStiff, maxDrop, maxLift] */
const DIVE = [1.05, 1.2, 0.72, 0, 1.55, 1.35, 0.95];
const LEAN = [1.05, 1.32, 0.42, 0, 1.4, 0, 1.25];
const SUSP_K = [132, 118, 168, 150, 162, 195, 125];
const SUSP_D = [10.5, 10.2, 12.8, 9.5, 11.4, 14.5, 11.0];
const TRAVEL = [0.13, 0.135, 0.085, 0, 0.095, 0.11, 0.11];

const P0 = { x: 0, y: 0, z: 0 };
const V0 = new THREE.Vector3();
export class VehicleView {
  group = new THREE.Group();
  cars: Car[] = [];
  private skins: VehicleSkin[] = [];
  private nearR: number;
  private mats = new Map<number, THREE.MeshStandardMaterial>();
  private burnt: THREE.MeshStandardMaterial;
  constructor(adopt: (m: THREE.Material) => void, noise: THREE.Texture, private far: number, detail: number, private ground: (x: number, z: number, y: number) => number = (_x, _z, y) => y - 0.42, private rough: (x: number, z: number) => number = () => 0) {
    this.nearR = 26 + detail * 30;
    for (const c of [...COLORS, ...Object.values(LIVERY).flat()]) if (!this.mats.has(c)) this.mats.set(c, carMaterial(c, noise, adopt));
    this.burnt = carMaterial(0x111111, noise, adopt, true);
    VEHICLES.forEach((s, t) => {
      const tyre = t === 4 ? 0.075 : s.open ? 0.062 : 0.13;
      const near = bodyFor(t, detail);
      const bars = barsFor(t, detail);
      const wheel = s.boat ? tailGeometry(detail) : wheelGeometry(s.wheel, detail, tyre);
      const low = bodyFor(t, 0.4);
      const lw = s.boat ? tailGeometry(0.4) : wheelGeometry(s.wheel, 0.4, tyre);
      const parts = [low];
      const spec = BAR_SPEC[t];
      const lowBars = barsFor(t, 0.4);
      if (lowBars && spec) {
        lowBars.translate(0, -1, 0);
        lowBars.rotateX(spec.rake);
        lowBars.translate(spec.pivot[0], spec.pivot[1], spec.pivot[2]);
        parts.push(lowBars);
      }
      for (const [x, z] of wheelSpots(s)) parts.push(lw.clone().translate(x, s.wheel, z));
      const mid = mergeGeometries(parts, false)!;
      parts.forEach((p) => p.dispose());
      lw.dispose();
      mid.computeBoundingSphere();
      this.skins[t] = { near, wheel, bars, far: coarse(mid, 0.075) };
      mid.dispose();
      this.skins[t].far.computeBoundingSphere();
    });
  }
  /** The foremost point of a body, in its own frame. */
  tip(type: number) {
    const p = this.skins[type].near.attributes.position;
    let i = 0;
    for (let k = 1; k < p.count; k++) if (p.getZ(k) < p.getZ(i)) i = k;
    return { y: p.getY(i), z: p.getZ(i) };
  }
  init(list: Vehicle[]) {
    for (const c of this.cars) c.g?.removeFromParent();
    this.cars = list.map((v) => ({ id: v.id, type: v.type, paint: v.paint, x: v.x, y: v.y, z: v.z, yaw: v.yaw, pitch: v.pitch, roll: v.roll, v: 0, steer: 0, slip: 0, hp: 100, dead: false, driver: -1, mask: 0, flat: 0, deadAt: 0, buf: [], spin: 0, smoke: 0, dust: 0, g: null, body: null, bars: null, wheels: [], sus: springs(), visSteer: 0, accel: 0 }));
  }
  rows(t: number, a: number[]) {
    for (let o = 0; o + VROW <= a.length; o += VROW) {
      const r = readVehicle(a, o);
      const c = this.cars[r.id];
      if (!c) continue;
      const at = t - r.age;
      if (c.buf.length && c.buf[c.buf.length - 1].t >= at) c.buf[c.buf.length - 1].r = { ...c.buf[c.buf.length - 1].r, hp: r.hp };
      else c.buf.push({ t: at, r });
      if (c.buf.length > 20) c.buf.shift();
      c.driver = r.driver;
      c.mask = r.mask;
      c.flat = r.flat;
      if (r.hp >= 0) c.hp = r.hp;
      else if (!c.dead) c.dead = true;
    }
  }
  private build(c: Car) {
    const S = VEHICLES[c.type];
    c.g = new THREE.Group();
    c.g.rotation.order = 'YXZ';
    c.body = new THREE.Mesh(this.skins[c.type].near, this.mats.get(paintOf(c.type, c.paint)));
    c.body.castShadow = c.body.receiveShadow = true;
    c.g.add(c.body);
    const barGeo = this.skins[c.type].bars;
    const spec = BAR_SPEC[c.type];
    if (barGeo && spec) {
      const grp = new THREE.Group();
      grp.rotation.order = 'XYZ';
      grp.position.set(spec.pivot[0], spec.pivot[1], spec.pivot[2]);
      grp.rotation.set(spec.rake, 0, 0);
      const bm = new THREE.Mesh(barGeo, c.body.material);
      bm.position.y = -1;
      bm.castShadow = bm.receiveShadow = true;
      grp.add(bm);
      c.body.add(grp);
      c.bars = grp;
    }
    for (const [x, z] of wheelSpots(S)) {
      const w = new THREE.Mesh(this.skins[c.type].wheel, c.body.material);
      w.castShadow = true;
      w.receiveShadow = true;
      w.rotation.order = 'YXZ';
      w.position.set(x, S.wheel, z);
      c.wheels.push(w);
      c.g.add(w);
    }
    this.group.add(c.g);
  }
  /** t: render time on the server clock. `own` is the truck this client is driving. */
  update(t: number, time: number, dt: number, cam: THREE.Vector3, zoom: number, own: Vehicle | null) {
    for (const c of this.cars) {
      const prevV = c.v;
      if (own && own.id === c.id) {
        c.x = own.x; c.y = own.y; c.z = own.z;
        c.yaw = own.yaw; c.pitch = own.pitch; c.roll = own.roll;
        c.v = own.v; c.steer = own.steer; c.slip = own.slip;
      } else if (c.buf.length) {
        const b = c.buf;
        let i = b.length - 1;
        while (i > 0 && b[i].t > t) i--;
        const A = b[i];
        const B = b[Math.min(b.length - 1, i + 1)];
        // sparse updates mean the truck was standing still until just before B
        const span = Math.min(B.t - A.t, 0.12);
        const k = B.t > A.t ? clamp((t - (B.t - span)) / span, 0, 1.2) : 0;
        c.x = lerp(A.r.x, B.r.x, k); c.y = lerp(A.r.y, B.r.y, k); c.z = lerp(A.r.z, B.r.z, k);
        c.yaw = A.r.yaw + angDiff(B.r.yaw, A.r.yaw) * k;
        c.pitch = lerp(A.r.pitch, B.r.pitch, k); c.roll = lerp(A.r.roll, B.r.roll, k);
        // the next packet is late: keep rolling for a moment instead of freezing on the road
        const over = t - b[b.length - 1].t;
        if (over > 0 && !c.dead && c.driver >= 0) {
          const e = Math.min(over, 0.25) * B.r.v;
          c.x -= Math.sin(c.yaw) * e;
          c.z -= Math.cos(c.yaw) * e;
        }
        c.v = lerp(A.r.v, B.r.v, k); c.steer = lerp(A.r.steer, B.r.steer, k);
        c.slip = 0;
      }
      if (dt > 0) {
        const rawAccel = c.dead ? 0 : clamp((c.v - prevV) / Math.max(dt, 1 / 240), -18, 18);
        c.accel += (rawAccel - c.accel) * (1 - Math.exp(-10 * dt));
      }
      const d = Math.hypot(c.x - cam.x, c.z - cam.z) / zoom;
      const vis = d < this.far;
      if (vis && !c.g) this.build(c);
      if (!c.g) continue;
      c.g.visible = vis;
      if (!vis) continue;
      const S = VEHICLES[c.type];
      c.g.position.set(c.x, c.y, c.z);
      c.g.rotation.set(c.pitch, c.yaw, c.roll);
      if (S.boat && !c.dead) {
        // realistic water ride: idle swell, bow lifts as the hull planes, heels gracefully into turns, crisp speed chop
        const spd = clamp(Math.abs(c.v) / 12, 0, 1.25);
        const q = time * (1.15 + spd * 1.1) + c.id * 1.7;
        const planePitch = clamp(c.v * 0.0052, -0.04, 0.085);
        const turnHeel = clamp(-c.visSteer * c.v * 0.0095, -0.11, 0.11);
        c.g.position.y += Math.sin(q) * (0.032 + spd * 0.022) + spd * 0.045;
        c.g.rotation.z += Math.sin(q * 0.83) * (0.022 + spd * 0.012) + turnHeel;
        c.g.rotation.x += Math.cos(q * 0.72) * (0.01 + spd * 0.014) + planePitch;
      }
      const near = d < this.nearR;
      c.body!.geometry = near ? this.skins[c.type].near : this.skins[c.type].far;
      c.body!.castShadow = d < 160;
      const mat = c.dead ? this.burnt : this.mats.get(paintOf(c.type, c.paint))!;
      if (c.body!.material !== mat) {
        c.body!.material = mat;
        c.wheels.forEach((w) => (w.material = mat));
        if (c.bars) (c.bars.children[0] as THREE.Mesh).material = mat;
      }
      if (c.dead && !c.deadAt) c.deadAt = time;
      if (near && !S.boat) this.spring(c, dt);
      else c.sus.on = false;
      c.body!.position.y = near ? c.sus.y : 0;
      // it sags towards a burst tyre
      let sp = 0;
      let sr = 0;
      if (c.flat && !S.boat) wheelSpots(S).forEach(([x, z], i) => {
        if (!((c.flat >> i) & 1)) return;
        sp += Math.sign(z) * 0.013;
        sr -= Math.sign(Math.round(x * 10)) * 0.02;
      });
      c.body!.rotation.set((near ? c.sus.p : 0) + sp, 0, (near ? c.sus.r : 0) + sr);
      c.spin = S.boat ? 0 : c.spin - (c.v / S.wheel) * dt;
      // smooth visual steering-rack response so front wheels turn naturally instead of snapping
      c.visSteer += (c.steer - c.visSteer) * (1 - Math.exp(-13 * Math.max(dt, 0.001)));
      const steerAng = S.boat ? c.visSteer * 0.5 : -c.visSteer * lerp(0.58, 0.17, clamp(Math.abs(c.v) / 26, 0, 1));
      if (c.bars) {
        c.bars.visible = near;
        const spec = BAR_SPEC[c.type]!;
        c.bars.rotation.set(spec.rake, steerAng, 0);
        (c.bars.children[0] as THREE.Mesh).castShadow = d < 160;
      }
      const speedNorm = clamp(Math.abs(c.v) / 10, 0, 1);
      for (let i = 0; i < c.wheels.length; i++) {
        const w = c.wheels[i];
        w.visible = near;
        const isFlat = ((c.flat >> i) & 1) !== 0;
        // flat tyre visibly drops & thumps rhythmically as the rim rolls over the deflated tread
        const flatDrop = isFlat ? S.wheel * 0.21 - Math.abs(Math.sin(c.spin * 0.5)) * 0.022 * speedNorm : 0;
        const flatWobble = isFlat ? Math.sin(c.spin) * 0.085 * speedNorm : 0;
        const isSteer = i < (S.steer ?? 2);
        // subtle suspension-linked camber & caster lean on cornering four-wheelers
        const camber = !S.boat && !S.bike && near ? clamp(c.sus.r * 0.45 + (isSteer ? -c.visSteer * 0.045 : 0), -0.09, 0.09) : 0;
        w.position.y = S.wheel + (near ? c.sus.drop[i] ?? 0 : 0) - flatDrop;
        w.rotation.set(c.spin, isSteer ? steerAng : 0, camber + flatWobble);
      }
    }
  }
  /** Springs and wheels follow from how the vehicle moves, so every player sees the same without a byte on the wire. */
  private spring(c: Car, dt: number) {
    const s = c.sus;
    const moved = Math.hypot(c.x - s.lx, c.y - s.ly, c.z - s.lz);
    if (!s.on || moved > 6 || dt <= 0) {
      Object.assign(s, springs(), { lx: c.x, ly: c.y, lz: c.z, lv: c.v, lyaw: c.yaw, on: true, drop: s.drop });
      return;
    }
    const h0 = Math.max(dt, 1 / 240);
    const gy = clamp((c.y - s.ly) / h0, -9, 9);
    const ax = c.dead ? 0 : clamp((c.v - s.lv) / h0, -14, 14);
    const side = c.dead ? 0 : clamp((c.v * angDiff(c.yaw, s.lyaw)) / h0, -10, 10);
    s.lx = c.x; s.ly = c.y; s.lz = c.z; s.lv = c.v; s.lyaw = c.yaw;
    const k = c.dead ? 0 : 1;
    // the wheels take the bump at once, the body a moment later
    s.vy -= (gy - s.gy) * 0.32 * k;
    s.gy = gy;
    const S = VEHICLES[c.type];
    // stones and ruts the height map is too coarse for: they shake the wheels, the body only follows softly
    const rough = moved > 0.01 ? this.rough(c.x, c.z) : 0;
    const bump = (x: number, z: number) => rough * 0.024 * Math.sin(x * 2.3 + 1.3 * Math.sin(z * 0.7)) * Math.sin(z * 2.6 + 1.1 * Math.sin(x * 0.9));
    if (rough > 0) {
      const f = bump(c.x - Math.sin(c.yaw), c.z - Math.cos(c.yaw));
      const b = bump(c.x + Math.sin(c.yaw), c.z + Math.cos(c.yaw));
      const l = bump(c.x - Math.cos(c.yaw), c.z + Math.sin(c.yaw));
      const g = Math.min(dt, 0.05);
      s.vy += (f + b) * 95 * g * k;
      s.vp += (f - b) * 70 * g * k;
      if (!S.bike) s.vr += (f + b - 2 * l) * 28 * g * k;
    }
    const sk = SUSP_K[c.type] ?? 135;
    const sd = SUSP_D[c.type] ?? 10.5;
    const tv = TRAVEL[c.type] ?? 0.11;
    const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) * 90));
    const h = Math.min(dt, 0.1) / n;
    for (let i = 0; i < n; i++) {
      // per-vehicle shock stiffness & damping: heavy trucks absorb plushly, bikes stay tight
      s.vy += (-sk * s.y - sd * s.vy) * h;
      s.vp += ((sk * 0.78) * (ax * 0.0046 * DIVE[c.type] - s.p) - (sd * 0.94) * s.vp) * h;
      s.vr += ((sk * 0.68) * (-side * 0.0078 * LEAN[c.type] - s.r) - (sd * 0.88) * s.vr) * h;
      s.y += s.vy * h;
      s.p += s.vp * h;
      s.r += s.vr * h;
    }
    s.y = clamp(s.y, -tv, tv * 0.92);
    s.p = clamp(s.p, -0.09, 0.09);
    s.r = clamp(s.r, -0.105, 0.105);
    // every wheel finds its own piece of ground; hanging free it drops to the end of its travel
    const still = moved < 0.002 && s.drop.length > 0;
    if (!still) wheelSpots(S).forEach(([x, z], i) => {
      vehicleToWorld(c, x, 0, z, P0);
      const flat = ((c.flat >> i) & 1) !== 0;
      const to = clamp(this.ground(P0.x, P0.z, P0.y + 0.42) + bump(P0.x, P0.z) - P0.y, -tv * 1.15, S.bike ? 0.045 : tv * 0.85);
      // deflated tyres bounce noticeably more sharply over rough terrain
      s.drop[i] = lerp(s.drop[i] ?? to, to, 1 - Math.exp(-(flat ? 34 : 26) * dt));
    });
  }
  seat(id: number, i: number, out: { x: number; y: number; z: number }) {
    const c = this.cars[id];
    if (!c) return false;
    const s = VEHICLES[c.type].seats[i] ?? VEHICLES[c.type].seats[0];
    const q = c.sus;
    if (q.on) vehicleToWorld({ x: c.x, y: c.y + q.y, z: c.z, yaw: c.yaw, pitch: c.pitch + q.p, roll: c.roll + q.r }, s[0], s[1], s[2], out);
    else vehicleToWorld(c, s[0], s[1], s[2], out);
    return true;
  }
  /** Live vehicle attitude, steering, speed and longitudinal acceleration for rider pose animation. */
  pose(id: number): { yaw: number; pitch: number; roll: number; steer: number; speed: number; accel: number } | null {
    const c = this.cars[id];
    if (!c) return null;
    return {
      yaw: c.yaw,
      pitch: c.pitch + (c.sus.on ? c.sus.p : 0),
      roll: c.roll + (c.sus.on ? c.sus.r : 0),
      steer: c.visSteer,
      speed: c.v,
      accel: c.accel,
    };
  }
  /** Exact world-space position of the left (-1) or right (+1) handlebar grip for bikes, sidecars and tuk-tuks. */
  gripWorld(id: number, side: -1 | 1, out: { x: number; y: number; z: number }): boolean {
    const c = this.cars[id];
    const spec = c ? BAR_SPEC[c.type] : undefined;
    if (!c || !c.g || !c.bars || !spec) return false;
    c.g.updateMatrixWorld(true);
    V0.set(side * spec.gripLocal[0], spec.gripLocal[1], spec.gripLocal[2]).applyMatrix4(c.bars.matrixWorld);
    out.x = V0.x;
    out.y = V0.y;
    out.z = V0.z;
    return true;
  }
  dispose() {
    this.skins.forEach((s) => (s.near.dispose(), s.far.dispose(), s.wheel.dispose(), s.bars?.dispose()));
    this.mats.forEach((m) => m.dispose());
    this.burnt.dispose();
    this.group.removeFromParent();
  }
}
