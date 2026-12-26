import { Noise2, clamp, lerp, smooth } from './rng.ts';

/**
 * The shape of the island. It is made up from start to finish: a thick crescent round a bay that opens to the west, limestone
 * towers in the north and out in the bay, a rubber plantation in the middle, mangrove creeks on the east side and three islets
 * that only a boat reaches. All names are invented for this game; no map data of any real place went into it.
 */
export interface Place { id: string; name: string; x: number; z: number; r: number; h?: number; hot: number; /** an islet: no road leads there */ isle?: 1 }
export const PLACES: Place[] = [
  { id: 'town', name: 'ตลาดอ่าวคุ้ง', x: 170, z: 215, r: 122, hot: 1 },
  { id: 'fish', name: 'บ้านปลายโป๊ะ', x: -330, z: -120, r: 88, hot: 0.7 },
  { id: 'rubber', name: 'สวนยางกลางเกาะ', x: 215, z: -165, r: 96, hot: 0.7 },
  { id: 'hospital', name: 'โรงพยาบาลเนินทราย', x: 455, z: 60, r: 72, hot: 0.95 },
  { id: 'school', name: 'โรงเรียนบ้านสนฉลู', x: 480, z: -330, r: 70, hot: 0.6 },
  { id: 'mill', name: 'โรงหีบปาล์มเก่า', x: 645, z: -120, r: 100, hot: 0.8 },
  { id: 'mangrove', name: 'คลองลำแพน', x: 700, z: 240, r: 78, hot: 0.45 },
  { id: 'port', name: 'ท่าเรือข้ามฟาก', x: 505, z: 545, r: 120, hot: 0.95 },
  { id: 'prawn', name: 'บ้านนากุ้ง', x: 120, z: 610, r: 84, hot: 0.45 },
  { id: 'coco', name: 'บ้านดงพร้าว', x: -300, z: 665, r: 86, hot: 0.5 },
  { id: 'resort', name: 'บังกะโลหาดเปลือกหอย', x: -560, z: -330, r: 76, hot: 0.55 },
  { id: 'radio', name: 'สถานีวิทยุเขาหินขาว', x: -60, z: -470, r: 50, hot: 0.7 },
  { id: 'quarry', name: 'โรงโม่หินร้าง', x: 235, z: -600, r: 70, hot: 0.6 },
  { id: 'lamp', name: 'เกาะตะเกียง', x: -800, z: 215, r: 46, h: 7, hot: 0.3, isle: 1 },
  { id: 'owl', name: 'เกาะนกเค้า', x: 800, z: -745, r: 58, h: 5, hot: 0.3, isle: 1 },
  { id: 'pot', name: 'เกาะหม้อแกง', x: -790, z: 800, r: 56, h: 4.5, hot: 0.3, isle: 1 },
];
export const LINKS: Array<[string, string, boolean]> = [
  ['town', 'hospital', true], ['town', 'port', true], ['town', 'rubber', true], ['town', 'fish', true], ['hospital', 'mill', true], ['mill', 'school', true], ['rubber', 'school', true],
  ['fish', 'resort', true], ['port', 'mangrove', false], ['mangrove', 'mill', false], ['town', 'prawn', true], ['prawn', 'port', false], ['prawn', 'coco', false],
  ['fish', 'radio', false], ['radio', 'quarry', false], ['quarry', 'school', false], ['rubber', 'radio', false],
];

/** Limestone towers: x, z, radius at the foot, height, seed. Those in the bay stand in the water. */
export const KARSTS: Array<[number, number, number, number, number]> = [
  // the wall in the north
  [-330, -560, 46, 96, 1], [-255, -640, 38, 118, 2], [-175, -600, 30, 74, 3], [-150, -715, 52, 132, 4], [-40, -640, 34, 88, 5], [20, -735, 46, 124, 6], [100, -660, 30, 92, 7], [130, -760, 36, 102, 8], [-420, -470, 30, 66, 9], [345, -720, 34, 84, 10],
  // the bay
  [-585, 60, 20, 58, 11], [-640, 190, 13, 44, 12], [-520, 330, 24, 70, 13], [-450, 215, 9, 36, 14], [-690, 370, 17, 52, 15], [-600, 470, 14, 40, 16], [-370, 330, 11, 42, 17], [-755, 40, 15, 47, 18],
  // out at sea
  [905, -520, 18, 50, 19], [700, 800, 16, 46, 20], [-930, -560, 20, 60, 21], [-60, 905, 14, 38, 22],
];
export const inKarst = (x: number, z: number, pad: number) => KARSTS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + pad);

