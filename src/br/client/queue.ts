import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import type { QueueFound, QueueState, Want } from '../shared/queue';
import { ui } from './uiSound';

export interface Queue {
  on: boolean;
  since: number;
  state: QueueState | null;
  found: QueueFound | null;
  error: string;
  want: Want | null;
  join: (want: Want, fill: boolean) => void;
  leave: () => void;
}
/** Seconds the found team is shown before the match loads. */
const SHOW = 2800;

/** The player's place in the matchmaking line. `onMatch` runs once the team has been shown. */
export function useQueue(socket: () => Socket, accountId: string | undefined, onMatch: (m: Want & { room: string }) => void): Queue {
  const [q, setQ] = useState<{ on: boolean; since: number; state: QueueState | null; found: QueueFound | null; error: string }>({ on: false, since: 0, state: null, found: null, error: '' });
  const go = useRef(onMatch);
  go.current = onMatch;
  const want = useRef<(Want & { fill: boolean }) | null>(null);
  const lastWant = useRef<Want | null>(null);
  const timer = useRef(0);
  const ask = useCallback(() => {
    const w = want.current;
    if (!w) return;
    socket().emit('mm:join', { accountId, ...w }, (r: { ok: boolean; error?: string }) => {
      if (r?.ok || !want.current) return;
      const { fill, ...w2 } = want.current;
      void fill;
      want.current = null;
      // still alive in a running match: straight back into it
      if (r?.error === 'busy') {
        setQ({ on: false, since: 0, state: null, found: null, error: '' });
        go.current({ room: '', ...w2 });
      } else setQ({ on: false, since: 0, state: null, found: null, error: r?.error || 'เข้าคิวไม่สำเร็จ' });
    });
  }, [socket, accountId]);
  useEffect(() => {
    const s = socket();
    const onState = (st: QueueState) => setQ((v) => (v.on && !v.found ? { ...v, state: st } : v));
    const onFound = (f: QueueFound) => {
      if (!want.current) return void s.emit('br:leave');
      want.current = null;
      ui.deploy();
      setQ((v) => ({ ...v, on: true, found: f }));
      timer.current = window.setTimeout(() => {
        setQ({ on: false, since: 0, state: null, found: null, error: '' });
        go.current({ room: f.room, squad: f.squad, game: f.game, view: f.view });
      }, SHOW);
    };
    const onOut = (m?: string) => {
      want.current = null;
      setQ({ on: false, since: 0, state: null, found: null, error: m ?? '' });
    };
    // a dropped connection loses the place in line: ask again as soon as it is back
    const onUp = () => ask();
    s.on('mm:state', onState);
    s.on('mm:found', onFound);
    s.on('mm:out', onOut);
    s.on('connect', onUp);
    return () => {
      s.off('mm:state', onState);
      s.off('mm:found', onFound);
      s.off('mm:out', onOut);
      s.off('connect', onUp);
    };
  }, [socket, ask]);
  useEffect(() => () => {
    clearTimeout(timer.current);
    if (want.current) socket().emit('mm:leave');
    want.current = null;
  }, [socket]);
  return {
    ...q,
    want: lastWant.current,
    join(w, fill) {
      lastWant.current = w;
      want.current = { ...w, fill };
      setQ({ on: true, since: Date.now(), state: null, found: null, error: '' });
      ask();
    },
    leave() {
      want.current = null;
      socket().emit('mm:leave');
      setQ({ on: false, since: 0, state: null, found: null, error: '' });
    },
  };
}
