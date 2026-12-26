import { useId, type CSSProperties } from 'react';
import { HELM_DUR, VEST_DUR, type ItemId } from '../shared/items';
import type { BrHud } from '../client/BrGame';
import { ItemIcon } from './ItemIcon';

const css = (v: Record<string, string | number>) => v as CSSProperties;
/** 1 to 3 for anything worn, 0 for the rest. */
export const levelOf = (id: ItemId | string): 0 | 1 | 2 | 3 => (Number(/^(?:vest|helmet|bag)([123])$/.exec(id)?.[1] ?? 0) as 0 | 1 | 2 | 3);
/** Linen, shallow sea, turmeric: the same three colours wherever a level is shown. */
export const Lv = ({ n, long }: { n: number; long?: boolean }) => (n ? <span className={`lv lv${n}`}>{long ? 'ระดับ ' : ''}{n}</span> : null);

/** Side of a long-tail boat, prow to the right. The hull is as full as you are well; the water below it is your breath. */
const HULL = 'M3 15H262C292 15 313 9 332 1L338 3.500C331 23 313 38 283 38H27C14 38 6 29 3 15Z';
export function Hull({ h, slim }: { h: BrHud; slim?: boolean }) {
  const id = useId().replace(/:/g, '');
  const x = (v: number) => css({ transform: `scaleX(${Math.max(0, Math.min(1, v / 100))})` });
  return (
    <svg className={`life ${h.hp < 30 ? 'low' : ''} ${slim ? 'slim' : ''}`} viewBox={slim ? '0 0 340 40' : '0 0 340 50'} aria-label={`เลือด ${Math.ceil(h.hp)}`}>
      <defs>
        <clipPath id={`${id}c`}><path d={HULL} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="10" x2="0" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fffaf0" /><stop offset=".45" stopColor="#f6e7c4" /><stop offset=".46" stopColor="#ecd6a4" /><stop offset="1" stopColor="#c99d58" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="10" x2="0" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffb59b" /><stop offset=".46" stopColor="#f0674a" /><stop offset="1" stopColor="#a92c19" /></linearGradient>
      </defs>
      <path d={HULL} fill="rgb(5 22 26 / .36)" />
      <g clipPath={`url(#${id}c)`}>
        <rect className="soon" width="300" height="50" style={x(h.hp + h.boost)} />
        <rect className="ghost" width="300" height="50" style={x(h.hp)} />
        <rect className="now" width="300" height="50" style={x(h.hp)} fill={`url(#${id}${h.hp < 30 ? 'l' : 'g'})`} />
        <path d="M30 26.500H300M75 15V26.500M150 15V26.500M225 15V26.500M40 26.500V38M112 26.500V38M187 26.500V38M262 26.500V38" stroke="#0b2327" strokeOpacity=".22" fill="none" />
        <path d="M297 0L306 40H315L306 0Z" fill="#cf4630" /><path d="M306 0L315 40H321L312 0Z" fill="#f8efd9" /><path d="M312 0L321 40H330L321 0Z" fill="#1f7f8f" /><path d="M321 0L330 40H345V0Z" fill="#f4b833" />
      </g>
      <path d={HULL} fill="none" stroke="#f8efd9" strokeOpacity=".72" strokeWidth="1.2" />
      <path d="M26 26.5L30 23L34 26.5L30 30Z" fill="#f4b833" fillOpacity=".78" />
      <path d="M1 11.500H262C292 11.500 311 6 329 -1.500" fill="none" stroke="#f4b833" strokeWidth="1.9" strokeLinecap="round" />
      {!slim && <g className={`wake ${h.spent ? 'out' : ''} ${h.wind < 0.97 ? 'on' : ''}`} fill="none" strokeWidth="2.600" strokeLinecap="round">
        <path pathLength="100" d="M8 45q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="rgb(5 22 26 / .3)" strokeWidth="4.500" />
        <path pathLength="100" d="M8 45q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="currentColor" strokeDasharray={`${h.wind * 100} 200`} />
      </g>}
    </svg>
  );
}

