/** Everything the server keeps about one player. Fields are only ever added, so older files stay readable. */
export interface PlayerProfile {
  accountId: string;
  name: string;
  exp: number;
  sp: number;
  totalKills: number;
  totalHeadshots: number;
  totalDeaths: number;
  matchesPlayed: number;
  wins: number;
  clearedStages: string[];
  ownedItems: string[];
  /** what older versions stored; kept, and read only for the gun finish chosen back then */
  loadout?: { weaponSkinId?: string; [k: string]: unknown };
  createdAt: number;
  /** open-world season rank and career, absent until the first online match */
  island?: import('../br/shared/rank').Career;
  /** island character, things bought for it, progress of today's jobs */
  avatar?: import('../br/shared/avatar').Avatar;
  bag?: string[];
  /** presents received: 0 until opened, then 1 */
  gifts?: Record<string, 0 | 1>;
  /** survivor tokens from the overrun town */
  tok?: number;
  /** VIP top-up gems for premium effects & luxury apparel */
  gems?: number;
  day?: import('../br/shared/avatar').Day;
}
