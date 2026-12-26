import * as THREE from 'three';
import { FS, festive, type Body, type Extra } from './festive';
import { AS, accessories } from './accessories';
import { drape } from './drape';
import type { Torso } from './worn';
import {
  AURAS, BELTS, FINISHES, GLASSES, HATS, MASKS, NECKS, SKINS, TINTS_HAIR,
  readLook, resolveWear, type Look, type ResolvedWear,
} from '../shared/avatar';

/**
 * People in ordinary clothes. A body, its garments, hair and hats are baked as separate pieces on the soldier's
 * bones (tools/br-bake/bake_avatar.py); here the pieces of one look become one mesh with one shared material.
 */
type Sex = 'm' | 'f';
interface Meta {
  bones: string[];
  rect: Record<string, [number, number, number, number]>;
  sex: Record<Sex, { scale: number; inv: number[][]; move: Record<string, [number, number, number]>; hand: [number, number]; skull: [number, number, number] }>;
  /** offset, vertices, index offset, index counts of the three levels */
  pieces: Record<string, [number, number, number, number, number, number]>;
  /** the other faces: offset and number of the vertices that move */
  faces: Record<string, [number, number]>;
}
export interface AvatarData { meta: Meta; bin: ArrayBuffer; map: THREE.Texture }

const REC = 28;
const S = { skin: 0, hair: 1, topA: 2, topB: 3, legA: 4, legB: 5, shoe: 6, sole: 7, glove: 8, hat: 9, strap: 10, metal: 11, white: 12, iris: 13, pupil: 14, inner: 15, lash: 16 };
/** what the shader paints: skin, cotton, denim, knit, leather, hair, eye, metal, rubber, work glove, fur, velvet, glass, glow */
const K = { skin: 0, cotton: 1, denim: 2, knit: 3, leather: 4, hair: 5, eye: 6, metal: 7, rubber: 8, glove: 9, fur: 10, velvet: 11, glass: 12, glow: 13 };
const TOP = ['combat', 'tee', 'hoodie', 'jacket', 'tank', 'open'];
const LEG = ['cargo', 'jeans', 'shorts'];
const FOOT = ['boots', 'sneakers', 'sandals', 'slides'];

export async function loadAvatar(url: (f: string) => string, aniso: number): Promise<AvatarData> {
  const [meta, bin, img] = await Promise.all([
    fetch(url('avatar.json')).then((r) => r.json() as Promise<Meta>),
    fetch(url('avatar.bin')).then((r) => r.arrayBuffer()),
    new Promise<HTMLImageElement>((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('avatar.jpg'));
      i.src = url('avatar.jpg');
    }),
  ]);
  drape(meta, bin);
  const map = new THREE.Texture(img);
  map.flipY = false;
  map.colorSpace = THREE.NoColorSpace;
  map.anisotropy = Math.min(4, aniso);
  map.needsUpdate = true;
  return { meta, bin, map };
}

interface Shape { attrs: Record<string, THREE.BufferAttribute>; slot: Uint8Array; index: THREE.BufferAttribute[]; lit: number; cast: number; n: number; /** where each piece begins */ parts: Array<[string, number]>; /** vertices that go where another one goes when the face changes */ follow?: Array<[number, number]> }

export class AvatarKit {
  mat: THREE.MeshStandardMaterial;
  private shapes = new Map<string, Shape>();
  private done = new Map<string, THREE.BufferGeometry[]>();
  private inv = new Map<Sex, THREE.Matrix4[]>();
  private rot: THREE.MeshStandardMaterial | null = null;
  constructor(public D: AvatarData, private adopt: (m: THREE.Material) => void, private noise: THREE.Texture) {
    this.mat = dressed(D, noise, adopt);
  }
  /** Skin and cloth of the infected. */
  get zed() {
    return (this.rot ??= dressed(this.D, this.noise, this.adopt, true));
  }
  sexOf(look: Look): Sex {
    return readLook(look).sex ? 'f' : 'm';
  }
  body(look: Look) {
    return this.D.meta.sex[this.sexOf(look)];
  }
  skeleton(look: Look, bones: Record<string, THREE.Bone>) {
    const s = this.sexOf(look);
    let v = this.inv.get(s);
    if (!v) this.inv.set(s, (v = this.D.meta.sex[s].inv.map((m) => new THREE.Matrix4().fromArray(m))));
    return new THREE.Skeleton(this.D.meta.bones.map((n) => bones[n]), v.map((m) => m.clone()));
  }

