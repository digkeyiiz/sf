import { soundRange, type AudioMixSettings, type SoundRange } from '../../shared/controls';

export type Channel = 'sfx' | 'ambience' | 'ui' | 'voice';
type V3 = { x: number; y: number; z: number };

/**
 * The end of the line, one setting per way of listening. `thr`, `ratio`: from where loud things are held back and how hard;
 * `pre`: level going in; `out`: level coming out, less what a browser's compressor adds by itself; `amb`: nature against
 * everything else. In the cinema almost nothing is held back, so a blast is far louder than a footstep; the speaker of a
 * phone in a bus has no room for that, and no bass either: what lies under its reach is turned into overtones it can play.
 */
const RANGE: Record<SoundRange, { thr: number; knee: number; ratio: number; release: number; pre: number; out: number; amb: number; bass: number }> = {
  cinema: { thr: -4, knee: 4, ratio: 14, release: 0.14, pre: 1.3, out: 1, amb: 0.5, bass: 0 },
  even: { thr: -15, knee: 10, ratio: 5, release: 0.2, pre: 1.6, out: 1.3, amb: 0.62, bass: 0 },
  small: { thr: -20, knee: 14, ratio: 5, release: 0.24, pre: 1.35, out: 1.75, amb: 0.6, bass: 105 },
};
/** What a browser adds after its own compressor, as the standard has it. */
const makeup = (thr: number, knee: number, ratio: number) => {
  // the curve above the knee, read at full scale; the knee itself is close enough to a parabola
  const over = -thr - knee;
  const held = over <= 0 ? (-thr) ** 2 / (2 * knee) * (1 - 1 / ratio) : knee / 2 * (1 - 1 / ratio) + over * (1 - 1 / ratio);
  return 10 ** ((held * 0.6) / 20);
};

