import type { Vector3 } from 'three';
import { mixer } from './mixer';
import { angDiff, clamp, lerp } from '../shared/rng';
import type { Car } from './vehicles';
import type { GunId } from '../shared/items';
import { Ears, type Ground } from './sound3d';
import { clip, decodeBank, pick, type Clip } from './bank';
import { grocer, rooster } from './thai';
import { MAKES, MAKE_OF, hornOf, revolve, type Make } from './motor';
import { VEHICLES } from '../shared/vehicle';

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
  /** 0 to 1: houses close by on more than one side */
  built?: number;
  /** infected town: no birds, a cold wind */
  eerie?: number;
}
interface Loop { src: AudioScheduledSourceNode[]; f: BiquadFilterNode; g: GainNode; p: StereoPannerNode; rec: boolean }
interface Engine { car: number; make: Make | null; loops: Array<{ s: AudioBufferSourceNode; g: GainNode; rpm: number; own: number }>; lo: { s: AudioBufferSourceNode; g: GainNode } | null; hi: { s: AudioBufferSourceNode; g: GainNode } | null; n: AudioBufferSourceNode; f: BiquadFilterNode; nf: BiquadFilterNode; ng: GainNode; g: GainNode; p: StereoPannerNode; rpm: number; gear: number; cut: number; load: number; d: number; dop: number; wet: number }
/** One engine speed: `rpm` when played as it is, `own` where it is at its most natural. */
interface Ring { b: AudioBuffer; rpm: number; own: number }
const MOTOR = 32000;
/** Idle and flat out, turns a minute. */
const REVS: Record<Make, [number, number]> = { truck: [850, 3900], bus: [790, 3700], cub: [1400, 6300], bike: [1350, 7000], tuk: [1250, 5000], tail: [1000, 4150] };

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
  /** engines, tyres and the grocery truck: they too step back behind a shot */
  private mot!: GainNode;
  private wool: BiquadFilterNode[] = [];
  private tyre!: Loop;
  private skid!: Loop;
  private speaker!: { g: GainNode; f: BiquadFilterNode; p: StereoPannerNode; s: AudioBufferSourceNode };
  private own: { cock: AudioBuffer } | null = null;
  /** engines and horns: recorded, or built in a worker where the recordings did not come through */
  private parts = new Map<Make, { loops: Ring[]; horn: Clip | null; rec: boolean }>();
  private forge: Worker | null = null;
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
    // after a blast the ears are stuffed with wool for a while
    const wool = (this.wool = [ctx.createBiquadFilter(), ctx.createBiquadFilter()]);
    for (const w of wool) {
      w.type = 'lowpass';
      w.frequency.value = 20000;
      w.Q.value = 0.3;
    }
    this.amb.connect(cut).connect(this.duckA).connect(wool[0]).connect(a.out);
    this.sfx = ctx.createGain();
    this.sfx.connect(wool[1]).connect(b.out);
    this.mot = ctx.createGain();
    this.mot.connect(this.sfx);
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
    this.tyre = this.loop('lowpass', 420, 0.6, this.mot);
    this.skid = this.loop('bandpass', 1450, 5, this.mot);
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
    this.own = { cock: buf(rooster(ctx.sampleRate)) };
    this.build();
    const hs = ctx.createBufferSource();
    hs.buffer = buf(grocer(ctx.sampleRate));
    hs.loop = true;
    const hf = ctx.createBiquadFilter();
    hf.type = 'lowpass';
    hf.frequency.value = 3000;
    const hg = ctx.createGain();
    hg.gain.value = 0;
    const hp = ctx.createStereoPanner();
    hs.connect(hf).connect(hg).connect(hp).connect(this.mot);
    hs.start();
    this.speaker = { g: hg, f: hf, p: hp, s: hs };
    return true;
  }
  private build() {
    const ctx = this.ctx!;
    void decodeBank(ctx, ['mot']).then(() => {
      if (this.dead) return;
      for (const kind of Object.keys(MAKES) as Make[]) {
        const loops: Ring[] = [];
        for (let i = 0; ; i++) {
          const c = clip(`mot.${kind}.${i}`);
          if (!c?.turn) break;
          loops.push({ b: c.buf, rpm: c.turn[0], own: c.turn[1] });
        }
        if (loops.length > 1) this.parts.set(kind, { loops, horn: clip(`horn.${kind}`), rec: true });
      }
      if (this.parts.size < Object.keys(MAKES).length) this.compute();
    });
  }
  private compute() {
    const ctx = this.ctx!;
    const keep = (m: { kind: Make; loops: Float32Array[]; horn: Float32Array | null }) => {
      const b = (d: Float32Array) => {
        const x = ctx.createBuffer(1, d.length, MOTOR);
        x.copyToChannel(d as Float32Array<ArrayBuffer>, 0);
        return x;
      };
      if (this.parts.has(m.kind)) return;
      const horn = m.horn && b(m.horn);
      this.parts.set(m.kind, { loops: m.loops.map((l, i) => ({ b: b(l), rpm: MAKES[m.kind].rpm[i], own: MAKES[m.kind].rpm[i] })), horn: horn && { buf: horn, off: 0, sec: horn.duration }, rec: false });
    };
    // no workers here: one kind per idle moment
    const here = () => {
      const all = Object.keys(MAKES) as Make[];
      const next = () => {
        const kind = all.pop();
        if (!kind || this.dead) return;
        keep({ kind, loops: MAKES[kind].rpm.map((_, k) => revolve(kind, k, MOTOR)), horn: hornOf(kind, MOTOR) });
        setTimeout(next, 60);
      };
      next();
    };
    try {
      const w = (this.forge = new Worker(new URL('./motor.worker.ts', import.meta.url), { type: 'module' }));
      w.onmessage = (e: MessageEvent<Parameters<typeof keep>[0] | 'end'>) => (e.data === 'end' ? w.terminate() : keep(e.data));
      w.onerror = () => (w.terminate(), here());
      w.postMessage(MOTOR);
    } catch {
      here();
    }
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
    this.ears()?.around(s.indoor ? 'room' : (s.built ?? 0) > 0.5 ? 'town' : s.forest > 0.42 && s.height < 25 ? 'wood' : 'open');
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
      .filter((c) => !c.dead && (c.driver >= 0 || c.idle || Math.abs(c.v) > 0.6))
      .map((c) => ({ c, d: c.id === s.own ? 0 : Math.hypot(c.x - s.cam.x, c.y - s.cam.y, c.z - s.cam.z) }))
      .filter((q) => q.d < 230)
      .sort((a, b) => a.d - b.d)
      .slice(0, 4);
    for (const e of this.engines) if (e.car >= 0 && !near.some((q) => q.c.id === e.car)) {
      e.car = -1;
      this.to(e.g.gain, 0, 0.15);
    }
    for (const q of near) {
      let e = this.engines.find((x) => x.car === q.c.id) ?? this.engines.find((x) => x.car < 0);
      if (!e) this.engines.push((e = this.engine()));
      const kind = MAKE_OF[q.c.type] ?? 'truck';
      if (e.car !== q.c.id || (e.make !== kind && this.parts.has(kind))) {
        e.car = q.c.id;
        e.rpm = 0.2;
        e.gear = 0;
        e.d = q.d;
        this.fit(e, kind);
      }
      const v = Math.abs(q.c.v);
      const own = q.c.id === s.own;
      const boat = kind === 'tail';
      // somebody else's right foot is read from how the speed changes
      const gas = own ? s.gas : clamp(0.25 + v / 40 + ((v - (this.speeds.get(q.c.id) ?? v)) / Math.max(dt, 0.004)) * 0.16, 0.05, 1);
      this.speeds.set(q.c.id, v);
      e.load += (gas - e.load) * Math.min(1, dt * (own ? 10 : 4));
      // four gears folded into one rpm curve, with a little slack so it does not hunt between two of them
      const SPAN = [[0, 7.5], [4.5, 14.5], [10, 22], [16, 34]];
      const vg = (v * 31) / (VEHICLES[q.c.type]?.vmax ?? 31);
      if (!boat && e.gear < 3 && vg > SPAN[e.gear][1]) {
        e.gear++;
        e.cut = 0.2;
        if (own) this.shift();
      } else if (!boat && e.gear > 0 && vg < SPAN[e.gear][0]) e.gear--;
      e.cut = Math.max(0, e.cut - dt);
      const span = SPAN[e.gear];
      // the clutch is in for a moment between two gears; a propeller lets the engine race before the hull has got going
      const load = e.cut > 0 ? 0.1 : e.load;
      const want = boat ? clamp(0.1 + v / 20 + load * 0.42, 0.1, 1.05) : clamp(0.02 + ((vg - span[0]) / (span[1] - span[0])) * 0.8 + load * (e.gear || vg > 1 ? 0.14 : 0.3), 0, 1.05);
      e.rpm += (want - e.rpm) * Math.min(1, dt * (want < e.rpm ? 6 : boat ? 3.4 : 5));
      // coming or going: the pitch of a passing engine drops
      const vr = own || dt <= 0 ? 0 : clamp((q.d - e.d) / dt, -45, 45);
      e.d = q.d;
      e.dop += (340 / (340 + vr) - e.dop) * Math.min(1, dt * 6);
      const [low, top] = REVS[kind];
      const n = low + (top - low) * e.rpm + Math.sin(this.t * 7.3 + q.c.id) * 16 * (1 - load) + Math.sin(this.t * 2.1) * 10;
      const rec = e.lo && e.hi && (kind === 'truck' || kind === 'bus');
      // from loop to loop, each bent only as far as it stays natural
      let at = 0;
      const L = e.loops;
      while (at < L.length - 2 && n > L[at + 1].own) at++;
      const x = L.length > 1 ? clamp(Math.log(n / L[at].own) / Math.log(L[at + 1].own / L[at].own), 0, 1) : 0;
      e.loops.forEach((l, i) => {
        const g = i === at ? Math.cos((x * Math.PI) / 2) : i === at + 1 ? Math.sin((x * Math.PI) / 2) : 0;
        this.to(l.g.gain, g * (rec ? 0.75 : 1.25), 0.04);
        if (g > 0) this.to(l.s.playbackRate, (n / l.rpm) * e!.dop, 0.03);
      });
      if (e.lo && e.hi) {
        // the recorded car engine carries the two trucks together with their own diesel
        const m = (n / top) * 5700;
        const k = clamp((m - 2500) / 1700, 0, 1);
        this.to(e.lo.s.playbackRate, clamp(m / 2010, 0.4, 2.2) * e.dop, 0.03);
        this.to(e.hi.s.playbackRate, clamp(m / 5040, 0.4, 2.2) * e.dop, 0.03);
        this.to(e.lo.g.gain, rec ? Math.cos((k * Math.PI) / 2) * 0.6 : 0, 0.05);
        this.to(e.hi.g.gain, rec ? Math.sin((k * Math.PI) / 2) * 0.55 : 0, 0.05);
      }
      // foot down the pipe opens up, off the gas it closes; air takes the top away with distance, walls more so
      const bright = { truck: 3200, bus: 3800, cub: 6500, bike: 8500, tuk: 8000, tail: 12000 }[kind];
      const air = own ? (VEHICLES[q.c.type].open ? 1 : 0.42) : (1 / (1 + (q.d / 70) ** 1.4)) * (s.indoor ? 0.35 : 1);
      this.to(e.f.frequency, clamp((420 + bright * (0.22 + 0.78 * load) * (0.45 + 0.55 * e.rpm)) * air, 180, 16000), 0.06);
      this.to(e.nf.frequency, boat ? 900 + e.rpm * 1500 : 500 + e.rpm * 900, 0.08);
      // water torn up by the propeller, or the fan and the intake
      this.to(e.ng.gain, boat ? (0.12 + 0.55 * clamp(v / 12, 0, 1) + 0.2 * load) * e.wet : 0.02 + 0.06 * load * e.rpm, 0.1);
      const LOUD = { truck: 0.32, bus: 0.36, cub: 0.32, bike: 0.34, tuk: 0.4, tail: 0.6 }[kind];
      const vol = own ? LOUD * 0.62 : (LOUD * 1.25) / (1 + (q.d / (boat ? 34 : 24)) ** 1.7);
      this.to(e.g.gain, vol * (0.42 + 0.33 * load + 0.25 * e.rpm) * (s.indoor && !own ? 0.6 : 1) * clamp((230 - q.d) / 40, 0, 1), 0.08);
      e.p.pan.value = own ? 0 : this.pan(s, q.c.x, q.c.z) * clamp(q.d / 6, 0, 1);
    }
    const c = s.own >= 0 ? s.cars[s.own] : null;
    this.to(this.tyre.g.gain, c && !VEHICLES[c.type].boat ? clamp(Math.abs(c.v) / 30, 0, 1) * 0.3 : 0, 0.1);
    this.to(this.tyre.f.frequency, c ? 260 + Math.abs(c.v) * 26 : 260, 0.1);
    const near0 = near[0];
    const sl = near0 && near0.d < 60 ? clamp((Math.abs(near0.c.slip) - 2.2) / 6, 0, 1) : 0;
    this.to(this.skid.g.gain, sl * 0.55, 0.05);
  }
  private speeds = new Map<number, number>();
  /** Puts the loops of one kind of engine into a voice, taking out whatever ran there before. */
  private fit(e: Engine, kind: Make) {
    const P = this.parts.get(kind);
    if (!P) {
      e.make = null;
      return;
    }
    if (e.make === kind) return;
    for (const l of e.loops) {
      l.s.stop();
      l.s.disconnect();
      l.g.disconnect();
    }
    e.make = kind;
    e.loops = P.loops.map((l) => ({ ...this.turning(l.b, e.f), rpm: l.rpm, own: l.own }));
    // under a boat's stern the water itself, not noise shaped like it
    const wash = kind === 'tail' ? clip('mot.wash') : null;
    if (e.n.buffer !== (wash?.buf ?? this.noise)) {
      e.n.stop();
      e.n.disconnect();
      e.n = this.ctx!.createBufferSource();
      e.n.buffer = wash?.buf ?? this.noise;
      e.n.loop = true;
      e.n.connect(e.nf);
      e.n.start(0, Math.random() * 4);
    }
    e.wet = wash ? 1.8 : 1;
  }
  private turning(b: AudioBuffer, to: AudioNode) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const g = ctx.createGain();
    g.gain.value = 0;
    s.connect(g).connect(to);
    s.start(0, Math.random() * b.duration * 0.9);
    return { s, g };
  }
  private engine(): Engine {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = 0;
    const p = ctx.createStereoPanner();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 0.5;
    const rec = (key: string) => {
      const c = clip(key);
      return c ? this.turning(c.buf, f) : null;
    };
    const n = ctx.createBufferSource();
    n.buffer = this.noise;
    n.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.Q.value = 0.6;
    const ng = ctx.createGain();
    ng.gain.value = 0;
    n.connect(nf).connect(ng).connect(g);
    f.connect(g).connect(p).connect(this.mot);
    n.start();
    return { car: -1, make: null, loops: [], lo: rec('eng.lo'), hi: rec('eng.hi'), n, f, nf, ng, g, p, rpm: 0.2, gear: 0, cut: 0, load: 0.2, d: 0, dop: 1, wet: 1 };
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
    if (!quiet && d < 120) this.duck(0.75 * (1 - d / 120));
  }
  ownShot(id: GunId, quiet: boolean, inside: boolean, last = false) {
    const e = this.ears();
    if (!e) return;
    e.own(id, quiet, inside);
    if (!last && (id === 'sn8' || id === 'sg12')) e.cycle(id, 0, null);
    if (!quiet) this.duck(id === 'sn8' || id === 'sg12' || id === 'dm7' ? 1 : 0.8);
  }
  /** Room for something loud: nature drops away behind it at once and creeps back over a second, engines a little. */
  private duck(k: number) {
    const t = this.ctx!.currentTime;
    for (const [g, deep, back] of [[this.duckA.gain, 0.86, 0.5], [this.mot.gain, 0.5, 0.3]] as const) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(1 - deep * k, t, 0.012);
      g.setTargetAtTime(1, t + 0.18 + 0.3 * k, back);
    }
  }
  boom(x: number, y: number, z: number, k: number, wall = 0) {
    const e = this.ears();
    if (!e) return;
    e.boom(x, y, z, k, wall);
    const d = Math.hypot(x - this.cam.x, y - this.cam.y, z - this.cam.z);
    if (d < 260) this.duck((1 - d / 260) ** 0.6);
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
    const c = pick('thunder');
    if (c) {
      const a = Math.random() * 6.28;
      this.duck(0.5 * near);
      return this.ears()?.play(c, 0.35 + 0.75 * near, this.cam.x + Math.cos(a) * 60, this.cam.y + 50, this.cam.z + Math.sin(a) * 60, { cut: 700 + 14000 * near ** 2, rate: 0.88 + Math.random() * 0.16, wet: 0.1, far: true });
    }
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
    // beside the wool, not behind it, and still under the player's own volume
    g.connect(mixer.out('sfx')!.out);
    const oscs = [3950, 4130];
    let left = oscs.length;
    for (const hz of oscs) {
      const o = ctx.createOscillator();
      o.frequency.value = hz;
      o.connect(g);
      o.onended = () => {
        o.disconnect();
        if (--left === 0) g.disconnect();
      };
      o.start(t);
      o.stop(t + d + 0.1);
    }
    // the blast itself still comes through whole; then the world goes behind a wall and slowly comes back
    this.wool.forEach((w, i) => {
      const f = w.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(20000, t + (i ? 0.22 : 0));
      f.exponentialRampToValueAtTime(20000 * (1 - k) ** 3 + 480, t + (i ? 0.5 : 0.1));
      f.setValueAtTime(20000 * (1 - k) ** 3 + 480, t + 0.5 + d * 0.25);
      f.exponentialRampToValueAtTime(20000, t + 0.6 + d);
    });
    for (const b of [this.sfx, this.amb]) {
      // the level before the first blast, not whatever a second one finds half way down
      const v = this.level.get(b) ?? b.gain.value;
      this.level.set(b, v);
      b.gain.cancelScheduledValues(t);
      b.gain.setTargetAtTime(v * (1 - 0.65 * k), t + (b === this.sfx ? 0.4 : 0), 0.18);
      b.gain.setTargetAtTime(v, t + d * 0.5, d * 0.22);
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
  /** `at`: somebody else's engine, somewhere else. */
  starter(type = 0, at?: { x: number; y: number; z: number }) {
    if (!this.boot()) return;
    const kind = MAKE_OF[type] ?? 'truck';
    // the two motorcycles are kicked to life, the others turned over by a starter; a small one spins faster and higher
    const kick = kind === 'cub' || kind === 'bike' ? clip('kick') : null;
    const c = kick ?? clip('car.start');
    if (c) return this.ears()?.play(c, at ? 0.42 / (1 + (Math.hypot(at.x - this.cam.x, at.z - this.cam.z) / 16) ** 1.4) : 0.5, at ? at.x : null, at?.y ?? 0, at?.z ?? 0, { wet: at ? 0.14 : 0.05, delay: 0.25, rate: kick ? (kind === 'cub' ? 0.94 : 1.04) : { truck: 1, bus: 0.92, cub: 1.55, bike: 1.6, tuk: 1.4, tail: 0.86 }[kind] });
    if (at) return;
    const t = this.ctx!.currentTime + 0.18;
    for (let i = 0; i < 4; i++) this.tone(t + i * 0.09, 0.08, 'sawtooth', 95, 120, 0.12);
    this.burst(t + 0.36, 0.4, 'lowpass', 700, 200, 1, 0.5);
  }
  /** `x` null: the horn of the listener's own vehicle. A boat has none. */
  horn(type: number, x: number | null, y = 0, z = 0) {
    if (!this.boot()) return;
    const b = this.parts.get(MAKE_OF[type] ?? 'truck')?.horn;
    if (!b) return;
    const d = x === null ? 0 : Math.hypot(x - this.cam.x, y - this.cam.y, z - this.cam.z);
    if (d > 320) return;
    this.ears()?.play(b, x === null ? 0.34 : 0.7 / (1 + (d / 34) ** 1.5), x, y + 0.6, z, { cut: x === null ? 6500 : 700 + 12000 / (1 + (d / 60) ** 1.5), wet: x === null ? 0.12 : 0.2 + Math.min(0.4, d / 300), far: d > 80, tag: 'horn', most: 3, rate: 0.99 + ((type * 7) % 5) * 0.005 });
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
    this.engines.forEach((e) => [e.n, e.lo?.s, e.hi?.s, ...e.loops.map((l) => l.s)].forEach((x) => x?.stop()));
    this.forge?.terminate();
    this.amb.disconnect();
    this.duckA.disconnect();
    this.sfx.disconnect();
    this.ctx = null;
  }
}
