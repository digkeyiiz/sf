/**
 * What a player looks like. Supports both legacy packed integers and modular "2:..." Look strings
 * carrying base features + modular inner/outer tops, shorts/long pants, sandals/sneakers/boots,
 * belts, glasses, masks, necklaces, and premium weapon auras.
 */
export type Look = string | number;

export interface Avatar {
  sex: 0 | 1;
  skin: number;
  hair: number;
  tint: number;
  outfit: number;
  hat: number;
  gun: number;
  face: number;
  /** 0 = follow outfit set */
  topIn: number;
  /** 0 = none */
  topOut: number;
  /** 0 = follow outfit set */
  legs: number;
  /** 0 = follow outfit set */
  feet: number;
  /** 0 = none */
  belt: number;
  /** 0 = none */
  glasses: number;
  /** 0 = none */
  mask: number;
  /** 0 = none */
  neck: number;
  /** 0 = none */
  aura: number;
}

export const SKINS = ['#f6d7c1', '#eec1a0', '#dda27a', '#c98a5e', '#ad6f47', '#8a5434', '#663b25', '#432719'] as const;
export const HAIRS = ['เกรียน', 'สั้นเสย', 'รองทรง', 'บ๊อบ', 'ยาวประบ่า', 'หางม้า', 'มวยผม', 'โกนหมด'] as const;
export const TINTS_HAIR = ['#14110f', '#2c1d15', '#4d3020', '#7a3f22', '#c79a5b', '#8f8f90', '#9d2f26', '#2f4f7d'] as const;

/** Faces of each body; the first is the one everybody had before there was a choice. */
export const FACE_COUNT = 6;

/** Garments the mesh knows. Colours are sRGB hex; `p` is print: 0 plain, 3 tartan, 5 loincloth check, 6 flowers, 7 sailor stripes, 8 reflective bands, 9 sequins. */
export interface Cloth { k: number; c: string; p?: number; c2?: string; glow?: boolean }
export const TOPS = ['combat', 'tee', 'hoodie', 'jacket', 'tank', 'open'] as const;
export const LEGS = ['cargo', 'jeans', 'shorts'] as const;
export const FEET = ['boots', 'sneakers', 'sandals', 'slides'] as const;

