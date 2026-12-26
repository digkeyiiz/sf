/**
 * What a player looks like, packed into one integer that travels with the roster:
 * sex 1 bit, skin 3, hair 3, hair colour 3, outfit 6, hat 4, gun finish 5, face 3.
 */
export interface Avatar { sex: 0 | 1; skin: number; hair: number; tint: number; outfit: number; hat: number; gun: number; face: number }

export const SKINS = ['#f6d7c1', '#eec1a0', '#dda27a', '#c98a5e', '#ad6f47', '#8a5434', '#663b25', '#432719'] as const;
export const HAIRS = ['เกรียน', 'สั้นเสย', 'รองทรง', 'บ๊อบ', 'ยาวประบ่า', 'หางม้า', 'มวยผม', 'โกนหมด'] as const;
export const TINTS_HAIR = ['#14110f', '#2c1d15', '#4d3020', '#7a3f22', '#c79a5b', '#8f8f90', '#9d2f26', '#2f4f7d'] as const;

/** Faces of each body; the first is the one everybody had before there was a choice. */
export const FACE_COUNT = 6;

/** Garments the mesh knows. Colours are sRGB hex; `p` is the print: 0 plain, 3 tartan, 5 the loincloth check, 6 big flowers, 7 sailor stripes, 8 reflective bands, 9 sequins. */
export interface Cloth { k: number; c: string; p?: number; c2?: string }
export const TOPS = ['combat', 'tee', 'hoodie', 'jacket', 'tank'] as const;
export const LEGS = ['cargo', 'jeans', 'shorts'] as const;
export const FEET = ['boots', 'sneakers'] as const;
export interface Outfit { id: string; name: string; price: number; level: number; top: Cloth; legs: Cloth; feet: Cloth; gloves?: string; /** price in survivor tokens, for things coins cannot buy */ tok?: number; /** cut like Santa's: coat skirt, belt and fur */ santa?: boolean; /** never sold: comes with a present, see GIFTS */ gift?: string }
const O = (id: string, name: string, price: number, level: number, top: Cloth, legs: Cloth, feet: Cloth, gloves?: string, tok?: number): Outfit => ({ id, name, price, level, top, legs, feet, gloves, ...(tok ? { tok } : {}) });
/** Order is part of the packed code: only ever add at the end. */
export const OUTFITS: Outfit[] = [
  O('o-olive', 'ม่อฮ่อมชาวสวน', 0, 1, { k: 0, c: '#34486c', c2: '#d8d2c0' }, { k: 0, c: '#2c3d5c' }, { k: 0, c: '#3a2f27' }),
  O('o-sand', 'ช่างซ่อมรถ', 0, 1, { k: 0, c: '#767f86', c2: '#b4562a' }, { k: 0, c: '#3d444b' }, { k: 0, c: '#1f1f20' }, '#3b3a37'),
  O('o-street', 'เสื้อยืดกางเกงยีนส์', 0, 1, { k: 1, c: '#5d6468' }, { k: 1, c: '#344a66' }, { k: 1, c: '#d8d5cc' }),
  O('o-stone', 'ชาวประมง', 700, 1, { k: 1, c: '#e4dfd0', p: 7, c2: '#2b4964' }, { k: 2, c: '#55523f' }, { k: 1, c: '#4a5a5c' }),
  O('o-navy', 'ช่างไฟฟ้า', 1000, 2, { k: 0, c: '#36465e', p: 8, c2: '#d6dd4c' }, { k: 0, c: '#2b384c', p: 8, c2: '#d6dd4c' }, { k: 0, c: '#5b4028' }, '#b98f52'),
  O('o-beach', 'กล้ามชายหาด', 1200, 2, { k: 4, c: '#e9e5da' }, { k: 2, c: '#d9702e', p: 6, c2: '#f7e9c4' }, { k: 1, c: '#f0ede4' }),
  O('o-redhood', 'ฮู้ดแดงตัวเก่ง', 1500, 3, { k: 2, c: '#9f2f29' }, { k: 1, c: '#23262b' }, { k: 1, c: '#e8e4da' }),
  O('o-black', 'ยามกะดึก', 1900, 4, { k: 0, c: '#27364a', c2: '#c9b458' }, { k: 0, c: '#1c232d' }, { k: 0, c: '#141516' }),
  O('o-jungle', 'คนกรีดยาง', 2200, 4, { k: 1, c: '#6b7048' }, { k: 0, c: '#5c5a40' }, { k: 0, c: '#1b1d1e' }, '#8a7a58'),
  O('o-check', 'เชิ้ตลายสก็อต', 2400, 5, { k: 3, c: '#a5372e', p: 3, c2: '#22252a' }, { k: 1, c: '#3a4f6c' }, { k: 0, c: '#6a4a30' }),
  O('o-tiger', 'เสื้อลายดอก', 2900, 6, { k: 1, c: '#1c7a96', p: 6, c2: '#f6cf45' }, { k: 2, c: '#e7e1d0' }, { k: 1, c: '#c8553a' }),
  O('o-leather', 'แจ็กเก็ตหนังสีน้ำตาล', 3400, 7, { k: 3, c: '#4a3022' }, { k: 1, c: '#27303d' }, { k: 0, c: '#2e2019' }, '#2b1f18'),
  O('o-snow', 'พ่อครัวแม่ครัว', 3800, 8, { k: 0, c: '#ece8dd', c2: '#b83a2c' }, { k: 0, c: '#e2ddd0', p: 3, c2: '#25282d' }, { k: 1, c: '#2a2b2d' }),
  O('o-neon', 'ไรเดอร์นีออน', 4400, 10, { k: 2, c: '#1f2226', c2: '#b9f23c' }, { k: 0, c: '#1b1e22', c2: '#b9f23c' }, { k: 1, c: '#b9f23c' }, '#17191c'),
  O('o-racer', 'นักแข่งเรือหางยาว', 5200, 12, { k: 3, c: '#c02a22', c2: '#f1efe8' }, { k: 1, c: '#e6e3da' }, { k: 1, c: '#c02a22' }, '#22252a'),
  O('o-vanguard', 'หัวหน้าคนงานก่อสร้าง', 6500, 14, { k: 0, c: '#dd7420', p: 8, c2: '#eceed8' }, { k: 0, c: '#2f4058', p: 8, c2: '#eceed8' }, { k: 0, c: '#7a5632' }, '#c9b38a'),
  O('o-gold', 'นักร้องลูกทุ่งดำทอง', 9000, 18, { k: 3, c: '#16161a', p: 9, c2: '#d9a62e' }, { k: 0, c: '#1a1a1e', c2: '#d9a62e' }, { k: 0, c: '#121214' }, '#d9a62e'),
  O('o-vanguard2', 'แจ็กเก็ตผ้าขาวม้า', 9800, 20, { k: 3, c: '#9a2b26', p: 5, c2: '#f0e4c6' }, { k: 0, c: '#2b2622' }, { k: 0, c: '#4a3222' }, '#3b2a1e'),
  O('o-rescue', 'อาสากู้ภัย', 0, 1, { k: 0, c: '#c75a1c', p: 8, c2: '#e9e2c0' }, { k: 0, c: '#2a2d30', p: 8, c2: '#e9e2c0' }, { k: 0, c: '#1c1b1a' }, '#26282a', 45),
  O('o-hazmat', 'ชุดกันเชื้อ', 0, 1, { k: 2, c: '#c9a21a', c2: '#23251f' }, { k: 0, c: '#bd9718', c2: '#23251f' }, { k: 0, c: '#181a17' }, '#1b1e1a', 80),
  O('o-hunter', 'คนเฝ้าเมืองยามดึก', 0, 1, { k: 3, c: '#17181b', c2: '#7c1713' }, { k: 0, c: '#1c1d20' }, { k: 0, c: '#0f1011' }, '#7c1713', 140),
  O('o-vanguard3', 'ผู้รอดคนสุดท้าย', 0, 1, { k: 3, c: '#17303a', p: 5, c2: '#e0a83c' }, { k: 0, c: '#1b1c1f', p: 9, c2: '#e0a83c' }, { k: 0, c: '#151314' }, '#e0a83c', 240),
  { ...O('o-santa', 'ซานต้าเกาะใต้', 0, 1, { k: 3, c: '#a3131a', c2: '#f3eee4' }, { k: 0, c: '#96121a' }, { k: 0, c: '#1b1a1b' }, '#1f5b3c'), santa: true, gift: 'santa26' },
];
/** What everybody wears on the bunker field, whatever they own: nobody has to look twice. Not for sale, so not in the list above. */
const SIDES: Outfit[] = [
  O('side-red', 'ฝั่งแดง', 0, 1, { k: 0, c: '#a5302a', c2: '#e9e2c0' }, { k: 0, c: '#3b3e42' }, { k: 0, c: '#232323' }, '#2c2d2f'),
  O('side-blue', 'ฝั่งน้ำเงิน', 0, 1, { k: 0, c: '#2a559a', c2: '#e9e2c0' }, { k: 0, c: '#3b3e42' }, { k: 0, c: '#232323' }, '#2c2d2f'),
];
/** The same person in the colours of a side; only drawing code sees such a look. */
export const sideLook = (look: number, side: 0 | 1) => (look & ~(63 << 10)) | ((62 + side) << 10);
export const outfitOf = (look: number): Outfit => SIDES[((look >> 10) & 63) - 62] ?? OUTFITS[readLook(look).outfit];
/** Hats sit on the head until a helmet replaces them. k: 0 none, 1 cap, 2 palm-leaf farmer's hat, 3 headcloth, 4 beanie, 5 cloth hat with a brim, 6 Santa's, 7 the same with his beard. */
export interface Hat { id: string; name: string; price: number; level: number; k: number; c: string; p?: number; c2?: string; tok?: number; gift?: string }
export const HATS: Hat[] = [
  { id: 'h-none', name: 'ไม่ใส่หมวก', price: 0, level: 1, k: 0, c: '#000000' },
  { id: 'h-cap', name: 'หมวกแก๊ปดำ', price: 0, level: 1, k: 1, c: '#24272a' },
  { id: 'h-capred', name: 'หมวกแก๊ปแดง', price: 500, level: 1, k: 1, c: '#a62c26' },
  { id: 'h-beanie', name: 'หมวกไหมพรม', price: 700, level: 2, k: 4, c: '#3f4a44' },
  { id: 'h-bandana', name: 'ผ้าขาวม้าโพกหัว', price: 900, level: 3, k: 3, c: '#9a2b26', p: 5, c2: '#f0e4c6' },
  { id: 'h-capsand', name: 'หมวกแก๊ปทราย', price: 700, level: 2, k: 1, c: '#a58e63' },
  { id: 'h-beret', name: 'งอบใบลาน', price: 1600, level: 5, k: 2, c: '#c8a565' },
  { id: 'h-beretred', name: 'หมวกปีกออกทะเล', price: 1900, level: 7, k: 5, c: '#9a8355' },
  { id: 'h-rescue', name: 'ไหมพรมกู้ภัย', price: 0, level: 1, k: 4, c: '#c75a1c', tok: 20 },
  { id: 'h-night', name: 'ผ้าขาวม้ายามดึก', price: 0, level: 1, k: 3, c: '#1d2126', p: 5, c2: '#8c97a3', tok: 30 },
  { id: 'h-santa', name: 'หมวกซานต้า', price: 0, level: 1, k: 6, c: '#a3131a', gift: 'santa26' },
  { id: 'h-santabeard', name: 'หมวกซานต้ากับเครา', price: 0, level: 1, k: 7, c: '#a3131a', gift: 'santa26' },
];
/** Gun finishes; ids are those of the arena, so what was bought there still counts. */
export interface Finish { id: string; name: string; price: number; level: number; c: string; c2: string; tok?: number; gift?: string }
export const FINISHES: Finish[] = [
  { id: 'standard', name: 'เหล็กดำด้าน', price: 0, level: 1, c: '#2b303a', c2: '#94a3b8' },
  { id: 'police_blue', name: 'น้ำเงินเหล็ก', price: 600, level: 1, c: '#1d4ed8', c2: '#93c5fd' },
  { id: 'desert_tan', name: 'ทรายยุทธวิธี', price: 900, level: 2, c: '#a68b61', c2: '#e5d5b7' },
  { id: 'tiger_camo', name: 'ลายเสือโคร่ง', price: 1600, level: 4, c: '#d97706', c2: '#18181b' },
  { id: 'arctic_wolf', name: 'ขาวอาร์กติก', price: 1900, level: 5, c: '#e2e8f0', c2: '#334155' },
  { id: 'crimson_carbon', name: 'คาร์บอนแดง', price: 2400, level: 7, c: '#991b1b', c2: '#f87171' },
  { id: 'emerald_cyber', name: 'มรกตไทเทเนียม', price: 2900, level: 9, c: '#059669', c2: '#6ee7b7' },
  { id: 'gold_engraved', name: 'ทองคำสลักลาย', price: 5600, level: 13, c: '#eab308', c2: '#fef08a' },
  { id: 'dragon_obsidian', name: 'มังกรออบซิเดียน', price: 7200, level: 16, c: '#18121e', c2: '#f59e0b' },
  { id: 'bone', name: 'กระดูกแกะลาย', price: 0, level: 1, c: '#cfc6ac', c2: '#4b4030', tok: 60 },
  { id: 'toxic', name: 'เส้นเลือดพิษ', price: 0, level: 1, c: '#10160e', c2: '#8dff3a', tok: 110 },
  { id: 'ember', name: 'ถ่านแดงราตรี', price: 0, level: 1, c: '#140d0b', c2: '#ff5a1f', tok: 170 },
  { id: 'candy', name: 'ไม้เท้าลูกกวาด', price: 0, level: 1, c: '#f3ece0', c2: '#c2202a', gift: 'santa26' },
];

