/**
 * Engines and horns, computed from how they work: every cylinder lets a burst of gas into the exhaust, the burst runs up and
 * down the pipe, a silencer takes the edge off, and the metal around it knocks and ticks. One loop per engine speed, a whole
 * number of cycles long with everything in it repeating, so it closes without a seam.
 */
export type Make = 'truck' | 'bus' | 'cub' | 'bike' | 'tuk' | 'tail';
interface Build {
  /** turns per firing cycle: 2 for a four-stroke, 1 for a two-stroke */
  turns: 1 | 2;
  /** when each cylinder fires, as a part of the cycle, and how strongly */
  fire: Array<[number, number]>;
  /** engine speeds a loop is made for, turns a minute, idle first */
  rpm: number[];
  /** length of the exhaust in metres, how much its open end sends back, where the walls dull it (Hz) */
  pipe: [number, number, number];
  /** silencer: Hz it lets through, 0 without one; how much of the raw pipe leaks past */
  hush: [number, number];
  /** hiss of the gas leaving */
  rasp: number;
  /** hard knock of a diesel at every firing, tick of valves and chain */
  knock: number;
  tick: number;
  /** how differently one cycle burns from the next */
  rough: number;
  /** opening time of the exhaust, in milliseconds at any speed */
  open: number;
}
export const MAKES: Record<Make, Build> = {
  // four-cylinder diesel pickup, long pipe and a proper silencer
  truck: { turns: 2, fire: [[0, 1], [0.25, 0.94], [0.5, 1.03], [0.75, 0.97]], rpm: [820, 1500, 2500, 3700], pipe: [3.1, 0.62, 1500], hush: [900, 0.34], rasp: 0.2, knock: 0.42, tick: 0.12, rough: 0.12, open: 1.5 },
  // the same block with years on it and a hole in the silencer
  bus: { turns: 2, fire: [[0, 1], [0.25, 0.8], [0.5, 1.06], [0.75, 0.88]], rpm: [760, 1400, 2300, 3400], pipe: [3.6, 0.66, 1300], hush: [1050, 0.5], rasp: 0.28, knock: 0.55, tick: 0.16, rough: 0.18, open: 1.7 },
  // small single with a cargo sidecar, worn silencer
  cub: { turns: 2, fire: [[0, 1]], rpm: [1500, 2900, 4800, 7200], pipe: [0.95, 0.6, 2600], hush: [2300, 0.85], rasp: 0.34, knock: 0.05, tick: 0.3, rough: 0.16, open: 0.9 },
  // 125 single, a little sharper
  bike: { turns: 2, fire: [[0, 1]], rpm: [1450, 3000, 5200, 8200], pipe: [0.85, 0.66, 3200], hush: [3000, 1.1], rasp: 0.36, knock: 0.03, tick: 0.26, rough: 0.1, open: 0.8 },
  // two-stroke twin: a burst every half turn, hardly any silencer, uneven while it idles
  tuk: { turns: 1, fire: [[0, 1], [0.5, 0.72]], rpm: [1150, 2300, 3700, 5400], pipe: [1.25, 0.74, 3000], hush: [3600, 1.5], rasp: 0.4, knock: 0.05, tick: 0.12, rough: 0.3, open: 0.75 },
  // a car engine on a pole with a short straight pipe: nothing between the bang and the ear
  tail: { turns: 2, fire: [[0, 1], [0.25, 0.86], [0.5, 1.1], [0.75, 0.92]], rpm: [900, 1700, 2700, 3900], pipe: [0.75, 0.8, 4200], hush: [0, 1], rasp: 0.2, knock: 0.3, tick: 0.08, rough: 0.2, open: 1.1 },
};
/** What each vehicle in the game runs on, in the order of VEHICLES. */
export const MAKE_OF: Make[] = ['truck', 'bus', 'cub', 'tail', 'tuk', 'bike', 'bus'];

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) & 0xffffff) / 0xffffff;
const TAU = Math.PI * 2;

