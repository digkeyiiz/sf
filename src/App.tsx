import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { Reward } from './br/shared/rank';
import { useLang } from './i18n';
import { useQueue } from './br/client/queue';
import { codeFromUrl, useParty } from './br/client/party';
import { useFriends } from './br/client/friends';
import { auth, call, forget, keep, savedId, savedName, token as loadSessionToken, type AuthReply, type Links } from './lib/session';
import { apiUrl } from './lib/api';
import { GIFTS, NEW_AVATAR, cleanAvatar, packLook, type Avatar, type Look } from './br/shared/avatar';
import type { Want } from './br/shared/queue';
import type { GameKind, ViewKind } from './br/shared/tdm';
import { getSocket, proveSocket } from './lib/socket';
import type { BotLevel } from './br/shared/sim';
import type { BrResult } from './br/client/BrGame';
import {
  loadControlSettings,
  saveControlSettings,
  type ControlSettings,
} from './shared/controls';

import type { PlayerProfile } from './shared/types';

// 3D screens are separate chunks: the login screen and invite links open light
const BrMatch = lazy(() => import('./br/ui/BrMatch').then((m) => ({ default: m.BrMatch })));
const PartyLobby = lazy(() => import('./br/ui/PartyLobby').then((m) => ({ default: m.PartyLobby })));
const Welcome = lazy(() => import('./br/ui/Welcome').then((m) => ({ default: m.Welcome })));
const InviteJoin = lazy(() => import('./br/ui/InviteJoin').then((m) => ({ default: m.InviteJoin })));
const BrStart = lazy(() => import('./br/ui/BrStart').then((m) => ({ default: m.BrStart })));

interface IslandMatch {
  id: number;
  kind: 'solo' | 'online';
  level: BotLevel;
  look: Look;
  party: string;
  squad?: number;
  /** public match the queue found a seat in */
  room?: string;
  weather?: import('./br/client/weather').WeatherId | 'any';
  game?: GameKind;
  view?: ViewKind;
}

