import { makeRng } from './rng.ts';
import type { World } from './world.ts';

/**
 * Everything one can carry. Guns go by what they are, never by a maker's name; the figures, the armour, the medicine and the
 * packs are this game's own (see docs/LICENSES.md and DECISIONS.md).
 */
export type GunId = 'ac5' | 'ac7' | 'rf5' | 'dm7' | 'sn8' | 'sm9' | 'sl9' | 'sg12' | 'pt9' | 'lm5' | 'hm7';
/** Tools from a kitchen, a rubber plot and a garage. */
export type MeleeId = 'parang' | 'axe' | 'hoe' | 'bamboo' | 'wrench' | 'pestle';
export type AmmoId = 'a556' | 'a762' | 'a9' | 'a12' | 'asn';
export type AidId = 'gauze' | 'firstaid' | 'coconut' | 'inhaler' | 'skewer' | 'tape';
export type ItemId = GunId | MeleeId | AmmoId | AidId | 'vest1' | 'vest2' | 'vest3' | 'helmet1' | 'helmet2' | 'helmet3' | 'bag1' | 'bag2' | 'bag3' | 'scope2' | 'scope4' | 'scope8' | 'frag' | 'smoke' | 'fire' | 'flash' | AttId;
/** What can be bolted onto a gun; a gun keeps them as a bit mask. */
export type AttId = 'supp' | 'comp' | 'emag' | 'grip';

export interface GunSpec {
  id: GunId;
  name: string;
  cls: string;
  slot: 0 | 2; // 0 = primary (slots 0/1), 2 = sidearm
  dmg: number;
  pellets: number;
  head: number;
  delay: number; // ms between shots
  auto: boolean;
  mag: number;
  ammo: AmmoId;
  vel: number;
  hip: number; // radians
  ads: number;
  kickV: number;
  kickH: number;
  reload: number; // ms
  scopeMax: 0 | 2 | 4 | 8;
  stockZoom: number;
  tier: number;
}
const g = (id: GunId, name: string, cls: string, o: Partial<GunSpec>): GunSpec => ({ id, name, cls, slot: 0, dmg: 40, pellets: 1, head: 2.3, delay: 90, auto: true, mag: 30, ammo: 'a556', vel: 820, hip: 0.034, ads: 0.0022, kickV: 0.0105, kickH: 0.0042, reload: 2100, scopeMax: 4, stockZoom: 1.35, tier: 2, ...o });
export const GUNS: Record<GunId, GunSpec> = {
  ac5: g('ac5', 'ปืนเล็กกล 5.56', 'ปืนเล็กกล', { dmg: 36, delay: 82 }),
  ac7: g('ac7', 'ปืนเล็กกล 7.62', 'ปืนเล็กกล', { dmg: 45, delay: 108, ammo: 'a762', vel: 700, kickV: 0.0148, kickH: 0.0062, reload: 2350, tier: 1 }),
  rf5: g('rf5', 'ปืนเล็กยาว 5.56', 'ปืนเล็กยาว', { dmg: 51, delay: 168, auto: false, mag: 20, vel: 905, hip: 0.044, ads: 0.0013, kickV: 0.0165, kickH: 0.0048, reload: 2150, scopeMax: 8 }),
  dm7: g('dm7', 'ปืนซุ่มยิงกึ่งอัตโนมัติ', 'ปืนซุ่มยิง', { dmg: 66, delay: 235, auto: false, mag: 10, ammo: 'a762', vel: 850, hip: 0.07, ads: 0.0008, kickV: 0.027, kickH: 0.008, reload: 2750, scopeMax: 8, tier: 3 }),
  sn8: g('sn8', 'ปืนซุ่มยิงลูกเลื่อน', 'ปืนซุ่มยิง', { dmg: 108, delay: 1380, auto: false, mag: 5, ammo: 'asn', vel: 920, hip: 0.09, ads: 0.0003, kickV: 0.048, kickH: 0.01, reload: 3500, scopeMax: 8, tier: 4 }),
  sm9: g('sm9', 'ปืนกลมือ 9 มม.', 'ปืนกลมือ', { dmg: 31, delay: 76, ammo: 'a9', vel: 410, hip: 0.024, ads: 0.0038, kickV: 0.0068, kickH: 0.0036, reload: 1850, scopeMax: 2, tier: 1 }),
  sl9: g('sl9', 'ปืนกลมือซองยาว', 'ปืนกลมือ', { dmg: 28, delay: 62, mag: 45, ammo: 'a9', vel: 460, hip: 0.025, ads: 0.0041, kickV: 0.0062, kickH: 0.0042, reload: 2500, scopeMax: 2, tier: 2 }),
  sg12: g('sg12', 'ลูกซองปั๊ม', 'ลูกซอง', { dmg: 19, pellets: 10, head: 1.5, delay: 790, auto: false, mag: 6, ammo: 'a12', vel: 370, hip: 0.056, ads: 0.043, kickV: 0.034, kickH: 0.01, reload: 3400, scopeMax: 0, tier: 1 }),
  pt9: g('pt9', 'ปืนพก 9 มม.', 'ปืนพก', { slot: 2, dmg: 37, delay: 155, auto: false, mag: 15, ammo: 'a9', vel: 370, hip: 0.032, ads: 0.0055, kickV: 0.0165, kickH: 0.007, reload: 1600, scopeMax: 0, tier: 1 }),
  lm5: g('lm5', 'ปืนกลเบา 5.56', 'ปืนกลเบา', { dmg: 35, delay: 86, mag: 75, vel: 830, hip: 0.052, ads: 0.0031, kickV: 0.0118, kickH: 0.0066, reload: 4700, tier: 3 }),
  hm7: g('hm7', 'ปืนกลหนัก 7.62', 'ปืนกลหนัก', { dmg: 54, delay: 118, mag: 100, ammo: 'a762', vel: 810, hip: 0.085, ads: 0.0042, kickV: 0.0172, kickH: 0.0094, reload: 6600, scopeMax: 2, tier: 3 }),
};
export const GUN_IDS = Object.keys(GUNS) as GunId[];
export const isGun = (i: string): i is GunId => i in GUNS;
/** Machine guns kick badly from a standing shoulder and slow their owner down: [kick when standing, pace]. */
export const HEFT: Partial<Record<GunId, [number, number]>> = { lm5: [1.4, 0.94], hm7: [2.1, 0.86] };

