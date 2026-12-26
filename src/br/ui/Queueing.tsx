import { useEffect, useState } from 'react';
import type { Queue } from '../client/queue';
import { ui } from '../client/uiSound';
import { lookHex, type Look } from '../shared/avatar';
import { TDM } from '../shared/tdm';

/** In line for a match: the clock, how many are waiting, and the team once it is found. */
export function Queueing({ q, name, look }: { q: Queue; name: string; look: Look }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((v) => v + 1), 500);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((Date.now() - q.since) / 1000));
  const tdm = (q.found?.game ?? q.want?.game) === 'tdm';
  const zom = (q.found?.game ?? q.want?.game) === 'zom';
  const first = (q.found?.view ?? q.want?.view) === 'fpp';
  const team = [{ name, look }, ...(q.found?.mates ?? [])];
  return (
    <div className={`mn-col qu ${q.found ? 'hit' : ''}`} role="status">
      <h2>{q.found ? 'พบแมตช์แล้ว' : 'กำลังหาแมตช์'}</h2>
      <p className="qu-w">{tdm ? `แดงปะทะน้ำเงิน ${TDM.side} ต่อ ${TDM.side}` : zom ? 'เมืองมรณะ' : 'เอาตัวรอดบนเกาะ'} {first ? 'มุมมองบุคคลที่ 1' : 'มุมมองบุคคลที่ 3'}</p>
      <div className="qu-n">
        {q.found
          ? <><b className="num">{q.found.people}</b><span>{q.found.people > 1 ? 'ผู้เล่นในแมตช์นี้' : 'ผู้เล่นจริง ที่เหลือเป็นบอท'}</span></>
          : <><b className="num">{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}</b><span>{q.state ? (q.state.waiting > 1 ? `${q.state.waiting} คนอยู่ในคิวเดียวกัน` : 'รอผู้เล่นคนอื่นเข้าคิว') : 'กำลังต่อคิว'}</span></>}
      </div>
      <div className="qu-bar"><i style={{ width: q.found ? '100%' : `${q.state ? Math.max(4, 100 - q.state.left * 5) : 2}%` }} /></div>
      <ul>
        {Array.from({ length: tdm ? 1 : q.found?.squad ?? q.want?.squad ?? 1 }, (_, i) => {
          const m = team[i];
          return <li key={i} className={m ? 'on' : ''}><i style={{ background: m ? lookHex(m.look) : undefined }} />{m ? m.name : q.found ? 'บอท' : 'กำลังหา'}</li>;
        })}
      </ul>
      {!q.found && <>
        <button type="button" className="sub" data-nav onClick={() => (ui.back(), q.leave())}>ออกจากคิว</button>
        <p className="mn-note">ถ้าคนไม่ครบ แมตช์จะเริ่มเองแล้วเติมที่ว่างด้วยบอท</p>
      </>}
    </div>
  );
}
