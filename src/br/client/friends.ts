import { useCallback, useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { apiUrl } from '../../lib/api';
import { token } from '../../lib/session';
import type { Look } from '../shared/avatar';
import type { GameKind } from '../shared/tdm';

export interface FriendCard {
  accountId: string;
  name: string;
  level: number;
  rp: number;
  look: Look;
  status: 'online' | 'match' | 'offline';
  game: string;
  at?: number;
  /** names the private conversation with this friend */
  talk?: string;
}

export interface SearchUser extends FriendCard {
  rel: 'friend' | 'in' | 'out' | 'none';
}

export interface FriendInvite {
  from: string;
  name: string;
  code: string;
  game: GameKind;
  at: number;
}

export interface FriendsApi {
  myCode: string;
  friends: FriendCard[];
  incoming: FriendCard[];
  outgoing: FriendCard[];
  invite: FriendInvite | null;
  dismissInvite(): void;
  refresh(): Promise<void>;
  search(q: string): Promise<SearchUser[]>;
  request(target: string): Promise<{ ok: boolean; error?: string; status?: string }>;
  respond(from: string, accept: boolean): Promise<{ ok: boolean; error?: string }>;
  remove(target: string): Promise<{ ok: boolean; error?: string }>;
  sendInvite(target: string, code: string, game: GameKind): Promise<{ ok: boolean; error?: string }>;
}

async function reqJson<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(apiUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-session-token': token(),
      ...(init?.headers ?? {}),
    },
  });
  return (await r.json()) as T;
}

export function useFriends({ socket, accountId, connected }: { socket: () => Socket; accountId?: string; connected: boolean }): FriendsApi {
  const [myCode, setMyCode] = useState(accountId ?? '');
  const [friends, setFriends] = useState<FriendCard[]>([]);
  const [incoming, setIncoming] = useState<FriendCard[]>([]);
  const [outgoing, setOutgoing] = useState<FriendCard[]>([]);
  const [invite, setInvite] = useState<FriendInvite | null>(null);

  const refresh = useCallback(async () => {
    if (!accountId) return;
    try {
      const d = await reqJson<{ ok: boolean; me?: { accountId: string }; friends?: FriendCard[]; incoming?: FriendCard[]; outgoing?: FriendCard[] }>('/api/friends');
      if (!d.ok) return;
      if (d.me?.accountId) setMyCode(d.me.accountId);
      setFriends(d.friends ?? []);
      setIncoming(d.incoming ?? []);
      setOutgoing(d.outgoing ?? []);
    } catch {
      /* ignore transient network errors */
    }
  }, [accountId]);

  useEffect(() => {
    setMyCode(accountId ?? '');
    if (!accountId) {
      setFriends([]);
      setIncoming([]);
      setOutgoing([]);
      return;
    }
    void refresh();
    const id = window.setInterval(() => void refresh(), 20_000);
    return () => window.clearInterval(id);
  }, [accountId, connected, refresh]);

  useEffect(() => {
    if (!accountId) return;
    const s = socket();
    const onUpdate = () => void refresh();
    const onInvite = (inv: FriendInvite) => {
      if (inv?.code) setInvite(inv);
    };
    s.on('friends:update', onUpdate);
    s.on('friends:invite', onInvite);
    return () => {
      s.off('friends:update', onUpdate);
      s.off('friends:invite', onInvite);
    };
  }, [socket, accountId, refresh]);

  const search = useCallback(async (q: string) => {
    const clean = q.trim();
    if (clean.length < 2) return [];
    try {
      const d = await reqJson<{ ok: boolean; results?: SearchUser[] }>(`/api/friends/search?q=${encodeURIComponent(clean)}`);
      return d.ok && d.results ? d.results : [];
    } catch {
      return [];
    }
  }, []);

  const request = useCallback(async (target: string) => {
    try {
      const d = await reqJson<{ ok: boolean; error?: string; status?: string }>('/api/friends/request', {
        method: 'POST',
        body: JSON.stringify({ target }),
      });
      if (d.ok) void refresh();
      return d;
    } catch {
      return { ok: false, error: 'ส่งคำขอไม่สำเร็จ' };
    }
  }, [refresh]);

  const respond = useCallback(async (from: string, accept: boolean) => {
    try {
      const d = await reqJson<{ ok: boolean; error?: string }>('/api/friends/respond', {
        method: 'POST',
        body: JSON.stringify({ from, accept }),
      });
      if (d.ok) void refresh();
      return d;
    } catch {
      return { ok: false, error: 'ดำเนินการไม่สำเร็จ' };
    }
  }, [refresh]);

  const remove = useCallback(async (target: string) => {
    try {
      const d = await reqJson<{ ok: boolean; error?: string }>('/api/friends/remove', {
        method: 'POST',
        body: JSON.stringify({ target }),
      });
      if (d.ok) void refresh();
      return d;
    } catch {
      return { ok: false, error: 'ลบไม่สำเร็จ' };
    }
  }, [refresh]);

  const sendInvite = useCallback(async (target: string, code: string, game: GameKind) => {
    try {
      return await reqJson<{ ok: boolean; error?: string }>('/api/friends/invite', {
        method: 'POST',
        body: JSON.stringify({ target, code, game }),
      });
    } catch {
      return { ok: false, error: 'ส่งคำชวนไม่สำเร็จ' };
    }
  }, []);

  return {
    myCode,
    friends,
    incoming,
    outgoing,
    invite,
    dismissInvite: () => setInvite(null),
    refresh,
    search,
    request,
    respond,
    remove,
    sendInvite,
  };
}
