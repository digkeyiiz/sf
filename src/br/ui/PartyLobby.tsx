import { useEffect, useState } from 'react';
import { Crown, LogOut, Send, UserPlus, Users, X } from 'lucide-react';
import { TEAM_SIZE } from '../shared/party';
import { copyText, inviteText, inviteUrl, type PartyApi } from '../client/party';
import type { FriendsApi } from '../client/friends';
import { preloadBr } from '../client/loader';
import { ui, wakeUiSound } from '../client/uiSound';
import type { StageActor } from '../client/stage';
import { detectTouchDevice, toggleFullscreenLandscape } from '../../shared/controls';
import { Backdrop } from './Backdrop';
import { InviteBox } from './Invite';
import { lookHex, readLook, type Look } from '../shared/avatar';
import { Gift, giftLook, type GiftBox } from './Gift';
import { SIDE } from '../shared/arena';
import { hoverSound, Hull, menuKeys, Option, Stepper } from './parts';
import { Logo } from './Logo';
import { People, RoomNote, TalkBox } from './Talk';
import { useChat } from '../client/chat';

const TEAMS = ['A', 'B', 'C', 'D'];

/** Waiting room for friends: everyone stands on the quay together, everyone can invite, the leader deploys the room. */
export function PartyLobby({ party, friends, gift, onEnter, onLeave }: { party: PartyApi; friends?: FriendsApi; gift?: GiftBox; onEnter: () => void; onLeave: () => void }) {
  const p = party.state!;
  const talk = useChat();
  const [sentTo, setSentTo] = useState<Record<string, boolean>>({});
  const onlineFriends = (friends?.friends ?? []).filter((f) => f.status === 'online' && !p.members.some((m) => m.name === f.name));
  const tdm = p.game === 'tdm';
  const zom = p.game === 'zom';
  // on the bunker field the teams of a room are set against each other
  const teamName = (g: number) => (tdm ? `ฝั่ง${SIDE[g % 2]}${g > 1 ? ' 2' : ''}` : `ทีม ${TEAMS[g]}`);
  const me = p.members.find((m) => m.key === party.you);
  const boss = p.members.find((m) => m.key === p.leader);
  const lead = p.leader === party.you;
  const [pre, setPre] = useState(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let on = true;
    preloadBr((v) => on && setPre(v));
    return () => {
      on = false;
    };
  }, []);
  const n = p.members.length;
  const [seen, setSeen] = useState(n);
  useEffect(() => {
    if (n > seen) ui.select();
    setSeen(n);
  }, [n, seen]);
  const here = p.members.filter((m) => m.online && !m.playing).length;
  const groups = Math.min(TEAMS.length, Math.max(1, ...p.members.map((m) => m.group + 1)) + (n > 1 ? 1 : 0));
  const mine = p.members.filter((m) => m.group === (me?.group ?? 0));
  const [who, setWho] = useState(false);
  const [tried, setTried] = useState<Look | null>(null);
  const actors: StageActor[] = [...mine].sort((a, b) => Number(b.key === party.you) - Number(a.key === party.you)).map((m) => ({ key: m.key === party.you ? 'me' : m.key, look: gift && m.key === party.you ? (tried ?? giftLook(m.look, gift.gift)) : m.look, name: m.name, dim: !m.online }));
  const invite = async () => {
    const url = inviteUrl(p.code);
    if (detectTouchDevice() && typeof navigator.share === 'function') return void navigator.share({ title: 'Silent Isle: Survivors (SIS)', text: inviteText(me?.name ?? ''), url }).catch(() => {});
    if (await copyText(url)) {
      ui.select();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };
  const full = () => {
    if (detectTouchDevice()) void toggleFullscreenLandscape(true);
  };
  const running = p.phase !== 'idle';

  return (
    <>
      <Backdrop view="party" actors={actors} shade="both" />
      <div className="mn fd" onKeyDown={menuKeys} onPointerOver={hoverSound} onPointerDown={wakeUiSound}>
        <header className="mn-top">
          <h1><Logo /></h1>
          <div className="mn-me"><button type="button" className="sub" style={{ background: 'none' }} onClick={() => (ui.back(), onLeave())}><LogOut size={18} />ออกจากห้อง</button></div>
        </header>
        <div className="rm">
          <section>
            <h2>ห้องของ {boss?.name ?? 'เพื่อน'}</h2>
            {Array.from({ length: groups }, (_, g) => {
              const list = p.members.filter((m) => m.group === g);
              const own = me?.group === g;
              if (!list.length && g > 0) return <button key={g} type="button" data-nav className="lk" onClick={() => (ui.step(), party.set({ group: g }))}>แยกไปอยู่{teamName(g)}</button>;
              return (
                <div key={g} className="tm">
                  <header>
                    <b>{teamName(g)}</b>
                    {!own && list.length < TEAM_SIZE ? <button type="button" className="lk" onClick={() => (ui.step(), party.set({ group: g }))}>ย้ายมาทีมนี้</button> : <span className="num">{list.length}/{TEAM_SIZE}</span>}
                  </header>
                  <ul>
                    {list.map((m) => (
                      <li key={m.key} className={m.key === party.you ? 'me' : ''}>
                        <i style={{ background: lookHex(m.look) }} />
                        <span style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 8 }}><b style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</b>{m.key === p.leader && <Crown size={16} aria-label="หัวหน้าห้อง" />}</span>
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          <small style={m.online ? undefined : { color: '#ff9d8c' }}>{!m.online ? 'สัญญาณหลุด' : m.playing ? 'กำลังเล่น' : m.key === party.you ? 'คุณ' : 'พร้อม'}</small>
                          {lead && m.key !== party.you && <button type="button" className="mn-icon" aria-label={`เชิญ ${m.name} ออก`} onClick={() => party.kick(m.key)}><X size={16} /></button>}
                        </span>
                      </li>
                    ))}
                    {own && list.length < TEAM_SIZE && <li><button type="button" data-nav className="add" onClick={() => void invite()}><UserPlus size={20} />{copied ? 'คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย' : `ชวนเพื่อน ว่างอีก ${TEAM_SIZE - list.length} ที่`}</button></li>}
                  </ul>
                </div>
              );
            })}
            {talk.on && <div className="rm-t"><TalkBox ch="room" hint="พิมพ์คุยกันได้ทั้งห้อง คนนอกห้องไม่เห็น" tools={<button type="button" className="mn-icon" aria-label="ปิดเสียงหรือบล็อก" title="ปิดเสียงหรือบล็อก" onClick={() => setWho(true)}><Users size={18} /></button>} /></div>}
          </section>
          <span className="gap" />
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <InviteBox code={p.code} name={me?.name ?? ''} />
            {friends && onlineFriends.length > 0 && (
              <div className="rm-o fr-party">
                <small style={{ color: 'var(--mist)', fontSize: 13 }}>ชวนเพื่อนที่ออนไลน์ ({onlineFriends.length})</small>
                <div className="fr-party-list">
                  {onlineFriends.slice(0, 6).map((f) => (
                    <div key={f.accountId} className="fr-party-row">
                      <i className="fr-av online" style={{ background: lookHex(f.look) }} />
                      <span>{f.name}</span>
                      <button
                        type="button"
                        className="sub"
                        disabled={sentTo[f.accountId]}
                        onClick={async () => {
                          const r = await friends.sendInvite(f.accountId, p.code, p.game);
                          if (r.ok) {
                            ui.select();
                            setSentTo((cur) => ({ ...cur, [f.accountId]: true }));
                          }
                        }}
                      >
                        <Send size={13} />{sentTo[f.accountId] ? 'ส่งแล้ว' : 'ชวน'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="rm-o">
              <Option name="สนาม">{lead ? <Stepper name="สนาม" list={[['br', 'เกาะมรสุม'], ['tdm', 'แดงปะทะน้ำเงิน'], ['zom', 'เมืองมรณะ']]} value={p.game} onChange={(v) => party.set({ game: v as typeof p.game })} /> : <span style={{ textAlign: 'center' }}>{tdm ? 'แดงปะทะน้ำเงิน' : zom ? 'เมืองมรณะ' : 'เกาะมรสุม'}</span>}</Option>
              <Option name="มุมมองทั้งห้อง">{lead ? <Stepper name="มุมมองทั้งห้อง" list={[['tpp', 'บุคคลที่ 3'], ['fpp', 'บุคคลที่ 1']]} value={p.view} onChange={(v) => party.set({ view: v as typeof p.view })} /> : <span style={{ textAlign: 'center' }}>{p.view === 'fpp' ? 'บุคคลที่ 1' : 'บุคคลที่ 3'}</span>}</Option>
              <Option name="เจอกับ">{lead ? <Stepper name="เจอกับ" list={[[0, 'บอทเท่านั้น'], [1, 'ผู้เล่นอื่นด้วย']]} value={p.open ? 1 : 0} onChange={(v) => party.set({ open: v === 1 })} /> : <span style={{ textAlign: 'center' }}>{p.open ? 'ผู้เล่นอื่นด้วย' : 'บอทเท่านั้น'}</span>}</Option>
              {!p.open && <Option name={zom ? 'ความโหด' : 'ความเก่งของบอท'}>{lead ? <Stepper name={zom ? 'ความโหด' : 'ความเก่งของบอท'} list={[['easy', 'ง่าย'], ['normal', 'กลาง'], ['hard', 'ยาก']]} value={p.level} onChange={(level) => party.set({ level })} /> : <span style={{ textAlign: 'center' }}>{{ easy: 'ง่าย', normal: 'กลาง', hard: 'ยาก' }[p.level]}</span>}</Option>}
            </div>
            <div className="br-party-go">
              {running && !me?.done && <button type="button" data-nav className="go" style={{ marginTop: 0 }} onClick={() => (full(), ui.deploy(), onEnter())}><b>{me?.playing ? 'กลับเข้าแมตช์' : 'เข้าไปสมทบ'}</b><em>เพื่อนอยู่ในสนามแล้ว</em></button>}
              {(!running || me?.done) && (lead
                ? <button type="button" data-nav className="go" style={{ marginTop: 0 }} disabled={party.busy} onClick={() => (full(), ui.deploy(), void party.start())}><b>{running ? 'เริ่มรอบใหม่' : 'เริ่มเกม'}</b><em>{here > 1 ? `ไปด้วยกัน ${here} คน` : 'ไปคนเดียว'}</em></button>
                : <div className="go idle" style={{ marginTop: 0 }}><b style={{ fontSize: 24 }}>{running ? 'เพื่อนยังเล่นรอบนี้อยู่' : `รอ ${boss?.name ?? 'หัวหน้าห้อง'} กดเริ่ม`}</b></div>)}
              <p className={`mn-note ${party.error ? 'bad' : ''}`}>{party.error || (pre < 1 ? `เตรียมเกม ${Math.round(pre * 100)}%` : 'พร้อมแล้ว ที่ว่างในทีมเติมด้วยบอท')}</p>
            </div>
          </section>
        </div>
        <Hull />
        {gift && me && <Gift box={gift} me={readLook(me.look)} live={setTried} over />}
      </div>
      {who && <People ch="room" onClose={() => setWho(false)} />}
      <div className="fd nts" aria-live="polite">
        <RoomNote />
        {party.notes.map((q) => <div key={q.id} className="nt">{q.m}</div>)}
      </div>
    </>
  );
}