/** Seconds from the hip to the sights, and from a run to a gun that can fire: a pistol is up at once, a machine gun is hauled up. */
export const RAISE: Record<GunId, [number, number]> = {
  pt9: [0.15, 0.1], sm9: [0.18, 0.13], sl9: [0.2, 0.14], ac5: [0.24, 0.18], ac7: [0.26, 0.2], rf5: [0.27, 0.2], sg12: [0.25, 0.18], dm7: [0.34, 0.26], sn8: [0.38, 0.3], lm5: [0.42, 0.32], hm7: [0.56, 0.42],
};
export const aimTime = (g: GunId, scope = 0, att = 0) => RAISE[g][0] * (att & ATT.grip ? 0.92 : 1) + (scope >= 8 ? 0.06 : scope >= 4 ? 0.03 : 0);
/** Closed bolts keep a round in the chamber: a change before the last shot gives one more. */
export const chambers = (g: GunId) => g !== 'sg12' && g !== 'lm5' && g !== 'hm7';
/** Shells go in one by one: getting there, then each. */
export const SHELL = { first: 0.8, each: 0.55 };

export interface MeleeSpec { name: string; dmg: number; reach: number; /** seconds between blows */ rate: number; sound: 'wood' | 'metal' }
export const MELEE: Record<MeleeId, MeleeSpec> = {
  parang: { name: 'มีดพร้า', dmg: 46, reach: 1.95, rate: 0.62, sound: 'metal' },
  axe: { name: 'ขวานผ่าฟืน', dmg: 60, reach: 1.9, rate: 0.98, sound: 'metal' },
  hoe: { name: 'จอบ', dmg: 50, reach: 2.35, rate: 1, sound: 'metal' },
  bamboo: { name: 'ลำไม้ไผ่', dmg: 32, reach: 2.6, rate: 0.6, sound: 'wood' },
  wrench: { name: 'ประแจคอม้า', dmg: 40, reach: 1.7, rate: 0.56, sound: 'metal' },
  pestle: { name: 'สากกะเบือ', dmg: 38, reach: 1.6, rate: 0.5, sound: 'wood' },
};
export const MELEE_IDS = Object.keys(MELEE) as MeleeId[];
export const isMelee = (i: unknown): i is MeleeId => typeof i === 'string' && Object.hasOwn(MELEE, i);
const FIST: MeleeSpec = { name: 'มือเปล่า', dmg: 22, reach: 1.85, rate: 0.55, sound: 'wood' };
export const blow = (i: MeleeId | null | undefined): MeleeSpec => (i ? MELEE[i] : FIST);