/** One audio context with a fader per kind of sound, a limiter at the end, and the few tones the interface needs. */
class Mixer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: Partial<Record<Channel, GainNode>> = {};
  private noise: AudioBuffer | null = null;
  private mix: AudioMixSettings = { master: 80, sfx: 90, ambience: 60, ui: 70, voice: 80 };
  private lv = (v: number) => Math.max(0, Math.min(1, v / 100));

  context(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      const c = (this.ctx = new C());
      // whatever still reaches full scale is rounded off instead of cut: the last thing before the ears
      const lid = c.createWaveShaper();
      const N = 2049;
      const curve = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1)) * 2 - 1;
        const a = Math.abs(x) * 2;
        curve[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.19 * Math.tanh((a - 0.8) / 0.19));
      }
      lid.curve = curve;
      const half = c.createGain();
      half.gain.value = 0.5; // the curve covers twice full scale
      half.connect(lid).connect(c.destination);
      this.press = c.createDynamicsCompressor();
      this.after = c.createGain();
      this.press.connect(this.after).connect(half);
      this.master = c.createGain();
      this.master.gain.value = this.lv(this.mix.master);
      this.master.connect(half);
      // the world goes through the limiter; voices of the squad and the interface do not dip when a gun goes off
      this.world = c.createGain();
      for (const k of ['sfx', 'ambience', 'ui', 'voice'] as const) {
        const g = (this.bus[k] = c.createGain());
        g.gain.value = this.lv(this.mix[k]) * (k === 'ambience' ? RANGE[soundRange(this.mix)].amb : k === 'sfx' ? 1 : 1.35);
        g.connect(k === 'sfx' || k === 'ambience' ? this.world : this.master);
      }
      this.world.gain.value = this.lv(this.mix.master) * RANGE[soundRange(this.mix)].pre;
      this.tune(soundRange(this.mix));
      const n = (this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate));
      const d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  private press!: DynamicsCompressorNode;
  private after!: GainNode;
  private world!: GainNode;
  private small: AudioNode[] = [];
  private range: SoundRange | null = null;
  private tune(r: SoundRange) {
    const c = this.ctx!;
    if (r === this.range) return;
    this.range = r;
    const q = RANGE[r];
    const e = this.press;
    e.threshold.value = q.thr;
    e.knee.value = q.knee;
    e.ratio.value = q.ratio;
    e.attack.value = 0.002;
    e.release.value = q.release;
    this.after.gain.value = q.out / makeup(q.thr, q.knee, q.ratio);
    this.world.disconnect();
    this.small.forEach((n) => n.disconnect());
    this.small = [];
    if (!q.bass) return void this.world.connect(e);
    const filter = (type: BiquadFilterType, hz: number) => {
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = hz;
      f.Q.value = 0.7;
      this.small.push(f);
      return f;
    };
    const bend = c.createWaveShaper();
    bend.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 5 + 0.5) - Math.tanh(0.5));
    const lift = c.createGain();
    lift.gain.value = 0.55;
    this.small.push(bend, lift);
    this.world.connect(filter('highpass', q.bass)).connect(e);
    this.world.connect(filter('lowpass', q.bass * 1.3)).connect(bend).connect(filter('highpass', q.bass * 1.4)).connect(lift).connect(e);
  }
  out(k: Channel): { ctx: AudioContext; out: GainNode } | null {
    const ctx = this.context();
    const out = this.bus[k];
    return ctx && out ? { ctx, out } : null;
  }
  apply(m: AudioMixSettings) {
    this.mix = { ...m };
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const r = soundRange(m);
    this.tune(r);
    this.master?.gain.setTargetAtTime(this.lv(m.master), t, 0.02);
    this.world.gain.setTargetAtTime(this.lv(m.master) * RANGE[r].pre, t, 0.02);
    for (const k of ['sfx', 'ambience', 'ui', 'voice'] as const) this.bus[k]?.gain.setTargetAtTime(this.lv(m[k]) * (k === 'ambience' ? RANGE[r].amb : k === 'voice' || k === 'ui' ? 1.35 : 1), t, 0.02);
  }
  /** Where the ears are, every frame. */
  listener(p: V3, f: V3, u: V3) {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    const l = c.listener;
    const t = c.currentTime;
    if (l.positionX) {
      l.positionX.setValueAtTime(p.x, t);
      l.positionY.setValueAtTime(p.y, t);
      l.positionZ.setValueAtTime(p.z, t);
      l.forwardX.setValueAtTime(f.x, t);
      l.forwardY.setValueAtTime(f.y, t);
      l.forwardZ.setValueAtTime(f.z, t);
      l.upX.setValueAtTime(u.x, t);
      l.upY.setValueAtTime(u.y, t);
      l.upZ.setValueAtTime(u.z, t);
    } else if (typeof l.setPosition === 'function') {
      l.setPosition(p.x, p.y, p.z);
      l.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z);
    }
  }

  private tone(k: Channel, type: OscillatorType, at: number, dur: number, f0: number, f1: number, vol: number) {
    const m = this.out(k);
    if (!m) return;
    const t = m.ctx.currentTime + at;
    const o = m.ctx.createOscillator();
    const g = m.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(m.out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  private hiss(k: Channel, at: number, dur: number, f0: number, f1: number, q: number, vol: number) {
    const m = this.out(k);
    if (!m || !this.noise) return;
    const t = m.ctx.currentTime + at;
    const s = m.ctx.createBufferSource();
    const b = m.ctx.createBiquadFilter();
    const g = m.ctx.createGain();
    s.buffer = this.noise;
    b.type = 'bandpass';
    b.Q.value = q;
    b.frequency.setValueAtTime(f0, t);
    b.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b).connect(g).connect(m.out);
    s.start(t, Math.random() * 0.8, dur + 0.02);
  }
  /** A round that found its mark: a short knock, for the head a coconut shell. */
  hit(head: boolean) {
    if (head) {
      this.hiss('sfx', 0, 0.018, 1500, 900, 4, 0.34);
      this.tone('sfx', 'sine', 0, 0.075, 780, 410, 0.36);
      this.tone('sfx', 'triangle', 0.004, 0.05, 1540, 900, 0.14);
    } else {
      this.hiss('sfx', 0, 0.02, 2100, 1100, 2.4, 0.2);
      this.tone('sfx', 'triangle', 0, 0.04, 640, 300, 0.2);
    }
  }
  click() {
    this.hiss('ui', 0, 0.012, 2600, 1500, 3, 0.08);
    this.tone('ui', 'triangle', 0, 0.028, 700, 420, 0.06);
  }
  /** Squad radio opening and closing. */
  chirp() {
    this.hiss('voice', 0, 0.05, 1900, 1600, 2.6, 0.13);
    this.tone('voice', 'sine', 0.04, 0.06, 1180, 1180, 0.1);
    this.hiss('voice', 0.12, 0.04, 2000, 1500, 2.6, 0.09);
  }
}
export const mixer = new Mixer();
