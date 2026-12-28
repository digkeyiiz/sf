import { DEAD } from '../shared/horde';
import { useState } from 'react';
import type { Career } from '../shared/rank';
import { CareerTab, RankName } from './Career';
import { Anchor, Maximize, Minimize, Shirt, SlidersHorizontal, Trophy, Users } from 'lucide-react';
import type { ControlSettings } from '../../shared/controls';
import type { BotLevel } from '../shared/sim';
import type { WeatherId } from '../client/weather';
import type { StageActor } from '../client/stage';
import { ui, uiVolume, wakeUiSound } from '../client/uiSound';
import type { Queue } from '../client/queue';
import type { SquadSize, Want } from '../shared/queue';
import { setLang, useLang } from '../../i18n';
import { Logo } from './Logo';
import { Queueing } from './Queueing';
import { Backdrop } from './Backdrop';
import { Settings } from './Settings';
import { Choice, hoverSound, Hull, menuKeys, Option } from './parts';
import { Wardrobe, type Locker } from './Wardrobe';
import { CoinCount, Jobs, LevelBar } from './Jobs';
import { AccountPane } from './Account';
import type { AuthReply, Links } from '../../lib/session';
import type { Day } from '../shared/avatar';
import { packLook, type Look } from '../shared/avatar';
import { Gift, giftLook, type GiftBox } from './Gift';
import { TDM, type GameKind, type ViewKind } from '../shared/tdm';
import type { FriendsApi } from '../client/friends';
import { FriendsTab } from './Friends';
import { useChat } from '../client/chat';
import { TalkToast } from './Talk';
import { WorldChat } from './WorldChat';

const LEVELS = [['easy', 'ง่าย'], ['normal', 'กลาง'], ['hard', 'ยาก']] as const;
const SKIES = [['any', 'สุ่ม'], ['clear', 'แดดบ่าย'], ['golden', 'ยามเย็น'], ['mist', 'หมอกเช้า'], ['rain', 'ฝนตก']] as const;
type Mode = 'bots' | 'friends' | 'online';

const memo = <T,>(k: string, ok: readonly T[], d: T): T => {
  try {
    const v = JSON.parse(localStorage.getItem('sf_br_menu') || '{}')[k] as T;
    return ok.includes(v) || (!ok.length && typeof v === typeof d) ? v : d;
  } catch {
    return d;
  }
};
const keep = (k: string, v: unknown) => {
  try {
    localStorage.setItem('sf_br_menu', JSON.stringify({ ...JSON.parse(localStorage.getItem('sf_br_menu') || '{}'), [k]: v }));
  } catch {
    /* storage unavailable */
  }
};
export function FullscreenButton() {
  const [on, setOn] = useState(() => !!document.fullscreenElement);
  if (!document.documentElement.requestFullscreen) return null;
  return (
    <button type="button" className="mn-icon" aria-label={on ? 'ออกจากเต็มจอ' : 'เต็มจอ'} title={on ? 'ออกจากเต็มจอ' : 'เต็มจอ'} onClick={() => {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      void p.catch(() => {}).then(() => setOn(!!document.fullscreenElement));
    }}>{on ? <Minimize size={20} /> : <Maximize size={20} />}</button>
  );
}