  /** Geometry of a look at three levels of detail; with a helmet on, the hat comes off and the hair lies flat. */
  geometry(look: Look, helmet: boolean): THREE.BufferGeometry[] {
    const a = readLook(look);
    const w = resolveWear(look);
    const key = [
      a.sex, a.skin, a.hair, a.tint, a.outfit, a.hat, a.face,
      a.topIn, a.topOut, a.legs, a.feet, a.belt, a.glasses, a.mask, a.neck,
      w.topIn.c, w.topOut?.c ?? '', helmet ? 1 : 0,
    ].join('|');
    const hit = this.done.get(key);
    if (hit) return hit;
    const hat = helmet ? 0 : HATS[a.hat].k;
    const topOutK = w.topOut ? w.topOut.k : -1;
    const shape = this.shape(
      a.sex ? 'f' : 'm',
      w.topIn.k,
      topOutK,
      w.legs.k,
      w.feet.k,
      a.hair,
      hat,
      helmet,
      !!w.gloves,
      a.face,
      (w.santa ? 1 : 0) | (HATS[a.hat].k === 7 ? 2 : 0),
      BELTS[a.belt].k,
      GLASSES[a.glasses].k,
      MASKS[a.mask].k,
      NECKS[a.neck].k
    );
    const attrs = { ...shape.attrs, ...paint(shape, a, w) };
    const out = shape.index.map((ix, l) => {
      const g = new THREE.BufferGeometry();
      for (const k in attrs) g.setAttribute(k, attrs[k as keyof typeof attrs]);
      g.setIndex(ix);
      if (l < 2) {
        // the sun draws the coarsest copy, which sits behind the visible one
        const cast = shape.cast;
        const lit = ix.count - cast;
        g.setDrawRange(0, lit);
        g.userData.lit = lit;
        g.userData.cast = cast;
      }
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.3);
      return g;
    });
    this.done.set(key, out);
    return out;
  }

  /** Forearms and hands only, for the owner's own eyes. */
  arms(look: Look): THREE.BufferGeometry {
    const full = this.geometry(look, true)[0];
    const at = (n: string) => this.D.meta.bones.reduce((s, b, i) => (n.split(',').some((q) => b.includes(q)) ? s.add(i) : s), new Set<number>());
    const own = at('ForeArm,Hand');
    const J = full.attributes.skinIndex;
    const W = full.attributes.skinWeight;
    const on = new Uint8Array(J.count);
    for (let i = 0; i < J.count; i++) {
      let w = 0;
      for (let c = 0; c < 4; c++) if (own.has(J.getComponent(i, c))) w += W.getComponent(i, c);
      on[i] = w > 0.3 ? 1 : 0;
    }
    const ix = full.index!;
    const out: number[] = [];
    for (let i = 0; i < full.userData.lit; i += 3) if (on[ix.getX(i)] && on[ix.getX(i + 1)] && on[ix.getX(i + 2)]) out.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
    // compact copy, so the first-person view does not carry the whole body
    const map = new Map<number, number>();
    const idx = out.map((v) => map.get(v) ?? (map.set(v, map.size), map.size - 1));
    const keep = [...map.keys()];
    const g = new THREE.BufferGeometry();
    for (const [k, at2] of Object.entries(full.attributes) as Array<[string, THREE.BufferAttribute]>) {
      const n = at2.itemSize;
      const arr = new (at2.array.constructor as Uint8ArrayConstructor)(keep.length * n);
      keep.forEach((v, i) => arr.set(at2.array.subarray(v * n, v * n + n) as Uint8Array, i * n));
      g.setAttribute(k, new THREE.BufferAttribute(arr, n, at2.normalized));
    }
    g.setIndex(idx);
    return g;
  }
  /** which measurements a look shares with others */
  cut(look: Look) {
    const w = resolveWear(look);
    return `${this.sexOf(look)}${w.topOut ? w.topOut.k : w.topIn.k}`;
  }
  /** Shirt and bare skin of the upper body in the pose the bones were bound in: what waistcoats and straps are fitted to. */
  torso(look: Look): Torso {
    const a = readLook(look);
    const w = resolveWear(look);
    const sex: Sex = a.sex ? 'f' : 'm';
    const topOutK = w.topOut ? w.topOut.k : -1;
    const s = this.shape(sex, w.topIn.k, topOutK, w.legs.k, w.feet.k, a.hair, 0, true, !!w.gloves, 0, w.santa ? 1 : 0, 0, 0, 0, 0);
    const own = (i: number) => s.slot[i] === S.skin || s.slot[i] === S.topA || s.slot[i] === S.topB || s.slot[i] === AS.outA || s.slot[i] === AS.outB || s.slot[i] === FS.coat;
    const cloth = s.index.map((ix, l) => {
      const tri: number[] = [];
      for (let i = 0; i < (l < 2 ? ix.count - s.cast : ix.count); i += 3) {
        const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
        if (t.every(own)) tri.push(...t);
      }
      return tri;
    });
    // middle of the chest, from where the two upper joints of the spine were bound
    const at = (n: string) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(this.D.meta.sex[sex].inv[this.D.meta.bones.indexOf(n)]).invert());
    const m = at('Spine1').lerp(at('Spine2'), 0.7);
    return { key: this.cut(look), pos: s.attrs.position.array, si: s.attrs.skinIndex.array, sw: s.attrs.skinWeight.array, nrm: s.attrs.normal.array, tri: cloth[0], far: cloth, bones: this.D.meta.bones, origin: [m.y + 0.035, m.z - 0.012] };
  }
  /** A second copy of the cloth and skin material, for drawing it another way. */
  material(adopt: (m: THREE.Material) => void) {
    return dressed(this.D, this.noise, adopt);
  }

  private shape(
    sex: Sex,
    top: number,
    topOut: number,
    leg: number,
    foot: number,
    hair: number,
    hat: number,
    helmet: boolean,
    gloves: boolean,
    face = 0,
    xmas = 0,
    belt = 0,
    glasses = 0,
    mask = 0,
    neck = 0
  ): Shape {
    const key = [sex, top, topOut, leg, foot, hair, hat, helmet ? 1 : 0, gloves ? 1 : 0, face, xmas, belt, glasses, mask, neck].join();
    const hit = this.shapes.get(key);
    if (hit) return hit;
    if (face) {
      // another face on the same body: only places and normals of the head differ, the rest is shared
      const b = this.shape(sex, top, topOut, leg, foot, hair, hat, helmet, gloves, 0, xmas, belt, glasses, mask, neck);
      const moved = b.parts.flatMap(([n, at]): Array<[number, Uint16Array, Int8Array]> => {
        const f = this.D.meta.faces[n];
        return !f || (helmet && /hair|tail/.test(n)) ? [] : [[at, new Uint16Array(this.D.bin, f[0], f[1]), new Int8Array(this.D.bin, f[0] + f[1] * 2, f[1] * 15)]];
      });
      const pos = (b.attrs.position.array as Float32Array).slice();
      const nrm = (b.attrs.normal.array as Int8Array).slice();
      const old = b.attrs.position.array as Float32Array;
      reface(pos, nrm, (b.index[0].array as Uint16Array).subarray(0, b.lit), moved, face - 1);
      for (const [v, on] of b.follow ?? []) for (let c = 0; c < 3; c++) pos[v * 3 + c] += pos[on * 3 + c] - old[on * 3 + c];
      const s: Shape = { ...b, attrs: { ...b.attrs, position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nrm, 4, true) } };
      this.shapes.set(key, s);
      return s;
    }
    const P = this.D.meta.pieces;
    const names = ['skin', 'hands', 'eyes'];
    const outerPieces = new Set<string>();
    if (topOut === 5) {
      // Open-front jacket layered cleanly over the chosen inner top
      names.push(`top-${TOP[top]}`, `top-${TOP[top]}+`, 'top-open', 'top-open+');
      outerPieces.add(`${sex}/top-open`);
      outerPieces.add(`${sex}/top-open+`);
    } else if (topOut >= 0) {
      // Closed outer hoodie/jacket replaces inner torso
      names.push(`top-${TOP[topOut]}`, `top-${TOP[topOut]}+`);
      outerPieces.add(`${sex}/top-${TOP[topOut]}`);
      outerPieces.add(`${sex}/top-${TOP[topOut]}+`);
    } else {
      names.push(`top-${TOP[top]}`, `top-${TOP[top]}+`);
    }
    names.push(`legs-${LEG[leg]}`, `legs-${LEG[leg]}+`, `feet-${FOOT[foot]}`);
    if (gloves) names.push('cuffs');
    // Only a tucked-in shirt without custom belt shows the baked belt
    if (!belt && topOut < 0 && top === 0) names.push(`belt-${LEG[leg]}`);
    // a coat with a belt has no zip and no side pockets under it
    if (xmas & 1) for (const n of ['top-jacket+', 'legs-cargo+']) {
      const ix = names.indexOf(n);
      if (ix >= 0) names.splice(ix, 1);
    }
    if (hat && hat < 6) names.push(`hat-${hat}`);
    if (!hat) names.push(`hair-${hair}`);
    if (!(hair === 6 && (hat || helmet))) names.push(`tail-${hair}`);
    const parts: Array<[string, number]> = [];
    const listEntries: Array<[string, [number, number, number, number, number, number]]> = [];
    for (const nm of names) {
      const full = `${sex}/${nm}`;
      if (P[full]) listEntries.push([full, P[full]]);
    }
    const skin = P[`${sex}/skin`];
    const tail = P[`${sex}/tail-${hair}`];
    const cap = P[`${sex}/hair-${hair}`];
    const skull = this.D.meta.sex[sex].skull;
    const topMask = topOut === 5 ? ((1 << top) | (1 << 10)) : topOut >= 0 ? (1 << topOut) : (1 << top);
    const footMask = foot < 2 ? (1 << (8 + foot)) : 0; // sandals (2) & slides (3) keep bare feet visible!
    const hide = topMask | (1 << (5 + leg)) | footMask;
    let n = listEntries.reduce((s, [, p]) => s + p[1], 0);
    let pos = new Float32Array(n * 3);
    let nrm = new Int8Array(n * 4);
    let uv = new Uint16Array(n * 2);
    let si = new Uint8Array(n * 4);
    let sw = new Uint8Array(n * 4);
    let slot = new Uint8Array(n);
    let shade = new Uint8Array(n);
    const lod: number[][] = [[], [], []];
    let at = 0;
    for (const [pieceName, p] of listEntries) {
      const [vo, vn, io, ...cnt] = p;
      const isOuter = outerPieces.has(pieceName);
      parts.push([pieceName, at]);
      const i16 = new Int16Array(this.D.bin, vo, (vn * REC) / 2);
      const u16 = new Uint16Array(this.D.bin, vo, (vn * REC) / 2);
      const u8 = new Uint8Array(this.D.bin, vo, vn * REC);
      const i8 = new Int8Array(this.D.bin, vo, vn * REC);
      const maskBuf = new Uint16Array(p === skin ? vn : 0);
      for (let i = 0; i < vn; i++) {
        const h = (i * REC) / 2;
        const b = i * REC;
        const j = at + i;
        for (let c = 0; c < 3; c++) {
          pos[j * 3 + c] = i16[h + c] / 16000;
          nrm[j * 4 + c] = i8[b + 8 + c];
        }
        if (p === skin) maskBuf[i] = u16[h + 3];
        let sl = u8[b + 11];
        if (isOuter) {
          if (sl === S.topA) sl = AS.outA;
          else if (sl === S.topB) sl = AS.outB;
        }
        slot[j] = sl;
        if (helmet && (p === tail || p === cap)) tuck(pos, j * 3, skull);
        uv[j * 2] = u16[h + 6];
        uv[j * 2 + 1] = u16[h + 7];
        shade[j] = u8[b + 16];
        si.set(u8.subarray(b + 20, b + 24), j * 4);
        sw.set(u8.subarray(b + 24, b + 28), j * 4);
      }
      const idx = new Uint16Array(this.D.bin, io, cnt[0] + cnt[1] + cnt[2]);
      let q = 0;
      cnt.forEach((c, l) => {
        const out = lod[l];
        for (let i = 0; i < c; i += 3, q += 3) {
          const [x, y, z] = [idx[q], idx[q + 1], idx[q + 2]];
          // coarse triangles span the edge of a sleeve, so far copies give up their skin sooner
          if (p === skin && (maskBuf[x] & hide ? 1 : 0) + (maskBuf[y] & hide ? 1 : 0) + (maskBuf[z] & hide ? 1 : 0) > 2 - l) continue;
          out.push(at + x, at + y, at + z);
        }
      });
      at += vn;
    }
    let follow: Shape['follow'];
    const hasAcc = !!(belt || glasses || mask || neck);
    if (xmas || hat > 5 || hasAcc) {
      const body: Body = {
        pos, si, sw, slot, parts, n, bones: this.D.meta.bones, skull, tri: lod[0],
        joint: (b) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(this.D.meta.sex[sex].inv[this.D.meta.bones.indexOf(b)]).invert()).toArray(),
      };
      const x: Extra = xmas || hat > 5
        ? (() => {
            const cut = xmas & 1 ? this.coat(sex, body) : null;
            const fx = festive(body, { coat: false, hat: hat > 5, beard: !!(xmas & 2) });
            if (cut) {
              const up = fx.slot.length + n - cut.n;
              fx.pos = fx.pos.concat(cut.x.pos);
              fx.nrm = fx.nrm.concat(cut.x.nrm);
              for (const k of ['slot', 'shade', 'si', 'sw'] as const) fx[k] = fx[k].concat(cut.x[k]);
              cut.x.lod.forEach((l, i) => l.forEach((v) => fx.lod[i].push(v + up)));
            }
            return fx;
          })()
        : { pos: [], nrm: [], slot: [], shade: [], si: [], sw: [], lod: [[], [], []], follow: [] };
      if (hasAcc) {
        const ax = accessories(body, { belt, glasses, mask, neck });
        const off = x.slot.length;
        x.pos = x.pos.concat(ax.pos);
        x.nrm = x.nrm.concat(ax.nrm);
        for (const k of ['slot', 'shade', 'si', 'sw'] as const) x[k] = x[k].concat(ax[k]);
        ax.lod.forEach((l, i) => l.forEach((v) => x.lod[i].push(v + off)));
        ax.follow.forEach(([v, g]) => x.follow.push([v + off, g]));
      }
      const m = x.slot.length;
      if (m > 0) {
        const more = <T extends Float32Array | Int8Array | Uint8Array | Uint16Array>(a: T, b: ArrayLike<number>): T => {
          const r = new (a.constructor as new (n: number) => T)(a.length + b.length);
          r.set(a);
          r.set(b, a.length);
          return r;
        };
        pos = more(pos, x.pos);
        const flat = new Int8Array(m * 4);
        for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) flat[i * 4 + c] = Math.round(x.nrm[i * 3 + c] * 127);
        nrm = more(nrm, flat);
        // a spot in the cloth picture without folds or shadow
        uv = more(uv, Array.from({ length: m * 2 }, (_, i) => Math.round((i & 1 ? 0.4072 : 0.2891) * 65535)));
        si = more(si, x.si);
        sw = more(sw, x.sw);
        slot = more(slot, x.slot);
        shade = more(shade, x.shade);
        x.lod.forEach((l, i) => l.forEach((v) => lod[i].push(v)));
        n += m;
        follow = x.follow;
      }
    }
    const low = lod[2];
    const B = (l: number[]) => new THREE.BufferAttribute(n > 65535 ? new Uint32Array(l) : new Uint16Array(l), 1);
    const s: Shape = {
      n, slot, parts, follow, lit: lod[0].length, cast: low.length,
      index: [B(lod[0].concat(low)), B(lod[1].concat(low)), B(low)],
      attrs: {
        position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nrm, 4, true), aAt: new THREE.BufferAttribute(uv, 2, true),
        skinIndex: new THREE.BufferAttribute(si, 4), skinWeight: new THREE.BufferAttribute(sw, 4, true), aShade: new THREE.BufferAttribute(shade, 1, true),
      },
    };
    this.shapes.set(key, s);
    return s;
  }
  private coats = new Map<Sex, { n: number; x: Extra; cloth: Array<[string, Float32Array, Uint8Array, Uint8Array, Uint8Array]> }>();
  /** The Santa coat of one body; also pulls in the jacket and trousers it is worn over. */
  private coat(sex: Sex, b: Body) {
    const own = (name: string): [number, number] => {
      const i = b.parts.findIndex(([n]) => n === `${sex}/${name}`);
      return [b.parts[i][1], b.parts[i + 1]?.[1] ?? b.n];
    };
    const hit = this.coats.get(sex);
    if (hit) {
      for (const [name, p, i, w, s] of hit.cloth) {
        const [at] = own(name);
        b.pos.set(p, at * 3);
        b.si.set(i, at * 4);
        b.sw.set(w, at * 4);
        b.slot.set(s, at);
      }
      return hit;
    }
    const x = festive(b, { coat: true, hat: false, beard: false });
    const cloth = ['top-jacket', 'legs-cargo'].map((name): [string, Float32Array, Uint8Array, Uint8Array, Uint8Array] => {
      const [a, e] = own(name);
      return [name, b.pos.slice(a * 3, e * 3), b.si.slice(a * 4, e * 4), b.sw.slice(a * 4, e * 4), b.slot.slice(a, e)];
    });
    const r = { n: b.n, x, cloth };
    this.coats.set(sex, r);
    return r;
  }
  /** Lets go of what sits on the graphics card but keeps the shared files. */
  release() {
    for (const l of this.done.values()) for (const g of l) g.dispose();
    this.mat.dispose();
    this.rot?.dispose();
  }
  dispose() {
    for (const l of this.done.values()) for (const g of l) g.dispose();
    this.done.clear();
    this.shapes.clear();
    this.mat.dispose();
    this.rot?.dispose();
    this.D.map.dispose();
  }
}

