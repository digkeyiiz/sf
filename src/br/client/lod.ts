import * as THREE from 'three';

const cache = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>();

/**
 * Vertex clustering: a coarser index over the same vertex buffers, so a distant copy costs no extra vertex memory
 * and works for skinned meshes as well. `cell` is the grid size in model units.
 */
export function coarse(g: THREE.BufferGeometry, cell: number): THREE.BufferGeometry {
  const known = cache.get(g)?.get(cell);
  if (known) return known;
  const P = g.attributes.position;
  const n = P.count;
  const key = new Map<string, number>();
  const rep = new Uint32Array(n);
  const sum: number[] = [];
  const cnt: number[] = [];
  const of = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const x = P.getX(i);
    const y = P.getY(i);
    const z = P.getZ(i);
    const k = `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
    let c = key.get(k);
    if (c === undefined) {
      c = cnt.length;
      key.set(k, c);
      cnt.push(0);
      sum.push(0, 0, 0);
    }
    of[i] = c;
    cnt[c]++;
    sum[c * 3] += x;
    sum[c * 3 + 1] += y;
    sum[c * 3 + 2] += z;
  }
  // the vertex nearest to the average speaks for its cell
  const best = new Float32Array(cnt.length).fill(1e9);
  const pick = new Uint32Array(cnt.length);
  for (let i = 0; i < n; i++) {
    const c = of[i];
    const d = (P.getX(i) - sum[c * 3] / cnt[c]) ** 2 + (P.getY(i) - sum[c * 3 + 1] / cnt[c]) ** 2 + (P.getZ(i) - sum[c * 3 + 2] / cnt[c]) ** 2;
    if (d < best[c]) {
      best[c] = d;
      pick[c] = i;
    }
  }
  for (let i = 0; i < n; i++) rep[i] = pick[of[i]];
  const src = g.index;
  const m = src ? src.count : n;
  const out: number[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < m; i += 3) {
    const a = src ? src.getX(i) : i;
    const b = src ? src.getX(i + 1) : i + 1;
    const c = src ? src.getX(i + 2) : i + 2;
    const A = of[a];
    const B = of[b];
    const C = of[c];
    if (A === B || B === C || A === C) continue;
    // same face from the same side only once
    const lo = Math.min(A, B, C);
    const k = A === lo ? `${A},${B},${C}` : B === lo ? `${B},${C},${A}` : `${C},${A},${B}`;
    if (seen.has(k)) continue;
    seen.add(k);
    // keep each corner's own colour and normal when it survived, otherwise take the cell's speaker
    out.push(rep[a], rep[b], rep[c]);
  }
  const o = new THREE.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
  o.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(out, 1) : new THREE.Uint16BufferAttribute(out, 1));
  o.boundingSphere = g.boundingSphere?.clone() ?? null;
  o.boundingBox = g.boundingBox?.clone() ?? null;
  if (!cache.has(g)) cache.set(g, new Map());
  cache.get(g)!.set(cell, o);
  return o;
}

const paired = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
/**
 * The same mesh with a simplified copy of its triangles behind the real ones. The camera draws the front part,
 * the sun draws the back part: a shadow has no use for a rifle's screws or the folds of a sleeve.
 */
export function withShadow(g: THREE.BufferGeometry, cell: number): THREE.BufferGeometry {
  const known = paired.get(g);
  if (known) return known;
  const low = coarse(g, cell).index!;
  const n = g.index ? g.index.count : g.attributes.position.count;
  const all = new Uint32Array(n + low.count);
  for (let i = 0; i < n; i++) all[i] = g.index ? g.index.getX(i) : i;
  for (let i = 0; i < low.count; i++) all[n + i] = low.getX(i);
  const o = new THREE.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
  o.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? all : new Uint16Array(all), 1));
  o.setDrawRange(0, n);
  o.userData.lit = n;
  o.userData.cast = low.count;
  o.boundingSphere = g.boundingSphere?.clone() ?? null;
  o.boundingBox = g.boundingBox?.clone() ?? null;
  paired.set(g, o);
  return o;
}
/** Put on every mesh whose geometry came from `withShadow`. */
export function castCoarse(m: THREE.Mesh) {
  m.onBeforeShadow = (_r, _o, _c, _s, g) => {
    if (g.userData.cast) g.setDrawRange(g.userData.lit, g.userData.cast);
  };
  m.onAfterShadow = (_r, _o, _c, _s, g) => {
    if (g.userData.cast) g.setDrawRange(0, g.userData.lit);
  };
}