export const ATT: Record<AttId, number> = { supp: 1, comp: 2, emag: 4, grip: 8 };
export const ATT_IDS = Object.keys(ATT) as AttId[];
export const isAtt = (i: unknown): i is AttId => typeof i === 'string' && Object.hasOwn(ATT, i);
const MUZZLE = ATT.supp | ATT.comp;
const FITS: Record<GunId, number> = { ac5: 15, ac7: 7, rf5: 15, dm7: 5, sn8: 1, sm9: 13, sl9: 1, sg12: 0, pt9: 5, lm5: 10, hm7: 2 };
export const fits = (g: GunId, a: AttId) => (FITS[g] & ATT[a]) !== 0;
/** The part already sitting where `a` would go. */
export const rival = (a: AttId, att: number): AttId | null => (ATT[a] & MUZZLE && att & MUZZLE & ~ATT[a] ? (a === 'supp' ? 'comp' : 'supp') : null);
export const magOf = (id: GunId, att = 0) => (att & ATT.emag ? Math.round((GUNS[id].mag * 1.35) / 5) * 5 : GUNS[id].mag);
export const kickOf = (att = 0) => (att & ATT.comp ? 0.74 : 1) * (att & ATT.grip ? 0.84 : 1);
export const hipOf = (att = 0) => (att & ATT.grip ? 0.82 : 1);

