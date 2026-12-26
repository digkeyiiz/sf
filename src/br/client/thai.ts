/**
 * Sounds of a southern Thai village, all computed here from scratch: the open exhaust of a long-tail boat, the two-stroke
 * rattle of a tuk-tuk, a cock crowing and the tune of the grocery truck, which was written for this game.
 */
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) & 0xffffff) / 0xffffff;

/** A train of exhaust beats: each one a burst that rings in the pipe. Loops without a seam because every beat wraps around. */
function beats(sr: number, sec: number, perSec: number, pipes: Array<[number, number, number]>, burst: number, uneven: number, limp: number, drive: number): Float32Array {
  const n = Math.round(sr * sec);
  const o = new Float32Array(n);
  const R = rng(4711);
  const count = Math.round(perSec * sec);
  const len = Math.round(sr * 0.11);
  for (let b = 0; b < count; b++) {
    const at = Math.round(((b + (R() - 0.5) * uneven) / count) * n);
    const v = (b % 2 ? limp : 1) * (0.82 + R() * 0.3);
    const ph = pipes.map(() => R() * 0.6);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      lp += ((R() * 2 - 1) - lp) * 0.45;
      let s = lp * Math.exp(-t / burst) * 1.5;
      for (let k = 0; k < pipes.length; k++) s += Math.sin(6.2832 * pipes[k][0] * t + ph[k]) * Math.exp(-t / pipes[k][1]) * pipes[k][2];
      o[(((at + i) % n) + n) % n] += s * v * Math.min(1, i / 14);
    }
  }
  return finish(o, drive, 0.85);
}
function finish(o: Float32Array, drive: number, peak: number) {
  let m = 0;
  for (let i = 0; i < o.length; i++) {
    o[i] = Math.tanh(o[i] * drive);
    m = Math.max(m, Math.abs(o[i]));
  }
  for (let i = 0; i < o.length; i++) o[i] *= peak / (m || 1);
  return o;
}

/** One big cylinder without a silencer, 24 beats a second at playback rate 1. */
export const longtail = (sr: number) => beats(sr, 2, 24, [[92, 0.03, 1.5], [205, 0.02, 0.9], [540, 0.009, 0.55], [1320, 0.004, 0.4]], 0.006, 0.14, 0.86, 1.5);
/** Small two-stroke, 52 beats a second, every other one weaker: that is where the name comes from. */
export const tuktuk = (sr: number) => beats(sr, 2, 52, [[168, 0.012, 1], [470, 0.008, 0.9], [1150, 0.005, 0.7], [2650, 0.0022, 0.5]], 0.0028, 0.1, 0.42, 1.7);

/** Ek-i-ek-ek: four calls, the last one long and falling. */
export function rooster(sr: number): Float32Array {
  const calls: Array<[number, number, number[]]> = [[0, 0.15, [430, 610, 560]], [0.2, 0.17, [600, 760, 700]], [0.42, 0.24, [720, 905, 860]], [0.72, 1.05, [840, 985, 960, 900, 760, 560]]];
  const n = Math.round(sr * 1.95);
  const o = new Float32Array(n);
  const R = rng(99);
  for (const [t0, dur, f] of calls) {
    let ph = 0;
    let rough = 0;
    const m = Math.round(dur * sr);
    for (let i = 0; i < m; i++) {
      const u = i / m;
      const k = u * (f.length - 1);
      const a = Math.min(f.length - 2, Math.floor(k));
      rough += ((R() * 2 - 1) - rough) * 0.02;
      const f0 = (f[a] + (f[a + 1] - f[a]) * (k - a)) * (1 + Math.sin(i / sr * 6.2832 * 26) * 0.012 + rough * 0.12);
      ph += f0 / sr;
      let s = 0;
      for (let h = 1; h <= 9 && h * f0 < sr * 0.45; h++) {
        const q = h * f0;
        // a narrow beak: strong around 1.4 and 3 kHz
        const w = Math.exp(-(((q - 1400) / 620) ** 2)) + 0.62 * Math.exp(-(((q - 2950) / 800) ** 2)) + 0.16;
        s += Math.sin(6.2832 * h * ph) * w;
      }
      s += (R() * 2 - 1) * 0.12;
      o[Math.round(t0 * sr) + i] += s * Math.min(1, u * 14) * Math.min(1, (1 - u) * 6) * (0.75 + 0.25 * Math.sin(3.14 * u));
    }
  }
  return finish(o, 0.7, 0.8);
}

/** Sixteen bars of a cheerful tune in a five-note scale, squeezed through a horn loudspeaker on a truck roof. */
export function grocer(sr: number): Float32Array {
  const beat = 60 / 138;
  // scale steps above G, -9 rests; every number is half a beat
  const S = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  const tune = [
    3, 4, 5, -9, 5, 4, 3, 2, 3, -9, 4, 3, 2, 1, 0, -9, 1, 2, 3, -9, 3, 4, 5, 6, 5, -9, 4, -9, 3, -9, -9, -9,
    5, 6, 7, -9, 7, 6, 5, 4, 5, -9, 6, 5, 4, 3, 2, -9, 3, 3, 4, 2, 3, 1, 2, 0, 1, -9, 2, -9, 0, -9, -9, -9,
  ];
  const n = Math.round(tune.length * beat * 0.5 * sr);
  const o = new Float32Array(n);
  const add = (at: number, dur: number, f: number, v: number, kind: 0 | 1 | 2) => {
    const m = Math.round(dur * sr);
    for (let i = 0; i < m; i++) {
      const t = i / sr;
      const e = Math.min(1, t * 90) * Math.exp(-t * (kind === 1 ? 9 : kind === 2 ? 40 : 3.4));
      const p = 6.2832 * f * t;
      const s = kind === 2 ? Math.sin(p * (1 + i * 0.37)) : kind === 1 ? Math.sin(p) + 0.3 * Math.sin(p * 2) : Math.sin(p) + 0.55 * Math.sin(p * 2 + Math.sin(p * 3) * 0.8) + 0.28 * Math.sin(p * 4);
      o[(at + i) % n] += s * e * v;
    }
  };
  tune.forEach((s, i) => {
    const at = Math.round(i * beat * 0.5 * sr);
    if (s >= 0) add(at, 0.5, 392 * 2 ** (S[s] / 12), 0.8, 0);
    if (i % 4 === 0) add(at, 0.3, 98 * 2 ** ((Math.floor(i / 16) % 4 === 1 ? 5 : Math.floor(i / 16) % 4 === 2 ? 9 : Math.floor(i / 16) % 4 === 3 ? 7 : 0) / 12), 0.9, 1);
    if (i % 2) add(at, 0.05, 3100, 0.25, 2);
  });
  // the horn: no bass, no air, a hard edge
  let hp = 0;
  let last = 0;
  let l1 = 0;
  let l2 = 0;
  for (let i = 0; i < n * 2; i++) {
    const x = o[i % n];
    hp = 0.93 * (hp + x - last);
    last = x;
    const y = Math.tanh(hp * 2.6);
    l1 += (y - l1) * 0.36;
    l2 += (l1 - l2) * 0.36;
    if (i >= n) o[i - n] = l2;
  }
  return finish(o, 1, 0.8);
}
