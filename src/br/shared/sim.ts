import { pinKind, type PinKind } from './pins.ts';
import { angDiff, clamp, lerp, makeRng, type Rng } from './rng.ts';
import type { World } from './world.ts';
import { EYES, HEIGHTS, SPEEDS, roomFor, stepMover, type Mover } from './movement.ts';
import { ALL_ITEMS, ATT, ATT_IDS, BAG_CAP, CALM, GUNS, HELMS, HELM_DUR, ITEMS, MELEE, MEND, SHELL, SLOW_RATE, THROWN, chambers, VESTS, VEST_DUR, blow, fits, guardOf, isAtt, isGun, isMelee, itemIndex, magOf, rival, rollLoot, type AmmoId, type AttId, type GunId, type ItemId, type Loot, type MeleeId, type NadeKind } from './items.ts';

import { botLook, type Look } from './avatar.ts';
import { ARENA, HOLDS, gridOf, inHome, spawnsOf } from './arena.ts';
import { KITS, TDM, type GameKind, type TdmState } from './tdm.ts';
import { DEAD, Horde, sizeOf, type ZomState } from './horde.ts';
import { roadRoute } from './roads.ts';
import { SIGHT, weatherIdFor } from './sky.ts';
import { DISTRICTS, districtAt } from './island.ts';
import { ROUNDS, SHELTER, Storm, chill, stormOver, type Zone } from './storm.ts';
import { PART, WALLS, WOUND, pierce, type Part } from './ballistics.ts';
import { coverAt, easeOff, findCover, fright, shaky, veil, type Cover } from './tactics.ts';
import { trail } from './trail.ts';
import { wayOut, type WayOut } from './wayout.ts';
import { BOATS, VANS, VEHICLES, cannotShoot, musterOf, settle, packVehicle, pushFromVehicles, rayTyre, rayVehicle, rollVehicles, stepVehicle, vehicleDistance, vehicleToWorld, type DriveInput, type Vehicle } from './vehicle.ts';

/**
 * Survival match simulation. Pure TypeScript with no DOM and no Node APIs, so the
 * very same rules run offline in the browser (bot match) and on the server.
 */
export type { Zone } from './storm.ts';
/** sail: every team is on its way to the beach it chose */
export type Phase = 'lobby' | 'sail' | 'play' | 'end';
export type BotLevel = 'easy' | 'normal' | 'hard';
export const MODE = { wait: 0, ground: 4, dead: 5 } as const;

export interface GunState { id: GunId; mag: number; scope: 0 | 2 | 4 | 8; att?: number }
export interface Slots { 0: GunState | null; 1: GunState | null; 2: GunState | null }

export interface BrPlayer extends Mover {
  /** when the horn may sound again */
  hornAt?: number;
  idx: number;
  id: string;
  name: string;
  bot: boolean;
  team: number;
  look: Look; // packed avatar, see avatar.ts
  yaw: number;
  pitch: number;
  mode: number;
  hp: number;
  /** blood still to come back from food and drink */
  boost: number;
  /** tool in the fourth slot; until when an inhaler keeps the hands steady */
  mel: MeleeId | null;
  calm: number;
  vest: number;
  vestDur: number;
  helmet: number;
  helmetDur: number;
  bag: number;
  guns: [GunState | null, GunState | null, GunState | null];
  cur: number; // 0,1,2 gun slots, 3 = hands
  inv: Partial<Record<ItemId, number>>;
  ads: boolean;
  lean: number;
  kills: number;
  dmgDone: number;
  headshots: number;
  reloadAt: number;
  useAt: number;
  useItem: ItemId | null;
  lastShot: number;
  /** last shot without a suppressor */
  lastLoud: number;
  shotSeq: number;
  airY: number;
  rtt: number;
  hist: Float64Array; // ring of t,x,y,z,stance,yaw
  hp0: number;
  histN: number;
  lastHitBy: number;
  diedAt: number;
  place: number;
  connected: boolean;
  radioAt: number;
  landAt: number; // when the boots touched the ground
  away: boolean; // connection dropped, seat is being held
  ai: BotBrain | null;
  lastIn: number;
  /** metres this player may still cover: filled by time, spent by moving, so a late burst of packets is fine and a speed hack is not */
  bud: number;
  /** when the current position was really sampled, on the match clock */
  at: number;
  /** difference between the match clock and the player's own clock */
  co: number;
  mt: number;
  mx: number;
  mz: number;
  fixAt: number;
  veh: number; // vehicle id or -1
  seat: number;
  snaps: number;
  hitCar: number;
  knock: boolean;
  /** climbing over something / arm back with a grenade: only for the eyes of others */
  climb: boolean;
  cocked: boolean;
  /** out of breath: others hear the panting */
  puff: boolean;
  /** open wounds and when the next one closes; until when a leg drags and an arm shakes */
  bleed: number;
  clotAt: number;
  legAt: number;
  armAt: number;
  /** seconds out in the storm; drying takes a while too */
  wet: number;
  /** share of the usual distance from which this one is noticed */
  veil: number;
  veilAt: number;
  /** the overrun town: which kind of infected this is, -1 for people */
  zed: number;
  /** red against blue: chosen kit, when the player is back, until when nobody can hurt them, last wound, deaths so far */
  kit: number;
  backAt: number;
  safe: number;
  hurtAt: number;
  deaths: number;
  /** what put this player on the ground, for the feed when they bleed out */
  knockHow: GunId | 'frag' | 'fire' | 'zone' | 'car' | 'boom';
  knocks: number;
  knockBy: number;
  reviving: number; // teammate index or -1
  reviveAt: number;
}

export interface BotBrain {
  skill: number;
  goal: { x: number; z: number } | null;
  path: Array<{ x: number; z: number }>;
  target: number;
  seenAt: number;
  sawAt: number;
  lx: number; ly: number; lz: number;
  think: number;
  strafe: number;
  /** dazzled until then */
  blind: number;
  strafeAt: number;
  burst: number;
  burstAt: number;
  stuck: number;
  px: number; pz: number;
  looted: number;
  lootGoal: number;
  wander: number;
  /** the ground here is about to go under: get out first */
  flee: boolean;
  /** the path leads out of a house and is not to be thrown away */
  exit: boolean;
  outAt: number;
  need: number;
  needAt: number;
  /** going round an obstacle: how often in a row, since when, until when */
  tries: number;
  side: number;
  jamAt: number;
  hold: number;
  errX: number; errY: number;
  alert: number;
  heading: number;
  drive: DriveInput | null;
  car: number;
  noCar: number;
  route: Array<{ x: number; z: number }>;
  rev: number;
  jam: number;
  jams: number;
  order: { x: number; z: number; until: number } | null; // where a human squad mate asked us to go
  close: number; // stay tight on the leader until this time
  /** when the current target was first made out; the aim settles from there */
  lockAt: number;
  /** way points of a long walk and the goal they were laid for */
  trail: Array<{ x: number; z: number }>;
  bound: { x: number; z: number } | null;
  laid: number;
  /** holding a position on the bunker field: where to look, and for how long */
  post: { x: number; z: number; until: number } | null;
  /** 0 to 1: rounds going past; makes the hands shake and the head stay down */
  press: number;
  /** 0 careful to 1 bold: who pushes and who holds */
  nerve: number;
  /** the place to fight from; 0 none, 1 on the way, 2 down behind it, 3 out and shooting; until when, times down so far */
  cover: Cover | null;
  cs: 0 | 1 | 2 | 3;
  cu: number;
  cyc: number;
  coverAt: number;
  coverOk: number;
  /** going round to the side of somebody who is dug in */
  round: { x: number; z: number; until: number } | null;
  /** stopped to listen to something out there */
  hush: { x: number; z: number; until: number } | null;
  hushAt: number;
}
/** Radio lines; the index travels over the wire. */
export const RADIO = ['ตามมา', 'ขอความช่วยเหลือ', 'ศัตรูอยู่ใกล้', 'รับทราบ'] as const;

export interface Nade { id: number; owner: number; kind: NadeKind; x: number; y: number; z: number; vx: number; vy: number; vz: number; at: number }
interface Bullet { o: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; gun: GunId; rewind: number; ox: number; oy: number; oz: number; /** energy left, and walls gone through */ k: number; w: number }

/** index, name, team, bot, packed look; on the bunker field also kills and deaths */
export type RosterRow = [number, string, number, number, Look, number?, number?, number?];

export type BrEvent =
  | { k: 's'; p: number; w: number; o: [number, number, number]; d: number[]; q?: 1 }
  | { k: 'h'; to: number; dmg: number; head: number; kill: number; x: number; y: number; z: number }
  | { k: 'd'; to: number; dx: number; dz: number; dmg: number }
  | { k: 'k'; a: number; v: number; w: number; head: number; dist: number }
  | { k: 'g'; id: number; p: number; t: NadeKind; o: [number, number, number]; v: [number, number, number] }
  | { k: 'pn'; p: number } // a punch, or a swing of whatever is in hand
  | { k: 'fresh'; to: number; air: number } // breath comes back, eyes clear
  | { k: 'b'; id: number; t: NadeKind; x: number; y: number; z: number }
  | { k: 'lt'; id: number }
  | { k: 'ld'; l: Loot }
  | { k: 'van'; id: number; x: number; z: number } // the grocery truck has parked: which vehicle, where
  | { k: 'st'; soon: number; shut: number } // the monsoon announces or takes districts
  | { k: 'ash'; to: number } // the boat has landed
  | { k: 'vx'; id: number; x: number; y: number; z: number }
  | { k: 'ty'; id: number; i: number; x: number; y: number; z: number } // a tyre bursts
  | { k: 'vf'; to: number; id: number; x: number; y: number; z: number; yaw: number }
  | { k: 'hn'; id: number }
  | { k: 'kn'; a: number; v: number; w: number }
  /** something pointed out; pin 1: a marker that stays, 2: that marker is taken away */
  | { k: 'pg'; to: number; a: number; x: number; y: number; z: number; e: PinKind; pin?: 1 | 2 }
  | { k: 'say'; to: number; a: number; i: number }
  | { k: 'rv'; a: number; v: number }
  | { k: 'msg'; to: number; m: string }
  | { k: 'fl'; to: number; /** seconds until sight is back */ s: number }
  | { k: 'fix'; to: number; x: number; y: number; z: number }
  | { k: 'r'; to: number; place: number; kills: number; dmg: number; time: number; hs: number; win: number }
  | { k: 'sp'; p: number; x: number; y: number; z: number; yaw: number } // back in the fight
  // the overrun town: a stage opens, is cleared, a point is done; a roar, a slam, a bloated one bursting
  | { k: 'zst'; s: number }
  | { k: 'zcl'; s: number }
  | { k: 'zok'; x: number; y: number; z: number }
  | { k: 'zr'; p: number }
  | { k: 'zs'; x: number; y: number; z: number }
  | { k: 'zb'; x: number; y: number; z: number }
  | { k: 'ros'; list: RosterRow[] };

export type BrAction =
  | { t: 'fire'; o: [number, number, number]; d: number[]; at?: number }
  | { t: 'reload' }
  | { t: 'slot'; i: number }
  | { t: 'pick'; id: number; i?: 0 | 1 }
  | { t: 'drop'; item: ItemId | 0 | 1 | 2 | 3; n?: number }
  | { t: 'use'; item: ItemId }
  | { t: 'cancel' }
  | { t: 'scope'; item: ItemId; i?: 0 | 1 | 2 }
  | { t: 'detach'; i: 0 | 1 | 2; a: AttId | 'scope'; out?: 1 }
  | { t: 'kit'; i: number } // red against blue: what to come back with
  | { t: 'perk'; i: number } // the overrun town: which of the three on offer
  | { t: 'punch' }
  | { t: 'order' } // main guns change places
  | { t: 'doff'; g: 'vest' | 'helmet' | 'bag' }
  | { t: 'beach'; i: number } // which landing the team's boat heads for
  | { t: 'enter'; id: number }
  | { t: 'exit' }
  | { t: 'seat' }
  | { t: 'horn' }
  | { t: 'revive'; id: number }
  | { t: 'giveup' }
  | { t: 'ping'; x: number; y: number; z: number; e?: PinKind; pin?: 1 | 2 } // point something out to the squad
  | { t: 'say'; i: number } // canned radio line
  | { t: 'throw'; kind: NadeKind; o: [number, number, number]; v: [number, number, number] };

export interface MeState {
  hp: number; boost: number; /** tool in hand as an item index, seconds of steady hands left */ ml: number; cm: number; vest: number; vd: number; helmet: number; hd: number; bag: number; cur: number;
  guns: Array<[number, number, number, number] | null>;
  inv: Array<[number, number]>;
  rl: number; use: number; useItem: number; kills: number; mode: number; load: number; dmg: number; veh: number; seat: number;
  /** knocked down; seconds left on a revive that somebody is doing on you */
  kn: number; rv: number;
  /** open wounds; seconds a leg drags and an arm shakes unless bandaged */
  bl: number; lg: number; ar: number;
}
export interface Snapshot {
  t: number;
  ph: Phase;
  al: number;
  tm: number; // teams alive
  z: Zone;
  /** landing the own team is bound for, -1 when nobody chose yet */
  ln?: number;
  p: number[]; // flattened player rows, ROW fields each
  v: number[]; // flattened vehicle rows, VROW fields each
  me: MeState | null;
  /** red against blue only */
  td?: TdmState;
  /** the overrun town only */
  zm?: ZomState;
  cd: number;
}
export const ROW = 12;
const Q = 100;
/** Row layout: idx, x, y, z (cm), yaw, pitch (1/1000 rad), flags, weapon + parts*32, gear, hp, vehicle*8+seat+1, age of the sample (ms) */
export function packRow(p: BrPlayer, now = 0): number[] {
  const g = p.cur < 3 ? p.guns[p.cur] : null;
  const flags = p.stance | (p.ads ? 4 : 0) | (p.reloadAt ? 8 : 0) | (p.useAt ? 16 : 0) | (p.swim ? 32 : 0) | (p.mode << 6) | (p.grounded ? 512 : 0) | (p.lean < 0 ? 1024 : p.lean > 0 ? 2048 : 0) | (p.knock ? 4096 : 0) | (p.reviving >= 0 ? 8192 : 0) | (p.climb ? 16384 : 0) | (p.cocked ? 32768 : 0) | (p.puff ? 65536 : 0) | (p.legAt > now && p.legAt > 0 ? 131072 : 0) | (p.bleed && !p.knock ? 262144 : 0);
  return [p.idx, Math.round(p.x * Q), Math.round(p.y * Q), Math.round(p.z * Q), Math.round(p.yaw * 1000), Math.round(p.pitch * 1000), flags, g ? itemIndex(g.id) | ((g.att ?? 0) << 5) : p.cur === 3 && p.mel ? itemIndex(p.mel) : -1, p.vest | (p.helmet << 2) | (p.bag << 4), Math.ceil(p.hp), p.veh < 0 ? 0 : p.veh * 8 + p.seat + 1, p.at ? clamp(Math.round((now - p.at) * 1000), 0, 900) : 0];
}
export interface NetRow { idx: number; x: number; y: number; z: number; yaw: number; pitch: number; stance: 0 | 1 | 2; ads: boolean; reloading: boolean; using: boolean; swim: boolean; mode: number; grounded: boolean; gun: GunId | null; mel: MeleeId | null; att: number; vest: number; helmet: number; bag: number; hp: number; veh: number; seat: number; lean: number; knock: boolean; climb: boolean; cocked: boolean; puff: boolean; limp: boolean; drip: boolean; age: number }
export function readRow(a: number[], o: number): NetRow {
  const f = a[o + 6];
  const g = a[o + 8];
  return {
    age: a[o + 11] / 1000, climb: !!(f & 16384), cocked: !!(f & 32768), puff: !!(f & 65536), limp: !!(f & 131072), drip: !!(f & 262144), idx: a[o], x: a[o + 1] / Q, y: a[o + 2] / Q, z: a[o + 3] / Q, yaw: a[o + 4] / 1000, pitch: a[o + 5] / 1000,
    stance: (f & 3) as 0 | 1 | 2, ads: !!(f & 4), reloading: !!(f & 8), using: !!(f & 16), swim: !!(f & 32), mode: (f >> 6) & 7, grounded: !!(f & 512), lean: f & 1024 ? -1 : f & 2048 ? 1 : 0, knock: !!(f & 4096),
    gun: a[o + 7] >= 0 && isGun(ALL_ITEMS[a[o + 7] & 31]) ? (ALL_ITEMS[a[o + 7] & 31] as GunId) : null, mel: a[o + 7] >= 0 && isMelee(ALL_ITEMS[a[o + 7] & 31]) ? (ALL_ITEMS[a[o + 7] & 31] as MeleeId) : null, att: a[o + 7] >= 0 ? a[o + 7] >> 5 : 0, vest: g & 3, helmet: (g >> 2) & 3, bag: (g >> 4) & 3, hp: a[o + 9], veh: a[o + 10] ? (a[o + 10] - 1) >> 3 : -1, seat: a[o + 10] ? (a[o + 10] - 1) & 7 : 0,
  };
}

const NAMES = ['เสือดำ', 'ขุนเดช', 'น้องมายด์', 'หมูกรอบ', 'พี่บอย', 'ลุงพล', 'กระทิง', 'แม่นปืน191', 'สายซุ่ม', 'ไอ้ขวัญ', 'มะระ', 'ทองดี', 'NongPloy', 'KhunSuk', 'Tiger99', 'SomTum', 'Mhee', 'BangRak', 'PadThai', 'TukTuk', 'Songkran', 'Kwan', 'Nemo', 'Falcon', 'Rider', 'Cobra', 'Ranger', 'ChaYen', 'Muay', 'Phoenix', 'Pakdee', 'Singto', 'ฟ้าคราม', 'เจ้าขุน', 'นายฮ้อย', 'ต้นกล้า', 'เมฆา', 'ข้าวโพด', 'ปลาทู', 'หนุ่มสุพรรณ', 'ใบเตย', 'บ่าวอีสาน', 'JaoSua', 'ThongThai', 'NightOwl', 'Viper', 'Mango', 'DuriaN', 'Kraken', 'Storm'];

/** Speed of the landing boats in open water. */
const BOAT_V = 14.5;
const HIST = 40;
export const FIRE_R = 3.2;
export const FIRE_SEC = 8;

/**
 * How bots treat people, by level. `cut` scales their damage, `wild` is how far off the first shots go and `calm` the
 * seconds until they settle, `gang` how many may really aim at one person at a time, `react` what is added before the first shot.
 */
const FAIR: Record<BotLevel, { cut: number; wild: number; calm: number; gang: number; react: number; head: number }> = {
  easy: { cut: 0.42, wild: 6, calm: 3.4, gang: 1, react: 0.7, head: 1 },
  normal: { cut: 0.6, wild: 3.6, calm: 2.6, gang: 2, react: 0.4, head: 1.25 },
  hard: { cut: 0.85, wild: 1.5, calm: 1.4, gang: 3, react: 0.1, head: 1.8 },
};

export interface SimOptions { seed: number; size: number; bots: boolean; level: BotLevel; lobby: number; squad?: number; game?: GameKind }

export class BrSim {
  world: World;
  opt: SimOptions;
  rng: Rng;
  t = 0;
  phase: Phase = 'lobby';
  countdown: number;
  players: BrPlayer[] = [];
  loot = new Map<number, Loot>();
  taken: number[] = [];
  dropped: Loot[] = [];
  zone: Zone;
  readonly storm: Storm | null = null;
  /** boats on their way in: vehicle, team, start, heading, how far to go and how far gone */
  private fleet: Array<{ v: Vehicle; x: number; z: number; dx: number; dz: number; len: number; s: number }> = [];
  /** landing chosen by each team */
  wish = new Map<number, number>();
  nades: Nade[] = [];
  bullets: Bullet[] = [];
  /** teams that chose to go in short-handed */
  closed = new Set<number>();
  /** grocery trucks that have parked so far */
  vans: Vehicle[] = [];
  vehicles: Vehicle[] = [];
  events: BrEvent[] = [];
  startAt = 0;
  endAt = 0;
  private lootId = 100000;
  private nadeId = 1;
  private nextVan = 1e9;
  private lootGrid = new Map<number, number[]>();
  private noise: Array<{ x: number; z: number; t: number; p: number; r: number }> = [];
  private out: WayOut;

  /** kills of red and blue */
  score: [number, number] = [0, 0];
  readonly field: boolean;
  /** set in the overrun town only */
  horde: Horde | null = null;
  constructor(world: World, opt: SimOptions) {
    this.field = opt.game === 'tdm';
    this.world = world;
    this.out = wayOut(world);
    this.opt = opt;
    this.rng = makeRng(opt.seed);
    this.countdown = opt.lobby;
    this.sight = SIGHT[weatherIdFor(opt.seed)];
    const town = opt.game === 'zom';
    if (!this.field && !town) for (const l of rollLoot(world, opt.seed)) this.addLoot(l);
    this.zone = { shut: 0, soon: 0, phase: 0, t: 1e6, dps: 0, k: 1, x: 0, z: 0, ring: 1e5 };
    if (town) {
      this.horde = new Horde(this);
      Object.assign(this.zone, { x: DEAD.x, z: DEAD.z, ring: DEAD.r, dps: 9 });
    } else if (!this.field) {
      this.vehicles = rollVehicles(world, opt.seed);
      this.storm = new Storm(world, opt.seed);
      this.zone = this.storm.z;
    }
  }

