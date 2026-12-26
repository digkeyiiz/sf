import { Nav } from './nav.ts';
import type { Building, World } from './world.ts';

type Pt = { x: number; z: number };
const KEEP = 28;
const all = new WeakMap<World, WayOut>();
/** Rooms are the same for every match on this world, so the maps of them are shared too. */
export const wayOut = (w: World): WayOut => {
  let q = all.get(w);
  if (!q) all.set(w, (q = new WayOut(w)));
  return q;
};

/**
 * How to get out of a house: down the stairs, through the rooms, out of the nearest door. A house is only surveyed once
 * somebody in it needs the way, a sliver per tick, so nobody ever sees a frame drop because a bot is lost upstairs.
 */
export class WayOut {
  private w: World;
  private maps = new Map<Building, Nav>();
  private todo: Nav[] = [];
  private houses: Building[];
  constructor(w: World) {
    this.w = w;
    this.houses = w.buildings.filter((b) => b.type !== 'prop' && b.prefab.nav.length > 0);
  }
  inside(x: number, y: number, z: number): Building | null {
    for (const b of this.houses) if (Math.abs(x - b.x) < b.hw + 0.3 && Math.abs(z - b.z) < b.hd + 0.3 && y > b.y - 0.6) return b;
    return null;
  }
  /** Corners of the way out, [] when there is none, null while the house is still being looked over. */
  path(b: Building, x: number, y: number, z: number, to: Pt): Pt[] | null {
    let n = this.maps.get(b);
    const doors = b.prefab.nav.map((d) => {
      const [ox, oz] = this.w.rot(d.out[0], d.out[1], b.q);
      return { x: b.x + ox, z: b.z + oz };
    });
    if (!n) {
      // up to and a step past every doorstep, also where the stairs of a stilt house end
      const hx = Math.max(b.hw + 1.5, ...doors.map((d) => Math.abs(d.x - b.x) + 1.5));
      const hz = Math.max(b.hd + 1.5, ...doors.map((d) => Math.abs(d.z - b.z) + 1.5));
      n = new Nav(this.w, b.x, b.z, Math.ceil(Math.max(hx, hz)), doors[0], [hx, hz], true);
      this.maps.set(b, n);
      this.todo.push(n);
      if (this.maps.size > KEEP) for (const [k, q] of this.maps) if (q !== n && q.ready) {
        this.maps.delete(k);
        break;
      }
    }
    if (!n.ready) return null;
    const cost = (d: Pt) => Math.hypot(d.x - x, d.z - z) + Math.hypot(d.x - to.x, d.z - to.z);
    for (const d of doors.sort((p, q) => cost(p) - cost(q)).slice(0, 3)) {
      const r = n.path(x, y, z, d.x, this.w.heightAt(d.x, d.z), d.z);
      if (r.length) return r;
    }
    return [];
  }
  /** Goes on with the survey for about `ms`. */
  step(ms: number) {
    if (!this.todo.length) return;
    const end = performance.now() + ms;
    while (this.todo.length && performance.now() < end) if (!this.todo[0].job || this.todo[0].job.next().done) this.todo.shift();
  }
}