export interface ItemInfo { name: string; w: number; stack: number; color: number; /** milliseconds until it works */ use?: number; /** blood at once, and blood that comes back little by little */ heal?: number; slow?: number; note?: string }
const tool = (i: MeleeId, color: number): ItemInfo => ({ name: MELEE[i].name, w: 0, stack: 1, color });
export const ITEMS: Record<Exclude<ItemId, GunId>, ItemInfo> = {
  parang: tool('parang', 0x8f959a), axe: tool('axe', 0x7b5a34), hoe: tool('hoe', 0x7b5a34), bamboo: tool('bamboo', 0xa79a4e), wrench: tool('wrench', 0x70767a), pestle: tool('pestle', 0x9a7046),
  a556: { name: 'กระสุน 5.56', w: 0.5, stack: 30, color: 0x5f8f4e },
  a762: { name: 'กระสุน 7.62', w: 0.7, stack: 30, color: 0xb07a3c },
  a9: { name: 'กระสุน 9 มม.', w: 0.35, stack: 30, color: 0xc9b04a },
  a12: { name: 'กระสุนลูกซอง', w: 1.2, stack: 10, color: 0xb23b34 },
  asn: { name: 'กระสุนซุ่มยิง', w: 2.2, stack: 5, color: 0x3f5f8a },
  gauze: { name: 'ผ้าก๊อซ', w: 2, stack: 3, color: 0xe8e2d2, use: 2600, heal: 22, note: 'ฟื้นเลือด 22 ห้ามเลือด พันแขนขาที่เจ็บ' },
  firstaid: { name: 'กล่องยาสามัญ', w: 10, stack: 1, color: 0x2f7f73, use: 5000, heal: 65, note: 'ฟื้นเลือด 65 รักษาแผลทุกอย่าง' },
  coconut: { name: 'น้ำมะพร้าว', w: 5, stack: 1, color: 0x7fa650, use: 2800, slow: 18, note: 'หายเหนื่อยทันที เลือดค่อยๆ ฟื้น 18' },
  inhaler: { name: 'ยาดม', w: 1, stack: 1, color: 0x4fb58d, use: 900, note: 'ตาสว่าง มือนิ่ง 25 วินาที' },
  skewer: { name: 'ข้าวเหนียวหมูปิ้ง', w: 3, stack: 1, color: 0xa65a2a, use: 2200, slow: 38, note: 'เลือดค่อยๆ ฟื้น 38' },
  tape: { name: 'เทปผ้า', w: 2, stack: 1, color: 0x8d9398, use: 2400, note: 'ซ่อมเกราะหรือหมวก 90' },
  vest1: { name: 'เสื้อกั๊กช่าง', w: 0, stack: 1, color: 0xc07a34 },
  vest2: { name: 'เกราะไม้ไผ่อัด', w: 0, stack: 1, color: 0xa79a4e },
  vest3: { name: 'เกราะเหล็กแหนบ', w: 0, stack: 1, color: 0x4b5357 },
  helmet1: { name: 'หมวกกันน็อก', w: 0, stack: 1, color: 0xb5402f },
  helmet2: { name: 'หมวกช่างก่อสร้าง', w: 0, stack: 1, color: 0xd9a21b },
  helmet3: { name: 'หมวกเหล็กเชื่อมเอง', w: 0, stack: 1, color: 0x4b5357 },
  bag1: { name: 'ถุงผ้าสะพาย', w: 0, stack: 1, color: 0x9a8258 },
  bag2: { name: 'เป้ผ้าใบ', w: 0, stack: 1, color: 0x2f6f7f },
  bag3: { name: 'ตะกร้าหวายสะพายหลัง', w: 0, stack: 1, color: 0xa9763a },
  scope2: { name: 'ศูนย์จุดแดง', w: 3, stack: 1, color: 0x30343a },
  scope4: { name: 'กล้อง 4 เท่า', w: 4, stack: 1, color: 0x30343a },
  scope8: { name: 'กล้อง 8 เท่า', w: 5, stack: 1, color: 0x30343a },
  frag: { name: 'ระเบิดขว้าง', w: 8, stack: 1, color: 0x55633a },
  smoke: { name: 'ระเบิดควัน', w: 7, stack: 1, color: 0x9aa3a8 },
  supp: { name: 'ปลอกเก็บเสียง', w: 3, stack: 1, color: 0x24282c },
  comp: { name: 'ปลอกลดแรงดีด', w: 3, stack: 1, color: 0x3a4046 },
  emag: { name: 'ซองกระสุนยาว', w: 3, stack: 1, color: 0x2c3034 },
  grip: { name: 'ด้ามจับหน้า', w: 3, stack: 1, color: 0x33383c },
  fire: { name: 'ขวดเพลิง', w: 8, stack: 1, color: 0x8a4a1c },
  flash: { name: 'ประทัดยักษ์', w: 5, stack: 1, color: 0xb5281f },
};
/** Things to throw, in the order the switch key goes through them. */
export const THROWN = ['frag', 'smoke', 'fire', 'flash'] as const satisfies readonly ItemId[];
export type NadeKind = 0 | 1 | 2 | 3;
export const itemName = (i: ItemId) => (isGun(i) ? GUNS[i].name : ITEMS[i].name);
export const BAG_CAP = [85, 145, 205, 275];
/**
 * Home-made protection, told apart by what it is made of and not by a level. `cut` is the share of a hit it takes while new;
 * the more it is battered the less it holds, down to `WORN` of that, and cloth tape mends it. Steel is the best and the heaviest.
 */