  private key = (x: number, z: number) => Math.floor((x + 1024) / 16) * 200 + Math.floor((z + 1024) / 16);
  private addLoot(l: Loot) {
    this.loot.set(l.id, l);
    const k = this.key(l.x, l.z);
    const a = this.lootGrid.get(k);
    if (a) a.push(l.id);
    else this.lootGrid.set(k, [l.id]);
  }
  private removeLoot(id: number) {
    const l = this.loot.get(id);
    if (!l) return;
    this.loot.delete(id);
    const a = this.lootGrid.get(this.key(l.x, l.z));
    if (a) a.splice(a.indexOf(id), 1);
    if (id < 100000) this.taken.push(id);
    else this.dropped = this.dropped.filter((d) => d.id !== id);
    this.events.push({ k: 'lt', id });
  }
  lootNear(x: number, z: number, r: number, fn: (l: Loot) => void) {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const a = this.lootGrid.get(this.key(x + i * 16, z + j * 16));
      if (a) for (const id of a) {
        const l = this.loot.get(id)!;
        if (Math.hypot(l.x - x, l.z - z) < r) fn(l);
      }
    }
  }
  dropLoot(x: number, y: number, z: number, item: ItemId, n: number, mag?: number, scope?: number, att?: number, f?: [number, number, number]) {
    const l: Loot = { id: this.lootId++, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, z: Math.round(z * 100) / 100, item, n, mag, scope, ...(att ? { att } : {}) };
    this.addLoot(l);
    this.dropped.push(l);
    this.events.push({ k: 'ld', l: f ? { ...l, f } : l });
  }

  // ------------------------------------------------------------ roster
  addPlayer(id: string, name: string, bot: boolean, team?: number, look: Look = 0, zed = -1): BrPlayer {
    const idx = this.players.length;
    if (this.field) team ??= this.thinSide();
    if (this.horde) team ??= 0;
    const p: BrPlayer = {
      idx, id, name, bot, team: team ?? idx, look, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grounded: true, stance: 0, swim: false, yaw: 0, pitch: 0, mode: MODE.wait,
      hp: 100, boost: 0, mel: null, calm: 0, vest: 0, vestDur: 0, helmet: 0, helmetDur: 0, bag: 0, guns: [null, null, null], cur: 3, inv: {}, ads: false, lean: 0,
      kills: 0, dmgDone: 0, headshots: 0, reloadAt: 0, useAt: 0, useItem: null, lastShot: -9, lastLoud: -9, shotSeq: 0, airY: 0, rtt: 80, hist: new Float64Array(HIST * 6), hp0: 0, histN: 0,
      veil: 1, veilAt: 0, lastHitBy: -1, diedAt: 0, place: 0, connected: true, radioAt: -9, landAt: 0, away: false, ai: null, lastIn: 0, bud: 6, at: 0, co: NaN, bleed: 0, clotAt: 0, legAt: 0, armAt: 0, wet: 0, mt: 0, mx: 0, mz: 0, fixAt: -9, veh: -1, seat: 0, snaps: 0, hitCar: -9, climb: false, cocked: false, puff: false, zed, kit: 0, backAt: 0, safe: 0, hurtAt: -99, deaths: 0, knockHow: 'zone', knock: false, knocks: 0, knockBy: -1, reviving: -1, reviveAt: 0,
    };
    // waiting area: on the sand behind the boats, looking out to sea; crews stand together
    const m = musterOf(this.world);
    const crew = this.players.filter((q) => q.team === p.team && q.mode === MODE.wait);
    const k = this.players.length ? ((p.team * 5) % 11) - 5 : 0;
    const along = crew.length ? 0 : k * 3.9 + (this.rng() - 0.5) * 2;
    const back = crew.length ? 0 : (this.rng() - 0.6) * 6;
    const turn = crew.length * 1.9 + p.team;
    p.x = (crew[0]?.x ?? m.x - m.lz * along + m.lx * back) + (crew.length ? Math.cos(turn) * 1.9 : 0);
    p.z = (crew[0]?.z ?? m.z + m.lx * along + m.lz * back) + (crew.length ? Math.sin(turn) * 1.9 : 0);
    p.y = this.world.groundAt(p.x, p.z, this.world.heightAt(p.x, p.z) + 2);
    p.yaw = m.yaw + (bot ? (this.rng() - 0.5) * 2.6 : 0);
    if (this.field) this.stand(p);
    if (this.horde) {
      const k = idx * 1.6;
      p.x = DEAD.x + Math.cos(k) * 2.4;
      p.z = DEAD.z + Math.sin(k) * 2.4;
      p.y = this.world.heightAt(p.x, p.z);
    }
    if (bot) p.ai = this.newBrain();
    this.players.push(p);
    if (zed < 0) this.events.push({ k: 'ros', list: this.roster() });
    return p;
  }
  roster(): RosterRow[] {
    return this.players.map((p) => (this.horde ? [p.idx, p.name, p.team, p.bot ? 1 : 0, p.look, p.kills, 0, p.zed + 1] : this.field ? [p.idx, p.name, p.team, p.bot ? 1 : 0, p.look, p.kills, p.deaths] : [p.idx, p.name, p.team, p.bot ? 1 : 0, p.look]));
  }
  private newBrain(): BotBrain {
    const base = this.opt.level === 'easy' ? 0.18 : this.opt.level === 'normal' ? 0.45 : 0.75;
    return {
      skill: clamp(base + (this.rng() - 0.5) * 0.3, 0.05, 1), trail: [], bound: null, laid: -9, goal: null, path: [], target: -1, seenAt: 0, sawAt: 0, lx: 0, ly: 0, lz: 0, think: this.rng(),
      flee: false, exit: false, outAt: 0, need: 0, needAt: 0, tries: 0, side: 1, jamAt: -99, hold: 0, strafe: 1, blind: 0, strafeAt: 0, burst: 0, burstAt: 0, stuck: 0, px: 0, pz: 0, looted: 0, lootGoal: 0, wander: 0, errX: 0, errY: 0, alert: 0, heading: 0, drive: null, car: -1, noCar: 35 + this.rng() * 80, route: [], rev: 0, jam: 0, jams: 0, order: null, close: 0, lockAt: 0, post: null,
      press: 0, nerve: this.rng(), cover: null, cs: 0, cu: 0, cyc: 0, coverAt: 0, coverOk: 0, round: null, hush: null, hushAt: 0,
    };
  }
  /** The socket dropped: the body stays where it is until the player returns or the hold runs out. */
  hold(p: BrPlayer) {
    p.away = true;
    p.at = 0;
    p.ads = false;
    p.reviving = -1;
    p.vx = p.vz = 0;
    if (p.veh >= 0) this.exit(p, true);
  }
  resume(p: BrPlayer) {
    p.away = false;
    p.lastIn = this.t;
    p.airY = p.y;
    p.snaps = 0;
  }
  /** A friend arrives late: hand a living bot of the squad over to a person, gear and all. */
  takeover(p: BrPlayer, id: string, name: string, look: Look) {
    if (p.veh >= 0) this.exit(p, true);
    p.bot = false;
    p.ai = null;
    p.id = id;
    p.name = name;
    p.look = look;
    p.connected = true;
    p.kills = p.dmgDone = p.headshots = 0;
    p.vx = p.vz = 0;
    p.ads = false;
    p.reviving = -1;
    p.useItem = null;
    p.useAt = 0;
    this.resume(p);
    this.events.push({ k: 'ros', list: this.roster() });
  }
  disconnect(p: BrPlayer) {
    p.connected = false;
    p.away = false;
    if ((this.field || this.horde) && this.phase === 'play') {
      // the side stays complete: a bot carries on in the empty boots
      p.bot = true;
      p.ai = this.newBrain();
      p.id = 'bot' + p.idx;
      p.name = NAMES[Math.floor(this.rng() * NAMES.length)];
      p.connected = true;
      p.kills = p.deaths = p.dmgDone = p.headshots = 0;
      this.events.push({ k: 'ros', list: this.roster() });
      return;
    }
    if (this.phase === 'lobby') {
      p.mode = MODE.dead;
      p.hp = 0;
    } else if (p.mode !== MODE.dead) this.kill(p, -1, 'zone');
  }

  // ------------------------------------------------------------ red against blue
  /** The side with fewer people on it. */
  thinSide(): number {
    const n = [0, 0];
    for (const p of this.players) if (p.mode !== MODE.dead || this.phase !== 'lobby') n[p.team & 1] += p.bot ? 0.01 : 1;
    return n[0] <= n[1] ? 0 : 1;
  }
  /** Puts a player on the entry point of the own side that is farthest from trouble. */
  private stand(p: BrPlayer) {
    let best = -1e9;
    let at = spawnsOf(p.team)[0];
    for (const s of spawnsOf(p.team)) {
      let v = this.rng() * 6;
      for (const q of this.players) {
        if (q === p || q.mode === MODE.dead) continue;
        const d = Math.hypot(q.x - s.x, q.z - s.z);
        if (q.team !== p.team) v -= Math.max(0, 40 - d);
        else if (d < 2) v -= 30;
      }
      if (v > best) {
        best = v;
        at = s;
      }
    }
    p.x = p.mx = at.x + (this.rng() - 0.5) * 0.8;
    p.z = p.mz = at.z + (this.rng() - 0.5) * 0.8;
    p.y = p.airY = this.world.groundAt(p.x, p.z, ARENA.y + 1);
    p.yaw = at.yaw;
    p.pitch = 0;
  }
  arm(p: BrPlayer) {
    const K = KITS[p.kit] ?? KITS[0];
    p.guns = [{ id: K.gun, mag: magOf(K.gun, K.att), scope: K.scope, att: K.att }, null, { id: K.second ?? 'pt9', mag: 7, scope: 0, att: 0 }];
    p.cur = 0;
    p.inv = { ...K.nade, gauze: 2, tape: 1 };
    this.supply(p);
    p.vest = 2;
    p.vestDur = VEST_DUR[2];
    p.helmet = 1;
    p.helmetDur = HELM_DUR[1];
    p.bag = 0;
  }
  private supply(p: BrPlayer) {
    for (const g of p.guns) if (g) p.inv[GUNS[g.id].ammo] = Math.max(p.inv[GUNS[g.id].ammo] ?? 0, GUNS[g.id].mag * (g.id === 'sg12' || g.id === 'sn8' ? 6 : 5));
  }
  /** Back on two feet, or the very first time on them. */
  enlist(p: BrPlayer) {
    this.stand(p);
    this.arm(p);
    Object.assign(p, { mode: MODE.ground, hp: 100, boost: 0, stance: 0, vx: 0, vy: 0, vz: 0, grounded: true, swim: false, ads: false, lean: 0, reloadAt: 0, useAt: 0, useItem: null, knock: false, lastHitBy: -1, backAt: 0, safe: this.t + TDM.safe, hurtAt: -99, histN: 0, bleed: 0, legAt: 0, armAt: 0, bud: 6, lastIn: this.t, fixAt: -9, landAt: this.t, lastShot: -9, lastLoud: -9 });
    if (p.ai) Object.assign(p.ai, { target: -1, path: [], goal: null, post: null, stuck: 0, cover: null, cs: 0, press: 0, coverAt: 0, round: null, hush: null, think: this.rng() * 0.2 });
    this.events.push({ k: 'sp', p: p.idx, x: r2(p.x), y: r2(p.y), z: r2(p.z), yaw: r2(p.yaw) });
  }
  /** Any player on two feet at a given place, armed with the chosen kit. */
  standUp(p: BrPlayer, x: number, y: number, z: number, yaw: number) {
    this.arm(p);
    Object.assign(p, { x, y, z, mx: x, mz: z, airY: y, yaw, pitch: 0, mode: MODE.ground, hp: 100, boost: 0, stance: 0, vx: 0, vy: 0, vz: 0, grounded: true, swim: false, ads: false, lean: 0, reloadAt: 0, useAt: 0, useItem: null, knock: false, reviving: -1, lastHitBy: -1, backAt: 0, safe: this.t + TDM.safe, hurtAt: -99, histN: 0, bleed: 0, legAt: 0, armAt: 0, bud: 6, lastIn: this.t, fixAt: -9, landAt: this.t, lastShot: -9, at: 0 });
    if (p.ai) Object.assign(p.ai, { target: -1, path: [], goal: null, post: null, stuck: 0, cover: null, cs: 0, press: 0, coverAt: 0, round: null, hush: null, think: this.rng() * 0.2 });
    this.events.push({ k: 'sp', p: p.idx, x: r2(x), y: r2(y), z: r2(z), yaw: r2(yaw) });
  }
  refill(p: BrPlayer) {
    for (const g of p.guns) if (g) p.inv[GUNS[g.id].ammo] = Math.max(p.inv[GUNS[g.id].ammo] ?? 0, GUNS[g.id].mag * (g.id === 'sg12' || g.id === 'sn8' ? 10 : 8));
  }
  say(e: BrEvent) {
    this.events.push(e);
  }
  /** Announces a death without any of the bookkeeping of the island. */
  fell(v: BrPlayer, by: number, how: GunId | 'frag' | 'fire' | 'zone' | 'car' | 'boom', head: boolean) {
    const a = by >= 0 ? this.players[by] : null;
    this.events.push({ k: 'k', a: by, v: v.idx, w: how === 'zone' ? -1 : how === 'car' ? -2 : how === 'boom' ? -3 : how === 'frag' ? itemIndex('frag') : itemIndex(how), head: head ? 1 : 0, dist: a ? Math.round(Math.hypot(a.x - v.x, a.z - v.z)) : 0 });
  }
  end(v: BrPlayer, by: number) {
    this.kill(v, by, 'zone');
  }
  /** The night is over: `n` stages cleared. */
  closeNight(win: boolean, n: number) {
    if (this.phase === 'end') return;
    this.phase = 'end';
    this.endAt = this.t;
    for (const p of this.players) if (!p.bot) {
      p.place = n;
      this.events.push({ k: 'r', to: p.idx, place: n, kills: p.kills, dmg: Math.round(p.dmgDone), time: Math.round(this.t - this.startAt), hs: p.headshots, win: win ? 1 : 0 });
    }
  }
  private startTown() {
    const used = new Set(this.players.map((p) => p.name));
    if (this.opt.bots) while (this.players.filter((p) => p.mode !== MODE.dead).length < DEAD.crew) {
      let n = NAMES[Math.floor(this.rng() * NAMES.length)];
      if (used.has(n)) n += Math.floor(this.rng() * 90 + 10);
      used.add(n);
      const b = this.addPlayer('bot' + this.players.length, n, true, 0, botLook(this.rng));
      b.kit = [0, 2, 3, 0, 1][Math.floor(this.rng() * 5)];
      b.ai!.skill = Math.max(0.55, b.ai!.skill);
    }
    this.phase = 'play';
    this.startAt = this.t;
    this.horde!.begin();
    this.events.push({ k: 'ros', list: this.roster() });
  }
  timeLeft() {
    return Math.max(0, TDM.time - (this.t - this.startAt));
  }
  private startField() {
    const used = new Set(this.players.map((p) => p.name));
    if (this.opt.bots) for (const team of [0, 1]) while (this.players.filter((p) => p.team === team && p.mode !== MODE.dead).length < TDM.side && this.players.length < 60) {
      let n = NAMES[Math.floor(this.rng() * NAMES.length)];
      if (used.has(n)) n += Math.floor(this.rng() * 90 + 10);
      used.add(n);
      const b = this.addPlayer('bot' + this.players.length, n, true, team, botLook(this.rng));
      b.kit = [0, 0, 1, 2, 2, 3, 4, 5][Math.floor(this.rng() * 8)];
    }
    this.phase = 'play';
    this.startAt = this.t;
    for (const p of this.players) if (p.mode !== MODE.dead) this.enlist(p);
  }
  private stepField(dt: number) {
    for (const p of this.players) {
      if (p.mode === MODE.dead) {
        if (p.backAt && this.t >= p.backAt) this.enlist(p);
      } else {
        if (p.hp < 100 && this.t - p.hurtAt > 6) p.hp = Math.min(100, p.hp + 12 * dt);
        if (inHome(p.team, p.x)) this.supply(p);
      }
    }
    if (this.score[0] >= TDM.goal || this.score[1] >= TDM.goal || this.timeLeft() <= 0) this.endField();
  }
  private endField() {
    this.phase = 'end';
    this.endAt = this.t;
    const w = this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1;
    for (const p of this.players) if (!p.bot) {
      p.place = p.team === w ? 1 : 2;
      this.result(p, p.team === w);
    }
  }
  /** Bots on the field: go for the enemy or take up a position and hold it for a while. */
  private fieldThink(p: BrPlayer, b: BotBrain) {
    if (b.path.length || (b.post && this.t < b.post.until)) return;
    const foes = this.players.filter((q) => q.team !== p.team && q.mode === MODE.ground);
    const foe = foes.length ? foes.sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[Math.floor(this.rng() * Math.min(3, foes.length))] : null;
    const push = foe && this.rng() < 0.45;
    let best: (typeof HOLDS)[number] | null = null;
    let bv = -1e9;
    for (const h of HOLDS) {
      const d = Math.hypot(h.x - p.x, h.z - p.z);
      if (d < 5) continue;
      let v = this.rng() * 26 - d * 0.25;
      if (push) v -= Math.abs(Math.hypot(h.x - foe.x, h.z - foe.z) - 14) * 0.9;
      else v -= h.side === p.team ? 0 : 9;
      for (const q of this.players) if (q !== p && q.team === p.team && q.mode === MODE.ground && Math.hypot(q.x - h.x, q.z - h.z) < 4) v -= 22;
      if (v > bv) {
        bv = v;
        best = h;
      }
    }
    if (!best) return;
    b.goal = null;
    b.path = gridOf(this.world).path(p.x, p.z, best.x, best.z, 1 + Math.floor(this.rng() * 50));
    // on the far side of the spot the look is turned round
    const own = best.side === p.team;
    b.post = { x: own ? best.lx : best.x * 2 - best.lx, z: own ? best.lz : best.z * 2 - best.lz, until: 0 };
  }

  start() {
    if (this.phase !== 'lobby') return;
    if (this.field) return this.startField();
    if (this.horde) return this.startTown();
    this.fill(this.opt.size);
    this.launch();
    this.phase = 'sail';
    this.startAt = this.t;
    this.nextVan = this.t + 135;
  }
  /** Bots for the empty places: a first few to stand on the beach while waiting, everybody at the start. */
  fill(upTo: number) {
    if (this.phase !== 'lobby' || this.field || this.horde) return;
    const used = new Set(this.players.map((p) => p.name));
    if (this.opt.bots) {
      const sq = this.opt.squad ?? 1;
      const room = new Map<number, number>();
      for (const p of this.players) if (p.mode !== MODE.dead) room.set(p.team, (room.get(p.team) ?? 0) + 1);
      let next = Math.max(-1, ...this.players.map((p) => p.team)) + 1;
      // whoever left while waiting gives the place back
      const size = Math.min(255, upTo + this.players.filter((p) => p.mode === MODE.dead).length);
      const seatFor = () => {
        for (const [k, n] of room) if (n < sq && !this.closed.has(k)) {
          room.set(k, n + 1);
          return k;
        }
        room.set(next, 1);
        return next++;
      };
      while (this.players.length < size) {
        let n = NAMES[Math.floor(this.rng() * NAMES.length)];
        if (used.has(n)) n += Math.floor(this.rng() * 90 + 10);
        used.add(n);
        const tm = sq > 1 ? seatFor() : undefined;
        this.addPlayer('bot' + this.players.length, n, true, tm, botLook(this.rng));
      }
    }
  }

  /** One long-tail boat for every team, each bound for its own beach. */
  private launch() {
    const w = this.world;
    const L = w.landings;
    const load = new Array(L.length).fill(0);
    const teams = new Map<number, BrPlayer[]>();
    for (const p of this.players) if (p.mode !== MODE.dead) teams.set(p.team, [...(teams.get(p.team) ?? []), p]);
    const used = new Map<number, number>();
    for (const [team, i] of this.wish) if (teams.has(team) && L[i]) {
      used.set(team, i);
      load[i]++;
    }
    // the others spread out: busy places attract, a crowded beach puts off
    const pull = L.map((l) => w.pois.reduce((s, q) => s + (q.isle ? 0 : q.hot * Math.max(0, 1 - Math.hypot(q.x - l.x, q.z - l.z) / 520)), 0.18));
    for (const team of teams.keys()) if (!used.has(team)) {
      const k = pull.map((v, i) => v / (1 + load[i] * load[i] * 1.4));
      let v = this.rng() * k.reduce((a, b) => a + b, 0);
      let i = 0;
      while (i < k.length - 1 && (v -= k[i]) > 0) i++;
      used.set(team, i);
      load[i]++;
    }
    const at = new Array(L.length).fill(0);
    const base = this.vehicles.length - BOATS - VANS;
    let n = 0;
    for (const [team, crew] of teams) {
      const l = L[used.get(team)!];
      const v = this.vehicles[base + n];
      const D = Math.hypot(l.x - l.sx, l.z - l.sz);
      const dx = (l.x - l.sx) / D;
      const dz = (l.z - l.sz) / D;
      const k = at[used.get(team)!]++;
      const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 13;
      const len0 = Math.min(D, 262) - (k % 3) * 9;
      const x = l.x - dx * len0 - dz * off;
      const z = l.z - dz * len0 + dx * off;
      // run in until the bow touches sand
      let len = len0 * 0.5;
      while (len < len0 + 60 && w.heightAt(x + dx * (len + 3.4), z + dz * (len + 3.4)) < -0.28) len += 0.5;
      if (!v || n >= BOATS) {
        // more teams than boats: the rest wades in
        crew.forEach((p, i) => this.stepOff(p, x + dx * (len + 5 + i), z + dz * (len + 5 + i), Math.atan2(-dx, -dz)));
        continue;
      }
      n++;
      Object.assign(v, { x, y: 0, z, yaw: Math.atan2(-dx, -dz), vx: dx * BOAT_V, vz: dz * BOAT_V, v: BOAT_V, still: 0 });
      crew.forEach((p, i) => {
        const seat = Math.min(i, v.seats.length - 1);
        v.seats[seat] = p.idx;
        Object.assign(p, { mode: MODE.ground, hp: 100, veh: v.id, seat, yaw: v.yaw, pitch: 0, cur: 3 });
        this.place(p);
        this.events.push({ k: 'fix', to: p.idx, x: p.x, y: p.y, z: p.z });
      });
      this.fleet.push({ v, x, z, dx, dz, len, s: 0 });
    }
  }
  /** Seconds until this player's boat touches sand. */
  private landIn(p: BrPlayer | null | undefined) {
    const f = p && this.fleet.find((q) => q.v.id === p.veh);
    if (!f) return 0;
    const slow = (BOAT_V - 2.4) / 0.42;
    const left = Math.max(0, f.len - f.s);
    return Math.ceil(Math.max(0, left - slow) / BOAT_V + Math.log((2.4 + 0.42 * Math.min(left, slow)) / 2.4) / 0.42);
  }
  private stepOff(p: BrPlayer, x: number, z: number, yaw: number) {
    const y = Math.max(-1.35, this.world.groundAt(x, z, 60));
    Object.assign(p, { mode: MODE.ground, hp: p.mode === MODE.wait ? 100 : p.hp, veh: -1, seat: 0, x, y, z, mx: x, mz: z, vx: 0, vy: 0, vz: 0, airY: y, yaw, stance: 0, grounded: true, landAt: this.t, safe: this.t + 1.5 });
    if (p.ai) this.ashore(p, p.ai);
    this.events.push({ k: 'fix', to: p.idx, x: r2(x), y: r2(y), z: r2(z) }, { k: 'ash', to: p.idx });
  }
  /** A bot on the sand decides which place to search first. */
  private ashore(p: BrPlayer, b: BotBrain) {
    const lead = this.leader(p);
    if (lead) return;
    let best = this.world.pois[0];
    let bv = -1;
    for (const q of this.world.pois) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (q.isle || d > 620) continue;
      const v = (q.hot + 0.25) * (1.1 - d / 620) * (0.35 + this.rng());
      if (v > bv) {
        bv = v;
        best = q;
      }
    }
    const a = this.rng() * 6.28;
    const r = Math.sqrt(this.rng()) * best.r * 0.75;
    b.goal = this.dry(best.x + Math.cos(a) * r, best.z + Math.sin(a) * r);
    if (p.idx % 6 === 0) b.noCar = 0;
  }
  private stepFleet(dt: number) {
    for (const f of this.fleet) {
      const v = f.v;
      const left = f.len - f.s;
      const sp = v.dead ? 0 : Math.min(BOAT_V, 2.4 + left * 0.42);
      f.s += sp * dt;
      const w = Math.sin(this.t * 0.9 + v.id * 2.1) * 0.035 * Math.min(1, left / 30);
      v.x = f.x + f.dx * f.s;
      v.z = f.z + f.dz * f.s;
      v.vx = f.dx * sp;
      v.vz = f.dz * sp;
      v.v = sp;
      v.steer = -w * 9;
      v.yaw = Math.atan2(-f.dx, -f.dz) + w;
      v.pitch = 0.075 * (sp / BOAT_V) ** 2;
      v.roll = w * 1.4;
      v.y = 0.1 * (sp / BOAT_V);
      v.still = 0;
      const crew = v.seats.filter((i) => i >= 0).map((i) => this.players[i]);
      for (const p of crew) this.place(p);
      if (f.s < f.len && !v.dead) continue;
      v.vx = v.vz = v.v = v.steer = 0;
      v.seats.fill(-1);
      crew.forEach((p, i) => {
        // over the bow, one beside the other, onto the sand
        const c = (i % 2 ? 1 : -1) * 0.9;
        const at = (a: number): [number, number] => [v.x + f.dx * a - f.dz * c, v.z + f.dz * a + f.dx * c];
        // far enough up the beach that the bow is not in one's back, unless something stands there
        let [x, z] = at(8.6 + (i >> 1) * 1.5);
        const y = this.world.groundAt(x, z, 60, 0.35);
        if (Math.abs(y - this.world.heightAt(x, z)) > 0.15 || !roomFor(this.world, x, y + 0.05, z, 1.8, 0.35)) [x, z] = at(5.4 + (i >> 1) * 1.5);
        this.stepOff(p, x, z, v.yaw);
      });
    }
    this.fleet = this.fleet.filter((f) => f.s < f.len && !f.v.dead);
    if (!this.fleet.length && this.phase === 'sail') this.phase = 'play';
  }

  alive(): number {
    let n = 0;
    for (const p of this.players) if (p.mode !== MODE.dead) n++;
    return n;
  }
  teams(): number {
    const s = new Set<number>();
    for (const p of this.players) if (p.mode !== MODE.dead) s.add(p.team);
    return s.size;
  }

  // ------------------------------------------------------------ input from humans
  /** `at` is the arrival time on the match clock, finer than one tick. */
  input(p: BrPlayer, a: number[], at = this.t) {
    if (p.mode === MODE.dead || a.length < 7 || a.some((v) => typeof v !== 'number' || !Number.isFinite(v))) return;
    const [x, y, z, yaw, pitch, flags, own] = a;
    p.yaw = yaw;
    p.pitch = clamp(pitch, -1.55, 1.55);
    p.stance = (flags & 3) > 2 ? 0 : ((flags & 3) as 0 | 1 | 2);
    p.ads = !!(flags & 4);
    p.swim = !!(flags & 32);
    p.grounded = !!(flags & 512);
    p.climb = !!(flags & 4096);
    p.cocked = !!(flags & 8192);
    p.puff = !!(flags & 16384);
    if (p.knock) p.stance = 2;
    p.lean = p.stance === 2 ? 0 : flags & 1024 ? -1 : flags & 2048 ? 1 : 0;
    const now = at;
    const dt = clamp(now - p.lastIn, 0.02, 1.2);
    p.lastIn = now;
    // the quickest packets show how far apart the two clocks are; from then on the player's own clock dates every step
    if (p.id !== 'me') {
      const c = now - own;
      if (!(Math.abs(c - p.co) < 1.5)) p.co = c;
      else p.co += c < p.co ? (c - p.co) * 0.5 : (c - p.co) * 0.004;
      p.at = clamp(own + p.co, Math.max(p.at, now - 0.6), now);
    }
    if (p.veh >= 0) {
      if (p.seat === 0 && this.phase !== 'sail') this.driven(p, a, dt);
      return;
    }
    const maxH = 9;
    const dh = Math.hypot(x - p.x, z - p.z);
    const dy = y - p.y;
    const okV = dy < 9 * dt + 1.2;
    p.bud = Math.min(14, p.bud + maxH * dt);
    if (dh > p.bud + 0.6 || !okV || Math.abs(x) > 1015 || Math.abs(z) > 1015 || (this.field && (Math.abs(x - ARENA.x) > ARENA.hw + 1 || Math.abs(z - ARENA.z) > ARENA.hd + 1))) {
      // steps already on their way are wrong too: one correction covers them all
      if (now - p.fixAt > 0.3) this.events.push({ k: 'fix', to: p.idx, x: p.x, y: p.y, z: p.z });
      if (now - p.fixAt > 0.3) p.fixAt = now;
      return;
    }
    p.bud = Math.max(0, p.bud - dh);
    // speed over a tenth of a second: packets that arrive in a bunch must not look like a sprint
    if (now - p.mt > 0.1) {
      const el = now - p.mt;
      p.vx = el < 1.5 ? (x - p.mx) / el : 0;
      p.vz = el < 1.5 ? (z - p.mz) / el : 0;
      p.mt = now;
      p.mx = x;
      p.mz = z;
    }
    p.x = x;
    p.z = z;
    p.y = Math.max(y, this.world.heightAt(x, z) - 0.2);
    if (p.mode === MODE.ground) this.fallCheck(p);
    if (p.useAt && Math.hypot(p.vx, p.vz) > 3.4) this.cancelUse(p);
    if (p.reviving >= 0 && Math.hypot(p.vx, p.vz) > 1.6) p.reviving = -1;
  }

  /** Pings and canned lines reach the squad only; bot mates act on what a human asks. */
  private radio(p: BrPlayer, a: Extract<BrAction, { t: 'ping' | 'say' }>) {
    const pin = a.t === 'ping' && (a.pin === 1 || a.pin === 2) ? a.pin : undefined;
    if (this.t - p.radioAt < (pin ? 0.12 : 0.5)) return;
    p.radioAt = this.t;
    const mates = this.players.filter((q) => q.team === p.team && q.mode !== MODE.dead);
    if (a.t === 'ping') {
      if (![a.x, a.y, a.z].every((v) => typeof v === 'number' && Number.isFinite(v)) || Math.abs(a.x) > 1024 || Math.abs(a.z) > 1024) return;
      const e = pinKind(a.e);
      for (const q of mates) {
        if (!q.bot) this.events.push({ k: 'pg', to: q.idx, a: p.idx, x: r2(a.x), y: r2(clamp(a.y, -5, 400)), z: r2(a.z), e, ...(pin ? { pin } : {}) });
        else if (pin === 2 || e === 3) continue;
        else if (q.ai && !p.bot && q.mode === MODE.ground && Math.hypot(q.x - a.x, q.z - a.z) < 420) {
          if (e === 1) {
            q.ai.lx = a.x;
            q.ai.ly = a.y;
            q.ai.lz = a.z;
            q.ai.alert = this.t;
            q.ai.heading = Math.atan2(-(a.x - q.x), -(a.z - q.z));
          } else {
            const o = this.dry(a.x + Math.cos(q.idx * 2.4) * 2.4, a.z + Math.sin(q.idx * 2.4) * 2.4);
            q.ai.order = { ...o, until: this.t + 45 };
          }
        }
      }
      return;
    }
    const i = Math.floor(Number(a.i));
    if (!(i >= 0 && i < RADIO.length)) return;
    let answer = -1;
    for (const q of mates) {
      if (!q.bot) this.events.push({ k: 'say', to: q.idx, a: p.idx, i });
      else if (q.ai && !p.bot && i < 2) {
        q.ai.order = null;
        q.ai.close = this.t + 40;
        q.ai.lootGoal = 0;
        if (answer < 0) answer = q.idx;
      }
    }
    if (answer >= 0) this.events.push({ k: 'say', to: p.idx, a: answer, i: 3 });
  }

  private sight = 1;
  private duelAt = -9;
  private duelK = 0.17;
  /** Match director: bots hurt each other less when the island empties too fast, so the last circles still have people in them. */
  private botDuel(): number {
    if (this.field) return 0.8;
    if (this.t - this.duelAt > 2) {
      this.duelAt = this.t;
      const want = 1 + (this.opt.size - 1) * Math.pow(1 - clamp((this.t - this.startAt - 45) / 530, 0, 1), 0.95);
      this.duelK = clamp(0.17 * Math.pow(this.alive() / want, 5), 0.045, 0.6);
    }
    return this.duelK;
  }

  /** Aim error against a person: the first shots go wide and settle, and only a few bots at a time take real aim. */
  private wild(p: BrPlayer, b: BotBrain, tg: BrPlayer): number {
    if (tg.bot) return 1;
    const F = FAIR[this.opt.level];
    let ahead = 0;
    for (const q of this.players) if (q.ai && q !== p && q.ai.target === tg.idx && q.team !== tg.team && q.mode === MODE.ground && !q.knock && this.t - q.lastShot < 2.2 && (q.ai.lockAt < b.lockAt || (q.ai.lockAt === b.lockAt && q.idx < p.idx))) ahead++;
    return 1 + F.wild * Math.exp(-Math.max(0, this.t - b.lockAt) / F.calm) + (ahead >= F.gang ? 5 : 0);
  }

  /** Bots leave people alone while they are still coming down or looking for a first gun. */
  private unarmedArrival(q: BrPlayer): boolean {
    if (q.guns[0] || q.guns[1] || q.guns[2]) return false;
    const grace = this.opt.level === 'easy' ? 30 : this.opt.level === 'normal' ? 16 : 5;
    return this.t - q.landAt < grace;
  }

  private fallCheck(p: BrPlayer) {
    if (p.grounded || p.swim) {
      const d = p.airY - p.y;
      if (d > 5.2 && !p.swim) {
        this.damage(p, (d - 4.6) * 9.5, -1, null, false, p.x, p.z);
        p.legAt = Math.max(p.legAt, this.t + WOUND.leg * (this.field ? 0.4 : 1));
      }
      p.airY = p.y;
    } else p.airY = Math.max(p.airY, p.y);
  }

  act(p: BrPlayer, a: BrAction) {
    if (!a || typeof a !== 'object') return;
    if (a.t === 'perk') return this.horde?.take(p, a.i);
    if (a.t === 'kit') {
      if (!(this.field || this.horde) || !KITS[a.i]) return;
      p.kit = a.i;
      if (this.horde) {
        // between two stages there is time to change
        if (p.mode === MODE.ground && !p.knock && this.horde.rest > 0 && this.phase === 'play') this.arm(p);
        return;
      }
      // still behind the home line and untouched: change on the spot
      if (p.mode === MODE.ground && this.phase === 'play' && inHome(p.team, p.x) && this.t - p.hurtAt > 4) this.arm(p);
      return;
    }
    if (p.mode === MODE.dead) return;
    if (a.t === 'beach') {
      // until the engines start the squad may change its mind; the last word counts
      if (this.phase !== 'lobby' || this.field || this.horde || !this.world.landings[a.i]) return;
      this.wish.set(p.team, a.i);
      return;
    }
    if (a.t === 'ping' || a.t === 'say') return this.radio(p, a);
    if (p.mode !== MODE.ground) return;
    if ((this.field || this.horde) && (a.t === 'drop' || a.t === 'detach' || a.t === 'doff' || a.t === 'enter')) return;
    if (p.knock) {
      if (a.t === 'giveup') this.kill(p, p.knockBy, 'zone');
      return;
    }
    if (p.reviving >= 0 && a.t !== 'revive') p.reviving = -1;
    switch (a.t) {
      case 'revive': this.revive(p, a.id); break;
      case 'fire':
        if (Array.isArray(a.o) && Array.isArray(a.d) && a.o.length === 3 && a.d.length >= 3 && a.d.length <= 36 && [...a.o, ...a.d].every((v) => Number.isFinite(v))) this.fire(p, a.o, a.d, a.at);
        break;
      case 'reload': this.reload(p); break;
      case 'slot':
        if ([0, 1, 2, 3].includes(a.i) && (a.i === 3 || p.guns[a.i as 0])) {
          p.cur = a.i;
          p.reloadAt = 0;
          this.cancelUse(p);
        }
        break;
      case 'pick': this.pick(p, a.id, a.i); break;
      case 'order': this.order(p); break;
      case 'punch': this.punch(p); break;
      case 'doff': this.doff(p, a.g); break;
      case 'drop': this.dropItem(p, a.item, a.n); break;
      case 'use': this.use(p, a.item); break;
      case 'scope': isAtt(a.item) ? this.attach(p, a.item, false, a.i) : this.attachScope(p, a.item, false, a.i); break;
      case 'detach': this.detach(p, a.i, a.a, a.out === 1); break;
      case 'cancel': this.cancelUse(p); break;
      case 'enter': this.enter(p, a.id); break;
      case 'exit': this.exit(p); break;
      case 'seat': this.nextSeat(p); break;
      case 'horn':
        // one press, one note: a held or scripted key does not flood everybody's ears
        if (p.veh >= 0 && p.seat === 0 && !VEHICLES[this.vehicles[p.veh].type].boat && this.t >= (p.hornAt ?? 0)) {
          p.hornAt = this.t + 0.28;
          this.events.push({ k: 'hn', id: p.veh });
        }
        break;
      case 'throw': {
        const it = THROWN[a.kind];
        if (!it || !(p.inv[it]! > 0) || !Array.isArray(a.v) || a.v.length !== 3 || !a.v.every((v) => Number.isFinite(v))) return;
        if (this.busySeat(p)) return;
        const l = Math.hypot(...a.v);
        const k = l > 24 ? 24 / l : 1;
        this.take(p, it, 1);
        this.throwNade(p, a.kind, [a.v[0] * k, a.v[1] * k, a.v[2] * k]);
        break;
      }
    }
  }

  // ------------------------------------------------------------ vehicles
  enter(p: BrPlayer, id: number) {
    const v = this.vehicles[id];
    if (!v || v.dead || p.knock || p.veh >= 0 || p.mode !== MODE.ground || (p.swim && !VEHICLES[v.type].boat)) return;
    if (vehicleDistance(v, p.x, p.z) > 2.6 || Math.abs(v.y - p.y) > 2.2) return;
    // enemies cannot climb into an occupied truck
    if (v.seats.some((i) => i >= 0 && this.players[i].team !== p.team)) return;
    const seat = v.seats.indexOf(-1);
    if (seat < 0) return;
    v.seats[seat] = p.idx;
    p.veh = id;
    p.seat = seat;
    p.stance = 1;
    p.ads = false;
    p.reloadAt = 0;
    this.cancelUse(p);
    this.place(p);
  }
  nextSeat(p: BrPlayer) {
    const v = p.veh >= 0 ? this.vehicles[p.veh] : null;
    if (!v) return;
    for (let k = 1; k < v.seats.length; k++) {
      const s = (p.seat + k) % v.seats.length;
      if (v.seats[s] >= 0) continue;
      v.seats[p.seat] = -1;
      v.seats[s] = p.idx;
      p.seat = s;
      p.ads = false;
      this.place(p);
      return;
    }
  }
  exit(p: BrPlayer, force = false) {
    const v = p.veh >= 0 ? this.vehicles[p.veh] : null;
    if (!v) return;
    const s = VEHICLES[v.type];
    const w = this.world;
    const side = s.seats[p.seat][0] >= 0 ? 1 : -1;
    const spots: Array<[number, number]> = [[side * (s.W + 0.6), s.seats[p.seat][2]], [-side * (s.W + 0.6), s.seats[p.seat][2]], [0, s.L + 0.7], [0, -s.L - 0.7], [side * (s.W + 0.6), 1.8], [-side * (s.W + 0.6), 1.8]];
    const o = { x: 0, y: 0, z: 0 };
    let ok = false;
    for (const [x, z] of spots) {
      vehicleToWorld(v, x, 0.9, z, o);
      const g = w.groundAt(o.x, o.z, v.y + 1.1);
      let free = w.clear(v.x, v.y + 1.3, v.z, o.x, Math.max(o.y, g + 0.6), o.z);
      if (free) w.forBoxes(o.x - 0.3, o.z - 0.3, o.x + 0.3, o.z + 0.3, (i) => {
        const k = i * 6;
        if (w.box[k] < o.x + 0.3 && w.box[k + 3] > o.x - 0.3 && w.box[k + 2] < o.z + 0.3 && w.box[k + 5] > o.z - 0.3 && w.box[k + 4] > g + 0.5 && w.box[k + 1] < g + 1.6) free = false;
      });
      if (!free) continue;
      p.x = o.x;
      p.z = o.z;
      p.y = Math.max(g, -1.35); // over deep water: start swimming
      ok = true;
      break;
    }
    if (!ok) p.y = v.y + s.H;
    v.seats[p.seat] = -1;
    p.veh = -1;
    p.seat = 0;
    p.stance = 0;
    p.airY = p.y;
    const sp = Math.hypot(v.vx, v.vz);
    p.vx = p.vz = p.vy = 0;
    this.events.push({ k: 'fix', to: p.idx, x: r2(p.x), y: r2(p.y), z: r2(p.z) });
    if (sp > 8 && !force) this.damage(p, (sp - 7) * 4.5, -1, null, false, p.x, p.z);
  }
  private busySeat(p: BrPlayer): boolean {
    return p.veh >= 0 && cannotShoot(this.vehicles[p.veh].type, p.seat);
  }
  private place(p: BrPlayer) {
    const v = this.vehicles[p.veh];
    const s = VEHICLES[v.type].seats[p.seat];
    vehicleToWorld(v, s[0], s[1], s[2], p);
    p.vx = v.vx;
    p.vz = v.vz;
    p.grounded = true;
    p.swim = false;
    p.stance = 1;
    p.airY = p.y;
  }
  /** The driver reports where the truck is; the simulation only accepts plausible motion. */
  private driven(p: BrPlayer, a: number[], dt: number) {
    const v = this.vehicles[p.veh];
    if (a.length < 13 || v.dead) return;
    const [, , , , , , , x, y, z, yaw, pitch, roll, f, steer, slip] = a;
    const s = VEHICLES[v.type];
    const dh = Math.hypot(x - v.x, z - v.z);
    const g = s.boat ? 0 : this.world.groundAt(x, z, y + 1);
    if (dh > s.vmax * 1.45 * dt + 2.2 || y - v.y > 12 * dt + 1.5 || y > g + 14 || Math.abs(x) > 1012 || Math.abs(z) > 1012) {
      this.events.push({ k: 'vf', to: p.idx, id: v.id, x: v.x, y: v.y, z: v.z, yaw: v.yaw });
      return;
    }
    const before = Math.abs(v.v);
    v.x = x;
    v.y = Math.max(y, this.world.heightAt(x, z) - 0.3);
    v.z = z;
    v.yaw = yaw;
    v.pitch = clamp(pitch, -1.2, 1.2);
    v.roll = clamp(roll, -1.2, 1.2);
    v.v = clamp(f, -12, s.vmax * 1.4);
    v.steer = clamp(steer, -1, 1);
    v.slip = clamp(slip || 0, -20, 20);
    v.vx = -Math.sin(yaw) * v.v;
    v.vz = -Math.cos(yaw) * v.v;
    v.lastY = v.y;
    v.still = 0;
    this.crash(v, before - Math.abs(v.v));
  }
  private crash(v: Vehicle, imp: number) {
    if (imp < 7) return;
    this.hurtVehicle(v, (imp - 5) * (imp - 5) * 2.2, -1);
    if (imp > 12) for (const i of v.seats.slice()) if (i >= 0) this.damage(this.players[i], (imp - 11) * 3.6, -1, null, false, v.x, v.z);
  }
  hurtVehicle(v: Vehicle, dmg: number, by: number) {
    if (v.dead) return;
    v.hp -= dmg;
    v.still = 0;
    if (by >= 0) v.by = by;
    if (v.hp <= 0) this.explode(v);
  }
  private explode(v: Vehicle) {
    v.dead = true;
    v.hp = 0;
    this.events.push({ k: 'vx', id: v.id, x: r2(v.x), y: r2(v.y), z: r2(v.z) });
    this.noise.push({ x: v.x, z: v.z, t: this.t, p: v.by, r: 420 });
    const riders = v.seats.filter((i) => i >= 0);
    for (const i of riders) {
      const q = this.players[i];
      this.exit(q, true);
      if (q.mode !== MODE.dead) this.damage(q, 500, v.by, 'boom', false, v.x, v.z);
    }
    for (const q of this.players) {
      if (q.mode !== MODE.ground || riders.includes(q.idx)) continue;
      const d = Math.hypot(q.x - v.x, q.y - v.y, q.z - v.z);
      if (d < 8 && this.world.clear(v.x, v.y + 1.4, v.z, q.x, q.y + 1, q.z)) this.damage(q, 140 * (1 - Math.max(0, d - 3) / 5.2), v.by, 'boom', false, v.x, v.z);
    }
    for (const o of this.vehicles) if (o !== v && !o.dead && Math.hypot(o.x - v.x, o.z - v.z) < 7) this.hurtVehicle(o, 420, v.by);
  }
  private stepVehicles(dt: number) {
    for (const v of this.vehicles) {
      if (v.y < -50 || this.fleet.some((f) => f.v === v)) continue;
      const d = v.seats[0] >= 0 ? this.players[v.seats[0]] : null;
      if (v.dead && Math.abs(v.v) < 0.1 && !v.air) continue;
      if (!d || d.bot) {
        if (Math.abs(v.v) > 0.05 || v.air || Math.abs(v.slip) > 0.05 || d) {
          const before = Math.abs(v.v);
          stepVehicle(this.world, v, d?.ai ? d.ai.drive : null, this.vehicles, dt);
          this.crash(v, before - Math.abs(v.v));
          v.still = 0;
        }
      }
      if (v.dead) continue;
      v.still += dt;
      const S = VEHICLES[v.type];
      if (v.hp < S.hp * 0.16) this.hurtVehicle(v, S.hp * 0.032 * dt, -1);
      if (v.dead) continue;
      if (this.world.heightAt(v.x, v.z) < -1 && v.y < -0.85) {
        v.hp -= S.hp * 0.3 * dt;
        if (v.hp <= 0) {
          v.dead = true;
          for (const i of v.seats.slice()) if (i >= 0) this.exit(this.players[i], true);
          continue;
        }
      }
      for (const i of v.seats) if (i >= 0 && this.players[i].mode !== MODE.dead) this.place(this.players[i]);
      const sp = Math.hypot(v.vx, v.vz);
      if (d && sp > 4 && this.t - v.noiseAt > 0.5) {
        v.noiseAt = this.t;
        this.noise.push({ x: v.x, z: v.z, t: this.t, p: d.idx, r: 90 });
      }
      // running people over
      if (sp > 4.5) for (const q of this.players) {
        if (q.mode !== MODE.ground || q.veh >= 0 || Math.abs(q.y - v.y) > 1.6 || Math.abs(q.x - v.x) > 4 || Math.abs(q.z - v.z) > 4) continue;
        if (vehicleDistance(v, q.x, q.z) > 0.26 || this.t - (q.hitCar || -9) < 0.8) continue;
        const by = d ? d.idx : v.by;
        const owner = by >= 0 && by < this.players.length ? this.players[by] : null;
        if (owner && q.team === owner.team && q !== owner) continue;
        q.hitCar = this.t;
        this.damage(q, (sp - 3) * 9, by, 'car', false, v.x, v.z);
        if (q.mode === MODE.ground) {
          // knock victim forward & slightly upward along impact direction
          const dx = q.x - v.x;
          const dz = q.z - v.z;
          const dl = Math.hypot(dx, dz) || 1;
          const kick = clamp(sp * 0.72, 4.5, 13);
          q.vx = v.vx * 0.65 + (dx / dl) * kick * 0.55;
          q.vz = v.vz * 0.65 + (dz / dl) * kick * 0.55;
          q.vy = Math.max(q.vy, clamp(sp * 0.32, 2.2, 5.2));
          q.grounded = false;
          const ox = q.x;
          const oz = q.z;
          stepMover(this.world, q, 0, 0, 0, false, 0.12);
          if (!q.bot) {
            q.bud = Math.min(14, q.bud + Math.hypot(q.x - ox, q.z - oz) + 2);
            q.airY = q.y;
            this.events.push({ k: 'fix', to: q.idx, x: r2(q.x), y: r2(q.y), z: r2(q.z) });
          }
        }
        // subtle momentum transfer so the driver feels the impact
        v.vx *= 0.93;
        v.vz *= 0.93;
        v.v *= 0.93;
      }
    }
  }

  // ------------------------------------------------------------ inventory
  load(p: BrPlayer): number {
    let w = 0;
    for (const k in p.inv) w += ITEMS[k as 'a556'].w * (p.inv[k as ItemId] || 0);
    return w;
  }
  private give(p: BrPlayer, item: ItemId, n: number): number {
    const u = ITEMS[item as 'a556'].w;
    const room = u > 0 ? Math.floor((BAG_CAP[p.bag] - this.load(p)) / u + 1e-6) : n;
    const k = Math.min(n, Math.max(0, room));
    if (k > 0) p.inv[item] = (p.inv[item] || 0) + k;
    return k;
  }
  private take(p: BrPlayer, item: ItemId, n: number): number {
    const k = Math.min(n, p.inv[item] || 0);
    p.inv[item] = (p.inv[item] || 0) - k;
    if (!p.inv[item]) delete p.inv[item];
    return k;
  }
  pick(p: BrPlayer, id: number, want?: 0 | 1): boolean {
    const l = this.loot.get(id);
    if (!l || p.veh >= 0 || Math.hypot(l.x - p.x, l.z - p.z) > 3.4 || Math.abs(l.y - p.y) > 2.6) return false;
    const it = l.item;
    if (isGun(it)) {
      const gs: GunState = { id: it, mag: l.mag ?? GUNS[it].mag, scope: (l.scope ?? 0) as 0, att: l.att ?? 0 };
      let s: 0 | 1 | 2;
      if (GUNS[it].slot === 2) s = 2;
      else s = want === 0 || want === 1 ? want : !p.guns[0] ? 0 : !p.guns[1] ? 1 : p.cur === 1 ? 1 : 0;
      const old = p.guns[s];
      p.guns[s] = gs;
      this.removeLoot(id);
      if (old) {
        this.moveParts(p, old, gs);
        this.dropLoot(l.x, l.y, l.z, old.id, 1, old.mag, old.scope, old.att);
      }
      // parts waiting in the bag go straight on
      for (const a of ATT_IDS) if (p.inv[a]! > 0) this.attach(p, a, true);
      for (const z of ['scope8', 'scope4', 'scope2'] as const) if (!gs.scope && p.inv[z]! > 0) this.attachScope(p, z, true);
      if (p.cur === 3 || p.cur === s) p.cur = s;
      p.reloadAt = 0;
      return true;
    }
    if (isMelee(it)) {
      if (p.bot && p.mel) return false;
      this.removeLoot(id);
      if (p.mel) this.dropLoot(l.x, l.y, l.z, p.mel, 1);
      p.mel = it;
      return true;
    }
    const m = /^(vest|helmet|bag)(\d)$/.exec(it);
    if (m) {
      const lv = Number(m[2]);
      const kind = m[1] as 'vest' | 'helmet' | 'bag';
      const cur = p[kind];
      if (cur >= lv && p.bot) return false;
      if (kind === 'bag' && lv < cur && this.load(p) > BAG_CAP[lv]) return false;
      const oldDur = kind === 'vest' ? p.vestDur : kind === 'helmet' ? p.helmetDur : undefined;
      const dur = kind === 'vest' ? VEST_DUR[lv] : kind === 'helmet' ? HELM_DUR[lv] : 0;
      p[kind] = lv;
      if (kind === 'vest') p.vestDur = l.mag ?? dur;
      if (kind === 'helmet') p.helmetDur = l.mag ?? dur;
      this.removeLoot(id);
      if (cur) this.dropLoot(l.x, l.y, l.z, `${kind}${cur}` as ItemId, 1, oldDur);
      return true;
    }
    const got = this.give(p, it, l.n);
    if (!got) {
      if (!p.bot) this.events.push({ k: 'msg', to: p.idx, m: 'กระเป๋าเต็ม' });
      return false;
    }
    if (got >= l.n) this.removeLoot(id);
    else {
      this.removeLoot(id);
      this.dropLoot(l.x, l.y, l.z, it, l.n - got);
    }
    // put a scope straight onto a gun that has none
    if (it.startsWith('scope')) this.attachScope(p, it, true);
    if (isAtt(it)) this.attach(p, it, true);
    return true;
  }
  /** A gun that gets replaced hands its parts to the new one wherever they fit. */
  private moveParts(p: BrPlayer, from: GunState, to: GunState) {
    if (from.scope && !to.scope && GUNS[to.id].scopeMax >= from.scope) {
      to.scope = from.scope;
      from.scope = 0;
    }
    for (const a of ATT_IDS) if ((from.att ?? 0) & ATT[a] && fits(to.id, a) && !((to.att ?? 0) & ATT[a]) && !rival(a, to.att ?? 0)) {
      to.att = (to.att ?? 0) | ATT[a];
      this.strip(p, from, a);
    }
  }
  /** Take a part off; rounds that no longer fit the magazine go back into the bag. */
  private strip(p: BrPlayer, g: GunState, a: AttId) {
    g.att = (g.att ?? 0) & ~ATT[a];
    const over = g.mag - magOf(g.id, g.att);
    if (over > 0) {
      g.mag -= over;
      const am = GUNS[g.id].ammo;
      p.inv[am] = (p.inv[am] || 0) + over;
    }
  }
  attach(p: BrPlayer, a: AttId, auto = false, only?: number) {
    if (!(p.inv[a]! > 0)) return;
    for (const i of only === undefined ? [p.cur, 0, 1, 2] : [only]) {
      const g = i < 3 ? p.guns[i] : null;
      if (!g || !fits(g.id, a) || (g.att ?? 0) & ATT[a]) continue;
      const other = rival(a, g.att ?? 0);
      if (other && auto) continue;
      this.take(p, a, 1);
      if (other) {
        this.strip(p, g, other);
        p.inv[other] = (p.inv[other] || 0) + 1;
      }
      g.att = (g.att ?? 0) | ATT[a];
      return;
    }
  }
  /** The two long guns trade places; the one in hand stays in hand. */
  private order(p: BrPlayer) {
    if (p.reloadAt) return;
    [p.guns[0], p.guns[1]] = [p.guns[1], p.guns[0]];
    if (p.cur < 2 && p.guns[1 - p.cur]) p.cur = (1 - p.cur) as 0 | 1;
  }
  /** Takes off armour or the pack. A pack only comes off when the pockets can hold what is in it. */
  private doff(p: BrPlayer, g: 'vest' | 'helmet' | 'bag') {
    if (!['vest', 'helmet', 'bag'].includes(g) || !p[g]) return;
    if (g === 'bag' && this.load(p) > BAG_CAP[0]) {
      this.events.push({ k: 'msg', to: p.idx, m: 'ของในเป้มากเกินกว่าจะถอด' });
      return;
    }
    const [x, y, z] = this.spot(p);
    this.dropLoot(x, y, z, `${g}${p[g]}` as ItemId, 1, g === 'vest' ? p.vestDur : g === 'helmet' ? p.helmetDur : undefined, undefined, undefined, this.hand(p));
    p[g] = 0;
  }
  private hand(p: BrPlayer): [number, number, number] {
    return [r2(p.x - Math.sin(p.yaw) * 0.35), r2(p.y + EYES[p.stance] * 0.72), r2(p.z - Math.cos(p.yaw) * 0.35)];
  }
  /** Where something thrown down ends up: a step or two ahead, never through a wall. */
  private spot(p: BrPlayer): [number, number, number] {
    const a = p.yaw + (this.rng() - 0.5) * 0.9;
    let d = 1.05 + this.rng() * 0.75;
    const y0 = p.y + 0.7;
    while (d > 0.3 && !this.world.clear(p.x, y0, p.z, p.x - Math.sin(a) * (d + 0.25), y0, p.z - Math.cos(a) * (d + 0.25))) d -= 0.25;
    const x = p.x - Math.sin(a) * d;
    const z = p.z - Math.cos(a) * d;
    return [r2(x), r2(this.world.groundAt(x, z, p.y + 0.6)), r2(z)];
  }
  private detach(p: BrPlayer, i: 0 | 1 | 2, a: AttId | 'scope', out = false) {
    const g = [0, 1, 2].includes(i) ? p.guns[i] : null;
    if (!g || p.reloadAt) return;
    let it: ItemId;
    if (a === 'scope') {
      if (!g.scope) return;
      it = `scope${g.scope}` as ItemId;
      g.scope = 0;
    } else {
      if (!isAtt(a) || !((g.att ?? 0) & ATT[a])) return;
      it = a;
      this.strip(p, g, a);
    }
    if (out) {
      const [x, y, z] = this.spot(p);
      this.dropLoot(x, y, z, it, 1, undefined, undefined, undefined, this.hand(p));
    } else if (!this.give(p, it, 1)) this.dropLoot(p.x, this.world.groundAt(p.x, p.z, p.y + 0.6), p.z, it, 1);
  }
  attachScope(p: BrPlayer, item: ItemId, auto = false, only?: number) {
    if (typeof item !== 'string' || !item.startsWith('scope') || !(p.inv[item]! > 0)) return;
    const z = Number(item.slice(5)) as 2 | 4 | 8;
    const order = only !== undefined ? [only] : auto ? [0, 1] : [p.cur, 0, 1];
    for (const i of order) {
      const g = i < 2 ? p.guns[i] : null;
      if (!g || GUNS[g.id].scopeMax < z || g.scope === z) continue;
      if (auto && g.scope >= z) continue;
      const old = g.scope;
      this.take(p, item, 1);
      g.scope = z;
      if (old) p.inv[`scope${old}` as ItemId] = (p.inv[`scope${old}` as ItemId] || 0) + 1;
      return;
    }
  }
  private dropItem(p: BrPlayer, item: ItemId | 0 | 1 | 2 | 3, n = 1e9) {
    const [x, y, z] = this.spot(p);
    if (item === 3) {
      if (p.mel) this.dropLoot(x, y, z, p.mel, 1, undefined, undefined, undefined, this.hand(p));
      p.mel = null;
      return;
    }
    if (typeof item === 'number') {
      const g = p.guns[item];
      if (!g) return;
      p.guns[item] = null;
      if (p.cur === item) p.cur = p.guns[0] ? 0 : p.guns[1] ? 1 : p.guns[2] ? 2 : 3;
      this.dropLoot(x, y, z, g.id, 1, g.mag, g.scope, g.att, this.hand(p));
      return;
    }
    if (!(item in ITEMS)) return;
    const k = this.take(p, item, Math.max(1, Math.floor(Number(n) || 1)));
    if (k) this.dropLoot(x, y, z, item, k, undefined, undefined, undefined, this.hand(p));
  }
  reload(p: BrPlayer) {
    const g = p.cur < 3 ? p.guns[p.cur] : null;
    if (!g || p.reloadAt || g.mag >= magOf(g.id, g.att) || !(p.inv[GUNS[g.id].ammo]! > 0)) return;
    this.cancelUse(p);
    // with a round still in the chamber there is no bolt to pull
    p.reloadAt = this.t + (g.id === 'sg12' ? SHELL.first : (GUNS[g.id].reload / 1000) * (g.mag > 0 ? 0.85 : 1)) * this.fumble(p);
  }
  private fumble(p: BrPlayer) {
    return 0.75 ** (this.horde?.has(p.idx, 'hands') ?? 0) * (p.armAt > this.t && p.calm < this.t ? 1.18 : 1);
  }
  use(p: BrPlayer, item: ItemId) {
    const it = ITEMS[item as 'gauze'];
    if (!it?.use || !(p.inv[item]! > 0) || p.useAt) return;
    const sore = p.bleed > 0 || p.legAt > this.t || p.armAt > this.t;
    const full = (item === 'gauze' || item === 'firstaid') && sore ? false : item === 'tape' ? !((p.vest && p.vestDur < VEST_DUR[p.vest]) || (p.helmet && p.helmetDur < HELM_DUR[p.helmet])) : (it.heal || it.slow) && item !== 'coconut' ? p.hp + (it.heal ? 0 : p.boost) >= 100 : false;
    if (full) {
      if (!p.bot) this.events.push({ k: 'msg', to: p.idx, m: item === 'tape' ? 'ไม่มีเกราะหรือหมวกที่ต้องซ่อม' : 'เลือดเต็มแล้ว' });
      return;
    }
    p.reloadAt = 0;
    p.useItem = item;
    p.useAt = this.t + it.use / 1000;
  }
  cancelUse(p: BrPlayer) {
    p.useAt = 0;
    p.useItem = null;
  }

  // ------------------------------------------------------------ shooting
  /** `at` is the match time the shooter was looking at, so hits are judged against what was on screen. */
  fire(p: BrPlayer, o: number[], d: number[], at?: number) {
    const g = p.cur < 3 ? p.guns[p.cur] : null;
    if (!g || p.useAt || this.busySeat(p)) return;
    const s = GUNS[g.id];
    if (g.mag <= 0) return;
    // the next shell can wait
    if (p.reloadAt && g.id === 'sg12') p.reloadAt = 0;
    if (p.reloadAt) return;
    if (this.t - p.lastShot < (s.delay / 1000) * (p.bot ? 1 : 0.8) - 0.012) return;
    const ey = p.y + EYES[p.stance];
    if (Math.hypot(o[0] - p.x, o[1] - ey, o[2] - p.z) > 3.2) {
      o = [p.x, ey, p.z];
    }
    // the muzzle may not poke through a wall
    if (!p.bot && !this.world.clear(p.x, ey, p.z, o[0], o[1], o[2])) o = [p.x, ey, p.z];
    p.lastShot = this.t;
    p.safe = 0;
    const quiet = ((g.att ?? 0) & ATT.supp) !== 0;
    if (!quiet) p.lastLoud = this.t;
    g.mag--;
    const n = Math.min(s.pellets, Math.floor(d.length / 3));
    const rewind = p.bot ? 0 : typeof at === 'number' && Number.isFinite(at) ? clamp(this.t - at, 0, 0.45) : clamp(p.rtt / 2000 + 0.1, 0, 0.35);
    const dirs: number[] = [];
    for (let i = 0; i < n; i++) {
      const l = Math.hypot(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]) || 1;
      const x = d[i * 3] / l;
      const y = d[i * 3 + 1] / l;
      const z = d[i * 3 + 2] / l;
      dirs.push(Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4, Math.round(z * 1e4) / 1e4);
      this.bullets.push({ o: p.idx, x: o[0], y: o[1], z: o[2], vx: x * s.vel, vy: y * s.vel, vz: z * s.vel, t: 0, gun: g.id, rewind, ox: o[0], oy: o[1], oz: o[2], k: 1, w: 0 });
    }
    this.events.push({ k: 's', p: p.idx, w: itemIndex(g.id), o: [r2(o[0]), r2(o[1]), r2(o[2])], d: dirs, ...(quiet ? { q: 1 as const } : {}) });
    this.noise.push({ x: p.x, z: p.z, t: this.t, p: p.idx, r: (g.id === 'sm9' || g.id === 'sl9' ? 130 : g.id === 'hm7' ? 420 : 330) * (quiet ? 0.3 : 1) });
  }

  private posAt(p: BrPlayer, back: number): { x: number; y: number; z: number; stance: number; yaw: number } {
    if (back < 0.02 || p.histN < 2) return p;
    const want = this.t - back;
    for (let i = 1; i < Math.min(p.histN, HIST); i++) {
      const a = ((p.histN - i) % HIST) * 6;
      const b = ((p.histN - i - 1 + HIST * 8) % HIST) * 6;
      const h = p.hist;
      if (h[b] <= want && h[a] >= want) {
        const k = (want - h[b]) / Math.max(1e-6, h[a] - h[b]);
        return { x: lerp(h[b + 1], h[a + 1], k), y: lerp(h[b + 2], h[a + 2], k), z: lerp(h[b + 3], h[a + 3], k), stance: h[a + 4], yaw: h[a + 5] };
      }
    }
    return p;
  }

  private stepBullets(dt: number) {
    const keep: Bullet[] = [];
    for (const b of this.bullets) {
      const x1 = b.x + b.vx * dt;
      const y1 = b.y + b.vy * dt - 4.9 * dt * dt;
      const z1 = b.z + b.vz * dt;
      const dx = x1 - b.x;
      const dy = y1 - b.y;
      const dz = z1 - b.z;
      const L = Math.hypot(dx, dy, dz);
      const ux = dx / L;
      const uy = dy / L;
      const uz = dz / L;
      const hit = this.world.raycast(b.x, b.y, b.z, ux, uy, uz, L);
      let best = hit ? hit.t : L;
      let vic: BrPlayer | null = null;
      let head = false;
      let part: Part | undefined;
      const own = this.players[b.o];
      for (const q of this.players) {
        if (q.idx === b.o || q.mode !== MODE.ground || q.team === own.team) continue;
        const P = this.posAt(q, b.rewind);
        const rx = P.x - b.x;
        const rz = P.z - b.z;
        const big = sizeOf(q.zed);
        const s = clamp(rx * ux + (P.y + 0.9 * big - b.y) * uy + rz * uz, 0, best);
        const miss = Math.hypot(b.x + ux * s - P.x, b.y + uy * s - P.y - 0.9 * big, b.z + uz * s - P.z);
        if (q.ai && miss < 2.6 && s > 0 && !this.horde) q.ai.press = Math.min(1, q.ai.press + fright(miss));
        if (miss > 1.5 * big) continue;
        const fx = -Math.sin(P.yaw);
        const fz = -Math.cos(P.yaw);
        let r: { t: number; head: boolean; part?: Part } | null;
        if (P.stance === 2) {
          r = this.testBody(b, ux, uy, uz, best, P.x + fx * 0.62, P.y + 0.3, P.z + fz * 0.62, 0.17, P.x + fx * 0.4, P.y + 0.2, P.z + fz * 0.4, P.x - fx * 0.8, P.y + 0.14, P.z - fz * 0.8, 0.22, P.y - 1);
        } else {
          const H = HEIGHTS[P.stance] * big;
          // the infected walk bent forward
          const lean = (P.stance === 1 ? 0.12 : q.zed >= 0 ? 0.2 : 0.03) * big;
          // peeking moves the head and shoulders out of cover, not the legs
          const sx = -fz * q.lean;
          const sz = fx * q.lean;
          r = this.testBody(b, ux, uy, uz, best, P.x + fx * lean + sx * 0.4, P.y + H - 0.2 * big - (q.zed >= 0 ? 0.06 * big : 0), P.z + fz * lean + sz * 0.4, 0.17 * big, P.x, P.y + 0.12, P.z, P.x + sx * 0.26 + fx * lean * 0.5, P.y + H - 0.5 * big, P.z + sz * 0.26 + fz * lean * 0.5, 0.27 * big, P.y + H * 0.46);
        }
        if (r && r.t < best) {
          best = r.t;
          vic = q;
          head = r.head;
          part = r.part;
        }
      }
      let car: Vehicle | null = null;
      let tyre = -1;
      let ct = best;
      for (const v of this.vehicles) {
        if (v.id === own.veh) continue;
        const bx = v.x - v.vx * b.rewind;
        const bz = v.z - v.vz * b.rewind;
        if (Math.abs(bx - b.x) > L + 4 || Math.abs(bz - b.z) > L + 4) continue;
        const t = rayVehicle({ x: bx, y: v.y, z: bz, yaw: v.yaw, type: v.type }, b.x, b.y, b.z, ux, uy, uz, ct);
        if (t >= 0 && t < ct && !(vic && vic.veh === v.id && b.y + uy * best > v.y + 1.02)) {
          ct = t;
          car = v;
          tyre = -1;
        }
        const r = rayTyre({ x: bx, y: v.y, z: bz, yaw: v.yaw, type: v.type }, b.x, b.y, b.z, ux, uy, uz, Math.min(best, ct + 0.3));
        if (r) {
          ct = Math.min(ct, r.t);
          car = v;
          tyre = r.i;
        }
      }
      if (car) {
        const G = GUNS[b.gun];
        if (tyre >= 0 && !car.dead) {
          if (!((car.flat >> tyre) & 1) && this.rng() < (G.pellets > 1 ? 0.25 : 0.7)) {
            car.flat |= 1 << tyre;
            car.still = 0;
            this.events.push({ k: 'ty', id: car.id, i: tyre, x: r2(b.x + ux * ct), y: r2(b.y + uy * ct), z: r2(b.z + uz * ct) });
          }
          this.hurtVehicle(car, G.dmg * 0.25 * b.k, b.o);
        } else this.hurtVehicle(car, G.dmg * b.k * (car.dead ? 0 : 1), b.o);
        continue;
      }
      if (vic) {
        const G = GUNS[b.gun];
        const dist = Math.hypot(b.x + ux * best - b.ox, b.z + uz * best - b.oz);
        const fall = b.gun === 'sg12' ? clamp(1.1 - dist / 55, 0.2, 1) : b.gun === 'sn8' || b.gun === 'dm7' ? clamp(1.05 - dist / 1600, 0.7, 1) : clamp(1.08 - dist / 620, 0.5, 1);
        // a bot's lucky head shot must not end a person's match on the spot
        const hk = own.bot && !vic.bot ? Math.min(G.head, FAIR[this.opt.level].head) : G.head;
        const base = G.dmg * fall * b.k * (head ? hk : part ? (vic.zed >= 0 ? 0.75 : PART[part]) : 1);
        const done = this.damage(vic, base, b.o, b.gun, head, b.ox, b.oz, part);
        const dead = vic.mode === (MODE.dead as number);
        this.events.push({ k: 'h', to: b.o, dmg: Math.round(done), head: head ? 1 : 0, kill: dead ? 1 : 0, x: r2(b.x + ux * best), y: r2(b.y + uy * best), z: r2(b.z + uz * best) });
        continue;
      }
      if (hit) {
        // planks and roofing sheets do not stop everything
        const e = b.w < WALLS ? pierce(this.world, b.gun, hit, ux, uy, uz) : null;
        if (!e) continue;
        b.x = e.x;
        b.y = e.y;
        b.z = e.z;
        b.k *= e.keep;
        b.w++;
        keep.push(b);
        continue;
      }
      b.x = x1;
      b.y = y1;
      b.z = z1;
      b.vy -= 9.8 * dt;
      b.t += dt;
      if (b.t < 1.8 && Math.abs(b.x) < 1400 && Math.abs(b.z) < 1400) keep.push(b);
    }
    this.bullets = keep;
  }

  private testBody(b: Bullet, ux: number, uy: number, uz: number, max: number, hx: number, hy: number, hz: number, hr: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number, legY: number) {
    const s = (hx - b.x) * ux + (hy - b.y) * uy + (hz - b.z) * uz;
    if (s > 0 && s < max + 0.2) {
      const d = Math.hypot(b.x + ux * s - hx, b.y + uy * s - hy, b.z + uz * s - hz);
      if (d < hr) return { t: Math.max(0, s - Math.sqrt(hr * hr - d * d)), head: true };
    }
    // closest approach between ray and body segment
    const vx = bx - ax;
    const vy = by - ay;
    const vz = bz - az;
    const wx = b.x - ax;
    const wy = b.y - ay;
    const wz = b.z - az;
    const B = ux * vx + uy * vy + uz * vz;
    const C = vx * vx + vy * vy + vz * vz;
    const D = ux * wx + uy * wy + uz * wz;
    const E = vx * wx + vy * wy + vz * wz;
    const den = C - B * B;
    let q = den > 1e-6 ? clamp((E - B * D) / den, 0, 1) : 0;
    let t = clamp(q * B - D, 0, max);
    q = clamp((t * B + E) / C, 0, 1);
    t = clamp(q * B - D, 0, max);
    const d = Math.hypot(b.x + ux * t - ax - vx * q, b.y + uy * t - ay - vy * q, b.z + uz * t - az - vz * q);
    // low is a leg; the outer edge of the upper half is an arm
    if (d < r) return { t: Math.max(0, t - Math.sqrt(r * r - d * d)), head: false, part: (b.y + uy * t < legY ? 'leg' : legY > ay && q > 0.52 && d > r * 0.7 ? 'arm' : undefined) as Part | undefined };
    return null;
  }

  damage(v: BrPlayer, dmg: number, by: number, gun: GunId | 'frag' | 'fire' | 'car' | 'boom' | null, head: boolean, sx: number, sz: number, part?: Part): number {
    if (v.mode === MODE.dead || this.phase === 'lobby' || this.phase === 'end' || this.t < v.safe || (this.phase === 'sail' && v.veh >= 0)) return 0;
    if (this.horde) return this.horde.hurt(v, dmg, by, gun, head, sx, sz, part);
    if (this.field && by >= 0 && by !== v.idx && this.players[by].team === v.team) return 0;
    v.hurtAt = this.t;
    // bots trade slower with each other, which keeps matches populated for the humans
    if (v.bot && by >= 0 && this.players[by].bot) dmg *= this.botDuel();
    // gentler return fire on the lower settings
    else if (!v.bot && by >= 0 && this.players[by].bot && gun !== 'car') dmg *= FAIR[this.opt.level].cut;
    if (gun && gun !== 'car' && gun !== 'boom' && gun !== 'frag' && gun !== 'fire') {
      if (head && v.helmet) {
        const c = guardOf(HELMS[v.helmet], v.helmetDur);
        v.helmetDur -= dmg * 0.7;
        dmg *= 1 - c;
        if (v.helmetDur <= 0) v.helmet = 0;
      } else if (!head && !part && v.vest) {
        const c = guardOf(VESTS[v.vest], v.vestDur);
        v.vestDur -= dmg * 0.7;
        dmg *= 1 - c;
        if (v.vestDur <= 0) v.vest = 0;
      }
    }
    this.wound(v, dmg, gun, part);
    dmg = Math.min(dmg, v.hp);
    v.hp -= dmg;
    if (by >= 0) {
      v.lastHitBy = by;
      if (by !== v.idx) this.players[by].dmgDone += dmg;
      if (v.ai && by !== v.idx) {
        v.ai.alert = this.t;
        const a = this.players[by];
        if (v.ai.target < 0 || this.rng() < 0.4) {
          v.ai.target = by;
          v.ai.lx = a.x;
          v.ai.ly = a.y;
          v.ai.lz = a.z;
          v.ai.seenAt = this.t;
          v.ai.sawAt = this.t + 0.25 + (1 - v.ai.skill) * 0.5 + (a.bot ? 0 : FAIR[this.opt.level].react);
          v.ai.lockAt = v.ai.sawAt;
        }
      }
    }
    if (!v.bot) this.events.push({ k: 'd', to: v.idx, dx: r2(sx - v.x), dz: r2(sz - v.z), dmg: Math.round(dmg * 10) / 10 });
    if (v.hp <= 0.01) {
      if (by >= 0 && head) this.players[by].headshots++;
      if (!this.field && !v.knock && this.standing(v).length) this.knockDown(v, by, gun ?? 'zone');
      else this.kill(v, v.knock && v.knockBy >= 0 ? v.knockBy : by, gun ?? 'zone', head);
    }
    return dmg;
  }

  /** What a hit leaves behind besides lost blood. */
  private wound(v: BrPlayer, dmg: number, gun: GunId | 'frag' | 'fire' | 'car' | 'boom' | null, part?: Part) {
    const f = this.field ? 0.4 : 1;
    const t = this.t;
    if (gun === 'frag' && dmg > 22 && this.rng() < 0.6) part = this.rng() < 0.6 ? 'leg' : 'arm';
    if (gun === 'car' && dmg > 12) part = 'leg';
    if (part && dmg >= WOUND.sore) {
      if (part === 'leg') v.legAt = Math.max(v.legAt, t + WOUND.leg * f);
      else v.armAt = Math.max(v.armAt, t + WOUND.arm * f);
    }
    if (!this.field && gun && gun !== 'fire' && gun !== 'car' && dmg >= WOUND.open && v.bleed < WOUND.most) {
      if (!v.bleed) v.clotAt = t + WOUND.clot;
      v.bleed++;
    }
  }
  /** Bandaged, or back on the feet. */
  private patch(p: BrPlayer) {
    p.bleed = 0;
    p.legAt = p.armAt = 0;
  }
  /** Teammates who are still on their feet. */
  private standing(p: BrPlayer): BrPlayer[] {
    return this.players.filter((q) => q !== p && q.team === p.team && q.mode !== MODE.dead && !q.knock);
  }
  knockDown(v: BrPlayer, by: number, how: GunId | 'frag' | 'fire' | 'zone' | 'car' | 'boom') {
    v.knockHow = how;
    v.knock = true;
    v.knocks++;
    v.knockBy = by === v.idx ? -1 : by;
    v.hp = 100;
    v.boost = 0;
    v.stance = 2;
    v.lean = 0;
    v.ads = false;
    v.reloadAt = 0;
    v.reviving = -1;
    this.cancelUse(v);
    if (v.veh >= 0) this.exit(v, true);
    v.stance = 2;
    this.events.push({ k: 'kn', a: by, v: v.idx, w: how === 'zone' ? -1 : how === 'car' ? -2 : how === 'boom' ? -3 : how === 'frag' ? itemIndex('frag') : itemIndex(how) });
    this.wipe(v.team);
  }
  /** A squad with nobody standing is out. */
  private wipe(team: number) {
    if (this.horde) return; // whoever is left on their feet is counted there
    const m = this.players.filter((q) => q.team === team && q.mode !== MODE.dead);
    if (m.some((q) => !q.knock)) return;
    for (const q of m) this.kill(q, q.knockBy, 'zone');
  }
  revive(p: BrPlayer, id: number) {
    const q = this.players[id];
    if (!q || q.team !== p.team || !q.knock || q.mode !== MODE.ground || p.veh >= 0 || Math.hypot(q.x - p.x, q.z - p.z) > 2.6 || Math.abs(q.y - p.y) > 1.8) return;
    if (this.players.some((o) => o !== p && o.reviving === id)) return;
    this.cancelUse(p);
    p.reloadAt = 0;
    p.reviving = id;
    p.reviveAt = this.t + (this.horde ? DEAD.revive / (this.horde.has(p.idx, 'medic') ? 2 : 1) : 7);
  }
  private stepRevive(p: BrPlayer) {
    const q = this.players[p.reviving];
    if (!q || !q.knock || q.mode !== MODE.ground || p.knock || Math.hypot(q.x - p.x, q.z - p.z) > 2.9) {
      p.reviving = -1;
      return;
    }
    if (this.t < p.reviveAt) return;
    p.reviving = -1;
    q.knock = false;
    q.knockBy = -1;
    q.hp = this.horde ? 45 : 15;
    this.patch(q);
    if (this.horde) q.safe = this.t + 1.5;
    q.stance = 1;
    this.events.push({ k: 'rv', a: p.idx, v: q.idx });
  }
  /** Who a squad member sticks to: the human first, otherwise the lowest-numbered bot. */
  private leader(p: BrPlayer): BrPlayer | null {
    if ((this.opt.squad ?? 1) < 2) return null;
    let b: BrPlayer | null = null;
    for (const q of this.players) if (q.team === p.team && q.mode !== MODE.dead && (!b || (b.bot && !q.bot))) b = q;
    return b === p ? null : b;
  }

  private kill(v: BrPlayer, by: number, how: GunId | 'frag' | 'fire' | 'zone' | 'car' | 'boom', head = false) {
    if (v.mode === MODE.dead) return;
    // bled out: the shot that brought them down gets the credit
    if (v.knock && by >= 0 && how === 'zone') how = v.knockHow;
    v.hp = 0;
    v.knock = false;
    v.reviving = -1;
    if (v.veh >= 0) this.exit(v, true);
    v.mode = MODE.dead;
    v.diedAt = this.t;
    v.place = this.teams() + 1;
    const a = by >= 0 ? this.players[by] : null;
    if (a && a !== v && a.team !== v.team) a.kills++;
    v.deaths++;
    this.events.push({ k: 'k', a: a ? a.idx : -1, v: v.idx, w: how === 'zone' ? -1 : how === 'car' ? -2 : how === 'boom' ? -3 : how === 'frag' ? itemIndex('frag') : itemIndex(how), head: head ? 1 : 0, dist: a ? Math.round(Math.hypot(a.x - v.x, a.z - v.z)) : 0 });
    if (this.horde) {
      v.guns = [null, null, null];
      v.inv = {};
      v.cur = 3;
      v.vest = v.helmet = 0;
      return;
    }
    if (this.field) {
      if (a && a.team !== v.team) this.score[a.team]++;
      v.guns = [null, null, null];
      v.inv = {};
      v.cur = 3;
      v.vest = v.helmet = 0;
      if (this.phase === 'play') v.backAt = this.t + TDM.back;
      return;
    }
    // spill the inventory around the body
    const items: Array<[ItemId, number, number?, number?, number?]> = [];
    for (const g of v.guns) if (g) items.push([g.id, 1, g.mag, g.scope, g.att]);
    for (const k in v.inv) items.push([k as ItemId, v.inv[k as ItemId]!]);
    if (v.mel) items.push([v.mel, 1, undefined]);
    if (v.vest) items.push([`vest${v.vest}` as ItemId, 1, Math.round(v.vestDur)]);
    if (v.helmet) items.push([`helmet${v.helmet}` as ItemId, 1, Math.round(v.helmetDur)]);
    if (v.bag) items.push([`bag${v.bag}` as ItemId, 1]);
    if (this.world.heightAt(v.x, v.z) > -0.8 || v.y > 0) items.forEach(([it, n, m, s, at], i) => {
      const an = i * 2.4;
      const r = 0.35 + 0.16 * Math.sqrt(i) * 1.6;
      const x = v.x + Math.cos(an) * r;
      const z = v.z + Math.sin(an) * r;
      this.dropLoot(x, this.world.groundAt(x, z, v.y + 0.6), z, it, n, m, s, at);
    });
    v.inv = {};
    v.guns = [null, null, null];
    // a squad gets its placing once the last member is gone
    const mates = this.players.filter((q) => q.team === v.team);
    if (mates.every((q) => q.mode === MODE.dead)) {
      for (const q of mates) if (!q.bot) {
        q.place = v.place;
        this.result(q, false);
      }
    } else this.wipe(v.team);
    this.checkEnd();
  }
  private result(p: BrPlayer, win: boolean) {
    this.events.push({ k: 'r', to: p.idx, place: win ? 1 : p.place, kills: p.kills, dmg: Math.round(p.dmgDone), time: Math.round(this.t - this.startAt), hs: p.headshots, win: win ? 1 : 0 });
  }
  elapsed() {
    return this.t - this.startAt;
  }
  private checkEnd() {
    if (this.field || this.horde || this.phase === 'end' || this.phase === 'lobby') return;
    const alive = new Set<number>();
    for (const p of this.players) if (p.mode !== MODE.dead) alive.add(p.team);
    if (alive.size <= 1) {
      this.phase = 'end';
      this.endAt = this.t;
      for (const p of this.players) if (!p.bot && alive.has(p.team)) {
        p.place = 1;
        this.result(p, true);
      }
    }
  }

  // ------------------------------------------------------------ grenades
  throwNade(p: BrPlayer, kind: NadeKind, v: [number, number, number]) {
    const n: Nade = { id: this.nadeId++, owner: p.idx, kind, x: p.x - Math.sin(p.yaw) * 0.4, y: p.y + EYES[p.stance] + 0.1, z: p.z - Math.cos(p.yaw) * 0.4, vx: v[0], vy: v[1], vz: v[2], at: this.t + [3.6, 2.4, 6, 1.9][kind] };
    this.nades.push(n);
    this.events.push({ k: 'g', id: n.id, p: p.idx, t: kind, o: [r2(n.x), r2(n.y), r2(n.z)], v: [r2(v[0]), r2(v[1]), r2(v[2])] });
  }
  private stepNades(dt: number) {
    // a bottle breaks on whatever it touches first
    for (const n of this.nades) if (stepNade(this.world, n, dt) && n.kind === 2) n.at = this.t;
    this.burn();
    const boom = this.nades.filter((n) => this.t >= n.at);
    if (!boom.length) return;
    this.nades = this.nades.filter((n) => this.t < n.at);
    for (const n of boom) {
      this.events.push({ k: 'b', id: n.id, t: n.kind, x: r2(n.x), y: r2(n.y), z: r2(n.z) });
      this.noise.push({ x: n.x, z: n.z, t: this.t, p: n.owner, r: 380 });
      if (n.kind === 1) {
        this.smokes.push({ x: n.x, y: n.y, z: n.z, until: this.t + 28 });
        continue;
      }
      if (n.kind === 2) {
        const y = this.world.groundAt(n.x, n.z, n.y + 0.6);
        // the sea puts it out
        if (y > -0.3 && n.y > -0.2) this.fires.push({ x: n.x, y, z: n.z, until: this.t + FIRE_SEC, next: this.t + 0.2, owner: n.owner });
        continue;
      }
      if (n.kind === 3) {
        this.dazzle(n);
        continue;
      }
      for (const v of this.vehicles) {
        const d = Math.max(0, Math.hypot(v.x - n.x, v.y + 0.6 - n.y, v.z - n.z) - 1.2);
        if (d < 6) this.hurtVehicle(v, 620 * (1 - d / 6.5), n.owner);
      }
      for (const q of this.players) {
        if (q.mode !== MODE.ground) continue;
        const cy = q.y + HEIGHTS[q.stance] * 0.5;
        const d = Math.hypot(q.x - n.x, cy - n.y, q.z - n.z);
        if (d > 9.5 || (q.team === this.players[n.owner].team && q.idx !== n.owner)) continue;
        if (!this.world.clear(n.x, n.y + 0.35, n.z, q.x, cy, q.z)) continue;
        const dm = d < 3 ? 130 : 130 * (1 - (d - 3) / 6.5);
        const done = this.damage(q, dm * (1 - guardOf(VESTS[q.vest], q.vestDur) * 0.6), n.owner, 'frag', false, n.x, n.z);
        if (q.idx !== n.owner) this.events.push({ k: 'h', to: n.owner, dmg: Math.round(done), head: 0, kill: q.hp <= 0 ? 1 : 0, x: r2(q.x), y: r2(cy), z: r2(q.z) });
      }
    }
  }
  fires: Array<{ x: number; y: number; z: number; until: number; next: number; owner: number }> = [];
  /** Standing in burning fuel hurts four times a second; walls keep it out. */
  private burn() {
    if (!this.fires.length) return;
    this.fires = this.fires.filter((f) => f.until > this.t);
    for (const f of this.fires) {
      if (this.t < f.next) continue;
      f.next = this.t + 0.25;
      for (const v of this.vehicles) if (Math.hypot(v.x - f.x, v.z - f.z) < FIRE_R + 0.6 && Math.abs(v.y - f.y) < 1.6) this.hurtVehicle(v, 9, f.owner);
      for (const q of this.players) {
        if (q.mode !== MODE.ground || q.veh >= 0 || Math.hypot(q.x - f.x, q.z - f.z) > FIRE_R || q.y - f.y > 1.3 || f.y - q.y > 1.3) continue;
        if (q.team === this.players[f.owner].team && q.idx !== f.owner) continue;
        if (!this.world.clear(f.x, f.y + 0.5, f.z, q.x, q.y + 0.5, q.z)) continue;
        const done = this.damage(q, 6, f.owner, 'fire', false, f.x, f.z);
        if (q.idx !== f.owner) this.events.push({ k: 'h', to: f.owner, dmg: Math.round(done), head: 0, kill: q.hp <= 0 ? 1 : 0, x: r2(q.x), y: r2(q.y + 1), z: r2(q.z) });
      }
    }
  }
  /** Flash: blinds everybody who could see it, friends and thrower included. Looking away helps. */
  private dazzle(n: Nade) {
    for (const q of this.players) {
      if (q.mode !== MODE.ground) continue;
      const ey = q.y + EYES[q.stance];
      const dx = n.x - q.x;
      const dz = n.z - q.z;
      const d = Math.hypot(dx, n.y + 0.3 - ey, dz);
      if (d > 17 || !this.world.clear(n.x, n.y + 0.3, n.z, q.x, ey, q.z)) continue;
      const facing = d < 1.5 ? 1 : (dx * -Math.sin(q.yaw) + dz * -Math.cos(q.yaw)) / Math.max(0.1, Math.hypot(dx, dz));
      const s = 5 * Math.min(1, 1.25 - d / 17) * (facing > 0.35 ? 1 : facing > -0.2 ? 0.55 : 0.22);
      if (s < 0.4) continue;
      if (q.ai) {
        q.ai.blind = this.t + s;
        q.ai.target = -1;
      } else this.events.push({ k: 'fl', to: q.idx, s: r2(s) });
    }
  }
  smokes: Array<{ x: number; y: number; z: number; until: number }> = [];
  private smokeBlocks(ax: number, ay: number, az: number, bx: number, by: number, bz: number) {
    for (const s of this.smokes) {
      const dx = bx - ax;
      const dy = by - ay;
      const dz = bz - az;
      const L2 = dx * dx + dy * dy + dz * dz || 1;
      const k = clamp(((s.x - ax) * dx + (s.y + 1.5 - ay) * dy + (s.z - az) * dz) / L2, 0, 1);
      if (Math.hypot(ax + dx * k - s.x, ay + dy * k - s.y - 1.5, az + dz * k - s.z) < 4.2) return true;
    }
    return false;
  }

  // ------------------------------------------------------------ main step
  tick(dt: number) {
    this.t += dt;
    const t = this.t;
    if (this.phase === 'lobby') {
      if (this.players.some((p) => !p.bot && p.connected)) this.countdown -= dt;
      for (const p of this.players) this.record(p);
      if (this.countdown <= 0) this.start();
      return;
    }
    if (this.phase === 'end') {
      this.stepNades(dt);
      return;
    }
    if (this.field) this.stepField(dt);
    if (this.horde) this.horde.step(dt);
    this.out.step(0.8);
    if (this.phase === ('end' as Phase)) return;
    if (this.fleet.length || this.phase === 'sail') this.stepFleet(dt);
    if (this.storm && this.phase === 'play') {
      const { soon, shut } = this.zone;
      this.storm.step(dt);
      if (soon !== this.zone.soon || shut !== this.zone.shut) this.events.push({ k: 'st', soon: this.zone.soon, shut: this.zone.shut });
    }
    this.noise = this.noise.filter((n) => t - n.t < 1.2);
    this.smokes = this.smokes.filter((s) => s.until > t);
    if (t > this.nextVan && this.zone.phase < 4) {
      this.nextVan = t + 120;
      this.park();
    }
    this.stepVehicles(dt);
    for (const p of this.players) {
      if (p.mode === MODE.dead) continue;
      if (p.zed >= 0) {
        this.horde!.move(p, dt);
        this.record(p);
        continue;
      }
      if (p.ai) this.botStep(p, dt);
      // boost and zone
      if (p.knock) {
        if (!this.players.some((q) => q.reviving === p.idx)) p.hp -= dt * (100 / 90) * (1 + (p.knocks - 1) * 0.6);
        if (p.hp <= 0) {
          this.kill(p, p.knockBy, 'zone');
          continue;
        }
      }
      if (p.reviving >= 0) this.stepRevive(p);
      if (p.mode === MODE.ground && t > p.veilAt) p.veilAt = t + 0.2, p.veil = veil(this.world, p.x, p.y, p.z, p.stance, Math.hypot(p.vx, p.vz));
      if (p.bleed && !p.knock) {
        if (t >= p.clotAt) {
          p.bleed--;
          p.clotAt = t + WOUND.clot;
        } else if (p.hp > WOUND.floor) p.hp = Math.max(WOUND.floor, p.hp - dt * WOUND.drip * p.bleed);
      }
      if (p.boost > 0) {
        const k = Math.min(p.boost, dt * SLOW_RATE);
        p.boost -= k;
        p.hp = Math.min(100, p.hp + k);
      }
      if (p.mode === MODE.ground && this.phase === 'play' && stormOver(this.zone, p.x, p.z)) {
        const roof = !!this.storm && this.roofed(p);
        p.wet = Math.min(30, p.wet + dt * (roof ? 0.4 : 1));
        const d = this.zone.dps * dt * (roof ? SHELTER : 1) * (this.storm ? chill(p.wet) : 1);
        p.hp -= d;
        if (d > 0) p.hurtAt = t;
        if (p.hp <= 0) {
          if (!p.knock && (this.horde || this.standing(p).length)) this.knockDown(p, -1, 'zone');
          else this.kill(p, p.knock ? p.knockBy : -1, 'zone');
        }
      }
      else if (p.wet > 0) p.wet = Math.max(0, p.wet - dt * 0.8);
      if (p.mode === (MODE.dead as number)) continue;
      if (p.reloadAt && t >= p.reloadAt) {
        const g = p.cur < 3 ? p.guns[p.cur] : null;
        p.reloadAt = 0;
        if (g) {
          const s = GUNS[g.id];
          const full = magOf(g.id, g.att) + (g.mag > 0 && chambers(g.id) ? 1 : 0);
          g.mag += this.take(p, s.ammo, clamp(full - g.mag, 0, g.id === 'sg12' ? 1 : 999));
          if (g.id === 'sg12' && g.mag < full && (p.inv[s.ammo] ?? 0) > 0) p.reloadAt = t + SHELL.each * this.fumble(p);
        }
      }
      if (p.useAt && t >= p.useAt && p.useItem) {
        const it = p.useItem;
        this.cancelUse(p);
        if (this.take(p, it, 1)) {
          const I = ITEMS[it as 'gauze'];
          p.hp = Math.min(100, p.hp + (I.heal ?? 0));
          if (I.heal) this.patch(p);
          p.boost = Math.min(80, p.boost + (I.slow ?? 0));
          if (it === 'inhaler') p.calm = t + CALM;
          if (it === 'coconut' || it === 'inhaler') this.events.push({ k: 'fresh', to: p.idx, air: it === 'coconut' ? 1 : 0.5 });
          if (it === 'tape') {
            // whatever is more battered is mended first
            if (p.vest && (!p.helmet || p.vestDur / VEST_DUR[p.vest] <= p.helmetDur / HELM_DUR[p.helmet])) p.vestDur = Math.min(VEST_DUR[p.vest], p.vestDur + MEND);
            else if (p.helmet) p.helmetDur = Math.min(HELM_DUR[p.helmet], p.helmetDur + MEND);
          }
        }
      }
      this.record(p);
    }
    this.stepBullets(dt);
    this.stepNades(dt);
    this.checkEnd();
  }

  private record(p: BrPlayer) {
    const wheel = p.veh >= 0 ? this.vehicles[p.veh].seats[0] : -1;
    const at = (wheel >= 0 ? this.players[wheel].at : p.at) || this.t;
    // nothing new from this player since the last tick
    if (p.histN && p.hist[((p.histN - 1) % HIST) * 6] >= at) return;
    const o = (p.histN % HIST) * 6;
    p.hist[o] = at;
    p.hist[o + 1] = p.x;
    p.hist[o + 2] = p.y;
    p.hist[o + 3] = p.z;
    p.hist[o + 4] = p.stance;
    p.hist[o + 5] = p.yaw;
    p.histN++;
  }

  private roofAt = new Float64Array(256).fill(-9);
  private roofOn = new Uint8Array(256);
  /** Something solid overhead? Looked up twice a second. */
  private roofed(p: BrPlayer): boolean {
    if (this.t - this.roofAt[p.idx & 255] > 0.5) {
      this.roofAt[p.idx & 255] = this.t;
      const y = p.y + HEIGHTS[p.stance] + 0.1;
      this.roofOn[p.idx & 255] = this.world.clear(p.x, y, p.z, p.x, y + 9, p.z) ? 0 : 1;
    }
    return !!this.roofOn[p.idx & 255];
  }
  /** Fists or a tool: whoever stands most squarely in front, as far as it reaches. */
  private punch(p: BrPlayer) {
    if (p.mode !== MODE.ground || p.knock || p.veh >= 0 || p.swim || (p.cur < 3 && p.guns[p.cur]) || this.t - p.lastShot < blow(p.mel).rate * 0.95) return;
    const B = blow(p.mel);
    p.lastShot = this.t;
    this.events.push({ k: 'pn', p: p.idx });
    let best: BrPlayer | null = null;
    let score = 0.55;
    for (const q of this.players) {
      if (q === p || q.team === p.team || q.mode !== MODE.ground || Math.abs(q.y - p.y) > 1.3) continue;
      const dx = q.x - p.x;
      const dz = q.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d > B.reach) continue;
      const k = (dx * -Math.sin(p.yaw) + dz * -Math.cos(p.yaw)) / Math.max(0.2, d);
      if (k > score && this.world.clear(p.x, p.y + 1.2, p.z, q.x, q.y + 1.0, q.z)) {
        score = k;
        best = q;
      }
    }
    if (!best) return;
    const done = this.damage(best, B.dmg, p.idx, null, false, p.x, p.z);
    this.events.push({ k: 'h', to: p.idx, dmg: Math.round(done), head: 0, kill: best.mode === (MODE.dead as number) ? 1 : 0, x: r2(best.x), y: r2(best.y + 1.3), z: r2(best.z) });
  }
  /** The mobile grocery pulls up at a roadside that stays dry for a while, loudspeaker on, good things on the tailboard. */
  private park() {
    const v = this.vehicles.find((q) => q.type === VEHICLES.length - 1 && q.y < -50);
    if (!v || !this.storm) return;
    const w = this.world;
    for (let i = 0; i < 80; i++) {
      const rd = w.roads[Math.floor(this.rng() * w.roads.length)];
      const n = rd.pts.length / 2;
      const k = 1 + Math.floor(this.rng() * (n - 3));
      const dx = rd.pts[k * 2 + 2] - rd.pts[k * 2];
      const dz = rd.pts[k * 2 + 3] - rd.pts[k * 2 + 1];
      const L = Math.hypot(dx, dz) || 1;
      const off = rd.width / 2 - 0.6;
      const x = rd.pts[k * 2] + (dz / L) * off;
      const z = rd.pts[k * 2 + 1] - (dx / L) * off;
      if (this.storm.dry(x, z) < 100 || w.heightAt(x, z) < 1.8 || !w.clear(x, w.heightAt(x, z) + 0.7, z, x, w.heightAt(x, z) + 6, z)) continue;
      if (this.vehicles.some((q) => q !== v && Math.hypot(q.x - x, q.z - z) < 9) || this.players.some((q) => !q.bot && q.mode === MODE.ground && Math.hypot(q.x - x, q.z - z) < 90)) continue;
      let tight = false;
      w.forBoxes(x - 3, z - 3, x + 3, z + 3, (b) => {
        if (w.box[b * 6 + 4] > w.heightAt(x, z) + 0.4 && w.box[b * 6 + 1] < w.heightAt(x, z) + 2.4) tight = true;
      });
      if (tight) continue;
      Object.assign(v, { x, z, y: w.heightAt(x, z), yaw: Math.atan2(-dx / L, -dz / L), still: 0, vx: 0, vz: 0, v: 0, flat: 0 });
      settle(w, v);
      this.vans.push(v);
      const put = (item: ItemId, m: number, a: number, b: number) => {
        const X = v.x + Math.cos(v.yaw) * a + Math.sin(v.yaw) * b;
        const Z = v.z - Math.sin(v.yaw) * a + Math.cos(v.yaw) * b;
        this.dropLoot(X, w.groundAt(X, Z, v.y + 1.2), Z, item, m, isGun(item) ? GUNS[item].mag : undefined, isGun(item) ? 4 : undefined);
      };
      const good: Array<[ItemId, number]> = [[this.rng() < 0.5 ? 'sn8' : this.rng() < 0.5 ? 'dm7' : 'hm7', 1], ['asn', 20], [this.rng() < 0.5 ? 'vest3' : 'helmet3', 1], ['firstaid', 2], ['coconut', 3], ['skewer', 4], [this.rng() < 0.5 ? 'scope8' : 'bag3', 1], ['a762', 60], ['supp', 1]];
      good.forEach(([it, m], q) => put(it, m, q < 5 ? -1.7 : 1.7, 2.6 - (q % 5) * 1.05));
      this.events.push({ k: 'van', id: v.id, x: r2(x), z: r2(z) });
      return;
    }
  }

  // ------------------------------------------------------------ bots
  private botStep(p: BrPlayer, dt: number) {
    const b = p.ai!;
    const w = this.world;
    const t = this.t;
    if (p.mode !== MODE.ground || (this.phase === 'sail' && p.veh >= 0)) return;
    if (p.knock) {
      p.stance = 2;
      return;
    }
    if (p.reviving >= 0) {
      p.stance = 1;
      p.vx = p.vz = 0;
      return;
    }
    const L = this.leader(p);
    if (p.veh >= 0) return p.seat === 0 ? this.botDrive(p, b, dt) : this.botRide(p, b, L, dt);
    b.think -= dt;
    if (b.think <= 0) {
      b.think = 0.22 + this.rng() * 0.16;
      if (this.horde) this.horde.mate(p, b);
      else this.botThink(p, b);
    }
    const tg = b.target >= 0 ? this.players[b.target] : null;
    let mx = 0;
    let mz = 0;
    let speed = SPEEDS.run;
    let wantYaw = p.yaw;
    let wantPitch = 0;
    const g = p.cur < 3 ? p.guns[p.cur] : null;
    // running from the storm one shoots back only at what stands in the way
    b.press = easeOff(b.press, dt);
    if (b.flee && b.cover) b.cover = null;
    const fighting = !!tg && !!g && t - b.seenAt < (b.cover && b.cs > 1 && tg.mode === MODE.ground ? 8 : 2.6) && !(b.flee && Math.hypot(b.lx - p.x, b.lz - p.z) > 20);
    if (g && g.mag === 0 && !p.reloadAt) this.reload(p);
    if (fighting && tg) {
      const vis = t - b.seenAt < 0.45;
      const s = GUNS[g!.id];
      const d = Math.hypot(b.lx - p.x, b.lz - p.z);
      const ft = d / s.vel;
      const ax = b.lx + (vis ? tg.vx * ft * b.skill : 0) + b.errX * d;
      const az = b.lz + (vis ? tg.vz * ft * b.skill : 0) + b.errX * d * 0.4;
      const ay = b.ly + HEIGHTS[tg.stance] * 0.62 + b.errY * d + 4.9 * ft * ft;
      const ey = p.y + EYES[p.stance];
      wantYaw = Math.atan2(-(ax - p.x), -(az - p.z));
      wantPitch = Math.atan2(ay - ey, d);
      const c = this.dig(p, b, d, vis, g!);
      if (c) {
        // --- from behind something
        const out = b.cs === 3 && !c.low;
        const gx = (out ? c.px : c.x) - p.x;
        const gz = (out ? c.pz : c.z) - p.z;
        const gd = Math.hypot(gx, gz);
        if (gd > 0.12) {
          mx = gx / gd;
          mz = gz / gd;
        }
        if (b.cs === 1) {
          const run = gd > 3.5 && (!vis || b.press > 0.45);
          speed = run ? SPEEDS.sprint * 0.95 : SPEEDS.run * 0.9;
          p.stance = 0;
          p.ads = false;
          if (run) {
            wantYaw = this.avoid(p, Math.atan2(-gx, -gz), gd);
            mx = -Math.sin(wantYaw);
            mz = -Math.cos(wantYaw);
          }
        } else {
          speed = Math.min(3.4, gd * 7);
          p.stance = b.cs === 2 && c.low ? 1 : 0;
          p.lean = b.cs === 3 ? c.side : 0;
          p.ads = b.cs === 3 && d > 12;
          // nobody there: let the eyes wander along the edge of what can be seen
          if (b.cs === 3 && t - b.seenAt > 1) wantYaw += Math.sin(t * 1.3 + p.idx) * 0.22;
        }
      } else {
        // --- caught in the open: planted for a burst at range, always moving close up
        if (t > b.strafeAt) {
          b.strafeAt = t + 0.6 + this.rng() * 1.2;
          b.strafe = this.rng() < (d > 22 ? 0.5 : 0.12) ? 0 : this.rng() < 0.5 ? -1 : 1;
          p.stance = d > 18 && !b.strafe && this.rng() < 0.8 ? 1 : 0;
          if (!this.field && ((d > 70 && this.rng() < 0.5) || (d > 35 && b.press > 0.6))) p.stance = 2;
        }
        const fx = -Math.sin(wantYaw);
        const fz = -Math.cos(wantYaw);
        const range = s.id === 'sg12' ? 10 : s.id === 'sm9' || s.id === 'sl9' ? 26 : 60;
        const push = this.horde ? (d < 9 ? -1 : 0) : d > range ? 0.55 : d < 6 ? -0.5 : 0;
        mx = -fz * b.strafe + fx * push;
        mz = fx * b.strafe + fz * push;
        speed = p.stance === 2 ? SPEEDS.prone : p.stance === 1 ? SPEEDS.crouch : SPEEDS.ads * 1.25;
        p.ads = d > 12;
      }
      if (p.hp < 45 && !vis && !b.flee && !b.cover) this.botHeal(p);
      const aim = Math.abs(angDiff(wantYaw, p.yaw)) < 0.09 + 0.6 / Math.max(4, d);
      if (vis && aim && b.cs !== 2 && t > b.sawAt && (!p.reloadAt || (g!.id === 'sg12' && g!.mag > 2)) && !p.useAt && t > b.burstAt && t - p.lastShot >= s.delay / 1000 + (s.auto ? 0 : 0.12 + (1 - b.skill) * 0.3)) {
        const er = (0.004 + (1 - b.skill) * 0.016) * (p.ads ? 1 : 1.7) * (1 + b.burst * 0.09) * (Math.hypot(tg.vx, tg.vz) > 3 ? 1.35 : 1) * (Math.hypot(p.vx, p.vz) > 2 ? 1.3 : 1) * shaky(b.press) * (p.armAt > t && p.calm < t ? 1.35 : 1) * this.wild(p, b, tg) + s.ads;
        const dirs: number[] = [];
        for (let i = 0; i < s.pellets; i++) {
          const sp = s.pellets > 1 ? s.ads : 0;
          const yw = p.yaw + (this.rng() + this.rng() - 1) * (er + sp);
          const pt = p.pitch + (this.rng() + this.rng() - 1) * (er + sp) * 0.8;
          dirs.push(-Math.sin(yw) * Math.cos(pt), Math.sin(pt), -Math.cos(yw) * Math.cos(pt));
        }
        this.fire(p, [p.x - Math.sin(p.yaw) * 0.35, ey, p.z - Math.cos(p.yaw) * 0.35], dirs);
        const soft = !tg.bot && this.opt.level !== 'hard';
        if (++b.burst > (soft ? 2 : d < 25 ? 10 : 4) + this.rng() * 4) {
          b.burst = 0;
          b.burstAt = t + (soft ? 0.55 : 0.25) + this.rng() * (0.9 - b.skill * 0.5);
        }
      }
    } else {
      p.ads = false;
      p.lean = 0;
      b.cover = null;
      b.cs = 0;
      if (p.stance !== 0) p.stance = 0;
      if ((p.hp < 60 || p.bleed || p.legAt > t + 6) && t - b.alert > 3 && !b.flee) this.botHeal(p);
      let n = b.path[0] ?? b.goal;
      let way = false;
      if (n && n === b.goal && !this.field && !this.horde) {
        // a long walk goes round the bay and the cliffs
        const far = Math.hypot(n.x - p.x, n.z - p.z);
        if (far > 60 && (!b.bound || Math.hypot(b.bound.x - n.x, b.bound.z - n.z) > 24 || t - b.laid > 45)) {
          b.trail = trail(w, p.x, p.z, n.x, n.z);
          b.bound = { x: n.x, z: n.z };
          b.laid = t;
        }
        if (far < 40) b.trail = [];
        while (b.trail.length && Math.hypot(b.trail[0].x - p.x, b.trail[0].z - p.z) < 9) b.trail.shift();
        if (b.trail.length && b.bound && Math.hypot(b.bound.x - n.x, b.bound.z - n.z) <= 24) {
          n = b.trail[0];
          way = true;
        }
      }
      if (n && !(p.useAt && p.useItem)) {
        const dx = n.x - p.x;
        const dz = n.z - p.z;
        const d = Math.hypot(dx, dz);
        // round the foot of a stair one has to go to the very corner
        if (!way && d < (b.path.length ? (b.exit || this.horde ? 0.38 : 0.7) : 2.2)) {
          if (b.path.length) b.path.shift();
          else b.goal = null;
          if (this.field && b.post && !b.path.length) b.post.until = t + 2 + this.rng() * 6;
        } else {
          let yaw = Math.atan2(-dx, -dz);
          if (b.heading && (b.stuck > 0.5 || t < b.hold)) yaw += b.heading;
          else if (!this.field && !this.horde) yaw = this.avoid(p, yaw, d);
          mx = -Math.sin(yaw);
          mz = -Math.cos(yaw);
          wantYaw = yaw;
          const far = way || (!!this.storm && this.storm.dry(p.x, p.z) < 25);
          speed = this.field ? (d > 5 && t - b.alert > 2 && p.idx % 3 ? SPEEDS.sprint * 0.94 : SPEEDS.run) : b.path.length ? SPEEDS.run : far || d > 40 ? SPEEDS.sprint * 0.93 : SPEEDS.run;
          if (b.exit && b.path.length) speed = Math.min(speed, 3.9);
        }
      }
      if (this.field && b.post && !b.path.length && t < b.post.until) {
        wantYaw = Math.atan2(-(b.post.x - p.x), -(b.post.z - p.z)) + Math.sin(t * 0.7 + p.idx) * 0.45;
        p.stance = p.idx % 2 ? 1 : 0;
      }
      if (b.hush && b.target < 0) {
        // down on one knee, ears pricked, looking where it came from
        if (t > b.hush.until || b.flee) b.hush = null;
        else {
          mx = mz = 0;
          p.stance = 1;
          wantYaw = Math.atan2(-(b.hush.x - p.x), -(b.hush.z - p.z)) + Math.sin(t * 1.1 + p.idx) * 0.35;
        }
      } else if (t - b.alert < 4 && b.target < 0) wantYaw += Math.sin(t * 2 + p.idx) * 0.8;
    }
    if (p.useAt) speed = Math.min(speed, 1.6);
    if (p.legAt > t) speed = Math.min(speed, WOUND.limp);
    const turn = (fighting ? 5 + b.skill * 7 : 6) * dt;
    p.yaw += clamp(angDiff(wantYaw, p.yaw), -turn, turn);
    p.pitch += clamp(wantPitch - p.pitch, -turn, turn);
    const ox = p.x;
    const oz = p.z;
    if (b.blind > t) {
      // stumbles about with a hand over the eyes
      const a = p.idx * 2.1 + Math.floor(t * 1.4) * 2.4;
      mx = Math.cos(a) * 0.6;
      mz = Math.sin(a) * 0.6;
      speed = 1.6;
    }
    for (const f of this.fires) {
      const d = Math.hypot(p.x - f.x, p.z - f.z);
      if (d > FIRE_R + 1.2 || Math.abs(p.y - f.y) > 2) continue;
      mx = (p.x - f.x) / (d || 1) || 1;
      mz = (p.z - f.z) / (d || 1);
      speed = SPEEDS.sprint;
    }
    const want = Math.hypot(mx, mz) > 0.1;
    // hop over low cover when progress stalls
    const hop = want && b.stuck > 0.25 && b.stuck < 0.6 && this.rng() < 0.12;
    stepMover(w, p, mx * 1, mz * 1, speed, hop, dt);
    pushFromVehicles(this.vehicles, p);
    if (p.y < -20) p.y = w.heightAt(p.x, p.z);
    this.fallCheck(p);
    const moved = Math.hypot(p.x - ox, p.z - oz) / dt;
    if (want && moved < speed * 0.3) {
      b.stuck += dt;
      if (b.stuck > 0.5 && (b.heading === 0 || (b.stuck > 1.5 && t - b.jamAt > 1 && !b.path.length))) {
        // along the obstacle, each time a little further and by the other side, until there is a way past
        b.tries = t - b.jamAt < 14 && !b.path.length ? Math.min(b.tries + 1, 6) : 0;
        if (!b.tries) b.side = this.rng() < 0.5 ? -1 : 1;
        else b.side = -b.side;
        b.jamAt = t;
        b.heading = b.side * (b.path.length ? 0.9 + this.rng() * 1.2 : Math.min(3, 1.25 + b.tries * 0.34 + this.rng() * 0.4)); // out of a corner only backwards helps
        b.hold = b.path.length ? 0 : t + 0.7 + b.tries * 1.2;
      }
      if (b.stuck > 4.5) {
        b.path = [];
        b.goal = null;
        b.lootGoal = 0;
        b.stuck = 0;
        b.heading = 0;
        b.bound = null;
        b.wander = t + 3;
      }
    } else {
      b.stuck = Math.max(0, b.stuck - dt * 0.8);
      if (b.stuck < 0.05 && t > b.hold) b.heading = 0;
    }
  }

  /**
   * Fighting from cover: run for it, wait, come out for a few shots, go down again. Loading and bandaging happen behind it, rounds
   * going past keep the head down longer, and somebody who has been down a few times without a target tries it from the side.
   */
  private dig(p: BrPlayer, b: BotBrain, d: number, vis: boolean, g: GunState): Cover | null {
    if (this.horde) return null;
    const t = this.t;
    const w = this.world;
    const foe = { x: b.lx, y: b.ly, z: b.lz };
    const drop = (again: number) => {
      b.cover = null;
      b.cs = 0;
      b.coverAt = t + again;
    };
    if (b.cover) {
      if (d < 6.5 && vis) drop(2);
      else if (t > b.coverOk) {
        // whoever it is has moved: does this still hide anything?
        b.coverOk = t + 0.6;
        const c = coverAt(w, b.cover.x, b.cover.y, b.cover.z, foe);
        if (c) b.cover = c;
        else drop(0);
      }
    }
    if (!b.cover && t > b.coverAt && d > 8) {
      b.coverAt = t + 1.1 + this.rng() * 1.3;
      const foes = [foe];
      for (const q of this.players) if (foes.length < 3 && q.ai !== b && q.team !== p.team && q.idx !== b.target && q.mode === MODE.ground && !q.knock && t - q.lastLoud < 4 && Math.hypot(q.x - p.x, q.z - p.z) < 90) foes.push({ x: q.x, y: q.y, z: q.z });
      const weak = p.hp < 45 || b.press > 0.7;
      const st = this.storm;
      b.cover = findCover(w, p, foes, clamp(d * 0.36, 4.5, this.field ? 11 : 19) * (weak ? 1.25 : 1), weak ? -5 : b.nerve * 9 - 1.5, this.rng, (x, z) => (st && !this.field ? st.dry(x, z) < 15 : false) || (this.field && (Math.abs(x - ARENA.x) > ARENA.hw - 0.6 || Math.abs(z - ARENA.z) > ARENA.hd - 0.6)));
      if (b.cover) {
        b.cs = 1;
        b.cu = t + 4;
        b.cyc = 0;
        b.coverOk = t + 0.6;
      }
    }
    const c = b.cover;
    if (!c) return null;
    const low = g.mag < GUNS[g.id].mag * 0.45 && (p.inv[GUNS[g.id].ammo] ?? 0) > 0;
    const quick = this.field ? 0.55 : 1;
    const down = (sec: number) => {
      b.cs = 2;
      b.cu = t + (sec + b.press * 1.7) * quick;
    };
    if (b.cs === 1) {
      if (Math.hypot(c.x - p.x, c.z - p.z) < 0.45) down(p.hp < 60 || low ? 0.9 : 0.2 + this.rng() * 0.6);
      else if (t > b.cu) {
        drop(1.5);
        return null;
      }
    } else if (b.cs === 2) {
      if (!p.reloadAt && !p.useAt) {
        if (low) this.reload(p);
        else if (p.hp < 72 || p.bleed) this.botHeal(p);
      }
      if (t > b.cu && !p.reloadAt && !p.useAt) {
        b.cyc++;
        if (this.field && b.cyc > 1 + b.nerve * 2 && p.hp > 40) {
          // a duel over the whole field leads nowhere: on to the next position
          b.seenAt = Math.min(b.seenAt, t - 2.7);
          b.target = -1;
          b.post = null;
          b.path = [];
          b.coverAt = t + 3 + this.rng() * 2;
          b.cover = null;
          b.cs = 0;
          return null;
        }
        const mate = this.players.some((q) => q !== p && q.team === p.team && q.ai && q.ai.target === b.target && q.ai.cs > 1);
        // dug in on both sides: go round, one at a time, while the others keep the head down over there
        if (d < 110 && b.cyc > (mate && b.nerve > 0.35 ? 2 : 4) && t - b.seenAt > (mate ? 1.5 : 3) && b.nerve > 0.25 && p.hp > 55 && b.press < 0.5) {
          const s = this.rng() < 0.5 ? -1 : 1;
          const a = Math.atan2(p.x - b.lx, p.z - b.lz) + s * (0.9 + this.rng() * 0.6);
          const R = clamp(d * 0.75, 9, 45);
          b.round = { ...this.dry(b.lx + Math.sin(a) * R, b.lz + Math.cos(a) * R), until: t + 14 };
          b.seenAt = Math.min(b.seenAt, t - 2.7);
          drop(1);
          return null;
        }
        b.cs = 3;
        b.cu = t + 1.2 + this.rng() * 1.5 + b.nerve * 0.7;
        b.burst = 0;
        b.sawAt = Math.max(b.sawAt, t + 0.2 + (1 - b.skill) * 0.3);
      }
    } else if (g.mag === 0 || t - p.hurtAt < 0.12 || b.press > 0.72 + b.nerve * 0.25) down(0.7 + this.rng() * 0.8 + (p.hp < 50 ? 1 : 0));
    else if (t > b.cu) down(0.5 + this.rng() * (1.5 - b.nerve * 0.7));
    return c;
  }

  /** Feel ahead with three short rays and turn toward the open side. */
  private avoid(p: BrPlayer, yaw: number, d: number): number {
    const w = this.world;
    const y = p.y + 0.75;
    const L = Math.min(d, 3.4);
    const f = (a: number) => {
      const h = w.raycast(p.x, y, p.z, -Math.sin(yaw + a), 0, -Math.cos(yaw + a), L, undefined, true);
      const x = p.x - Math.sin(yaw + a) * L;
      const z = p.z - Math.cos(yaw + a) * L;
      return (h ? h.t : L) * (w.heightAt(x, z) < -0.7 ? 0.3 : 1);
    };
    const c = f(0);
    if (c > L * 0.96) return yaw;
    let best = c + 0.3;
    let out = 0;
    for (const a of [0.45, -0.45, 0.95, -0.95, 1.5, -1.5]) {
      const v = f(a) - Math.abs(a) * 0.35 + (Math.sign(a) === (p.idx % 2 ? 1 : -1) ? 0.08 : 0);
      if (v > best) {
        best = v;
        out = a;
      }
    }
    return yaw + out;
  }

  private botHeal(p: BrPlayer) {
    if (p.useAt) return;
    if (p.hp >= 50 && (p.bleed || p.legAt > this.t + 6) && p.inv.gauze) return this.use(p, 'gauze');
    if (p.hp < 50 && p.inv.firstaid) this.use(p, 'firstaid');
    else if (p.hp < 78 && p.inv.gauze) this.use(p, 'gauze');
    else if (p.hp < 88 && p.boost < 5 && p.inv.skewer) this.use(p, 'skewer');
    else if (p.hp < 92 && p.boost < 5 && p.inv.coconut) this.use(p, 'coconut');
    else if (p.inv.tape && p.vest && p.vestDur < VEST_DUR[p.vest] - MEND) this.use(p, 'tape');
  }

  /** Where to run: of a few dry places the one that gets a runner wet the shortest, the way there included. */
  private refuge(x: number, z: number, last: boolean): { x: number; z: number } {
    const st = this.storm!;
    let best = { x, z };
    let bv = 1e9;
    for (const rounds of last ? [2] : [2, 2, 1, 1]) {
      const h = this.dry(...xz(st.haven(x, z, rounds, this.rng)));
      const d = Math.hypot(h.x - x, h.z - z);
      let wet = d / 400 + (rounds === 1 ? 0.6 : 0);
      for (let s = 40; s < d; s += 40) if (st.dry(x + ((h.x - x) * s) / d, z + ((h.z - z) * s) / d) < s / 5) wet += 1;
      if (wet < bv) {
        bv = wet;
        best = h;
      }
    }
    return best;
  }
  /** With somewhere to be and four walls around: first the way out of the door. */
  private leaving(p: BrPlayer, b: BotBrain) {
    if (b.exit && b.path.length) return;
    if (b.exit) b.outAt = this.t + 9;
    b.exit = false;
    const g = b.goal;
    // just came out, or stands behind the house under the open sky
    if (!g || this.t < b.outAt || !this.world.raycast(p.x, p.y + 1.7, p.z, 0, 1, 0, 9, undefined, true)) return;
    const house = this.out.inside(p.x, p.y, p.z);
    if (!house || (Math.abs(g.x - house.x) < house.hw + 1 && Math.abs(g.z - house.z) < house.hd + 1)) return;
    const r = this.out.path(house, p.x, p.y, p.z, g);
    if (!r?.length) return;
    b.path = r;
    b.exit = true;
  }
  private botThink(p: BrPlayer, b: BotBrain) {
    const w = this.world;
    const t = this.t;
    if (b.blind > t) {
      b.target = -1;
      return;
    }
    const z = this.zone;
    const st = this.storm;
    const dry = st && !this.field ? st.dry(p.x, p.z) : 1e6;
    const last = z.phase >= ROUNDS.length;
    // the water is at the door: no looting, no chasing, no bandaging until the ground is dry
    if (dry < 120 && !last && t > b.needAt) {
      // how long the way to dry ground takes from here
      b.needAt = t + 4 + this.rng() * 2;
      const h = this.refuge(p.x, p.z, last);
      b.need = Math.hypot(h.x - p.x, h.z - p.z) / 5.6 + 7;
    }
    b.flee = dry < (last ? 9 : clamp(b.need, 22, 80));
    // --- pick the best gun for the moment
    const rank = (g: GunState | null) => (g ? (g.mag > 0 || (p.inv[GUNS[g.id].ammo] || 0) > 0 ? GUNS[g.id].tier * 10 + (GUNS[g.id].slot === 2 ? -15 : 5) : 0) : -1);
    let bi = 3;
    let bv = 0;
    for (let i = 0; i < 3; i++) {
      const v = rank(p.guns[i as 0]);
      if (v > bv) {
        bv = v;
        bi = i;
      }
    }
    if (bi !== p.cur && !p.reloadAt) p.cur = bi;
    // --- senses
    const armed = p.cur < 3;
    const ey = p.y + EYES[p.stance];
    let bestS = 0;
    let bestI = -1;
    // opening minutes are for looting: bots only pick close fights
    const early = this.field ? 1 : clamp((t - this.startAt - 75) / 240, 0, 1);
    const see = lerp(38, 130 + b.skill * 170, early) * this.sight;
    const botSee = 0.72 * (0.3 + 0.7 * Math.min(1, this.botDuel() / 0.17));
    for (const q of this.players) {
      if (q.idx === p.idx || q.team === p.team || q.mode !== MODE.ground) continue;
      if (!q.bot && p.lastHitBy !== q.idx && this.unarmedArrival(q)) continue;
      const dx = q.x - p.x;
      const dz = q.z - p.z;
      const d = Math.hypot(dx, dz);
      // the eye goes back to where it last saw somebody
      const v = q.veil + (b.target === q.idx && t - b.seenAt < 4 ? (1 - q.veil) * 0.35 : 0);
      if (d > Math.max(7, see * v * (q.bot ? botSee : 1)) && t - q.lastShot > 0.8) continue;
      const ang = Math.abs(angDiff(Math.atan2(-dx, -dz), p.yaw));
      const heard = t - q.lastLoud < 1.5 || (t - q.lastShot < 1.5 && d < 45) || (d < 14 && Math.hypot(q.vx, q.vz) > 3.6);
      if (ang > 1.05 && !heard && !(b.target === q.idx && t - b.seenAt < 3) && d > 4) continue;
      // chance to notice falls with distance unless already tracking
      // near the end of what the eye can do it takes a while, less so when something runs across the view
      if (b.target !== q.idx && !heard && d > 9 && this.rng() > (0.3 + b.skill * 0.6) * (1.3 - 1.15 * Math.min(1, d / Math.max(20, see * v))) + Math.max(0, 0.5 - d / 60) + Math.min(0.2, Math.hypot(q.vx, q.vz) * 0.03)) continue;
      const hy = q.y + HEIGHTS[q.stance] * 0.8;
      if (!w.clear(p.x, ey, p.z, q.x, hy, q.z) || this.smokeBlocks(p.x, ey, p.z, q.x, hy, q.z)) continue;
      const s = (1 / (d + 12)) * (q.knock ? 0.12 : 1) * (b.target === q.idx ? 1.6 : 1) * (p.lastHitBy === q.idx ? 1.5 : 1);
      if (s > bestS) {
        bestS = s;
        bestI = q.idx;
      }
    }
    if (bestI >= 0) {
      const q = this.players[bestI];
      if (b.target !== bestI || t - b.seenAt > 2) {
        const d = Math.hypot(q.x - p.x, q.z - p.z);
        b.sawAt = t + 0.28 + (1 - b.skill) * 0.75 + d / 500 + (q.bot ? 0 : FAIR[this.opt.level].react);
        b.burst = 0;
        b.lockAt = b.sawAt;
      }
      b.target = bestI;
      b.seenAt = t;
      b.lx = q.x;
      b.ly = q.y;
      b.lz = q.z;
      const k = (1 - b.skill) * 0.012 + 0.0025;
      b.errX = (this.rng() - 0.5) * 2 * k;
      b.errY = (this.rng() - 0.5) * 1.4 * k;
      // cook a grenade at holed-up enemies
      if (armed && (p.inv.frag || p.inv.fire) && this.rng() < 0.02 + b.skill * 0.03) {
        const d = Math.hypot(q.x - p.x, q.z - p.z);
        if (d > 12 && d < 34) this.botNade(p, q.x, q.y, q.z, d);
      }
      if (!armed && Math.hypot(q.x - p.x, q.z - p.z) < 60) {
        // unarmed: run for the nearest gun instead of standing around
        b.target = -1;
      }
    } else if (b.target >= 0 && t - b.seenAt > 2.6) {
      const tg = this.players[b.target];
      if (b.round && (t > b.round.until || Math.hypot(b.round.x - p.x, b.round.z - p.z) < 3 || b.flee)) b.round = null;
      if (b.cover && b.cs > 1 && tg.mode === MODE.ground && t - b.seenAt < 8) return;
      if (armed && !b.flee && tg.mode !== MODE.dead && (t - b.seenAt < 9 || b.round) && p.hp > 40) {
        const to = b.round ?? { x: b.lx, z: b.lz };
        if (!b.goal || Math.hypot(b.goal.x - to.x, b.goal.z - to.z) > 6) {
          b.path = [];
          b.goal = { x: to.x, z: to.z };
        }
      } else b.target = -1;
    }
    if (b.target < 0) for (const n of this.noise) {
      if (n.p === p.idx) continue;
      const d = Math.hypot(n.x - p.x, n.z - p.z);
      if (d < n.r * (0.3 + 0.7 * early) && t - n.t < 0.6) {
        b.alert = t;
        if (armed && !b.flee && !b.hush && !b.path.length && d < 95 && t > b.hushAt && dry > 60 && p.veh < 0 && this.rng() < 0.3) {
          b.hushAt = t + 20 + this.rng() * 25;
          b.hush = { x: n.x, z: n.z, until: t + 1.6 + this.rng() * 3 };
        }
        if (armed && !b.flee && d < 150 && early > 0.6 && this.rng() < 0.05 + b.skill * 0.1 && !b.path.length) b.goal = { x: n.x + (this.rng() - 0.5) * 24, z: n.z + (this.rng() - 0.5) * 24 };
      }
    }
    if (this.field) {
      if (b.target < 0 || t - b.seenAt > 2.6) this.fieldThink(p, b);
      return;
    }
    // --- grab what is within reach
    let grabbed = false;
    this.lootNear(p.x, p.z, 2.6, (l) => {
      if (!grabbed && Math.abs(l.y - p.y) < 1.6 && this.wants(p, l.item)) {
        grabbed = this.pick(p, l.id);
        b.looted++;
      }
    });
    if (grabbed && !b.flee) return;
    if (!b.flee && b.target >= 0 && t - b.seenAt < 2.6) return;
    // a friend on the ground is worth a stop only right here, and only before the rain
    const near = b.flee && dry > 0 && this.players.some((q) => q !== p && q.team === p.team && q.knock && q.mode === MODE.ground && Math.hypot(q.x - p.x, q.z - p.z) < 9);
    if ((!b.flee || near) && this.squadThink(p, b)) return;
    const lead = this.leader(p);
    const tied = !!lead && lead.mode === MODE.ground && Math.hypot(lead.x - p.x, lead.z - p.z) < 60;
    // --- away from the storm first
    if (dry < (last ? 34 : 84 + (p.idx % 5) * 9) && !(tied && lead && !lead.bot)) {
      const safe = b.goal && st!.dry(b.goal.x, b.goal.z) > (last ? dry + 8 : 100);
      if (safe) {
        this.leaving(p, b);
        return;
      }
      const h = this.refuge(p.x, p.z, last);
      if (!last && b.car < 0 && !lead && t > b.noCar && Math.hypot(h.x - p.x, h.z - p.z) > 220 && this.findCar(p, b, 90)) return;
      if (b.car < 0) {
        if (!b.exit) b.path = b.path.length > 2 ? [] : b.path;
        b.goal = h;
        b.lootGoal = 0;
        this.leaving(p, b);
        return;
      }
    }
    if (b.car >= 0) {
      const v = this.vehicles[b.car];
      if (v.dead || v.seats[0] >= 0 || t > b.noCar) this.leaveCar(b);
      else if (vehicleDistance(v, p.x, p.z) < 2.4) {
        this.enter(p, v.id);
        if (p.veh >= 0) {
          let end = st ? st.haven(v.x, v.z, 2, this.rng) : { x: p.x, z: p.z };
          if (z.phase === 0 && !z.soon && z.t > 40) {
            // early on, head for a place with loot instead
            const c = w.pois.filter((q) => !q.isle && q.id !== 'mangrove' && Math.hypot(q.x - v.x, q.z - v.z) > 260 && (!st || st.dry(q.x, q.z) > 200));
            const q = c[Math.floor(this.rng() * c.length)];
            if (q) end = { x: q.x, z: q.z };
          }
          b.route = roadRoute(w, v.x, v.z, end.x, end.z);
          b.path = [];
          b.goal = null;
          b.jams = 0;
          b.jam = 0;
          b.rev = 0;
          b.drive = { gas: 0, steer: 0, brake: false };
        } else this.leaveCar(b);
        return;
      } else if (!b.goal) b.goal = { x: v.x + Math.cos(v.yaw) * 1.4, z: v.z - Math.sin(v.yaw) * 1.4 };
    }
    if (b.goal && !b.path.length) this.leaving(p, b);
    if (b.goal || b.path.length) return;
    if (b.noCar === 0 && !lead && this.findCar(p, b, 190)) return;
    // --- loot run
    const poor = !p.guns[0] || !p.guns[1] || p.vest < 2 || (p.inv[GUNS[(p.guns[0] ?? { id: 'ac5' }).id].ammo] || 0) < 60;
    if (p.idx % 4 === 0 && !lead && armed && z.phase < 3 && dry < 240 && t > b.noCar && this.rng() < 0.25 && this.findCar(p, b, 170)) return;
    if (poor && t > b.wander) {
      let bd = 1e9;
      let bt: Loot | null = null;
      this.lootNear(p.x, p.z, 16, (l) => {
        if (Math.abs(l.y - p.y) > 1.2 || !this.wants(p, l.item)) return;
        const d = Math.hypot(l.x - p.x, l.z - p.z) * (isGun(l.item) && !armed ? 0.3 : 1);
        if (d < bd && l.id !== b.lootGoal && w.clear(p.x, p.y + 0.7, p.z, l.x, l.y + 0.7, l.z)) {
          bd = d;
          bt = l;
        }
      });
      if (bt) {
        const l = bt as Loot;
        b.path = [{ x: l.x, z: l.z }];
        b.lootGoal = l.id;
        return;
      }
      // otherwise walk into the next building that still has something
      let best: { d: number; i: number } | null = null;
      for (let i = 0; i < w.doors.length; i++) {
        const D = w.doors[i];
        const d = Math.hypot(D.ox - p.x, D.oz - p.z);
        if (d > 170 || (lead && Math.hypot(D.ox - lead.x, D.oz - lead.z) > 48) || (st && st.dry(D.ox, D.oz) < 40)) continue;
        const has = D.spots.some((k) => {
          const s = w.lootSpots[k];
          let f = false;
          this.lootNear(s.x, s.z, 1.2, () => (f = true));
          return f;
        });
        if (!has) continue;
        const sc = d * (0.7 + this.rng() * 0.8);
        if (!best || sc < best.d) best = { d: sc, i };
      }
      if (best) {
        const D = w.doors[best.i];
        const sp = D.spots.map((k) => w.lootSpots[k]).sort((a, c) => Math.hypot(a.x - D.ix, a.z - D.iz) - Math.hypot(c.x - D.ix, c.z - D.iz)).slice(0, 3);
        this.scavenge(p);
        b.path = [{ x: D.ox, z: D.oz }, { x: D.ix, z: D.iz }, ...sp.map((s) => ({ x: s.x, z: s.z })), { x: D.ix, z: D.iz }, { x: D.ox, z: D.oz }];
        // bots never stay empty-handed: after two houses they come out with something
        if (!armed && ++b.wander && t - this.startAt > 75) {
          p.guns[0] = { id: this.rng() < 0.5 ? 'ac7' : this.rng() < 0.5 ? 'sm9' : 'ac5', mag: 30, scope: 0 };
          p.inv[GUNS[p.guns[0].id].ammo] = 60;
          p.cur = 0;
        }
        return;
      }
    }
    if (tied && lead) {
      // nothing left to pick up: keep station near the leader
      if (this.rng() < 0.2) b.goal = this.dry(lead.x + (this.rng() - 0.5) * 16, lead.z + (this.rng() - 0.5) * 16);
      return;
    }
    // --- a free truck nearby beats walking
    if (dry < 300 && !last && t > b.noCar && armed && this.findCar(p, b, p.idx % 4 === 0 ? 190 : 100)) return;
    // --- otherwise wander, and drift towards ground that stays open longer
    if (last) {
      const h = st!.haven(p.x, p.z, 1, this.rng);
      b.goal = this.dry(h.x, h.z);
      return;
    }
    if (z.phase > 0 && dry < 170 && this.rng() < 0.5) {
      b.goal = this.dry(...xz(st!.haven(p.x, p.z, 3, this.rng)));
      return;
    }
    const a = this.rng() * 6.28;
    const g = this.dry(p.x + Math.cos(a) * (40 + this.rng() * 60), p.z + Math.sin(a) * (40 + this.rng() * 60));
    b.goal = st && st.dry(g.x, g.z) < 40 ? this.dry(...xz(st.haven(p.x, p.z, 2, this.rng))) : g;
  }
  /** Bots only see part of a building's loot; this stands in for the cupboards and upper floors they skip. */
  private scavenge(p: BrPlayer) {
    const m = (this.t - this.startAt) / 60;
    if (m < 0.7) return;
    const lv = (cap: number) => Math.min(cap, 1 + (this.rng() < m * 0.13 ? 1 : 0) + (m > 5 && this.rng() < 0.12 ? 1 : 0));
    const up = (k: 'vest' | 'helmet' | 'bag') => {
      const l = lv(3);
      if (this.rng() > 0.42 || p[k] >= l) return;
      p[k] = l;
      if (k === 'vest') p.vestDur = VEST_DUR[l];
      if (k === 'helmet') p.helmetDur = HELM_DUR[l];
    };
    up('vest');
    up('helmet');
    up('bag');
    if (this.rng() < 0.5) p.inv.gauze = Math.min(8, (p.inv.gauze || 0) + 2);
    if (this.rng() < 0.16) p.inv.frag = Math.min(2, (p.inv.frag || 0) + 1);
    if (this.rng() < 0.2) p.inv.skewer = Math.min(3, (p.inv.skewer || 0) + 1);
    for (const g of p.guns) if (g) {
      p.inv[GUNS[g.id].ammo] = Math.min(150, (p.inv[GUNS[g.id].ammo] || 0) + 30);
      if (!g.scope && GUNS[g.id].scopeMax >= 2 && this.rng() < 0.18) g.scope = GUNS[g.id].scopeMax >= 4 && this.rng() < 0.4 ? 4 : 2;
      for (const a of ATT_IDS) if (fits(g.id, a) && !rival(a, g.att ?? 0) && this.rng() < (a === 'supp' ? 0.03 : 0.08)) g.att = (g.att ?? 0) | ATT[a];
    }
  }
  /** Squad duties: pick up the fallen, then stay with the leader. Returns true when it decided what to do. */
  private squadThink(p: BrPlayer, b: BotBrain): boolean {
    const L = this.leader(p);
    if ((this.opt.squad ?? 1) < 2) return false;
    let hurt: BrPlayer | null = null;
    let hd = 70;
    for (const q of this.players) if (q !== p && q.team === p.team && q.knock && q.mode === MODE.ground && !this.players.some((o) => o !== p && o.reviving === q.idx)) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < hd) {
        hd = d;
        hurt = q;
      }
    }
    if (hurt && this.t - b.seenAt > 1.6) {
      if (hd < 1.9) {
        this.revive(p, hurt.idx);
        b.path = [];
        b.goal = null;
      } else {
        b.path = [];
        b.goal = { x: hurt.x, z: hurt.z };
        if (hd < 3) b.path = [{ x: hurt.x, z: hurt.z }];
      }
      return true;
    }
    if (b.order) {
      if (this.t > b.order.until) b.order = null;
      else if (this.t - b.seenAt > 2) {
        if (Math.hypot(b.order.x - p.x, b.order.z - p.z) > 2.2) {
          b.path = [];
          b.goal = { x: b.order.x, z: b.order.z };
          b.lootGoal = 0;
          return true;
        }
        // arrived: hold the spot, look around and loot what is in reach
        b.order.until = Math.min(b.order.until, this.t + 14);
        return false;
      }
    }
    if (!L || L.mode !== MODE.ground) return false;
    const d = Math.hypot(L.x - p.x, L.z - p.z);
    if (L.veh >= 0) {
      const v = this.vehicles[L.veh];
      if (vehicleDistance(v, p.x, p.z) < 2.4 && Math.abs(v.v) < 3) this.enter(p, v.id);
      else if (d < 90) {
        b.path = [];
        b.goal = { x: v.x + Math.cos(v.yaw) * 1.5, z: v.z - Math.sin(v.yaw) * 1.5 };
      }
      if (d < 90 || p.veh >= 0) return true;
    }
    const slack = this.t < b.close ? 7 : b.path.length ? 46 : 20;
    if (d > slack) {
      const a = p.idx * 2.4 + Math.floor(this.t / 9);
      const r = 3.5 + (p.idx % 3) * 2;
      b.path = [];
      b.goal = this.dry(L.x + Math.cos(a) * r, L.z + Math.sin(a) * r);
      b.lootGoal = 0;
      return true;
    }
    return false;
  }
  private botRide(p: BrPlayer, b: BotBrain, L: BrPlayer | null, dt: number) {
    const v = this.vehicles[p.veh];
    if (!L || L.veh !== p.veh || v.hp < VEHICLES[v.type].hp * 0.18) {
      if (Math.abs(v.v) < 7) this.exit(p);
      return;
    }
    b.think -= dt;
    if (b.think <= 0) {
      b.think = 0.25 + this.rng() * 0.15;
      this.botThink(p, b);
    }
    const g = p.cur < 3 ? p.guns[p.cur] : null;
    if (g && g.mag === 0 && !p.reloadAt) this.reload(p);
    const tg = b.target >= 0 ? this.players[b.target] : null;
    if (this.busySeat(p) || !g || !tg || this.t - b.seenAt > 1.2) {
      p.yaw += clamp(angDiff(v.yaw + (p.seat % 2 ? 0.7 : -0.7), p.yaw), -3 * dt, 3 * dt);
      p.pitch *= 0.9;
      return;
    }
    this.aimAndFire(p, b, tg, g, dt);
  }
  private aimAndFire(p: BrPlayer, b: BotBrain, tg: BrPlayer, g: GunState, dt: number) {
    const s = GUNS[g.id];
    const ey = p.y + EYES[p.stance];
    const d = Math.hypot(b.lx - p.x, b.lz - p.z);
    const wantYaw = Math.atan2(-(b.lx - p.x), -(b.lz - p.z));
    const wantPitch = Math.atan2(b.ly + HEIGHTS[tg.stance] * 0.62 - ey, d);
    const turn = (5 + b.skill * 7) * dt;
    p.yaw += clamp(angDiff(wantYaw, p.yaw), -turn, turn);
    p.pitch += clamp(wantPitch - p.pitch, -turn, turn);
    if (Math.abs(angDiff(wantYaw, p.yaw)) > 0.12 || this.t < b.sawAt || p.reloadAt || p.useAt || this.t < b.burstAt || this.t - p.lastShot < s.delay / 1000 + (s.auto ? 0 : 0.2)) return;
    const er = (0.012 + (1 - b.skill) * 0.025) * this.wild(p, b, tg) + s.ads;
    const dirs: number[] = [];
    for (let i = 0; i < s.pellets; i++) {
      const yw = p.yaw + (this.rng() + this.rng() - 1) * er;
      const pt = p.pitch + (this.rng() + this.rng() - 1) * er * 0.8;
      dirs.push(-Math.sin(yw) * Math.cos(pt), Math.sin(pt), -Math.cos(yw) * Math.cos(pt));
    }
    this.fire(p, [p.x, ey, p.z], dirs);
    if (++b.burst > 5) {
      b.burst = 0;
      b.burstAt = this.t + 0.5 + this.rng() * 0.7;
    }
  }
  private leaveCar(b: BotBrain) {
    b.car = -1;
    b.goal = null;
    b.path = [];
    b.route = [];
    b.drive = null;
    b.noCar = this.t + 50;
  }
  private findCar(p: BrPlayer, b: BotBrain, range: number): boolean {
    let best: Vehicle | null = null;
    let bd = range;
    for (const v of this.vehicles) {
      if (v.dead || VEHICLES[v.type].boat || v.seats[0] >= 0 || Math.abs(v.v) > 1 || v.hp < 300 || v.flat) continue;
      const d = Math.hypot(v.x - p.x, v.z - p.z);
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
    if (!best) {
      b.noCar = this.t + 15;
      return false;
    }
    b.car = best.id;
    b.noCar = this.t + 45;
    b.path = [];
    b.goal = { x: best.x + Math.cos(best.yaw) * 1.4, z: best.z - Math.sin(best.yaw) * 1.4 };
    return true;
  }
  private botDrive(p: BrPlayer, b: BotBrain, dt: number) {
    const v = this.vehicles[p.veh];
    const d = (b.drive ??= { gas: 0, steer: 0, brake: false });
    const sp = Math.abs(v.v);
    while (b.route.length && Math.hypot(b.route[0].x - v.x, b.route[0].z - v.z) < 6 + sp * 0.38) b.route.shift();
    const n = b.route[0];
    const bail = !n || v.hp < VEHICLES[v.type].hp * 0.24 || (v.flat & (v.flat - 1)) !== 0 || b.jams > 3 || p.seat !== 0;
    p.yaw = v.yaw;
    p.pitch = 0;
    if (bail) {
      d.gas = 0;
      d.steer = 0;
      d.brake = true;
      if (sp < 2.5) {
        this.exit(p);
        this.leaveCar(b);
      }
      return;
    }
    d.brake = false;
    const want = Math.atan2(-(n.x - v.x), -(n.z - v.z));
    let a = angDiff(want, v.yaw);
    const n2 = b.route[2] ?? n;
    const bend = Math.abs(angDiff(Math.atan2(-(n2.x - v.x), -(n2.z - v.z)), v.yaw));
    if (this.t < b.rev) {
      d.gas = -0.8;
      d.steer = clamp(a * 2, -1, 1);
      return;
    }
    // look for something solid in the lane and lean around it
    const L = 6 + sp * 0.75;
    const f = (o: number) => {
      const y = v.yaw + o;
      const h = this.world.raycast(v.x - Math.sin(v.yaw) * 1.6, v.y + 0.75, v.z - Math.cos(v.yaw) * 1.6, -Math.sin(y), Math.sin(v.pitch), -Math.cos(y), L, undefined, true);
      return h ? h.t : L;
    };
    const ahead = Math.min(f(a * 0.5), f(0.09), f(-0.09));
    if (ahead < L * 0.95) {
      const l = Math.min(f(0.3), f(0.42));
      const r = Math.min(f(-0.3), f(-0.42));
      a += (l > r ? 0.55 : -0.55) * clamp(1.3 - ahead / L, 0.3, 1);
    }
    const goal = Math.min(19 + b.skill * 5, 6 + 15 * Math.max(0, 1 - Math.max(Math.abs(a), bend) / 0.9) + (ahead / L) * 4);
    d.steer = clamp(-a * 2.3, -1, 1);
    d.gas = clamp((goal - v.v) / 3, -0.9, 1);
    if (sp < 0.8) b.jam += dt;
    else b.jam = Math.max(0, b.jam - dt);
    if (b.jam > 1.4) {
      b.jam = 0;
      b.jams++;
      b.rev = this.t + 1.5;
    }
  }
  /** The closest ground a person can stand on. */
  private dry(x: number, z: number) {
    const w = this.world;
    for (let i = 0; i < 60; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i) * 9;
      const X = clamp(x + Math.cos(a) * r, -1000, 1000);
      const Z = clamp(z + Math.sin(a) * r, -1000, 1000);
      if (w.heightAt(X, Z) > 1.1) return { x: X, z: Z };
    }
    const c = DISTRICTS[districtAt(x, z)];
    return { x: c.x, z: c.z };
  }
  private botNade(p: BrPlayer, x: number, y: number, z: number, d: number) {
    const T = clamp(d / 14, 0.8, 1.9);
    const vy = (y - p.y - 1.2 + 4.9 * T * T) / T;
    const kind = p.inv.fire && (!p.inv.frag || this.rng() < 0.5) ? 2 : 0;
    this.take(p, THROWN[kind], 1);
    this.throwNade(p, kind, [(x - p.x) / T, clamp(vy, 2, 13), (z - p.z) / T]);
  }
  wants(p: BrPlayer, i: ItemId): boolean {
    if (isGun(i)) {
      if (GUNS[i].slot === 2) return !p.guns[2] && !p.guns[0];
      if (!p.guns[0] || !p.guns[1]) return !(p.guns[0]?.id === i);
      return GUNS[i].tier > GUNS[p.guns[p.cur === 1 ? 1 : 0]!.id].tier;
    }
    if (isMelee(i)) return !p.mel;
    const m = /^(vest|helmet|bag)(\d)$/.exec(i);
    if (m) return p[m[1] as 'vest'] < Number(m[2]);
    const cap = BAG_CAP[p.bag] - this.load(p);
    if (cap < ITEMS[i].w) return false;
    if (/^a(\d|sn)/.test(i)) return p.guns.some((g) => g && GUNS[g.id].ammo === i) && (p.inv[i] || 0) < 150;
    if (i.startsWith('scope')) return p.guns.some((g) => g && g.scope < Number(i.slice(5)) && GUNS[g.id].scopeMax >= Number(i.slice(5)));
    if (isAtt(i)) return p.guns.some((g) => g && fits(g.id, i) && !((g.att ?? 0) & ATT[i]) && !rival(i, g.att ?? 0));
    return (p.inv[i] || 0) < (i === 'gauze' ? 9 : 3);
  }

  // ------------------------------------------------------------ replication
  me(p: BrPlayer): MeState {
    return {
      hp: Math.round(p.hp * 10) / 10, boost: Math.round(p.boost), ml: p.mel ? itemIndex(p.mel) : -1, cm: Math.max(0, Math.round((p.calm - this.t) * 10) / 10), vest: p.vest, vd: Math.round(p.vestDur), helmet: p.helmet, hd: Math.round(p.helmetDur), bag: p.bag, cur: p.cur,
      guns: p.guns.map((g) => (g ? [itemIndex(g.id), g.mag, g.scope, g.att ?? 0] : null)), inv: (Object.keys(p.inv) as ItemId[]).map((k) => [itemIndex(k), p.inv[k]!]),
      rl: p.reloadAt ? Math.max(0, p.reloadAt - this.t) : 0, use: p.reviving >= 0 ? Math.max(0.01, p.reviveAt - this.t) : p.useAt ? Math.max(0, p.useAt - this.t) : 0, useItem: p.reviving >= 0 ? -2 : p.useItem ? itemIndex(p.useItem) : -1, kills: p.kills, mode: p.mode, load: Math.round(this.load(p)), dmg: Math.round(p.dmgDone), veh: p.veh, seat: p.seat, bl: p.knock ? 0 : p.bleed, lg: Math.max(0, Math.round((p.legAt - this.t) * 10) / 10), ar: Math.max(0, Math.round((p.armAt - this.t) * 10) / 10), kn: p.knock ? 1 : 0, rv: this.revivedIn(p),
    };
  }
  private revivedIn(p: BrPlayer): number {
    if (!p.knock) return 0;
    for (const q of this.players) if (q.reviving === p.idx) return Math.max(0.01, q.reviveAt - this.t);
    return 0;
  }
  snapshot(p: BrPlayer | null, viewer: { x: number; z: number } | null, range = 650): Snapshot {
    const rows: number[] = [];
    for (const q of this.players) {
      if (p && q.idx === p.idx) continue;
      if (q.mode === MODE.dead && this.t - q.diedAt > 1.5) continue;
      if (viewer && !(p && q.team === p.team) && Math.hypot(q.x - viewer.x, q.z - viewer.z) > range) continue;
      // far strangers are a few pixels tall: every other packet is plenty
      if (viewer && p && q.team !== p.team && (p.snaps + q.idx) & 1 && Math.hypot(q.x - viewer.x, q.z - viewer.z) > 260) continue;
      const r = packRow(q, this.t);
      for (let i = 0; i < ROW; i++) rows.push(r[i]);
    }
    const vr: number[] = [];
    const n = p ? p.snaps++ : 0;
    for (const v of this.vehicles) {
      if (v.y < -50) continue; // not in the match yet
      if (viewer && Math.hypot(v.x - viewer.x, v.z - viewer.z) > range + 60) continue;
      // parked trucks only need an occasional reminder
      if (v.still > 1.2 && n > 2 && (n + v.id) % 16) continue;
      vr.push(...packVehicle(v, v.seats[0] >= 0 ? this.players[v.seats[0]].at : 0, this.t));
    }
    const z = this.zone;
    return {
      t: Math.round(this.t * 1000) / 1000, ph: this.phase, al: this.alive(), tm: this.teams(), z: { ...z, t: Math.round(z.t * 10) / 10, k: Math.round(z.k * 1000) / 1000 },
      ...(p && this.phase === 'lobby' ? { ln: this.wish.get(p.team) ?? -1 } : {}), p: rows, v: vr, me: p ? this.me(p) : null, ...(this.horde ? { zm: this.horde.state(p) } : this.field ? { td: [this.score[0], this.score[1], Math.ceil(this.timeLeft()), p?.backAt ? Math.max(0, Math.round((p.backAt - this.t) * 10) / 10) : 0, p?.kit ?? 0, p?.deaths ?? 0] as TdmState } : {}), cd: this.phase === 'sail' ? this.landIn(p) : Math.max(0, Math.ceil(this.countdown)),
    };
  }
}
const xz = (p: { x: number; z: number }): [number, number] => [p.x, p.z];
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Moves a thrown thing one step; true when it touched something. */
export function stepNade(w: World, n: { x: number; y: number; z: number; vx: number; vy: number; vz: number }, dt: number): boolean {
  const sp = Math.hypot(n.vx, n.vy, n.vz);
  if (sp < 0.05) return true;
  const h = w.raycast(n.x, n.y, n.z, n.vx / sp, n.vy / sp, n.vz / sp, sp * dt + 0.06);
  const hit = !!h && h.t <= sp * dt + 0.06;
  if (h && hit) {
    const d = n.vx * h.nx + n.vy * h.ny + n.vz * h.nz;
    n.x = h.x + h.nx * 0.07;
    n.y = h.y + h.ny * 0.07;
    n.z = h.z + h.nz * 0.07;
    n.vx = (n.vx - 1.45 * d * h.nx) * 0.62;
    n.vy = (n.vy - 1.45 * d * h.ny) * 0.62;
    n.vz = (n.vz - 1.45 * d * h.nz) * 0.62;
    if (h.ny > 0.6 && Math.abs(n.vy) < 1) n.vy = 0;
  } else {
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    n.z += n.vz * dt;
  }
  n.vy -= 13 * dt;
  return hit;
}
