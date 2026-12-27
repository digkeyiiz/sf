import { useEffect, useRef, useState } from 'react';
import { Ban, Mic, SendHorizontal, Users, Volume2, VolumeX, X } from 'lucide-react';
import { chat, useChat, type Line } from '../client/chat';
import { micTold } from '../client/voice';
import { ui } from '../client/uiSound';
import { QUICK, SAY_MAX, type Channel } from '../shared/say';
import './talk.css';

function useSend(ch: Channel, to?: string) {
  const [err, setErr] = useState('');
  const t = useRef(0);
  const send = async (text: string) => {
    const r = await chat.say(ch, text, to);
    window.clearTimeout(t.current);
    setErr(r.ok ? '' : r.error ?? '');
    if (!r.ok) t.current = window.setTimeout(() => setErr(''), 3500);
    return r.ok;
  };
  useEffect(() => () => window.clearTimeout(t.current), []);
  return { err, send };
}
function Row({ l, tag }: { l: Line; tag?: boolean }) {
  return <p className={l.me ? 'me' : ''}>{tag && l.ch === 'dm' && <em>เพื่อน</em>}<b translate="no">{l.name}</b><span translate="no">{l.text}</span></p>;
}

/** What the team typed, over the running game: a line stays a few seconds, all of them while typing. */
export function TeamTalk({ open, touch, onClose, onPeople }: { open: boolean; touch: boolean; onClose: () => void; onPeople: () => void }) {
  const c = useChat();
  const [, beat] = useState(0);
  const [text, setText] = useState('');
  const box = useRef<HTMLInputElement>(null);
  const { err, send } = useSend('team');
  const now = Date.now();
  // private lines of friends come along, only while they are new
  const all = [...c.lines.team, ...c.lines.dm.filter((l) => !l.me && now - l.seen < 12_000)].sort((a, b) => a.id - b.id);
  const list = open ? all.slice(touch ? -3 : -7) : all.filter((l) => now - l.seen < 9000).slice(touch ? -2 : -4);
  useEffect(() => {
    if (open || !list.length) return;
    const t = window.setTimeout(() => beat((n) => n + 1), 1000);
    return () => window.clearTimeout(t);
  });
  useEffect(() => {
    if (!open) return;
    void chat.look('team');
    box.current?.focus();
  }, [open]);
  const go = async (t: string) => {
    if (!t.trim()) return onClose();
    if (await send(t)) {
      setText('');
      onClose();
    }
  };
  if (!open && !list.length) return null;
  return (
    <div className={`say-hud ${open ? 'open' : ''}`}>
      {list.length > 0 && <div className="say-l" aria-live="polite">{list.map((l) => <Row key={l.id} l={l} tag />)}</div>}
      {open && (
        <>
          {err && <p className="say-e">{err}</p>}
          {touch && <div className="say-q">{QUICK.map((q) => <button key={q} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => void go(q)}>{q}</button>)}</div>}
          <form onSubmit={(e) => (e.preventDefault(), void go(text))}>
            <input
              ref={box} value={text} maxLength={SAY_MAX} placeholder="พิมพ์คุยกับทีม" aria-label="พิมพ์คุยกับทีม" enterKeyHint="send" autoComplete="off"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') onClose(); }}
              onBlur={() => !touch && onClose()}
            />
            {touch && <button type="submit" className="mn-icon" aria-label="ส่งข้อความ"><SendHorizontal size={18} /></button>}
            {touch && <button type="button" className="mn-icon" aria-label="ปิดเสียงหรือบล็อก" onClick={onPeople}><Users size={18} /></button>}
            {touch && <button type="button" className="mn-icon" aria-label="ปิดแชท" onClick={onClose}><X size={18} /></button>}
          </form>
        </>
      )}
    </div>
  );
}

/** Typed talk as a box on a page: a waiting room, or one friend. */
export function TalkBox({ ch, to, id, hint, tools }: { ch: 'room' | 'dm'; to?: string; /** the friend's conversation */ id?: string; hint: string; tools?: React.ReactNode }) {
  const c = useChat();
  const [text, setText] = useState('');
  const { err, send } = useSend(ch, to);
  const end = useRef<HTMLDivElement>(null);
  const list = ch === 'dm' ? c.lines.dm.filter((l) => l.with === id) : c.lines.room;
  useEffect(() => {
    void chat.look(ch, to);
    if (ch !== 'dm') return;
    chat.read(id ?? '');
    return () => chat.read('');
  }, [ch, to, id]);
  const last = list.at(-1)?.id;
  // newer browsers answer a scroll with a promise, which an effect must not hand back
  useEffect(() => void end.current?.scrollTo({ top: 1e6 }), [last]);
  return (
    <div className="say-box">
      <div className="say-bl" ref={end} aria-live="polite">{list.length ? list.map((l) => <Row key={l.id} l={l} />) : <i>{hint}</i>}</div>
      {err && <p className="say-e">{err}</p>}
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send(text).then((ok) => ok && setText('')); }}>
        <input className="fld" value={text} maxLength={SAY_MAX} placeholder="พิมพ์ข้อความ" aria-label="พิมพ์ข้อความ" enterKeyHint="send" autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
        <button type="submit" className="mn-icon" aria-label="ส่งข้อความ" disabled={!text.trim()}><SendHorizontal size={18} /></button>
        {tools}
      </form>
    </div>
  );
}

