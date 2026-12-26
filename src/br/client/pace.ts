/** How long the graphics card itself needs for a frame. Chrome and Edge can tell; elsewhere `ms` stays 0. */
export class GpuClock {
  ms = 0;
  private ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  private wait: WebGLQuery[] = [];
  private free: WebGLQuery[] = [];
  private open = false;
  private n = 0;
  private gl: WebGL2RenderingContext;
  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  }
  begin() {
    // one frame in five is plenty and keeps the queries themselves out of the way
    if (!this.ext || this.n++ % 5 || this.wait.length > 3) return;
    const q = this.free.pop() ?? this.gl.createQuery();
    if (!q) return;
    this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q);
    this.wait.push(q);
    this.open = true;
  }
  end() {
    if (!this.ext) return;
    const gl = this.gl;
    if (this.open) gl.endQuery(this.ext.TIME_ELAPSED_EXT);
    this.open = false;
    const bad = gl.getParameter(this.ext.GPU_DISJOINT_EXT);
    while (this.wait.length && gl.getQueryParameter(this.wait[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = this.wait.shift()!;
      const t = (gl.getQueryParameter(q, gl.QUERY_RESULT) as number) / 1e6;
      this.free.push(q);
      if (!bad && t > 0.05 && t < 400) this.ms = this.ms ? this.ms + (t - this.ms) * 0.2 : t;
    }
  }
}

const LATE = 17.9; // slower than about 56 frames a second
const ROOM = 13.2; // graphics time that still leaves a 60 Hz frame some air

/**
 * Picks the render scale that holds 60 frames a second. With a graphics clock it goes straight to the right size and
 * leaves the picture alone when the processor is the slow part. Without one it tries a step and looks whether it helped.
 */
export class Scaler {
  private times: number[] = [];
  private acc = 0;
  private cool = 2.5;
  private tried: { from: number; ms: number } | null = null;
  private useless = 0;
  private probe = 6;
  private calm = 0;
  private raised = false;
  /** seconds since the size last changed: a new size costs a frame, so growing waits until things have settled */
  private still = 0;
  /** seconds the game has been too slow at the smallest size, or because of the processor */
  stuck = 0;
  /** the processor, not the graphics card, is what holds the frame up */
  cpu = false;

  constructor(private min: number) {}
  /** Returns the new scale, or the old one. `dt` in seconds. */
  tick(dt: number, scale: number, gpu: number): number {
    this.acc += dt;
    this.cool -= dt;
    this.times.push(dt * 1000);
    if (this.acc < 0.6 || this.times.length < 6) return scale;
    // a single hitch says nothing about the picture size
    const s = this.times.sort((a, b) => a - b);
    const ms = s[Math.floor(s.length * 0.6)];
    const span = this.acc;
    this.acc = 0;
    this.times = [];
    this.still += span;
    if (ms > 900) return scale;
    // one frame in twelve shown twice is felt as a judder long before the typical frame is slow
    const missed = s.filter((t) => t > 25).length > s.length * 0.08;
    const late = ms > LATE || (missed && gpu > ROOM - 1.6);
    const floor = scale <= this.min + 0.01;
    const cpu = gpu > 0 && gpu < ROOM;
    this.cpu = cpu && ms > 19.5;
    this.stuck = this.cpu || (ms > 24 && floor) ? this.stuck + span : Math.max(0, this.stuck - span);
    if (this.cool > 0) return scale;
    if (gpu > 0) {
      if (late && (gpu > ROOM || (missed && gpu > ROOM - 1.6)) && !floor) return this.go(Math.max(Math.min(scale - 0.04, scale * Math.sqrt((ROOM - 0.7) / gpu)), scale - 0.16));
      // grow only as far as the clock says there is room for
      if (!late && !missed && this.still > 5 && scale < 1 && gpu * ((scale + 0.05) / scale) ** 2 < ROOM - 1.6) return this.go(scale + 0.05);
      return scale;
    }
    if (this.tried) {
      const { from, ms: was } = this.tried;
      this.tried = null;
      if (was - ms < was * 0.035 && ms > LATE) {
        // smaller did not mean faster: give the pixels back and stop trying for a while
        if (++this.useless >= 2) {
          this.useless = 0;
          this.cool = 25;
          return this.fit(from + 0.08);
        }
      } else this.useless = 0;
    }
    if (late) {
      if (this.raised) this.probe = Math.min(90, this.probe * 2);
      this.raised = false;
      this.calm = 0;
      if (floor) return scale;
      this.tried = { from: scale, ms };
      return this.go(scale - (ms > 30 ? 0.14 : 0.07));
    }
    // a 60 Hz screen hides how much room there is, so try a little more now and then
    this.calm += span;
    if (scale < 1 && (ms < 14.5 || this.calm > this.probe)) {
      this.calm = 0;
      this.raised = true;
      return this.go(scale + 0.05);
    }
    return scale;
  }
  private fit(s: number) {
    return Math.round(Math.min(1, Math.max(this.min, s)) * 100) / 100;
  }
  private go(s: number) {
    this.cool = 1.5;
    this.still = 0;
    return this.fit(s);
  }
}
