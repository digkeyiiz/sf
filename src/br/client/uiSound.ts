import { clip, decodeBank } from './bank';
import { prefs } from './prefs';

/** Interface sounds and the menu score, synthesised so there is nothing to download. */
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let hall: ConvolverNode | null = null;
let level = 0.8;

function boot(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext({ latencyHint: 'interactive' });
  } catch {
    return null;
  }
  out = ctx.createGain();
  out.gain.value = level;
  out.connect(ctx.destination);
  // a large metal hall: decaying noise, darker towards the end
  const n = Math.floor(ctx.sampleRate * 3.4);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      lp += (Math.random() * 2 - 1 - lp) * (0.5 * (1 - t) + 0.04);
      d[i] = lp * (1 - t) ** 3.2;
    }
  }
  hall = ctx.createConvolver();
  hall.buffer = b;
  hall.connect(out);
  return ctx;
}
export function uiVolume(master: number, ui: number) {
  level = (master / 100) * (ui / 100);
  if (ctx && out) out.gain.setTargetAtTime(level, ctx.currentTime, 0.05);
}
function env(g: GainNode, t: number, peak: number, a: number, d: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
let noise: AudioBuffer | null = null;
function hiss(c: AudioContext) {
  if (!noise) {
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = noise;
  s.loopStart = Math.random() * 0.5;
  s.loop = true;
  return s;
}
function click(freq: number, q: number, peak: number, d: number, wet = 0) {
  const c = ctx;
  if (!c || !out || c.state !== 'running') return;
  const t = c.currentTime;
  const s = hiss(c);
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  env(g, t, peak, 0.002, d);
  s.connect(f).connect(g).connect(out);
  if (wet && hall) {
    const w = c.createGain();
    w.gain.value = wet;
    g.connect(w).connect(hall);
  }
  s.start(t);
  s.stop(t + d + 0.05);
}
function thud(f0: number, f1: number, peak: number, d: number, wet = 0) {
  const c = ctx;
  if (!c || !out || c.state !== 'running') return;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.7);
  const g = c.createGain();
  env(g, t, peak, 0.004, d);
  o.connect(g).connect(out);
  if (wet && hall) {
    const w = c.createGain();
    w.gain.value = wet;
    g.connect(w).connect(hall);
  }
  o.start(t);
  o.stop(t + d + 0.05);
}
let hoverAt = 0;
export const ui = {
  hover() {
    const n = performance.now();
    if (n - hoverAt < 45) return;
    hoverAt = n;
    click(3100, 5, 0.09, 0.028);
  },
  select() {
    click(1700, 3, 0.3, 0.05);
    thud(190, 80, 0.22, 0.09);
  },
  back() {
    click(900, 2.5, 0.24, 0.06);
  },
  step() {
    click(2300, 6, 0.2, 0.035);
  },
  deny() {
    thud(130, 90, 0.3, 0.14);
  },
  /** The big one: committing to a match. */
  deploy() {
    thud(120, 32, 0.95, 1.3, 0.5);
    click(700, 0.7, 0.4, 0.22, 0.5);
    click(2600, 2, 0.24, 0.05);
  },
  /** One tick of the runway countdown; the last three are lower. */
  tick(last: boolean) {
    thud(last ? 420 : 640, last ? 210 : 420, last ? 0.32 : 0.12, last ? 0.12 : 0.05, last ? 0.2 : 0);
  },
  /** Light over the jump door turns green. */
  green() {
    for (const d of [0, 130]) setTimeout(() => thud(880, 870, 0.2, 0.09), d);
  },
  kill(head: boolean) {
    thud(head ? 300 : 230, 70, 0.4, 0.16);
    click(head ? 4200 : 2800, 7, 0.26, 0.07, 0.12);
  },
  type() {
    click(2400 + Math.random() * 900, 8, 0.045, 0.018);
  },
};

/** Slow brass-like chords over a low drone, with distant guns. Starts on the first touch, as browsers require. */
class Score {
  private g: GainNode | null = null;
  private timer = 0;
  private bar = 0;
  private want = false;
  private nodes: AudioScheduledSourceNode[] = [];
  private unhook: (() => void) | null = null;
  play() {
    this.want = true;
    const go = () => {
      const c = boot();
      if (!c) return;
      void c.resume().then(() => this.want && !this.g && this.begin());
      this.unhook?.();
      this.unhook = null;
    };
    if (ctx?.state === 'running') return void (this.g || this.begin());
    if (this.unhook) return;
    window.addEventListener('pointerdown', go, { capture: true });
    window.addEventListener('keydown', go, { capture: true });
    this.unhook = () => {
      window.removeEventListener('pointerdown', go, true);
      window.removeEventListener('keydown', go, true);
    };
  }
  volume() {
    if (this.g && ctx) this.g.gain.setTargetAtTime((prefs.get().music / 100) * 0.5, ctx.currentTime, 0.4);
  }
  private begin() {
    const c = ctx!;
    const g = (this.g = c.createGain());
    g.gain.value = 0.0001;
    g.gain.setTargetAtTime((prefs.get().music / 100) * 0.5, c.currentTime, 2.2);
    g.connect(out!);
    // drone: two slightly detuned lows through a slow filter
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 170;
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = 0.06;
    lg.gain.value = 70;
    lfo.connect(lg).connect(f.frequency);
    lfo.start();
    this.nodes.push(lfo);
    for (const [hz, type, k] of [[36.71, 'sawtooth', 0.26], [36.93, 'sawtooth', 0.22], [73.42, 'triangle', 0.16]] as const) {
      const o = c.createOscillator();
      const q = c.createGain();
      o.type = type;
      o.frequency.value = hz;
      q.gain.value = k;
      o.connect(q).connect(f);
      o.start();
      this.nodes.push(o);
    }
    f.connect(g);
    // the front, far off, and the wind in front of it: recordings, once they are in
    void decodeBank(c, ['amb']).then(() => {
      if (this.g !== g) return;
      for (const [key, v] of [['amb.shore', 0.5], ['amb.wind', 0.18]] as const) {
        const q = clip(key);
        if (!q) continue;
        const s = c.createBufferSource();
        s.buffer = q.buf;
        s.loop = true;
        const k = c.createGain();
        k.gain.setValueAtTime(0.0001, c.currentTime);
        k.gain.setTargetAtTime(v, c.currentTime, 2);
        s.connect(k).connect(g);
        s.start(0, Math.random() * q.buf.duration);
        this.nodes.push(s);
      }
    });
    this.bar = 0;
    const next = () => {
      this.phrase();
      this.timer = window.setTimeout(next, 7600);
    };
    this.timer = window.setTimeout(next, 900);
  }
  private phrase() {
    const c = ctx;
    if (!c || !this.g || c.state !== 'running' || document.hidden) return;
    const t = c.currentTime + 0.05;
    // D minor, B flat, G minor, A: root, fifth, tenth
    const chord = [[73.42, 110, 174.61, 220], [58.27, 116.54, 174.61, 233.08], [48.999, 98, 146.83, 233.08], [55, 110, 164.81, 277.18]][this.bar++ % 4];
    chord.forEach((hz, i) => {
      for (const det of [-5, 4]) {
        const o = c.createOscillator();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        o.type = 'sawtooth';
        o.frequency.value = hz;
        o.detune.value = det + Math.random() * 3;
        f.type = 'lowpass';
        f.Q.value = 0.6;
        f.frequency.setValueAtTime(120, t);
        f.frequency.linearRampToValueAtTime(i > 2 ? 620 : 420, t + 3);
        f.frequency.linearRampToValueAtTime(120, t + 7.2);
        const k = [0.1, 0.075, 0.05, 0.036][i];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(k, t + 2.6);
        g.gain.linearRampToValueAtTime(0.0001, t + 7.7);
        o.connect(f).connect(g);
        g.connect(this.g!);
        const w = c.createGain();
        w.gain.value = 0.9;
        g.connect(w).connect(hall!);
        o.start(t);
        o.stop(t + 7.8);
      }
    });
    // field drum on the first beat, answered by far artillery
    const hit = (at: number, f0: number, v: number, d: number, wet: number) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.setValueAtTime(f0, at);
      o.frequency.exponentialRampToValueAtTime(30, at + d * 0.6);
      env(g, at, v, 0.006, d);
      o.connect(g);
      g.connect(this.g!);
      const w = c.createGain();
      w.gain.value = wet;
      g.connect(w).connect(hall!);
      o.start(at);
      o.stop(at + d + 0.1);
    };
    hit(t, 92, 0.62, 0.9, 0.5);
    if (this.bar % 2 === 0) {
      hit(t + 5.7, 80, 0.3, 0.5, 0.5);
      hit(t + 6.18, 80, 0.36, 0.5, 0.5);
    }
    if (Math.random() < 0.7) hit(t + 2 + Math.random() * 2.5, 55, 0.24, 1.8, 0.9);
  }
  stop(sec = 1.2) {
    this.want = false;
    this.unhook?.();
    this.unhook = null;
    clearTimeout(this.timer);
    if (!this.g || !ctx) return;
    const g = this.g;
    const nodes = this.nodes;
    this.g = null;
    this.nodes = [];
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(0.0001, ctx.currentTime, sec / 4);
    setTimeout(() => {
      nodes.forEach((n) => n.stop());
      g.disconnect();
    }, sec * 1000 + 200);
  }
}
export const score = new Score();
/** Interface sounds need a running context even when the music is off. */
export function wakeUiSound() {
  const c = boot();
  if (c && c.state !== 'running') void c.resume();
}
