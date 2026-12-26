import { useEffect, useState } from 'react';
import type { BrHud } from '../client/BrGame';
import { ItemIcon } from './ItemIcon';
import { GUNS } from '../shared/items';
import { SIDE, SIDE_HEX } from '../shared/arena';
import { KITS, TDM } from '../shared/tdm';
import { ui } from '../client/uiSound';
import { label } from '../client/prefs';

type F = NonNullable<BrHud['field']>;
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.max(0, t) % 60).padStart(2, '0')}`;

/** Score of both sides with the clock between them. */
export function ScoreBar({ f }: { f: F }) {
  const S = ({ i, n }: { i: 0 | 1; n: number }) => (
    <div className={`sb-s ${i ? 'r' : ''} ${f.side === i ? 'own' : ''}`} style={{ ['--c' as string]: SIDE_HEX[i] }}>
      <span>{SIDE[i]}</span><b className="num">{n}</b><i><u style={{ width: `${Math.min(100, (n / TDM.goal) * 100)}%` }} /></i>
    </div>
  );
  return <div className="sb"><S i={0} n={f.red} /><time className={`num ${f.left < 31 ? 'hot' : ''}`}>{clock(f.left)}</time><S i={1} n={f.blue} /></div>;
}

export function KitPick({ f, onKit }: { f: F; onKit: (i: number) => void }) {
  return (
    <div className="kp" role="group" aria-label="อาวุธ">
      {KITS.map((k, i) => (
        <button key={k.id} type="button" aria-pressed={f.kit === i} onClick={() => (ui.step(), onKit(i))}>
          <ItemIcon id={k.gun} big />
          <b>{k.name}</b><small>{GUNS[k.gun].name}{k.scope > 0 ? ` กล้อง ${k.scope}x` : ''}</small>
        </button>
      ))}
    </div>
  );
}
export function Board({ f }: { f: F }) {
  return (
    <div className="bd">
      {([f.side, 1 - f.side] as Array<0 | 1>).map((s) => (
        <section key={s} style={{ ['--c' as string]: SIDE_HEX[s] }}>
          <h3>ฝั่ง{SIDE[s]}<span className="num">{s ? f.blue : f.red}</span></h3>
          <ol>
            {f.list.filter((p) => p.team === s).map((p) => <li key={p.idx} className={p.you ? 'you' : ''}><b>{p.name}</b>{p.bot && <small>บอท</small>}<span className="num">{p.k}</span><span className="num">{p.d}</span></li>)}
          </ol>
        </section>
      ))}
    </div>
  );
}
/** Down for a few seconds: who did it, when it goes on, and with what. */
export function Fallen({ f, by, onKit }: { f: F; by: string; onKit: (i: number) => void }) {
  const [t, setT] = useState(f.back);
  useEffect(() => setT(f.back), [f.back]);
  return (
    <div className="fl">
      <div className="hd">{by ? `ถูก ${by} กำจัด` : 'ถูกกำจัด'}</div>
      <p>กลับสนามใน <b className="num">{Math.max(0, Math.ceil(t))}</b> วินาที เลือกอาวุธรอบหน้าได้เลย</p>
      <KitPick f={f} onKit={onKit} />
    </div>
  );
}
/** Tab on the field: figures of both sides and the choice of weapons. */
export function FieldSheet({ f, touch, onKit, onClose }: { f: F; touch: boolean; onKit: (i: number) => void; onClose: () => void }) {
  return (
    <div className="pn fs" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div>
        <Board f={f} />
        <h3>อาวุธ<small>{f.home ? 'อยู่ในฐาน เปลี่ยนได้ทันที' : 'เริ่มใช้หลังเกิดใหม่'}</small></h3>
        <KitPick f={f} onKit={onKit} />
        <button type="button" className="sub" onClick={onClose}>{touch ? 'กลับไปเล่น' : `กลับไปเล่น (${label('bag')})`}</button>
      </div>
    </div>
  );
}
