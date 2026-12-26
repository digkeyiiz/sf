import { useEffect } from 'react';
import { Bomb, Crosshair, Droplets, Hand, HeartPulse, Shield, Skull, Weight } from 'lucide-react';
import type { BrHud } from '../client/BrGame';
import { KINDS, PERKS, STAGES } from '../shared/horde';
import { KITS } from '../shared/tdm';
import { GUNS } from '../shared/items';
import { ItemIcon } from './ItemIcon';
import { ui } from '../client/uiSound';
import { label } from '../client/prefs';

type Z = NonNullable<BrHud['zom']>;
const ICON = [Crosshair, Skull, Hand, Shield, Droplets, Bomb, HeartPulse, Weight] as const;
const KEYS = ['7', '8', '9'];
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.max(0, t) % 60).padStart(2, '0')}`;

/** What to do now, and how much of it is left. */
export function StageBar({ z }: { z: Z }) {
  const st = STAGES[z.s];
  const boss = z.hp >= 0;
  if (z.rest) return (
    <div className="zs">
      <span>{z.s ? `พักหายใจ ด่านต่อไป ${z.s + 1}` : 'เตรียมตัว ด่าน 1'}</span>
      <b>{st.name}</b>
      <p>{st.note}</p>
      <time className={`num ${z.left < 6 ? 'hot' : ''}`}>{clock(z.left)}</time>
    </div>
  );
  const k = boss ? z.hp / 100 : st.goal === 'fix' ? (z.n + z.pts.reduce((a, v, i) => a + (i % 5 === 4 && z.pts[i - 1] !== 2 ? v / 100 : 0), 0)) / z.of : z.n / Math.max(1, z.of);
  return (
    <div className={`zs ${boss ? 'boss' : ''}`}>
      <span>{`ด่าน ${z.s + 1} จาก ${STAGES.length}`}</span>
      <b>{boss ? KINDS[5].name : st.name}</b>
      <i><u style={{ width: `${Math.min(100, k * 100)}%` }} /></i>
      <p>{st.note}{boss ? null : z.left >= 0 ? <em className="num">{clock(z.left)}</em> : <em className="num">{`${z.n}/${z.of}`}</em>}</p>
    </div>
  );
}

/** Three cards, one may be kept. */
export function Perks({ z, touch, onPick }: { z: Z; touch: boolean; onPick: (i: number) => void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const i = KEYS.indexOf(e.key);
      if (i >= 0 && !e.repeat) (ui.deploy(), onPick(i));
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onPick]);
  return (
    <div className="zp" role="group" aria-label="เลือกความสามารถ">
      {z.pick.map((p, i) => {
        const I = ICON[p] ?? Shield;
        const n = z.mine[p] ?? 0;
        return (
          <button key={p} type="button" onClick={() => (ui.deploy(), onPick(i))}>
            <I size={touch ? 24 : 34} strokeWidth={1.6} />
            <b>{PERKS[p].name}</b>
            <span>{PERKS[p].note}</span>
            <small>{n ? `มีแล้ว ${n} ขั้น` : 'ยังไม่มี'}{!touch && <kbd>{KEYS[i]}</kbd>}</small>
          </button>
        );
      })}
    </div>
  );
}
export function PerkRow({ z }: { z: Z }) {
  return <div className="zr">{z.mine.map((n, i) => { const I = ICON[i]; return n && I ? <span key={i} title={PERKS[i].name}><I size={18} />{n > 1 && <small className="num">{n}</small>}</span> : null; })}</div>;
}

/** Tab in the overrun town: gun for the next stage, what was picked so far. */
export function TownSheet({ z, touch, onKit, onPick, onClose }: { z: Z; touch: boolean; onKit: (i: number) => void; onPick: (i: number) => void; onClose: () => void }) {
  return (
    <div className="pn fs" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div>
        {z.pick.length > 0 && <><h3>เลือกความสามารถ<small>เก็บได้ 1 ใน 3</small></h3><Perks z={z} touch={touch} onPick={onPick} /></>}
        <h3>อาวุธ<small>{z.rest ? 'ช่วงพัก เปลี่ยนได้ทันที' : 'เปลี่ยนได้ตอนพักหรือหลังล้ม'}</small></h3>
        <div className="kp" role="group" aria-label="อาวุธ">
          {KITS.map((k, i) => (
            <button key={k.id} type="button" aria-pressed={z.kit === i} onClick={() => (ui.step(), onKit(i))}>
              <ItemIcon id={k.gun} big /><b>{k.name}</b><small>{GUNS[k.gun].name}{k.scope > 0 ? ` กล้อง ${k.scope}x` : ''}</small>
            </button>
          ))}
        </div>
        {z.mine.some((n) => n > 0) && <><h3>ความสามารถที่มี</h3><ul className="zl">{z.mine.map((n, i) => { const I = ICON[i]; return n && I ? <li key={i}><I size={20} /><b>{PERKS[i].name}</b><span>{PERKS[i].note}</span><small className="num">x{n}</small></li> : null; })}</ul></>}
        <button type="button" className="sub" onClick={onClose}>{touch ? 'กลับไปเล่น' : `กลับไปเล่น (${label('bag')})`}</button>
      </div>
    </div>
  );
}
