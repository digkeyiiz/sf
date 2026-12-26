import type { Vector3 } from 'three';
import { mixer } from './mixer';
import { angDiff, clamp, lerp } from '../shared/rng';
import type { Car } from './vehicles';
import type { GunId } from '../shared/items';
import { Ears, type Ground } from './sound3d';
import { clip, decodeBank, pick } from './bank';
import { grocer, longtail, rooster, tuktuk } from './thai';

export interface AudioScene {
  cam: Vector3;
  yaw: number;
  height: number;
  mode: number;
  fall: number;
  forest: number;
  sea: number;
  indoor: number;
  rain: number;
  /** the nearest grocery truck with its music on */
  van: { x: number; z: number; d: number } | null;
  /** a yard with chickens close by */
  yard?: { x: number; y: number; z: number } | null;
  cars: Car[];
  own: number;
  gas: number;
  /** 0 to 1: how hard the present gust blows where the listener stands, the same one that bends the trees */
  gust: number;
  /** 0 by day, 1 at night */
  night: number;
  /** ears under the surface */
  under: boolean;
  /** infected town: no birds, a cold wind */
  eerie?: number;
}
interface Loop { src: AudioScheduledSourceNode[]; f: BiquadFilterNode; g: GainNode; p: StereoPannerNode; rec: boolean }
interface Engine { car: number; alt: Partial<Record<2 | 3 | 4 | 5, { s: AudioBufferSourceNode; g: GainNode }>>; lo: AudioBufferSourceNode | null; hi: AudioBufferSourceNode | null; gl: GainNode; gh: GainNode; o1: OscillatorNode; o2: OscillatorNode; syn: GainNode; n: AudioBufferSourceNode; f: BiquadFilterNode; nf: BiquadFilterNode; ng: GainNode; g: GainNode; p: StereoPannerNode; rpm: number; gear: number }

/** Everything that keeps the island from being silent: wind, leaves, surf, insects, birds, roosters and engines. Recorded where the bank has it, synthesised until then. */
export class BrAudio {
  private ctx: AudioContext | null = null;
  private amb!: GainNode;
  private sfx!: GainNode;
  private noise!: AudioBuffer;
  private wind!: Loop;
  private rustle!: Loop;
  private sea!: Loop;
  private cicada!: Loop;
  private rain!: Loop;
  private rainLow!: Loop;
  private birds!: Loop;
  private night!: Loop;
  private under!: Loop;
  private eerie!: Loop;
  private duckA!: GainNode;
  private tyre!: Loop;
  private skid!: Loop;
  private speaker!: { g: GainNode; f: BiquadFilterNode; p: StereoPannerNode; s: AudioBufferSourceNode };
  private own: { boat: AudioBuffer; tuk: AudioBuffer; cock: AudioBuffer } | null = null;
  private cock = 9;
  private engines: Engine[] = [];
  private t = 0;
  private bird = 2;
  private cic = 0;
  private cicT = 6;
  private dead = false;

