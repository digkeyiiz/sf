import * as THREE from 'three';
import { DISTRICTS, districtAt } from '../shared/island';
import { ROUNDS, stormOver, type Zone } from '../shared/storm';
import { outline } from './mapImage';

interface Seg { ax: number; az: number; bx: number; bz: number }

/** Volumetric 2-layer monsoon curtains along closed borders, plus high gathering storm clouds over announced districts. */
export class StormView {
  mesh = new THREE.Group();
  private wallMesh: THREE.Mesh;
  private soonMesh: THREE.Mesh;
  /** 0 to 1: how deep inside the closed storm the camera is */
  under = 0;
  /** 0 to 1: smooth proximity ramp as the player nears an active storm wall (within 70m) */
  front = 0;
  /** 0 to 1: gathering sky intensity when standing inside an announced `z.soon` district */
  approach = 0;
  /** Azimuth from camera toward nearest active/approaching storm (biases 3D lightning bolts) */
  stormYaw = 0;
  /** Nearest dry point when the player stands inside a `soon` or `shut` district */
  safeDir: { x: number; z: number; dist: number } | null = null;
  private wallKey = '';
  private soonKey = '';
  private activeSegs: Seg[] = [];
  private wallU = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uHaze: { value: new THREE.Color() }, uIn: { value: 0 }, uWind: { value: 1 }, uFlash: { value: 0 } };
  private soonU = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uHaze: { value: new THREE.Color() }, uAmt: { value: 0 }, uFlash: { value: 0 } };

  constructor() {
    const wm = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.wallU,
      vertexShader: 'attribute float aU; attribute float aL; varying vec3 vW; varying float vU; varying float vL; void main(){ vW = position; vU = aU; vL = aL; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vW; varying float vU; varying float vL; uniform float uT, uIn, uWind, uFlash; uniform vec3 uCam, uHaze;
        float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
        float streak(vec2 p, float w, float v){ float c = floor(p.x / w), f = fract(p.x / w) - 0.5; float r = h1(c); float y = p.y * (0.048 + r * 0.032) + uT * v * (0.85 + r * 0.5) + r * 17.0;
          return smoothstep(0.5, 0.06, abs(f)) * smoothstep(0.32, 0.96, sin(y * 6.2832) * 0.5 + 0.5) * (0.4 + 0.6 * h1(c + 3.7)); }
        void main(){
          float d = distance(vW, uCam), y = vW.y;
          float slant = 0.12 + uWind * 0.095;
          vec2 p = vec2(vU + y * slant + vL * 29.0, y);
          float broad = 0.52 + 0.48 * sin(p.x * 0.019 + sin(p.x * 0.006 + uT * 0.11) * 2.2) * sin(p.x * 0.052 - uT * 0.24);
          float fine = streak(p, 1.75, 1.35) * smoothstep(160.0, 18.0, d) + streak(p + 31.0, 6.2, 0.72) * smoothstep(720.0, 80.0, d) * 0.78;
          // Dark billowing shelf cloud overhead + swirling ground-level mist spray
          float shelf = smoothstep(130.0, 220.0, y) * (0.65 + 0.35 * sin(p.x * 0.014 - uT * 0.08 + vL * 4.0));
          float foot = smoothstep(26.0, 0.0, y) * (0.55 + 0.45 * sin(p.x * 0.045 - uT * 0.6));
          float top = smoothstep(340.0, 125.0, y);
          float layerK = mix(0.84, 0.56, vL);
          float a = (0.42 + 0.32 * broad + fine * 0.32 + foot * 0.34 + shelf * 0.38) * top * layerK;
          a *= smoothstep(1.0, 14.0, d) * mix(1.0, 0.50, uIn);
          vec3 darkCloud = mix(vec3(0.05, 0.11, 0.19), uHaze * 0.22, 0.35) * (0.85 + 0.25 * (1.0 - shelf));
          vec3 mistCol = mix(vec3(0.32, 0.54, 0.68), uHaze * 0.85, 0.45);
          vec3 c = mix(darkCloud, mistCol, clamp(fine * 0.85 + broad * 0.22 + foot * 0.65, 0.0, 1.0));
          // Crisp low storm-front rim so the active monsoon edge never blends into island fog
          float rim = smoothstep(18.0, 1.5, y) * (0.45 + 0.55 * sin(p.x * 0.03 - uT * 1.1));
          c += vec3(0.28, 0.62, 0.82) * rim * 0.36 * (1.0 - uIn * 0.6);
          // Internal sheet-lightning illumination inside the monsoon wall
          c += vec3(0.62, 0.80, 1.0) * uFlash * (0.36 + 0.62 * shelf + 0.28 * broad) * layerK;
          gl_FragColor = vec4(c, clamp(a, 0.0, 0.92));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.wallMesh = new THREE.Mesh(new THREE.BufferGeometry(), wm);
    this.wallMesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    this.wallMesh.geometry.setAttribute('aU', new THREE.Float32BufferAttribute(new Float32Array(4), 1));
    this.wallMesh.geometry.setAttribute('aL', new THREE.Float32BufferAttribute(new Float32Array(4), 1));
    this.wallMesh.frustumCulled = false;
    this.wallMesh.renderOrder = 15;
    this.wallMesh.visible = false;

    // Dramatic approaching monsoon front over announced `z.soon` districts: visible from eye level up to dark rolling clouds overhead
    const sm = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.soonU,
      vertexShader: 'attribute float aU; varying vec3 vW; varying float vU; void main(){ vW = position; vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vW; varying float vU; uniform float uT, uAmt, uFlash; uniform vec3 uCam, uHaze;
        void main(){
          float y = vW.y;
          float d = distance(vW, uCam);
          float billow = 0.50 + 0.50 * sin(vU * 0.017 - uT * 0.32) * sin(vU * 0.044 + y * 0.014 - uT * 0.18);
          // Dark cloud ceiling descends dramatically toward the ground as countdown nears 0
          float lowEdge = mix(82.0, 8.0, uAmt);
          float cloud = smoothstep(lowEdge, lowEdge + 78.0, y) * smoothstep(350.0, 190.0, y);
          // Translucent amber-gold/storm-mist warning band at eye level so teams spot the approaching border immediately
          float pulse = 0.65 + 0.35 * sin(uT * 2.8 + vU * 0.02);
          float band = smoothstep(26.0, 0.0, y) * (0.28 + 0.42 * uAmt) * pulse;
          float rainVeil = smoothstep(lowEdge + 40.0, 0.0, y) * (0.12 + 0.32 * uAmt) * (0.55 + 0.45 * sin((vU + y * 0.25) * 0.16 + uT * 2.4));
          float a = (cloud * billow * (0.28 + 0.46 * uAmt) + band * 0.46 + rainVeil * 0.38) * smoothstep(6.0, 34.0, d);
          if (a < 0.008) discard;
          vec3 stormDark = mix(vec3(0.08, 0.13, 0.20), uHaze * 0.26, 0.35);
          vec3 warnTint = vec3(0.95, 0.64, 0.20);
          vec3 c = mix(stormDark, warnTint, clamp(band * 0.85, 0.0, 0.72));
          c += vec3(0.58, 0.76, 0.98) * uFlash * (0.35 * cloud + 0.15);
          gl_FragColor = vec4(c, clamp(a, 0.0, 0.76));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.soonMesh = new THREE.Mesh(new THREE.BufferGeometry(), sm);
    this.soonMesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    this.soonMesh.geometry.setAttribute('aU', new THREE.Float32BufferAttribute(new Float32Array(4), 1));
    this.soonMesh.frustumCulled = false;
    this.soonMesh.renderOrder = 14;
    this.soonMesh.visible = false;

    this.mesh.add(this.soonMesh, this.wallMesh);
  }

  /** Temporarily show child meshes during shader warmup, then restore actual visibility without hiding the parent group permanently. */
  warmup(on: boolean) {
    if (on) {
      this.mesh.visible = this.wallMesh.visible = this.soonMesh.visible = true;
    } else {
      this.wallMesh.visible = this.activeSegs.length > 0;
      this.soonMesh.visible = (this.soonMesh.geometry.index?.count ?? 0) > 0;
      this.mesh.visible = true;
    }
  }

  private buildWalls(z: Zone) {
    const pos: number[] = [];
    const u: number[] = [];
    const lay: number[] = [];
    const idx: number[] = [];
    this.activeSegs = [];
    const pushWall = (ax: number, az: number, bx: number, bz: number, layer: number, nx: number, nz: number, offset: number) => {
      const sx = ax + nx * offset; const sz = az + nz * offset;
      const ex = bx + nx * offset; const ez = bz + nz * offset;
      const L = Math.hypot(ex - sx, ez - sz);
      const n = Math.max(1, Math.round(L / 60));
      const base = Math.round((sx * 0.7 + sz) * 0.5);
      for (let i = 0; i < n; i++) {
        const k = pos.length / 3;
        for (const t of [i / n, (i + 1) / n]) for (const y of [-2, 340]) {
          pos.push(sx + (ex - sx) * t, y, sz + (ez - sz) * t);
          u.push(base + L * t);
          lay.push(layer);
        }
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    };
    const addEdge = (ax: number, az: number, bx: number, bz: number) => {
      this.activeSegs.push({ ax, az, bx, bz });
      const dx = bx - ax; const dz = bz - az;
      const L = Math.hypot(dx, dz) || 1;
      const mx = (ax + bx) * 0.5; const mz = (az + bz) * 0.5;
      let nx = -dz / L; let nz = dx / L;
      // Push inner parallax layer slightly toward the storm side
      if (!stormOver(z, mx + nx * 6, mz + nz * 6)) { nx = -nx; nz = -nz; }
      pushWall(ax, az, bx, bz, 0, nx, nz, 0);
      pushWall(ax, az, bx, bz, 1, nx, nz, 14);
    };
    for (let i = 0; i < DISTRICTS.length; i++) {
      if ((z.shut >> i) & 1) continue;
      const { pts, side } = outline(i);
      pts.forEach((p, n) => {
        const q = pts[(n + 1) % pts.length];
        if (z.k < 1) addEdge(z.x + (p[0] - z.x) * z.k, z.z + (p[1] - z.z) * z.k, z.x + (q[0] - z.x) * z.k, z.z + (q[1] - z.z) * z.k);
        else if (side[n] >= 0 && (z.shut >> side[n]) & 1) addEdge(p[0], p[1], q[0], q[1]);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 1));
    g.setAttribute('aL', new THREE.Float32BufferAttribute(lay, 1));
    g.setIndex(idx);
    this.wallMesh.geometry.dispose();
    this.wallMesh.geometry = g;
    this.wallMesh.visible = pos.length > 0;
    this.mesh.visible = this.wallMesh.visible || this.soonMesh.visible;
  }

  private buildSoon(z: Zone) {
    const pos: number[] = [];
    const u: number[] = [];
    const idx: number[] = [];
    const addRim = (ax: number, az: number, bx: number, bz: number) => {
      const L = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(L / 80));
      const base = Math.round((ax * 0.7 + az) * 0.5);
      for (let i = 0; i < n; i++) {
        const k = pos.length / 3;
        for (const t of [i / n, (i + 1) / n]) for (const y of [-2, 350]) {
          pos.push(ax + (bx - ax) * t, y, az + (bz - az) * t);
          u.push(base + L * t);
        }
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    };
    if (z.soon) {
      for (let i = 0; i < DISTRICTS.length; i++) {
        if (!((z.soon >> i) & 1)) continue;
        const { pts, side } = outline(i);
        pts.forEach((p, n) => {
          const s = side[n];
          if (s >= 0 && (((z.soon >> s) & 1) || ((z.shut >> s) & 1))) return;
          const q = pts[(n + 1) % pts.length];
          addRim(p[0], p[1], q[0], q[1]);
        });
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 1));
    g.setIndex(idx);
    this.soonMesh.geometry.dispose();
    this.soonMesh.geometry = g;
    this.soonMesh.visible = pos.length > 0;
    this.mesh.visible = this.wallMesh.visible || this.soonMesh.visible;
  }

  update(z: Zone, cam: THREE.Vector3, t: number, dt: number, haze: THREE.Color, wind = 1, flash = 0) {
    if (z.ring) return;
    const wk = `${z.shut}:${z.k < 1 ? Math.round(z.k * 400) : 1}`;
    if (wk !== this.wallKey) {
      this.wallKey = wk;
      this.buildWalls(z);
    }
    const sk = `${z.soon}`;
    if (sk !== this.soonKey) {
      this.soonKey = sk;
      this.buildSoon(z);
    }
    this.mesh.visible = this.wallMesh.visible || this.soonMesh.visible;
    const inStorm = (z.shut || z.k < 1) && stormOver(z, cam.x, cam.z);
    const d = districtAt(cam.x, cam.z);
    const inSoon = !inStorm && !!((z.soon >> d) & 1);
    // Proximity to nearest active storm wall segment
    let minD = 9999;
    let nearX = cam.x;
    let nearZ = cam.z;
    for (const s of this.activeSegs) {
      const dx = s.bx - s.ax; const dz = s.bz - s.az;
      const len2 = dx * dx + dz * dz;
      const u = len2 > 0 ? Math.max(0, Math.min(1, ((cam.x - s.ax) * dx + (cam.z - s.az) * dz) / len2)) : 0;
      const px = s.ax + dx * u; const pz = s.az + dz * u;
      const dd = Math.hypot(cam.x - px, cam.z - pz);
      if (dd < minD) { minD = dd; nearX = px; nearZ = pz; }
    }
    const wantFront = inStorm ? 1 : this.activeSegs.length ? Math.max(0, 1 - minD / 72) : 0;
    const warnDur = ROUNDS[Math.min(z.phase, ROUNDS.length - 1)]?.warn ?? 40;
    const soonProg = z.soon ? Math.max(0, Math.min(1, 1 - z.t / Math.max(1, warnDur))) : 0;
    const wantApproach = inSoon ? 0.2 + soonProg * 0.8 : 0;

    this.under += ((inStorm ? 1 : 0) - this.under) * Math.min(1, dt * 1.4);
    this.front += (wantFront - this.front) * Math.min(1, dt * 1.8);
    this.approach += (wantApproach - this.approach) * Math.min(1, dt * 1.5);
    if (this.activeSegs.length) this.stormYaw = Math.atan2(nearX - cam.x, nearZ - cam.z);
    else if (z.soon) {
      const sd = DISTRICTS.find((q, i) => (z.soon >> i) & 1 && !q.sea);
      if (sd) this.stormYaw = Math.atan2(sd.x - cam.x, sd.z - cam.z);
    }

    // Discreet safe-direction point when player stands inside an announced or closed district
    if (inStorm || inSoon) {
      if (z.k < 1) this.safeDir = { x: z.x, z: z.z, dist: Math.hypot(z.x - cam.x, z.z - cam.z) };
      else {
        let bestD = 1e9;
        let bx = cam.x; let bz = cam.z;
        for (let i = 0; i < DISTRICTS.length; i++) {
          if (DISTRICTS[i].sea || ((z.shut >> i) & 1) || ((z.soon >> i) & 1)) continue;
          const dd = Math.hypot(DISTRICTS[i].x - cam.x, DISTRICTS[i].z - cam.z);
          if (dd < bestD) { bestD = dd; bx = DISTRICTS[i].x; bz = DISTRICTS[i].z; }
        }
        this.safeDir = bestD < 1e8 ? { x: bx, z: bz, dist: bestD } : null;
      }
    } else this.safeDir = null;

    this.wallU.uT.value = t;
    this.wallU.uCam.value.copy(cam);
    this.wallU.uHaze.value.copy(haze);
    this.wallU.uIn.value = this.under;
    this.wallU.uWind.value = wind;
    this.wallU.uFlash.value = flash;

    this.soonU.uT.value = t;
    this.soonU.uCam.value.copy(cam);
    this.soonU.uHaze.value.copy(haze);
    this.soonU.uAmt.value = Math.max(soonProg, this.approach * 0.85);
    this.soonU.uFlash.value = flash;
  }

  dispose() {
    this.wallMesh.geometry.dispose();
    (this.wallMesh.material as THREE.Material).dispose();
    this.soonMesh.geometry.dispose();
    (this.soonMesh.material as THREE.Material).dispose();
  }
}
export const districtName = (x: number, z: number) => DISTRICTS[districtAt(x, z)].name;
