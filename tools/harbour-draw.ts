// @ts-nocheck
// Triangles of the waiting beach for a look without a graphics card: npx tsx tools/harbour-draw.ts <out.bin>, then tools/harbour-draw.py
import fs from 'node:fs';
import * as THREE from 'three';
import './gait/lab';
import { getWorld } from '../src/br/shared/world.ts';
import { BOATS, VANS, musterOf, rollVehicles } from '../src/br/shared/vehicle.ts';
import { BrSim } from '../src/br/shared/sim.ts';
const { VehicleView } = await import('../src/br/client/vehicles.ts');
const { Harbour } = await import('../src/br/client/harbour.ts');
const w = getWorld();
const m = musterOf(w);
const out: number[] = [];
const col = (h: number) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const tri = (p: number[][], c: number[]) => out.push(...p.flat(), ...c);
const N = 90, S = 1.0;
for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
  const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const x = m.x + a * S, z = m.z + b * S; return [x, Math.min(9, w.heightAt(x, z)), z]; });
  const h = q[0][1];
  const c = h < 0.12 ? col(0x9d8a66) : h < 2 ? col(0xd9c497) : col(0x7d8a55);
  tri([q[0], q[2], q[1]], c); tri([q[0], q[3], q[2]], c);
}
const mesh = (o: THREE.Mesh, fallback: number) => {
  o.updateWorldMatrix(true, false);
  const g = o.geometry, P = g.attributes.position, C = g.attributes.color, I = g.index;
  const n = I ? I.count : P.count;
  const v = new THREE.Vector3();
  for (let k = 0; k < n; k += 3) {
    const t = [0, 1, 2].map((e) => (I ? I.getX(k + e) : k + e));
    tri(t.map((e) => v.fromBufferAttribute(P, e).applyMatrix4(o.matrixWorld).toArray()), C ? [C.getX(t[0]), C.getY(t[0]), C.getZ(t[0])] : col(fallback));
  }
};
const cars = new VehicleView(() => {}, new THREE.Texture(), 700, 1, () => 0, () => 0);
cars.init(rollVehicles(w, 7));
const cam = new THREE.Vector3(m.x, 2, m.z);
cars.update(0, 1, 0.016, cam, 1, null);
const tip = cars.tip(3);
console.log('tip', tip);
let boats = 0;
for (const c of cars.cars.slice(-BOATS - VANS)) if (c.g?.visible) { boats++; c.g.updateMatrixWorld(true); c.g.traverse((o) => o.isMesh && mesh(o, 0x884433)); }
const h = new Harbour(w, () => {}, tip);
h.update(0.016, 3, 9, [], () => {});
h.group.updateMatrixWorld(true);
let tris = out.length / 12;
h.group.traverse((o) => o.isMesh && mesh(o, 0xf3f1ea));
console.log('boats', boats, 'decor triangles', out.length / 12 - tris);
const s = new BrSim(w, { seed: 7, size: 50, bots: true, level: 'normal', lobby: 9, squad: 4 });
s.addPlayer('me', 'x', false); s.fill(12);
s.players.forEach((p, i) => { const g = new THREE.CapsuleGeometry(0.22, 1.3, 4, 10).translate(p.x, p.y + 0.87, p.z); mesh(new THREE.Mesh(g), i ? 0x3f5f7a : 0xb5582e); });
fs.writeFileSync(process.argv[2], Buffer.from(new Float32Array([m.x, m.z, m.yaw, w.heightAt(m.x, m.z), out.length / 12, ...out]).buffer));