  /** Decodes what a match needs from its first second; a slow line does not hold the match up for long. */
  prepare(sec = 8, dead = false): Promise<void> {
    const c = mixer.context();
    if (!c) return Promise.resolve();
    void decodeBank(c, dead ? ['gun', 'step', 'hit', 'dead', 'voice', 'amb'] : undefined);
    return Promise.race([decodeBank(c, dead ? ['gun', 'step', 'hit', 'dead'] : ['gun', 'step', 'hit']), new Promise<void>((r) => setTimeout(r, sec * 1000))]);
  }
  private boot(): boolean {
    if (this.ctx) return true;
    const a = mixer.out('ambience');
    const b = mixer.out('sfx');
    if (!a || !b || this.dead) return false;
    const ctx = (this.ctx = a.ctx);
    this.amb = ctx.createGain();
    const cut = ctx.createBiquadFilter();
    cut.type = 'highpass';
    cut.frequency.value = 38; // keep sub-sonic noise from eating headroom
    // nature steps back for a moment when a gun goes off next to the ear, as hearing does
    this.duckA = ctx.createGain();
    this.amb.connect(cut).connect(this.duckA).connect(a.out);
    this.sfx = ctx.createGain();
    this.sfx.connect(b.out);
    const ready = decodeBank(ctx);
    const N = Math.floor(ctx.sampleRate * 5);
    this.noise = ctx.createBuffer(1, N, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < N; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.95 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.05) * 1.6;
    }
    // hide the loop seam
    const X = Math.floor(ctx.sampleRate * 0.25);
    for (let i = 0; i < X; i++) d[N - X + i] = lerp(d[N - X + i], d[i], i / X);
    this.wind = this.loop('bandpass', 380, 0.6, this.amb);
    this.rustle = this.loop('highpass', 2600, 0.5, this.amb);
    this.sea = this.loop('lowpass', 520, 0.4, this.amb);
    this.rain = this.loop('highpass', 1900, 0.3, this.amb);
    this.rainLow = this.loop('bandpass', 620, 0.5, this.amb);
    this.birds = this.loop('highpass', 3000, 0.5, this.amb);
    this.night = this.loop('highpass', 3000, 0.5, this.amb);
    this.under = this.loop('lowpass', 200, 0.5, this.sfx);
    this.eerie = this.loop('bandpass', 300, 2, this.amb);
    void ready.then(() => {
      if (this.dead || !this.ctx) return;
      for (const [l, key] of [[this.wind, 'amb.wind'], [this.rustle, 'amb.leaf'], [this.sea, 'amb.sea'], [this.rain, 'amb.rain'], [this.rainLow, 'amb.roof'], [this.birds, 'amb.wood'], [this.night, 'amb.night'], [this.under, 'amb.under'], [this.eerie, 'amb.eerie']] as const) this.record(l, key);
    });
    this.tyre = this.loop('lowpass', 420, 0.6, this.sfx);
    this.skid = this.loop('bandpass', 1450, 5, this.sfx);
    this.cicada = this.loop('bandpass', 5100, 9, this.amb);
    const am = ctx.createOscillator();
    am.type = 'sawtooth';
    am.frequency.value = 47;
    const mod = ctx.createGain();
    mod.gain.value = 0.55;
    const depth = ctx.createGain();
    depth.gain.value = 0.45;
    am.connect(depth).connect(mod.gain);
    this.cicada.f.disconnect();
    this.cicada.f.connect(mod).connect(this.cicada.g);
    am.start();
    this.cicada.src.push(am);
    const buf = (d: Float32Array) => {
      const b = ctx.createBuffer(1, d.length, ctx.sampleRate);
      b.copyToChannel(d as Float32Array<ArrayBuffer>, 0);
      return b;
    };
    this.own = { boat: buf(longtail(ctx.sampleRate)), tuk: buf(tuktuk(ctx.sampleRate)), cock: buf(rooster(ctx.sampleRate)) };
    const hs = ctx.createBufferSource();
    hs.buffer = buf(grocer(ctx.sampleRate));
    hs.loop = true;
    const hf = ctx.createBiquadFilter();
    hf.type = 'lowpass';
    hf.frequency.value = 3000;
    const hg = ctx.createGain();
    hg.gain.value = 0;
    const hp = ctx.createStereoPanner();
    hs.connect(hf).connect(hg).connect(hp).connect(this.sfx);
    hs.start();
    this.speaker = { g: hg, f: hf, p: hp, s: hs };
    return true;
  }
  private loop(type: BiquadFilterType, freq: number, q: number, out: GainNode): Loop {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    const p = ctx.createStereoPanner();
    s.connect(f).connect(g).connect(p).connect(out);
    s.start(0, Math.random() * 4);
    return { src: [s], f, g, p, rec: false };
  }
  /** Swaps the noise of a loop for the recording: the same one twice, half its length apart, one for each ear. */
  private record(l: Loop, key: string) {
    const c = clip(key);
    if (!c) return;
    const ctx = this.ctx!;
    l.src.forEach((s) => s.stop());
    l.f.type = 'lowpass';
    l.f.Q.value = 0.3;
    l.f.frequency.cancelScheduledValues(0);
    l.f.frequency.value = 19000;
    l.src = [-0.8, 0.8].map((side, i) => {
      const s = ctx.createBufferSource();
      s.buffer = c.buf;
      s.loop = true;
      const p = ctx.createStereoPanner();
      p.pan.value = side;
      s.connect(p).connect(l.f);
      s.start(0, (c.buf.duration / 2) * i + Math.random());
      return s;
    });
    l.rec = true;
  }
  private to(p: AudioParam, v: number, k = 0.12) {
    p.setTargetAtTime(v, this.ctx!.currentTime, k);
  }

  update(dt: number, s: AudioScene) {
    this.t += dt;
    this.cam = s.cam;
    if (!this.boot()) return;
    this.ears()?.indoors(s.indoor ? 1 : 0);
    const t = this.t;
    const wet = s.under ? 0.06 : 1;
    const out = (1 - s.indoor * 0.62) * wet;
    const g = s.gust;
    const dull = s.indoor ? 2600 : 19000;
    const W = this.wind;
    this.to(W.g.gain, W.rec ? (0.16 + clamp(s.height / 90, 0, 1) * 0.5) * (0.45 + 0.9 * g) * out : (0.05 + clamp(s.height / 90, 0, 1) * 0.12) * (0.4 + 0.6 * g) * out, 0.4);
    this.to(W.f.frequency, W.rec ? (s.indoor ? 900 : 5000 + 9000 * g) : 300 + 260 * g, 0.5);
    const R = this.rustle;
    const leaves = s.height < 25 ? 1 : 0.2;
    this.to(R.g.gain, (R.rec ? 0.1 + 0.95 * g * g : 0.055 * (0.4 + 0.6 * g)) * s.forest * out * leaves, 0.35);
    if (R.rec) this.to(R.f.frequency, dull, 0.3);
    const surf = clamp(1 - (s.sea - 25) / 190, 0, 1);
    const swell = Math.pow(0.5 + 0.5 * Math.sin(t * 0.72), 2);
    this.to(this.sea.g.gain, this.sea.rec ? surf ** 1.4 * 0.75 * out : surf * (0.1 + 0.16 * swell) * out, 0.35);
    this.to(this.sea.f.frequency, this.sea.rec ? (s.indoor ? 1500 : 2000 + 16000 * surf) : 420 + 520 * swell, 0.35);
    // rain: hiss outside, a drumming under a roof
    const wetK = this.rain.rec ? 2.1 : 1;
    this.to(this.rain.g.gain, s.rain * (s.indoor ? 0.05 : 0.3) * wetK * wet, 0.3);
    this.to(this.rainLow.g.gain, s.rain * (s.indoor ? 0.3 : this.rainLow.rec ? 0 : 0.14) * wetK * wet, 0.3);
    // a wood in the daytime, crickets after dark, neither in the rain
    const calm = (1 - Math.min(1, s.rain)) * (s.height < 45 ? 1 : 0.25) * (1 - (s.eerie ?? 0));
    if (this.birds.rec) this.to(this.birds.g.gain, (0.08 + 0.42 * s.forest) * (1 - s.night) * calm * out, 0.8);
    if (this.night.rec) this.to(this.night.g.gain, (0.12 + 0.3 * s.forest) * s.night * calm * out, 0.8);
    if (this.eerie.rec) this.to(this.eerie.g.gain, (s.eerie ?? 0) * (0.24 + 0.2 * g) * (s.indoor ? 0.6 : 1), 1);
    if (this.under.rec) this.to(this.under.g.gain, s.under ? 0.5 : 0, 0.1);
    // cicadas swell and fade in the trees
    if ((this.cicT -= dt) < 0) {
      this.cic = this.cic > 0 ? 0 : 0.4 + Math.random() * 0.6;
      this.cicT = this.cic ? 7 + Math.random() * 12 : 4 + Math.random() * 12;
      this.cicada.p.pan.value = Math.random() * 1.4 - 0.7;
      this.cicada.f.frequency.value = 4500 + Math.random() * 1300;
    }
    this.to(this.cicada.g.gain, s.height < 40 && !s.rain && !s.eerie && !s.night ? this.cic * (0.006 + 0.026 * s.forest) * out : 0, 1.4);
    if ((this.bird -= dt) < 0) {
      this.bird = 5 + Math.random() * 11;
      if (s.height < 60 && !s.rain && !s.eerie && !s.night && Math.random() < 0.3 + s.forest) {
        // a real one somewhere up in the crowns around
        const c = pick('bird');
        const a = Math.random() * 6.28;
        const r = 14 + Math.random() * 30;
        if (c) this.ears()?.play(c, (0.05 + 0.1 * s.forest) * out, s.cam.x + Math.cos(a) * r, s.cam.y + 4 + Math.random() * 8, s.cam.z + Math.sin(a) * r, { rate: 0.94 + Math.random() * 0.14, wet: 0.5, far: true });
        else this.chirp(0.018 + 0.03 * s.forest * Math.random());
      }
    }
    // the grocery truck: loud and tinny close by, a thread of melody across the fields
    const d = s.van?.d ?? 999;
    this.to(this.speaker.g.gain, s.van ? (0.2 / (1 + (d / 34) ** 2) + 0.018 * clamp(1 - d / 205, 0, 1)) * out : 0, 0.3);
    if (s.van) {
      this.to(this.speaker.f.frequency, lerp(4200, 900, clamp(d / 170, 0, 1)) * (s.indoor ? 0.5 : 1), 0.3);
      this.speaker.p.pan.value = this.pan(s, s.van.x, s.van.z) * clamp(d / 18, 0, 1);
    }
    // a cock in somebody's yard
    if ((this.cock -= dt) < 0) {
      this.cock = 16 + Math.random() * 34;
      if (s.yard && this.own && !s.rain && !s.eerie && !s.night) {
        const q = this.ctx!.createBufferSource();
        q.buffer = this.own.cock;
        q.playbackRate.value = 0.94 + Math.random() * 0.14;
        const r = Math.hypot(s.yard.x - s.cam.x, s.yard.z - s.cam.z);
        const g1 = this.ctx!.createGain();
        g1.gain.value = (0.15 / (1 + (r / 30) ** 2) + 0.008) * out;
        const f1 = this.ctx!.createBiquadFilter();
        f1.type = 'lowpass';
        f1.frequency.value = lerp(6500, 1500, clamp(r / 130, 0, 1));
        const p1 = this.ctx!.createStereoPanner();
        p1.pan.value = this.pan(s, s.yard.x, s.yard.z);
        q.connect(f1).connect(g1).connect(p1).connect(this.amb);
        q.start();
      }
    }
    this.motors(dt, s);
  }
  private pan(s: AudioScene, x: number, z: number) {
    return clamp(-Math.sin(angDiff(Math.atan2(-(x - s.cam.x), -(z - s.cam.z)), s.yaw)), -1, 1) * 0.85;
  }

  private motors(dt: number, s: AudioScene) {
    const near = s.cars
      .filter((c) => !c.dead && (c.driver >= 0 || Math.abs(c.v) > 0.6))
      .map((c) => ({ c, d: c.id === s.own ? 0 : Math.hypot(c.x - s.cam.x, c.y - s.cam.y, c.z - s.cam.z) }))
      .filter((q) => q.d < 230)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    for (const e of this.engines) if (e.car >= 0 && !near.some((q) => q.c.id === e.car)) {
      e.car = -1;
      this.to(e.g.gain, 0, 0.15);
    }
    for (const q of near) {
      let e = this.engines.find((x) => x.car === q.c.id) ?? this.engines.find((x) => x.car < 0);
      if (!e) this.engines.push((e = this.engine()));
      if (e.car !== q.c.id) {
        e.car = q.c.id;
        e.rpm = 0.2;
        e.gear = 0;
      }
      const v = Math.abs(q.c.v);
      const own = q.c.id === s.own;
      const load = own ? s.gas : clamp(v / 16, 0.2, 0.8);
      const bike = q.c.type === 2 || q.c.type === 5;
      const boat = q.c.type === 3;
      const tuk = q.c.type === 4;
      const alt = boat || tuk ? this.voiceOf(e, tuk ? 4 : 3) : null;
      for (const k of [3, 4] as const) if (e.alt[k] && e.alt[k] !== alt) this.to(e.alt[k]!.g.gain, 0, 0.08);
      // four gears folded into one rpm curve, with a little slack so it does not hunt between two of them
      const SPAN = [[0, 7.5], [4.5, 14.5], [10, 22], [16, 34]];
      if (e.gear < 3 && v > SPAN[e.gear][1]) (e.gear++, own && this.shift());
      else if (e.gear > 0 && v < SPAN[e.gear][0]) e.gear--;
      const span = SPAN[e.gear];
      const want = boat ? clamp(0.2 + v / 22 + load * 0.25, 0.2, 1.1) : clamp(0.2 + ((v - span[0]) / (span[1] - span[0])) * 0.72 + load * 0.16, 0.2, 1.12);
      e.rpm += (want - e.rpm) * Math.min(1, dt * (want < e.rpm ? 9 : 5));
      const dullK = q.d > 60 ? 0.55 : 1;
      if (alt) {
        this.to(alt.s.playbackRate, tuk ? 0.62 + e.rpm * 0.95 : 0.5 + e.rpm * 1.05 + Math.sin(this.t * 7.3) * 0.012, 0.05);
        this.to(alt.g.gain, tuk ? 0.62 : 1.05, 0.05);
        if (e.gl) this.to(e.gl.gain, 0, 0.05);
        if (e.gh) this.to(e.gh.gain, 0, 0.05);
        this.to(e.f.frequency, (900 + 5200 * (0.35 + 0.65 * e.rpm) * (0.5 + 0.5 * load)) * (own ? 0.8 : dullK), 0.06);
        this.to(e.ng.gain, boat ? 0.3 * e.rpm : 0.03, 0.08);
      } else if (e.lo && e.hi) {
        // two recordings of one engine, at 2,000 and 5,000 turns, each bent only as far as it stays natural
        const n = (900 + e.rpm * 5000 + Math.sin(this.t * 41) * 14 * (1 - load)) * (bike ? 1.42 : boat ? 0.82 : 1);
        const k = clamp((n - 2500) / 1700, 0, 1);
        this.to(e.lo.playbackRate, n / 2010, 0.03);
        this.to(e.hi.playbackRate, n / 5040, 0.03);
        this.to(e.gl.gain, Math.cos((k * Math.PI) / 2) * 0.9, 0.05);
        this.to(e.gh.gain, Math.sin((k * Math.PI) / 2) * 0.8, 0.05);
        this.to(e.f.frequency, (500 + 1500 * e.rpm + 6500 * load * (0.4 + 0.6 * e.rpm)) * (own ? 0.7 : dullK) * (boat ? 0.5 : 1), 0.06);
        this.to(e.ng.gain, boat ? 0.3 * e.rpm : 0.03 + 0.07 * load * e.rpm, 0.08);
      } else {
        const f = boat ? 34 + e.rpm * 96 : bike ? 44 + e.rpm * 120 : 26 + e.rpm * 74;
        this.to(e.o1.frequency, f, 0.04);
        this.to(e.o2.frequency, f * 0.5, 0.04);
        this.to(e.f.frequency, ((bike ? 420 : boat ? 330 : 190) + e.rpm * (bike ? 1500 : boat ? 1900 : 900) * (0.45 + load * 0.55)) * dullK, 0.06);
        this.to(e.ng.gain, 0.1 + 0.2 * load * e.rpm, 0.08);
      }
      this.to(e.nf.frequency, 500 + e.rpm * 900, 0.08);
      const vol = (own ? (bike ? 0.15 : 0.2) : 0.36 / (1 + (q.d / 26) ** 2) + (q.d < 200 ? 0.012 : 0)) * (e.lo ? 1.9 : 1);
      this.to(e.g.gain, vol * (0.55 + 0.45 * load), 0.08);
      e.p.pan.value = own ? 0 : this.pan(s, q.c.x, q.c.z);
    }
    const c = s.own >= 0 ? s.cars[s.own] : null;
    this.to(this.tyre.g.gain, c && c.type !== 3 ? clamp(Math.abs(c.v) / 30, 0, 1) * 0.3 : 0, 0.1);
    this.to(this.tyre.f.frequency, c ? 260 + Math.abs(c.v) * 26 : 260, 0.1);
    const near0 = near[0];
    const sl = near0 && near0.d < 60 ? clamp((Math.abs(near0.c.slip) - 2.2) / 6, 0, 1) : 0;
    this.to(this.skid.g.gain, sl * 0.55, 0.05);
  }
  /** Long-tail boats and tuk-tuks run on their own recordings, hooked in the first time one is heard. */
  private voiceOf(e: Engine, k: 3 | 4) {
    if (!this.own) return null;
    if (e.alt[k]) return e.alt[k]!;
    const s = this.ctx!.createBufferSource();
    s.buffer = k === 3 ? this.own.boat : this.own.tuk;
    s.loop = true;
    const g = this.ctx!.createGain();
    g.gain.value = 0;
    s.connect(g).connect(e.f);
    s.start(0, Math.random());
    return (e.alt[k] = { s, g });
  }
  private engine(): Engine {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = 0;
    const p = ctx.createStereoPanner();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 1.4;
    const o1 = ctx.createOscillator();
    o1.type = 'sawtooth';
    const o2 = ctx.createOscillator();
    o2.type = 'square';
    const g1 = ctx.createGain();
    g1.gain.value = 0.55;
    const g2 = ctx.createGain();
    g2.gain.value = 0.42;
    const syn = ctx.createGain();
    o1.connect(g1).connect(syn);
    o2.connect(g2).connect(syn);
    syn.connect(f);
    const loop = (key: string) => {
      const c = clip(key);
      const out = ctx.createGain();
      out.gain.value = 0;
      out.connect(f);
      if (!c) return [null, out] as const;
      const b = ctx.createBufferSource();
      b.buffer = c.buf;
      b.loop = true;
      b.connect(out);
      b.start(0, Math.random());
      return [b, out] as const;
    };
    const [lo, gl] = loop('eng.lo');
    const [hi, gh] = loop('eng.hi');
    if (lo && hi) {
      syn.gain.value = 0;
      f.Q.value = 0.5;
    }
    const n = ctx.createBufferSource();
    n.buffer = this.noise;
    n.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.Q.value = 0.8;
    const ng = ctx.createGain();
    ng.gain.value = 0.1;
    n.connect(nf).connect(ng).connect(g);
    f.connect(g).connect(p).connect(this.sfx);
    o1.start();
    o2.start();
    n.start();
    return { car: -1, alt: {}, lo, hi, gl, gh, syn, o1, o2, n, f, nf, ng, g, p, rpm: 0.2, gear: 0 };
  }

  // ------------------------------------------------------------ one-shots
  private ear: Ears | null = null;
  private cam: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };
  private ears() {
    if (this.ear || !this.boot()) return this.ear;
    this.ear = new Ears(this.ctx!, this.sfx, () => this.cam);
    return this.ear;
  }
  shot(id: GunId, quiet: boolean, x: number, y: number, z: number, wall: number) {
    const e = this.ears();
    if (!e) return;
    e.shot(id, quiet, wall, x, y, z);
    if (id === 'sn8' || id === 'sg12') e.cycle(id, wall, x, y, z);
    const d = Math.hypot(x - this.cam.x, y - this.cam.y, z - this.cam.z);
    if (!quiet && d < 40) this.duck(0.5 * (1 - d / 40));
  }
  ownShot(id: GunId, quiet: boolean, inside: boolean, last = false) {
    const e = this.ears();
    if (!e) return;
    e.own(id, quiet, inside);
    if (!last && (id === 'sn8' || id === 'sg12')) e.cycle(id, 0, null);
    if (!quiet) this.duck(0.7);
  }
  private duck(k: number) {
    const t = this.ctx!.currentTime;
    this.duckA.gain.cancelScheduledValues(t);
    this.duckA.gain.setTargetAtTime(1 - 0.75 * k, t, 0.012);
    this.duckA.gain.setTargetAtTime(1, t + 0.22, 0.45);
  }
  boom(x: number, y: number, z: number, k: number, wall = 0) {
    const e = this.ears();
    if (!e) return;
    e.boom(x, y, z, k, wall);
    const d = Math.hypot(x - this.cam.x, y - this.cam.y, z - this.cam.z);
    if (d < 90) this.duck(1 - d / 90);
  }
  crack(x: number, y: number, z: number, miss: number, fast: boolean) {
    this.ears()?.crack(x, y, z, miss, fast);
  }
  strike(k: Parameters<Ears['strike']>[0], x: number, y: number, z: number) {
    this.ears()?.strike(k, x, y, z);
  }
  step(...a: Parameters<Ears['step']>) {
    this.ears()?.step(...a);
  }
  land(ground: Ground, hard: number, wall: number, x: number | null, y = 0, z = 0) {
    this.ears()?.land(ground, hard, wall, x, y, z);
  }
  pant(...a: Parameters<Ears['pant']>) {
    this.ears()?.pant(...a);
  }
  handle(...a: Parameters<Ears['handle']>) {
    this.ears()?.handle(...a);
  }
  shell(...a: Parameters<Ears['shell']>) {
    this.ears()?.shell(...a);
  }
  reload(...a: Parameters<Ears['reload']>) {
    this.ears()?.reload(...a);
  }
  equip(...a: Parameters<Ears['equip']>) {
    this.ears()?.hush('rl');
    this.ears()?.equip(...a);
  }
  hush(tag: string) {
    this.ear?.hush(tag);
  }
  dry() {
    this.ears()?.dry();
  }
  voice(...a: Parameters<Ears['voice']>) {
    this.ears()?.voice(...a);
  }
  cue(...a: Parameters<Ears['cue']>) {
    this.ears()?.cue(...a);
  }
  casing(...a: Parameters<Ears['casing']>) {
    this.ears()?.casing(...a);
  }
  private shift() {
    const c = clip('door.open');
    if (c) this.ears()?.play(c, 0.12, null, 0, 0, { rate: 1.5, wet: 0 });
  }
  private burst(at: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, gain: number, pan = 0) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    s.connect(f).connect(g).connect(p).connect(this.sfx);
    s.onended = () => (s.disconnect(), f.disconnect(), g.disconnect(), p.disconnect());
    s.start(at, Math.random() * 3, dur + 0.05);
  }
  private tone(at: number, dur: number, type: OscillatorType, f0: number, f1: number, gain: number, pan = 0, out: GainNode = this.sfx) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gain, at + Math.min(0.02, dur * 0.3));
    g.gain.setValueAtTime(gain, at + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    o.connect(g).connect(p).connect(out);
    o.start(at);
    o.stop(at + dur + 0.02);
  }
  private chirp(v: number) {
    const t = this.ctx!.currentTime + 0.02;
    const pan = Math.random() * 1.6 - 0.8;
    const base = 2300 + Math.random() * 2200;
    const n = 2 + Math.floor(Math.random() * 5);
    const up = Math.random() < 0.5;
    for (let i = 0; i < n; i++) this.tone(t + i * (0.09 + Math.random() * 0.05), 0.07 + Math.random() * 0.05, 'sine', base * (up ? 0.86 : 1.2), base * (up ? 1.2 : 0.8), v, pan, this.amb);
  }
  thunder(near: number) {
    if (!this.boot()) return;
    const t = this.ctx!.currentTime;
    if (near > 0.6) this.burst(t, 0.25, 'highpass', 1800, 500, 0.4, 0.5 * near);
    this.burst(t + 0.03, 1.4, 'lowpass', 420, 70, 0.6, 0.8 + near * 0.7, Math.random() - 0.5);
    for (let i = 0; i < 4; i++) this.burst(t + 0.5 + i * (0.35 + Math.random() * 0.4), 1.2 + Math.random(), 'lowpass', 200 + Math.random() * 120, 50, 0.6, 0.55 * Math.random() + 0.15, Math.random() - 0.5);
  }
  /** Loops go quiet while the tab is in the background. */
  mute(on: boolean) {
    if (!this.ctx) return;
    if (on) void this.ctx.suspend();
    else void this.ctx.resume();
  }
  private ring = 0;
  private level = new Map<GainNode, number>();
  /** A blast close by: a high whine while everything else goes dull, then the world comes back. */
  ringing(k: number) {
    if (!this.boot()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    if (t - this.ring < 0.5) return;
    this.ring = t;
    const d = 1.4 + k * 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035 * k + 0.004, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(ctx.destination);
    for (const hz of [3950, 4130]) {
      const o = ctx.createOscillator();
      o.frequency.value = hz;
      o.connect(g);
      o.start(t);
      o.stop(t + d + 0.1);
    }
    for (const b of [this.sfx, this.amb]) {
      // the level before the first blast, not whatever a second one finds half way down
      const v = this.level.get(b) ?? b.gain.value;
      this.level.set(b, v);
      b.gain.cancelScheduledValues(t);
      b.gain.setTargetAtTime(v * (1 - 0.75 * k), t, 0.03);
      b.gain.setTargetAtTime(v, t + d * 0.45, d * 0.22);
    }
  }
  /** Short ending sting: rising brass for the winner, a low falling pad otherwise. */
  ending(win: boolean) {
    if (!this.boot()) return;
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + 0.05;
    const out = ctx.createGain();
    out.gain.value = win ? 0.2 : 0.16;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.6;
    lp.connect(out).connect(this.sfx);
    const note = (at: number, dur: number, hz: number, g: number) => {
      for (const d of [-4, 5]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz;
        o.detune.value = d;
        const e = ctx.createGain();
        e.gain.setValueAtTime(0.0001, t0 + at);
        e.gain.exponentialRampToValueAtTime(g, t0 + at + 0.05);
        e.gain.setTargetAtTime(g * 0.6, t0 + at + 0.08, 0.2);
        e.gain.setTargetAtTime(0.0001, t0 + at + dur, 0.28);
        o.connect(e).connect(lp);
        o.start(t0 + at);
        o.stop(t0 + at + dur + 1.8);
      }
    };
    if (win) {
      lp.frequency.setValueAtTime(700, t0);
      lp.frequency.linearRampToValueAtTime(3400, t0 + 1.4);
      for (const [at, dur, n, g] of [[0, 0.16, 62, 0.3], [0.2, 0.16, 62, 0.3], [0.4, 0.3, 69, 0.34], [0.78, 0.2, 67, 0.3], [1.02, 2.1, 74, 0.32], [1.02, 2.1, 69, 0.24], [1.02, 2.1, 66, 0.22], [1.02, 2.1, 50, 0.3]]) note(at, dur, 440 * 2 ** ((n - 69) / 12), g);
    } else {
      lp.frequency.value = 520;
      for (const [at, dur, n, g] of [[0, 1.1, 50, 0.4], [0, 1.1, 57, 0.26], [1.0, 2.0, 46, 0.4], [1.0, 2.0, 53, 0.26]]) note(at, dur, 440 * 2 ** ((n - 69) / 12), g);
    }
  }
  door(pan: number, shut = true) {
    if (!this.boot()) return;
    const c = clip(shut ? 'car.shut' : 'car.open');
    if (c) return this.ears()?.play(c, 0.55, null, 0, 0, { wet: 0.15 });
    const t = this.ctx!.currentTime;
    this.burst(t, 0.16, 'lowpass', 900, 160, 0.8, 0.9, pan);
    this.burst(t + 0.02, 0.05, 'bandpass', 2600, 1800, 2, 0.4, pan);
  }
  starter() {
    if (!this.boot()) return;
    const c = clip('car.start');
    if (c) return this.ears()?.play(c, 0.5, null, 0, 0, { wet: 0.05, delay: 0.25 });
    const t = this.ctx!.currentTime + 0.18;
    for (let i = 0; i < 4; i++) this.tone(t + i * 0.09, 0.08, 'sawtooth', 95, 120, 0.12);
    this.burst(t + 0.36, 0.4, 'lowpass', 700, 200, 1, 0.5);
  }
  horn(d: number, pan: number) {
    if (!this.boot() || d > 260) return;
    const t = this.ctx!.currentTime;
    const v = 0.16 / (1 + (d / 45) ** 2);
    for (const f of [392, 494]) this.tone(t, 0.42, 'square', f, f, v, pan);
  }
  /** A tyre lets go: a flat bang and the air behind it. */
  flat(x: number, y: number, z: number) {
    this.ears()?.tyre(x, y, z);
  }
  crash(k: number) {
    if (!this.boot()) return;
    const t = this.ctx!.currentTime;
    const m = pick('crash');
    if (m) {
      this.ears()?.play(m, 0.95 * k, null, 0, 0, { wet: 0.25, rate: 0.85 + Math.random() * 0.2 });
      if (k > 0.45) this.ears()?.play(pick('hit.glass') ?? m, 0.5 * k, null, 0, 0, { wet: 0.2, delay: 0.03 });
      this.tone(t, 0.16, 'triangle', 140, 45, 0.4 * k);
      return;
    }
    this.burst(t, 0.35, 'lowpass', 1400, 110, 0.7, 1.3 * k);
    this.burst(t, 0.22, 'bandpass', 3100, 1300, 1.6, 0.7 * k);
    this.tone(t, 0.16, 'triangle', 140, 45, 0.5 * k);
    for (let i = 0; i < 3; i++) this.burst(t + 0.08 + i * 0.07, 0.09, 'bandpass', 3800 - i * 500, 2400, 5, 0.3 * k);
  }

  dispose() {
    this.dead = true;
    this.ear?.dispose();
    this.ear = null;
    if (!this.ctx) return;
    const stop = (l: Loop) => l.src.forEach((s) => s.stop());
    [this.wind, this.rustle, this.sea, this.rain, this.rainLow, this.birds, this.night, this.under, this.eerie, this.cicada, this.tyre, this.skid].forEach(stop);
    this.speaker?.s.stop();
    this.engines.forEach((e) => (e.o1.stop(), e.o2.stop(), e.n.stop(), e.lo?.stop(), e.hi?.stop()));
    this.amb.disconnect();
    this.duckA.disconnect();
    this.sfx.disconnect();
    this.ctx = null;
  }
}
