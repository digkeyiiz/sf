/**
 * Squad voice. The microphone is open only while the talk key is held (plus a short linger), the sound is packed to
 * 4 bits a sample at 16 kHz and handed on by the game server to living and fallen team mates, nobody else.
 * No third party, no peer connections, so it also works behind mobile networks.
 */
const RATE = 16000;
const FRAME = 960; // 60 ms
const HEAD = 6;
const STEPS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const TURN = [-1, -1, -1, -1, 2, 4, 6, 8];
interface State { p: number; i: number }
const lim = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
function next(s: State, c: number) {
  const q = STEPS[s.i];
  let d = q >> 3;
  if (c & 4) d += q;
  if (c & 2) d += q >> 1;
  if (c & 1) d += q >> 2;
  s.p = lim(s.p + (c & 8 ? -d : d), -32768, 32767);
  s.i = lim(s.i + TURN[c & 7], 0, 88);
  return s.p;
}
/** Every packet carries the coder state, so a lost one leaves a gap and nothing worse. */
export function pack(x: Float32Array, s: State, seq: number): Uint8Array<ArrayBuffer> {
  const o = new Uint8Array(HEAD + (x.length >> 1));
  const v = new DataView(o.buffer);
  v.setUint16(0, seq & 0xffff);
  v.setInt16(2, s.p);
  o[4] = s.i;
  for (let n = 0; n < x.length; n++) {
    const t = lim(Math.round(x[n] * 32767), -32768, 32767);
    let d = t - s.p;
    let c = 0;
    if (d < 0) {
      c = 8;
      d = -d;
    }
    let q = STEPS[s.i];
    if (d >= q) {
      c |= 4;
      d -= q;
    }
    q >>= 1;
    if (d >= q) {
      c |= 2;
      d -= q;
    }
    q >>= 1;
    if (d >= q) c |= 1;
    next(s, c);
    o[HEAD + (n >> 1)] |= n & 1 ? c << 4 : c;
  }
  return o;
}
export function unpack(b: Uint8Array): Float32Array<ArrayBuffer> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const s = { p: v.getInt16(2), i: lim(b[4], 0, 88) };
  const o = new Float32Array((b.length - HEAD) * 2);
  for (let n = 0; n < o.length; n++) o[n] = next(s, n & 1 ? b[HEAD + (n >> 1)] >> 4 : b[HEAD + (n >> 1)] & 15) / 32768;
  return o;
}

