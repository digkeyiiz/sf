import { angDiff, clamp } from './rng.ts';
import { GUNS, type GunId } from './items.ts';
import { HEIGHTS, roomFor, stepMover } from './movement.ts';
import { Nav } from './nav.ts';
import type { Part } from './ballistics.ts';
import type { World } from './world.ts';
import type { BotBrain, BrPlayer, BrSim } from './sim.ts';

/** The overrun town: where it is, how far one may go, and how many people hold out there. */
export const DEAD = { x: 170, z: 215, half: 60, r: 57, crew: 4, rest: 22, first: 12, revive: 4, /** friends that fit into one private town */ friends: 8 } as const;

export type KindId = 'walker' | 'runner' | 'bloat' | 'brute' | 'nest' | 'boss';
export interface Kind { id: KindId; name: string; hp: number; v: number; dmg: number; reach: number; rate: number; size: number; slots: number }
/** Order travels over the wire. Every kind has bodies of its own, so a returning one never changes its looks. */
export const KINDS: Kind[] = [
  { id: 'walker', name: 'ผู้ติดเชื้อ', hp: 85, v: 1.7, dmg: 12, reach: 1.45, rate: 1.5, size: 1, slots: 20 },
  { id: 'runner', name: 'ตัววิ่ง', hp: 60, v: 5.0, dmg: 9, reach: 1.45, rate: 1.05, size: 0.98, slots: 10 },
  { id: 'bloat', name: 'ตัวบวม', hp: 150, v: 1.75, dmg: 34, reach: 1.9, rate: 2, size: 1.12, slots: 3 },
  { id: 'brute', name: 'ยักษ์คลั่ง', hp: 1500, v: 2.5, dmg: 30, reach: 2.2, rate: 1.7, size: 1.34, slots: 2 },
  { id: 'nest', name: 'รังเชื้อ', hp: 1200, v: 0, dmg: 0, reach: 0, rate: 9, size: 1.6, slots: 3 },
  { id: 'boss', name: 'จอมทัพเน่า', hp: 8200, v: 2.35, dmg: 40, reach: 2.9, rate: 2.1, size: 1.72, slots: 1 },
];
export const kindIndex = (id: KindId) => KINDS.findIndex((k) => k.id === id);
const SLOTS = KINDS.flatMap((k, i) => Array.from({ length: k.slots }, () => i));

export type GoalId = 'kill' | 'fix' | 'fetch' | 'hold' | 'hunt' | 'nest' | 'leave' | 'boss';
/** One leg of the night. `mix` weighs walkers, runners, bloated and brutes; `cap` is how many walk at a time. */
export interface Stage { name: string; note: string; goal: GoalId; n: number; mix: [number, number, number, number]; cap: number; gap: number }
export const STAGES: Stage[] = [
  { name: 'ถนนสายแรก', note: 'กำจัดผู้ติดเชื้อให้ครบ', goal: 'kill', n: 20, mix: [1, 0.05, 0, 0], cap: 11, gap: 1.3 },
  { name: 'เปิดไฟเมือง', note: 'ยืนคุมเครื่องปั่นไฟให้ติดครบทุกเครื่อง', goal: 'fix', n: 3, mix: [1, 0.2, 0, 0], cap: 12, gap: 1.5 },
  { name: 'ตามหายา', note: 'เก็บกล่องยาที่ซ่อนอยู่ในตึก', goal: 'fetch', n: 5, mix: [1, 0.3, 0.06, 0], cap: 13, gap: 1.5 },
  { name: 'รักษาวิทยุ', note: 'อยู่ในวงและต้านไว้จนส่งสัญญาณเสร็จ', goal: 'hold', n: 70, mix: [1, 0.55, 0.1, 0], cap: 17, gap: 0.9 },
  { name: 'ล่ายักษ์', note: 'ล้มยักษ์คลั่งให้ครบสามตัว', goal: 'hunt', n: 3, mix: [1, 0.35, 0.08, 0], cap: 14, gap: 1.5 },
  { name: 'เผารัง', note: 'ทำลายรังเชื้อให้หมด มันปล่อยตัววิ่งออกมาเรื่อยๆ', goal: 'nest', n: 3, mix: [0.8, 0.8, 0.08, 0], cap: 17, gap: 1.2 },
  { name: 'ฝ่าไปจุดอพยพ', note: 'ไปให้ถึงจุดอพยพและรอเครื่องมารับ', goal: 'leave', n: 50, mix: [0.8, 0.8, 0.12, 0.03], cap: 21, gap: 0.75 },
  { name: 'จอมทัพเน่า', note: 'มันขวางทางออกอยู่ ล้มมันให้ได้', goal: 'boss', n: 1, mix: [1, 0.5, 0.06, 0], cap: 13, gap: 2.2 },
];

export interface Perk { id: string; name: string; note: string }
/** Something new to pick after every stage; the same one may be taken again and adds up. */
export const PERKS: Perk[] = [
  { id: 'dmg', name: 'กระสุนเจาะเกราะ', note: 'ยิงแรงขึ้น 22%' },
  { id: 'head', name: 'ตาเหยี่ยว', note: 'ยิงหัวแรงขึ้น 45%' },
  { id: 'hands', name: 'มือไว', note: 'เปลี่ยนแม็กเร็วขึ้น 25%' },
  { id: 'skin', name: 'หนังหนา', note: 'เจ็บน้อยลง 16%' },
  { id: 'leech', name: 'เลือดนักล่า', note: 'กำจัดหนึ่งตัวฟื้นเลือด 3' },
  { id: 'bombs', name: 'คลังระเบิด', note: 'ได้ระเบิดเพิ่มทุกด่าน แรงขึ้น 50%' },
  { id: 'medic', name: 'หมอสนาม', note: 'ช่วยเพื่อนและฟื้นเลือดเร็วขึ้นสองเท่า' },
  { id: 'heavy', name: 'หัวกระสุนหนัก', note: 'ตัวที่โดนยิงชะงักนานขึ้น' },
];
const PK = Object.fromEntries(PERKS.map((p, i) => [p.id, i])) as Record<string, number>;