/** One thing worn: what it is, its level, and what is left of it in as many pieces as it has levels. */
function Badge({ id, n, v, few, empty }: { id: ItemId; n: number; v: number; few: boolean; empty: string }) {
  if (!n) return <span className="gb no" aria-label={empty}><ItemIcon id={id} /></span>;
  return (
    <span className={`gb lv${n} ${few ? 'few' : ''}`}>
      <ItemIcon id={id} /><b className="num">{n}</b>
      <i>{Array.from({ length: n }, (_, i) => <u key={i} style={css({ '--v': `${Math.max(0, Math.min(1, v * n - i)) * 100}%` })} />)}</i>
    </span>
  );
}
/** What hurts: blood running, a bad leg, a shaking arm. Gone with a bandage or with time. */
function Sores({ s, hid }: { s: BrHud['sore']; hid: BrHud['hid'] }) {
  if (!s.bleed && !s.leg && !s.arm && !hid) return null;
  return (
    <span className="so">
      {hid > 0 && <span className={`veil v${hid}`} role="img" aria-label={hid > 1 ? 'ซ่อนตัวในหญ้า' : 'ซ่อนตัวได้บางส่วน'}><svg viewBox="0 0 24 24"><path d="M4 22C4.500 15 3.500 9.500 1.500 6c4.200 2.600 6 7 6.200 11C8 11 9.500 5.500 13 1.500c-1.200 5.200-1.600 10.300-1.200 14.500 1.300-4.300 4.500-8 9.700-9.500-3.600 4-5 9.500-5 15.500z" /></svg></span>}
      {s.bleed > 0 && <span className={`on n${s.bleed}`} role="img" aria-label="เลือดไหล"><svg viewBox="0 0 24 24"><path d="M12 2.500c3.600 4.600 6.500 8.200 6.500 12a6.500 6.500 0 0 1-13 0c0-3.800 2.900-7.400 6.500-12z" />{s.bleed > 1 && <path className="hi" d="M8.600 14.800a3.600 3.600 0 0 0 3.200 3.500" />}</svg></span>}
      {s.leg && <span role="img" aria-label="ขาเจ็บ"><svg viewBox="0 0 24 24"><path d="M8.500 2h6l-.6 8.600 1 6.400 4.600 2.600V22H9.300l-.5-5.600L8 10.500z" /><path className="hi" d="M8.300 11.300l6-1.800M8.700 14l5.800-1.700" /></svg></span>}
      {s.arm && <span role="img" aria-label="แขนเจ็บ"><svg viewBox="0 0 24 24"><path d="M3 6.200 6.800 3l5.400 7.400 7.200-3.600L21.500 11l-9.700 5.800L9.300 16z" /><path className="hi" d="M7.700 9.400l3.200-2.500M9.700 12l3-2.600" /></svg></span>}
    </span>
  );
}
export function GearRow({ h }: { h: BrHud }) {
  const vd = h.vest ? h.vestDur / VEST_DUR[h.vest] : 0;
  const hd = h.helmet ? h.helmetDur / HELM_DUR[h.helmet] : 0;
  const full = h.cap ? h.load / h.cap : 0;
  return (
    <>
      <Badge id={`helmet${h.helmet || 1}` as ItemId} n={h.helmet} v={hd} few={hd < 0.35} empty="ยังไม่มีหมวก" />
      <Badge id={`vest${h.vest || 1}` as ItemId} n={h.vest} v={vd} few={vd < 0.35} empty="ยังไม่มีเกราะ" />
      {!h.field && !h.zom && <Badge id={`bag${h.bag || 1}` as ItemId} n={h.bag} v={full} few={full > 0.94} empty="ยังไม่มีเป้" />}
      <Sores s={h.sore} hid={h.hid} />
    </>
  );
}
