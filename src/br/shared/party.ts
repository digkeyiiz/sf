import type { Look } from './avatar.ts';
import type { GameKind, ViewKind } from './tdm.ts';

/** Friend rooms: what the server tells every member. Account ids never appear here. */
export const TEAM_SIZE = 4;
export const PARTY_CAP = 16;
export const PARTY_CODE = /^[A-Z0-9]{4,8}$/;

export interface PartyMemberView {
  key: string;
  name: string;
  look: Look;
  /** squad inside the room, 0 to 3 */
  group: number;
  online: boolean;
  /** seated in some match right now */
  playing: boolean;
  /** already played the room's current round, waits for the next one */
  done: boolean;
}
export interface PartyView {
  code: string;
  leader: string;
  members: PartyMemberView[];
  cap: number;
  level: 'easy' | 'normal' | 'hard';
  /** strangers may fill the same match */
  open: boolean;
  phase: 'idle' | 'loading' | 'live';
  /** which game the room plays, and through which camera */
  game: GameKind;
  view: ViewKind;
}
export interface PartyAck {
  ok: boolean;
  error?: string;
  you?: string;
  state?: PartyView;
}

export const cleanCode = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