const cap = (v: unknown, n: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < n ? (v as number) : 0);
export const cleanAvatar = (v: unknown): Avatar => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return { sex: o.sex === 1 ? 1 : 0, skin: cap(o.skin, SKINS.length), hair: cap(o.hair, HAIRS.length), tint: cap(o.tint, TINTS_HAIR.length), outfit: cap(o.outfit, OUTFITS.length), hat: cap(o.hat, HATS.length), gun: cap(o.gun, FINISHES.length), face: cap(o.face, FACE_COUNT) };
};
/** Coins a new player starts with. */
export const STARTER_COINS = 500;
export const NEW_AVATAR: Avatar = { sex: 0, skin: 2, hair: 1, tint: 0, outfit: 0, hat: 0, gun: 0, face: 0 };
export const packLook = (a: Avatar): number => a.sex | (a.skin << 1) | (a.hair << 4) | (a.tint << 7) | (a.outfit << 10) | (a.hat << 16) | (a.gun << 20) | (a.face << 25);
export const readLook = (n: number): Avatar => cleanAvatar({ sex: n & 1, skin: (n >> 1) & 7, hair: (n >> 4) & 7, tint: (n >> 7) & 7, outfit: (n >> 10) & 63, hat: (n >> 16) & 15, gun: (n >> 20) & 31, face: (n >> 25) & 7 });
export const cleanLook = (v: unknown): number => packLook(readLook(Number.isFinite(Number(v)) ? Math.floor(Number(v)) : 0));
/** Dot in lists and lobbies. */
export const lookHex = (n: number) => OUTFITS[readLook(n).outfit].top.c;