export function LangButton() {
  const l = useLang();
  return <button type="button" className="mn-lang" lang={l === 'th' ? 'en' : 'th'} aria-label={l === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'} onClick={() => (ui.step(), setLang(l === 'th' ? 'en' : 'th'))}><span aria-current={l === 'th'}>TH</span><span aria-current={l === 'en'}>EN</span></button>;
}

const GAMES = [['br', 'เกาะมรสุม', 'เอาชีวิตรอด • 50 คน'], ['tdm', 'แดงปะทะน้ำเงิน', `${TDM.side}v${TDM.side} • เกิดใหม่ตลอด`], ['zom', 'เมืองมรณะ', 'Co-op 4 คน • 8 ด่าน']] as const;
const VIEWS = [['tpp', 'บุคคลที่ 3'], ['fpp', 'บุคคลที่ 1']] as const;

/** Everything about the signed-in player that the menu shows or changes. Absent in the offline build. */
export interface Me extends Locker {
  name: string;
  link: Links;
  day: Day | undefined;
  career: Career | null;
  rename(n: string): void;
  claim(i: number): void;
  linked(r: AuthReply): void;
  /** a present nobody has opened yet */
  gift?: GiftBox;
  leave(): void;
}
export interface Solo { name: string; level: BotLevel; look: Look; squad: number; weather: WeatherId | 'any'; game: GameKind; view: ViewKind }

/** Main menu: the island itself is the picture, the words stay on the left. */
export function BrStart({ onSolo, queue, onParty, onCode, partyBusy = false, partyError = '', me, friends, onInviteFriend, onlineCount, connected = true, settings, onSettings }: {
  onSolo: (s: Solo) => void;
  queue?: Queue;
  onParty?: (game: GameKind, view: ViewKind) => void;
  onCode?: (code: string) => void;
  partyBusy?: boolean;
  partyError?: string;
  me: Locker & Partial<Me>;
  friends?: FriendsApi;
  onInviteFriend?: (target: string, game: GameKind, view: ViewKind) => Promise<void>;
  onlineCount?: number;
  connected?: boolean;
  settings: ControlSettings;
  onSettings: (s: ControlSettings) => void;
}) {
  useLang();
  const { fresh } = useChat();
  const [name, setName] = useState(() => me.name || memo('name', [], '' as string) || 'ผู้เล่น');
  const [tab, setTab] = useState<'play' | 'kit' | 'friends' | 'rank' | 'me' | 'set'>('play');
  const [mode, setModeS] = useState<Mode>(() => (!queue ? 'bots' : queue.on ? 'online' : memo('mode', ['bots', 'friends', 'online'] as const, 'online')));
  const [game, setGameS] = useState<GameKind>(() => memo('game', ['br', 'tdm', 'zom'] as const, 'br'));
  const [view, setViewS] = useState<ViewKind>(() => memo('view', ['tpp', 'fpp'] as const, 'tpp'));
  const [fill, setFill] = useState<boolean>(() => memo('fill', [true, false], true));
  const [level, setLevelS] = useState<BotLevel>(() => memo('level', ['easy', 'normal', 'hard'] as const, 'easy'));
  const [squad, setSquadS] = useState<number>(() => memo('squad', [1, 2, 4], 4));
  const [weather, setWeatherS] = useState<WeatherId | 'any'>(() => memo('weather', ['any', 'clear', 'golden', 'mist', 'rain'] as const, 'any'));
  const [code, setCode] = useState('');
  // the figure on the stage: what is worn, or what is being tried on in the wardrobe
  const [tried, setTried] = useState<Look | null>(null);
  const gift = tab === 'play' && !queue?.on ? me.gift : undefined;
  const look = tab === 'kit' && tried !== null ? tried : gift ? (tried ?? giftLook(packLook(me.avatar), gift.gift)) : packLook(me.avatar);
  const go = (t: typeof tab) => {
    wakeUiSound();
    ui.select();
    setTab(t);
  };
  const tdm = game === 'tdm';
  const zom = game === 'zom';
  const free = !tdm && !zom;
  const who = (me.name || name).trim() || 'ผู้เล่น';
  const crew = tdm || zom ? 4 : mode === 'friends' ? 4 : squad;
  const actors: StageActor[] = [{ key: 'me', look, bare: tab === 'kit' }];
  if (tab === 'play' && crew > 1 && !gift) for (const [i, l] of MATES.slice(0, crew - 1).entries()) actors.push({ key: `m${i}`, look: l });
  const modes: Array<[Mode, string]> = [];
  if (queue) modes.push(['online', 'ออนไลน์']);
  if (onParty) modes.push(['friends', 'ห้องเพื่อน']);
  modes.push(['bots', 'บอท']);
  const net = mode !== 'bots';
  const noteErr = net ? (mode === 'online' ? queue?.error : partyError) : '';
  const isLive = !noteErr && net && connected && mode === 'online' && !!onlineCount;
  const noteText = noteErr || (net && !connected ? 'กำลังต่อเซิร์ฟเวอร์' : isLive ? `ออนไลน์ ${onlineCount} คน` : '');
  const start = () => {
    if (mode !== 'online') ui.deploy();
    if (mode === 'bots') onSolo({ name: who, level, look: packLook(me.avatar), squad: tdm ? 1 : zom ? 4 : squad, weather, game, view });
    else if (mode === 'friends') onParty?.(game, view);
    else {
      ui.select();
      const want: Want = { game, view, squad: free ? (squad as SquadSize) : zom ? 4 : 1 };
      queue?.join(want, fill);
    }
  };
  const tabs: Array<[typeof tab, string, typeof Anchor, number?]> = [['play', 'ท่าเรือ', Anchor], ['kit', 'คลัง & ร้านค้า', Shirt]];
  if (friends) tabs.push(['friends', 'เพื่อน', Users, friends.incoming.length + (tab === 'friends' ? 0 : Object.values(fresh).reduce((a, b) => a + b, 0))]);
  if (me.career !== undefined) tabs.push(['rank', 'อันดับ', Trophy]);
  tabs.push(['set', 'ตั้งค่า', SlidersHorizontal]);
  const safe = !!me.link && (!!me.link.user || me.link.google);

  return (
    <>
      <Backdrop view={tab === 'kit' ? 'gear' : tab === 'play' ? (actors.length > 1 ? 'squad' : 'main') : 'settings'} weather={zom ? 'night' : weather === 'any' || net ? (tdm ? 'clear' : 'golden') : weather} actors={actors} shade={tab === 'play' ? 'left' : tab === 'kit' ? '' : 'deep'} mood={tab === 'play' ? game : ''} />
      <div className="mn fd" onKeyDown={tab === 'set' || tab === 'me' ? undefined : menuKeys} onPointerOver={hoverSound} onPointerDown={() => (wakeUiSound(), uiVolume(settings.audioMix.master, settings.audioMix.ui))}>
        <header className="mn-top">
          <h1><Logo /></h1>
          <div className="mn-me">
            {me.link && <CoinCount n={me.coins} tok={me.tok} gems={me.gems} />}
            {me.link && <button type="button" className="me-b" aria-current={tab === 'me' ? 'page' : undefined} onClick={() => go('me')}>
              <span><b>{who}</b><small>{safe ? (me.career ? <RankName rp={me.career.rp} /> : 'บัญชีของคุณ') : 'ผูกบัญชี'}</small></span>
              <LevelBar exp={me.exp} />
            </button>}
            <LangButton />
            <FullscreenButton />
          </div>
        </header>

        {!friends?.invite && tab !== 'friends' && <TalkToast onOpen={() => go('friends')} />}
        {friends?.invite && onCode && (
          <div className="fr-toast" role="status">
            <span><b>{friends.invite.name}</b> ชวนคุณเข้าทีม ({GAMES.find(([k]) => k === friends.invite!.game)?.[1] ?? 'เกาะมรสุม'})</span>
            <div className="fr-act">
              <button type="button" className="sub" onClick={() => { const c = friends.invite!.code; friends.dismissInvite(); ui.deploy(); onCode(c); }}>เข้าทีม</button>
              <button type="button" className="lk" onClick={() => friends.dismissInvite()}>ปิด</button>
            </div>
          </div>
        )}

        {tab === 'set' && <Settings s={settings} onS={onSettings} />}
        {tab === 'rank' && <CareerTab c={me.career ?? null} name={who} />}
        {tab === 'friends' && friends && <FriendsTab api={friends} onInviteFriend={(target) => onInviteFriend ? onInviteFriend(target, game, view) : Promise.resolve()} />}
        {tab === 'kit' && <Wardrobe me={me} live={setTried} />}
        {tab === 'me' && me.link && <AccountPane jobs={<><LevelBar exp={me.exp} wide /><Jobs day={me.day} onClaim={(i) => me.claim?.(i)} /></>} key={me.link.user + String(me.link.google) + me.link.email} name={who} link={me.link} onName={(n) => me.rename?.(n)} onDone={(r) => me.linked?.(r)} onOut={() => me.leave?.()} />}

        {tab === 'play' && queue?.on && <div className="mn-body"><Queueing q={queue} name={who} look={look} /></div>}
        {gift && <Gift box={gift} me={me.avatar} live={setTried} />}
        {tab === 'play' && !queue?.on && !gift && (
          <div className="mn-body">
            {me.link && <aside className="mn-side"><LevelBar exp={me.exp} wide /><Jobs day={me.day} onClaim={(i) => me.claim?.(i)} /></aside>}
            <div className="pb">
              <div className="gm" role="group" aria-label="สนาม">
                {GAMES.map(([k, l, d]) => <button key={k} type="button" data-nav data-k={k} aria-pressed={game === k} onClick={() => (ui.select(), setGameS(k), keep('game', k))}><b>{l}</b><span>{d}</span></button>)}
              </div>
              <div className="tt">
                {!me.name && mode === 'bots' && <Option name="ชื่อในเกม"><input id="solo-name" className="fld" aria-label="ชื่อในเกม" value={name} maxLength={18} style={{ textAlign: 'center' }} onChange={(e) => (setName(e.target.value), keep('name', e.target.value))} /></Option>}
                {modes.length > 1 && <Choice name="โหมด" list={modes} value={mode} onChange={(v) => (setModeS(v), keep('mode', v))} />}
                {free && mode !== 'friends' && <Choice name="ขนาดทีม" list={[[1, 'เดี่ยว'], [2, 'คู่'], [4, '4 คน']]} value={squad} onChange={(v) => (setSquadS(v), keep('squad', v))} />}
                {free && mode === 'online' && squad > 1 && <Choice name="เติมทีม" list={[[1, 'เติมครบ'], [0, 'เท่าที่มี']]} value={fill ? 1 : 0} onChange={(v) => (setFill(!!v), keep('fill', !!v))} />}
                <Choice name="มุมมอง" list={VIEWS} value={view} onChange={(v) => (setViewS(v), keep('view', v))} />
                {mode === 'bots' && <Choice name={zom ? 'ระดับ' : 'บอท'} list={LEVELS} value={level} onChange={(v) => (setLevelS(v), keep('level', v))} />}
                {mode === 'bots' && !zom && <Choice name="อากาศ" list={SKIES} value={weather} onChange={(v) => (setWeatherS(v), keep('weather', v))} />}
                {mode === 'friends' && onCode && (
                  <form style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, margin: '8px 0 4px' }} onSubmit={(e) => { e.preventDefault(); if (code.length >= 4) onCode(code); }}>
                    <input id="room-code" className="fld" aria-label="รหัสห้องของเพื่อน" placeholder="มีรหัสห้องแล้ว พิมพ์ที่นี่" value={code} maxLength={8} autoComplete="off" onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
                    <button type="submit" className="sub" disabled={!connected || code.length < 4 || partyBusy}>เข้าห้อง</button>
                  </form>
                )}
                {noteText && (
                  <p className={`mn-note ${noteErr ? 'bad' : ''} ${isLive ? 'live' : ''}`}>
                    {isLive && <i className="live-dot" aria-hidden />}
                    <span>{noteText}</span>
                  </p>
                )}
              </div>
              <button type="button" className="go" data-nav disabled={net && (!connected || partyBusy)} onClick={start}>
                <b>{mode === 'friends' ? (partyBusy ? 'กำลังเปิดห้อง' : 'สร้างห้องเพื่อน') : mode === 'online' ? 'จับคู่เข้าเกม' : 'ออกเรือ'}</b>
                <em>{zom ? (mode === 'friends' ? `สูงสุด ${DEAD.friends} คน` : 'ทีม 4 คน') : mode === 'friends' ? 'สูงสุด 16 คน' : tdm ? `${TDM.side} ต่อ ${TDM.side}` : squad > 1 ? `ทีมละ ${squad} คน` : 'เดี่ยว'}</em>
              </button>
            </div>
          </div>
        )}
        {tab === 'play' && !!queue && !gift && <WorldChat onCode={onCode} connected={connected} />}
        <Hull>
          <nav className="mn-tabs" aria-label="เมนูหลัก">
            {tabs.map(([k, l, Icon, badge]) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}><Icon size={20} strokeWidth={2} aria-hidden /><span>{l}</span>{badge ? <em className="fr-badge num">{badge}</em> : null}</button>)}
          </nav>
        </Hull>
      </div>
    </>
  );
}
/** friends on the quay: a woman with a pony tail in sand, a man in navy, a woman in a red hood */
const MATES = [{ sex: 1, skin: 2, hair: 5, tint: 1, outfit: 1, hat: 0, gun: 0, face: 1 }, { sex: 0, skin: 4, hair: 0, tint: 0, outfit: 4, hat: 1, gun: 0, face: 2 }, { sex: 1, skin: 1, hair: 3, tint: 2, outfit: 6, hat: 0, gun: 0, face: 4 }].map((a) => packLook(a as Parameters<typeof packLook>[0]));