// averages down to 16 kHz inside the audio thread and posts 60 ms at a time
const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / ${RATE}; this.f = 0; this.s = 0; this.n = 0; this.o = new Float32Array(${FRAME}); this.w = 0; }
  process(i) { const x = i[0][0]; if (!x) return true; for (let j = 0; j < x.length; j++) { this.s += x[j]; this.n++; this.f++; if (this.f >= this.k) { this.f -= this.k; this.o[this.w++] = this.s / this.n; this.s = 0; this.n = 0; if (this.w === ${FRAME}) { this.port.postMessage(this.o); this.o = new Float32Array(${FRAME}); this.w = 0; } } } return true; }
});`;

const TOLD = 'sis_mic_told';
/** Whether this player has read who hears the microphone. */
export function micTold(set = false): boolean {
  try {
    if (set) localStorage.setItem(TOLD, '1');
    return localStorage.getItem(TOLD) === '1';
  } catch {
    return true;
  }
}
export type MicState = 'idle' | 'asking' | 'live' | 'denied' | 'none';
export class Voice {
  mic: MicState = 'idle';
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private stream: MediaStream | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private gain: GainNode | null = null;
  private tap: AudioWorkletNode | null = null;
  private held = false;
  private linger = 0;
  private voiceUntil = 0;
  private st: State = { p: 0, i: 0 };
  private seq = 0;
  private from = new Map<number, { at: number; heard: number }>();
  constructor(private send: (b: ArrayBuffer) => void, private vol: () => number, private changed: () => void, private micGain: () => number = () => 1) {}

  private context() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain();
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 140;
      const c = this.ctx.createDynamicsCompressor();
      c.threshold.value = -26;
      c.ratio.value = 5;
      this.out.connect(hp).connect(c).connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }
  private set(m: MicState) {
    if (m === this.mic) return;
    this.mic = m;
    this.changed();
  }
  get talking() {
    return this.held && this.mic === 'live';
  }
  /** True while the mic is open and voice activity is currently transmitting. */
  get active() {
    return this.talking && performance.now() < this.voiceUntil;
  }
  /** Toggle open-mic on/off. */
  toggle() {
    void this.talk(!this.held);
  }
  /** Call from a key or a tap: the browser asks for the microphone the first time. */
  async talk(on: boolean) {
    this.held = on;
    clearTimeout(this.linger);
    if (!on) {
      this.voiceUntil = 0;
      // give the microphone back soon after muting so the browser indicator clears
      this.linger = window.setTimeout(() => this.release(), 8_000);
      this.changed();
      return;
    }
    if (this.stream) return this.changed();
    if (this.mic === 'asking') return;
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioWorkletNode === 'undefined') return this.set('none');
    this.set('asking');
    try {
      const ctx = this.context();
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      if (!this.tap) {
        const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
        await ctx.audioWorklet.addModule(url);
        URL.revokeObjectURL(url);
        this.tap = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 });
        this.tap.port.onmessage = (e: MessageEvent<Float32Array>) => {
          if (!this.held) return;
          if (this.gain) this.gain.gain.value = Math.max(0, Math.min(2.5, this.micGain()));
          // Gentle RMS noise gate so open-mic stays quiet when not speaking
          const x = e.data;
          let sum = 0;
          for (let i = 0; i < x.length; i += 4) sum += x[i] * x[i];
          const rms = Math.sqrt(sum / (x.length / 4));
          const now = performance.now();
          if (rms > 0.011) this.voiceUntil = now + 450;
          if (now < this.voiceUntil) this.send(pack(x, this.st, this.seq++).buffer);
        };
      }
      this.stream = s;
      this.src = ctx.createMediaStreamSource(s);
      this.gain = ctx.createGain();
      this.gain.gain.value = Math.max(0, Math.min(2.5, this.micGain()));
      this.src.connect(this.gain).connect(this.tap);
      this.set('live');
      if (!this.held) void this.talk(false);
    } catch (e) {
      this.set((e as Error)?.name === 'NotFoundError' ? 'none' : 'denied');
      this.held = false;
    }
  }
  private release() {
    this.src?.disconnect();
    this.src = null;
    this.gain?.disconnect();
    this.gain = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    if (this.mic === 'live') this.set('idle');
  }
  hear(who: number, b: ArrayBuffer) {
    if (!(b instanceof ArrayBuffer) || b.byteLength <= HEAD || b.byteLength > 1000) return;
    const ctx = this.context();
    this.out!.gain.value = this.vol() * 1.5;
    const x = unpack(new Uint8Array(b));
    const buf = ctx.createBuffer(1, x.length, RATE);
    buf.copyToChannel(x, 0);
    const f = this.from.get(who) ?? { at: 0, heard: 0 };
    this.from.set(who, f);
    const now = ctx.currentTime;
    // a little reserve against uneven packets; too far behind means a pile-up, so skip ahead
    if (f.at < now + 0.02) f.at = now + 0.14;
    if (f.at > now + 0.7) f.at = now + 0.14;
    const n = ctx.createBufferSource();
    n.buffer = buf;
    n.connect(this.out!);
    n.start(f.at);
    f.at += x.length / RATE;
    f.heard = performance.now();
  }
  speaking(who: number) {
    return performance.now() - (this.from.get(who)?.heard ?? -1e9) < 260;
  }
  dispose() {
    this.held = false;
    clearTimeout(this.linger);
    this.release();
    this.tap?.disconnect();
    void this.ctx?.close();
    this.ctx = null;
  }
}