/** Bots dress like ordinary players; the dear things stay rare. */
export function botLook(r: () => number): number {
  const sex = r() < 0.42 ? 1 : 0;
  const pool = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return packLook({ sex, skin: 1 + Math.floor(r() * 5), hair: sex ? [3, 4, 5, 5, 6][Math.floor(r() * 5)] : [0, 1, 1, 2, 2, 7][Math.floor(r() * 6)], tint: [0, 0, 0, 1, 1, 2, 3, 4][Math.floor(r() * 8)], outfit: pool[Math.floor(r() * pool.length)], hat: r() < 0.3 ? 1 + Math.floor(r() * 6) : 0, gun: r() < 0.2 ? 1 + Math.floor(r() * 4) : 0, face: Math.floor(r() * FACE_COUNT) });
}

// ------------------------------------------------------------------ shop, levels, daily jobs
export type ShopKind = 'outfit' | 'hat' | 'gun';
export interface ShopItem { id: string; kind: ShopKind; i: number; name: string; price: number; level: number; tok?: number; gift?: string }
export const SHOP: ShopItem[] = [
  ...OUTFITS.map((o, i) => ({ id: o.id, kind: 'outfit' as const, i, name: o.name, price: o.price, level: o.level, ...(o.tok ? { tok: o.tok } : {}), ...(o.gift ? { gift: o.gift } : {}) })),
  ...HATS.map((o, i) => ({ id: o.id, kind: 'hat' as const, i, name: o.name, price: o.price, level: o.level, ...(o.tok ? { tok: o.tok } : {}), ...(o.gift ? { gift: o.gift } : {}) })),
  ...FINISHES.map((o, i) => ({ id: o.id, kind: 'gun' as const, i, name: o.name, price: o.price, level: o.level, ...(o.tok ? { tok: o.tok } : {}), ...(o.gift ? { gift: o.gift } : {}) })),
];
/** Presents for everybody who signs in while they are given out. What was given stays with the player. */
export interface Gift { id: string; name: string; note: string; items: string[]; /** what "wear it all" puts on */ wear: Partial<Avatar> }
const spot = (id: string) => SHOP.find((s) => s.id === id)!.i;
export const GIFTS: Gift[] = [
  { id: 'santa26', name: 'ชุดซานต้าเกาะใต้', note: 'ของขวัญสำหรับทุกคนที่เข้ามาเล่น เก็บไว้ใช้ได้ตลอด', items: ['o-santa', 'h-santa', 'h-santabeard', 'candy'], wear: { outfit: spot('o-santa'), hat: spot('h-santa'), gun: spot('candy') } },
];
export const giftOf = (id: unknown) => GIFTS.find((g) => g.id === id);
export const shopItem = (id: unknown) => SHOP.find((s) => s.id === id);
export const owns = (bag: readonly string[], kind: ShopKind, i: number) => {
  const it = SHOP.find((s) => s.kind === kind && s.i === i);
  return !!it && ((it.price === 0 && !it.tok && !it.gift) || bag.includes(it.id));
};
/** Swaps whatever the player does not own for the free thing in the same place. */
export const ownedAvatar = (a: Avatar, bag: readonly string[]): Avatar => ({ ...a, outfit: owns(bag, 'outfit', a.outfit) ? a.outfit : 0, hat: owns(bag, 'hat', a.hat) ? a.hat : 0, gun: owns(bag, 'gun', a.gun) ? a.gun : 0 });

