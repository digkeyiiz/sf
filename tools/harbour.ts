// The waiting beach in numbers and as a small map: npx tsx tools/harbour.ts
// @ts-nocheck
import { getWorld } from '../src/br/shared/world.ts';
import { musterOf, rollVehicles } from '../src/br/shared/vehicle.ts';
import { BrSim } from '../src/br/shared/sim.ts';
const w = getWorld();
const m = musterOf(w);
console.log('muster', m.x.toFixed(1), m.z.toFixed(1), 'h', w.heightAt(m.x, m.z).toFixed(2), 'yaw', m.yaw.toFixed(2), 'land', m.lx.toFixed(2), m.lz.toFixed(2));
for (const b of m.boats) console.log('boat', b.x.toFixed(1), b.z.toFixed(1), 'bow', w.heightAt(b.x + m.lx * 3.4, b.z + m.lz * 3.4).toFixed(2), 'mid', w.heightAt(b.x, b.z).toFixed(2), 'tail', w.heightAt(b.x - m.lx * 6.5, b.z - m.lz * 6.5).toFixed(2), w.overlaps(b.x, b.z, 3, 3, 0) ? 'BLOCKED' : '');
const V = rollVehicles(w, 7);
console.log('others near', V.filter((v) => v.y > -50 && Math.hypot(v.x - m.x, v.z - m.z) < 60).map((v) => `${v.type}@${Math.round(v.x - m.x)},${Math.round(v.z - m.z)}`).join(' '));
for (const squad of [1, 2, 4]) {
  const s = new BrSim(w, { seed: 7, size: 50, bots: true, level: 'normal', lobby: 1, squad });
  const me = s.addPlayer('me', 'x', false);
  s.fill(12);
  if (squad === 4) {
    const g: string[][] = [];
    for (let z = -34; z <= 34; z += 2) g.push([...Array(60)].map((_, i) => { const h = w.heightAt(m.x + (i - 30) * 1.5, m.z + z); return h < -0.5 ? '~' : h < 0 ? '-' : w.overlaps(m.x + (i - 30) * 1.5, m.z + z, 0.7, 1, 0) ? '#' : h > 4 ? ':' : '.'; }));
    const put = (x: number, z: number, c: string) => { const r = g[Math.round((z - m.z + 34) / 2)]; if (r) r[Math.round((x - m.x) / 1.5 + 30)] = c; };
    m.boats.forEach((b) => (put(b.x, b.z, 'B'), put(b.x + m.lx * 3.6, b.z + m.lz * 3.6, 'b')));
    s.players.forEach((p) => put(p.x, p.z, p === me ? '@' : String.fromCharCode(97 + p.team).toUpperCase()));
    console.log(g.map((r) => r.join('')).join('\n'));
    console.log(s.players.map((p) => `${p.team}:${(p.x - m.x).toFixed(1)},${(p.z - m.z).toFixed(1)},${p.y.toFixed(1)}`).join(' '));
  }
  for (let i = 0; i < 40; i++) s.tick(1 / 30);
  const n = s.players.length;
  for (let i = 0; i < 30 * 40; i++) s.tick(1 / 30);
  console.log('squad', squad, 'players', n, 'phase', s.phase, 'teams', new Set(s.players.map((p) => p.team)).size, 'left on the beach', s.vehicles.filter((v) => m.boats.some((b) => b.x === v.x && b.z === v.z)).length, 'alive', s.alive());
}
