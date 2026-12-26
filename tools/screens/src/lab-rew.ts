export const rewardOf = (b: any) => ({ exp: 60 + (b.kills || 0) * 12, sp: 40 + (b.kills || 0) * 8, tok: 0, level: 2, up: false });
