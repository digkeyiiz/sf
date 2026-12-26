import { useEffect, useRef, type ReactNode } from 'react';
import type { BrHud } from '../client/BrGame';
import { MODE } from '../shared/sim';
import { label, prefs, usePrefs, type BrKey } from '../client/prefs';

/** What a newcomer has shown so far, gathered from the figures on the screen. */
interface Seen { t: number; walk: number; turn: number; yaw: number; ads: boolean; mag: number; shot: boolean; inv: boolean; map: boolean; use: boolean }
interface Step { bit: number; keys: ReactNode; touch: ReactNode; ok: (h: BrHud, s: Seen) => boolean; /** only on the island itself */ isle?: boolean; when?: (h: BrHud) => boolean }
const K = ({ k }: { k: BrKey }) => <kbd>{label(k)}</kbd>;
const has = (h: BrHud, i: 'gauze' | 'firstaid') => h.inv.some((v) => v.item === i);

const STEPS: Step[] = [
  { bit: 1, keys: <><K k="forward" /><span>เดินไปข้างหน้า</span><span>ขยับเมาส์เพื่อหันมอง</span></>, touch: <><span>ลากนิ้วซ้ายเพื่อเดิน</span><span>ลากนิ้วขวาเพื่อหันมอง</span></>, ok: (_, s) => s.walk > 2 && s.turn > 0.5 },
  { bit: 2, isle: true, keys: <><span>เข้าบ้านหาปืน ยืนใกล้ของแล้วกด</span><K k="interact" /></>, touch: <span>เข้าบ้านหาปืน แล้วแตะชื่อของเพื่อเก็บ</span>, ok: (h) => h.guns.some(Boolean) },
  // out of order on purpose: comes up whenever it is needed
  { bit: 32, isle: true, when: (h) => h.hp < 66 && !h.knocked && (has(h, 'gauze') || has(h, 'firstaid')), keys: <><span>เลือดลด กดเพื่อรักษา</span><span className="kk"><K k="gauze" /><K k="firstaid" /></span></>, touch: <span>เลือดลด แตะรูปหัวใจเพื่อรักษา</span>, ok: (_, s) => s.use },
  { bit: 4, when: (h) => h.cur < 3 && !!h.guns[h.cur], keys: <><span>คลิกขวาเพื่อเล็ง</span><span>คลิกซ้ายเพื่อยิง</span></>, touch: <><span>แตะรูปตาเพื่อเล็ง</span><span>แตะปุ่มแดงเพื่อยิง</span></>, ok: (_, s) => s.shot && s.ads },
  { bit: 8, isle: true, keys: <><K k="bag" /><span>เปิดกระเป๋า ใส่กล้องและของแต่งให้ปืน</span></>, touch: <span>แตะรูปเป้ เปิดกระเป๋า ใส่กล้องและของแต่งให้ปืน</span>, ok: (_, s) => s.inv },
  { bit: 16, isle: true, keys: <><K k="map" /><span>เปิดแผนที่ ดูว่าพายุจะเข้าเขตไหน</span></>, touch: <span>แตะรูปแผนที่ ดูว่าพายุจะเข้าเขตไหน</span>, ok: (_, s) => s.map },
];
export const COACH_ALL = 63;
/** Nobody is held up: a step that is not followed goes away by itself. */
const PATIENCE = 80;

/** Teaches by doing: one line at a time, gone as soon as it has been done once, and never shown again. */
export function Coach({ h, touch, isle, ui }: { h: BrHud; touch: boolean; isle: boolean; ui: string | null }) {
  const pf = usePrefs();
  const s = useRef<Seen>({ t: 0, walk: 0, turn: 0, yaw: h.yaw, ads: false, mag: -1, shot: false, inv: false, map: false, use: false });
  const at = useRef({ bit: 0, since: 0 });
  const live = h.phase === 'play' && h.mode === MODE.ground && !h.car && !h.knocked;
  const step = STEPS.find((q) => !(pf.coach & q.bit) && (isle || !q.isle) && (!q.when || q.when(h)));
  useEffect(() => {
    const q = s.current;
    const now = performance.now() / 1000;
    const dt = Math.min(0.5, q.t ? now - q.t : 0);
    q.t = now;
    if (ui === 'inv') q.inv = true;
    if (ui === 'map' && h.phase === 'play') q.map = true;
    if (!live) return;
    if (h.speed > 1) q.walk += dt;
    q.turn += Math.min(0.4, Math.abs(h.yaw - q.yaw));
    q.yaw = h.yaw;
    if (h.ads) q.ads = true;
    if (h.use > 0) q.use = true;
    const mag = h.cur < 3 ? (h.guns[h.cur]?.mag ?? -1) : -1;
    if (mag >= 0 && mag < q.mag) q.shot = true;
    q.mag = mag;
    if (!step) return;
    if (at.current.bit !== step.bit) at.current = { bit: step.bit, since: now };
    if (step.ok(h, q) || now - at.current.since > PATIENCE) prefs.set({ coach: pf.coach | step.bit });
  }, [h, live, step, ui, pf.coach]);
  if (!live || !step || ui || h.ads || h.scope > 0) return null;
  return (
    <div key={step.bit} className="co" role="status">
      <div>{touch ? step.touch : step.keys}</div>
      {touch && <button type="button" onClick={() => prefs.set({ coach: COACH_ALL })}>ข้าม</button>}
    </div>
  );
}
