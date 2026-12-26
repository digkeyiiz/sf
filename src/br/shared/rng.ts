/** Deterministic random + noise helpers shared by the browser client and the Node server. */
export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(a: number, b: number, v: number) {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
export function angDiff(a: number, b: number) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** 2D gradient noise, roughly in [-1, 1]. */
export class Noise2 {
  private p = new Uint8Array(512);
  private gx = new Float64Array(256);
  private gz = new Float64Array(256);
  constructor(seed: number) {
    const r = makeRng(seed);
    const base = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    for (let i = 0; i < 512; i++) this.p[i] = base[i & 255];
    for (let i = 0; i < 256; i++) {
      const a = r() * Math.PI * 2;
      this.gx[i] = Math.cos(a);
      this.gz[i] = Math.sin(a);
    }
  }
  at(x: number, z: number): number {
    const xi = Math.floor(x);
    const zi = Math.floor(z);
    const fx = x - xi;
    const fz = z - zi;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
    const p = this.p;
    const X = xi & 255;
    const Z = zi & 255;
    const a = p[p[X] + Z];
    const b = p[p[X + 1] + Z];
    const c = p[p[X] + Z + 1];
    const d = p[p[X + 1] + Z + 1];
    const n00 = this.gx[a] * fx + this.gz[a] * fz;
    const n10 = this.gx[b] * (fx - 1) + this.gz[b] * fz;
    const n01 = this.gx[c] * fx + this.gz[c] * (fz - 1);
    const n11 = this.gx[d] * (fx - 1) + this.gz[d] * (fz - 1);
    return (n00 + (n10 - n00) * u + (n01 + (n11 - n01) * u - (n00 + (n10 - n00) * u)) * v) * 1.5;
  }
  fbm(x: number, z: number, oct: number, gain = 0.5, lac = 2.03): number {
    let s = 0;
    let a = 1;
    let n = 0;
    for (let i = 0; i < oct; i++) {
      s += this.at(x, z) * a;
      n += a;
      a *= gain;
      x = x * lac + 17.3;
      z = z * lac - 9.1;
    }
    return s / n;
  }
  ridge(x: number, z: number, oct: number): number {
    let s = 0;
    let a = 1;
    let n = 0;
    let w = 1;
    for (let i = 0; i < oct; i++) {
      let r = 1 - Math.abs(this.at(x, z));
      r = r * r * w;
      w = clamp(r * 1.6, 0, 1);
      s += r * a;
      n += a;
      a *= 0.5;
      x = x * 2.07 + 5.2;
      z = z * 2.07 + 3.7;
    }
    return s / n;
  }
}