const BAY = { x: -430, z: 235, rx: 455, rz: 300, tilt: -0.12 };
/** One pillar of a limestone tower: x, z, radius, foot, top, seed. A tower is a cluster of them; seed = tower * 16 + pillar. */
export function pillars(): Float32Array {
  const o: number[] = [];
  for (const [x, z, R, h, sd] of KARSTS) {
    const f = (k: number) => {
      const v = Math.sin(sd * 127.1 + k * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    o.push(x, z, R * 0.66, -14, h, sd * 16);
    const n = R < 12 ? 3 : R < 26 ? 6 : 9;
    const a0 = f(1) * 6.283;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + (f(i + 2) - 0.5) * 0.5) / n) * Math.PI * 2;
      const r = R * (0.36 + f(i + 20) * 0.2);
      const d = R * (0.36 + f(i + 40) * 0.22);
      o.push(x + Math.cos(a) * d, z + Math.sin(a) * d, r, -14, h * (0.28 + f(i + 60) * 0.62), sd * 16 + 1 + i);
    }
  }
  return new Float32Array(o);
}
/** Heaps of crushed stone in the quarry: x, z, radius, height. */
export const HEAPS: Array<[number, number, number, number]> = [[196, -640, 13, 6.4], [214, -655, 10, 4.6], [268, -646, 15, 7.2], [292, -628, 9, 4], [250, -560, 11, 5], [181, -565, 10, 4.4]];

/** Prawn ponds: centre, half width, half depth. */
export const PONDS: Array<[number, number, number, number]> = [[35, 665, 24, 17], [92, 682, 24, 17], [150, 688, 26, 17], [38, 706, 24, 15], [96, 722, 24, 15]];

/** Metres to the nearest shore: positive on land. */
export function shoreAt(n: Noise2, x: number, z: number): number {
  const wx = x + n.fbm(x / 330 + 3, z / 330 - 7, 3) * 95 + n.fbm(x / 95, z / 95 + 40, 2) * 16;
  const wz = z + n.fbm(x / 330 - 21, z / 330 + 9, 3) * 95 + n.fbm(x / 95 + 60, z / 95, 2) * 16;
  // body of the crescent, a little pear shaped: broad in the east
  const ax = (wx - 60) / 800;
  const az = (wz - 5) / (770 + wx * 0.06);
  const body = (1 - Math.pow(Math.pow(Math.abs(ax), 2.4) + Math.pow(Math.abs(az), 2.4), 1 / 2.4)) * 780;
  const c = Math.cos(BAY.tilt);
  const s = Math.sin(BAY.tilt);
  const bx = (wx - BAY.x) * c - (wz - BAY.z) * s;
  const bz = (wx - BAY.x) * s + (wz - BAY.z) * c;
  // the mouth is as wide as the bay itself, so west of its middle the bay simply goes on
  const bay = (Math.hypot(bx > 0 ? bx / BAY.rx : (bx / BAY.rx) * 0.35, bz / BAY.rz) - 1) * 300;
  let d = Math.min(body, bay);
  const k = 40;
  if (Math.abs(body - bay) < k) d -= ((k - Math.abs(body - bay)) ** 2) / (4 * k);
  // tidal creeks winding into the mangrove
  if (x > 540 && z > 80 && z < 420) {
    const in_ = smooth(560, 640, x);
    for (const [z0, ph, w] of [[165, 0, 9], [262, 2.1, 12], [335, 4.4, 8]] as const) {
      const cz = z0 + Math.sin(x / 46 + ph) * 17 + Math.sin(x / 19 + ph * 2) * 6;
      const dd = Math.abs(z - cz) - w * (0.6 + 0.6 * smooth(600, 780, x));
      d = Math.min(d, lerp(200, dd * 1.6, in_));
    }
  }
  for (const p of PLACES) if (p.isle) {
    const q = Math.hypot(wx - p.x, wz - p.z);
    d = Math.max(d, p.r * 1.75 - q);
  }
  return d;
}

/** 0 to 1: how much of a mangrove swamp this is. */
export function mangroveAt(n: Noise2, x: number, z: number): number {
  if (x < 440 || z < -10 || z > 500) return 0;
  return 1 - smooth(0.72, 1.04, Math.hypot((x - 735) / 185, (z - 248) / 170) + n.fbm(x / 60, z / 60 + 5, 3) * 0.28);
}

