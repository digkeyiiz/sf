import { useEffect, useState, type FormEvent } from 'react';
import './br.css';
import type { PartyView } from '../shared/party';
import { detectTouchDevice, toggleFullscreenLandscape } from '../../shared/controls';
import { coverUrl } from './cover';
import { Logo } from './Logo';
import { apiUrl } from '../../lib/api';

/** First screen behind an invite link: one name, one button. Kept free of the 3D code so it opens at once. */
export function InviteJoin({ code, name0, busy, error, onJoin, onOther }: { code: string; name0: string; busy: boolean; error: string; onJoin: (name: string) => void; onOther: () => void }) {
  const [name, setName] = useState(name0);
  const [info, setInfo] = useState<{ host: string; names: string[]; full: boolean; phase: PartyView['phase'] } | null>(null);
  useEffect(() => {
    let on = true;
    fetch(apiUrl(`/api/party/${code}`)).then((r) => r.json()).then((d) => on && setInfo(d?.party ?? null)).catch(() => {});
    return () => {
      on = false;
    };
  }, [code]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (detectTouchDevice()) void toggleFullscreenLandscape(true);
    onJoin(name.trim() || `เพื่อน${Math.floor(100 + Math.random() * 900)}`);
  };
  return (
    <>
      <div className="st fd">
        <div className="st-still move" style={{ backgroundImage: `url(${coverUrl()})` }} />
        <div className="st-shade left" />
      </div>
      <form className="mn fd" onSubmit={submit}>
        <header className="mn-top"><h1><Logo /></h1></header>
        <div className="mn-body">
          <div className="mn-col">
            <h2 style={{ fontSize: 46, fontWeight: 700 }}>{info?.host ? `${info.host} ชวนคุณเข้าทีม` : 'เพื่อนชวนคุณเข้าทีม'}</h2>
            <p style={{ fontSize: 19, color: 'var(--mist)', margin: '6px 0 22px' }}>{info?.names.length ? `${info.phase === 'live' ? 'กำลังเล่นอยู่' : 'รออยู่ในห้อง'} ${info.names.length} คน: ${info.names.slice(0, 6).join(', ')}` : 'คุณเป็นคนแรกที่มาถึงห้องนี้'}</p>
            <label style={{ fontSize: 17 }}>ชื่อของคุณในเกม
              <input id="invite-name" className="fld" autoFocus value={name} maxLength={18} onChange={(e) => setName(e.target.value)} style={{ marginTop: 6, height: 52, fontSize: 24 }} />
            </label>
            <button type="submit" className="go" disabled={busy}><b>{busy ? 'กำลังเข้าห้อง' : 'เข้าห้องเพื่อน'}</b></button>
            <p className="mn-note bad" role="alert">{error}</p>
            <button type="button" className="lk" onClick={onOther}>มีรหัสผู้เล่นเดิมอยู่แล้ว</button>
          </div>
        </div>
      </form>
    </>
  );
}
