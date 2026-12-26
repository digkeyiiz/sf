import { angDiff, clamp, lerp } from '../shared/rng.ts';
import type { NetRow } from '../shared/sim.ts';

/**
 * Playout clock for online matches. Packets never arrive evenly, so the picture is drawn a little in the past:
 * far enough behind that the next packet is nearly always here already, and no further than this connection needs.
 */
const KEEP = 48; // about 2.4 s of snapshots

export class NetClock {
  /** match time on the server, as near as this side can tell */
  now = 0;
  /** match time other people are drawn at */
  view = 0;
  /** how far `view` trails `now`, seconds */
  delay = 0.16;
  private seen: number[] = [];
  private n = 0;
  private best = 0;
  private want = 0.16;
  private last = 0;
  private set = false;

  push(server: number, local: number) {
    const o = server - local;
    if (this.set && Math.abs(o - this.best) > 1.5) {
      // the tab slept or the server restarted its clock: start over
      this.seen.length = this.n = 0;
      this.set = false;
    }
    this.seen[this.n++ % KEEP] = o;
    const s = this.seen.slice().sort((a, b) => a - b);
    this.best = s[Math.floor(0.94 * (s.length - 1))];
    const late = this.best - s[Math.floor(0.05 * (s.length - 1))];
    // one snapshot interval + one input interval of the person being watched + how uneven the line is
    this.want = Math.min(0.36, Math.max(0.12, 0.115 + late * 1.1));
    if (!this.set) {
      this.set = true;
      this.delay = this.want;
      this.now = server;
      this.view = server - this.delay;
      this.last = local;
    }
  }

  step(local: number) {
    if (!this.set) return;
    const dt = Math.max(0, local - this.last);
    this.last = local;
    this.now = local + this.best;
    // time is stretched by a few percent to reach the wanted delay, which nobody can see; a jump would be
    this.view += dt;
    const e = this.now - this.want - this.view;
    if (Math.abs(e) > 0.6) this.view += e;
    else this.view += Math.max(-0.12 * dt, Math.min(0.06 * dt, e));
    this.delay = this.now - this.view;
  }
}

/** Where one other player was, sample by sample, and where to draw them right now. */
export class Track {
  private buf: Array<{ t: number; r: NetRow }> = [];
  private late = 0;
  private ex = 0;
  private ey = 0;
  private ez = 0;
  /** motion drawn last frame, m/s */
  private vx = 0;
  private vy = 0;
  private vz = 0;

  push(t: number, r: NetRow) {
    const b = this.buf;
    const top = b[b.length - 1];
    // no new step from this player yet: only the state changed
    if (top && top.t >= t - 0.004) top.r = { ...r, x: top.r.x, y: top.r.y, z: top.r.z, yaw: top.r.yaw, pitch: top.r.pitch };
    else b.push({ t, r });
    if (b.length > 24) b.shift();
  }

  at(t: number, dt: number, last: NetRow | null): NetRow | null {
    const b = this.buf;
    if (!b.length) return null;
    let i = b.length - 1;
    while (i > 0 && b[i].t > t) i--;
    const A = b[i];
    const B = b[Math.min(b.length - 1, i + 1)];
    const k = B.t > A.t ? clamp((t - A.t) / (B.t - A.t), 0, 1) : 0;
    const r: NetRow = { ...(k > 0.5 ? B.r : A.r) };
    if (Math.hypot(B.r.x - A.r.x, B.r.z - A.r.z) < 12) {
      r.x = lerp(A.r.x, B.r.x, k);
      r.y = lerp(A.r.y, B.r.y, k);
      r.z = lerp(A.r.z, B.r.z, k);
    }
    r.yaw = A.r.yaw + angDiff(B.r.yaw, A.r.yaw) * k;
    r.pitch = lerp(A.r.pitch, B.r.pitch, k);
    const Z = b[b.length - 1];
    const P = b[b.length - 2];
    const over = t - Z.t;
    if (over > 0 && P && Z.t - P.t < 0.35 && Math.hypot(Z.r.x - P.r.x, Z.r.z - P.r.z) < 6) {
      // the next packet is late: carry on in the same direction, easing off, rather than freeze and jump
      const e = (0.22 * (1 - Math.exp(-over / 0.22))) / (Z.t - P.t);
      r.x += (Z.r.x - P.r.x) * e;
      r.z += (Z.r.z - P.r.z) * e;
      if (!r.grounded) r.y += (Z.r.y - P.r.y) * e;
    }
    if (last && this.late && (this.late !== Z.t || over <= 0)) {
      // the guess was a little off: melt the difference away
      this.ex = last.x + this.vx * dt - r.x;
      this.ey = last.y + this.vy * dt - r.y;
      this.ez = last.z + this.vz * dt - r.z;
      if (Math.hypot(this.ex, this.ey, this.ez) > 3) this.ex = this.ey = this.ez = 0;
    }
    this.late = over > 0 ? Z.t : 0;
    if (this.ex || this.ey || this.ez) {
      const q = Math.exp(-dt * 11);
      r.x += this.ex *= q;
      r.y += this.ey *= q;
      r.z += this.ez *= q;
    }
    if (last && dt > 0) {
      this.vx = clamp((r.x - last.x) / dt, -60, 60);
      this.vy = clamp((r.y - last.y) / dt, -60, 60);
      this.vz = clamp((r.z - last.z) / dt, -60, 60);
    }
    return r;
  }
}
