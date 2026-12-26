import { ATT, type GunId, type ItemId } from './items.ts';

export type GameKind = 'br' | 'tdm' | 'zom';
export type ViewKind = 'fpp' | 'tpp';
/** Red against blue: people per side, kills to win, seconds on the clock, seconds until a fallen player is back. */
export const TDM = { side: 6, goal: 40, time: 480, back: 4, safe: 2.4 } as const;

export interface Kit { id: string; name: string; note: string; gun: GunId; att: number; scope: 0 | 2 | 4 | 8; second?: GunId; nade: Partial<Record<ItemId, number>> }
/** What a player can come back with. The order travels over the wire. */
export const KITS: Kit[] = [
  { id: 'assault', name: 'จู่โจม', note: 'ปืนเล็กกล 5.56 คุมง่าย ยิงได้ทุกระยะ', gun: 'ac5', att: ATT.comp | ATT.grip, scope: 2, nade: { frag: 1, smoke: 1 } },
  { id: 'raider', name: 'บุกเร็ว', note: 'ปืนกลมือซองยาว 45 นัด เหมาะในบังเกอร์', gun: 'sl9', att: 0, scope: 2, nade: { flash: 2, frag: 1 } },
  { id: 'heavy', name: 'หนัก', note: 'ปืนกลเบา 75 นัด ต้องย่อหรือหมอบถึงจะนิ่ง', gun: 'lm5', att: ATT.grip, scope: 2, nade: { frag: 2 } },
  { id: 'breach', name: 'ทะลวง', note: 'ลูกซองปั๊ม ระยะประชิดล้มในนัดสองนัด', gun: 'sg12', att: 0, scope: 0, nade: { flash: 1, fire: 1 } },
  { id: 'marks', name: 'แม่นปืน', note: 'ปืนซุ่มยิงกึ่งอัตโนมัติ กล้อง 4 เท่า', gun: 'dm7', att: 0, scope: 4, nade: { smoke: 2 } },
  { id: 'sniper', name: 'ซุ่มยิง', note: 'ปืนซุ่มยิงลูกเลื่อน ยิงช้าแต่แรงที่สุด', gun: 'sn8', att: 0, scope: 8, nade: { smoke: 1 } },
];
/** Snapshot part of a red against blue match: kills of both sides, seconds left, seconds until you are back, your kit, your deaths. */
export type TdmState = [red: number, blue: number, left: number, back: number, kit: number, deaths: number];