/** Moves the head to another face. The light follows: every normal turns by as much as the triangles round it did. */
function reface(pos: Float32Array, nrm: Int8Array, tri: ArrayLike<number>, moved: Array<[number, Uint16Array, Int8Array]>, face: number) {
  const n = pos.length / 3;
  const on = new Uint8Array(n);
  for (const [at, ix] of moved) for (const i of ix) on[at + i] = 1;
  const flat = () => {
    const N = new Float32Array(n * 3);
    for (let i = 0; i < tri.length; i += 3) {
      const [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]];
      if (!(on[a] | on[b] | on[c])) continue;
      const [ax, ay, az] = [pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]];
      const [ux, uy, uz] = [pos[b * 3] - ax, pos[b * 3 + 1] - ay, pos[b * 3 + 2] - az];
      const [vx, vy, vz] = [pos[c * 3] - ax, pos[c * 3 + 1] - ay, pos[c * 3 + 2] - az];
      const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      for (const q of [a, b, c]) {
        N[q * 3] += x;
        N[q * 3 + 1] += y;
        N[q * 3 + 2] += z;
      }
    }
    for (let i = 0; i < n; i++) if (on[i]) {
      const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1;
      for (let c = 0; c < 3; c++) N[i * 3 + c] /= l;
    }
    return N;
  };
  const was = flat();
  for (const [at, ix, d] of moved) {
    // the list may repeat its last vertex to stay aligned
    const cnt = ix.length > 1 && ix[ix.length - 1] === ix[ix.length - 2] ? ix.length - 1 : ix.length;
    for (let i = 0; i < cnt; i++) for (let c = 0; c < 3; c++) pos[(at + ix[i]) * 3 + c] += d[i * 15 + face * 3 + c] / 14000;
  }
  const now = flat();
  for (let i = 0; i < n; i++) if (on[i]) {
    const v = [0, 1, 2].map((c) => nrm[i * 4 + c] / 127 + now[i * 3 + c] - was[i * 3 + c]);
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    for (let c = 0; c < 3; c++) nrm[i * 4 + c] = Math.round((v[c] / l) * 127);
  }
}
/** Hair is pressed flat where the helmet sits and falls free below its rim. */
function tuck(p: Float32Array, o: number, skull: [number, number, number]) {
  const k = clamp01((p[o + 1] - skull[1] + 0.045) / 0.05);
  if (!k) return;
  const x = p[o] - skull[0];
  const y = p[o + 1] - skull[1];
  const z = p[o + 2] - skull[2];
  const r = Math.hypot(x / 0.96, y / 1.06, z / 1.12);
  const f = r > 0.1 ? 1 + (0.1 / r - 1) * k : 1;
  p[o] = skull[0] + x * f;
  p[o + 1] = skull[1] + y * f;
  p[o + 2] = skull[2] + z * f;
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const rgb = (hex: string): [number, number, number] => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
/** Colour, material and print of every vertex. */
function paint(s: Shape, a: ReturnType<typeof readLook>, w: ResolvedWear) {
  const skin = rgb(SKINS[a.skin]);
  const hair = rgb(TINTS_HAIR[a.tint]);
  const T1 = rgb(w.topIn.c);
  const T2 = rgb(w.topIn.c2 ?? w.topIn.c);
  const O1 = w.topOut ? rgb(w.topOut.c) : T1;
  const O2 = w.topOut ? rgb(w.topOut.c2 ?? w.topOut.c) : T2;
  const L1 = rgb(w.legs.c);
  const L2 = rgb(w.legs.c2 ?? w.legs.c);
  const shoe = rgb(w.feet.c);
  const hat = rgb(HATS[a.hat].c);
  const gl = GLASSES[a.glasses];
  const mk = MASKS[a.mask];
  const nk = NECKS[a.neck];
  const bl = BELTS[a.belt];
  const dim = (c: number[], k: number): [number, number, number] => [c[0] * k, c[1] * k, c[2] * k];
  const velvet = !!w.santa;
  const topKind = velvet ? K.velvet : [K.cotton, K.knit, K.knit, w.topIn.p === 3 ? K.cotton : K.leather, K.knit, K.leather][w.topIn.k];
  const outKind = w.topOut
    ? (w.topOut.k === 2 ? K.knit : w.topOut.p ? K.cotton : w.topOut.c === '#355070' ? K.denim : K.leather)
    : topKind;
  const legKind = velvet ? K.velvet : [K.cotton, K.denim, K.cotton][w.legs.k];
  const isSandal = w.feet.k === 2 || w.feet.k === 3;
  const soleCol: [number, number, number] = w.feet.c2
    ? rgb(w.feet.c2)
    : w.feet.k === 1
      ? [226, 222, 212]
      : [26, 25, 24];
  const plain = (c: { p?: number }) => !c.p;
  const tab: Record<number, [[number, number, number], [number, number, number], number, number]> = {
    [S.skin]: [skin, hair, K.skin, 0],
    [S.hair]: [hair, hair, K.hair, 0],
    [S.topA]: [T1, T2, topKind, w.topIn.p ?? 0],
    [S.topB]: [plain(w.topIn) ? (w.topIn.c2 ? T2 : dim(T1, 0.72)) : T1, T2, w.topIn.k === 3 ? K.knit : topKind, w.topIn.p ?? 0],
    [AS.outA]: [O1, O2, outKind, w.topOut?.p ?? 0],
    [AS.outB]: [
      w.topOut?.glow ? O2 : plain(w.topOut ?? {}) ? (w.topOut?.c2 ? O2 : dim(O1, 0.7)) : O1,
      O2,
      w.topOut?.glow ? K.glow : w.topOut?.k === 5 ? K.knit : outKind,
      w.topOut?.glow ? 0 : (w.topOut?.p ?? 0),
    ],
    [S.legA]: [L1, L2, legKind, w.legs.p ?? 0],
    [S.legB]: [plain(w.legs) ? (w.legs.c2 ? dim(L2, 0.9) : dim(L1, 0.8)) : L1, L2, legKind, w.legs.p ?? 0],
    [S.shoe]: [shoe, shoe, isSandal ? K.rubber : K.leather, 0],
    [S.sole]: [soleCol, shoe, w.feet.glow ? K.glow : K.rubber, 0],
    [S.glove]: [w.gloves ? rgb(w.gloves) : skin, hair, w.gloves ? K.glove : K.skin, 0],
    [S.hat]: [hat, rgb(HATS[a.hat].c2 ?? HATS[a.hat].c), HATS[a.hat].k > 5 ? K.velvet : K.cotton, HATS[a.hat].p ?? 0],
    [AS.glFrame]: [rgb(gl.c), rgb(gl.c), gl.k === 1 || gl.k === 4 ? K.metal : K.leather, 0],
    [AS.glLens]: [rgb(gl.c2 ?? '#14181e'), rgb(gl.c2 ?? '#14181e'), K.glass, 0],
    [AS.glGlow]: [rgb(gl.c2 ?? '#22f2ff'), rgb(gl.c2 ?? '#22f2ff'), K.glow, 0],
    [AS.mkMain]: [rgb(mk.c), rgb(mk.c2 ?? mk.c), mk.k === 3 ? K.rubber : mk.k === 4 ? K.metal : K.cotton, mk.p ?? 0],
    [AS.mkAcc]: [rgb(mk.c2 ?? '#7a828a'), rgb(mk.c2 ?? '#7a828a'), mk.k === 3 ? K.metal : K.cotton, 0],
    [AS.mkGlow]: [rgb(mk.c2 ?? '#ff3468'), rgb(mk.c2 ?? '#ff3468'), K.glow, 0],
    [AS.nkMain]: [rgb(nk.c), rgb(nk.c), nk.k === 1 ? K.cotton : K.metal, 0],
    [AS.nkAcc]: [rgb(nk.c2 ?? '#e8b638'), rgb(nk.c2 ?? '#e8b638'), K.metal, 0],
    [AS.nkGlow]: [rgb(nk.c2 ?? '#46ecff'), rgb(nk.c2 ?? '#46ecff'), K.glow, 0],
    [AS.blStrap]: [rgb(bl.c), rgb(bl.c), bl.k === 1 || bl.k === 3 ? K.cotton : K.leather, 0],
    [AS.blBuckle]: [rgb(bl.c2 ?? '#d8a63c'), rgb(bl.c2 ?? '#d8a63c'), K.metal, 0],
    [AS.blPouch]: [rgb(bl.c2 ?? '#4d5646'), rgb(bl.c2 ?? '#4d5646'), K.cotton, 0],
    [FS.fur]: [[244, 240, 231], [244, 240, 231], K.fur, 0],
    [FS.beard]: [[238, 234, 226], [238, 234, 226], K.fur, 1],
    [FS.belt]: [[24, 22, 21], [24, 22, 21], K.leather, 0],
    [FS.gold]: [[222, 170, 66], [222, 170, 66], K.metal, 0],
    [FS.coat]: [T1, T1, K.velvet, 0],
    [FS.leaf]: [[26, 92, 48], [26, 92, 48], K.leather, 0],
    [S.strap]: [[34, 33, 31], [34, 33, 31], K.leather, 0],
    [S.metal]: [[150, 148, 140], [150, 148, 140], K.metal, 0],
    [S.white]: [[226, 219, 210], [226, 219, 210], K.eye, 0],
    [S.iris]: [a.skin < 2 && a.tint === 4 ? [104, 72, 44] : a.skin < 3 ? [84, 52, 30] : [64, 38, 22], [0, 0, 0], K.eye, 0],
    [S.lash]: [dim(hair, 0.4), dim(hair, 0.4), K.rubber, 0],
    [S.pupil]: [[6, 5, 5], [0, 0, 0], K.eye, 0],
    [S.inner]: [[116, 56, 50], [116, 56, 50], K.rubber, 0],
  };
  // how much of the scalp shows hair roots
  const root = [0.84, 0.9, 0.9, 0.7, 0.7, 0.86, 0.86, 0.1][a.hair];
  const c1 = new Uint8Array(s.n * 4);
  const c2 = new Uint8Array(s.n * 4);
  // square roots keep the darks from banding in eight bits
  const enc = (v: number) => Math.round(Math.sqrt(new THREE.Color().setRGB(v / 255, 0, 0, THREE.SRGBColorSpace).r) * 255);
  const row = Object.fromEntries(Object.entries(tab).map(([k, v]) => [k, [...v[0].map(enc), v[2] * 16, ...v[1].map(enc), v[2] === K.skin ? Math.round(root * 255) : v[3] * 25]]));
  for (let i = 0; i < s.n; i++) {
    const r = row[s.slot[i]] ?? row[S.strap];
    for (let c = 0; c < 4; c++) {
      c1[i * 4 + c] = r[c];
      c2[i * 4 + c] = r[4 + c];
    }
  }
  return { aC1: new THREE.BufferAttribute(c1, 4, true), aC2: new THREE.BufferAttribute(c2, 4, true) };
}

function dressed(D: AvatarData, noise: THREE.Texture, adopt: (m: THREE.Material) => void, zed = false) {
  const m = avatarMaterial(D, noise, zed);
  const own = m.onBeforeCompile;
  adopt(m);
  const prev = m.onBeforeCompile;
  if (prev !== own) m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    own.call(m, sh, r);
  };
  return m;
}
/** What the infection leaves of skin, cloth and eyes. Every body is stained in its own places: the colour of its clothes shifts the pattern. */
const ZED_GLSL = /* glsl */ `
        {
          float sd = fract(vC1.r * 7.3 + vC1.g * 3.1 + vC2.b * 5.7) * 9.0;
          vec2 bp = vec2(vRest.x + vRest.z * 0.6, vRest.y - vRest.z * 0.3);
          vec3 n1 = texture2D(uCam3, bp * 1.15 + sd).rgb, n2 = texture2D(uCam3, bp * 4.7 + sd * 1.7).rgb;
          float gore = smoothstep(0.585, 0.64, n1.r * 0.62 + n2.g * 0.38);
          float drip = smoothstep(0.50, 0.64, texture2D(uCam3, vec2(bp.x * 7.0 + sd, bp.y * 0.55)).b * 0.7 + n1.g * 0.3);
          if (avKind < 0.5) {
            vec3 a = diffuseColor.rgb; float l = dot(a, vec3(0.3, 0.6, 0.1));
            vec3 rot = mix(vec3(0.30, 0.34, 0.24), vec3(0.42, 0.40, 0.36), n1.b) * (0.35 + l * 1.25);
            float vein = 1.0 - smoothstep(0.0, 0.035, abs(texture2D(uCam3, vRest.xy * 3.1 + vRest.z * 2.0 + sd).r - 0.5));
            a = mix(a, rot, 0.86); a = mix(a, vec3(0.10, 0.07, 0.10), vein * 0.5);
            float mouth = at.g + smoothstep(0.62, 0.9, n2.r) * smoothstep(0.10, 0.02, abs(vRest.x)) * step(1.42, vRest.y) * step(vRest.y, 1.66) * 0.8;
            vec3 raw = mix(vec3(0.060, 0.007, 0.006), vec3(0.17, 0.028, 0.020), n2.b);
            float wound = max(gore, clamp(mouth, 0.0, 1.0));
            diffuseColor.rgb = mix(a, raw, wound); avRough = mix(0.62, 0.28, wound);
          } else if (avKind > 5.5 && avKind < 6.5) {
            float dark = 1.0 - smoothstep(0.10, 0.45, dot(diffuseColor.rgb, vec3(0.333)));
            diffuseColor.rgb = mix(vec3(0.62, 0.55, 0.36), vec3(0.95, 0.80, 0.42), dark); zedEye = 0.25 + dark;
          } else {
            float mud = smoothstep(0.75, 0.05, vRest.y) * (0.35 + 0.65 * n2.r);
            vec3 a = diffuseColor.rgb; a = mix(vec3(dot(a, vec3(0.33))), a, 0.62) * (0.42 + 0.42 * n1.g);
            a = mix(a, vec3(0.055, 0.042, 0.030), mud * 0.8);
            float b = max(gore * 0.95, drip * smoothstep(0.7, 1.45, vRest.y) * 0.75);
            diffuseColor.rgb = mix(a, vec3(0.042, 0.007, 0.006), b); avRough = mix(max(avRough, 0.8), 0.42, b);
          }
        }`;
