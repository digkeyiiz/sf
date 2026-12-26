import type { GunId } from '../shared/items';
import type { Ground } from './sound3d';

export type Sample = Float32Array<ArrayBuffer>;
/** Voicing of each weapon: snap of the round, weight of the blast, its pitch, how long it rolls, action noise. */
interface Tone { snap: number; boom: number; hz: number; len: number; mech: number; bright: number; far: number }
export const TONE: Record<GunId, Tone> = {
  ac5: { snap: 1.0, boom: 0.85, hz: 118, len: 0.20, mech: 0.35, bright: 5200, far: 620 },
  ac7: { snap: 0.95, boom: 1.1, hz: 92, len: 0.24, mech: 0.42, bright: 4100, far: 680 },
  rf5: { snap: 1.0, boom: 1.2, hz: 84, len: 0.27, mech: 0.3, bright: 4400, far: 740 },
  dm7: { snap: 1.1, boom: 1.25, hz: 76, len: 0.32, mech: 0.3, bright: 4600, far: 900 },
  sn8: { snap: 1.25, boom: 1.6, hz: 58, len: 0.46, mech: 0, bright: 4300, far: 1100 },
  sm9: { snap: 0.62, boom: 0.62, hz: 152, len: 0.13, mech: 0.42, bright: 3700, far: 400 },
  sl9: { snap: 0.8, boom: 0.55, hz: 168, len: 0.12, mech: 0.3, bright: 5000, far: 440 },
  lm5: { snap: 0.98, boom: 0.95, hz: 108, len: 0.22, mech: 0.5, bright: 4800, far: 680 },
  hm7: { snap: 1.05, boom: 1.4, hz: 74, len: 0.3, mech: 0.5, bright: 4000, far: 860 },
  sg12: { snap: 0.8, boom: 1.5, hz: 66, len: 0.36, mech: 0, bright: 2900, far: 700 },
  pt9: { snap: 0.95, boom: 1.05, hz: 104, len: 0.22, mech: 0.3, bright: 3900, far: 560 },
};

/**
 * Draws every sound of the island as plain numbers. No audio context in here, so it runs in a worker
 * while the map loads and the frame loop never has to stop for it.
 */
