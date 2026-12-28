// Runs the game's own engine code without a browser: do the recordings load, does every vehicle get its loops, and what plays at which speed?
// npx esbuild tools/br-snd/engines.ts --bundle --platform=node --format=esm --external:node:* --outfile=/tmp/engines.mjs && node /tmp/engines.mjs [nofile]
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const without = process.argv.includes('nofile');
class Buf { constructor(n, len, sr) { this.numberOfChannels = n; this.length = len; this.sampleRate = sr; this.duration = len / sr; this.d = Array.from({ length: n }, () => new Float32Array(len)); } getChannelData(c) { return this.d[c]; } copyToChannel(x, c) { this.d[c].set(x); } }
const P = (v = 0) => ({ value: v, setTargetAtTime(x) { this.value = x; return this; }, setValueAtTime(x) { this.value = x; return this; }, linearRampToValueAtTime(x) { this.value = x; return this; }, exponentialRampToValueAtTime(x) { this.value = x; return this; }, cancelScheduledValues() { return this; }, setValueCurveAtTime() { return this; } });
let live = 0;
const node = () => { const o = { to: null, connect(x) { o.to = x; return x; }, disconnect() {}, start() { live++; }, stop() { live--; }, addEventListener() {} }; for (const k of ['gain', 'frequency', 'Q', 'pan', 'playbackRate', 'detune', 'threshold', 'knee', 'ratio', 'attack', 'release', 'delayTime', 'positionX', 'positionY', 'positionZ', 'forwardX', 'forwardY', 'forwardZ', 'upX', 'upY', 'upZ', 'offset']) o[k] = P(k === 'gain' || k === 'playbackRate' ? 1 : 0); return o; };
const ctx = new Proxy({ currentTime: 0, sampleRate: 48000, state: 'running', destination: node(), listener: node(), resume: async () => {}, createBuffer: (n, l, r) => new Buf(n, l, r),
  async decodeAudioData(a) { const r = execFileSync('ffmpeg', ['-v', 'error', '-f', 'mp3', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'], { input: Buffer.from(a), maxBuffer: 1 << 28 }); const f = new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length)); const b = new Buf(1, f.length, 48000); b.d[0].set(f); return b; } }, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' && k.startsWith('create') ? node : undefined) });
const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
set('OfflineAudioContext', class { constructor(n, l, r) { this.b = new Buf(n, l, r); this.destination = node(); return new Proxy(this, { get: (t, k) => (k in t ? t[k] : k === 'startRendering' ? async () => t.b : k === 'createBuffer' ? (n, l, r) => new Buf(n, l, r) : typeof k === 'string' && k.startsWith('create') ? node : undefined) }); } }); set('window', globalThis); set('AudioContext', function () { return ctx; }); set('localStorage', { getItem: () => null, setItem() {} }); set('document', { addEventListener() {}, removeEventListener() {}, hidden: false }); set('addEventListener', () => {}); set('removeEventListener', () => {});
set('fetch', async (u) => { const f = String(u).split('?')[0].replace('/assets', 'public/assets'); if (without && f.includes('snd-mot')) return { ok: false }; const b = readFileSync(f); return { ok: true, json: async () => JSON.parse(b.toString()), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; });
const { BrAudio } = await import('../../src/br/client/audio.ts');
const { MAKE_OF } = await import('../../src/br/client/motor.ts');
const a = new BrAudio();
const scene = (cars, own, gas) => ({ cam: { x: 0, y: 2, z: 0 }, yaw: 0, height: 2, mode: 1, fall: 0, forest: 0, sea: 0, indoor: 0, rain: 0, van: null, cars, own, gas, gust: 0, night: 0, under: false });
const t0 = Date.now();
a.update(0.016, scene([], -1, 0));
while (a.parts.size < 6 && Date.now() - t0 < 60000) await new Promise((r) => setTimeout(r, 50));
console.log('ready after', Date.now() - t0, 'ms', [...a.parts].map(([k, p]) => `${k}:${p.loops.length}${p.rec ? ' recorded' : ' computed'}${p.horn ? '+horn' : ''}`).join('  '));
let bad = 0;
for (let type = 0; type < MAKE_OF.length; type++) {
  const c = { id: 0, type, x: 0, y: 0, z: 0, v: 0, driver: 0, slip: 0, dead: false, idle: false };
  const seen = [];
  for (let i = 0; i < 700; i++) {
    c.v = Math.min(30, i * 0.05);
    a.update(0.016, scene([c], 0, i < 40 ? 0 : 1));
    if (i % 175 === 30) {
      const e = a.engines.find((x) => x.car === 0);
      const on = e.loops.map((l, k) => [k, l.g.gain.value, l.s.playbackRate.value * l.rpm, l.own]).filter((l) => l[1] > 0.02);
      const sum = on.reduce((s, l) => s + l[1] ** 2, 0);
      if (!on.length || on.some((l) => !Number.isFinite(l[2]) || l[2] / l[3] > 2.1 || l[2] / l[3] < 0.4)) bad++;
      seen.push(`${Math.round(on[0]?.[2])}rpm[${on.map((l) => `${l[0]}x${(l[2] / l[3]).toFixed(2)}`).join('+')}]${Math.sqrt(sum).toFixed(2)}`);
    }
  }
  a.horn(type, null); a.horn(type, 20, 0, 5); a.starter(type); a.starter(type, { x: 9, y: 0, z: 3 });
  console.log(type, MAKE_OF[type], seen.join('  '), 'water', a.engines[0].wet);
}
console.log(bad ? `${bad} BAD` : 'all good', 'sources running', live);
process.exit(bad ? 1 : 0);