export function revolve(kind: Make, k: number, sr: number, sec = 1.6): Float32Array {
  const B = MAKES[kind];
  const rpm = B.rpm[k];
  const perCycle = (60 / rpm) * B.turns;
  const cycles = Math.max(8, Math.round(sec / perCycle));
  const n = Math.round(cycles * perCycle * sr);
  const R = rng(7 + k * 31 + kind.length * 977);
  const gas = new Float32Array(n);
  const metal = new Float32Array(n);
  const idle = 1 - k / 3;
  const put = (a: Float32Array, at: number, len: number, f: (t: number) => number) => {
    const i0 = Math.floor(at);
    for (let i = 0; i < len; i++) a[(i0 + i) % n] += f((i + i0 - at + 1) / sr);
  };
  const open = B.open / 1000;
  for (let c = 0; c < cycles; c++) for (const [when, how] of B.fire) {
    const jit = (R() - 0.5) * B.rough * 0.05 * (0.4 + idle);
    const at = ((c + when + jit + 1) / cycles) * n;
    // a cycle now and then hardly burns, most of all while idling
    const v = how * (1 - B.rough * R() * (0.6 + idle)) * (R() < B.rough * 0.16 * idle ? 0.35 : 1);
    // blow-down first, then the piston pushing out the rest
    const rest = Math.min(0.012, perCycle * 0.22);
    put(gas, at, Math.round((rest * 2 + open * 6) * sr), (t) => v * ((t / open) * Math.exp(1 - t / open) + 0.3 * Math.sin(Math.min(1, t / (rest * 2)) * Math.PI) ** 2));
    if (B.knock) {
      const f1 = 1500 + R() * 260;
      const f2 = 2900 + R() * 500;
      put(metal, at - 0.0012 * sr, Math.round(0.012 * sr), (t) => v * B.knock * (Math.sin(TAU * f1 * t) * Math.exp(-t * 520) + 0.55 * Math.sin(TAU * f2 * t) * Math.exp(-t * 800)));
    }
    if (B.tick) for (const q of [0.31, 0.62]) {
      const f = 3300 + R() * 1500;
      const a = B.tick * (0.5 + R() * 0.7);
      put(metal, at + q * (n / cycles), Math.round(0.004 * sr), (t) => a * Math.sin(TAU * f * t) * Math.exp(-t * 1300));
    }
  }
  const noise = new Float32Array(n);
  for (let i = 0; i < n; i++) noise[i] = R() * 2 - 1;
  // gas in the pipe is hot: sound runs at about 480 m/s in it
  const [L, back, dull] = B.pipe;
  const D = Math.max(2, Math.round(((2 * L) / 480) * sr));
  const line = new Float32Array(D);
  const lp = (hz: number) => 1 - Math.exp((-TAU * hz) / sr);
  const [kd, kh, kr] = [lp(dull), lp(B.hush[0] || 9000), lp(6500)];
  let w = 0, last = 0, h1 = 0, h2 = 0, h3 = 0, hp = 0, hl = 0, ns = 0, slow = 0;
  const o = new Float32Array(n);
  // the second time round everything has settled into its repeating state
  for (let i = 0; i < n * 2; i++) {
    const j = i % n;
    w += (line[i % D] - w) * kd;
    const y = gas[j] - back * w;
    line[i % D] = y;
    // what leaves the open end is the change of the flow
    const d = (y - last) * (sr / 5200);
    last = y;
    slow += (Math.abs(y) - slow) * 0.02;
    ns += (noise[j] - ns) * kr;
    const raw = d * 0.75 + y * 0.32 + ns * B.rasp * Math.min(1.6, Math.abs(y) * 0.8 + slow * 0.35);
    let s = raw;
    if (B.hush[0]) {
      h1 += (raw - h1) * kh;
      h2 += (h1 - h2) * kh;
      h3 += (h2 - h3) * kh * 1.6;
      s = h2 * 1.5 + (h2 - h3) * 0.8 + raw * B.hush[1] * 0.5;
    }
    s += metal[j] * 0.5;
    hp = 0.9965 * (hp + s - hl);
    hl = s;
    if (i >= n) o[j] = hp;
  }
  return level(o, 0.17);
}
/** Same loudness for every loop, peaks rounded instead of cut. */
function level(o: Float32Array, rms: number) {
  let e = 0;
  for (const s of o) e += s * s;
  const g = rms / Math.sqrt(e / o.length || 1);
  for (let i = 0; i < o.length; i++) {
    const s = o[i] * g;
    o[i] = Math.abs(s) < 0.6 ? s : Math.sign(s) * (0.6 + 0.35 * Math.tanh((Math.abs(s) - 0.6) / 0.35));
  }
  return o;
}

/** Horns: a steel disc hammered a few hundred times a second. Notes, where the disc rings, how thin it is, seconds. */
const HORNS: Record<Make, { hz: number[]; ring: number; thin: number; sec: number } | null> = {
  truck: { hz: [415, 502], ring: 2300, thin: 0.55, sec: 0.5 },
  bus: { hz: [392, 494, 588], ring: 2000, thin: 0.45, sec: 0.62 },
  cub: { hz: [438], ring: 3100, thin: 0.95, sec: 0.3 },
  bike: { hz: [452], ring: 3300, thin: 0.9, sec: 0.32 },
  tuk: { hz: [520], ring: 2700, thin: 0.8, sec: 0.36 },
  // nobody fits one to a boat
  tail: null,
};
export function hornOf(kind: Make, sr: number): Float32Array | null {
  const H = HORNS[kind];
  if (!H) return null;
  const n = Math.round((H.sec + 0.09) * sr);
  const o = new Float32Array(n);
  const R = rng(kind.length * 331 + 5);
  for (const f0 of H.hz) {
    const top = Math.floor((sr * 0.45) / f0);
    for (let h = 1; h <= top; h++) {
      const f = f0 * h;
      const a = (1 / h ** (1.15 - H.thin * 0.35)) * (h === 1 ? 1 - H.thin * 0.55 : 1) + 0.62 * Math.exp(-(((f - H.ring) / 720) ** 2)) + 0.2 * Math.exp(-(((f - H.ring * 1.9) / 900) ** 2));
      const ph0 = R() * TAU;
      let ph = ph0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        // the disc needs a moment to find its note, and the overtones come in after it
        ph += (TAU * f * (1 - 0.035 * Math.exp(-t * 70))) / sr;
        const e = Math.min(1, t / (0.008 + 0.0009 * h)) * (t < H.sec ? 1 : Math.exp(-(t - H.sec) * (60 + 5 * h)));
        o[i] += Math.sin(ph) * a * e;
      }
    }
  }
  let m = 0;
  for (let i = 0; i < n; i++) {
    o[i] = Math.tanh((o[i] / H.hz.length) * 0.9);
    m = Math.max(m, Math.abs(o[i]));
  }
  for (let i = 0; i < n; i++) o[i] *= (0.85 / m) * Math.min(1, (n - i) / 200);
  return o;
}