export interface Guard { cut: number; dur: number; pace: number }
export const VESTS: Guard[] = [{ cut: 0, dur: 0, pace: 1 }, { cut: 0.2, dur: 95, pace: 1 }, { cut: 0.33, dur: 160, pace: 0.985 }, { cut: 0.47, dur: 285, pace: 0.95 }];
export const HELMS: Guard[] = [{ cut: 0, dur: 0, pace: 1 }, { cut: 0.22, dur: 55, pace: 1 }, { cut: 0.36, dur: 105, pace: 1 }, { cut: 0.5, dur: 190, pace: 0.985 }];
const WORN = 0.55;
export const guardOf = (g: Guard, dur: number) => g.cut * (WORN + (1 - WORN) * Math.max(0, Math.min(1, dur / Math.max(1, g.dur))));
export const VEST_DUR = VESTS.map((v) => v.dur);
export const HELM_DUR = HELMS.map((v) => v.dur);
/** How much tape puts back, how long an inhaler keeps the hands steady, how fast food and drink work. */
export const MEND = 90;
export const CALM = 25;
export const SLOW_RATE = 1.5;
export const ALL_ITEMS: ItemId[] = [...GUN_IDS, ...MELEE_IDS, ...(Object.keys(ITEMS) as Array<Exclude<ItemId, GunId>>).filter((i) => !isMelee(i))];
export const itemIndex = (i: ItemId) => ALL_ITEMS.indexOf(i);

export interface Loot { id: number; x: number; y: number; z: number; item: ItemId; n: number; mag?: number; scope?: number; att?: number; /** hand it was thrown from */ f?: [number, number, number] }

const wpick = <T,>(r: () => number, t: Array<[T, number]>): T => {
  let s = 0;
  for (const [, w] of t) s += w;
  let v = r() * s;
  for (const [i, w] of t) if ((v -= w) <= 0) return i;
  return t[0][0];
};
const T_GUN: Record<number, Array<[GunId, number]>> = {
  1: [['ac7', 5], ['sm9', 6], ['sg12', 6], ['pt9', 6], ['sl9', 2], ['ac5', 3], ['rf5', 3]],
  2: [['ac5', 7], ['ac7', 6], ['rf5', 6], ['sl9', 4], ['sm9', 3], ['dm7', 2], ['lm5', 1.4], ['pt9', 1]],
  3: [['ac5', 6], ['rf5', 6], ['dm7', 6], ['ac7', 4], ['sl9', 2], ['lm5', 4], ['hm7', 2]],
};
const T_GEAR: Record<number, Array<[ItemId, number]>> = {
  1: [['vest1', 8], ['helmet1', 9], ['bag1', 8], ['vest2', 2], ['helmet2', 3], ['bag2', 2], ['scope2', 5], ['scope4', 1], ['emag', 3], ['grip', 3], ['comp', 3], ['parang', 2.4], ['hoe', 1.6], ['bamboo', 1.8], ['wrench', 1.6], ['axe', 1.4], ['pestle', 0.9]],
  2: [['vest2', 7], ['helmet2', 7], ['bag2', 6], ['vest1', 3], ['helmet1', 3], ['scope2', 5], ['scope4', 3], ['bag3', 1], ['emag', 5], ['grip', 5], ['comp', 4], ['supp', 2.5], ['axe', 1], ['wrench', 1], ['parang', 1]],
  3: [['vest2', 6], ['helmet2', 6], ['vest3', 2.4], ['helmet3', 1.6], ['bag3', 3], ['scope4', 6], ['scope8', 3], ['emag', 5], ['grip', 5], ['comp', 4], ['supp', 5]],
};
const T_MISC: Array<[ItemId, number]> = [['gauze', 9], ['firstaid', 2.6], ['coconut', 3.6], ['inhaler', 2.6], ['skewer', 3.6], ['tape', 3], ['frag', 3], ['smoke', 2.6], ['fire', 1.9], ['flash', 1.9], ['a556', 6], ['a762', 6], ['a9', 4], ['a12', 2]];

