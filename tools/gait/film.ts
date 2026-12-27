/**
 * The real body, clothes and gun as film strips, drawn without a graphics card: npx tsx tools/gait/film.ts out.ppm walk,run,stairs [sex] [front]
 * Clay colours: it is for judging movement, not surfaces. Then: python3 -c "from PIL import Image; Image.open('out.ppm').save('out.png')"
 */
import fs from 'node:fs';
import { lab } from './lab';
import { cases } from './moves';
import { NEW_AVATAR, packLook } from '../../src/br/shared/avatar';

const E = process.env;
/** cells in a row, their size, pixels to a metre; EVERY=0.0333 N=70 gives the frames of a clip */
const N = +(E.N ?? 12), CW = +(E.CW ?? 125), RH = +(E.RH ?? 250), PX = +(E.PX ?? 112), SS = 2;
void lab().then(({ kit, Operator, THREE }) => {
  const names = (process.argv[3] ?? 'walk,run').split(',').map((k) => Object.keys(cases).find((c) => c.startsWith(k))!);
  const front = process.argv[5] === 'front';
  const W = N * CW * SS, H = names.length * RH * SS;
  const img = new Uint8Array(W * H * 3).fill(208);
  const Z = new Float32Array(W * H).fill(-1e9);
  const v = new THREE.Vector3(), va = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const Lx = 0.62, Ly = 0.68, Lz = -0.39;
  names.forEach((name, r) => {
    const c = cases[name];
    const gy = c.ground ?? (() => 0);
    kit.ground = (x: number, z: number) => gy(x, z);
    const op: any = new Operator(kit, packLook({ ...NEW_AVATAR, sex: (process.argv[4] === '1' ? 1 : 0) as 0 | 1 }));
    const s: any = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, stance: 0, mode: 4, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: null, vest: 0, helmet: 0, bag: 0, plant: true, ...(c.o ?? {}) };
    const dt = 1 / 120;
    let y = 0, n = 0;
    for (let i = 0; n < N && i < 1200; i++) {
      const t = i * dt;
      c.go(t, s, op);
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      y += (gy(s.x, s.z) - y) * (c.ground ? 1 - Math.exp(-14 * dt) : 1);
      s.y = s.air ?? y;
      op.update(s, dt, true, true);
      if (t < (E.EVERY ? +(E.FROM ?? 0.6) : c.from ?? 0) + n * (E.EVERY ? +E.EVERY : c.every) - 1e-6) continue;
      op.root.updateMatrixWorld(true);
      const x0 = (n * CW + CW / 2) * SS, y0 = (r * RH + RH - 26) * SS, k = PX * SS;
      const base = s.air !== undefined ? 0 : s.y;
      // side view from the right: forward is to the right of the picture
      const X = (p: any) => x0 + (front ? s.x - p.x : s.z - p.z) * k;
      const D = (p: any) => (front ? -(p.z - s.z) : p.x - s.x);
      for (let q = -CW * SS / 2; q < CW * SS / 2; q++) {
        const g = gy(front ? s.x - q / k : s.x, front ? s.z : s.z - q / k);
        const gyy = Math.round(y0 - (g - base) * k), gx = Math.round(x0 + q);
        for (const e of [0, 1]) if (gyy + e >= r * RH * SS && gyy + e < (r + 1) * RH * SS) img.fill(110, ((gyy + e) * W + gx) * 3, ((gyy + e) * W + gx) * 3 + 3);
      }
      op.root.traverseVisible((m: any) => {
        if (!m.isMesh || !m.geometry?.attributes?.position?.count) return;
        const pos = m.geometry.attributes.position, idx = m.geometry.index;
        const P = new Float32Array(pos.count * 3);
        if (m.isSkinnedMesh) m.skeleton.update();
        for (let j = 0; j < pos.count; j++) {
          m.getVertexPosition(j, v).applyMatrix4(m.matrixWorld);
          P[j * 3] = X(v);
          P[j * 3 + 1] = y0 - (v.y - base) * k;
          P[j * 3 + 2] = D(v);
        }
        // light from smooth normals
        const Nn = new Float32Array(pos.count * 3);
        const T = idx ? idx.count : pos.count;
        const I = (a: number) => (idx ? idx.getX(a) : a);
        for (let a = 0; a < T; a += 3) {
          const [i0, i1, i2] = [I(a) * 3, I(a + 1) * 3, I(a + 2) * 3];
          va[0].set(P[i1] - P[i0], P[i1 + 1] - P[i0 + 1], (P[i1 + 2] - P[i0 + 2]) * k);
          va[1].set(P[i2] - P[i0], P[i2 + 1] - P[i0 + 1], (P[i2 + 2] - P[i0 + 2]) * k);
          va[2].crossVectors(va[0], va[1]);
          for (const q of [i0, i1, i2]) { Nn[q] += va[2].x; Nn[q + 1] += va[2].y; Nn[q + 2] += va[2].z; }
        }
        const body = m.isSkinnedMesh;
        for (let a = 0; a < T; a += 3) {
          const [i0, i1, i2] = [I(a) * 3, I(a + 1) * 3, I(a + 2) * 3];
          const [ax, ay, bx, by, cx, cy] = [P[i0], P[i0 + 1], P[i1], P[i1 + 1], P[i2], P[i2 + 1]];
          const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
          if (Math.abs(area) < 1e-6) continue;
          let nx = Nn[i0] + Nn[i1] + Nn[i2], ny = Nn[i0 + 1] + Nn[i1 + 1] + Nn[i2 + 1], nz = Nn[i0 + 2] + Nn[i1 + 2] + Nn[i2 + 2];
          const l = Math.hypot(nx, ny, nz) || 1;
          const f = nz < 0 ? -1 : 1;
          nx *= f / l; ny *= f / l; nz *= f / l;
          const sh = 0.42 + 0.62 * Math.max(0, nx * -Lz + -ny * Ly + nz * Lx);
          // the far leg and arm a little darker, so the two sides read apart
          const depth = Math.max(0.62, Math.min(1.08, 0.92 + ((P[i0 + 2] + P[i1 + 2] + P[i2 + 2]) / 3) * 1.1));
          const col = body ? [196, 164, 138] : [70, 74, 78];
          const x1 = Math.max(n * CW * SS, Math.floor(Math.min(ax, bx, cx))), x2 = Math.min((n + 1) * CW * SS - 1, Math.ceil(Math.max(ax, bx, cx)));
          const y1 = Math.max(r * RH * SS, Math.floor(Math.min(ay, by, cy))), y2 = Math.min((r + 1) * RH * SS - 1, Math.ceil(Math.max(ay, by, cy)));
          for (let yy = y1; yy <= y2; yy++) for (let xx = x1; xx <= x2; xx++) {
            const w1 = ((xx - ax) * (cy - ay) - (cx - ax) * (yy - ay)) / area, w2 = ((bx - ax) * (yy - ay) - (xx - ax) * (by - ay)) / area;
            if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue;
            const z = P[i0 + 2] * (1 - w1 - w2) + P[i1 + 2] * w1 + P[i2 + 2] * w2;
            const o = yy * W + xx;
            if (z <= Z[o]) continue;
            Z[o] = z;
            for (let q = 0; q < 3; q++) img[o * 3 + q] = Math.min(255, col[q] * sh * depth);
          }
        }
      });
      n++;
    }
  });
  const w = W / SS, h = H / SS, out = Buffer.alloc(w * h * 3);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) for (let q = 0; q < 3; q++) out[(yy * w + xx) * 3 + q] = (img[((yy * 2) * W + xx * 2) * 3 + q] + img[((yy * 2) * W + xx * 2 + 1) * 3 + q] + img[((yy * 2 + 1) * W + xx * 2) * 3 + q] + img[((yy * 2 + 1) * W + xx * 2 + 1) * 3 + q]) / 4;
  fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`), out]));
});
