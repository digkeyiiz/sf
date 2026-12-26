import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLang } from '../../i18n';
import { auth, googleButton, googleId, keep, type AuthReply, type Links } from '../../lib/session';
import { copyText } from '../client/party';
import { ui } from '../client/uiSound';

type Way = 'login' | 'register' | 'reset';
const TITLE: Record<Way, string> = { login: 'เข้าสู่ระบบ', register: 'สมัครสมาชิก', reset: 'ตั้งรหัสผ่านใหม่' };

/** Google's button, or nothing while the site has no Google key. */
export function GoogleRow({ onReply }: { onReply: (r: AuthReply) => void }) {
  const lang = useLang();
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [ask, setAsk] = useState<{ credential: string; name: string; level: number } | null>(null);
  const done = useRef(onReply);
  done.current = onReply;
  useEffect(() => {
    let live = true;
    void googleId().then((id) => {
      if (!live || !id) return;
      setOn(true);
      void googleButton(box.current!, lang, (credential) => {
        void auth.google(credential).then((r) => {
          if (r.code === 'exists') return setAsk({ credential, name: r.name ?? '', level: r.level ?? 1 });
          done.current(r);
        });
      }).then((ok) => live && !ok && setOn(false));
    });
    return () => {
      live = false;
    };
  }, [lang]);
  return (
    <div className="ac-g" hidden={!on}>
      <div ref={box} />
      {ask && (
        <div className="ac-ask" role="alertdialog" aria-label="บัญชี Google นี้มีตัวละครอยู่แล้ว">
          <p>บัญชี Google นี้มีตัวละคร <b>{ask.name}</b> เลเวล {ask.level} อยู่แล้ว จะสลับไปเล่นตัวนั้นไหม ตัวละครที่เล่นอยู่ตอนนี้จะไม่ถูกรวมเข้าไป</p>
          <button type="button" className="sub" onClick={() => void auth.google(ask.credential, true).then((r) => (setAsk(null), done.current(r)))}>สลับไปตัวนั้น</button>
          <button type="button" className="sub" onClick={() => setAsk(null)}>เล่นตัวเดิมต่อ</button>
        </div>
      )}
    </div>
  );
}

/** One form for signing in, signing up and setting a new password. A guest who signs up keeps everything earned so far. */
export function AccountForm({ way0 = 'login', guest, onDone }: { way0?: Way; guest: boolean; onDone: (r: AuthReply) => void }) {
  const [way, setWay] = useState<Way>(way0);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [code, setCode] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [kept, setKept] = useState<AuthReply | null>(null);
  const [copied, setCopied] = useState(false);
  const finish = (r: AuthReply) => {
    setBusy(false);
    if (!r.ok) return setError(r.error || 'ไม่สำเร็จ ลองใหม่อีกครั้ง');
    ui.select();
    keep(r);
    // the recovery code is shown once and only here
    if (r.recovery) setKept(r);
    else onDone(r);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    void (way === 'login' ? auth.login(user.trim(), pass) : way === 'register' ? auth.register({ username: user.trim(), password: pass }) : auth.reset(user.trim(), code.trim(), pass)).then(finish);
  };
  if (kept) return (
    <div className="ac">
      <h3>เก็บรหัสกู้คืนนี้ไว้</h3>
      <p>ถ้าลืมรหัสผ่าน ใช้รหัสนี้ตั้งใหม่ได้ เราแสดงให้ดูครั้งเดียว</p>
      <button type="button" className="ac-code num" onClick={() => void copyText(kept.recovery!).then((ok) => ok && setCopied(true))}>{kept.recovery}</button>
      <p className="mn-note">{copied ? 'คัดลอกแล้ว เก็บไว้ในที่ปลอดภัย' : 'แตะที่รหัสเพื่อคัดลอก'}</p>
      <button type="button" className="go" onClick={() => onDone(kept)}><b>เก็บไว้แล้ว</b></button>
    </div>
  );
  return (
    <form className="ac" onSubmit={submit}>
      <h3>{TITLE[way]}</h3>
      {way === 'register' && guest && <p>เลเวล เหรียญ และชุดที่มีอยู่จะย้ายมาอยู่กับบัญชีนี้ทั้งหมด</p>}
      <label>ชื่อผู้ใช้
        <input id="acc-user" className="fld" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="a-z และ 0-9" value={user} maxLength={20} onChange={(e) => setUser(e.target.value)} />
      </label>
      {way === 'reset' && <label>รหัสกู้คืน
        <input id="acc-code" className="fld" autoComplete="off" autoCapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX" value={code} maxLength={24} onChange={(e) => setCode(e.target.value)} />
      </label>}
      <label>{way === 'reset' ? 'รหัสผ่านใหม่' : 'รหัสผ่าน'}
        <span className="ac-p">
          <input id="acc-pass" className="fld" type={show ? 'text' : 'password'} autoComplete={way === 'login' ? 'current-password' : 'new-password'} placeholder={way === 'login' ? '' : 'อย่างน้อย 8 ตัว'} value={pass} maxLength={72} onChange={(e) => setPass(e.target.value)} />
          <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'ซ่อน' : 'แสดง'}</button>
        </span>
      </label>
      <button type="submit" className="go" disabled={busy || user.trim().length < 3 || pass.length < 8}><b>{busy ? 'รอสักครู่' : TITLE[way]}</b></button>
      <p className="mn-note bad" role="alert">{error}</p>
      <GoogleRow onReply={finish} />
      <div className="ac-l">
        {way !== 'login' && <button type="button" className="lk" onClick={() => (setWay('login'), setError(''))}>มีบัญชีแล้ว เข้าสู่ระบบ</button>}
        {way !== 'register' && <button type="button" className="lk" onClick={() => (setWay('register'), setError(''))}>ยังไม่มีบัญชี สมัครสมาชิก</button>}
        {way === 'login' && <button type="button" className="lk" onClick={() => (setWay('reset'), setError(''))}>ลืมรหัสผ่าน</button>}
      </div>
    </form>
  );
}

