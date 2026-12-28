import type { GunId } from '../shared/items';
import { clamp } from '../shared/rng';
import { Synth, TONE, type Sample } from './synth';
import { clip, fetchBank, hasBank, pick, type Clip } from './bank';

export type Ground = 'grass' | 'dirt' | 'sand' | 'stone' | 'wood' | 'metal' | 'water';
export type Gait = 'sprint' | 'run' | 'walk' | 'crouch' | 'crawl';
/** Loudness of a step and how far it carries, metres. */
export const STEP: Record<Gait, { v: number; r: number }> = {
  sprint: { v: 0.85, r: 52 }, run: { v: 0.62, r: 40 }, walk: { v: 0.34, r: 24 }, crouch: { v: 0.17, r: 13 }, crawl: { v: 0.12, r: 8 },
};
const CARRY: Record<Ground, number> = { grass: 0.86, dirt: 0.88, sand: 0.8, stone: 1, wood: 1.12, metal: 1.25, water: 1.15 };

const RATE = 44100;
/** Filled by a worker from the moment this file loads; whatever is asked for earlier is drawn on the spot. */
const S = new Synth(RATE);
type Echoes = Record<'room' | 'valley', [Sample, Sample]>;
const echoes: Promise<Echoes> = new Promise((done) => {
  const here = () => {
    done({ room: [S.echo(0.55, 0.5, 0), S.echo(0.55, 0.5, 0)], valley: [S.echo(1.5, 0.16, 1), S.echo(1.5, 0.16, 1)] });
    // no workers: one sample per idle moment
    const all = S.all();
    const next = () => !all.next().done && void setTimeout(next, 30);
    next();
  };
  try {
    const w = new Worker(new URL('./synth.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<{ key: string; data: Sample } | { echoes: Echoes } | 'end'>) => {
      const m = e.data;
      if (m === 'end') w.terminate();
      else if ('echoes' in m) done(m.echoes);
      else if (!S.bank.has(m.key)) S.bank.set(m.key, m.data);
    };
    w.onerror = () => (w.terminate(), here());
    w.postMessage(RATE);
    // with the recordings here only the echoes and the whip of a passing round are drawn; without them, everything
    void hasBank().then((ok) => w.postMessage(ok ? 0 : -1));
  } catch {
    here();
  }
});
fetchBank();
/** Which recorded action goes with which gun. */
const ACT: Record<GunId, 'ar' | 'ak' | 'pi'> = { ac5: 'ar', rf5: 'ar', dm7: 'ar', sn8: 'ar', ac7: 'ak', sm9: 'pi', sl9: 'pi', sg12: 'pi', pt9: 'pi', lm5: 'ak', hm7: 'ak' };
const SHORT: Partial<Record<GunId, 1>> = { sm9: 1, sl9: 1, pt9: 1 };

/** What stands around the listener and throws a shot back: rooms, houses, trees, or nothing before the hills. */
export type Place = 'room' | 'town' | 'wood' | 'open';
/** How much of the answer each place gives against the shot itself. */
const ANSWER: Record<Place, number> = { room: 0.95, town: 0.62, wood: 0.58, open: 0.5 };

/** The listener's own guns against each other: a rifle that can cross the island is not as loud as a pistol. */
const OWN: Record<GunId, number> = { sl9: 0.58, sm9: 0.62, pt9: 0.66, ac5: 0.75, lm5: 0.77, rf5: 0.83, ac7: 0.83, hm7: 0.89, dm7: 0.96, sg12: 1, sn8: 1.12 };

interface Voice { lp: BiquadFilterNode; g: GainNode; p: PannerNode; send: GainNode; panned: boolean; src: AudioBufferSourceNode | null; until: number; v: number; at: number; tag: string }

/**
 * Everything with a place in the world is heard from that place: head-related panning for left, right, behind and above,
 * loudness and dullness from distance and walls, and the echo of the valley or of the room the listener stands in.
 * Samples are drawn once in plain arrays; a fixed pool of panner chains plays them.
 */
export class Ears {
  private pool: Voice[] = [];
  private bufs = new WeakMap<Sample, AudioBuffer>();
  private room!: GainNode;
  private valley!: GainNode;
  private bus!: GainNode;
  private lastCrack = -1;
  private spot: Place = 'open';
  /** the stereo answers of the place still ringing: own shots, those of others, blasts */
  private rolls: Array<{ s: AudioBufferSourceNode; g: GainNode; at: number; mine: boolean }> = [];
  /** a loud event leaves the ears less open for a moment; quiet things started then are quieter still */
  private hitAt = -9;
  private hitK = 0;
  constructor(private ctx: AudioContext, private out: AudioNode, private at: () => { x: number; y: number; z: number }) {
    this.bus = ctx.createGain();
    this.bus.connect(out);
    const wet = (which: 'room' | 'valley') => {
      const c = ctx.createConvolver();
      void echoes.then((e) => {
        const [l, r] = e[which];
        const b = ctx.createBuffer(2, l.length, RATE);
        b.copyToChannel(l, 0);
        b.copyToChannel(r, 1);
        if (ctx.sampleRate === RATE) return void (c.buffer = b);
        // a convolver takes nothing but the rate of the sound card, and many of those run at 48000
        const o = new OfflineAudioContext(2, Math.ceil((l.length * ctx.sampleRate) / RATE), ctx.sampleRate);
        const s = o.createBufferSource();
        s.buffer = b;
        s.connect(o.destination);
        s.start();
        void o.startRendering().then((x) => (c.buffer = x));
      });
      const g = ctx.createGain();
      g.connect(c).connect(out);
      return g;
    };
    this.room = wet('room');
    this.valley = wet('valley');
    this.room.gain.value = 0;
    this.valley.gain.value = 0.5;
    // the last ones pan cheaply: things far away have no height worth hearing
    for (let i = 0; i < 34; i++) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.4;
      const g = ctx.createGain();
      const p = ctx.createPanner();
      p.panningModel = i < 20 ? 'HRTF' : 'equalpower';
      p.distanceModel = 'linear';
      p.rolloffFactor = 0; // loudness is worked out per sound, below
      const send = ctx.createGain();
      lp.connect(g);
      g.connect(p).connect(this.bus);
      g.connect(send);
      send.connect(this.room);
      send.connect(this.valley);
      this.pool.push({ lp, g, p, send, panned: true, src: null, until: 0, v: 0, at: 0, tag: '' });
    }
  }
  indoors(k: number) {
    const t = this.ctx.currentTime;
    this.room.gain.setTargetAtTime(k * 0.8, t, 0.2);
    this.valley.gain.setTargetAtTime(0.5 * (1 - k * 0.8), t, 0.2);
  }
  around(p: Place) {
    this.spot = p;
  }
  /** Something loud went off: `k` 0 to 1. */
  startle(k: number) {
    const t = this.ctx.currentTime;
    this.hitK = Math.max(k, 1 - this.open(t));
    this.hitAt = t;
  }
  /** How open the ears are right now, 1 when nothing has happened. */
  private open(t = this.ctx.currentTime) {
    return 1 - this.hitK * Math.exp(-Math.max(0, t - this.hitAt) / 0.4);
  }
  /** The place answers a shot or a blast, in stereo and from everywhere. A long burst lets its oldest answers go. */
  private answer(big: boolean, v: number, mine: boolean, o: { cut?: number; rate?: number; delay?: number; at?: Place } = {}) {
    const c = pick(`tail.${o.at ?? this.spot}.${big ? 'big' : 'small'}`);
    if (!c || v < 0.004) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const same = this.rolls.filter((r) => r.mine === mine);
    if (same.length >= (mine ? 3 : 4)) {
      const r = same[0];
      this.rolls.splice(this.rolls.indexOf(r), 1);
      r.g.gain.setTargetAtTime(0, t, 0.05);
      r.s.stop(t + 0.3);
    }
    const s = ctx.createBufferSource();
    s.buffer = c.buf;
    s.playbackRate.value = o.rate ?? 1;
    const g = ctx.createGain();
    g.gain.value = v;
    let f: BiquadFilterNode | null = null;
    if (o.cut && o.cut < 9000) {
      f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.cut;
      s.connect(f).connect(g).connect(this.bus);
    } else s.connect(g).connect(this.bus);
    const me = { s, g, at: t, mine };
    this.rolls.push(me);
    s.onended = () => {
      s.disconnect();
      f?.disconnect();
      g.disconnect();
      const i = this.rolls.indexOf(me);
      if (i >= 0) this.rolls.splice(i, 1);
    };
    s.start(t + (o.delay ?? 0), c.off);
  }
  level(v: number) {
    this.bus.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  private buf(a: Sample | Clip): Clip {
    if ('buf' in a) return a;
    let b = this.bufs.get(a);
    if (!b) {
      b = this.ctx.createBuffer(1, a.length, RATE);
      b.copyToChannel(a, 0);
      this.bufs.set(a, b);
    }
    return { buf: b, off: 0, sec: b.duration };
  }
  /** Plays a sound at a point; `null` puts it inside the listener's head. */
  play(a: Sample | Clip, v: number, x: number | null, y = 0, z = 0, o: { cut?: number; rate?: number; wet?: number; delay?: number; far?: boolean; tag?: string; most?: number; sec?: number; soft?: number; low?: boolean } = {}) {
    if (v < 0.0025) return;
    const t = this.ctx.currentTime;
    if (o.low) v *= x === null ? this.open(t) : 0.45 + 0.55 * this.open(t);
    const c0 = o.far ? 20 : 0;
    const c1 = o.far ? this.pool.length : 20;
    let best = this.pool[c0];
    let same = 0;
    let old: Voice | null = null;
    let free = false;
    for (let i = c0; i < c1; i++) {
      const q = this.pool[i];
      if (q.until < t) {
        if (!free) best = q;
        free = true;
        continue;
      }
      if (o.tag && q.tag === o.tag) {
        same++;
        if (!old || q.at < old.at) old = q;
      }
      if (!free && q.v * (1 - (t - q.at) / (q.until - q.at + 0.01)) < best.v * (1 - (t - best.at) / (best.until - best.at + 0.01))) best = q;
    }
    // a long burst does not need every one of its tails: the oldest makes room for the newest
    if (old && same >= (o.most ?? 99)) best = old;
    else if (!free && best.v * (1 - (t - best.at) / (best.until - best.at + 0.01)) > v) return;
    if (best.until >= t) {
      try {
        best.src?.stop();
      } catch {
        /* already over */
      }
    }
    const b = this.buf(a);
    const s = this.ctx.createBufferSource();
    s.buffer = b.buf;
    s.playbackRate.value = o.rate ?? 1;
    const st = t + (o.delay ?? 0);
    best.lp.frequency.setValueAtTime(clamp(o.cut ?? 18000, 90, 20000), t);
    best.g.gain.cancelScheduledValues(t);
    best.g.gain.setValueAtTime(o.soft ? 0 : v, t);
    if (o.soft && o.sec) {
      best.g.gain.linearRampToValueAtTime(v, t + o.soft);
      best.g.gain.setValueAtTime(v, t + o.sec - o.soft);
      best.g.gain.linearRampToValueAtTime(0, t + o.sec);
    }
    best.send.gain.setValueAtTime(o.wet ?? 0.25, t);
    if (x === null) {
      if (best.panned) {
        best.g.disconnect(best.p);
        best.g.connect(this.bus);
        best.panned = false;
      }
    } else {
      if (!best.panned) {
        best.g.disconnect(this.bus);
        best.g.connect(best.p);
        best.panned = true;
      }
      best.p.positionX.setValueAtTime(x, t);
      best.p.positionY.setValueAtTime(y, t);
      best.p.positionZ.setValueAtTime(z, t);
    }
    s.connect(best.lp);
    s.onended = () => s.disconnect();
    const sec = Math.min(b.buf.duration - b.off, o.sec ?? 99);
    s.start(st, b.off, sec);
    best.src = s;
    best.v = v;
    best.at = t;
    best.tag = o.tag ?? '';
    best.until = st + sec / (o.rate ?? 1);
  }
  /** The listener's own gun and body: full stereo, no panner in the way. `cut` seconds shortens the open-air tail under a roof. */
  self(a: Clip, v: number, wet: number, rate = 1, cut = 0, delay = 0) {
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const s = ctx.createBufferSource();
    s.buffer = a.buf;
    s.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.setValueAtTime(v, t);
    if (cut) g.gain.setTargetAtTime(v * 0.12, t + cut, 0.05);
    const w = ctx.createGain();
    w.gain.value = wet;
    s.connect(g).connect(this.bus);
    g.connect(w);
    w.connect(this.room);
    w.connect(this.valley);
    s.onended = () => (s.disconnect(), g.disconnect(), w.disconnect());
    s.start(t, a.off);
  }
  private d(x: number, y: number, z: number) {
    const c = this.at();
    return Math.hypot(x - c.x, y - c.y, z - c.z);
  }

  // ------------------------------------------------------------ people
  private foot = 0;
  step(ground: Ground, gait: Gait, wall: number, x: number | null, y = 0, z = 0) {
    const K = STEP[gait];
    const R = K.r * CARRY[ground];
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > R) return;
    const c = this.at();
    // somebody one floor up or down is dulled by the slab between
    const slab = x !== null && Math.abs(y + 1.6 - c.y) > 2.2 ? 1 : 0;
    const w = Math.max(wall, slab * 0.8);
    const k = (1 - d / R) ** 1.35 / (1 + d / 14);
    const v = K.v * k * (1 - w * 0.5) * (x === null ? 0.27 : 1.25);
    this.foot = (this.foot + 1) % 6;
    const soft = gait === 'crouch' || gait === 'crawl';
    const kind = gait === 'crawl' && ground !== 'water' ? 'dirt' : ground;
    const rec = pick(`step.${kind}.${soft || gait === 'walk' ? 'w' : 'r'}`) ?? pick(`step.${kind}.r`);
    this.play(rec ?? S.stepSample(kind === 'dirt' ? 'sand' : kind, this.foot), rec ? v * 1.15 : v, x, y + 0.05, z, { rate: (soft ? 0.86 : gait === 'sprint' ? 1.06 : 0.97) + Math.random() * 0.08, cut: (soft ? 2600 : 9500) * (1 - w * 0.88) * (1 - 0.6 * (d / R)), wet: 0.12, low: true });
    if (gait === 'sprint' || gait === 'run') this.play(pick('gear') ?? S.gear(this.foot % 3), v * 0.28, x, y + 1.1, z, { rate: 0.95 + Math.random() * 0.1, cut: 7000 * (1 - w * 0.8), wet: 0.05, delay: 0.05, low: true });
  }
  /** Panting after a run. `k` 0 to 1 is how spent the lungs are; close by it gives a hiding player away. */
  pant(k: number, wall: number, x: number | null, y = 0, z = 0) {
    const R = 17;
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > R) return;
    this.lung = (this.lung + 1) % 4;
    this.play(pick('breath') ?? S.breath(this.lung), (0.1 + 0.34 * k) * (1 - d / R) ** 1.4 * (1 - wall * 0.6) * (x === null ? 0.62 : 1), x, y, z, { cut: 7000 * (1 - wall * 0.85), rate: 0.92 + k * 0.16 + Math.random() * 0.06, wet: 0.06 });
  }
  private lung = 0;
  /** Small sounds of a person: bandage, picking something up, a stroke in the water. */
  handle(kind: 'cloth' | 'pick' | 'drop' | 'swim' | 'fire' | 'glass' | 'throw' | 'gear' | 'bush', wall: number, x: number | null, y = 0, z = 0) {
    const [R, v0] = { cloth: [14, 0.4], pick: [14, 0.42], drop: [24, 0.62], swim: [30, 0.6], fire: [46, 0.7], glass: [80, 1], throw: [12, 0.34], gear: [12, 0.3], bush: [22, 0.34] }[kind];
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > R) return;
    const v = v0 * ((1 - d / R) ** 1.3 / (1 + d / 10)) * (1 - wall * 0.5) * (x === null ? 0.55 : 1);
    const cut = 13000 * (1 - wall * 0.86);
    if (kind === 'fire') {
      const f = clip('fire');
      if (f) return this.play({ ...f, off: Math.random() * (f.buf.duration - 1.1) }, v, x, y, z, { cut, rate: 0.85 + Math.random() * 0.2, wet: 0.1, sec: 1.05, soft: 0.25 });
      return this.play(S.small('fire'), v, x, y, z, { cut, wet: 0.15 });
    }
    const rec = kind === 'glass' || kind === 'throw' ? clip(kind) : pick(kind);
    const own = kind === 'throw' ? 'cloth' : kind === 'gear' || kind === 'bush' ? null : kind;
    if (rec || own) this.play(rec ?? S.small(own!), v, x, y, z, { cut, rate: 0.95 + Math.random() * 0.1, wet: 0.12 });
  }
  /** Boots taking the weight. `hard` 0 to 1. */
  land(ground: Ground, hard: number, wall: number, x: number | null, y = 0, z = 0) {
    const d = x === null ? 0 : this.d(x, y, z);
    const R = 16 + 26 * hard;
    if (d > R) return;
    const v = (0.35 + 0.65 * hard) * ((1 - d / R) ** 1.2 / (1 + d / 12)) * (1 - wall * 0.5) * (x === null ? 0.62 : 1.1);
    this.play(ground === 'water' ? clip('splash') ?? S.small('swim') : pick('land.' + ground) ?? S.small('land'), v, x, y, z, { cut: 12000 * (1 - wall * 0.86), rate: 0.94 + Math.random() * 0.1, wet: 0.16 });
    this.play(pick('gear') ?? S.gear(0), v * 0.5, x, y + 1, z, { wet: 0.05, delay: 0.03, cut: 9000 * (1 - wall * 0.86) });
  }
  /** A magazine change, each part when the hands do it; `sec` is how long the whole thing takes. */
  reload(id: GunId, sec: number, wall: number, x: number | null, y = 0, z = 0) {
    const d = x === null ? 0 : this.d(x, y, z);
    const R = 26;
    if (d > R) return;
    const v = ((1 - d / R) ** 1.3 / (1 + d / 10)) * (1 - wall * 0.5) * (x === null ? 0.5 : 0.62);
    const cut = 14000 * (1 - wall * 0.86);
    const tag = x === null ? 'rl' : '';
    const at = (p: number, key: string, k = 1) => {
      const c = key === 'shell' ? pick('shell') : clip(key);
      if (c) this.play(c, v * k, x, y, z, { delay: sec * p, cut, wet: 0.1, rate: 0.97 + Math.random() * 0.06, tag });
      return !!c;
    };
    if (!clip('dry')) return this.play(S.small('reload'), v * 1.2, x, y, z, { cut, wet: 0.15, tag });
    if (id === 'sg12') {
      for (const p of [0.1, 0.32, 0.545, 0.77]) at(p, 'shell');
      at(0.88, 'cycle.pump', 1.1);
      return;
    }
    const a = ACT[id];
    at(0.02, 'gear.1', 0.5);
    at(0.13, 'mag.out.' + a);
    at(0.36, 'cloth.1', 0.55);
    at(0.6, 'mag.in.' + a, 1.1);
    if (id === 'sn8') at(0.72, 'cycle.bolt', 1.1);
    else at(0.76, id === 'sm9' || id === 'sl9' ? 'bolt.smg' : 'bolt.' + a, 1.1);
  }
  /** One shell pushed into the tube, or the pump once they are all in. */
  shell(pump: boolean, wall: number, x: number | null, y = 0, z = 0) {
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > 24) return;
    const c = pump ? clip('cycle.pump') : pick('shell');
    this.play(c ?? S.small('reload'), ((1 - d / 24) ** 1.3 / (1 + d / 10)) * (1 - wall * 0.5) * (x === null ? 0.5 : 0.6), x, y, z, { cut: 14000 * (1 - wall * 0.86), wet: 0.1, rate: 0.96 + Math.random() * 0.08, tag: x === null ? 'rl' : '' });
  }
  /** Drops what was still to come of the listener's own reload. */
  hush(tag: string) {
    const t = this.ctx.currentTime;
    for (const q of this.pool) if (q.tag === tag && q.until > t) {
      q.g.gain.setTargetAtTime(0, t, 0.02);
      try {
        q.src?.stop(t + 0.1);
      } catch {
        /* over */
      }
      q.tag = '';
      q.until = t + 0.1;
    }
  }
  /** Gun into the hands. */
  equip(id: GunId, wall: number, x: number | null, y = 0, z = 0) {
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > 18) return;
    const v = (1 - d / 18) * (1 - wall * 0.5) * (x === null ? 0.42 : 0.4);
    this.play(pick('gear') ?? S.gear(1), v, x, y, z, { wet: 0.08 });
    const b = clip(`bolt.${ACT[id]}`);
    if (b && id !== 'sn8' && id !== 'sg12') this.play(b, v * 0.8, x, y, z, { wet: 0.1, delay: 0.2 });
    else if (b) this.play(pick('shell') ?? b, v * 0.6, x, y, z, { wet: 0.1, delay: 0.22 });
  }
  dry() {
    this.play(clip('dry') ?? S.tink(false, true), 0.55, null, 0, 0, { wet: 0.08 });
  }
  /** Working the bolt or the pump between shots. */
  cycle(id: GunId, wall: number, x: number | null, y = 0, z = 0) {
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > 26) return;
    this.play(clip(id === 'sn8' ? 'cycle.bolt' : 'cycle.pump') ?? S.small('bolt'), ((1 - d / 26) ** 1.3 / (1 + d / 10)) * (1 - wall * 0.5) * (x === null ? 0.5 : 0.7), x, y, z, { delay: id === 'sn8' ? 0.32 : 0.2, wet: 0.12, tag: x === null ? 'rl' : '' });
  }

  // ------------------------------------------------------------ guns
  /** The listener's own shot. Outside the hills answer; under a roof the walls do, at once. */
  own(id: GunId, quiet: boolean, inside: boolean) {
    const c = quiet ? pick(SHORT[id] ? 'hush.p' : 'hush.r') : pick('own.' + id);
    const rate = 0.985 + Math.random() * 0.03;
    if (!c) return this.play(quiet ? S.hushed(id) : S.report(id), 0.86, null, 0, 0, { wet: inside ? 0.6 : 0.3, rate });
    const told = !quiet && !!clip('tail.wood.big.0');
    this.self(c, quiet ? 0.42 : OWN[id], told ? (inside ? 0.16 : 0.04) : inside ? 0.85 : quiet ? 0.1 : 0.3, rate, inside && !told ? 0.09 : 0);
    if (!quiet) this.startle(0.55);
    if (told) this.answer(!SHORT[id], OWN[id] * ANSWER[inside ? 'room' : this.spot] * (SHORT[id] ? 0.72 : id === 'sn8' || id === 'sg12' || id === 'dm7' ? 1.15 : 1), true, { at: inside ? 'room' : this.spot === 'room' ? 'open' : this.spot, rate: 0.96 + Math.random() * 0.08 });
  }
  /**
   * A report heard from where it was fired. Three microphone distances are blended: the snap and weight of one close by,
   * the clap with its echo across a field, and over the hills a dull, rolling knock.
   */
  shot(id: GunId, quiet: boolean, wall: number, x: number, y: number, z: number) {
    const T = TONE[id];
    const d = this.d(x, y, z);
    const rate = 0.975 + Math.random() * 0.05;
    if (quiet) {
      const R = 150;
      if (d > R) return;
      const v = (1 - d / R) ** 1.6 / (1 + d / 16);
      this.play(pick(SHORT[id] ? 'hush.p' : 'hush.r') ?? S.hushed(id), 0.62 * v * (1 - wall * 0.4), x, y, z, { cut: (9000 / (1 + d / 40)) * (1 - wall * 0.85), wet: 0.2, rate, tag: 'q' + id, most: 5 });
      return;
    }
    const R = T.far * 1.3;
    if (d > R) return;
    const air = Math.exp(-d / 260); // treble is the first thing distance takes
    const A = pick('near.' + id);
    const B = pick('mid.' + id);
    const C = pick('far.' + id);
    if (A && B && C) {
      const loud = (1.08 * (1 - d / R) ** 0.6) / (1 + (d / 34) ** 1.08);
      const m = clamp((d - 22) / 55, 0, 1);
      const f = clamp((d - 110) / 170, 0, 1);
      const cos = (k: number) => Math.cos((k * Math.PI) / 2);
      const sin = (k: number) => Math.sin((k * Math.PI) / 2);
      const open = (1200 + 17000 * air) * (1 - wall * 0.84);
      // the place around the listener answers by itself, so the echo unit only adds a trace
      const told = !!clip('tail.wood.big.0');
      const wet = told ? 0.08 : 0.3;
      if (m < 1) this.play(A, loud * cos(m) * (1 - wall * 0.42), x, y, z, { cut: open, wet, rate, tag: 'n' + id, most: 7 });
      if (m > 0 && f < 1) this.play(B, loud * 1.7 * sin(m) * cos(f) * (1 - wall * 0.36), x, y, z, { cut: open, wet, rate, far: d > 70, tag: 'm' + id, most: 5 });
      if (f > 0) this.play(C, loud * 4.4 * sin(f) * T.boom ** 0.8 * (1 - wall * 0.3), x, y, z, { cut: (700 + 3600 * air) * (1 - wall * 0.5), wet, rate, far: true, tag: 'f' + id, most: 4 });
      if (told) {
        // the farther the gun, the more of what arrives has been round the island first
        const inside = this.spot === 'room';
        const v = 0.6 * T.boom ** 0.4 * (1 - d / R) ** 0.8 / (1 + d / 190) * (0.35 + 0.65 * clamp(d / 45, 0, 1)) * (inside ? 0.4 : 1) * (1 - wall * 0.25);
        this.answer(!SHORT[id], v, false, { at: inside ? 'open' : d > 160 && this.spot === 'town' ? 'open' : this.spot, cut: (1100 + 9000 * Math.exp(-d / 170)) * (inside ? 0.35 : 1), rate: 0.94 + Math.random() * 0.1, delay: 0.01 });
        if (d < 45) this.startle(0.45 * (1 - d / 45));
      }
      return;
    }
    const near = 1.05 / (1 + (d / 26) ** 1.25);
    const cut = (900 + 17000 * air) * (1 - wall * 0.86);
    if (near > 0.01) this.play(S.report(id), near * (1 - wall * 0.42), x, y, z, { cut, wet: 0.3, rate });
    if (d > 18) {
      const k = clamp((d - 18) / 90, 0, 1);
      const v = 0.55 * k * T.boom ** 0.5 * (1 - d / R) ** 1.1 / (1 + d / 420);
      this.play(S.roll(id), v * (1 - wall * 0.3), x, y, z, { cut: (520 + 2600 * air) * (1 - wall * 0.5), wet: 0.5, rate, far: true });
    }
  }
  /** A charge going off. `k` is its size, 1 for a hand grenade. */
  boom(x: number, y: number, z: number, k: number, wall: number) {
    const d = this.d(x, y, z);
    const R = 1000 * Math.sqrt(k);
    if (d > R) return;
    const loud = (2.5 * Math.sqrt(k) * (1 - d / R) ** 0.7) / (1 + (d / (46 * Math.sqrt(k))) ** 1.05);
    if (d < 130) this.startle(0.92 * (1 - d / 130));
    const N = pick('boom.near');
    const M = pick('boom.mid');
    const F = pick('boom.far');
    const rate = (0.94 + Math.random() * 0.1) / k ** 0.12;
    if (!N || !M || !F) return this.play(S.roll('sn8'), loud, x, y, z, { cut: 900 + 9000 * Math.exp(-d / 80), wet: 0.6, rate: 0.6 });
    const m = clamp((d - 25) / 70, 0, 1);
    const f = clamp((d - 150) / 200, 0, 1);
    const cos = (q: number) => Math.cos((q * Math.PI) / 2);
    const sin = (q: number) => Math.sin((q * Math.PI) / 2);
    if (m < 1) {
      // a wall takes the edge off a blast, not its weight: that comes through the floor
      if (d < 9 && !wall) this.self(N, loud * 0.95, 0.12, rate);
      else this.play(N, loud * 1.15 * cos(m) * (1 - wall * 0.2), x, y, z, { cut: (2500 + 16000 * Math.exp(-d / 60)) * (1 - wall * 0.82), wet: 0.15, rate });
    }
    if (m > 0 && f < 1) this.play(M, loud * 1.35 * sin(m) * cos(f) * (1 - wall * 0.3), x, y, z, { cut: (900 + 6000 * Math.exp(-d / 150)) * (1 - wall * 0.6), wet: 0.2, rate, far: d > 60 });
    if (f > 0) this.play(F, loud * 3 * sin(f), x, y, z, { cut: 1300, wet: 0.2, rate, far: true });
    this.answer(true, 0.75 * Math.min(1.1, loud) ** 0.6 * (1 - d / R), false, { at: this.spot === 'room' ? 'room' : this.spot === 'town' && d < 120 ? 'town' : 'open', cut: 700 + 6000 * Math.exp(-d / 120), rate: 0.8 + Math.random() * 0.08, delay: 0.03 });
  }
  /** The round itself going past: a whip for supersonic ones, a hiss for slow ones, on the side it passed. */
  crack(x: number, y: number, z: number, miss: number, supersonic: boolean) {
    const t = this.ctx.currentTime;
    if (t - this.lastCrack < 0.02) return;
    this.lastCrack = t;
    const v = clamp(1.05 - miss / 17, 0, 1) ** 1.4;
    const near = clamp(1 - miss / 6, 0, 1);
    if (supersonic) this.play(pick('snap') ?? S.whip(), v * (0.24 + 0.32 * near), x, y, z, { rate: 0.94 + Math.random() * 0.14, wet: 0.12, cut: 5000 + 13000 * near });
    // the air closing behind it: only from right beside the ear
    if (miss < 5) this.play(pick('by') ?? S.hiss(), v * (supersonic ? 0.3 : 0.55), x, y, z, { rate: 0.9 + Math.random() * 0.25, wet: 0.05, delay: supersonic ? 0.008 : 0 });
    if (miss < 3) this.startle(0.3);
  }
  strike(k: 'dirt' | 'stone' | 'wood' | 'metal' | 'water' | 'blood' | 'glass', x: number, y: number, z: number) {
    const d = this.d(x, y, z);
    const v = (0.85 * clamp(1 - d / 70, 0, 1) ** 1.2) / (1 + d / 12);
    this.play(pick('hit.' + k) ?? S.hit(k === 'glass' ? 'stone' : k), v, x, y, z, { rate: 0.9 + Math.random() * 0.2, wet: 0.2, cut: 15000 / (1 + d / 40), tag: 'hit', most: 7 });
    if ((k === 'metal' || k === 'stone') && Math.random() < 0.24) {
      const r = pick('ric');
      if (r) this.play(r, v * 0.7, x, y, z, { rate: 0.82 + Math.random() * 0.36, wet: 0.5, delay: 0.015, tag: 'ric', most: 2 });
    }
  }
  tyre(x: number, y: number, z: number) {
    const d = this.d(x, y, z);
    if (d < 180) this.play(S.small('tyre'), (1.1 * (1 - d / 180) ** 1.4) / (1 + d / 26), x, y, z, { rate: 0.92 + Math.random() * 0.16, wet: 0.35, cut: 15000 / (1 + d / 50) });
  }
  casing(x: number, y: number, z: number, big: boolean, on: 'stone' | 'grass' | 'metal') {
    const d = this.d(x, y, z);
    const soft = on === 'grass';
    this.play(pick('case.' + on) ?? S.tink(big, soft), (soft ? 0.06 : 0.17) / (1 + d / 3), x, y, z, { rate: (big ? 0.78 : 1) * (0.92 + Math.random() * 0.2), wet: 0.1, tag: 'case', most: 4, low: true });
  }
  /** A human voice: struck, dying, straining. */
  voice(kind: 'hurt' | 'die' | 'jump', woman: boolean, wall: number, x: number | null, y = 0, z = 0) {
    const c = kind === 'jump' ? pick('jump') : pick(`${kind}.${woman ? 'f' : 'm'}`);
    if (!c) return;
    const R = kind === 'die' ? 60 : 38;
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > R) return;
    this.play(c, ((1 - d / R) ** 1.2 / (1 + d / 16)) * (1 - wall * 0.5) * (x === null ? (kind === 'jump' ? 0.14 : 0.5) : 0.75), x, y, z, { cut: 10000 * (1 - wall * 0.85), rate: (kind === 'jump' && woman ? 1.4 : 1) * (0.94 + Math.random() * 0.12), wet: 0.2, tag: 'v', most: 4 });
  }
  /** Any clip of the bank at a point, with a reach in metres. */
  cue(fam: string, v: number, R: number, wall: number, x: number | null, y = 0, z = 0, rate = 1, tag = '') {
    const d = x === null ? 0 : this.d(x, y, z);
    if (d > R) return;
    const c = pick(fam);
    if (c) this.play(c, v * ((1 - d / R) ** 1.25 / (1 + d / 14)) * (1 - wall * 0.5), x, y, z, { cut: (2500 + 13000 * (1 - d / R)) * (1 - wall * 0.85), rate: rate * (0.94 + Math.random() * 0.12), wet: 0.22, tag, most: 3 });
  }

  // ------------------------------------------------------------ samples
  dispose() {
    for (const r of this.rolls) r.s.stop();
    for (const q of this.pool) {
      try {
        q.src?.stop();
      } catch {
        /* never started */
      }
      q.p.disconnect();
      q.send.disconnect();
    }
    this.bus.disconnect();
    this.room.disconnect();
    this.valley.disconnect();
  }
}