export interface Outfit {
  id: string;
  name: string;
  price: number;
  level: number;
  top: Cloth;
  legs: Cloth;
  feet: Cloth;
  gloves?: string;
  /** price in survivor tokens, for things coins cannot buy */
  tok?: number;
  /** price in VIP top-up gems */
  gem?: number;
  /** cut like Santa's: coat skirt, belt and fur */
  santa?: boolean;
  /** never sold: comes with a present, see GIFTS */
  gift?: string;
}
const O = (id: string, name: string, price: number, level: number, top: Cloth, legs: Cloth, feet: Cloth, gloves?: string, tok?: number): Outfit => ({ id, name, price, level, top, legs, feet, gloves, ...(tok ? { tok } : {}) });
/** Order is part of the packed code: only ever add at the end. */
export const OUTFITS: Outfit[] = [
  O('o-olive', 'ม่อฮ่อมชาวสวน', 0, 1, { k: 0, c: '#34486c', c2: '#d8d2c0' }, { k: 0, c: '#2c3d5c' }, { k: 0, c: '#3a2f27' }),
  O('o-sand', 'ช่างซ่อมรถ', 0, 1, { k: 0, c: '#767f86', c2: '#b4562a' }, { k: 0, c: '#3d444b' }, { k: 0, c: '#1f1f20' }, '#3b3a37'),
  O('o-street', 'เสื้อยืดกางเกงยีนส์', 0, 1, { k: 1, c: '#5d6468' }, { k: 1, c: '#344a66' }, { k: 1, c: '#d8d5cc' }),
  O('o-stone', 'ชาวประมง', 700, 1, { k: 1, c: '#e4dfd0', p: 7, c2: '#2b4964' }, { k: 2, c: '#55523f' }, { k: 1, c: '#4a5a5c' }),
  O('o-navy', 'ช่างไฟฟ้า', 1000, 2, { k: 0, c: '#36465e', p: 8, c2: '#d6dd4c' }, { k: 0, c: '#2b384c', p: 8, c2: '#d6dd4c' }, { k: 0, c: '#5b4028' }, '#b98f52'),
  O('o-beach', 'กล้ามชายหาด', 1200, 2, { k: 4, c: '#e9e5da' }, { k: 2, c: '#d9702e', p: 6, c2: '#f7e9c4' }, { k: 2, c: '#1e5aa8', c2: '#f2f0e8' }),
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

// ------------------------------------------------------------------ Modular clothing pieces
export interface Piece {
  id: string;
  name: string;
  price: number;
  level: number;
  cloth: Cloth;
  sub?: string;
  tok?: number;
  gem?: number;
  gift?: string;
}

/** Inner tops (เสื้อใน): tank, tee, collared/combat shirts; index 0 follows outfit set. */
export const TOPS_IN: Piece[] = [
  { id: 'ti-set', name: 'ตามชุดเซ็ต', price: 0, level: 1, cloth: { k: 1, c: '#5d6468' } },
  { id: 'ti-tank-w', name: 'เสื้อกล้ามขาว', price: 0, level: 1, cloth: { k: 4, c: '#eeebe3' } },
  { id: 'ti-tank-b', name: 'เสื้อกล้ามดำสลิม', price: 450, level: 1, cloth: { k: 4, c: '#1b1d21' } },
  { id: 'ti-tee-w', name: 'เสื้อยืดขาวคลีน', price: 0, level: 1, cloth: { k: 1, c: '#edeae2' } },
  { id: 'ti-tee-b', name: 'เสื้อยืดดำสตรีท', price: 600, level: 1, cloth: { k: 1, c: '#1c1e22', c2: '#d8ad38' } },
  { id: 'ti-tee-stripe', name: 'เสื้อยืดลายทางกะลาสี', price: 850, level: 2, cloth: { k: 1, c: '#ebe6d8', p: 7, c2: '#224468' } },
  { id: 'ti-tee-floral', name: 'เสื้อฮาวายลายดอก', price: 1400, level: 3, cloth: { k: 1, c: '#1a7088', p: 6, c2: '#f6d048' } },
  { id: 'ti-shirt-mohom', name: 'เชิ้ตม่อฮ่อมแขนยาว', price: 1100, level: 2, cloth: { k: 0, c: '#304568', c2: '#dcd5c3' } },
  { id: 'ti-shirt-tac', name: 'เสื้อคอมแบตแขนยาว', price: 1800, level: 4, cloth: { k: 0, c: '#3d4636', c2: '#1f241c' } },
  { id: 'ti-gold-vip', name: 'เชิ้ตไหมดำทอง VIP', price: 0, level: 1, cloth: { k: 0, c: '#15151a', p: 9, c2: '#eab538' }, gem: 60 },
];

/** Outer tops (เสื้อนอก): open-front layered jackets (k:5) that show topIn & necklace underneath, plus hoodies. */
export const TOPS_OUT: Piece[] = [
  { id: 'to-none', name: 'ไม่ใส่เสื้อนอก', price: 0, level: 1, cloth: { k: 5, c: '#000000' } },
  { id: 'to-denim', name: 'แจ็กเก็ตยีนส์เปิดอก', price: 1400, level: 2, cloth: { k: 5, c: '#355070', c2: '#c9a66b' } },
  { id: 'to-leather-br', name: 'แจ็กเก็ตหนังน้ำตาลเปิดอก', price: 2400, level: 4, cloth: { k: 5, c: '#543524', c2: '#241811' } },
  { id: 'to-leather-bk', name: 'แจ็กเก็ตไบค์เกอร์ดำเปิดอก', price: 2800, level: 5, cloth: { k: 5, c: '#191b1f', c2: '#8e96a2' } },
  { id: 'to-bomber-ol', name: 'บอมเบอร์ทหารเปิดอก', price: 3200, level: 6, cloth: { k: 5, c: '#3b4634', c2: '#d87a24' } },
  { id: 'to-pkm', name: 'แจ็กเก็ตผ้าขาวม้าเปิดอก', price: 4200, level: 8, cloth: { k: 5, c: '#9e2a26', p: 5, c2: '#f0e4c6' } },
  { id: 'to-hood-bk', name: 'ฮู้ดดี้สตรีทดำนีออน', price: 2600, level: 5, cloth: { k: 2, c: '#1b1d22', c2: '#a8f034' } },
  { id: 'to-rescue', name: 'เสื้อคลุมกู้ภัยสะท้อนแสง', price: 0, level: 1, cloth: { k: 5, c: '#cc5818', p: 8, c2: '#eef0ba' }, tok: 40 },
  { id: 'to-dragon-vip', name: 'แจ็กเก็ตมังกรดำทอง VIP', price: 0, level: 1, cloth: { k: 5, c: '#141319', p: 9, c2: '#f0b835' }, gem: 120 },
  { id: 'to-cyber-vip', name: 'แจ็กเก็ตไซเบอร์นีออน VIP', price: 0, level: 1, cloth: { k: 5, c: '#101a26', p: 8, c2: '#26f0ff', glow: true }, gem: 160 },
];

/** Pants & shorts (กางเกง): explicitly split into sub='short' (ขาสั้น) and sub='long' (ขายาว). */
export const BOTTOMS: Piece[] = [
  { id: 'lg-set', name: 'ตามชุดเซ็ต', price: 0, level: 1, sub: 'long', cloth: { k: 1, c: '#344a66' } },
  // ขาสั้น
  { id: 'lg-short-bk', name: 'ขาสั้นสปอร์ตดำ', price: 0, level: 1, sub: 'short', cloth: { k: 2, c: '#202226', c2: '#d8dce2' } },
  { id: 'lg-short-khaki', name: 'ขาสั้นกากีชายฝั่ง', price: 650, level: 1, sub: 'short', cloth: { k: 2, c: '#6e644c', c2: '#463f2f' } },
  { id: 'lg-short-beach', name: 'ขาสั้นลายดอกทะเล', price: 1100, level: 2, sub: 'short', cloth: { k: 2, c: '#d96e2c', p: 6, c2: '#f8ebca' } },
  { id: 'lg-short-muay', name: 'ขาสั้นมวยไทยแดงทอง', price: 1800, level: 4, sub: 'short', cloth: { k: 2, c: '#9e1f24', c2: '#eab535' } },
  { id: 'lg-short-pkm', name: 'ขาสั้นผ้าขาวม้า', price: 1500, level: 3, sub: 'short', cloth: { k: 2, c: '#2c4c72', p: 5, c2: '#f0e6cc' } },
  // ขายาว
  { id: 'lg-jeans-bl', name: 'ยีนส์ขายาวน้ำเงิน', price: 800, level: 1, sub: 'long', cloth: { k: 1, c: '#324a68' } },
  { id: 'lg-jeans-bk', name: 'ยีนส์สลิมขายาวดำ', price: 1100, level: 2, sub: 'long', cloth: { k: 1, c: '#1f2228' } },
  { id: 'lg-cargo-ol', name: 'คาร์โก้ขายาวเขียวทหาร', price: 1500, level: 3, sub: 'long', cloth: { k: 0, c: '#484f3c', c2: '#2e3326' } },
  { id: 'lg-cargo-tac', name: 'คาร์โก้แทคติคอลดำ', price: 0, level: 1, sub: 'long', cloth: { k: 0, c: '#1a1c20', c2: '#8a929e' }, tok: 30 },
  { id: 'lg-vip-gold', name: 'ขายาวสลิมดำทอง VIP', price: 0, level: 1, sub: 'long', cloth: { k: 0, c: '#16161b', p: 9, c2: '#e8b030' }, gem: 80 },
];

/** Footwear (รองเท้า): explicitly split into sub='sandal' (แตะหนีบ/แตะสวม), sub='sneaker' (ผ้าใบ), sub='boot' (บูท). */
export const FOOTWEAR: Piece[] = [
  { id: 'ft-set', name: 'ตามชุดเซ็ต', price: 0, level: 1, sub: 'boot', cloth: { k: 0, c: '#3a2f27' } },
  // รองเท้าแตะ (k:2 แตะหนีบ, k:3 แตะสวม)
  { id: 'ft-changdao', name: 'รองเท้าแตะหนีบช้างดาว', price: 0, level: 1, sub: 'sandal', cloth: { k: 2, c: '#1e5aa8', c2: '#f2f0e8' } },
  { id: 'ft-flip-bk', name: 'แตะหนีบดำทองชายหาด', price: 550, level: 1, sub: 'sandal', cloth: { k: 2, c: '#d8a638', c2: '#1b1c1e' } },
  { id: 'ft-slide-w', name: 'แตะสวมสปอร์ตขาวดำ', price: 750, level: 2, sub: 'sandal', cloth: { k: 3, c: '#1e2024', c2: '#efede6' } },
  { id: 'ft-slide-neon', name: 'แตะสวมนีออนสตรีท', price: 1200, level: 3, sub: 'sandal', cloth: { k: 3, c: '#b6f034', c2: '#1a1c20' } },
  // รองเท้าผ้าใบ (k:1)
  { id: 'ft-snk-w', name: 'ผ้าใบขาวคลาสสิก', price: 650, level: 1, sub: 'sneaker', cloth: { k: 1, c: '#ebe8df', c2: '#dcd7cc' } },
  { id: 'ft-snk-red', name: 'ผ้าใบแดงดำไฮท็อป', price: 1200, level: 3, sub: 'sneaker', cloth: { k: 1, c: '#b82522', c2: '#f2efe8' } },
  { id: 'ft-snk-neon', name: 'ผ้าใบสตรีทเขียวนีออน', price: 1800, level: 5, sub: 'sneaker', cloth: { k: 1, c: '#202428', c2: '#b6f034' } },
  { id: 'ft-snk-vip', name: 'ผ้าใบไซเบอร์เรืองแสง VIP', price: 0, level: 1, sub: 'sneaker', cloth: { k: 1, c: '#141c28', c2: '#2ef2ff', glow: true }, gem: 70 },
  // รองเท้าบูท (k:0)
  { id: 'ft-boot-br', name: 'บูทหนังน้ำตาลลุยป่า', price: 950, level: 2, sub: 'boot', cloth: { k: 0, c: '#5c3c24', c2: '#1c1917' } },
  { id: 'ft-boot-bk', name: 'บูทคอมแบตทหารดำ', price: 1450, level: 4, sub: 'boot', cloth: { k: 0, c: '#1a1b1d', c2: '#121314' } },
  { id: 'ft-boot-tan', name: 'บูททะเลทรายยุทธวิธี', price: 0, level: 1, sub: 'boot', cloth: { k: 0, c: '#9e845a', c2: '#332c22' }, tok: 25 },
  { id: 'ft-boot-vip', name: 'บูทหุ้มเกราะทองคำ VIP', price: 0, level: 1, sub: 'boot', cloth: { k: 0, c: '#18181c', c2: '#e8b236' }, gem: 90 },
];

// ------------------------------------------------------------------ 3D Accessories
export interface AccItem {
  id: string;
  name: string;
  price: number;
  level: number;
  k: number;
  c: string;
  c2?: string;
  p?: number;
  glow?: boolean;
  tok?: number;
  gem?: number;
  gift?: string;
}

/** Belts (เข็มขัด): k: 0 none, 1 canvas, 2 leather+brass, 3 tactical pouches, 4 street chain, 5 24K gold VIP. */
export const BELTS: AccItem[] = [
  { id: 'bl-none', name: 'ไม่ใส่เข็มขัดเสริม', price: 0, level: 1, k: 0, c: '#000000' },
  { id: 'bl-canvas', name: 'เข็มขัดผ้าใบยุทธวิธี', price: 450, level: 1, k: 1, c: '#4d5442', c2: '#252724' },
  { id: 'bl-leather', name: 'เข็มขัดหนังหัวทองเหลือง', price: 800, level: 2, k: 2, c: '#4e2f1c', c2: '#d8a63c' },
  { id: 'bl-tac', name: 'เข็มขัดแทคติคอลกระเป๋าข้าง', price: 0, level: 1, k: 3, c: '#222528', c2: '#4d5646', tok: 25 },
  { id: 'bl-chain', name: 'เข็มขัดหนังโซ่เงินสตรีท', price: 1600, level: 4, k: 4, c: '#1a1b1e', c2: '#d6dce4' },
  { id: 'bl-gold-vip', name: 'เข็มขัดหัวทองคำ 24K VIP', price: 0, level: 1, k: 5, c: '#161518', c2: '#f6c83a', gem: 65 },
];

/** Hats sit on the head until a helmet replaces them. Order 0..11 is preserved for legacy profiles. */
export interface Hat { id: string; name: string; price: number; level: number; k: number; c: string; p?: number; c2?: string; tok?: number; gem?: number; gift?: string }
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
  { id: 'h-bucket-bk', name: 'หมวกบักเก็ตดำ', price: 1100, level: 2, k: 5, c: '#1e2125' },
  { id: 'h-cap-vip', name: 'หมวกแก๊ปดำทอง VIP', price: 0, level: 1, k: 1, c: '#151519', p: 9, c2: '#eab838', gem: 70 },
];

