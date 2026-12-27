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
  const noteText = noteErr || (net && !connected ? 'กำลังต่อเซิร์ฟเวอร์' : mode === 'online' && onlineCount ? `ออนไลน์ ${onlineCount} คน` : '');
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
        {tab === 'me' && me.link && <AccountPane jobs={<><LevelBar exp={me.exp} wide /><Jobs day={me.day} onClaim={(i) => me.claim?.(i)} /></>} key={me.link.user + String(me.link.google)} name={who} link={me.link} onName={(n) => me.rename?.(n)} onDone={(r) => me.linked?.(r)} onOut={() => me.leave?.()} />}

        {tab === 'play' && queue?.on && <div className="mn-body"><Queueing q={queue} name={who} look={look} /></div>}
        {gift && <Gift box={gift} me={me.avatar} live={setTried} />}
        {tab === 'play' && !queue?.on && !gift && (
          <div className="mn-body">
            {me.link && <aside className="mn-side"><LevelBar exp={me.exp} wide /><Jobs day={me.day} onClaim={(i) => me.claim?.(i)} /></aside>}
            <div className="pb">
              <div className="gm" role="group" aria-label="สนาม">
                {GAMES.map(([k, l, d]) => <button key={k} type="button" data-nav data-k={k} aria-pressed={game === k} onClick={() => (ui.select(), setGameS(k), keep('game', k))}><Scene k={k} /><b>{l}</b><span>{d}</span></button>)}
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
                {noteText && <p className={`mn-note ${noteErr ? 'bad' : ''}`} style={{ margin: '6px 0 2px' }}>{noteText}</p>}
              </div>
              <button type="button" className="go" data-nav disabled={net && (!connected || partyBusy)} onClick={start}>
                <b>{mode === 'friends' ? (partyBusy ? 'กำลังเปิดห้อง' : 'สร้างห้องเพื่อน') : mode === 'online' ? 'จับคู่เข้าเกม' : 'ออกเรือ'}</b>
                <em>{zom ? (mode === 'friends' ? `สูงสุด ${DEAD.friends} คน` : 'ทีม 4 คน') : mode === 'friends' ? 'สูงสุด 16 คน' : tdm ? `${TDM.side} ต่อ ${TDM.side}` : squad > 1 ? `ทีมละ ${squad} คน` : 'เดี่ยว'}</em>
              </button>
            </div>
          </div>
        )}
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

