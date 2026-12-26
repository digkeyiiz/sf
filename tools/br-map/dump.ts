// Writes everything that can be seen of the island from above to a folder, for paint.c:  npx tsx tools/br-map/dump.ts /tmp/map
import fs from 'node:fs';
import * as THREE from 'three';
import { buildKarsts } from '../../src/br/client/karst.ts';
import { makeNoiseTexture } from '../../src/br/client/materials.ts';
import { forEachQuad } from '../../src/br/shared/structMesh.ts';
import { GN, HALF, World } from '../../src/br/shared/world.ts';

const out = process.argv[2] ?? '/tmp/map';
const put = (f: string, a: ArrayBufferView) => fs.writeFileSync(`${out}/${f}`, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
const w = new World();
put('height.f32', w.height);
put('mask.u8', w.mask);
const noise = makeNoiseTexture().image as { data: Uint8Array; width: number };
put('noise.u8', noise.data);

// roads: x0 z0 x1 z1 half-width paved along0 along1
const seg: number[] = [];
w.roads.forEach((r) => {
  let along = 0;
  for (let i = 0; i + 3 < r.pts.length; i += 2) {
    const l = Math.hypot(r.pts[i + 2] - r.pts[i], r.pts[i + 3] - r.pts[i + 1]);
    seg.push(r.pts[i], r.pts[i + 1], r.pts[i + 2], r.pts[i + 3], (r.width + (r.paved ? 0.5 : 1.6)) / 2, r.paved ? 1 : 0, along, along + l);
    along += l;
  }
});
put('roads.f32', new Float32Array(seg));

// triangles: 3 x (x y z u v), r g b, layer (0-8 building, 20 karst, 30 rock)
const T: number[] = [];
const tri = (p: number[], uv: number[], c: number[], layer: number) => T.push(p[0], p[1], p[2], uv[0], uv[1], p[3], p[4], p[5], uv[2], uv[3], p[6], p[7], p[8], uv[4], uv[5], ...c, layer);
forEachQuad(w, (q) => {
  if (q.n[1] < 0.05) return; // from above only what faces up counts
  const c = [((q.t >> 16) & 255) / 255, ((q.t >> 8) & 255) / 255, (q.t & 255) / 255];
  tri([...q.p.slice(0, 9)], q.uv.slice(0, 6), c, q.m);
  tri([...q.p.slice(0, 3), ...q.p.slice(6, 12)], [q.uv[0], q.uv[1], ...q.uv.slice(4, 8)], c, q.m);
});
for (const k of buildKarsts(w, new THREE.MeshBasicMaterial())) {
  const g = k.lods[0];
  const P = g.attributes.position.array;
  const I = g.index!.array;
  for (let i = 0; i < I.length; i += 3) {
    const p: number[] = [];
    for (let j = 0; j < 3; j++) p.push(P[I[i + j] * 3], P[I[i + j] * 3 + 1], P[I[i + j] * 3 + 2]);
    tri(p, [p[0], p[2], p[3], p[5], p[6], p[8]], [1, 1, 1], 20);
  }
}
// rocks and plants share one packed file
const dir = new URL('../../public/assets/br/', import.meta.url);
const head = JSON.parse(fs.readFileSync(new URL('veg.json', dir), 'utf8'));
const bin = fs.readFileSync(new URL('veg.bin', dir));
const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
interface Packed { n: number; ni: number; scale: number; p: number; u: number; c: number; i: number; i32: boolean }
const geo = (h: Packed) => ({ p: new Int16Array(buf, h.p, h.n * 4), k: h.scale / 32767, u: new Float32Array(buf, h.u, h.n * 2), c: new Uint8Array(buf, h.c, h.n * 4), i: h.i32 ? new Uint32Array(buf, h.i, h.ni) : new Uint16Array(buf, h.i, h.ni) });
const R = w.rocks;
for (let r = 0; r < R.length; r += 6) {
  const g = geo(head.rocks[R[r]]);
  const s = R[r + 5];
  const c = Math.cos(R[r + 4]) * s;
  const e = Math.sin(R[r + 4]) * s;
  for (let i = 0; i < g.i.length; i += 3) {
    const p: number[] = [];
    for (let j = 0; j < 3; j++) {
      const v = g.i[i + j] * 4;
      const x = g.p[v] * g.k;
      const z = g.p[v + 2] * g.k;
      p.push(R[r + 1] + x * c + z * e, R[r + 2] + g.p[v + 1] * g.k * s, R[r + 3] - x * e + z * c);
    }
    tri(p, [p[0], p[2], p[3], p[5], p[6], p[8]], [1, 1, 1], 30);
  }
}
put('tris.f32', new Float32Array(T));
put('trees.f32', w.trees);
// plants: count, then per species the number of corners, then x y z u v layer shade per corner
const V: number[] = [head.species.length];
for (const s of head.species) V.push(s.lods[0].ni);
for (const s of head.species) {
  const g = geo(s.lods[0]);
  for (const i of g.i) V.push(g.p[i * 4] * g.k, g.p[i * 4 + 1] * g.k, g.p[i * 4 + 2] * g.k, g.u[i * 2], g.u[i * 2 + 1], g.c[i * 4 + 2], g.c[i * 4] / 255);
}
put('plants.f32', new Float32Array(V));
console.log(JSON.stringify({ GN, HALF, roads: seg.length / 8, tris: T.length / 19, trees: w.trees.length / 6, noise: noise.width, species: head.species.map((s: { name: string }) => s.name) }));