/** Eyewear (แว่น): k: 0 none, 1 aviator, 2 wayfarer square, 3 tactical goggles, 4 luxury gold aviator, 5 glowing cyber visor. */
export const GLASSES: AccItem[] = [
  { id: 'gl-none', name: 'ไม่ใส่แว่น', price: 0, level: 1, k: 0, c: '#000000' },
  { id: 'gl-aviator', name: 'แว่นกันแดดนักบิน', price: 750, level: 1, k: 1, c: '#bcc2ca', c2: '#10141a' },
  { id: 'gl-square', name: 'แว่นทรงเหลี่ยมดำ', price: 950, level: 2, k: 2, c: '#181a1e', c2: '#14171c' },
  { id: 'gl-amber', name: 'แว่นกันแดดเลนส์ชา', price: 1350, level: 3, k: 1, c: '#cfa042', c2: '#6b3b12' },
  { id: 'gl-goggle', name: 'แว่นกันลมแทคติคอล', price: 0, level: 1, k: 3, c: '#282c2f', c2: '#254258', tok: 25 },
  { id: 'gl-gold-vip', name: 'แว่นกรอบทองหรู VIP', price: 0, level: 1, k: 4, c: '#f4c438', c2: '#331c08', gem: 80 },
  { id: 'gl-cyber-vip', name: 'แว่นไซเบอร์เรืองแสง VIP', price: 0, level: 1, k: 5, c: '#141c28', c2: '#22f2ff', glow: true, gem: 140 },
];