/** Every client and the server roll the same loot from the match seed. */
export function rollLoot(w: World, seed: number): Loot[] {
  const r = makeRng(seed ^ 0x10075);
  const out: Loot[] = [];
  let id = 1;
  for (const s of w.lootSpots) {
    const t = Math.max(1, Math.min(3, s.tier));
    const a = r();
    const put = (item: ItemId, n: number, i: number) => {
      const ang = i * 2.2 + r();
      let d = i ? 0.45 + r() * 0.2 : 0;
      // not into the cupboard next to it, nor over the edge of the floor
      if (d && Math.abs(w.groundAt(s.x + Math.cos(ang) * d, s.z + Math.sin(ang) * d, s.y + 1.2, 0.05) - s.y) > 0.2) d = 0.14;
      const x = s.x + Math.cos(ang) * d;
      const z = s.z + Math.sin(ang) * d;
      const g = w.heightAt(x, z);
      out.push({ id: id++, x, y: g > s.y && g - s.y < 0.4 ? g : s.y, z, item, n, ...(isGun(item) ? { mag: GUNS[item].mag, scope: 0 } : {}) });
    };
    if (a < 0.5) {
      const gun = wpick(r, T_GUN[t]);
      put(gun, 1, 0);
      const am = GUNS[gun].ammo;
      put(am, ITEMS[am].stack, 1);
      if (r() < 0.65) put(am, ITEMS[am].stack, 2);
    } else if (a < 0.83) put(wpick(r, T_GEAR[t]), 1, 0);
    else if (a < 0.97) {
      const m = wpick(r, T_MISC);
      put(m, m in ITEMS ? ITEMS[m as 'a556'].stack : 1, 0);
    }
    if (r() < 0.45) {
      const m = wpick(r, T_MISC);
      put(m, ITEMS[m as 'a556'].stack, 3);
    }
  }
  // Balanced starter weapons along each boat landing: tucked beside nearby coastal huts/shacks, never dumped randomly in open sand.
  const sr = makeRng(seed ^ 0x5404e);
  const shoreMelee: MeleeId[] = ['parang', 'pestle', 'bamboo', 'wrench'];
  for (const l of w.landings) {
    // Prefer an existing coastal building/shack porch within 60 m of the landing beach.
    let anchorX = 0;
    let anchorZ = 0;
    let anchorY = 0;
    let found = false;
    let bestD = 60;
    for (const s of w.lootSpots) {
      if (s.tier > 2 || s.y > 4.5) continue;
      const d = Math.hypot(s.x - l.x, s.z - l.z);
      if (d < bestD && d > 8) {
        bestD = d;
        anchorX = s.x;
        anchorZ = s.z;
        anchorY = s.y;
        found = true;
      }
    }
    if (!found) {
      // Neat tucked spot just inland of the boat landing where ground is dry and flat
      const dx = l.x - l.sx;
      const dz = l.z - l.sz;
      const L = Math.hypot(dx, dz) || 1;
      for (const dist of [14, 18, 22]) {
        const tx = l.x + (dx / L) * dist;
        const tz = l.z + (dz / L) * dist;
        const ty = w.heightAt(tx, tz);
        if (ty >= 0.6 && ty <= 5.0) {
          anchorX = tx;
          anchorZ = tz;
          anchorY = w.groundAt(tx, tz, ty + 0.8, 0.08);
          found = true;
          break;
        }
      }
    }
    if (!found) continue;
    const place = (item: ItemId, n: number, idx: number) => {
      const ang = idx * 2.15 + sr() * 0.4;
      let d = 0.55 + idx * 0.12;
      if (Math.abs(w.groundAt(anchorX + Math.cos(ang) * d, anchorZ + Math.sin(ang) * d, anchorY + 1.0, 0.05) - anchorY) > 0.25) d = 0.22;
      const x = anchorX + Math.cos(ang) * d;
      const z = anchorZ + Math.sin(ang) * d;
      const g = w.heightAt(x, z);
      out.push({ id: id++, x, y: g > anchorY && g - anchorY < 0.35 ? g : anchorY, z, item, n, ...(isGun(item) ? { mag: GUNS[item].mag, scope: 0 } : {}) });
    };
    // Always 1 small melee tool (machete, pestle, bamboo pole, or wrench)
    place(shoreMelee[Math.floor(sr() * shoreMelee.length)], 1, 0);
    // Modest chance of a starter 9mm sidearm with half a stack of ammo (15 rounds), otherwise 1 bandage
    if (sr() < 0.55) {
      place('pt9', 1, 1);
      place('a9', 15, 2);
    } else {
      place('gauze', 1, 1);
    }
  }
  return out;
}
