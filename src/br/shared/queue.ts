import type { Look } from './avatar.ts';
import type { GameKind, ViewKind } from './tdm.ts';

/** What a player lines up for. Every combination has a line of its own, so nobody meets another camera. */
export interface Want { game: GameKind; view: ViewKind; squad: SquadSize }
/** Team sizes a public match can be queued for. */
export const SQUADS = [1, 2, 4] as const;
export type SquadSize = (typeof SQUADS)[number];
export interface QueueState {
  /** people waiting for the same kind of match, this one included */
  waiting: number;
  /** seconds until a match starts with whoever is there */
  left: number;
  /** people playing on the island right now */
  playing: number;
}
export interface QueueFound {
  room: string;
  squad: SquadSize;
  game: GameKind;
  view: ViewKind;
  /** team mates that were found, without the player */
  mates: Array<{ name: string; look: Look }>;
  /** people seated in this match */
  people: number;
}