/** Face masks (ที่ปิดปาก): k: 0 none, 1 black cloth mask, 2 bandana half-mask, 3 tactical respirator, 4 glowing cyber LED mask. */
export const MASKS: AccItem[] = [
  { id: 'mk-none', name: 'ไม่ใส่ที่ปิดปาก', price: 0, level: 1, k: 0, c: '#000000' },
  { id: 'mk-black', name: 'หน้ากากผ้าสีดำ', price: 500, level: 1, k: 1, c: '#1a1c20', c2: '#2d3138' },
  { id: 'mk-pkm', name: 'ผ้าปิดปากผ้าขาวม้า', price: 900, level: 2, k: 2, c: '#9e2a26', c2: '#f0e4c6', p: 5 },
  { id: 'mk-skull', name: 'ผ้าปิดปากสตรีทขาวดำ', price: 1500, level: 4, k: 2, c: '#181a1e', c2: '#eceae2' },
  { id: 'mk-resp', name: 'หน้ากากกรองแทคติคอล', price: 0, level: 1, k: 3, c: '#24272a', c2: '#8a929a', tok: 35 },
  { id: 'mk-cyber-vip', name: 'หน้ากากไซเบอร์นีออน VIP', price: 0, level: 1, k: 4, c: '#141820', c2: '#ff3468', glow: true, gem: 120 },
];

