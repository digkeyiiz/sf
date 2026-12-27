/** Microseconds one body costs per frame. npx tsx tools/gait/cost.ts */
import { lab } from './lab';
import { NEW_AVATAR, packLook } from '../../src/br/shared/avatar';
void lab().then(({ kit, Operator }) => {
  kit.ground = (x: number, z: number) => Math.sin(x * 0.3) * 0.2 + Math.cos(z * 0.2) * 0.2;
  const ops = Array.from({ length: 12 }, () => new Operator(kit, packLook({ ...NEW_AVATAR, sex: 0 })) as any);
  const S = ops.map((_, i) => ({ x: i * 3, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: -[1.4, 3.5, 4.5, 6.3][i % 4], stance: 0, mode: 0, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: i % 2 ? 'ac5' : null, vest: 0, helmet: 0, bag: 0, plant: true }) as any);
  for (const pass of [0, 1, 2]) {
    const t = performance.now();
    for (let f = 0; f < 600; f++) ops.forEach((o, i) => { S[i].z += S[i].vz / 60; o.update(S[i], 1 / 60, true, true); });
    if (pass) console.log('per body', (((performance.now() - t) / 600 / 12) * 1000).toFixed(0), 'µs');
  }
});