export interface Level { level: number; into: number; need: number }
export const MAX_LEVEL = 100;
const step = (n: number) => 240 + (n - 1) * 90;
export function levelOf(exp: number): Level {
  let level = 1;
  let into = Math.max(0, Math.floor(exp));
  while (level < MAX_LEVEL && into >= step(level)) into -= step(level++);
  return { level, into: level === MAX_LEVEL ? 0 : into, need: step(level) };
}
/** Tokens a day from towns played at home; online ones are not limited. */
export const TOK_SOLO = 60;
/** Coins for reaching a level. */
export const levelPrize = (n: number) => 100 + n * 40;

export interface Day { d: string; m: number; k: number; h: number; s: number; w: number; got: number[]; /** survivor tokens won against bots at home today */ tk?: number }
export interface Job { key: 'm' | 'k' | 'h' | 's' | 'w'; n: number; pay: number; text: string }
const JOBS: Job[] = [
  { key: 'm', n: 3, pay: 250, text: 'เล่นจบ 3 แมตช์' },
  { key: 'k', n: 10, pay: 300, text: 'กำจัดศัตรู 10 คน' },
  { key: 'h', n: 3, pay: 280, text: 'ยิงหัว 3 ครั้ง' },
  { key: 's', n: 900, pay: 260, text: 'อยู่ในสนามรวม 15 นาที' },
  { key: 'w', n: 1, pay: 400, text: 'ชนะ 1 แมตช์' },
  { key: 'k', n: 25, pay: 450, text: 'กำจัดศัตรู 25 คน' },
];
/** Thai midnight turns the day. */
export const dayOf = (ms: number) => new Date(ms + 7 * 3600_000).toISOString().slice(0, 10);
export const freshDay = (d: string): Day => ({ d, m: 0, k: 0, h: 0, s: 0, w: 0, got: [] });
/** Three jobs a day, the same for everybody, never two of a kind. */
export function jobsOf(d: string): Job[] {
  let h = 2166136261;
  for (const c of d) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const out: Job[] = [];
  for (let i = 0; out.length < 3; i++) {
    const j = JOBS[(h + i * 5 + Math.floor(h / 7 ** (i % 5))) % JOBS.length];
    if (!out.some((o) => o.key === j.key)) out.push(j);
    if (i > 40) for (const q of JOBS) if (out.length < 3 && !out.some((o) => o.key === q.key)) out.push(q);
  }
  return out;
}