/** Necklaces (สร้อย): k: 0 none, 1 cord with a seashell, 2 dog tags, 3 silver Cuban chain, 4 thick 24K gold Cuban chain, 5 glowing diamond crystal pendant. */
export const NECKS: AccItem[] = [
  { id: 'nk-none', name: 'ไม่ใส่สร้อย', price: 0, level: 1, k: 0, c: '#000000' },
  { id: 'nk-amulet' /* the id players already own, kept from an earlier design */, name: 'สร้อยเชือกจี้เปลือกหอย', price: 600, level: 1, k: 1, c: '#5f4731', c2: '#efd6c0' },
  { id: 'nk-dogtag', name: 'สร้อยด็อกแท็กทหาร', price: 1100, level: 2, k: 2, c: '#8e959e', c2: '#d6dce2' },
  { id: 'nk-silver', name: 'สร้อยโซ่เงินคิวบา', price: 2200, level: 5, k: 3, c: '#d8dee6', c2: '#ffffff' },
  { id: 'nk-gold-vip', name: 'สร้อยทองคำ 24K เส้นใหญ่ VIP', price: 0, level: 1, k: 4, c: '#f6c63a', c2: '#ffe680', gem: 110 },
  { id: 'nk-diamond-vip', name: 'สร้อยจี้เพชรจักรพรรดิ VIP', price: 0, level: 1, k: 5, c: '#e8f4ff', c2: '#46ecff', glow: true, gem: 180 },
];

/** Gun finishes; ids are those of the arena, so what was bought there still counts. */
export interface Finish { id: string; name: string; price: number; level: number; c: string; c2: string; tok?: number; gem?: number; gift?: string }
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