/** Mute stops what one person says for me alone; a block parts the two for good, everywhere in the game. */
export function People({ ch, onClose }: { ch: 'team' | 'room'; onClose: () => void }) {
  const c = useChat();
  const [sure, setSure] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => void chat.look(ch), [ch]);
  const act = async (key: string, how: 'mute' | 'block', on: boolean) => {
    const r = await chat.hush(ch, key, how, on);
    setErr(r.ok ? '' : r.error ?? '');
    setSure('');
    if (r.ok) ui.select();
  };
  return (
    <div className="fd pn" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="say-pl">
        <header><h2>ปิดเสียงหรือบล็อก</h2><button type="button" aria-label="ปิด" onClick={onClose} className="mn-icon"><X size={22} /></button></header>
        <p>ปิดเสียง: คุณจะไม่ได้ยินและไม่เห็นข้อความของคนนั้น เขาไม่รู้ตัว<br />บล็อก: ต่างคนต่างไม่ได้ยินกันทุกแมตช์ และเลิกเป็นเพื่อนกัน</p>
        {err && <p className="say-e">{err}</p>}
        <ul>
          {!c.people.length && <li><i>ยังไม่มีผู้เล่นคนอื่นที่นี่</i></li>}
          {c.people.map((p) => (
            <li key={p.key}>
              <b translate="no">{p.name}</b>
              <button type="button" className={`sub ${p.muted ? 'on' : ''}`} aria-pressed={p.muted} onClick={() => void act(p.key, 'mute', !p.muted)}>{p.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}{p.muted ? 'เปิดเสียง' : 'ปิดเสียง'}</button>
              {sure === p.key ? <button type="button" className="sub bad" onClick={() => void act(p.key, 'block', true)}>ยืนยันบล็อก</button> : <button type="button" className="sub" onClick={() => setSure(p.key)}><Ban size={16} />บล็อก</button>}
            </li>
          ))}
        </ul>
        <Blocked ch={ch} />
      </div>
    </div>
  );
}
/** Everybody this player has blocked, to let them back. */
export function Blocked({ ch = 'room' }: { ch?: 'team' | 'room' }) {
  const c = useChat();
  useEffect(() => void chat.look(ch), [ch]);
  if (!c.blocked.length) return null;
  return (
    <div className="say-pb">
      <h3>คนที่บล็อกไว้</h3>
      <ul>{c.blocked.map((p) => <li key={p.key}><b translate="no">{p.name}</b><button type="button" className="sub" onClick={() => void chat.hush(ch, p.key, 'block', false)}>เลิกบล็อก</button></li>)}</ul>
    </div>
  );
}

/** Said once, before the browser puts its own question. */
export function MicCard({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div className="fd pn">
      <div className="say-pl say-mc">
        <i><Mic size={30} /></i>
        <h2>คุยกับทีมด้วยไมค์</h2>
        <p>ได้ยินเฉพาะเพื่อนร่วมทีมในแมตช์นี้ เกมไม่บันทึกเสียงไว้ และปิดไมค์ได้ทุกเมื่อ เบราว์เซอร์จะถามขอใช้ไมค์ ให้กดอนุญาต</p>
        <p>ใส่หูฟังจะช่วยไม่ให้เสียงเกมย้อนเข้าไมค์</p>
        <div><button type="button" className="go" onClick={() => (micTold(true), onYes())}><b>เปิดไมค์</b></button><button type="button" className="sub" onClick={onNo}>ไว้ก่อน</button></div>
      </div>
    </div>
  );
}

/** On a low screen the box of the room is further down the page: a new line shows here and leads to it. */
export function RoomNote() {
  const [l, setL] = useState<Line | null>(null);
  useEffect(() => chat.hear((x) => {
    const box = document.querySelector('.rm-t')?.getBoundingClientRect();
    if (x.ch === 'room' && box && box.top > innerHeight - 90) setL(x);
  }), []);
  useEffect(() => {
    if (!l) return;
    const t = window.setTimeout(() => setL(null), 6000);
    return () => window.clearTimeout(t);
  }, [l]);
  if (!l) return null;
  return <button type="button" className="nt say-n" onClick={() => (setL(null), document.querySelector('.rm-t')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))}><b translate="no">{l.name}</b><span translate="no">{l.text}</span></button>;
}

/** A friend's line while no conversation with them is on screen. */
export function TalkToast({ onOpen }: { onOpen?: () => void }) {
  const [l, setL] = useState<Line | null>(null);
  const shown = useRef(l);
  shown.current = l;
  const c = useChat();
  useEffect(() => chat.hear((x) => x.ch === 'dm' && setL(x)), []);
  useEffect(() => {
    if (!l) return;
    const t = window.setTimeout(() => setL(null), 6000);
    return () => window.clearTimeout(t);
  }, [l]);
  if (!l || !c.fresh[l.with ?? '']) return null;
  return <button type="button" className="fr-toast say-t" onClick={() => (setL(null), onOpen?.())}><b translate="no">{l.name}</b><span translate="no">{l.text}</span></button>;
}