function avatarMaterial(D: AvatarData, noise: THREE.Texture, zed = false) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAv = { value: D.map };
    sh.uniforms.uCam3 = { value: noise };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aAt; attribute float aShade; attribute vec4 aC1, aC2; varying vec2 vAt; varying float vShade; varying vec4 vC1, vC2; varying vec3 vRest; varying float vPalm;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = aAt; vShade = aShade * 1.2; vC1 = aC1; vC2 = aC2; vRest = position;\nvPalm = dot(vec3(normal.x * sign(position.x), normal.yz), vec3(-0.808, -0.575, -0.097));');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uAv, uCam3; varying vec2 vAt; varying float vShade; varying vec4 vC1, vC2; varying vec3 vRest; varying float vPalm;
        float avKind, avRough, avMetal, avH = 0.0, avSpec = 1.0, avSss = 0.0; vec2 avSlope; vec3 avGlow = vec3(0.0);${zed ? ' float zedEye = 0.0;' : ''}
        vec3 avPrint(vec3 a, vec3 b, float p) {
          // cloth is printed along its own seams, hats from the front; both in metres
          vec2 q = vRest.y > 1.53 ? vec2(vRest.x + vRest.z * 0.8, vRest.y - vRest.z * 0.35) : vec2(vAt.x * 2.1, vAt.y * (vAt.y > 0.5 ? 1.8 : 1.18));
          if (p < 3.5) {
            vec2 c = fract(vec2(vAt.x * 32.0, vAt.y * 18.0));
            float u = step(0.5, c.x), v = step(0.5, c.y);
            float l = max(step(abs(c.x - 0.25), 0.03), step(abs(c.y - 0.25), 0.03));
            return mix(mix(a, b, (u + v) * 0.46), vec3(0.62, 0.58, 0.48), l * 0.5);
          }
          if (p < 5.5) { // broad checks with fine lines between them, the cloth every farmer carries
            vec2 c = fract(q * 12.0);
            float u = step(0.5, c.x), v = step(0.5, c.y);
            vec2 e = abs(c - 0.25), h = abs(c - 0.75);
            float l = max(step(e.x, 0.035), step(e.y, 0.035)) * 0.6, d = max(step(h.x, 0.03), step(h.y, 0.03));
            vec3 r = mix(a, b, (u + v) * 0.5);
            return mix(mix(r, b, l * (1.0 - u * v)), a * 0.35, d * 0.55);
          }
          if (p < 6.5) { // hibiscus, more or less
            vec3 r = a;
            for (int k = 0; k < 2; k++) {
              vec2 g = q * (k == 0 ? 8.5 : 12.0) + float(k) * 3.7, i = floor(g);
              vec3 n = texture2D(uCam3, i * 0.137 + 0.21).rgb;
              vec2 f = fract(g) - 0.5 - (n.rg - 0.5) * 0.5;
              float an = atan(f.y, f.x) + n.b * 20.0, rr = length(f);
              float pet = 0.30 + 0.13 * cos(an * 5.0);
              float on = step(0.40, n.g) * (1.0 - smoothstep(pet - 0.03, pet, rr));
              vec3 fl = k == 0 ? mix(b, vec3(0.72, 0.09, 0.07), step(0.52, n.r)) : mix(a * 0.45, vec3(0.05, 0.24, 0.10), 0.6);
              fl = mix(fl, vec3(0.85, 0.62, 0.10), (1.0 - smoothstep(0.05, 0.08, rr)) * step(float(k), 0.5));
              r = mix(r, fl, k == 0 ? on : on * (1.0 - step(0.001, dot(abs(r - a), vec3(1.0)))));
            }
            return r;
          }
          if (p < 7.5) return mix(a, b, smoothstep(0.02, 0.05, abs(fract(vRest.y * 21.0 + abs(vRest.x) * step(0.24, abs(vRest.x)) * 21.0) - 0.5) - 0.20));
          if (p < 8.5) { // two bands round the chest, braces, one on each sleeve, two on the shins
            float ax = abs(vRest.x), y = vRest.y, tr = step(ax, 0.235);
            float m = tr * (step(abs(y - 1.115), 0.022) + step(abs(y - 1.235), 0.022) + step(1.235, y) * step(abs(ax - 0.108), 0.020));
            m += (1.0 - tr) * step(abs(ax - 0.40), 0.022) * step(1.1, y);
            m += step(y, 0.7) * (step(abs(y - 0.35), 0.020) + step(abs(y - 0.47), 0.020));
            return mix(a, b, clamp(m, 0.0, 1.0));
          }
          vec2 g = q * 120.0; // sequins sewn on in rows
          g.x += 0.5 * mod(floor(g.y), 2.0);
          vec3 n = texture2D(uCam3, floor(g) * 0.0173).rgb, w = texture2D(uCam3, q * 1.3).rgb;
          float on = smoothstep(0.52, 0.58, w.g * 0.6 + w.r * 0.4 + 0.10 * sin(vRest.y * 40.0)) * (1.0 - smoothstep(0.34, 0.46, length(fract(g) - 0.5)));
          return mix(a, b * (0.5 + 1.5 * n.b), on);
        }`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
        ${zed ? '' : `
        void RE_Direct_Avatar( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
          RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
          if ( avKind < 0.5 && avSss > 0.01 ) {
            float rawNL = dot( geometryNormal, directLight.direction );
            float lambert = saturate( rawNL );
            vec3 wrapW = vec3( 0.38, 0.17, 0.09 );
            vec3 wrapNL = saturate( ( vec3( rawNL ) + wrapW ) / ( vec3( 1.0 ) + wrapW ) );
            vec3 sssAdd = max( vec3( 0.0 ), wrapNL - vec3( lambert ) );
            float band = exp( -pow( ( rawNL + 0.06 ) * 2.5, 2.0 ) );
            vec3 scatter = ( sssAdd * vec3( 0.80, 0.50, 0.38 ) + vec3( 0.085, 0.034, 0.022 ) * band ) * directLight.color * BRDF_Lambert( material.diffuseContribution );
            reflectedLight.directDiffuse += scatter * avSss;
          }
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_Avatar
        `}`)
      .replace('#include <map_fragment>', `
        avKind = floor(vC1.a * 15.9375 + 0.5);
        vec3 c1 = vC1.rgb * vC1.rgb, c2 = vC2.rgb * vC2.rgb;
        vec3 at = texture2D(uAv, vAt).rgb;
        if (avKind < 0.5 && vAt.y > 0.7) at = vec3(0.0, 0.0, 1.0); // bare hands have no picture
        avSlope = vec2(0.0); avMetal = 0.0; avRough = 0.85; avSss = 0.0; avGlow = vec3(0.0);
        float sh = vShade, fine = length(fwidth(vRest));
        if (avKind < 0.5) {
          // 2K anatomical face atlas: fu.y = 0 (chin/neck) -> 0.24 (lips) -> 0.42 (nose/cheeks) -> 0.58 (eyes) -> 0.66 (brows) -> 0.80+ (scalp)
          float isFace = step(0.495, vAt.x) * step(vAt.y, 0.505);
          vec2 fu = vec2((vAt.x - 0.5) * 2.0, fract(vAt.y * 4.0));
          float bz = step(abs(fu.x - 0.5), 0.145) * step(fu.y, 0.715) * isFace;
          float brow = mix(smoothstep(0.62, 0.92, at.r), smoothstep(0.10, 0.82, at.r), bz) * isFace;
          float scalp = smoothstep(0.08, 0.45, at.r) * (1.0 - brow) * (1.0 - bz) * isFace;
          // G channel splits cleanly by height: lips below 0.40, double-eyelid crease + lash-line + under-eye contour above 0.42
          float lipM = at.g * isFace * (1.0 - smoothstep(0.36, 0.42, fu.y));
          float eyeM = at.g * isFace * smoothstep(0.42, 0.47, fu.y) * (1.0 - smoothstep(0.69, 0.74, fu.y));
          float pore = texture2D(uCam3, vRest.xy * 36.0 + vRest.z * 23.0).g;
          float pore2 = texture2D(uCam3, vRest.xy * 92.0 - vRest.z * 61.0).r;
          float nearSkin = 1.0 - smoothstep(0.0007, 0.0032, fine);
          float microPore = mix(0.5, pore * 0.65 + pore2 * 0.35, 0.45 + 0.55 * nearSkin);
          c1 *= 0.58 / max(0.58, c1.r); // prevent chalky over-exposure in direct sun
          vec3 s = mix(vec3(dot(c1, vec3(0.3, 0.6, 0.1))) * vec3(1.05, 0.99, 0.92), c1, 0.72) * 1.04 * (0.955 + 0.045 * microPore);
          // painter's 3-zone facial color & capillary warmth (warm T-zone, rosy mid-face/cheeks/ears, neutral-cool jaw)
          float warm = texture2D(uCam3, vRest.xy * 3.6).r;
          float fxDist = abs(fu.x - 0.5);
          float cheekR = exp(-pow((fxDist - 0.095) / 0.068, 2.0) - pow((fu.y - 0.46) / 0.078, 2.0));
          float noseR = exp(-pow(fxDist / 0.036, 2.0) - pow((fu.y - 0.40) / 0.055, 2.0));
          float earR = exp(-pow((fxDist - 0.255) / 0.065, 2.0) - pow((fu.y - 0.50) / 0.14, 2.0));
          float rosy = clamp(cheekR * 0.44 + noseR * 0.28 + earR * 0.38, 0.0, 0.72) * isFace;
          float tzone = (exp(-pow(fxDist / 0.10, 2.0)) * smoothstep(0.60, 0.70, fu.y) * (1.0 - smoothstep(0.76, 0.86, fu.y))
            + exp(-pow(fxDist / 0.024, 2.0)) * smoothstep(0.36, 0.45, fu.y) * (1.0 - smoothstep(0.56, 0.66, fu.y))) * isFace;
          float jawCool = smoothstep(0.32, 0.12, fu.y) * isFace * (1.0 - lipM);
          ${zed ? '' : `
          s *= vec3(1.018, 0.986, 0.938);
          s *= mix(vec3(1.0), vec3(1.048, 0.942, 0.915), smoothstep(0.36, 0.70, warm) * 0.42);
          s = mix(s, s * vec3(1.055, 0.910, 0.875) + vec3(0.009, 0.002, 0.002), rosy * 0.36);
          s *= mix(vec3(1.0), vec3(1.025, 1.008, 0.975), tzone * 0.35);
          s *= mix(vec3(1.0), vec3(0.985, 0.992, 1.016), jawCool * 0.32);
          float skinRim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.5);
          s += c1 * vec3(0.40, 0.23, 0.16) * skinRim * (0.20 + 0.14 * earR) * (0.55 + 0.45 * at.b);
          avSss = (1.0 - scalp * 0.78) * (0.72 + 0.28 * isFace + 0.35 * earR);
          `}
          // anatomical double-eyelid crease, lash-root eyeliner & subtle under-eye dimensionality
          vec3 lidShade = s * vec3(0.34, 0.24, 0.21);
          s = mix(s, lidShade, clamp(eyeM, 0.0, 1.0) * 0.74);
          // soft sculpted gradient lips (hydrated natural rose tint)
          vec3 lip = c1 * vec3(0.86, 0.46, 0.45) + vec3(0.018, 0.005, 0.005) * (1.0 - dot(c1, vec3(0.333)));
          s = mix(s, lip, lipM * 0.56);
          // gentle warm cavity shading (never muddy grey)
          s *= mix(vec3(0.84, 0.65, 0.57), vec3(1.0), smoothstep(0.20, 0.90, at.b));
          // silky feathered baby-hair hairline & natural hair-stroke brows
          float rootFade = smoothstep(0.14, 0.88, scalp);
          float rootHair = mix(0.84, 0.98, texture2D(uCam3, vec2(vRest.x * 120.0, vRest.y * 160.0 + vRest.z * 90.0)).r);
          vec3 rootCol = mix(c2, vec3(0.020, 0.016, 0.014), 0.42) * 0.74 + 0.002;
          s = mix(s, rootCol, rootFade * vC2.a * 0.66 * rootHair);
          float browStroke = texture2D(uCam3, vec2(vRest.x * 46.0, vRest.y * 210.0 + abs(vRest.x) * 52.0)).g;
          vec3 browCol = mix(c2, vec3(0.024, 0.018, 0.016), 0.70) * 0.58 + 0.002;
          s = mix(s, browCol, smoothstep(0.06, 0.88, brow) * (0.74 + 0.26 * browStroke));
          diffuseColor.rgb = s;
          sh *= mix(1.0, at.b, 0.44);
          // realistic T-zone & lip roughness contrast + micro-pore sheen breakup
          avRough = clamp(0.50 + 0.11 * microPore + 0.20 * scalp - tzone * 0.085 - lipM * 0.18 + eyeM * 0.08, 0.26, 0.90);
          avSpec = mix(smoothstep(0.46, 0.94, vShade) * (0.86 + 0.22 * tzone), 0.94, lipM * 0.55) * (1.0 - scalp * 0.55) * (1.0 - eyeM * 0.35);
        } else if (avKind > 4.5 && avKind < 5.5) {
          // layered multi-scale strands + alpha-cutout feathered wispy tips + silky Kajiya-Kay dual-lobe sheen
          float along = clamp((vAt.y - 0.75) * 4.0, 0.0, 1.0);
          vec2 q1 = vec2(vAt.x * 36.0, vAt.y * 1.9);
          vec2 q2 = vec2(vAt.x * 116.0, vAt.y * 2.8);
          float cl = texture2D(uCam3, q1).r;
          float fineS = texture2D(uCam3, q2 + vec2(0.17, 0.31)).g;
          float microS = texture2D(uCam3, q2 * vec2(2.2, 1.2) + 0.53).b;
          // break outer lock tips (along > 0.67) into fine tapered hair strands; inner skull caps stay <= 0.60 so zero holes
          float strandA = smoothstep(0.14, 0.88, fineS * 0.58 + microS * 0.42);
          float tipCut = smoothstep(0.67, 0.995, along);
          if (tipCut > 0.01 && strandA < tipCut * 0.92) discard;
          float s = cl * 0.42 + fineS * 0.36 + microS * 0.22;
          float near = 1.0 - smoothstep(0.0011, 0.0046, fine);
          s = mix(0.5, s, 0.40 + 0.60 * near);
          // darker roots & subtle tip variation so locks read with real depth
          float rootShade = mix(0.58, 1.08, smoothstep(0.0, 0.46, along)) * (0.90 + 0.16 * cl);
          vec3 Nv = normalize(vNormal);
          vec3 Vv = normalize(vViewPosition);
          // curved angel-ring highlight band across the crown & mid-lengths
          float bandShift = (cl - 0.5) * 0.18 + (fineS - 0.5) * 0.08;
          float nvDot = abs(dot(Nv, Vv));
          float aniso1 = pow(clamp(1.0 - abs(Nv.y - 0.36 + bandShift) * 2.2, 0.0, 1.0), 4.0) * smoothstep(0.12, 0.85, nvDot);
          float aniso2 = pow(clamp(1.0 - abs(Nv.y - 0.16 + bandShift * 1.3) * 2.6, 0.0, 1.0), 6.0) * smoothstep(0.18, 0.9, nvDot);
          float hairRim = pow(1.0 - nvDot, 2.7);
          vec3 tintCol = max(c1, vec3(0.018, 0.016, 0.015));
          vec3 baseHair = c1 * (0.34 + 1.55 * s * s) * rootShade + 0.0012;
          vec3 specCol = mix(tintCol * 2.1, vec3(0.95, 0.90, 0.84), 0.22);
          vec3 sheen = specCol * (aniso1 * 0.115 + aniso2 * 0.068) * (0.45 + 0.55 * s) * (0.35 + 0.65 * near);
          // lift silhouette slightly so black hair never collapses into a flat helmet
          vec3 rimGlow = tintCol * hairRim * 0.58 + vec3(0.025, 0.024, 0.026) * hairRim;
          diffuseColor.rgb = baseHair + sheen + rimGlow * 0.68;
          float d1 = texture2D(uCam3, q1 + vec2(0.045, 0.0)).r - texture2D(uCam3, q1 - vec2(0.045, 0.0)).r;
          float d2 = texture2D(uCam3, q2 + vec2(0.08, 0.0)).g - texture2D(uCam3, q2 - vec2(0.08, 0.0)).g;
          avSlope = vec2((d1 * 1.45 + d2 * 0.95) * near, 0.0);
          avRough = clamp(0.36 + 0.24 * (1.0 - aniso1) + 0.16 * s, 0.24, 0.76);
          avSpec = 0.64 + 0.55 * s * near + aniso1 * 0.35;
        } else if (avKind > 5.5 && avKind < 6.5) {
          // the ball is painted here: e runs -1..1 over its front, x away from the nose
          vec2 e = (vAt - 0.875) / 0.12;
          float r = length(e), an = atan(e.y, e.x);
          float px = max(length(fwidth(e)), 0.004);
          float ray = texture2D(uCam3, vec2(an * 1.9, r * 0.35)).r * 0.6 + texture2D(uCam3, vec2(an * 4.3, 0.31 + r * 0.2)).g * 0.4;
          vec3 white = mix(vec3(0.46, 0.43, 0.41), vec3(0.40, 0.25, 0.21), smoothstep(0.48, 1.0, abs(e.x)) * 0.45);
          vec3 ir = c1 * (0.64 + 1.65 * ray) * (1.30 - 0.48 * smoothstep(0.0, 0.5, e.y * 0.8 + 0.25));
          // subtle warm inner scatter around the pupil for lifelike iris depth
          ir += c1 * vec3(0.95, 0.68, 0.36) * (1.0 - smoothstep(0.18, 0.32, r)) * 0.45;
          ir = mix(ir, c1 * 0.12, smoothstep(0.32, 0.42, r));
          ir = mix(vec3(0.004), ir, smoothstep(0.155 - px, 0.175 + px, r));
          vec3 s = mix(ir, white, smoothstep(0.405 - px, 0.435 + px, r));
          s *= 1.0 - 0.42 * smoothstep(0.06, 0.66, e.y) - 0.14 * smoothstep(0.34, 0.82, -e.y); // under the lids
          s *= 1.0 - 0.45 * smoothstep(0.62, 1.0, abs(e.x));
          // dual corneal catchlights: crisp key reflection + soft cool sky fill
          float k1 = 1.0 - smoothstep(0.044, 0.044 + px * 1.5 + 0.018, length(e - vec2(0.12, 0.17)));
          float k2 = 1.0 - smoothstep(0.025, 0.025 + px * 1.4 + 0.016, length(e - vec2(-0.14, -0.11)));
          s += (vec3(0.92, 0.90, 0.86) * k1 + vec3(0.34, 0.44, 0.54) * k2) * step(px, 0.25);
          diffuseColor.rgb = s; avRough = 0.06; avSpec = 1.0;
        } else {
          float p = floor(vC2.a * 10.2 + 0.5);
          vec3 s = p > 0.5 ? avPrint(c1, c2, p) : c1;
          vec2 uvC = vec2(vRest.x + vRest.z, vRest.y);
          float nearCloth = 1.0 - smoothstep(0.0008, 0.0038, fine), thread = 1.0 - smoothstep(0.0002, 0.0009, fine);
          float w = mix(texture2D(uCam3, uvC * 30.0).g, texture2D(uCam3, uvC.yx * 7.3 + 0.37).r, 0.5 + 0.35 * smoothstep(0.0008, 0.002, fine)), big = texture2D(uCam3, vec2(vRest.x - vRest.z, vRest.y) * 1.3).b;
          float fzRim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.6);
          float fold = 1.0;
          avSpec = avKind < 3.5 || avKind > 7.5 ? 0.32 : 1.0; // loose fibres swallow harsh plastic shine
          if (avKind < 1.5) {
            // cotton: fine orthogonal weave + soft grazing peach fuzz
            float wv = (sin(uvC.x * 2300.0) * sin(uvC.y * 2300.0)) * 0.5 + 0.5; // threads a millimetre or so apart, not a quilt
            s = s * (0.85 + 0.24 * w) * (0.92 + 0.16 * mix(0.5, wv, thread)) + s * fzRim * 0.18;
            avH = (wv - 0.5) * 0.00012 * thread;
            avRough = 0.88 + 0.08 * w;
            avSpec = 0.26 + 0.14 * fzRim;
          } else if (avKind < 2.5) {
            // authentic diagonal denim twill + realistic knee/thigh wash fade
            float twill = sin((uvC.x * 1500.0 + uvC.y * 1500.0)) * 0.5 + 0.5;
            float worn = smoothstep(0.40, 0.72, big) * 0.5 + smoothstep(0.76, 0.95, at.b) * 0.5;
            vec3 dBase = s * (0.76 + 0.36 * w) * (0.90 + 0.20 * mix(0.5, twill, thread));
            s = mix(dBase, s * 1.46 + 0.045, worn * 0.44) + s * fzRim * 0.12;
            avH = (twill - 0.5) * 0.00014 * thread;
            avRough = 0.86 + 0.08 * (1.0 - worn);
            avSpec = 0.28 + 0.12 * worn;
          } else if (avKind < 3.5) {
            // thick knitwear: soft yarn ribs + cozy rim sheen
            float rib = sin(uvC.x * 220.0 + sin(uvC.y * 160.0) * 0.6) * 0.5 + 0.5;
            s = s * (0.88 + 0.20 * w) * (0.94 + 0.12 * mix(0.5, rib, nearCloth)) + s * fzRim * 0.26;
            avH = (rib - 0.5) * 0.00042 * nearCloth;
            avRough = 0.94;
            avSpec = 0.22 + 0.16 * fzRim;
            fold = 0.84;
          } else if (avKind < 4.5) {
            // pebble leather & boots: natural grain, slight glossy toe/heel wear, matte creases
            float peb = texture2D(uCam3, vec2(vRest.x * 65.0 + vRest.z * 55.0, vRest.y * 65.0)).r;
            float toePolish = smoothstep(0.16, 0.02, vRest.y) * smoothstep(0.0, 0.12, vRest.z);
            float crease = 1.0 - smoothstep(0.32, 0.78, at.b);
            s *= (0.84 + 0.24 * w * big * 1.9) * (0.93 + 0.14 * mix(0.5, peb, nearCloth)) * (1.0 + 0.10 * toePolish);
            avH = (peb - 0.5) * 0.00045 * nearCloth;
            avRough = clamp(0.42 + 0.18 * w + 0.18 * crease - 0.14 * toePolish, 0.22, 0.78);
            avSpec = 0.82 + 0.22 * toePolish;
          } else if (avKind < 7.5) {
            // buckles, eyelets & zippers: crisp brushed metal
            float bm = texture2D(uCam3, uvC * 80.0).r;
            s *= 0.90 + 0.20 * bm;
            avRough = 0.26 + 0.14 * bm;
            avMetal = 0.90;
          } else if (avKind < 8.5) {
            // rubber soles & trim: grippy matte tread relief
            float tread = texture2D(uCam3, vec2(vRest.x * 95.0, vRest.z * 95.0 + vRest.y * 40.0)).g;
            s *= 0.86 + 0.20 * w;
            avH = (tread - 0.5) * 0.00035 * nearCloth;
            avRough = 0.92 + 0.06 * tread;
            avSpec = 0.25;
          }
          if (avKind > 12.5) { // glowing cyber neon & diamond crystal VIP accents
            float rimG = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6);
            diffuseColor.rgb = c1 * 0.9;
            avGlow = c1 * (1.85 + 1.15 * rimG);
            avRough = 0.14; avSpec = 1.0;
          } else if (avKind > 11.5) { // reflective tinted sunglasses & visor lens
            vec3 Nv = normalize(vNormal);
            vec3 Vv = normalize(vViewPosition);
            float fr = pow(1.0 - abs(dot(Nv, Vv)), 2.5);
            float glint = smoothstep(0.84, 0.96, sin(vRest.x * 38.0 + vRest.y * 26.0 + Nv.x * 2.5));
            diffuseColor.rgb = mix(c1 * 0.55, vec3(0.75, 0.88, 1.0), fr * 0.62) + vec3(0.55, 0.62, 0.72) * glint * 0.45;
            avRough = 0.05; avMetal = 0.28; avSpec = 1.0;
          } else if (avKind > 9.5 && avKind < 10.5) { // fur in tufts, or the longer strands of a beard
            vec3 fq = p > 0.5 ? vec3(vRest.x * 1.7, vRest.y * 0.34, vRest.z * 1.7) : vRest;
            float f1 = texture2D(uCam3, vec2(fq.x + fq.z * 0.7, fq.y - fq.z * 0.6) * 17.0).g, f2 = texture2D(uCam3, vec2(fq.x * 0.62 + fq.y * 0.78 - fq.z * 0.5, fq.y * 0.62 - fq.x * 0.78 + fq.z * 0.7) * 41.0).r;
            float near = 1.0 - smoothstep(0.0015, 0.006, fine);
            float f = f1 * 0.55 + f2 * 0.45 * near + 0.225 * (1.0 - near);
            float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.0);
            s = c1 * mix(p > 0.5 ? vec3(0.66, 0.66, 0.69) : vec3(0.82, 0.83, 0.87), vec3(1.05), smoothstep(0.32, 0.60, f)) * (0.92 + 0.14 * rim);
            avH = f * 0.003 * near; avRough = 1.0; avSpec = 0.12;
            diffuseColor.rgb = s;
          } else if (avKind > 10.5) { // velvet: dark where one looks straight at it, bright along the edges
            float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.6);
            s = c1 * (0.74 + 0.22 * w + 0.16 * big) + c1 * rim * 1.1 + vec3(0.018, 0.004, 0.004) * rim;
            avSlope = (at.rg - 0.5) * 2.0 * 0.85; avRough = 0.88; avSpec = 0.25;
            diffuseColor.rgb = s * mix(1.0, at.b * 1.2, 0.8);
          } else if (avKind > 8.5) { // knitted work glove, its palm dipped in rubber
            vec3 hp = vec3(abs(vRest.x), vRest.yz);
            float fu = dot(hp, vec3(0.398, -0.666, 0.630)) * 460.0, fv = dot(hp, vec3(0.427, -0.470, -0.769)) * 380.0;
            float col = abs(fract(fu) - 0.5) * 2.0, row = abs(fract(fv + col * 0.5) - 0.5) * 2.0;
            float near = 1.0 - smoothstep(0.0006, 0.0018, fine);
            float kn = mix(0.55, (1.0 - col * col) * (0.45 + 0.55 * row), near);
            float dip = smoothstep(0.10, 0.34, vPalm + (w - 0.5) * 0.4);
            s = mix(s * (0.55 + 0.75 * kn), s * 0.42 * (0.8 + 0.4 * w), dip);
            avRough = mix(0.96, 0.6, dip); avSpec = mix(0.2, 0.7, dip);
            avH = mix(kn * 0.0006, w * 0.0004 * near, dip);
            diffuseColor.rgb = s;
          } else {
            avSlope = (at.rg - 0.5) * 3.4 * fold;
            if (avKind < 4.5) {
              // worn outdoors: dye washed out and uneven, ridges bleached, the road's dust on shins, knees and boots
              float cl = step(avKind, 3.5), l = dot(s, vec3(0.3, 0.6, 0.1));
              s = mix(s, mix(vec3(l), s, 0.80) * (0.86 + 0.28 * big), cl);
              s += (s * 0.22 + 0.008) * smoothstep(0.80, 0.97, at.b) * cl;
              float du = smoothstep(0.52, 0.10, vRest.y) * 0.62 + 0.30 * exp(-pow((vRest.y - 0.56) * 11.0, 2.0)) * step(0.0, vRest.z) + 0.05;
              du *= smoothstep(0.25, 0.70, texture2D(uCam3, uvC.yx * 3.1 + 0.6).g * 0.7 + w * 0.35);
              s = mix(s, vec3(0.215, 0.165, 0.105) * (0.75 + 0.5 * w), du * 0.62);
              avRough = mix(avRough, 0.97, du); avSpec *= 1.0 - 0.7 * du;
            }
            diffuseColor.rgb = s * mix(1.0, pow(at.b * 1.2, 1.7), 0.9);
          }
        }
        ${zed ? ZED_GLSL : ''}
        diffuseColor.rgb *= sh;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = avRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = avMetal;')
      .replace('#include <emissivemap_fragment>', zed ? 'totalEmissiveRadiance += vec3(1.0, 0.62, 0.20) * zedEye * 1.5 + avGlow;' : '#include <emissivemap_fragment>\ntotalEmissiveRadiance += avGlow;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= avSpec; material.specularColorBlended *= avSpec; material.specularF90 = mix(0.12, 1.0, avSpec);')
      .replace('#include <normal_fragment_maps>', `
        if (dot(avSlope, avSlope) > 0.0004) {
          vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition); vec2 d1 = dFdx(vAt), d2 = dFdy(vAt);
          vec3 p2 = cross(dp2, normal), p1 = cross(normal, dp1);
          vec3 T = p2 * d1.x + p1 * d2.x, B = p2 * d1.y + p1 * d2.y;
          float iv = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-14));
          normal = normalize(normal - (T * avSlope.x + B * avSlope.y) * iv * (gl_FrontFacing ? 1.0 : -1.0));
        }
        vec2 hd = vec2(dFdx(avH), dFdy(avH));
        if ((avKind > 0.5 && avKind < 4.5) || (avKind > 7.5 && avKind < 10.5)) {
          vec3 e1 = dFdx(-vViewPosition), e2 = dFdy(-vViewPosition), r1 = cross(e2, normal), r2 = cross(normal, e1);
          float dt = dot(e1, r1);
          normal = normalize(abs(dt) * normal - sign(dt) * (hd.x * r1 + hd.y * r2));
        }`);
  };
  m.customProgramCacheKey = () => (zed ? 'br-avatar-z18' : 'br-avatar18');
  return m;
}

export const finishOf = (look: Look) => FINISHES[readLook(look).gun];
export const auraOf = (look: Look) => AURAS[readLook(look).aura];