/** Points on the ground that matter: x, y, z, state (0 to do, 1 under way, 2 done), progress in percent. */
export interface ZomState {
  /** stage number from 0, and whether this is the pause before it */
  s: number; rest: 0 | 1;
  /** seconds left of the pause, or of the goal where time counts; -1 otherwise */
  left: number;
  n: number; of: number;
  /** infected on their feet; what is left of the boss in percent, -1 without one */
  al: number; hp: number;
  pts: number[];
  /** three perks to choose from, and how often each was taken */
  pick: number[]; mine: number[];
  kit: number;
}
interface Pt { x: number; y: number; z: number; st: 0 | 1 | 2; p: number }
interface Zed { /** what the legs have taken, no legs left to stand on, a giant's bad leg until */ maim: number; down: boolean; lame: number; think: number; gx: number; gz: number; straight: boolean; tgt: number; d: number; attAt: number; hitAt: number; stun: number; rush: number; rushAt: number; call: number; stuck: number; ox: number; oz: number; pace: number; sway: number; lost: number; best: number; bestAt: number }

const HARD = { easy: { hp: 0.75, hurt: 0.55, n: 0.8 }, normal: { hp: 1, hurt: 0.85, n: 1 }, hard: { hp: 1.4, hurt: 1.2, n: 1.25 } } as const;

const maps = new WeakMap<World, Nav>();
const town = (w: World): Nav => {
  let n = maps.get(w);
  if (!n) maps.set(w, (n = new Nav(w, DEAD.x, DEAD.z, DEAD.half, DEAD, undefined, true)));
  return n;
};
/** The walking map of the town, finished on the spot if nobody had the time to prepare it. */
export function deadNav(w: World): Nav {
  const n = town(w);
  while (n.job && !n.job.next().done);
  return n;
}
/**
 * Prepares that map without holding anything up: a second of work on a desktop and several on a phone, cut into slices.
 * True when it is done.
 */
export function surveyTown(w: World, ms: number): boolean {
  const n = town(w);
  const end = performance.now() + ms;
  while (n.job && performance.now() < end) n.job.next();
  return !n.job;
}

/** Runs a night in the overrun town: stages, their goals, the infected and the bots that fight beside people. */
export class Horde {
  nav: Nav;
  stage = 0;
  rest: number = DEAD.first;
  pts: Pt[] = [];
  /** done of the goal: kills, seconds, things */
  done = 0;
  private sent = 0;
  private total = 0;
  private next = 0;
  private floodAt = 0;
  private z: Zed[] = [];
  private slot0 = 0;
  private perks = new Map<number, number[]>();
  private offers = new Map<number, number[]>();
  private boss: BrPlayer | null = null;
  cleared = 0;
  /** giants still to come in the hunt */
  private brutes = 0;
  private booms: Array<{ x: number; y: number; z: number; at: number; by: number }> = [];
  private s: BrSim;
  constructor(s: BrSim) {
    this.s = s;
    this.nav = deadNav(s.world);
  }
  private get crew() {
    return this.s.players.filter((p) => p.zed < 0);
  }
  private hard() {
    return HARD[this.s.opt.level];
  }
  private people() {
    return Math.max(1, this.s.players.filter((p) => p.zed < 0 && !p.bot).length);
  }

