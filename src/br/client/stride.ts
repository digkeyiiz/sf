/**
 * How people walk and run, as numbers. Feet that touch the ground stay where they are, and the hip, knee and ankle follow
 * from that; the swing between two steps passes through the angles measured on people at the same speed. Sources are in
 * DECISIONS.md (v16-5); `npx tsx tools/gait/measure.ts` puts the result next to them.
 *
 * Everything is in one plane: `x` metres ahead of the body, `y` metres above the ground, angles in radians.
 */
const { PI, sin, cos, atan2, acos, sqrt, max, min, hypot, exp } = Math;
const R = PI / 180;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);

/** Measured once per body: thigh, shank, ankle height, ball ahead of and heel behind the ankle, hip joints from the pelvis, standing height of the pelvis. */
export interface Frame { thigh: number; shank: number; ankle: number; ball: number; ballY: number; heel: number; jx: number; jy: number; hip: number }
/** v m/s; run 0 walking to 1 running; low 0 upright to 1 crouched; `drop` metres the pelvis hangs lower for other reasons */
export interface Pace { v: number; run: number; low: number; drop: number }
export interface Foot { x: number; y: number; /** sole: toes up is positive */ pitch: number; toe: number; down: boolean; /** where along the way its heel stands, or will come down */ at: number; /** how far through its swing */ u: number }

/** strides a second */
export function cadence(v: number, run: number, low: number): number {
  const walk = (96 * sqrt(max(v, 0.25) / 1.2)) / 120;
  const jog = (134.5 + 10.9 * v) / 120;
  return mix(mix(walk, jog, run), walk * 1.12, low);
}
/** part of a stride one foot spends on the ground */
export function duty(v: number, run: number): number {
  const w = v - 2.5;
  return mix(clamp(0.645 - 0.034 * (v - 0.7), 0.55, 0.66), clamp(0.39 - 0.014 * w - 0.0045 * w * max(0, w), 0.26, 0.42), run);
}

export class Stride {
  f = 1;
  st = 0.6;
  /** pelvis: height, sideways, turn (left hip ahead is positive), roll (left hip up is positive) */
  hip = { y: 0, side: 0, turn: 0, roll: 0 };
  /** turn of the chest, against the pelvis */
  chest = 0;
  foot: [Foot, Foot] = [{ x: 0, y: 0, pitch: 0, toe: 0, down: true, at: 0, u: 0 }, { x: 0, y: 0, pitch: 0, toe: 0, down: true, at: 0, u: 0 }];
  private B!: Frame;
  private P!: Pace;
  private xf = 0;
  private hm = 0;
  private bob = 0;
  private turnA = 0;
  private turnP = 0;
  private rollA = 0;
  private fc = 0;
  private fo = 0;
  private a = [0, 0];