export class Synth {
  bank = new Map<string, Sample>();
  constructor(private sr: number) {}
  /** Echo of a room (gap 0) or of the hills (gap 1), one channel. */
  echo(sec: number, bright: number, gap: number): Sample {
    const n = Math.floor(this.sr * sec);
    const d: Sample = new Float32Array(n);
    let lp = 0;
    const taps = Array.from({ length: gap ? 7 : 0 }, () => 0.07 + Math.random() * sec * 0.55);
    for (let i = 0; i < n; i++) {
      const t = i / this.sr;
      let e = gap ? 0.25 * Math.min(1, t / 0.12) * Math.exp((-t / sec) * 4.2) : Math.exp((-t / sec) * 5.5);
      for (const q of taps) if (t > q) e += Math.exp(-(t - q) * 26) * 0.55 * Math.exp((-q / sec) * 2.6); // ridges answering one after another
      const k = bright * (gap ? Math.exp(-t * 0.9) : 1);
      lp += (Math.random() * 2 - 1 - lp) * k;
      d[i] = lp * e;
    }
    return d;
  }
  private make(key: string, sec: number, f: (t: number, n: () => number, i: number) => number): Sample {
    const known = this.bank.get(key);
    if (known) return known;
    const sr = this.sr;
    const N = Math.floor(sr * sec);
    const d: Sample = new Float32Array(N);
    const n = () => Math.random() * 2 - 1;
    let pk = 0;
    for (let i = 0; i < N; i++) {
      const v = Math.tanh(f(i / sr, n, i));
      d[i] = v;
      pk = Math.max(pk, Math.abs(v));
    }
    const fade = Math.floor(sr * 0.012);
    for (let i = 0; i < N; i++) d[i] *= (0.95 / Math.max(0.05, pk)) * Math.min(1, (N - i) / fade);
    this.bank.set(key, d);
    return d;
  }
  /** One-pole helpers keep the drawing loops readable. */
  private lp(hz: number) {
    const k = 1 - Math.exp((-2 * Math.PI * hz) / this.sr);
    let s = 0;
    return (v: number) => (s += (v - s) * k);
  }
  private bp(hz: number, q: number) {
    const w = (2 * Math.PI * hz) / this.sr;
    const al = Math.sin(w) / (2 * q);
    const a0 = 1 + al;
    const [b0, a1, a2] = [al / a0, (-2 * Math.cos(w)) / a0, (1 - al) / a0];
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    return (x: number) => {
      const y = b0 * (x - x2) - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      return y;
    };
  }
  /** Every sample there is, the ones needed first in front. */
  *all() {
    for (const id of ['ac5', 'ac7', 'rf5', 'sm9', 'sn8', 'sg12', 'dm7', 'sl9', 'pt9', 'lm5', 'hm7'] as GunId[]) {
      yield this.report(id);
      yield this.roll(id);
    }
    for (const g of ['grass', 'sand', 'stone', 'wood', 'metal', 'water'] as const) for (let i = 0; i < 6; i++) yield this.stepSample(g, i);
    for (let i = 0; i < 3; i++) yield this.gear(i);
    for (const k of ['reload', 'cloth', 'pick', 'drop', 'land', 'swim', 'bolt', 'glass'] as const) yield this.small(k);
    for (const k of ['dirt', 'stone', 'wood', 'metal', 'water', 'blood']) for (let v = 0; v < 3; v++) yield this.hit(k, v);
    yield this.whip();
    yield this.hiss();
    for (let v = 0; v < 3; v++) yield this.small('fire', v);
    for (let v = 0; v < 4; v++) yield this.breath(v);
    for (const [big, soft] of [[true, false], [false, false], [true, true]]) yield this.tink(big, soft);
    for (const id of Object.keys(TONE) as GunId[]) yield this.hushed(id);
  }
  /** One breath of someone who has been running: a sharp pull in, a longer push out. */
  breath(v: number) {
    const a = this.bp(1500 + v * 130, 1.1);
    const b = this.bp(760 + v * 70, 1.3);
    const c = this.bp(2700, 2);
    const inn = 0.34 + v * 0.02;
    return this.make('br' + v, 0.98, (t, n) => {
      const w = n();
      const i = t < inn ? Math.pow(Math.sin((Math.PI * t) / inn), 1.4) : 0;
      const o = t > inn + 0.05 ? Math.pow(Math.max(0, Math.sin((Math.PI * Math.min(1, (t - inn - 0.05) / 0.56)))), 0.8) * Math.exp(-(t - inn) * 1.6) : 0;
      return a(w) * i * 1.5 + c(w) * i * 0.35 + b(w) * o * 2.6;
    });
  }
  report(id: GunId) {
    const T = TONE[id];
    const l1 = this.lp(T.bright);
    const l2 = this.lp(T.hz * 7);
    const l3 = this.lp(T.hz * 2.4);
    const l4 = this.lp(1500);
    const m = this.bp(2900, 5);
    const m2 = this.bp(1750, 7);
    let ph = 0;
    const sr = this.sr;
    return this.make('r' + id, T.len * 2.6 + 0.12, (t, n) => {
      const w = n();
      const snap = l1(w) * Math.exp(-t * 210) * 3.4 * T.snap;
      const body = l2(n()) * Math.exp(-t * (7.5 / T.len) * 0.75) * 5.2 * T.boom;
      const sub = l3(n()) * Math.exp((-t * 4.2) / T.len) * 6.5 * T.boom;
      ph += (2 * Math.PI * T.hz * (1 + 2.2 * Math.exp(-t * 60))) / sr;
      const thump = Math.sin(ph) * Math.exp((-t * 5) / T.len) * 1.15 * T.boom;
      const air = l4(n()) * Math.exp((-t * 2.6) / T.len) * 0.5;
      const c = t - 0.045;
      const c2 = t - 0.078;
      const mech = T.mech * ((c > 0 ? m(n()) * Math.exp(-c * 120) * 5 : 0) + (c2 > 0 ? m2(n()) * Math.exp(-c2 * 90) * 6 : 0));
      return (snap + body + sub + thump + air) * Math.min(1, t * 9000) + mech;
    });
  }
  roll(id: GunId) {
    const T = TONE[id];
    const a = this.lp(T.hz * 5);
    const b = this.lp(T.hz * 2.2);
    const c = this.lp(900);
    const e = Array.from({ length: 9 }, (_, i) => [0.03 + i * 0.13 + Math.random() * 0.12, Math.exp(-i * 0.42) * (0.5 + Math.random() * 0.6)]);
    return this.make('f' + id, 2.1, (t, n) => {
      let q = Math.exp(-t * 22) * 1.1;
      for (const [at, g] of e) if (t > at) q += g * Math.min(1, (t - at) * 40) * Math.exp(-(t - at) * 7) * 0.5;
      const w = n();
      return (a(w) * 3.2 + b(n()) * 6 + c(w) * 0.35 * Math.exp(-t * 14)) * q;
    });
  }
  hushed(id: GunId) {
    const T = TONE[id];
    const a = this.lp(1300);
    const b = this.lp(T.hz * 3);
    const m = this.bp(3100, 4);
    const m2 = this.bp(2100, 6);
    return this.make('q' + id, 0.24, (t, n) => a(n()) * Math.exp(-t * 48) * 3 + b(n()) * Math.exp(-t * 26) * 4.2 * T.boom + (t > 0.03 ? m(n()) * Math.exp(-(t - 0.03) * 110) * 4 : 0) + (t > 0.062 ? m2(n()) * Math.exp(-(t - 0.062) * 90) * 4 : 0));
  }
  whip() {
    const h = this.lp(9000);
    const l = this.lp(1700);
    return this.make('whip', 0.16, (t, n) => {
      const w = n();
      // the N-wave: two shocks a fraction of a millisecond apart
      const N = t < 0.00045 ? 1 - t / 0.000225 : 0;
      return N * 3.5 + (h(w) - l(w)) * Math.exp(-t * 70) * 2.4 + l(w) * Math.exp(-t * 34) * 1.2;
    });
  }
  hiss() {
    const sr = this.sr;
    let ph = 0;
    const a = this.bp(3600, 1.6);
    return this.make('hiss', 0.28, (t, n) => {
      ph += (2 * Math.PI * (3300 * Math.exp(-t * 6) + 700)) / sr;
      return a(n()) * Math.sin(Math.min(1, t / 0.28) * Math.PI) ** 2 * 2.4 + Math.sin(ph) * 0.05 * Math.exp(-t * 9);
    });
  }
  stepSample(g: Exclude<Ground, 'dirt'>, i: number) {
    const r = () => 0.85 + Math.random() * 0.3;
    const heel = this.lp({ grass: 210, sand: 170, stone: 420, wood: 300, metal: 480, water: 260 }[g] * r());
    const top = this.bp({ grass: 3600, sand: 1700, stone: 2700, wood: 1500, metal: 2900, water: 1300 }[g] * r(), { grass: 0.7, sand: 0.6, stone: 1.1, wood: 1.6, metal: 1.8, water: 0.7 }[g]);
    const toe = 0.055 + Math.random() * 0.03;
    const modes = g === 'wood' ? [[132, 34, 0.9], [247, 46, 0.5], [418, 70, 0.22]] : g === 'metal' ? [[318, 13, 0.42], [742, 10, 0.3], [1386, 15, 0.2], [2210, 22, 0.1]] : g === 'stone' ? [[190, 90, 0.35]] : [];
    const ms = modes.map(([f, k, a]) => [f * r(), k, a * r()]);
    const grit = this.bp(g === 'stone' ? 4800 : 5200, 0.8);
    let gr = 0;
    return this.make(`s${g}${i}`, g === 'metal' ? 0.42 : g === 'water' ? 0.36 : 0.24, (t, n) => {
      const w = n();
      const e1 = Math.exp(-t * (g === 'sand' ? 30 : g === 'grass' ? 34 : 60));
      const q = t - toe;
      const e2 = q > 0 ? Math.exp(-q * (g === 'grass' ? 24 : 40)) * 0.7 : 0;
      let v = heel(w) * (e1 + e2 * 0.6) * 6;
      // blades and grains are many tiny contacts, not one noise
      if (Math.random() < (g === 'grass' ? 0.022 : g === 'sand' ? 0.05 : 0.01)) gr = 1;
      gr *= 0.985;
      const ch = g === 'grass' || g === 'sand' ? 0.35 + gr * 1.1 : 1;
      v += top(n()) * ((g === 'stone' ? Math.exp(-t * 130) * 2.6 : e1) + e2) * ch * { grass: 1.3, sand: 1.25, stone: 1, wood: 0.8, metal: 0.8, water: 1.5 }[g];
      if (g === 'stone') v += grit(n()) * e2 * 0.7;
      for (const [f, k, a] of ms) v += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * k) * a + (q > 0 ? Math.sin(2 * Math.PI * f * 1.03 * q) * Math.exp(-q * k) * a * 0.45 : 0);
      if (g === 'water') v += Math.sin(2 * Math.PI * (380 + 900 * t * 3) * t) * Math.exp(-((t - 0.12) ** 2) * 900) * 0.5 + top(n()) * Math.exp(-((t - 0.13) ** 2) * 220) * 0.9;
      return v * Math.min(1, t * 700);
    });
  }
  gear(i: number) {
    const a = this.bp(2600 + i * 500, 1.2);
    const b = this.bp(5200, 3);
    const k = 0.03 + Math.random() * 0.04;
    return this.make('g' + i, 0.2, (t, n) => a(n()) * Math.sin(Math.min(1, t / 0.2) * Math.PI) * 0.8 + (t > k ? b(n()) * Math.exp(-(t - k) * 130) * 1.6 : 0));
  }
  small(kind: 'reload' | 'cloth' | 'pick' | 'drop' | 'land' | 'swim' | 'bolt' | 'fire' | 'glass' | 'tyre', take = Math.floor(Math.random() * 3)) {
    const a = this.bp(2400, 4);
    const b = this.bp(1300, 5);
    const c = this.bp(3400, 6);
    const l = this.lp(240);
    const s = this.bp(1100, 0.6);
    const k = (t: number, at: number, r: number) => (t > at ? Math.exp(-(t - at) * r) : 0);
    if (kind === 'reload') return this.make('reload', 1.75, (t, n) => a(n()) * (k(t, 0.12, 90) + k(t, 1.02, 70) * 1.3) * 5 + b(n()) * (k(t, 0.17, 60) + k(t, 1.06, 60) * 1.4) * 5 + c(n()) * (k(t, 1.42, 110) + k(t, 1.55, 90) * 1.4) * 5 + s(n()) * Math.exp(-((t - 0.6) ** 2) * 18) * 0.25);
    if (kind === 'bolt') return this.make('bolt', 0.7, (t, n) => a(n()) * (k(t, 0.02, 90) + k(t, 0.42, 80)) * 5 + b(n()) * (k(t, 0.2, 45) * 0.8 + k(t, 0.46, 50)) * 5 + c(n()) * k(t, 0.24, 100) * 4);
    if (kind === 'cloth') return this.make('cloth', 0.9, (t, n) => s(n()) * (Math.exp(-((t - 0.2) ** 2) * 90) + Math.exp(-((t - 0.55) ** 2) * 70) * 0.8) + c(n()) * k(t, 0.36, 60));
    // overlapping half-second pieces of a low roar with crackle in it
    if (kind === 'fire') return this.make('fire' + take, 0.95, (t, n) => {
      const w = Math.sin(Math.min(1, t / 0.95) * Math.PI);
      const x = n();
      return (l(x) * 3.4 + s(x) * 0.35) * w + (Math.abs(n()) > 0.9985 ? n() * 6 : 0) * w + a(Math.abs(n()) > 0.998 ? n() * 9 : 0) * w * 2;
    });
    if (kind === 'glass') return this.make('glass', 0.8, (t, n) => {
      const x = n();
      let v = c(x) * (k(t, 0, 34) * 4 + k(t, 0.05, 28) * 2.4 + k(t, 0.13, 30) * 1.4);
      for (const [f, at] of [[4100, 0], [5300, 0.03], [6700, 0.06], [3600, 0.11], [7400, 0.17]]) v += Math.sin(t * f * 6.283) * k(t, at, 26) * 0.16;
      return v + l(x) * k(t, 0.01, 12) * 4;
    });
    // a flat bang with the air rushing out behind it
    if (kind === 'tyre') return this.make('tyre', 1.5, (t, n) => l(n()) * Math.exp(-t * 26) * 11 + s(n()) * Math.exp(-t * 34) * 3 + (c(n()) * 1.5 + a(n()) * 0.7) * Math.min(1, t * 60) * Math.exp(-t * 2.8) * 0.9);
    if (kind === 'pick') return this.make('pick', 0.42, (t, n) => s(n()) * Math.exp(-((t - 0.1) ** 2) * 160) * 1.1 + a(n()) * k(t, 0.17, 80) * 3 + b(n()) * k(t, 0.2, 60) * 2.4);
    if (kind === 'drop') return this.make('drop', 0.5, (t, n) => l(n()) * (k(t, 0.0, 40) + k(t, 0.13, 50) * 0.5) * 7 + a(n()) * (k(t, 0.004, 60) + k(t, 0.14, 70) * 0.7 + k(t, 0.22, 90) * 0.4) * 3);
    if (kind === 'land') return this.make('land', 0.4, (t, n) => l(n()) * Math.exp(-t * 20) * 9 + s(n()) * Math.exp(-t * 26) * 1.6 + a(n()) * k(t, 0.03, 60) * 1.6);
    return this.make('swim', 0.95, (t, n) => s(n()) * (Math.exp(-((t - 0.2) ** 2) * 60) + Math.exp(-((t - 0.52) ** 2) * 26) * 0.6) * 1.5 + l(n()) * Math.exp(-((t - 0.24) ** 2) * 50) * 3);
  }
  hit(k: string, v = Math.floor(Math.random() * 3)) {
    const a = this.bp({ dirt: 900, stone: 3400, wood: 1400, metal: 2600, water: 1500, blood: 500 }[k] ?? 1500, 1);
    const l = this.lp({ dirt: 320, stone: 700, wood: 420, metal: 900, water: 500, blood: 300 }[k] ?? 400);
    const f = [1650, 2280, 3120].map((q) => q * (0.85 + Math.random() * 0.35));
    const ric = k === 'metal' || (k === 'stone' && v === 0);
    const sr = this.sr;
    let ph = 0;
    return this.make(`h${k}${v}`, ric ? 0.7 : 0.26, (t, n) => {
      let y = l(n()) * Math.exp(-t * 40) * 5 + a(n()) * Math.exp(-t * (k === 'dirt' ? 34 : 62)) * 2.6;
      if (k === 'metal') for (const q of f) y += Math.sin(2 * Math.PI * q * t) * Math.exp(-t * 15) * 0.32;
      if (ric) {
        ph += (2 * Math.PI * (3400 * Math.exp(-t * 2.4) + 500)) / sr;
        y += Math.sin(ph + Math.sin(t * 190) * 0.6) * Math.min(1, t * 30) * Math.exp(-t * 6.5) * 0.28;
      }
      return y;
    });
  }
  tink(big: boolean, soft: boolean) {
    const f = (big ? [1900, 3100, 4700] : [3300, 5200, 7900]).map((q) => q * (0.94 + Math.random() * 0.12));
    if (soft) {
      const a = this.bp(1600, 1);
      return this.make('case-soft', 0.08, (t, n) => a(n()) * Math.exp(-t * 70));
    }
    return this.make('case' + big, 0.4, (t) => [0, 0.11, 0.18].reduce((s, at, i) => s + (t > at ? f.reduce((q, h, j) => q + Math.sin(2 * Math.PI * h * (1 + i * 0.01) * (t - at)) * Math.exp(-(t - at) * (24 + j * 14)), 0) * [1, 0.5, 0.25][i] : 0), 0));
  }
}