export default function App() {
  useLang();
  const [connected, setConnected] = useState(false);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [controlSettings, setControlSettings] = useState<ControlSettings>(loadControlSettings);
  const [island, setIsland] = useState<IslandMatch | null>(null);
  const [islandOnline, setIslandOnline] = useState<number | undefined>(undefined);

  // friend rooms: /?p=CODE goes straight to the room, asking for a name only the first time
  const [invite, setInvite] = useState(codeFromUrl);
  const [oldAccount, setOldAccount] = useState(false);
  const [link, setLink] = useState<Links>({ user: '', google: false, email: '', pending: '' });
  /** one place for every answer that carries the player: signing in, shopping, changing clothes */
  const accept = (r: AuthReply) => {
    if (!r.ok || !r.profile) return false;
    keep(r);
    if (r.link) setLink(r.link);
    setProfile(r.profile);
    if (r.sessionToken) proveSocket();
    return true;
  };
  const avatar = profile ? cleanAvatar(profile.avatar ?? NEW_AVATAR) : NEW_AVATAR;
  const look = packLook(avatar);
  const enterFriends = (p: { code: string; game: GameKind; view: ViewKind }) => setIsland({ id: Date.now(), kind: 'online', level: 'normal', look, party: p.code, squad: 4, game: p.game, view: p.view });
  const lastQ = useRef<{ want: Want; fill: boolean }>({ want: { game: 'br', view: 'tpp', squad: 1 }, fill: true });
  const queue = useQueue(getSocket, profile?.accountId, (m) => setIsland({ id: Date.now(), kind: 'online', level: 'normal', look, party: '', squad: m.squad, room: m.room, game: m.game, view: m.view }));
  const party = useParty({ socket: getSocket, accountId: profile?.accountId, connected, onGo: enterFriends });
  const friends = useFriends({ socket: getSocket, accountId: profile?.accountId, connected });
  useEffect(() => {
    if (!invite || !profile || !connected || island) return;
    const code = invite;
    setInvite('');
    void party.join(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invite, profile, connected, island]);

  const handleUpdateControlSettings = (next: ControlSettings) => {
    setControlSettings(next);
    saveControlSettings(next);
  };

  // Warm lazy menu/match chunks and island assets during idle time without bloating the initial bundle
  useEffect(() => {
    const start = () => {
      void import('./br/ui/BrStart');
      void import('./br/ui/BrMatch');
      void import('./br/client/loader').then((m) => m.preloadBr(() => {}));
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 400 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(start, 150);
    return () => window.clearTimeout(t);
  }, []);

  // Open what this device already knows
  useEffect(() => {
    const id = savedId();
    if (!id && !loadSessionToken()) {
      setAuthChecking(false);
      return;
    }
    let cancelled = false;
    void auth.resume(id || undefined).then((r) => {
      if (cancelled) return;
      // offline is not signed out: the secret stays for the next try
      if (!accept(r) && r.error && !/ต่อเซิร์ฟเวอร์ไม่ได้/.test(r.error)) forget();
      setAuthChecking(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enter = async (job: Promise<AuthReply>) => {
    setAuthLoading(true);
    setAuthError(null);
    const r = await job;
    setAuthLoading(false);
    if (!accept(r)) setAuthError(r.error || 'เข้าเกมไม่สำเร็จ ลองใหม่อีกครั้ง');
  };
  const handleLoginGuest = (opts: { name: string; existingAccountId?: string; avatar?: Avatar }) => enter(opts.existingAccountId ? auth.resume(opts.existingAccountId) : auth.guest(opts.name, opts.avatar));
  const handleRenameProfile = async (name: string) => void accept(await call('/api/me/avatar', { name }));
  const wear = async (a: Avatar) => {
    // shown at once, corrected by the answer
    setProfile((p) => (p ? { ...p, avatar: a } : p));
    if (accept(await call('/api/me/avatar', { avatar: a }))) party.set({ look: 1 });
  };
  const box = GIFTS.find((g) => profile?.gifts?.[g.id] === 0);
  const gift = box && {
    gift: box,
    take: async (w: Partial<Avatar> | null) => {
      const r = await call('/api/me/gift', { id: box.id, wear: w });
      if (!accept(r)) return r.error || 'เปิดของขวัญไม่สำเร็จ ลองใหม่อีกครั้ง';
      if (w) party.set({ look: 1 });
      return '';
    },
  };
  const buy = async (id: string) => {
    const r = await call('/api/me/buy', { id });
    if (!accept(r)) return r.error || 'ซื้อไม่สำเร็จ ลองใหม่อีกครั้ง';
    return '';
  };

  const handleSwitchAccount = () => {
    void auth.logout();
    forget();
    proveSocket();
    setLink({ user: '', google: false, email: '', pending: '' });
    setProfile(null);
    setAuthError(null);
  };

  useEffect(() => {
    const socket = getSocket();
    const up = () => setConnected(true);
    const down = () => setConnected(false);
    socket.on('connect', up);
    socket.on('disconnect', down);
    if (socket.connected) up();
    return () => {
      socket.off('connect', up);
      socket.off('disconnect', down);
    };
  }, []);

  useEffect(() => {
    if (!profile || island) return;
    let stop = false;
    const load = () =>
      fetch(apiUrl('/api/health'))
        .then((r) => r.json())
        .then((d) => !stop && setIslandOnline(d?.island?.players))
        .catch(() => {});
    void load();
    const t = window.setInterval(load, 10_000);
    return () => {
      stop = true;
      window.clearInterval(t);
    };
  }, [profile, island]);

  const handleIslandResult = async (r: BrResult): Promise<Reward | null> => {
    if (!profile || !island) return null;
    if (island.kind === 'online') {
      return new Promise((resolve) => {
        const socket = getSocket();
        const done = (w: (Reward & { profile: PlayerProfile }) | null) => {
          window.clearTimeout(timer);
          socket.off('br:reward', done);
          if (w?.profile) setProfile(w.profile);
          resolve(w);
        };
        const timer = window.setTimeout(() => done(null), 6000);
        socket.on('br:reward', done);
      });
    }
    try {
      const res = await fetch(apiUrl('/api/br/solo-result'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-token': loadSessionToken() },
        body: JSON.stringify({
          game: island.game,
          place: r.place,
          kills: r.kills,
          headshots: r.hs,
          seconds: r.time,
          level: island.level,
        }),
      });
      const d = await res.json();
      if (!d?.ok || !d.exp) return null;
      setProfile(d.profile);
      return { exp: d.exp, sp: d.sp, tok: d.tok, level: d.level, up: d.up, prize: d.prize };
    } catch {
      return null;
    }
  };

  const renderContent = () => {
    if (authChecking) {
      return (
        <div className="min-h-screen bg-[#0b0f10] text-slate-300 flex items-center justify-center text-sm font-display">
          กำลังเปิดเกม...
        </div>
      );
    }

    if (!profile && invite && !oldAccount) {
      return (
        <InviteJoin
          code={invite}
          name0={savedName()}
          busy={authLoading}
          error={authError ?? ''}
          onJoin={(name) => void handleLoginGuest({ name })}
          onOther={() => setOldAccount(true)}
        />
      );
    }
    if (!profile) {
      return (
        <Welcome
          name0={savedName()}
          busy={authLoading}
          error={authError ?? ''}
          onStart={(name, a) => void handleLoginGuest({ name, avatar: a })}
          onCode={(id) => void handleLoginGuest({ name: '', existingAccountId: id })}
          onDone={accept}
        />
      );
    }
    if (invite && !island) {
      return (
        <div className="min-h-screen bg-[#0b0f0c] text-white/85 flex items-center justify-center text-lg font-display">
          {connected ? 'กำลังเข้าห้องเพื่อน' : 'กำลังต่อเซิร์ฟเวอร์'}
        </div>
      );
    }

    if (island) {
      return (
        <BrMatch
          key={island.id}
          kind={island.kind}
          name={profile.name}
          level={island.level}
          look={island.look}
          squad={island.squad}
          weather={island.weather}
          game={island.game}
          view={island.view}
          veteran={profile.matchesPlayed >= 5}
          settings={controlSettings}
          onSettings={handleUpdateControlSettings}
          socket={getSocket}
          join={{ accountId: profile.accountId, party: island.party, squad: island.squad ?? 1, room: island.room, game: island.game, view: island.view }}
          onResult={handleIslandResult}
          onExit={() => setIsland(null)}
          onAgain={() => {
            if (island.kind !== 'online') return setIsland({ ...island, id: Date.now() });
            setIsland(null);
            // friends go back to their room, everybody else back into the line
            if (!party.state) queue.join(lastQ.current.want, lastQ.current.fill);
          }}
          friends={island.kind === 'online' && (party.state || (island.squad === 4 && (island.game ?? 'br') === 'br')) ? { code: party.state?.code ?? '', busy: party.busy, error: party.error, open: () => !party.state && void party.create() } : undefined}
        />
      );
    }

    if (party.state) {
      return <PartyLobby party={party} friends={friends} gift={gift} onEnter={() => enterFriends(party.state!)} onLeave={party.leave} />;
    }

    return (
      <BrStart
        settings={controlSettings}
        onSettings={handleUpdateControlSettings}
        me={{
          name: profile.name, link, day: profile.day, career: profile.island ?? null, avatar, bag: profile.bag ?? [], coins: profile.sp, tok: profile.tok ?? 0, gems: profile.gems ?? 0, exp: profile.exp,
          wear: (a) => void wear(a), buy, gift, rename: (n) => void handleRenameProfile(n), linked: accept, leave: handleSwitchAccount,
          claim: (i) => void call('/api/me/claim', { i }).then(accept),
        }}
        friends={friends}
        onInviteFriend={async (target, game, view) => {
          const room = party.state ?? (await party.create({ game, view }));
          if (room) await friends.sendInvite(target, room.code, room.game);
        }}
        onParty={(game, view) => void party.create({ game, view })}
        onCode={(code) => void party.join(code)}
        partyBusy={party.busy}
        partyError={party.error}
        connected={connected}
        onlineCount={islandOnline}
        onSolo={(q) => setIsland({ id: Date.now(), kind: 'solo', level: q.level, look: q.look, squad: q.squad, weather: q.weather, party: '', game: q.game, view: q.view })}
        queue={{ ...queue, join: (want, fill) => ((lastQ.current = { want, fill }), queue.join(want, fill)) }}
      />
    );
  };

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#090C12] text-slate-300 flex items-center justify-center text-sm font-display">กำลังเปิดเกม...</div>}>
      {renderContent()}
    </Suspense>
  );
}