/** Account page inside the menu. */
export function AccountPane({ jobs, name, link, onName, onDone, onOut }: { /** level and daily jobs, for screens too small to show them on the first page */ jobs: ReactNode; name: string; link: Links; onName: (n: string) => void; onDone: (r: AuthReply) => void; onOut: () => void }) {
  const [n, setN] = useState(name);
  const [sure, setSure] = useState(false);
  const safe = !!link.user || link.google;
  return (
    <div className="ac-pane">
      <section>
        <div className="ac-j">{jobs}</div>
        <h2>บัญชีของคุณ</h2>
        <form className="ac" onSubmit={(e) => { e.preventDefault(); if (n.trim() && n.trim() !== name) onName(n.trim()); }}>
          <label>ชื่อในเกม
            <span className="ac-p">
              <input id="acc-name" className="fld" autoComplete="nickname" value={n} maxLength={18} onChange={(e) => setN(e.target.value)} />
              <button type="submit" disabled={!n.trim() || n.trim() === name}>บันทึก</button>
            </span>
          </label>
        </form>
        <dl className="ac-s">
          <div><dt>ชื่อผู้ใช้</dt><dd>{link.user || 'ยังไม่ได้ตั้ง'}</dd></div>
          <div><dt>Google</dt><dd>{link.google ? 'ผูกแล้ว' : 'ยังไม่ได้ผูก'}</dd></div>
        </dl>
        {!safe && <p className="ac-w">ตอนนี้เล่นแบบผู้เยี่ยมชม ถ้าล้างเบราว์เซอร์หรือเปลี่ยนเครื่อง เลเวลและของจะหาย สมัครสมาชิกเพื่อเก็บไว้ถาวร</p>}
        {sure
          ? <div className="ac-o"><span>{safe ? 'ออกจากบัญชีบนเครื่องนี้ไหม' : 'ยังไม่ได้ผูกบัญชี ถ้าออกตอนนี้จะกลับมาตัวละครนี้ไม่ได้อีก'}</span><button type="button" className="sub" onClick={onOut}>ออก</button><button type="button" className="sub" onClick={() => setSure(false)}>ยังไม่ออก</button></div>
          : <button type="button" className="lk" onClick={() => setSure(true)}>ออกจากบัญชี</button>}
      </section>
      <section>
        {!link.user ? <AccountForm way0="register" guest onDone={onDone} /> : !link.google ? <div className="ac"><h3>ผูกกับ Google</h3><p>ผูกไว้แล้วเข้าเกมได้โดยไม่ต้องพิมพ์รหัสผ่าน</p><GoogleRow onReply={(r) => r.ok && (keep(r), onDone(r))} /><NoGoogle /></div> : <div className="ac"><h3>บัญชีปลอดภัยแล้ว</h3><p>เข้าเล่นจากเครื่องไหนก็ได้ด้วยชื่อผู้ใช้หรือ Google</p></div>}
      </section>
    </div>
  );
}
function NoGoogle() {
  const [off, setOff] = useState(false);
  useEffect(() => void googleId().then((id) => setOff(!id)), []);
  return off ? <p className="mn-note">เว็บนี้ยังไม่ได้เปิดใช้ Google</p> : null;
}
