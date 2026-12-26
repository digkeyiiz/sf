import type { AudioMixSettings } from '../../shared/controls';

export type Channel = 'sfx' | 'ambience' | 'ui' | 'voice';
type V3 = { x: number; y: number; z: number };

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
      const end = c.createDynamicsCompressor();
      end.threshold.value = -13;
      end.knee.value = 18;
      end.ratio.value = 6;
      end.attack.value = 0.003;
      end.release.value = 0.14;
      end.connect(c.destination);
      this.master = c.createGain();
      this.master.gain.value = this.lv(this.mix.master);
      this.master.connect(end);
      for (const k of ['sfx', 'ambience', 'ui', 'voice'] as const) {
        const g = (this.bus[k] = c.createGain());
        g.gain.value = this.lv(this.mix[k]);
        g.connect(this.master);
      }
      const n = (this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate));
      const d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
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
    this.master?.gain.setTargetAtTime(this.lv(m.master), t, 0.02);
    for (const k of ['sfx', 'ambience', 'ui', 'voice'] as const) this.bus[k]?.gain.setTargetAtTime(this.lv(m[k]), t, 0.02);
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
