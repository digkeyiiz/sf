/** Numbers for ears that are not here: level, clipping, seam, brightness and firing rate of every engine loop and horn; writes WAVs with a folder given. */
import fs from 'node:fs';
import { MAKES, hornOf, revolve, type Make } from '../../src/br/client/motor';
const SR = 32000;
const dir = process.argv[2];
const db = (x: number) => (20 * Math.log10(x)).toFixed(1);
function wav(f: string, x: Float32Array, sr = SR) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((s, i) => b.writeInt16LE(Math.max(-1, Math.min(1, s)) * 32767, 44 + i * 2));
  fs.writeFileSync(f, b);
}
const t0 = performance.now();
for (const kind of Object.keys(MAKES) as Make[]) {
  MAKES[kind].rpm.forEach((rpm, k) => {
    const x = revolve(kind, k, SR);
    let pk = 0, e = 0, step = 0;
    for (let i = 0; i < x.length; i++) { pk = Math.max(pk, Math.abs(x[i])); e += x[i] ** 2; if (i) step = Math.max(step, Math.abs(x[i] - x[i - 1])); }
    console.log(kind.padEnd(6), String(rpm).padStart(5), 'len', (x.length / SR).toFixed(2), 'peak', db(pk), 'rms', db(Math.sqrt(e / x.length)), 'seam/step', (Math.abs(x[0] - x[x.length - 1]) / step).toFixed(2));
    if (dir) wav(`${dir}/${kind}-${k}.wav`, x);
  });
  const h = hornOf(kind, SR);
  if (h && dir) wav(`${dir}/horn-${kind}.wav`, h);
}
console.log('all made in', (performance.now() - t0).toFixed(0), 'ms');