/** Small painted pictures for the three games, layered for CSS atmospheric effects. */
function Scene({ k }: { k: 'br' | 'tdm' | 'zom' }) {
  if (k === 'br') return (
    <svg viewBox="0 0 190 158" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <defs>
        <linearGradient id="gm-br-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e89a4d" /><stop offset=".55" stopColor="#f5c976" /><stop offset="1" stopColor="#ffe7b2" /></linearGradient>
        <radialGradient id="gm-br-sun" cx=".34" cy=".42" r=".36"><stop offset="0" stopColor="#fff4d1" stopOpacity=".85" /><stop offset=".55" stopColor="#f4b833" stopOpacity=".3" /><stop offset="1" stopColor="#f4b833" stopOpacity="0" /></radialGradient>
      </defs>
      <path fill="url(#gm-br-sky)" d="M0 0h190v158H0z" />
      <circle cx="64" cy="60" r="56" fill="url(#gm-br-sun)" className="gm-wave" />
      <path fill="#e2944f" opacity=".55" d="M0 0h190v32C120 48 60 24 0 42z" />
      <path fill="#415a66" d="M190 0v60c-34 8-66-4-92-20 20-2 24-14 14-22 12 0 16-12 8-18z" /><path fill="#5a7682" d="M190 0v38c-20 6-44 0-58-14 12-2 12-16 4-24z" />
      <g className="gm-rain" stroke="#cfe8ee" strokeOpacity=".58" strokeWidth="1.4" strokeLinecap="round">
        <path d="M122 24l-14 38M140 16l-14 40M158 26l-14 38M174 14l-14 40M134 52l-12 34M162 48l-12 34" />
      </g>
      <path fill="#6f846b" d="M20 86c2-26 8-44 16-46 10 0 10 22 16 24 6 0 6-12 12-12 8 2 8 22 10 34z" /><path fill="#536b59" d="M36 40c10 0 10 22 16 24 6 0 6-12 12-12 8 2 8 22 10 34H50c0-18-6-34-14-46z" />
      <path fill="#266e7b" d="M0 84h190v74H0z" />
      <path className="gm-wave" fill="#52c8b8" fillOpacity=".42" d="M0 84h190v6c-60 8-120-6-190 2z" />
      <ellipse className="gm-wave" cx="68" cy="106" rx="46" ry="5" fill="#fff0c2" fillOpacity=".28" />
      <g className="gm-boat">
        <path fill="#cf4630" d="M44 102c26 10 66 8 92-8l8-6c-2 14-10 24-20 26H68c-12 0-20-4-24-12z" />
        <path stroke="#f8efd9" strokeWidth="2.2" fill="none" d="M46 104c26 9 62 8 88-6" />
        <path stroke="#3a2a1c" strokeWidth="2.6" d="M56 102L28 116" />
        <path fill="#0e3036" d="M80 98c0-10 3-14 7-14s6 5 6 14zm20 0c0-9 3-13 7-13s6 5 5 12z" />
      </g>
    </svg>
  );
  if (k === 'tdm') return (
    <svg viewBox="0 0 190 158" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path fill="#cb472a" d="M0 0h118L72 158H0z" /><path fill="#2562a8" d="M118 0h72v158H72z" />
      <path fill="#a3331b" d="M10 70h52v24H10zm12-20h38v18H22z" /><path fill="#1b4a82" d="M126 66h54v24h-54zm4-20h38v18h-38z" />
      <path stroke="#782514" strokeWidth="2" d="M27 70v24m17-24v24M34 50v18m13-18v18" /><path stroke="#123661" strokeWidth="2" d="M144 66v24m18-24v24M142 46v18m13-18v18" />
      <path className="gm-clash" fill="#fff5de" d="M115 0h7L76 158h-7z" />
      <path className="gm-clash" stroke="#f4b833" strokeOpacity=".65" strokeWidth="10" d="M118 0L72 158" style={{ filter: 'blur(4px)' }} />
      <g className="gm-sparks">
        <circle cx="98" cy="48" r="2.2" fill="#ffe29a" />
        <circle cx="92" cy="76" r="1.8" fill="#ff9d7a" />
        <circle cx="106" cy="30" r="1.6" fill="#9ed8ff" />
        <circle cx="86" cy="96" r="2" fill="#ffe29a" />
        <circle cx="102" cy="64" r="1.4" fill="#9ed8ff" />
      </g>
    </svg>
  );
  return (
    <svg viewBox="0 0 190 158" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <defs>
        <radialGradient id="gm-zom-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#d9ecc9" stopOpacity=".55" /><stop offset=".55" stopColor="#5ca88a" stopOpacity=".18" /><stop offset="1" stopColor="#142632" stopOpacity="0" /></radialGradient>
      </defs>
      <path fill="#142430" d="M0 0h190v158H0z" />
      <circle className="gm-moon" cx="138" cy="38" r="46" fill="url(#gm-zom-halo)" />
      <circle cx="138" cy="38" r="20" fill="#dfe8ce" /><circle cx="131" cy="32" r="4.5" fill="#bcc9a7" /><circle cx="146" cy="45" r="3.6" fill="#bcc9a7" />
      <path fill="#0c171f" d="M0 92V56h26v-16h24v24h18V46h30v30h20V58h28v24h22V64h22v94H0z" />
      <g className="gm-win" fill="#f4b833">
        <path d="M32 50h6v8h-6zm44 10h7v9h-7zm54 12h6v8h-6z" />
      </g>
      <path className="gm-fog" fill="#7ec2a6" fillOpacity=".14" d="M-20 100Q40 82 95 96T210 92V158H-20Z" />
      <g className="gm-embers">
        <circle cx="48" cy="84" r="1.8" fill="#8fe3a9" />
        <circle cx="104" cy="72" r="1.5" fill="#f4b833" />
        <circle cx="152" cy="88" r="1.8" fill="#8fe3a9" />
        <circle cx="72" cy="64" r="1.2" fill="#d9ecc9" />
      </g>
      <path fill="#3e5e36" d="M40 158c-2-26 0-40 8-44-4-10 8-16 13-7 3 6 0 10-3 12 8 4 13 0 24-6l3 6c-10 7-16 12-20 13l2 26zm76 0c2-20-2-34-10-40l-18 2v-6l18-4c-2-9 9-14 13-5 3 7-1 10-4 12 9 6 11 20 10 41z" />
    </svg>
  );
}