/** Premium 3D Weapon Auras (ออร่าของปืน): high-priced coin prestige effect + top-up VIP Gem effects. */
export type AuraStyle = 'none' | 'flame' | 'volt' | 'cyber' | 'void' | 'dragon';
export interface Aura {
  id: string;
  name: string;
  price: number;
  level: number;
  style: AuraStyle;
  c: string;
  c2: string;
  note: string;
  tok?: number;
  gem?: number;
  gift?: string;
}
export const AURAS: Aura[] = [
  { id: 'au-none', name: 'ไม่มีออร่า', price: 0, level: 1, style: 'none', c: '#2b303a', c2: '#64748b', note: 'แสดงเฉพาะผิวปืนปกติ' },
  { id: 'au-solar', name: 'ออร่าเพลิงสุริยะ', price: 22000, level: 15, style: 'flame', c: '#ff5210', c2: '#ffd446', note: 'เอฟเฟคราคาสูงสำหรับสายฟาร์ม เปลวเพลิงลุกโชนพร้อมสะเก็ดไฟรอบลำกล้อง' },
  { id: 'au-volt', name: 'ออร่าสายฟ้าคราม VIP', price: 0, level: 1, style: 'volt', c: '#14c8ff', c2: '#d4f8ff', note: 'เอฟเฟคเติมเงิน VIP ประจุสายฟ้าแรงสูงไหลเวียนรอบตัวปืน', gem: 180 },
  { id: 'au-cyber', name: 'ออร่ามรกตไซเบอร์ VIP', price: 0, level: 1, style: 'cyber', c: '#10f092', c2: '#b8ffe4', note: 'เอฟเฟคเติมเงิน VIP คลื่นพลังงานดิจิทัลสีมรกตและอนุภาคเรืองแสง', gem: 240 },
  { id: 'au-void', name: 'ออร่าพลาสม่าทมิฬ VIP', price: 0, level: 1, style: 'void', c: '#a434ff', c2: '#ff5cd8', note: 'เอฟเฟคเติมเงิน VIP พลังงานมิติทมิฬพร้อมเกลียวพลาสม่าสีม่วง', gem: 320 },
  { id: 'au-dragon', name: 'ออร่ามังกรทองจักรพรรดิ VIP', price: 0, level: 1, style: 'dragon', c: '#ffaa14', c2: '#fff4aa', note: 'เอฟเฟคระดับเทพเจ้า VIP ออร่ามังกรทองศักดิ์สิทธิ์เปล่งประกายทั้งมุมมอง 1 และ 3', gem: 490 },
];

// ------------------------------------------------------------------ Packing, reading & resolved outfit
const cap = (v: unknown, n: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < n ? (v as number) : 0);

export const cleanAvatar = (v: unknown): Avatar => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return {
    sex: o.sex === 1 ? 1 : 0,
    skin: cap(o.skin, SKINS.length),
    hair: cap(o.hair, HAIRS.length),
    tint: cap(o.tint, TINTS_HAIR.length),
    outfit: cap(o.outfit, OUTFITS.length),
    hat: cap(o.hat, HATS.length),
    gun: cap(o.gun, FINISHES.length),
    face: cap(o.face, FACE_COUNT),
    topIn: cap(o.topIn, TOPS_IN.length),
    topOut: cap(o.topOut, TOPS_OUT.length),
    legs: cap(o.legs, BOTTOMS.length),
    feet: cap(o.feet, FOOTWEAR.length),
    belt: cap(o.belt, BELTS.length),
    glasses: cap(o.glasses, GLASSES.length),
    mask: cap(o.mask, MASKS.length),
    neck: cap(o.neck, NECKS.length),
    aura: cap(o.aura, AURAS.length),
  };
};

/** Coins a new player starts with. */
export const STARTER_COINS = 500;
export const NEW_AVATAR: Avatar = {
  sex: 0, skin: 2, hair: 1, tint: 0, outfit: 0, hat: 0, gun: 0, face: 0,
  topIn: 0, topOut: 0, legs: 0, feet: 0, belt: 0, glasses: 0, mask: 0, neck: 0, aura: 0,
};

const FIELDS: Array<keyof Avatar> = [
  'sex', 'skin', 'hair', 'tint', 'outfit', 'hat', 'gun', 'face',
  'topIn', 'topOut', 'legs', 'feet', 'belt', 'glasses', 'mask', 'neck', 'aura',
];

