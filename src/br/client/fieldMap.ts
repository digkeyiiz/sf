import { ARENA } from '../shared/arena';
import type { World } from '../shared/world';

/** Plan of the bunker field, drawn from the colliders so it always matches what is really there. */
export function drawFieldMap(w: World, size = 1024): { img: HTMLCanvasElement; span: number } {
  const span = ARENA.hw * 2 + 8;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const k = size / span;
  const X = (x: number) => (x - ARENA.x) * k + size / 2;
  const Z = (z: number) => (z - ARENA.z) * k + size / 2;
  g.fillStyle = '#2a2f28';
  g.fillRect(0, 0, size, size);
  g.fillStyle = '#6f6a55';
  g.fillRect(X(ARENA.x - ARENA.hw), Z(ARENA.z - ARENA.hd), ARENA.hw * 2 * k, ARENA.hd * 2 * k);
  for (const [s, col] of [[-1, 'rgba(232,80,58,.34)'], [1, 'rgba(74,147,240,.34)']] as const) {
    g.fillStyle = col;
    g.fillRect(X(ARENA.x + (s < 0 ? -ARENA.hw : 41)), Z(ARENA.z - ARENA.hd), (ARENA.hw - 41) * k, ARENA.hd * 2 * k);
  }
  const B = w.box;
  const list: Array<[number, number]> = [];
  w.forBoxes(ARENA.x - ARENA.hw - 2, ARENA.z - ARENA.hd - 2, ARENA.x + ARENA.hw + 2, ARENA.z + ARENA.hd + 2, (i) => {
    if (w.boxMat[i] !== -2) list.push([B[i * 6 + 4], i]);
  });
  list.sort((a, b) => a[0] - b[0]);
  for (const [top, i] of list) {
    const o = i * 6;
    const h = top - ARENA.y;
    if (h < 0.35) continue;
    // low cover light, tall walls dark, roofs see-through so the rooms can be read
    const roof = B[o + 1] - ARENA.y > 2;
    g.fillStyle = roof ? 'rgba(225,220,200,.12)' : h < 1.5 ? '#c6b98c' : h < 2.2 ? '#a49a78' : '#3a3b36';
    g.fillRect(X(B[o]), Z(B[o + 2]), Math.max(1.5, (B[o + 3] - B[o]) * k), Math.max(1.5, (B[o + 5] - B[o + 2]) * k));
  }
  return { img: c, span };
}
