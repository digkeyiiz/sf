import { useEffect, useState } from 'react';
import { Check, Copy, MessageSquare, Search, Send, Trash2, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { lookHex } from '../shared/avatar';
import { copyText } from '../client/party';
import type { FriendCard, FriendsApi, SearchUser } from '../client/friends';
import { ui } from '../client/uiSound';
import { useChat } from '../client/chat';
import { Blocked, TalkBox } from './Talk';

const GAME_NAME: Record<string, string> = { br: 'เกาะมรสุม', tdm: 'แดงปะทะน้ำเงิน', zom: 'เมืองมรณะ' };

function statusText(f: FriendCard) {
  if (f.status === 'online') return 'ออนไลน์';
  if (f.status === 'match') return `กำลังเล่น${f.game ? ` • ${GAME_NAME[f.game] ?? f.game}` : ''}`;
  return 'ออฟไลน์';
}

export function FriendsTab({ api, onInviteFriend }: { api: FriendsApi; onInviteFriend: (targetAccountId: string) => Promise<void> }) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<SearchUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState('');
  const [talk, setTalk] = useState('');
  const { fresh } = useChat();

  useEffect(() => {
    void api.refresh();
  }, [api.refresh]);

  useEffect(() => {
    const clean = q.trim();
    if (clean.length < 2) {
      setHits([]);
      setSearching(false);
      return;
    }
    let alive = true;
    setSearching(true);
    const t = window.setTimeout(() => {
      void api.search(clean).then((rows) => {
        if (!alive) return;
        setHits(rows);
        setSearching(false);
      });
    }, 240);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [q, api.search]);

  const flash = (t: string) => {
    setMsg(t);
    window.setTimeout(() => setMsg((cur) => (cur === t ? '' : cur)), 3200);
  };

  const doAdd = async (target: string) => {
    setBusyId(target);
    const r = await api.request(target);
    setBusyId('');
    if (!r.ok) return flash(r.error || 'ส่งคำขอไม่สำเร็จ');
    ui.select();
    flash(r.status === 'friend' ? 'เป็นเพื่อนกันแล้ว!' : 'ส่งคำขอเป็นเพื่อนแล้ว');
    if (q.trim().length >= 2) setHits(await api.search(q));
  };

  const doRespond = async (from: string, accept: boolean) => {
    setBusyId(from);
    const r = await api.respond(from, accept);
    setBusyId('');
    if (!r.ok) return flash(r.error || 'ดำเนินการไม่สำเร็จ');
    ui.select();
    flash(accept ? 'รับเป็นเพื่อนเรียบร้อย' : 'ปฏิเสธคำขอแล้ว');
  };

  const doRemove = async (target: string) => {
    setBusyId(target);
    const r = await api.remove(target);
    setBusyId('');
    if (!r.ok) return flash(r.error || 'ลบไม่สำเร็จ');
    ui.back();
  };

  const doInvite = async (target: string) => {
    setBusyId(target);
    try {
      await onInviteFriend(target);
    } finally {
      setBusyId('');
    }
  };

  const copyMine = async () => {
    if (!api.myCode) return;
    if (await copyText(api.myCode)) {
      ui.select();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const onlineNow = api.friends.filter((f) => f.status !== 'offline').length;

  return (
    <div className="fr">
      <section className="fr-col">
        <div className="fr-card fr-me">
          <div>
            <small>รหัสเพื่อนของคุณ</small>
            <b className="num">{api.myCode || '-'}</b>
          </div>
          <button type="button" className="sub" onClick={() => void copyMine()}>
            {copied ? <><Check size={16} />คัดลอกแล้ว</> : <><Copy size={16} />คัดลอกรหัส</>}
          </button>
        </div>

        <div className="fr-card">
          <h3><UserPlus size={18} />ค้นหาและเพิ่มเพื่อน</h3>
          <div className="fr-search">
            <Search size={16} />
            <input
              className="fld"
              placeholder="พิมพ์ชื่อผู้เล่น หรือรหัส WL-..."
              value={q}
              maxLength={24}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && <button type="button" className="mn-icon" aria-label="ล้างคำค้นหา" onClick={() => setQ('')}><X size={15} /></button>}
          </div>
          {msg && <p className="mn-note" style={{ margin: '8px 0 0', color: 'var(--gold)' }}>{msg}</p>}
          {q.trim().length >= 2 && (
            <div className="fr-list" style={{ marginTop: 10 }}>
              {searching && <p className="mn-note">กำลังค้นหา...</p>}
              {!searching && !hits.length && <p className="mn-note">ไม่พบผู้เล่นที่ตรงกับคำค้นหา</p>}
              {hits.map((u) => (
                <div key={u.accountId} className="fr-row">
                  <i className={`fr-av ${u.status}`} style={{ background: lookHex(u.look) }} />
                  <div className="fr-info">
                    <b>{u.name}</b>
                    <small className="num">{u.accountId} • Lv.{u.level}</small>
                  </div>
                  {u.rel === 'friend' ? (
                    <span className="fr-pill ok"><UserCheck size={14} />เพื่อน</span>
                  ) : u.rel === 'out' ? (
                    <span className="fr-pill">รอตอบรับ</span>
                  ) : u.rel === 'in' ? (
                    <button type="button" className="sub" disabled={busyId === u.accountId} onClick={() => void doRespond(u.accountId, true)}>รับเป็นเพื่อน</button>
                  ) : (
                    <button type="button" className="sub" disabled={busyId === u.accountId} onClick={() => void doAdd(u.accountId)}><UserPlus size={15} />เพิ่ม</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {api.incoming.length > 0 && (
          <div className="fr-card">
            <h3>คำขอเป็นเพื่อน ({api.incoming.length})</h3>
            <div className="fr-list">
              {api.incoming.map((r) => (
                <div key={r.accountId} className="fr-row">
                  <i className={`fr-av ${r.status}`} style={{ background: lookHex(r.look) }} />
                  <div className="fr-info">
                    <b>{r.name}</b>
                    <small className="num">{r.accountId} • Lv.{r.level}</small>
                  </div>
                  <div className="fr-act">
                    <button type="button" className="sub" disabled={busyId === r.accountId} onClick={() => void doRespond(r.accountId, true)}><Check size={15} />รับ</button>
                    <button type="button" className="mn-icon" aria-label="ปฏิเสธ" disabled={busyId === r.accountId} onClick={() => void doRespond(r.accountId, false)}><X size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {api.outgoing.length > 0 && (
          <div className="fr-card">
            <h3>รอเพื่อนตอบรับ ({api.outgoing.length})</h3>
            <div className="fr-list">
              {api.outgoing.map((r) => (
                <div key={r.accountId} className="fr-row">
                  <i className={`fr-av ${r.status}`} style={{ background: lookHex(r.look) }} />
                  <div className="fr-info">
                    <b>{r.name}</b>
                    <small className="num">{r.accountId} • Lv.{r.level}</small>
                  </div>
                  <button type="button" className="mn-icon" aria-label="ยกเลิกคำขอ" disabled={busyId === r.accountId} onClick={() => void doRemove(r.accountId)}><X size={16} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="fr-col fr-main">
        <div className="fr-card">
          <h3><Users size={18} />รายชื่อเพื่อน ({api.friends.length}) <small className="fr-on">ออนไลน์ {onlineNow}</small></h3>
          {!api.friends.length ? (
            <p className="mn-note">ยังไม่มีเพื่อนในรายชื่อ ค้นหาชื่อเพื่อนหรือส่งรหัส <b>{api.myCode}</b> ให้เพื่อนได้เลย</p>
          ) : (
            <div className="fr-list">
              {api.friends.map((f) => (
                <div key={f.accountId}>
                <div className="fr-row">
                  <i className={`fr-av ${f.status}`} style={{ background: lookHex(f.look) }} />
                  <div className="fr-info">
                    <b>{f.name}</b>
                    <small className={`fr-st ${f.status}`}>{statusText(f)} • Lv.{f.level}{f.rp ? ` • ${f.rp} RP` : ''}</small>
                  </div>
                  <div className="fr-act">
                    {(f.status !== 'offline' || talk === f.accountId) && f.talk && (
                      <button type="button" className={`sub ${talk === f.accountId ? 'on' : ''}`} aria-expanded={talk === f.accountId} onClick={() => setTalk(talk === f.accountId ? '' : f.accountId)}>
                        <MessageSquare size={14} />คุย{fresh[f.talk] > 0 && <i className="fr-badge">{fresh[f.talk]}</i>}
                      </button>
                    )}
                    {f.status === 'online' && (
                      <button type="button" className="sub" disabled={busyId === f.accountId} onClick={() => void doInvite(f.accountId)}>
                        <Send size={14} />ชวนเล่น
                      </button>
                    )}
                    <button type="button" className="mn-icon" aria-label={`ลบ ${f.name}`} disabled={busyId === f.accountId} onClick={() => void doRemove(f.accountId)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                {talk === f.accountId && <div className="fr-talk"><TalkBox ch="dm" to={f.accountId} id={f.talk} hint={`คุยกับ ${f.name} สองคน`} /></div>}
                </div>
              ))}
            </div>
          )}
          <Blocked />
        </div>
      </section>
    </div>
  );
}