/** Height of the ground before roads and villages flatten it. */
export function landAt(n: Noise2, x: number, z: number): number {
  const d = shoreAt(n, x, z);
  if (d < 0) return Math.max(-17, d * 0.085 - 0.15 - Math.max(0, -d - 60) * 0.06);
  // a beach first, then the land behind it
  const beach = d < 34 ? 3.3 * Math.pow(d / 34, 1.25) : 3.3;
  const inland = smooth(26, 170, d);
  const mang = mangroveAt(n, x, z);
  let y = beach + inland * (3.6 + n.fbm(x / 300 + 40, z / 300, 4) * 7.5 + n.fbm(x / 72, z / 72 + 11, 3) * 1.4);
  y += inland * Math.pow(Math.max(0, n.fbm(x / 420 + 80, z / 420 + 20, 4) + 0.08), 1.5) * 46;
  // the hills behind the northern towers, and a lower ridge down the back of the crescent
  const seg = (ax: number, az: number, bx: number, bz: number) => {
    const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1);
    return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
  };
  const rid = n.ridge(x / 240 + 9, z / 240 + 2, 5);
  y += inland * Math.exp(-((seg(-400, -500, 330, -640) / 125) ** 2)) * (20 + 46 * rid);
  y += inland * Math.exp(-((seg(330, -90, 390, 330) / 78) ** 2)) * (10 + 22 * rid);
  y += inland * Math.exp(-((Math.hypot(x + 90, z - 640) / 90) ** 2)) * (7 + 16 * rid);
  // fallen stone round the foot of every tower on land
  if (z < -380) for (const [kx, kz, kr] of KARSTS) {
    const q = Math.hypot(x - kx, z - kz) - kr;
    if (q < 34) y += inland * (1 - smooth(-6, 34, q)) * 9;
  }
  // mud flats hardly above the tide
  y = lerp(y, 0.28 + clamp(d, 0, 60) * 0.012 + n.fbm(x / 26, z / 26, 2) * 0.62, mang);
  for (const [px, pz, w, h] of PONDS) {
    const e = Math.max(Math.abs(x - px) - w, Math.abs(z - pz) - h);
    if (e < 4) y = lerp(-0.72, Math.max(2.1, Math.min(y, 2.6)), smooth(-3, 1.5, e));
  }
  return y;
}

/** The island falls into named districts: whatever is nearest to one of these points belongs to it. The monsoon closes them one by one. */
export interface District { name: string; x: number; z: number; /** 1: water or an islet, always among the first to go */ sea?: 1 }
export const DISTRICTS: District[] = [
  { name: 'ตลาดอ่าวคุ้ง', x: 170, z: 215 },
  { name: 'บ้านปลายโป๊ะ', x: -330, z: -100 },
  { name: 'สวนยางกลางเกาะ', x: 215, z: -165 },
  { name: 'เนินทราย', x: 455, z: 40 },
  { name: 'บ้านสนฉลู', x: 470, z: -340 },
  { name: 'โรงหีบปาล์ม', x: 670, z: -120 },
  { name: 'คลองลำแพน', x: 735, z: 235 },
  { name: 'ท่าข้ามฟาก', x: 545, z: 555 },
  { name: 'นากุ้ง', x: 100, z: 655 },
  { name: 'ดงพร้าว', x: -300, z: 665 },
  { name: 'หาดเปลือกหอย', x: -580, z: -330 },
  { name: 'เขาหินขาว', x: -60, z: -510 },
  { name: 'โรงโม่ร้าง', x: 245, z: -640 },
  { name: 'ทุ่งกลางลม', x: -75, z: -245 },
  { name: 'โค้งในอ่าว', x: -30, z: 20 },
  { name: 'ไร่สับปะรด', x: 290, z: 430 },
  { name: 'แหลมลมโกรก', x: 640, z: -560 },
  { name: 'เขาเรียงหิน', x: -330, z: -540 },
  { name: 'กลางอ่าว', x: -520, z: 260, sea: 1 },
  { name: 'เกาะตะเกียง', x: -800, z: 215, sea: 1 },
  { name: 'เกาะนกเค้า', x: 810, z: -750, sea: 1 },
  { name: 'เกาะหม้อแกง', x: -790, z: 800, sea: 1 },
];
export function districtAt(x: number, z: number): number {
  let b = 0;
  let bd = 1e12;
  for (let i = 0; i < DISTRICTS.length; i++) {
    const D = DISTRICTS[i];
    const d = (D.x - x) * (D.x - x) + (D.z - z) * (D.z - z);
    if (d < bd) {
      bd = d;
      b = i;
    }
  }
  return b;
}
/** Outline of a district, clipped to a square of half size `lim`; `side[k]` is the neighbour beyond the edge from point k to k + 1, -1 at the square. */
export function districtShape(i: number, lim = 1024): { pts: Array<[number, number]>; side: number[] } {
  let pts: Array<[number, number]> = [[-lim, -lim], [lim, -lim], [lim, lim], [-lim, lim]];
  let side = [-1, -1, -1, -1];
  const A = DISTRICTS[i];
  DISTRICTS.forEach((B, j) => {
    if (j === i) return;
    const mx = (A.x + B.x) / 2;
    const mz = (A.z + B.z) / 2;
    const nx = B.x - A.x;
    const nz = B.z - A.z;
    const f = (p: [number, number]) => (p[0] - mx) * nx + (p[1] - mz) * nz;
    const op: Array<[number, number]> = [];
    const os: number[] = [];
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      const q = pts[(k + 1) % pts.length];
      const a = f(p);
      const b = f(q);
      if (a <= 0) {
        op.push(p);
        os.push(side[k]);
      }
      if (a <= 0 !== b <= 0) {
        const t = a / (a - b);
        op.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        os.push(a <= 0 ? j : side[k]);
      }
    }
    pts = op;
    side = os;
  });
  return { pts, side };
}