  // ------------------------------------------------------------ stages
  begin() {
    const s = this.s;
    this.slot0 = s.players.length;
    for (const k of SLOTS) {
      const p = s.addPlayer('z' + s.players.length, KINDS[k].name, true, 1, zedLook(s.rng, k), k);
      p.mode = 5;
      p.hp = 0;
      p.diedAt = -99;
      this.z[p.idx] = { think: s.rng(), gx: 0, gz: 0, straight: false, tgt: -1, d: 99, attAt: 0, hitAt: 0, stun: 0, rush: 0, rushAt: 0, call: 0, stuck: 0, ox: 0, oz: 0, pace: 0.85 + s.rng() * 0.3, sway: s.rng() * 6.28, lost: 0, best: 1e9, bestAt: 0, maim: 0, down: false, lame: 0 };
    }
    this.crew.forEach((p) => this.settle(p, true));
  }
  /** Puts a survivor on two feet by the crossroads, or where the team is. */
  settle(p: BrPlayer, home: boolean) {
    const s = this.s;
    const mate = home ? null : this.crew.find((q) => q !== p && q.mode === 4 && !q.knock);
    const cx = mate ? mate.x : DEAD.x;
    const cz = mate ? mate.z : DEAD.z;
    const cy = mate ? mate.y : s.world.heightAt(cx, cz);
    let at = { x: cx, y: cy, z: cz };
    for (let i = 0; i < 24; i++) {
      const a = p.idx * 1.7 + i * 0.9;
      const n = this.nav.node(cx + Math.cos(a) * (2.2 + i * 0.2), cy, cz + Math.sin(a) * (2.2 + i * 0.2));
      if (n >= 0 && this.nav.open[n]) {
        at = this.nav.at(n);
        break;
      }
    }
    s.standUp(p, at.x, at.y, at.z, Math.atan2(-(at.x - cx), -(at.z - cz)));
    this.stock(p);
  }
  private stock(p: BrPlayer) {
    const k = this.has(p.idx, 'bombs');
    if (k) p.inv.frag = (p.inv.frag ?? 0) + k;
    p.inv.firstaid = Math.max(p.inv.firstaid ?? 0, 1);
    p.inv.skewer = Math.max(p.inv.skewer ?? 0, 1);
  }
  has(i: number, perk: string) {
    return this.perks.get(i)?.[PK[perk]] ?? 0;
  }
  private open(i: number) {
    const st = STAGES[i];
    const s = this.s;
    this.stage = i;
    this.rest = 0;
    this.done = this.sent = 0;
    this.boss = null;
    this.brutes = 0;
    this.next = s.t + 1;
    this.pts = [];
    this.total = st.goal === 'kill' ? Math.round(st.n * this.hard().n * (0.7 + 0.3 * this.people())) : st.n;
    if (st.goal === 'fix') this.pts = this.scatter(st.n, false, 24);
    else if (st.goal === 'fetch') this.pts = this.scatter(st.n, true, 13);
    else if (st.goal === 'hold') this.pts = this.scatter(1, false, 0);
    else if (st.goal === 'leave') this.pts = this.scatter(1, false, 0, 34);
    else if (st.goal === 'nest') {
      this.pts = this.scatter(st.n, false, 26);
      this.pts.forEach((q) => this.rise('nest', q));
    } else if (st.goal === 'hunt') this.brutes = st.n;
    else if (st.goal === 'boss') this.boss = this.rise('boss') ?? this.rise('boss', this.scatter(1, false, 0, 12)[0]);
    // whoever has not chosen gets one of the three
    for (const p of this.crew) if (this.offers.has(p.idx)) this.take(p, Math.floor(s.rng() * 3));
    this.s.say({ k: 'zst', s: i });
  }
  private clear() {
    const s = this.s;
    this.cleared = this.stage + 1;
    for (const q of s.players) if (q.zed >= 0 && q.mode === 4) this.fall(q, -1, 'zone', false);
    this.booms.length = 0;
    this.pts = [];
    if (this.cleared >= STAGES.length) return this.finish(true);
    for (const p of this.crew) {
      if (p.mode === 5) this.settle(p, false);
      else {
        p.knock = false;
        p.stance = p.stance === 2 ? 1 : p.stance;
        p.hp = 100;
        s.refill(p);
        this.stock(p);
      }
      // three different ones
      const o: number[] = [];
      while (o.length < 3) {
        const k = Math.floor(s.rng() * PERKS.length);
        if (!o.includes(k)) o.push(k);
      }
      this.offers.set(p.idx, o);
      if (p.bot) this.take(p, Math.floor(s.rng() * 3));
    }
    this.stage++;
    this.rest = DEAD.rest;
    s.say({ k: 'zcl', s: this.cleared - 1 });
  }
  take(p: BrPlayer, i: number) {
    const o = this.offers.get(p.idx);
    if (!o || o[i] === undefined) return;
    const m = this.perks.get(p.idx) ?? PERKS.map(() => 0);
    m[o[i]]++;
    this.perks.set(p.idx, m);
    this.offers.delete(p.idx);
    if (PERKS[o[i]].id === 'bombs') p.inv.frag = (p.inv.frag ?? 0) + 1;
  }
  private finish(win: boolean) {
    this.s.closeNight(win, this.cleared);
  }
  /** Reachable places for a goal, apart from each other and from the start. */
  private scatter(n: number, inside: boolean, apart: number, away = 12): Pt[] {
    const out: Pt[] = [];
    const N = this.nav;
    const w = this.s.world;
    for (let k = 0; k < 4000 && out.length < n; k++) {
      const a = Math.floor(this.s.rng() * N.count);
      if (!N.open[a] || N.rub[a]) continue;
      const q = N.at(a);
      const c = Math.hypot(q.x - DEAD.x, q.z - DEAD.z);
      if (c > DEAD.r - 9 || c < (k < 2500 ? away : 0)) continue;
      const land = w.heightAt(q.x, q.z);
      const roof = !!w.raycast(q.x, q.y + 1, q.z, 0, 1, 0, 9, undefined, true);
      if (inside !== roof) continue;
      if (!inside && (q.y > land + 0.3 || w.maskAt(q.x, q.z, 1) > 0.5)) continue;
      const gap = apart * (k < 2500 ? 1 : 0.5);
      if (out.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < gap)) continue;
      out.push({ x: q.x, y: q.y, z: q.z, st: 0, p: 0 });
    }
    return out;
  }

  // ------------------------------------------------------------ one tick
  step(dt: number) {
    const s = this.s;
    const up = this.crew.filter((p) => p.mode === 4 && !p.knock);
    if (!up.length) return this.finish(false);
    for (const p of up) {
      const fast = this.has(p.idx, 'medic') ? 2 : 1;
      if (p.hp < 100 && s.t - p.hurtAt > 6 / fast) p.hp = Math.min(100, p.hp + dt * 9 * fast);
      if (p.bot) s.refill(p);
    }
    for (const b of this.booms) if (s.t >= b.at) this.burst(b.x, b.y, b.z);
    this.booms = this.booms.filter((b) => s.t < b.at);
    if (this.brutes && this.rest <= 0 && s.players.filter((q) => q.zed === 3 && q.mode === 4).length < 2 && s.t > this.next && this.rise('brute')) this.brutes--;
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) this.open(this.stage);
      return;
    }
    if (s.t > this.floodAt) {
      this.floodAt = s.t + 0.4;
      this.nav.flood(up);
    }
    const st = STAGES[this.stage];
    if (st.goal === 'boss' && !this.boss && this.done < this.total) {
      this.boss = this.rise('boss') ?? this.rise('boss', this.scatter(1, false, 0, 12)[0] ?? this.dark(0, 120) ?? { x: DEAD.x, y: s.world.groundAt(DEAD.x, DEAD.z, 20), z: DEAD.z });
    }
    const alive = this.alive();
    const more = st.goal !== 'kill' || this.sent < this.total;
    const cap = Math.min(24, Math.round(st.cap * (0.8 + 0.2 * this.people()) * this.hard().n));
    if (more && alive < cap && s.t > this.next) {
      this.next = s.t + st.gap * (0.6 + s.rng() * 0.8) / (0.8 + 0.2 * this.people());
      let r = s.rng() * st.mix.reduce((a, b) => a + b, 0);
      let k = 0;
      while (k < 3 && (r -= st.mix[k]) > 0) k++;
      if (this.rise(KINDS[k].id) ?? this.rise('walker')) this.sent++;
    }
    this.goal(st, up, dt);
  }
  alive() {
    let n = 0;
    for (const q of this.s.players) if (q.zed >= 0 && q.mode === 4 && KINDS[q.zed].id !== 'nest') n++;
    return n;
  }
  private goal(st: Stage, up: BrPlayer[], dt: number) {
    // goals are for people; when none of them is left standing the bots try to finish what was begun
    const able = up.some((p) => !p.bot) ? up.filter((p) => !p.bot) : up;
    const near = (q: Pt, r: number, y = 2.2, who = able) => who.filter((p) => Math.hypot(p.x - q.x, p.z - q.z) < r && Math.abs(p.y - q.y) < y);
    switch (st.goal) {
      case 'fix':
        for (const q of this.pts) if (q.st !== 2) {
          const n = near(q, 3.4, 2.2, up).length;
          q.st = n ? 1 : 0;
          q.p = clamp(q.p + dt * (n ? 100 / 14 + (n - 1) * 3 : -2), 0, 100);
          if (q.p >= 100) {
            q.st = 2;
            this.done++;
            this.s.say({ k: 'zok', x: q.x, y: q.y, z: q.z });
          }
        }
        break;
      case 'fetch':
        for (const q of this.pts) if (q.st !== 2 && near(q, 1.5, 1.6).length) {
          q.st = 2;
          q.p = 100;
          this.done++;
          this.s.say({ k: 'zok', x: q.x, y: q.y, z: q.z });
        }
        break;
      case 'hold': {
        const q = this.pts[0];
        const n = near(q, 9, 5).length;
        q.st = n ? 1 : 0;
        if (n) this.done = Math.min(this.total, this.done + dt);
        q.p = (this.done / this.total) * 100;
        break;
      }
      case 'leave': {
        const q = this.pts[0];
        if (q.st || near(q, 8, 5).length) {
          // once somebody is there the machine is on its way
          q.st = 1;
          if (near(q, 10, 5).length) this.done = Math.min(this.total, this.done + dt);
          q.p = (this.done / this.total) * 100;
        }
        break;
      }
      default:
    }
    if (this.done >= this.total) this.clear();
  }

  // ------------------------------------------------------------ the infected
  /** One more of a kind, out of sight of everybody. Null when all bodies of that kind are up. */
  private rise(id: KindId, at?: { x: number; y: number; z: number }): BrPlayer | null {
    const s = this.s;
    const k = kindIndex(id);
    let p: BrPlayer | null = null;
    for (let i = this.slot0; i < s.players.length; i++) if (s.players[i].zed === k && s.players[i].mode === 5 && s.t - s.players[i].diedAt > 2.6) {
      p = s.players[i];
      break;
    }
    if (!p) return null;
    const pos = at ?? this.dark(id === 'boss' ? 30 : 20);
    if (!pos) return null;
    const K = KINDS[k];
    const Z = this.z[p.idx];
    const yaw = Math.atan2(-(DEAD.x - pos.x), -(DEAD.z - pos.z));
    s.standUp(p, pos.x, pos.y, pos.z, yaw);
    p.guns = [null, null, null];
    p.cur = 3;
    p.inv = {};
    p.vest = p.helmet = 0;
    p.safe = 0;
    p.hp = p.hp0 = K.hp * this.hard().hp * (1 + this.stage * 0.07) * (id === 'boss' || id === 'brute' || id === 'nest' ? 0.55 + 0.45 * this.people() : 0.85 + 0.15 * this.people());
    Object.assign(Z, { think: s.rng() * 0.2, tgt: -1, attAt: s.t + 0.6, hitAt: 0, stun: 0, rush: 0, rushAt: s.t + 4, call: s.t + 8, stuck: 0, ox: pos.x, oz: pos.z, lost: 0, best: 1e9, bestAt: s.t, gx: pos.x, gz: pos.z, maim: 0, down: false, lame: 0 });
    return p;
  }
  /** A reachable spot nobody is looking at. */
  private dark(min: number, max = 62) {
    const N = this.nav;
    const s = this.s;
    const up = this.crew.filter((p) => p.mode === 4);
    let spare: { x: number; y: number; z: number } | null = null;
    for (let i = 0; i < 60; i++) {
      const a = Math.floor(s.rng() * N.count);
      if (!N.open[a]) continue;
      const q = N.at(a);
      if (Math.hypot(q.x - DEAD.x, q.z - DEAD.z) > DEAD.r - 1.5) continue;
      const d = N.left(a);
      const air = Math.min(...up.map((p) => Math.hypot(p.x - q.x, p.z - q.z)));
      if (d === Infinity || d < min || d > max * 1.4 || air < min * 0.75) continue;
      spare ??= q;
      if (air < 48 && up.some((p) => s.world.clear(p.x, p.y + 1.6, p.z, q.x, q.y + 1.3, q.z))) continue;
      return q;
    }
    return spare;
  }

  /** Movement and temper of one of them, called for everyone alive on every tick. */
  move(p: BrPlayer, dt: number) {
    const s = this.s;
    const w = s.world;
    const t = s.t;
    const K = KINDS[p.zed];
    const Z = this.z[p.idx];
    if (K.id === 'nest') {
      if (t > Z.call && this.alive() < 20) {
        Z.call = t + K.rate * (0.8 + s.rng() * 0.5);
        const q = this.rise('runner', { x: p.x + 1.4, y: p.y, z: p.z + 0.6 });
        if (q) s.say({ k: 'zr', p: p.idx });
      }
      return;
    }
    Z.think -= dt;
    if (Z.think <= 0) {
      Z.think = 0.16 + s.rng() * 0.14;
      this.mind(p, K, Z);
    }
    const q = Z.tgt >= 0 ? s.players[Z.tgt] : null;
    const dx = q ? q.x - p.x : 0;
    const dz = q ? q.z - p.z : 0;
    const d = q ? Math.hypot(dx, dz) : 99;
    const dy = q ? q.y - p.y : 0;
    const within = (r: number) => !!q && q.mode === 4 && d < r && (Math.abs(dy) < 1.5 || (d < 1.1 && dy > 0 && dy < 2.4));
    // the blow lands a moment after the arm goes up: there is time to step back
    if (Z.hitAt && t >= Z.hitAt) {
      Z.hitAt = 0;
      if (K.id === 'boss') this.slam(p);
      else if (within(K.reach + 0.5)) s.damage(q!, K.dmg * (Z.down ? 0.6 : 1), p.idx, null, false, p.x, p.z);
    }
    if (!Z.hitAt && t > Z.attAt && within(K.reach) && t > Z.stun) {
      if (K.id === 'bloat') return this.fall(p, p.idx, 'boom', false);
      Z.attAt = t + K.rate * (0.85 + s.rng() * 0.3);
      Z.hitAt = t + (K.id === 'boss' ? 0.75 : K.id === 'brute' ? 0.55 : 0.4);
      Z.rush = 0;
      s.say({ k: 'pn', p: p.idx });
    }
    let v = K.v * Z.pace * (1 + this.stage * 0.025);
    let gx = Z.gx;
    let gz = Z.gz;
    if ((K.id === 'brute' || K.id === 'boss') && q) {
      if (Z.straight && d > 6 && d < 19 && t > Z.rushAt) {
        Z.rushAt = t + 7 + s.rng() * 4;
        Z.rush = t + 1.9;
        s.say({ k: 'zr', p: p.idx });
      }
      if (t < Z.rush) v = 6.6;
      if (K.id === 'boss' && t > Z.call) {
        // calls the ones still hiding
        Z.call = t + 15;
        for (let i = 0; i < 2 + this.people(); i++) this.rise('runner');
        s.say({ k: 'zr', p: p.idx });
      }
    }
    if (Z.straight && q) {
      gx = q.x;
      gz = q.z;
    }
    let mx = gx - p.x;
    let mz = gz - p.z;
    const l = Math.hypot(mx, mz);
    if (l < 0.25 || (Z.straight && d < K.reach * 0.62)) mx = mz = 0;
    else {
      mx /= l;
      mz /= l;
      // nobody walks a straight line in that state
      const sw = Math.sin(t * 1.3 + Z.sway) * (K.id === 'walker' ? 0.28 : 0.1) * (l > 2 ? 1 : 0);
      const ox = mx;
      mx += -mz * sw;
      mz += ox * sw;
    }
    if (Z.down) v = Math.min(v, 1.05);
    else if (t < Z.lame) v *= 0.62;
    if (Z.hitAt) v *= 0.35;
    if (t < Z.stun) v *= 0.22;
    // shoulder room
    for (let i = this.slot0; i < s.players.length; i++) {
      const o = s.players[i];
      if (o === p || o.mode !== 4 || Math.abs(o.y - p.y) > 1.2) continue;
      const ax = p.x - o.x;
      const az = p.z - o.z;
      const a = Math.hypot(ax, az);
      const room = 0.42 * (K.size + KINDS[o.zed].size);
      if (a < room && a > 0.01) {
        mx += (ax / a) * (1 - a / room) * 1.6;
        mz += (az / a) * (1 - a / room) * 1.6;
      }
    }
    const want = Math.hypot(mx, mz) > 0.15;
    const hop = Z.stuck > 0.7 && s.rng() < 0.12;
    if (Z.stuck > 0.9) {
      const a = Z.sway + Math.floor(t * 1.5) * 2.1;
      mx += Math.cos(a) * 0.9;
      mz += Math.sin(a) * 0.9;
    }
    const wy = Z.straight && q && d < 5 ? Math.atan2(-dx, -dz) : want ? Math.atan2(-mx, -mz) : p.yaw;
    p.yaw += clamp(angDiff(wy, p.yaw), -5.5 * dt, 5.5 * dt);
    p.stance = Z.down ? 2 : 0;
    const px = p.x;
    const pz = p.z;
    stepMover(w, p, mx, mz, v, hop, dt);
    if (p.y < -2) {
      if (K.id === 'boss' || K.id === 'brute') {
        this.relocate(p, Z);
        return;
      }
      return this.fall(p, -1, 'zone', false);
    }
    const went = Math.hypot(p.x - px, p.z - pz) / dt;
    Z.stuck = want && !Z.hitAt && t > Z.stun && went < v * 0.25 ? Z.stuck + dt : Math.max(0, Z.stuck - dt * 1.5);
    // hopelessly wedged and unseen: come back from somewhere else
    if (Z.stuck > 5 || Z.lost > 6 || t - Z.bestAt > 8) this.again(p, Z);
  }
  private relocate(p: BrPlayer, Z: Zed, at?: { x: number; y: number; z: number } | null): boolean {
    const s = this.s;
    const spot = at ?? this.dark(20) ?? this.dark(8, 100) ?? this.scatter(1, false, 0, 0)[0];
    if (!spot) return false;
    const hp = p.hp;
    s.standUp(p, spot.x, spot.y, spot.z, p.yaw);
    p.guns = [null, null, null];
    p.cur = 3;
    p.inv = {};
    p.vest = p.helmet = 0;
    p.safe = 0;
    p.hp = hp;
    Z.stuck = Z.lost = 0;
    Z.best = 1e9;
    Z.bestAt = s.t;
    return true;
  }
  private again(p: BrPlayer, Z: Zed) {
    const s = this.s;
    const id = KINDS[p.zed].id;
    if (this.crew.some((q) => q.mode === 4 && Math.hypot(q.x - p.x, q.z - p.z) < 60 && s.world.clear(q.x, q.y + 1.6, q.z, p.x, p.y + 1.2, p.z))) {
      Z.stuck = Math.min(Z.stuck, 3);
      Z.lost = 0;
      // in plain view and still going nowhere: bosses/brutes relocate, ordinary infected give up the ghost
      if (s.t - Z.bestAt > 22) {
        if (id === 'boss' || id === 'brute') this.relocate(p, Z);
        else this.fall(p, -1, 'zone', false);
      }
      return;
    }
    const at = this.dark(20);
    if (!at) return;
    this.relocate(p, Z, at);
  }
  private mind(p: BrPlayer, K: Kind, Z: Zed) {
    const s = this.s;
    let best = -1;
    let bd = 1e9;
    for (const q of s.players) {
      if (q.zed >= 0 || q.mode !== 4) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(q.y - p.y) * 2.5 + (q.knock ? 9 : 0) + (q.bot ? 2 : 0);
      if (d < bd) {
        bd = d;
        best = q.idx;
      }
    }
    Z.tgt = best;
    Z.d = bd;
    const q = best >= 0 ? s.players[best] : null;
    const w = s.world;
    Z.straight = !!q && bd < 20 && Math.abs(q.y - p.y) < 1.4 && w.clear(p.x, p.y + 1.15, p.z, q.x, q.y + 1.15, q.z) && w.clear(p.x, p.y + 0.55, p.z, q.x, q.y + 0.55, q.z);
    if (Z.straight) {
      Z.lost = 0;
      Z.best = 1e9;
      Z.bestAt = s.t;
      return;
    }
    const N = this.nav;
    let a = N.node(p.x, p.y, p.z, true);
    if (N.left(a) === Infinity) {
      Z.lost += 0.25;
      if (q) {
        Z.gx = q.x;
        Z.gz = q.z;
      }
      return;
    }
    Z.lost = 0;
    const left = N.left(a);
    if (left < Z.best - 0.8 || left > Z.best + 12) {
      Z.best = left;
      Z.bestAt = s.t;
    }
    // look a few cells ahead, but never across a corner or a banister
    const steps = K.v > 3 ? 6 : 4;
    for (let i = 0; i < steps; i++) {
      const b = N.next(a);
      if (b < 0) break;
      if (i > 0) {
        const c = N.at(b);
        if (Math.abs(c.y - p.y) > 0.75 || !w.clear(p.x, p.y + 0.62, p.z, c.x, c.y + 0.62, c.z) || !this.fits(p, c)) break;
      }
      a = b;
    }
    const g = N.at(a);
    Z.gx = g.x;
    Z.gz = g.z;
  }
  /** Would the shoulders pass on the straight line? A look goes between the bars of a banister, a body does not. */
  private fits(p: BrPlayer, c: { x: number; y: number; z: number }): boolean {
    const d = Math.hypot(c.x - p.x, c.z - p.z);
    for (let l = 0.3; l < d; l += 0.3) {
      const k = l / d;
      if (!roomFor(this.s.world, p.x + (c.x - p.x) * k, Math.max(p.y, c.y) + 0.38, p.z + (c.z - p.z) * k, 1.2, 0.22)) return false;
    }
    return true;
  }
  private slam(p: BrPlayer) {
    const s = this.s;
    s.say({ k: 'zs', x: p.x, y: p.y, z: p.z });
    for (const q of this.crew) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (q.mode === 4 && d < 5.8 && Math.abs(q.y - p.y) < 2) s.damage(q, KINDS[p.zed].dmg * clamp(1.25 - d / 6.5, 0.3, 1), p.idx, null, false, p.x, p.z);
    }
  }
  private burst(x: number, y: number, z: number) {
    const s = this.s;
    s.say({ k: 'zb', x, y, z });
    for (const q of s.players) {
      if (q.mode !== 4) continue;
      const d = Math.hypot(q.x - x, q.y + 0.9 - y, q.z - z);
      if (d > 4.6 || !s.world.clear(x, y + 0.2, z, q.x, q.y + 1, q.z)) continue;
      s.damage(q, (q.zed < 0 ? 38 : 170) * clamp(1.2 - d / 5, 0.25, 1), -1, 'boom', false, x, z);
    }
  }

  // ------------------------------------------------------------ wounds
  /** Everything that hurts anybody in this mode goes through here. Returns what it took. */
  hurt(v: BrPlayer, dmg: number, by: number, gun: GunId | 'frag' | 'fire' | 'car' | 'boom' | null, head: boolean, sx: number, sz: number, part?: Part): number {
    const s = this.s;
    const a = by >= 0 ? s.players[by] : null;
    if (a && a !== v && a.team === v.team) return 0;
    if (v.zed >= 0) {
      const K = KINDS[v.zed];
      if (a) {
        dmg *= 1 + 0.22 * this.has(by, 'dmg');
        if (head) dmg *= 1 + 0.45 * this.has(by, 'head');
        if (gun === 'frag' || gun === 'fire') dmg *= (1 + 0.5 * this.has(by, 'bombs')) * (gun === 'frag' ? 2.4 : 1.5);
        if (gun === 'sn8' || gun === 'dm7') dmg *= 1.6;
        if (gun === 'sg12') dmg *= 1.35;
        if (gun === null) dmg *= 2;
        if (a.bot) dmg *= 0.55;
      }
      const big = K.id === 'brute' || K.id === 'boss';
      const Z = this.z[v.idx];
      if (!big || dmg > 90) Z.stun = Math.max(Z.stun, s.t + (big ? 0.18 : head ? 0.42 : 0.2) * (1 + 0.6 * this.has(by, 'heavy')));
      if (!big && dmg > 25) Z.hitAt = 0;
      // no pain, but it still takes two legs to walk
      if (part === 'leg') {
        if (big) Z.lame = s.t + 2.5;
        else if (!Z.down && (Z.maim += dmg) > K.hp * this.hard().hp * 0.4) Z.down = true;
      }
      dmg = Math.min(dmg, v.hp);
      v.hp -= dmg;
      v.hurtAt = s.t;
      if (a) {
        a.dmgDone += dmg;
        v.lastHitBy = by;
      }
      if (v.hp <= 0.01) {
        if (a && head) a.headshots++;
        this.fall(v, by, gun ?? 'zone', head);
      }
      return dmg;
    }
    dmg *= this.hard().hurt * 0.84 ** this.has(v.idx, 'skin') * (v.bot ? 0.6 : 1);
    if (v.vest && a) dmg *= 0.8;
    dmg = Math.min(dmg, v.hp);
    v.hp -= dmg;
    v.hurtAt = s.t;
    if (by >= 0) v.lastHitBy = by;
    if (!v.bot) s.say({ k: 'd', to: v.idx, dx: Math.round((sx - v.x) * 100) / 100, dz: Math.round((sz - v.z) * 100) / 100, dmg: Math.round(dmg * 10) / 10 });
    if (v.hp <= 0.01) {
      if (v.knock) s.end(v, by);
      else s.knockDown(v, by, 'zone');
    }
    return dmg;
  }
  /** One of them goes down for good. */
  fall(v: BrPlayer, by: number, how: GunId | 'frag' | 'fire' | 'zone' | 'car' | 'boom', head: boolean) {
    if (v.mode !== 4) return;
    const s = this.s;
    const K = KINDS[v.zed];
    const a = by >= 0 && s.players[by].zed < 0 ? s.players[by] : null;
    v.mode = 5;
    v.hp = 0;
    v.diedAt = s.t;
    if (a) {
      a.kills++;
      const k = this.has(by, 'leech');
      if (k) a.hp = Math.min(100, a.hp + 3 * k);
    }
    s.fell(v, a ? a.idx : -1, how, head);
    if (K.id === 'bloat' && (a || by === v.idx || how === 'boom')) this.booms.push({ x: v.x, y: v.y + 0.9, z: v.z, at: s.t + 0.28, by });
    if (this.rest > 0) return;
    const g = STAGES[this.stage]?.goal;
    if (g === 'kill' && K.id !== 'nest') this.done++;
    if (g === 'hunt' && K.id === 'brute' && (by >= 0 || how !== 'zone')) this.done++;
    if (g === 'boss' && K.id === 'boss' && (by >= 0 || how !== 'zone')) this.done++;
    if (g === 'nest' && K.id === 'nest') {
      this.done++;
      const q = this.pts.find((o) => Math.hypot(o.x - v.x, o.z - v.z) < 2);
      if (q) q.st = 2;
    }
    // some carry what they had on them
    if (a && s.loot.size < 34 && s.rng() < (K.size > 1.2 ? 1 : 0.1)) {
      const gun = a.guns[a.cur as 0] ?? a.guns[0];
      const drop = s.rng() < 0.62 && gun ? ([GUNS[gun.id].ammo, GUNS[gun.id].mag * 2] as const) : s.rng() < 0.6 ? (['firstaid', 1] as const) : (['frag', 1] as const);
      s.dropLoot(v.x, s.world.groundAt(v.x, v.z, v.y + 0.5), v.z, drop[0], drop[1]);
    }
  }

  // ------------------------------------------------------------ bots on the good side
  /** Picks a target and a place for a bot survivor. Shooting and footwork are the ordinary bots'. */
  mate(p: BrPlayer, b: BotBrain) {
    const s = this.s;
    const w = s.world;
    const g0 = p.guns[0];
    p.cur = g0 && (g0.mag > 0 || (p.inv[GUNS[g0.id].ammo] ?? 0) > 0) ? 0 : 2;
    const ey = p.y + 1.55;
    const near = s.players.filter((q) => q.zed >= 0 && q.mode === 4).map((q) => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(q.y - p.y) })).filter((o) => o.d < 48).sort((a, c) => a.d - c.d).slice(0, 8);
    const seen = near.find((o) => w.clear(p.x, ey, p.z, o.q.x, o.q.y + 1.3 * KINDS[o.q.zed].size, o.q.z));
    if (seen) {
      const q = seen.q;
      if (b.target !== q.idx) {
        b.target = q.idx;
        b.sawAt = s.t + 0.18 + (1 - b.skill) * 0.35;
        b.lockAt = b.sawAt;
        b.errX = (s.rng() - 0.5) * 0.02;
        b.errY = (s.rng() - 0.5) * 0.02;
      }
      b.lx = q.x;
      b.ly = q.y + (KINDS[q.zed].size - 1) * 1.1;
      b.lz = q.z;
      b.seenAt = s.t;
    } else if (s.t - b.seenAt > 0.5) b.target = -1;
    // somebody on the ground comes first
    let down: BrPlayer | null = null;
    let dd = 60;
    for (const q of this.crew) if (q !== p && q.knock && q.mode === 4 && !this.crew.some((o) => o !== p && o.reviving === q.idx)) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < dd) {
        dd = d;
        down = q;
      }
    }
    const close = near[0]?.d ?? 99;
    if (down) {
      if (dd < 2 && Math.abs(down.y - p.y) < 1.4) {
        if (close > 3.2) return s.revive(p, down.idx);
      } else if (!b.path.length || Math.hypot(b.path[b.path.length - 1].x - down.x, b.path[b.path.length - 1].z - down.z) > 2) b.path = this.nav.path(p.x, p.y, p.z, down.x, down.y, down.z);
      if (close > 6) b.target = -1; // run now, shoot later
      return;
    }
    if (b.path.length && s.t < b.wander) return;
    const L = this.crew.filter((q) => q !== p && !q.bot && q.mode === 4 && !q.knock).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0] ?? null;
    const go = L ? null : (this.pts.filter((q) => q.st !== 2).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0] ?? null);
    const c = L ?? go;
    if (!c) return;
    const d = Math.hypot(c.x - p.x, c.z - p.z);
    if (d < (L ? 9 : 1.2) && Math.abs(c.y - p.y) < 2.5) return;
    b.wander = s.t + 1.2;
    const a = p.idx * 2.1;
    const r = L ? 3.2 : 0;
    const n = this.nav.node(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r, true);
    const at = n >= 0 && this.nav.open[n] ? this.nav.at(n) : c;
    b.goal = null;
    b.path = this.nav.path(p.x, p.y, p.z, at.x, at.y, at.z);
  }

  state(p: BrPlayer | null): ZomState {
    const st = STAGES[Math.min(this.stage, STAGES.length - 1)];
    const timed = st.goal === 'hold' || st.goal === 'leave';
    return {
      s: Math.min(this.stage, STAGES.length - 1), rest: this.rest > 0 ? 1 : 0, left: this.rest > 0 ? Math.ceil(this.rest) : timed ? Math.ceil(this.total - this.done) : -1,
      n: Math.floor(this.done), of: this.rest > 0 ? st.n : this.total, al: this.alive(), hp: this.boss && this.boss.mode === 4 ? Math.max(1, Math.round((this.boss.hp / this.boss.hp0) * 100)) : -1,
      pts: this.pts.flatMap((q) => [Math.round(q.x * 100) / 100, Math.round(q.y * 100) / 100, Math.round(q.z * 100) / 100, q.st, Math.round(q.p)]),
      pick: (p && this.offers.get(p.idx)) ?? [], mine: (p && this.perks.get(p.idx)) ?? [], kit: p?.kit ?? 0,
    };
  }
}
/** Civilians mostly, some soldiers who did not make it: outfit, body, hair at random. */
/** A handful of bodies shared by everyone: sex, skin, hair, hair colour, outfit. Fewer shapes to build, and the first stage starts sooner. */
const BODIES: Array<[number, number, number, number, number]> = [[0, 1, 1, 0, 2], [1, 2, 4, 1, 2], [0, 3, 7, 0, 9], [1, 1, 5, 2, 6], [0, 4, 2, 0, 0], [0, 2, 0, 1, 4], [1, 0, 3, 3, 9], [0, 1, 7, 0, 11]];
function zedLook(r: () => number, kind: number): number {
  const [sex, skin, hair, tint, outfit] = kind < 2 ? BODIES[Math.floor(r() * BODIES.length)] : [0, 2, 7, 0, kind === 2 ? 2 : kind === 5 ? 8 : 5];
  return sex | (skin << 1) | (hair << 4) | (tint << 7) | (outfit << 10);
}
/** Hit volumes grow with the body. */
export const sizeOf = (zed: number) => (zed < 0 ? 1 : KINDS[zed].size);
export const chest = (p: BrPlayer) => p.y + HEIGHTS[p.stance] * 0.6 * sizeOf(p.zed);
