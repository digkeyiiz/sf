import { useState, type FormEvent } from 'react';
import './br.css';
import { setLang, useLang } from '../../i18n';
import { keep, type AuthReply } from '../../lib/session';
import { HAIRS, NEW_AVATAR, SKINS, type Avatar } from '../shared/avatar';
import { AccountForm } from './Account';
import { coverUrl } from './cover';
import { Logo } from './Logo';
import { Hull } from './parts';

/** First character of a newcomer; everything can be changed later in the wardrobe. */
export function Newcomer({ v, onChange }: { v: Avatar; onChange: (a: Avatar) => void }) {
  return (
    <div className="nw">
      <div className="sw" role="group" aria-label="ตัวละคร">
        <button type="button" aria-pressed={v.sex === 0} onClick={() => onChange({ ...v, sex: 0, hair: HAIRS.indexOf('สั้นเสย') })}>ชาย</button>
        <button type="button" aria-pressed={v.sex === 1} onClick={() => onChange({ ...v, sex: 1, hair: HAIRS.indexOf('ยาวประบ่า') })}>หญิง</button>
      </div>
      <div className="nw-s" role="group" aria-label="สีผิว">
        {SKINS.map((c, i) => <button key={c} type="button" aria-label={`สีผิว ${i + 1}`} aria-pressed={v.skin === i} style={{ background: c }} onClick={() => onChange({ ...v, skin: i })} />)}
      </div>
    </div>
  );
}

/** The very first screen: play at once under any name, or open an account. No 3D code, so it opens at once even on a phone. */
export function Welcome({ name0, busy, error, onStart, onCode, onDone }: { name0: string; busy: boolean; error: string; onStart: (name: string, a: Avatar) => void; onCode: (id: string) => void; onDone: (r: AuthReply) => void }) {
  const lang = useLang();
  const [name, setName] = useState(name0);
  const [who, setWho] = useState<Avatar>(NEW_AVATAR);
  const [way, setWay] = useState<'new' | 'login' | 'register' | 'code'>('new');
  const [id, setId] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (way === 'code') onCode(id.trim().toUpperCase());
    else onStart(name.trim() || `Survivor${Math.floor(100 + Math.random() * 900)}`, who);
  };
  return (
    <>
      <div className="st fd">
        <div className="st-still move" style={{ backgroundImage: `url(${coverUrl()})` }} />
        <div className="st-shade left" />
      </div>
      <div className="mn fd wl">
        <button type="button" className="mn-lang" aria-label={lang === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'} onClick={() => setLang(lang === 'th' ? 'en' : 'th')}><span aria-current={lang === 'th' || undefined}>TH</span><span aria-current={lang === 'en' || undefined}>EN</span></button>
        <div className="mn-body">
          <div className="wl-h">
            <h1><Logo big /></h1>
            <p className="wl-p">เกาะเงียบกำลังถูกพายุกลืนกิน มีเพียงผู้รอดชีวิตคนสุดท้ายเท่านั้นที่ได้กลับฝั่ง</p>
          </div>
          <div className="mn-col">
            {way === 'login' || way === 'register' ? (
              <>
                <AccountForm key={way} way0={way} guest={false} onDone={(r) => (keep(r), onDone(r))} />
                <button type="button" className="lk" onClick={() => setWay('new')}>เล่นเลยโดยไม่สมัคร</button>
              </>
            ) : (
              <form onSubmit={submit}>
                {way === 'code' ? (
                  <label>รหัสผู้เล่นเดิม
                    <input key="id" id="player-id" className="fld" autoFocus autoCapitalize="characters" autoComplete="off" placeholder="เช่น SF-A1B2C3" value={id} maxLength={24} onChange={(e) => setId(e.target.value)} />
                  </label>
                ) : (
                  <>
                    <label>ชื่อของคุณในเกม
                      <input key="name" id="player-name" className="fld" autoComplete="nickname" placeholder="ตั้งชื่ออะไรก็ได้" value={name} maxLength={18} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <Newcomer v={who} onChange={setWho} />
                  </>
                )}
                <button type="submit" className="go" disabled={busy || (way === 'code' && id.trim().length < 4)}><b>{busy ? 'กำลังเข้าเกม' : 'เข้าเกม'}</b><em>{way === 'code' ? '' : 'ไม่ต้องสมัครสมาชิก'}</em></button>
                <p className="mn-note bad" role="alert">{error}</p>
                <div className="wl-l">
                  <button type="button" className="sub" onClick={() => setWay('login')}>เข้าสู่ระบบ</button>
                  <button type="button" className="sub" onClick={() => setWay('register')}>สมัครสมาชิก</button>
                  <button type="button" className="lk" onClick={() => setWay(way === 'code' ? 'new' : 'code')}>{way === 'code' ? 'เริ่มใหม่ด้วยชื่อ' : 'มีรหัสผู้เล่นเดิม'}</button>
                </div>
              </form>
            )}
          </div>
        </div>
        <Hull />
      </div>
    </>
  );
}