  /** `p` 0 to 1, 0 where the left foot comes down */
  set(B: Frame, P: Pace, p: number) {
    const { v, run, low } = P;
    this.B = B;
    this.P = P;
    this.f = cadence(v, run, low);
    this.st = duty(v, run);
    const L = v / this.f;
    const k = B.hip / 1.06;
    this.xf = mix(clamp(0.205 * L, 0.05, 0.4), 0.215 + 0.014 * v, run) * k * (1 - 0.1 * low);
    this.bob = mix(min(0.06, 0.012 + 0.024 * v), clamp(0.088 - 0.005 * v, 0.045, 0.08), run) * (1 - 0.55 * low) * k;
    this.hm = B.hip - mix(0.012 + 0.014 * v, 0.05 + 0.002 * v, run) * k - P.drop;
    this.turnA = mix(clamp(4 + 4.5 * v, 4, 12), clamp(9 + 1.7 * v, 9, 20), run) * 0.5 * R;
    this.turnP = -0.17 * run;
    this.rollA = mix(clamp(4 + 2.8 * v, 4, 9), 9.5, run) * 0.5 * R;
    this.fc = mix(mix(18, clamp(16 - 3 * v, 0, 9), run), 7, low) * R;
    this.fo = mix(mix(56, clamp(56 + 2 * v, 56, 68), run), 26, low) * R;
    this.hip.y = this.high(p);
    this.hip.turn = this.turnA * cos(2 * PI * (p - this.turnP));
    this.hip.roll = this.rollA * cos(2 * PI * (p - 0.14));
    // the weight goes over the foot that carries it
    this.hip.side = -mix(clamp(0.075 - 0.024 * v, 0.03, 0.06), 0.018, run) * 0.5 * cos(2 * PI * (p - this.st / 2)) * k;
    this.chest = -mix(clamp(5 + 5 * v, 5, 14), clamp(17 + 1.9 * v, 20, 30), run) * 0.5 * R * cos(2 * PI * (p - this.turnP * 0.6));
    this.leg(p, 1, this.foot[0]);
    this.leg((p + 0.5) % 1, -1, this.foot[1]);
  }
  private high(p: number) {
    // walking the pelvis vaults over a stiff leg, running it sinks into a bent one
    return this.hm + this.bob * 0.5 * mix(1, -1, this.P.run) * cos(4 * PI * (p - this.st / 2));
  }
  /** hip joint of a leg whose own phase is p */
  private joint(p: number, o: number[]) {
    const t = this.turnA * cos(2 * PI * (p - this.turnP));
    const r = this.rollA * cos(2 * PI * (p - 0.14));
    o[0] = this.B.jx * sin(t);
    o[1] = this.high(p) + this.B.jy + this.B.jx * sin(r);
  }
  private down(p: number, o: Foot) {
    const { ankle: ha, ball: bf, ballY: yb, heel: hb } = this.B;
    const s = p / this.st;
    const go = p * (this.P.v / this.f);
    const s1 = 0.14;
    const s2 = mix(0.5, 0.4, this.P.run);
    const heel = this.xf - (hb * cos(this.fc) - ha * sin(this.fc)) - go;
    if (s < s1) {
      const a = this.fc * (1 - ease(s / s1));
      o.x = heel + hb * cos(a) - ha * sin(a);
      o.y = hb * sin(a) + ha * cos(a);
      o.pitch = a;
      o.toe = 0;
    } else {
      const a = s > s2 ? this.fo * ((s - s2) / (1 - s2)) ** 1.7 : 0;
      o.x = heel + hb + bf - bf * cos(a) + (ha - yb) * sin(a);
      o.y = yb + bf * sin(a) + (ha - yb) * cos(a);
      o.pitch = -a;
      o.toe = a;
    }
    o.down = true;
    o.at = heel;
    o.u = 0;
  }
  private F: Foot = { x: 0, y: 0, pitch: 0, toe: 0, down: true, at: 0, u: 0 };
  private J = [0, 0];
  /** thigh and knee that put the ankle where phase p of the stance has it */
  private bend(p: number, o: number[]): number {
    this.down(p, this.F);
    this.joint(p, this.J);
    const { thigh: a, shank: b } = this.B;
    const dx = this.F.x - this.J[0];
    const dy = this.J[1] - this.F.y;
    const D = clamp(hypot(dx, dy), 0.1, (a + b) * 0.998);
    const c = acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1));
    o[0] = atan2(dx, dy) + c;
    o[1] = PI - acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1));
    return this.F.pitch;
  }
  private E = [[0, 0], [0, 0], [0, 0], [0, 0]];
  private leg(p: number, _side: number, o: Foot) {
    const st = this.st;
    if (p < st) return this.down(p, o);
    const { v, run, low } = this.P;
    const e = 0.012;
    const [A, A1, Z, Z1] = this.E;
    const pa = this.bend(st, A);
    this.bend(st - e, A1);
    const pz = this.bend(0, Z);
    this.bend(e, Z1);
    const sw = 1 - st;
    const u = (p - st) / sw;
    const w = v - 2.5;
    // the highest the thigh comes and the most the knee folds, and when
    const tm = max(mix(mix(14 + 6.5 * v, clamp(34 + 8.6 * w, 30, 62), run) * R, Z[0] + 0.05, low), Z[0] + 0.02);
    const km = max(mix(mix(56 + 4 * v, clamp(94 + 12.8 * w, 86, 126), run) * R, A[1] + 0.35, low), A[1] + 0.1, Z[1] + 0.1);
    const tu = mix(0.8, 0.7, run);
    const ku = mix(0.3, 0.42, run);
    const k = sw / e;
    const th = path(u, A[0], (A[0] - A1[0]) * k * mix(0.3, 0.6, run), tu, tm, Z[0], (Z1[0] - Z[0]) * k * 0.45);
    const kn = max(0.03, path(u, A[1], (A[1] - A1[1]) * k * mix(0.3, 0.6, run), ku, km, Z[1], (Z1[1] - Z[1]) * k * 0.3));
    this.joint(p, this.a);
    o.x = this.a[0] + this.B.thigh * sin(th) + this.B.shank * sin(th - kn);
    o.y = this.a[1] - this.B.thigh * cos(th) - this.B.shank * cos(th - kn);
    const g = ease(clamp(u * 1.5, 0, 1));
    const h = ease(clamp((u - 0.45) / 0.55, 0, 1));
    const rest = 3 * R;
    o.pitch = th - kn + mix(mix(pa - (A[0] - A[1]), rest, g), pz - (Z[0] - Z[1]), h);
    o.toe = -pa * exp(-u * 9);
    // toes clear the ground by a finger's breadth
    const tip = o.y + (this.B.ball + 0.06) * sin(min(0, o.pitch)) - this.B.ankle * cos(o.pitch) + 0.012 * sin(PI * u);
    const need = 0.024 * sin(PI * u);
    if (tip < need) o.y += need - tip;
    o.down = false;
    o.u = u;
    o.at = this.xf - (this.B.heel * cos(this.fc) - this.B.ankle * sin(this.fc)) + (1 - p) * (v / this.f);
  }
}
/** From a to z over 0..1 through a peak m at time c, with the speeds at both ends given. */
function path(u: number, a: number, va: number, c: number, m: number, z: number, vz: number) {
  const herm = (k: number, p0: number, v0: number, p1: number, v1: number) => {
    const k2 = k * k, k3 = k2 * k;
    return p0 * (2 * k3 - 3 * k2 + 1) + v0 * (k3 - 2 * k2 + k) + p1 * (3 * k2 - 2 * k3) + v1 * (k3 - k2);
  };
  return u < c ? herm(u / c, a, va * c, m, 0) : herm((u - c) / (1 - c), m, 0, z, vz * (1 - c));
}
