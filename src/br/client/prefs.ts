import { useSyncExternalStore } from 'react';
import { detectTouchDevice } from '../../shared/controls';

/** Keys are stored as physical codes; the game itself only ever sees the default code of an action. */
export const BR_KEYS = {
  forward: ['KeyW', 'เดินหน้า', 'move'],
  back: ['KeyS', 'ถอยหลัง', 'move'],
  left: ['KeyA', 'เดินซ้าย', 'move'],
  right: ['KeyD', 'เดินขวา', 'move'],
  sprint: ['ShiftLeft', 'วิ่งเร็ว / กลั้นหายใจ', 'move'],
  jump: ['Space', 'กระโดด / ปีน', 'move'],
  crouch: ['KeyC', 'ย่อตัว', 'move'],
  prone: ['KeyZ', 'หมอบ', 'move'],
  leanL: ['KeyQ', 'เอียงซ้าย', 'move'],
  leanR: ['KeyE', 'เอียงขวา', 'move'],
  look: ['AltLeft', 'หันมองรอบตัว', 'move'],
  autorun: ['Equal', 'วิ่งอัตโนมัติ', 'move'],
  gun1: ['Digit1', 'ปืนหลัก 1', 'fight'],
  gun2: ['Digit2', 'ปืนหลัก 2', 'fight'],
  gun3: ['Digit3', 'ปืนพก', 'fight'],
  holster: ['KeyX', 'มือเปล่า หรืออาวุธประชิด', 'fight'],
  reload: ['KeyR', 'บรรจุกระสุน', 'fight'],
  mode: ['KeyB', 'สลับอัตโนมัติ / ทีละนัด', 'fight'],
  frag: ['KeyG', 'ปาระเบิดที่เลือก (กดค้างเพื่อเล็ง)', 'fight'],
  nade: ['KeyT', 'เปลี่ยนชนิดระเบิด', 'fight'],
  snack: ['Digit4', 'กินดื่ม (หมูปิ้ง น้ำมะพร้าว)', 'fight'],
  gauze: ['Digit5', 'ผ้าก๊อซ', 'fight'],
  firstaid: ['Digit6', 'กล่องยาสามัญ', 'fight'],
  inhaler: ['KeyH', 'ดมยาดม', 'fight'],
  tape: ['KeyL', 'ซ่อมเกราะด้วยเทปผ้า', 'fight'],
  interact: ['KeyF', 'เก็บของ / ขึ้นรถ / ช่วยเพื่อน', 'other'],
  view: ['KeyV', 'สลับไหล่กล้อง (มุมมองบุคคลที่ 3)', 'other'],
  bag: ['Tab', 'กระเป๋า', 'other'],
  map: ['KeyM', 'แผนที่', 'other'],
  ping: ['KeyN', 'ชี้เป้าให้ทีม', 'other'],
  unmark: ['Delete', 'ลบหมุดบนแผนที่', 'other'],
  talk: ['KeyY', 'เปิด-ปิดไมค์ทีม', 'other'],
  chat: ['Enter', 'พิมพ์คุยกับทีม', 'other'],
  say1: ['Digit7', 'บอกทีม: ตามมา', 'other'],
  say2: ['Digit8', 'บอกทีม: ขอช่วย', 'other'],
  say3: ['Digit9', 'บอกทีม: เจอศัตรู', 'other'],
  say4: ['Digit0', 'บอกทีม: รับทราบ', 'other'],
} as const satisfies Record<string, readonly [string, string, 'move' | 'fight' | 'other']>;
export type BrKey = keyof typeof BR_KEYS;

