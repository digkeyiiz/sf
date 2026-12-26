import { tr } from '../../i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import type { GameKind, ViewKind } from '../shared/tdm';
import { PARTY_CODE, cleanCode, type PartyAck, type PartyView } from '../shared/party';

/** Room code in the address bar: /?p=CODE */
export function codeFromUrl(): string {
  try {
    const q = new URLSearchParams(window.location.search);
    const c = cleanCode(q.get('p'));
    if (!PARTY_CODE.test(c)) return '';
    // a link copied by hand and opened inside LINE: ask LINE for the real browser, once
    if (/\bLine\//.test(navigator.userAgent) && !q.has('openExternalBrowser') && !sessionStorage.getItem('sf_ext')) {
      sessionStorage.setItem('sf_ext', '1');
      window.location.replace(inviteUrl(c));
    }
    return c;
  } catch {
    return '';
  }
}
/** The address bar always holds the invite, so copying it works too and a refresh returns to the room. */
function showCode(code: string) {
  try {
    const u = new URL(window.location.href);
    if (code) u.searchParams.set('p', code);
    else u.searchParams.delete('p');
    u.searchParams.delete('openExternalBrowser');
    window.history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch {
    /* sandboxed page */
  }
}
/** openExternalBrowser makes LINE hand the link to Chrome or Safari instead of its own small browser. */
export const inviteUrl = (code: string) => `${window.location.origin}/?p=${code}&openExternalBrowser=1`;
export const inviteLabel = (code: string) => `${window.location.host}/?p=${code}`;
export const inviteText = (name: string) => tr(`${name} ชวนคุณเล่น Silent Isle: Survivors (SIS) แตะลิงก์แล้วเข้าทีมได้เลย`);

export async function copyText(t: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch {
    // http pages and old webviews have no async clipboard
    const a = document.createElement('textarea');
    a.value = t;
    a.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(a);
    a.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      /* nothing left to try */
    }
    a.remove();
    return ok;
  }
}

export interface PartyApi {
  state: PartyView | null;
  you: string;
  busy: boolean;
  error: string;
  notes: Array<{ id: number; m: string }>;
  create(want?: { game: GameKind; view: ViewKind }): Promise<PartyView | null>;
  join(code: string): Promise<PartyView | null>;
  leave(): void;
  set(q: { look?: number; group?: number; level?: PartyView['level']; open?: boolean; game?: GameKind; view?: ViewKind }): void;
  kick(key: string): void;
  start(): Promise<void>;
  clearError(): void;
}

export function useParty({ socket, accountId, connected, onGo }: { socket: () => Socket; accountId?: string; connected: boolean; onGo: (p: PartyView) => void }): PartyApi {
  const [state, setState] = useState<PartyView | null>(null);
  const [you, setYou] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<PartyApi['notes']>([]);
  const code = useRef('');
  const cur = useRef<PartyView | null>(null);
  const go = useRef(onGo);
  go.current = onGo;
  const opt = useRef({ accountId });
  opt.current = { accountId };

  const put = useCallback((v: PartyView | null) => {
    cur.current = v;
    code.current = v?.code ?? '';
    setState(v);
    showCode(v?.code ?? '');
  }, []);
  const ask = useCallback((ev: string, q?: Record<string, unknown>) => new Promise<PartyAck>((done) => {
    const s = socket();
    const f = (err: Error | null, r?: PartyAck) => done(err ? { ok: false, error: 'เซิร์ฟเวอร์ไม่ตอบ ลองใหม่อีกครั้ง' } : (r ?? { ok: false }));
    if (q) s.timeout(9000).emit(ev, q, f);
    else s.timeout(9000).emit(ev, f);
  }), [socket]);
  const enter = useCallback(async (ev: string, c?: string, want?: { game: GameKind; view: ViewKind }) => {
    setBusy(true);
    setError('');
    const r = await ask(ev, { accountId: opt.current.accountId, code: c, ...want });
    setBusy(false);
    if (r.ok && r.state) {
      setYou(r.you ?? '');
      put(r.state);
      return r.state;
    }
    setError(r.error || 'เข้าห้องไม่สำเร็จ');
    return null;
  }, [ask, put]);

  useEffect(() => {
    const s = socket();
    const onState = (v: PartyView) => {
      if (code.current && v.code !== code.current) return;
      put(v);
    };
    const onNote = (m: string) => {
      const id = Math.random();
      setNotes((n) => [...n.slice(-3), { id, m }]);
      window.setTimeout(() => setNotes((n) => n.filter((x) => x.id !== id)), 4500);
    };
    const onOut = (m: string) => {
      put(null);
      setError(m);
    };
    const onMoved = () => {
      put(null);
      setError('เปิดห้องนี้จากอีกหน้าต่างแล้ว');
    };
    const onStart = () => cur.current && go.current(cur.current);
    s.on('party:state', onState);
    s.on('party:note', onNote);
    s.on('party:out', onOut);
    s.on('party:moved', onMoved);
    s.on('party:go', onStart);
    return () => {
      s.off('party:state', onState);
      s.off('party:note', onNote);
      s.off('party:out', onOut);
      s.off('party:moved', onMoved);
      s.off('party:go', onStart);
    };
  }, [socket, put]);
  // the line came back: take the same chair again
  useEffect(() => {
    if (connected && accountId && code.current) void enter('party:join', code.current);
  }, [connected, accountId, enter]);

  return {
    state, you, busy, error, notes,
    create: (want) => enter('party:create', undefined, want),
    join: (c) => enter('party:join', cleanCode(c)),
    leave: () => {
      socket().emit('party:leave');
      put(null);
    },
    set: (q) => socket().emit('party:set', q),
    kick: (k) => socket().emit('party:kick', k),
    start: async () => {
      setBusy(true);
      const r = await ask('party:start');
      setBusy(false);
      setError(r.ok ? '' : r.error || 'เริ่มเกมไม่สำเร็จ');
    },
    clearError: () => setError(''),
  };
}
