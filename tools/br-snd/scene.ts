// Renders a whole firefight through the game's own sound code, the way a player with headphones hears it, without a browser.
// Needs node-web-audio-api somewhere outside of the project (WA=<its folder>); it is not part of the game.
// npx esbuild tools/br-snd/scene.ts --bundle --platform=node --format=esm --external:node:* --outfile=/tmp/scene.mjs && WA=/home/claude/wa node /tmp/scene.mjs out.f32 [range] [from] [to]   (SHOW=boat: only a long-tail passing by)
// @ts-nocheck
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const wa = createRequire((process.env.WA ?? '/home/claude/wa') + '/x.js')('node-web-audio-api');
const [, , file = '/tmp/scene.f32', range = 'cinema', A = '0', B = '46'] = process.argv;
const SR = 48000;
const T0 = 1; // a second for the graph to settle, cut off at the end
const LEN = +B + T0;
let seed = 11;
Math.random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const ctx = new wa.OfflineAudioContext(2, LEN * SR, SR);
const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
set('window', globalThis); set('AudioContext', function () { return ctx; }); set('OfflineAudioContext', wa.OfflineAudioContext);
set('localStorage', { getItem: () => null, setItem() {} }); set('document', { addEventListener() {}, removeEventListener() {}, hidden: false });
set('addEventListener', () => {}); set('removeEventListener', () => {});
const ROOT = process.env.ROOT ?? 'public';
set('fetch', async (u) => { const b = readFileSync(String(u).split('?')[0].replace(/^\/assets/, ROOT + '/assets')); return { ok: true, json: async () => JSON.parse(b.toString()), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; });
{ const ears = ctx.listener; Object.defineProperty(ctx, 'listener', { value: ears, configurable: true }); }
Object.defineProperty(ctx, 'state', { get: () => 'running', configurable: true }); ctx.resume_ = ctx.resume.bind(ctx);
const { BrAudio } = await import('../../src/br/client/audio.ts');
const { mixer } = await import('../../src/br/client/mixer.ts');
const { GUNS } = await import('../../src/br/shared/items.ts');
mixer.apply({ master: 80, sfx: 90, ambience: 60, ui: 70, voice: 80, range });
const audio = new BrAudio();
const cam = { x: 0, y: 1.7, z: 0 };
const cars = [];
const S = { cam, yaw: 0, height: 1.7, mode: 1, fall: 0, forest: 0.75, sea: 150, indoor: 0, rain: 0, van: null, yard: null, cars, own: -1, gas: 0, gust: 0.35, night: 0, under: false, eerie: 0 };
const Q = [];
const at = (t, f) => Q.push([t + T0, f]);
const later = (s, f) => Q.push([now + s, f]);
let now = 0;
const dist = (x, y, z) => Math.hypot(x - cam.x, y - cam.y, z - cam.z);
/** Somebody else's shot: the round goes past first, the report follows at the speed of sound. */
const enemy = (id, x, y, z, miss = 0, wall = 0) => {
  const d = dist(x, y, z);
  if (miss) { const s = Math.random() < 0.5 ? -1 : 1; later((d - 3) / GUNS[id].vel, () => audio.crack(cam.x + s * miss, cam.y + 0.4, cam.z - 1, miss, GUNS[id].vel > 380)); later(d / GUNS[id].vel + 0.02, () => audio.strike(['dirt', 'wood', 'stone', 'dirt', 'metal'][Math.floor(Math.random() * 5)], cam.x + s * (miss + 2), 0, cam.z + 6)); }
  later(d / 343, () => audio.shot(id, false, x, y, z, wall));
};
const burst = (t, n, id, x, y, z, miss = 0, wall = 0) => { for (let i = 0; i < n; i++) at(t + (i * GUNS[id].delay) / 1000, () => enemy(id, x, y, z, miss && miss * (0.5 + Math.random()), wall)); };
const mine = (t, n, id, inside = false) => { for (let i = 0; i < n; i++) at(t + (i * GUNS[id].delay) / 1000, () => { audio.ownShot(id, false, inside); later(0.45, () => audio.casing(cam.x + 0.8, 0, cam.z, false, inside ? 'stone' : 'grass')); }); };
const walk = (a, b, gait, ground) => { const step = { sprint: 0.3, run: 0.34, walk: 0.52, crouch: 0.7 }[gait]; for (let t = a; t < b; t += step) at(t, () => audio.step(ground, gait, 0, null)); };
const boom = (t, x, y, z, k, wall = 0) => at(t, () => { const d = dist(x, y, z); later(d / 340, () => { audio.boom(x, y, z, k, wall); if (d < 13) audio.ringing(Math.max(0.15, 1 - d / 14)); }); });

// ---- the scene
walk(0.2, 4, 'walk', 'grass');
burst(3.6, 5, 'ac7', -70, 3, -95, 2.2); // an ambush from the tree line
walk(4.3, 6.4, 'sprint', 'grass');
at(5, () => audio.pant(0.7, 0, null));
mine(6.7, 4, 'ac5'); mine(7.7, 6, 'ac5');
burst(9.2, 4, 'ac7', -70, 3, -95, 1.4);
at(10.2, () => audio.reload('ac5', 2.1, 0, null));
at(12.9, () => enemy('sn8', 380, 30, -480, 0.9)); // a rifle on the far hill: crack now, thump almost two seconds later
walk(13.4, 16, 'sprint', 'grass');
at(16, () => { S.indoor = 1; S.forest = 0.2; });
walk(16, 17.2, 'run', 'wood');
burst(17.4, 6, 'ac7', -14, 1.6, -26, 0, 0.45); // right outside the wall
mine(19, 1, 'sg12', true); mine(19.9, 1, 'sg12', true);
mine(21.3, 3, 'pt9', true);
at(22.6, () => audio.handle('throw', 0, null));
boom(24.4, 7, 0.5, -5, 1, 0.45); // a grenade against the outside wall
at(28.4, () => { S.indoor = 0; S.forest = 0.3; S.built = 0.7; });
walk(28.4, 30, 'run', 'dirt');
at(29, () => cars.push({ id: 0, type: 0, x: -95, y: 0, z: -9, v: 24, driver: 1, slip: 0, dead: false, idle: false }));
burst(31.6, 5, 'sm9', -24, 1.8, -9, 2.4); // from the pickup as it comes past
boom(34.2, 60, 2, -150, 1.7);
mine(35.4, 5, 'lm5'); mine(36.3, 7, 'lm5');
burst(36.2, 4, 'dm7', 160, 12, -190, 3);
boom(38.2, -220, 5, -330, 1.7);
at(38.6, () => { S.built = 0; S.forest = 0.15; });
mine(39.4, 1, 'sn8');
burst(41.2, 6, 'ac5', 260, 8, 210);
walk(43, 45.6, 'walk', 'grass');

if (process.env.SHOW === 'boat') { Q.length = 0; Object.assign(S, { forest: 0.1, sea: 12, built: 0 }); at(0.3, () => cars.push({ id: 0, type: +(process.env.TYPE ?? 3), x: -85, y: 0, z: -11, v: 12, driver: 1, slip: 0, dead: false, idle: false })); }
const move = (dt) => { for (const c of cars) { c.x += c.v * dt; if (c.x > 160) cars.splice(0); } };
audio.update(1 / 60, S);
await audio.prepare(60);
await new Promise((r) => setTimeout(r, 6000)); // loops, echoes, engines
const DT = 1 / 60;
let fault = null;
const frame = () => {
  try {
    now = ctx.currentTime;
    for (;;) { let k = -1; for (let i = 0; i < Q.length; i++) if (Q[i][0] <= now && (k < 0 || Q[i][0] < Q[k][0])) k = i; if (k < 0) break; Q.splice(k, 1)[0][1](); }
    move(DT);
    mixer.listener(cam, { x: 0, y: 0, z: -1 }, { x: 0, y: 1, z: 0 });
    audio.update(DT, S);
  } catch (e) { fault = e; }
};
for (let i = 1; i * DT < LEN - 0.05; i++) ctx.suspend(i * DT).then(() => { frame(); return ctx.resume_(); }).catch((e) => (fault = e));
await new Promise((r) => setTimeout(r, 3000)); // the stops are taken in on another thread
const c0 = process.cpuUsage(); const w0 = Date.now();
const out = await ctx.startRendering();
const cpu = process.cpuUsage(c0);
if (fault) throw fault;
const a = Math.round((+A + T0) * SR);
const [l, r] = [out.getChannelData(0).subarray(a), out.getChannelData(1).subarray(a)];
const o = new Float32Array(l.length * 2);
for (let i = 0; i < l.length; i++) { o[2 * i] = l[i]; o[2 * i + 1] = r[i]; }
writeFileSync(file, Buffer.from(o.buffer));
console.log(`${file} ${(l.length / SR).toFixed(1)}s peak ${l.reduce((m, v) => Math.max(m, Math.abs(v)), 0).toFixed(3)} cpu ${((cpu.user + cpu.system) / 1e6).toFixed(1)}s wall ${((Date.now() - w0) / 1000).toFixed(1)}s`);
process.exit(0);