export const packLook = (a: Partial<Avatar>): string => {
  const c = cleanAvatar(a);
  return `2:${FIELDS.map((k) => c[k].toString(36)).join('.')}`;
};

function rawSide(look: Look): number {
  if (typeof look === 'string' && look.startsWith('2:')) {
    const out = parseInt(look.slice(2).split('.')[4] ?? '0', 36);
    return out === 62 || out === 63 ? out - 62 : -1;
  }
  const n = typeof look === 'number' ? look : Number(look);
  if (!Number.isFinite(n)) return -1;
  const out = (Math.floor(n) >> 10) & 63;
  return out === 62 || out === 63 ? out - 62 : -1;
}

export const readLook = (v: Look): Avatar => {
  if (typeof v === 'string' && v.startsWith('2:')) {
    const p = v.slice(2).split('.').map((s) => parseInt(s, 36));
    const o: Record<string, number> = {};
    FIELDS.forEach((k, i) => {
      o[k] = Number.isFinite(p[i]) ? p[i] : 0;
    });
    return cleanAvatar(o);
  }
  const n = typeof v === 'number' ? v : Number(v);
  const k = Number.isFinite(n) ? Math.floor(n) : 0;
  return cleanAvatar({
    sex: k & 1,
    skin: (k >> 1) & 7,
    hair: (k >> 4) & 7,
    tint: (k >> 7) & 7,
    outfit: (k >> 10) & 63,
    hat: (k >> 16) & 15,
    gun: (k >> 20) & 31,
    face: (k >> 25) & 7,
  });
};

export const cleanLook = (v: unknown): string => packLook(readLook(typeof v === 'string' || typeof v === 'number' ? v : 0));

/** The same person in the colours of a side; keeps face, hair, accessories, gun finish & aura. */
export const sideLook = (look: Look, side: 0 | 1): string => {
  const a = readLook(look);
  const vals = FIELDS.map((k) => {
    if (k === 'outfit') return 62 + side;
    if (k === 'topIn' || k === 'topOut' || k === 'legs' || k === 'feet') return 0;
    return a[k];
  });
  return `2:${vals.map((n) => n.toString(36)).join('.')}`;
};

export const outfitOf = (look: Look): Outfit => {
  const s = rawSide(look);
  if (s >= 0) return SIDES[s];
  return OUTFITS[readLook(look).outfit];
};

export interface ResolvedWear {
  topIn: Cloth;
  topOut: Cloth | null;
  legs: Cloth;
  feet: Cloth;
  gloves?: string;
  santa: boolean;
}

/** Merges base outfit set with any non-zero modular clothing overrides cleanly. */
export function resolveWear(look: Look): ResolvedWear {
  const s = rawSide(look);
  const o = outfitOf(look);
  if (s >= 0) return { topIn: o.top, topOut: null, legs: o.legs, feet: o.feet, gloves: o.gloves, santa: false };
  const a = readLook(look);
  const outPiece = a.topOut > 0 ? TOPS_OUT[a.topOut].cloth : null;
  let topIn = a.topIn > 0 ? TOPS_IN[a.topIn].cloth : o.top;
  // When an open-front jacket is worn over a closed jacket/hoodie from the base set, drop inner layer to a fitted tee so nothing clips.
  if (outPiece && outPiece.k === 5 && a.topIn === 0 && (topIn.k === 2 || topIn.k === 3)) {
    topIn = { k: 1, c: '#ebe8e0' };
  }
  const legs = a.legs > 0 ? BOTTOMS[a.legs].cloth : o.legs;
  const feet = a.feet > 0 ? FOOTWEAR[a.feet].cloth : o.feet;
  const santa = !!o.santa && a.topIn === 0 && a.topOut === 0 && a.legs === 0;
  return { topIn, topOut: outPiece, legs, feet, gloves: o.gloves, santa };
}

/** Dot in lists and lobbies. */
export const lookHex = (v: Look) => {
  const w = resolveWear(v);
  return (w.topOut ?? w.topIn).c;
};