export interface BrPrefs {
  invertY: boolean;
  /** counts straight from the mouse instead of the pointer as the system moves it */
  rawMouse: boolean;
  /** look speed while aiming, on top of the normal sensitivity */
  adsSens: number;
  autoSprint: boolean;
  /** thumbs only: the view slows down on an enemy and goes along with him */
  assist: boolean;
  /** thumbs only: the gun goes off by itself once the sights are on somebody */
  autoFire: 'field' | 'on' | 'off';
  /** walks over ammunition, medicine and better armour and takes them */
  autoPick: boolean;
  /** 0 to 1: camera shake from blasts and landing */
  shake: number;
  /** lens dirt, colour fringing and film grain */
  lens: number;
  /** 0 = automatic, otherwise a fixed render scale in percent */
  res: 0 | 100 | 85 | 70 | 55;
  hudScale: number;
  hudAlpha: number;
  miniSize: number;
  feed: boolean;
  compass: boolean;
  /** a bare screen: no aim cross from the hip, no marks or numbers for hits, no small map */
  bare: boolean;
  numbers: boolean;
  stats: boolean;
  hitSound: boolean;
  music: number;
  /** live island behind the menus: auto, on, off */
  scene: 'auto' | 'on' | 'off';
  /** first steps already shown to work, one bit each, see Coach.tsx */
  coach: number;
  keys: Partial<Record<BrKey, string>>;
}
export const DEFAULT_PREFS: BrPrefs = {
  coach: 0, invertY: false, rawMouse: true, adsSens: 1, autoSprint: false, assist: true, autoFire: 'field', autoPick: true, shake: 1, lens: 0.7, res: 0, hudScale: 1, hudAlpha: 1, miniSize: 1, feed: true, compass: true, bare: false, numbers: true, stats: true, hitSound: true, music: 45, scene: 'auto', keys: {},
};
const KEY = 'sf_br_prefs';
const num = (v: unknown, a: number, b: number, d: number) => (Number.isFinite(Number(v)) && v !== null && v !== undefined ? Math.max(a, Math.min(b, Number(v))) : d);
function load(): BrPrefs {
  const d = DEFAULT_PREFS;
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<BrPrefs>;
    const b = (k: keyof BrPrefs) => (typeof p[k] === 'boolean' ? (p[k] as boolean) : (d[k] as boolean));
    return {
      invertY: b('invertY'), rawMouse: b('rawMouse'), autoSprint: b('autoSprint'), assist: b('assist'), autoPick: b('autoPick'), autoFire: p.autoFire === 'on' || p.autoFire === 'off' ? p.autoFire : 'field', feed: b('feed'), compass: b('compass'), bare: b('bare'), numbers: b('numbers'), stats: b('stats'), hitSound: b('hitSound'),
      adsSens: num(p.adsSens, 0.3, 1.6, d.adsSens), shake: num(p.shake, 0, 1, d.shake), lens: num(p.lens, 0, 1, d.lens), hudScale: num(p.hudScale, 0.8, 1.25, d.hudScale), hudAlpha: num(p.hudAlpha, 0.35, 1, d.hudAlpha),
      coach: num(p.coach, 0, 63, 0), miniSize: num(p.miniSize, 0.75, 1.4, d.miniSize), music: num(p.music, 0, 100, d.music),
      res: ([0, 100, 85, 70, 55] as const).find((r) => r === p.res) ?? 0,
      scene: p.scene === 'on' || p.scene === 'off' ? p.scene : 'auto',
      keys: p.keys && typeof p.keys === 'object' ? (Object.fromEntries(Object.entries(p.keys).filter(([k, v]) => k in BR_KEYS && typeof v === 'string')) as BrPrefs['keys']) : {},
    };
  } catch {
    return { ...d };
  }
}
let cur = load();
const subs = new Set<() => void>();
export const prefs = {
  get: () => cur,
  set(p: Partial<BrPrefs>) {
    cur = { ...cur, ...p };
    table = null;
    try {
      localStorage.setItem(KEY, JSON.stringify(cur));
    } catch {
      /* storage unavailable */
    }
    subs.forEach((f) => f());
  },
  on(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
export const usePrefs = () => useSyncExternalStore(prefs.on, prefs.get);

let table: Map<string, string> | null = null;
export const keyOf = (k: BrKey) => cur.keys[k] ?? BR_KEYS[k][0];
/** Physical key to the code the game listens for; '' when a rebound key left its old place empty. */
export function gameCode(code: string): string {
  if (!table) {
    table = new Map();
    for (const k of Object.keys(BR_KEYS) as BrKey[]) table.set(keyOf(k), BR_KEYS[k][0]);
    // a default key whose action moved elsewhere does nothing any more
    for (const k of Object.keys(BR_KEYS) as BrKey[]) if (!table.has(BR_KEYS[k][0])) table.set(BR_KEYS[k][0], '');
  }
  return table.get(code) ?? code;
}
/** Binds a key; whoever held it takes the old one in return, so nothing is ever left without a key. */
export function bindKey(k: BrKey, code: string) {
  const keys = { ...cur.keys };
  const old = keyOf(k);
  for (const o of Object.keys(BR_KEYS) as BrKey[]) if (o !== k && keyOf(o) === code) keys[o] = old;
  keys[k] = code;
  prefs.set({ keys });
}
const NAMES: Record<string, string> = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift ขวา', AltLeft: 'Alt', AltRight: 'Alt ขวา', Tab: 'Tab', CapsLock: 'Caps', Equal: '=', Minus: '-', Backquote: '`', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Enter: 'Enter', Backspace: '⌫', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
export const keyName = (code: string) => NAMES[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
export const label = (k: BrKey) => keyName(keyOf(k));