/** Bots dress like ordinary players; the dear things stay rare. */
export function botLook(r: () => number): string {
  const sex = r() < 0.42 ? 1 : 0;
  const pool = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return packLook({
    sex,
    skin: 1 + Math.floor(r() * 5),
    hair: sex ? [3, 4, 5, 5, 6][Math.floor(r() * 5)] : [0, 1, 1, 2, 2, 7][Math.floor(r() * 6)],
    tint: [0, 0, 0, 1, 1, 2, 3, 4][Math.floor(r() * 8)],
    outfit: pool[Math.floor(r() * pool.length)],
    hat: r() < 0.3 ? 1 + Math.floor(r() * 6) : 0,
    gun: r() < 0.2 ? 1 + Math.floor(r() * 4) : 0,
    face: Math.floor(r() * FACE_COUNT),
    topIn: 0,
    topOut: r() < 0.14 ? 1 + Math.floor(r() * 3) : 0,
    legs: 0,
    feet: r() < 0.18 ? 1 + Math.floor(r() * 2) : 0,
    belt: r() < 0.25 ? 1 + Math.floor(r() * 2) : 0,
    glasses: r() < 0.2 ? 1 + Math.floor(r() * 2) : 0,
    mask: r() < 0.15 ? 1 + Math.floor(r() * 2) : 0,
    neck: r() < 0.12 ? 1 + Math.floor(r() * 2) : 0,
    aura: 0,
  });
}

// ------------------------------------------------------------------ shop, levels, daily jobs
export type ShopKind = 'outfit' | 'topIn' | 'topOut' | 'legs' | 'feet' | 'belt' | 'hat' | 'glasses' | 'mask' | 'neck' | 'gun' | 'aura';
export interface ShopItem {
  id: string;
  kind: ShopKind;
  i: number;
  name: string;
  price: number;
  level: number;
  sub?: string;
  tok?: number;
  gem?: number;
  gift?: string;
}

const mapShop = <T extends { id: string; name: string; price: number; level: number; sub?: string; tok?: number; gem?: number; gift?: string }>(kind: ShopKind, list: readonly T[]): ShopItem[] =>
  list.map((o, i) => ({
    id: o.id,
    kind,
    i,
    name: o.name,
    price: o.price,
    level: o.level,
    ...(o.sub ? { sub: o.sub } : {}),
    ...(o.tok ? { tok: o.tok } : {}),
    ...(o.gem ? { gem: o.gem } : {}),
    ...(o.gift ? { gift: o.gift } : {}),
  }));

export const SHOP: ShopItem[] = [
  ...mapShop('outfit', OUTFITS),
  ...mapShop('topIn', TOPS_IN),
  ...mapShop('topOut', TOPS_OUT),
  ...mapShop('legs', BOTTOMS),
  ...mapShop('feet', FOOTWEAR),
  ...mapShop('belt', BELTS),
  ...mapShop('hat', HATS),
  ...mapShop('glasses', GLASSES),
  ...mapShop('mask', MASKS),
  ...mapShop('neck', NECKS),
  ...mapShop('gun', FINISHES),
  ...mapShop('aura', AURAS),
];

/** Presents for everybody who signs in while they are given out. What was given stays with the player. */
export interface Gift { id: string; name: string; note: string; items: string[]; /** what "wear it all" puts on */ wear: Partial<Avatar> }
const spot = (id: string) => SHOP.find((s) => s.id === id)!.i;
export const GIFTS: Gift[] = [
  {
    id: 'santa26',
    name: 'ชุดซานต้าเกาะใต้',
    note: 'ของขวัญสำหรับทุกคนที่เข้ามาเล่น เก็บไว้ใช้ได้ตลอด',
    items: ['o-santa', 'h-santa', 'h-santabeard', 'candy'],
    wear: { outfit: spot('o-santa'), hat: spot('h-santa'), gun: spot('candy'), topIn: 0, topOut: 0, legs: 0, feet: 0 },
  },
];
export const giftOf = (id: unknown) => GIFTS.find((g) => g.id === id);
export const shopItem = (id: unknown) => SHOP.find((s) => s.id === id);

export const owns = (bag: readonly string[], kind: ShopKind, i: number) => {
  const it = SHOP.find((s) => s.kind === kind && s.i === i);
  return !!it && ((it.price === 0 && !it.tok && !it.gem && !it.gift) || bag.includes(it.id));
};

const SHOP_KINDS: readonly ShopKind[] = ['outfit', 'topIn', 'topOut', 'legs', 'feet', 'belt', 'hat', 'glasses', 'mask', 'neck', 'gun', 'aura'];

/** Swaps whatever the player does not own for the free thing in the same place. */
export const ownedAvatar = (a: Avatar, bag: readonly string[]): Avatar => {
  const r = { ...a };
  for (const k of SHOP_KINDS) if (!owns(bag, k, r[k])) r[k] = 0;
  return r;
};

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
