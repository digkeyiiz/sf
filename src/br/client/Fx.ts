import * as THREE from 'three';

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; max: number; s0: number; s1: number; r: number; g: number; b: number; a: number; add: number; kind: number; rot: number; spin: number; grav: number; drag: number; gy: number; cell: number; cam?: number }

/** Particle kinds. Smoke, chips and spray are lit by sun and sky; for fire `r` is the heat. */
export const FX = { smoke: 0, spark: 1, flash: 2, chip: 3, fire: 4, spray: 5 } as const;
const CELLS = [0, 3, 4, 5, 6, 7];

/** 4 x 2 cells: three smoke billows, glow, flash star, chip, fire, dirt spray. RG = surface tilt, B = detail or heat, A = density. */
function atlas(): THREE.DataTexture {
  const C = 160;
  const W = C * 4;
  const H = C * 2;
  const d = new Uint8Array(W * H * 4);
  const hash = (x: number, y: number) => {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const noise = (x: number, y: number) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const u = x - i;
    const v = y - j;
    const a = u * u * (3 - 2 * u);
    const b = v * v * (3 - 2 * v);
    return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
  };
  const fbm = (x: number, y: number, n = 5) => {
    let s = 0;
    let k = 0.5;
    for (let o = 0; o < n; o++, k *= 0.5, x = x * 2.03 + 11.3, y = y * 2.03 + 7.7) s += noise(x, y) * k;
    return s / (1 - 0.5 ** n);
  };
  const st = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  // returns [density, height or heat]
  const shape = (cell: number, x: number, y: number): [number, number] => {
    const r = Math.hypot(x, y);
    const an = Math.atan2(y, x);
    const edge = st(1, 0.78, r);
    if (cell < 3) {
      // billows: a few overlapping lumps, broken up by noise
      const s = cell * 19.7;
      let h = 0;
      for (let k = 0; k < 6; k++) {
        const a = hash(k, s) * 6.28;
        const q = hash(s, k + 3) * 0.42;
        const lump = 1 - Math.hypot(x - Math.cos(a) * q, y - Math.sin(a) * q) / (0.42 + hash(k + 9, s) * 0.22);
        h = Math.max(h, lump);
      }
      const n = fbm(x * 2.6 + s, y * 2.6 - s);
      return [st(0.02, 0.62, h * 1.05 + (n - 0.5) * 0.95) * edge, h * 0.75 + n * 0.8];
    }
    if (cell === 3) return [Math.exp(-r * r * 7) * edge, 1];
    if (cell === 4) {
      let v = Math.exp(-r * 7) * 1.5;
      for (let k = 0; k < 7; k++) {
        const a = k * 0.8976 + hash(k, 5) * 0.5;
        const w = Math.atan2(Math.sin(an - a), Math.cos(an - a));
        v += Math.exp(-((w * r * 13) ** 2)) * st(0.45 + hash(k, 8) * 0.5, 0, r) * 0.9;
      }
      return [Math.min(1, v) * edge, 1];
    }
    if (cell === 5) return [r < 0.55 + 0.16 * Math.sin(an * 3 + 1) + 0.09 * Math.sin(an * 5) ? 1 : 0, 0.5 + x * 0.3 + y * 0.3];
    if (cell === 6) {
      const n = fbm(x * 2.4 + 31, y * 2.4 - 9);
      const f = Math.abs(fbm(x * 3.1 - 4, y * 3.1 + 17) - 0.5) * 2;
      const q = 1 - r + (n - 0.5) * 1.15;
      return [st(0.08, 0.5, q) * edge, Math.min(1, Math.max(0, q * 0.95 + 0.25 - f * 0.55))];
    }
    // spray: a fan of clods thrown up from the bottom edge
    const v = (y + 1) / 2;
    const w = 0.10 + 0.62 * v ** 0.8;
    const u = x / w;
    const n = fbm(u * 5.5 + 50, v * 1.7 + 3, 5);
    const lump = fbm(x * 5 + 9, y * 5 - 2, 4);
    return [st(1, 0.1, Math.abs(u)) * st(0, 0.1, v) * st(1.0, 0.15, v + (n - 0.5) * 1.3) * st(0.40, 0.72, n * 0.75 + lump * 0.35 + (1 - v) * 0.12), n];
  };
  for (let cell = 0; cell < 8; cell++) {
    const ox = (cell % 4) * C;
    const oy = (cell >> 2) * C;
    const D = new Float32Array(C * C);
    const E = new Float32Array(C * C);
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) [D[j * C + i], E[j * C + i]] = shape(cell, ((i + 0.5) / C) * 2 - 1, ((j + 0.5) / C) * 2 - 1);
    const at = (i: number, j: number) => E[Math.min(C - 1, Math.max(0, j)) * C + Math.min(C - 1, Math.max(0, i))];
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      const o = ((oy + j) * W + ox + i) * 4;
      const x = ((i + 0.5) / C) * 2 - 1;
      const y = ((j + 0.5) / C) * 2 - 1;
      const nx = x * 0.55 - (at(i + 2, j) - at(i - 2, j)) * 4.2;
      const ny = y * 0.55 - (at(i, j + 2) - at(i, j - 2)) * 4.2;
      const l = Math.max(1, Math.hypot(nx, ny) / 0.96);
      d[o] = 127.5 + (nx / l) * 127.5;
      d[o + 1] = 127.5 + (ny / l) * 127.5;
      d[o + 2] = Math.min(1, Math.max(0, E[j * C + i])) * 255;
      d[o + 3] = Math.min(1, Math.max(0, D[j * C + i])) * 255;
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** Dark, ragged burn mark. */
function scorchTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  let sd = 11;
  const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const a = R() * 6.28;
    const r = R() ** 0.7 * 40;
    const s = 6 + R() * 20 * (1 - r / 64);
    const x = 64 + Math.cos(a) * r;
    const y = 64 + Math.sin(a) * r;
    const q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, 'rgba(10,8,6,.22)');
    q.addColorStop(1, 'rgba(10,8,6,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  }
  g.strokeStyle = 'rgba(12,10,8,.28)';
  for (let i = 0; i < 26; i++) {
    const a = R() * 6.28;
    g.lineWidth = 1 + R() * 3;
    g.beginPath();
    g.moveTo(64 + Math.cos(a) * 18, 64 + Math.sin(a) * 18);
    g.lineTo(64 + Math.cos(a) * (36 + R() * 24), 64 + Math.sin(a) * (36 + R() * 24));
    g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

/** One tongue of burning gas along +Z: white root, orange tip, ragged edge. */
function jetTexture() {
  const W = 128;
  const H = 64;
  const d = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W;
    const v = Math.abs((j + 0.5) / H * 2 - 1);
    const w = 0.16 + 0.62 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5) * (1 - u) ** 0.7;
    const rag = 0.16 * Math.sin(u * 23 + 1.3) * u + 0.1 * Math.sin(u * 51 + j * 0.31) * u;
    const a = Math.max(0, 1 - v / Math.max(0.02, w + rag * w)) ** 1.2 * Math.min(1, u * 14) * (1 - u) ** 0.55;
    const heat = Math.min(1, a * 1.9) * (1 - u * 0.55);
    d.set([255 * Math.min(1, 0.35 + heat * 1.2), 255 * Math.min(1, heat * 0.95), 255 * Math.min(1, heat * heat * 0.75), 255 * Math.min(1, a * 1.7)], (j * W + i) * 4);
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
/** How a weapon breathes fire: length and width of the main tongue, side jets of its brake, gas. */
export interface Blast { len: number; wide: number; side: number; gas: number; light: number }
interface Shot { x: number; y: number; z: number; ox: number; oy: number; oz: number; dx: number; dy: number; dz: number; v: number; t: number; T: number; r: number }
interface Case { x: number; y: number; z: number; vx: number; vy: number; vz: number; q: THREE.Quaternion; ax: THREE.Vector3; w: number; t: number; gy: number; rest: boolean; k: number; loud: boolean }
const NCASE = 60;
const NJET = 40;
const MAXP = 900;
const ZP = new THREE.Vector3(0, 0, 1);
const UPV = new THREE.Vector3(0, 1, 0);
const V1 = new THREE.Vector3();
const V2 = new THREE.Vector3();
const V3 = new THREE.Vector3();
export class Fx {
  group = new THREE.Group();
  private list: P[] = [];
  private mesh: THREE.Mesh;
  private aPos: THREE.InstancedBufferAttribute;
  private aCol: THREE.InstancedBufferAttribute;
  private aMis: THREE.InstancedBufferAttribute;
  private aGnd: THREE.InstancedBufferAttribute;
  private lit = { uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: new THREE.Color(0.95, 0.85, 0.7) }, uAmbK: { value: new THREE.Color(0.42, 0.47, 0.54) } };
  private scorch: THREE.InstancedMesh;
  private sn = 0;
  private tracers: Shot[] = [];
  private jets: Array<{ m: THREE.Matrix4; t: number }> = [];
  private jMesh: THREE.InstancedMesh;
  private cases: Case[] = [];
  private cMesh: THREE.InstancedMesh;
  /** called when a spent case first touches the ground */
  onCase: ((x: number, y: number, z: number, big: boolean) => void) | null = null;
  /** How far the asphalt lies above the ground a round is stopped by; marks have to go on top of it. */
  skin: ((x: number, y: number, z: number) => number) | null = null;
  private tMesh: THREE.InstancedMesh;
  private decal: THREE.InstancedMesh;
  private blood: THREE.InstancedMesh;
  private bn = 0;
  private dn = 0;
  light: THREE.PointLight | null = null;
  private lightT = 0;
  shake = 0;

  constructor(lights: boolean) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.aPos = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4);
    this.aMis = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4);
    this.aGnd = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 2), 2);
    for (const a of [this.aPos, this.aCol, this.aMis, this.aGnd]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iP', this.aPos);
    g.setAttribute('iC', this.aCol);
    g.setAttribute('iM', this.aMis);
    g.setAttribute('iG', this.aGnd);
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: { t: { value: atlas() }, ...this.lit },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      // iM: kind, rotation, additive share, age 0..1   iG: ground height, atlas cell
      vertexShader: `attribute vec4 iP; attribute vec4 iC; attribute vec4 iM; attribute vec2 iG; uniform vec3 uSunV; varying vec2 vU; varying vec4 vC; varying vec2 vR; varying float vA; varying float vK; varying float vT; varying float vCell; varying float vH; varying vec3 vL;
        void main(){ float c = cos(iM.y), s = sin(iM.y); vec2 p = mat2(c, s, -s, c) * position.xy * iP.w; vec4 mv = viewMatrix * vec4(iP.xyz, 1.0); mv.xy += p; mv.z += iP.w * 0.35;
          vU = position.xy + 0.5; vC = iC; vA = iM.z; vK = iM.x; vT = iM.w; vCell = iG.y; vR = vec2(c, s); vC.a *= smoothstep(0.15, 0.7, -mv.z);
          float wy = iP.y + viewMatrix[1][0] * p.x + viewMatrix[1][1] * p.y; vH = iG.x < -900.0 ? 1.0 : (wy - iG.x) / max(0.35, iP.w * 0.30);
          vL = normalize((viewMatrix * vec4(uSunV, 0.0)).xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D t; uniform vec3 uSunK; uniform vec3 uAmbK; varying vec2 vU; varying vec4 vC; varying vec2 vR; varying float vA; varying float vK; varying float vT; varying float vCell; varying float vH; varying vec3 vL;
        void main(){ vec2 cell = vec2(mod(vCell, 4.0), floor(vCell / 4.0 + 0.01)); vec4 c = texture2D(t, (cell + clamp(vU, 0.012, 0.988)) / vec2(4.0, 2.0)); float a = c.a; vec3 col = vC.rgb;
          if (vK < 0.5 || vK > 4.5) {
            // billows thin out from the edges inwards as they age
            a = smoothstep(vT * 0.55, vT * 0.55 + 0.6, a) * (vK < 0.5 ? 1.0 : 0.95);
            // and every puff fades toward its rim, or thin smoke in front of the sky looks cut out of paper
            if (vK < 0.5) a *= 1.0 - smoothstep(mix(0.5, 0.12, vT), 1.0, length(vU - 0.5) * 2.0);
            vec2 q = c.rg * 2.0 - 1.0; vec3 n = vec3(q.x * vR.x - q.y * vR.y, q.x * vR.y + q.y * vR.x, 0.0); n.z = sqrt(max(0.05, 1.0 - dot(n.xy, n.xy)));
            float d = dot(n, vL) * 0.5 + 0.5; col *= (uAmbK * (0.72 + 0.28 * n.y) + uSunK * (d * d * 1.05 + 0.25 * pow(max(-vL.z, 0.0), 4.0) * (1.0 - a))) * (0.62 + 0.62 * c.b);
          } else if (vK > 3.5) { float h = c.b * vC.r; col = vec3(11.0, 4.6, 1.1) * h * h * h + vec3(2.6, 0.55, 0.06) * h; a = smoothstep(vT * 0.5, vT * 0.5 + 0.4, a); }
          else if (vK > 2.5) col *= uAmbK + uSunK * 0.7 * c.b;
          a *= vC.a * clamp(vH, 0.0, 1.0); if (a < 0.004) discard; gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // coverage goes in after the film curve, otherwise thin smoke turns white on the low tier
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - vA)); }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 20;
    const tg = new THREE.CylinderGeometry(1, 0.35, 1, 6, 1, true);
    tg.rotateX(Math.PI / 2);
    this.tMesh = new THREE.InstancedMesh(tg, new THREE.MeshBasicMaterial({ color: new THREE.Color(7.5, 4.4, 1.7), toneMapped: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }), 64);
    // three crossed blades, one unit long
    const jg = new THREE.BufferGeometry();
    const jp: number[] = [];
    const ju: number[] = [];
    const ji: number[] = [];
    for (let b = 0; b < 3; b++) {
      const cx = Math.cos((b * Math.PI) / 3) * 0.5;
      const cy = Math.sin((b * Math.PI) / 3) * 0.5;
      jp.push(-cx, -cy, 0, cx, cy, 0, cx, cy, 1, -cx, -cy, 1);
      ju.push(0, 0, 0, 1, 1, 1, 1, 0);
      ji.push(b * 4, b * 4 + 1, b * 4 + 2, b * 4, b * 4 + 2, b * 4 + 3);
    }
    jg.setAttribute('position', new THREE.Float32BufferAttribute(jp, 3));
    jg.setAttribute('uv', new THREE.Float32BufferAttribute(ju, 2));
    jg.setIndex(ji);
    this.jMesh = new THREE.InstancedMesh(jg, new THREE.MeshBasicMaterial({ map: jetTexture(), color: new THREE.Color(7, 5.4, 3.4), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), NJET);
    this.jMesh.count = 0;
    this.jMesh.frustumCulled = false;
    this.jMesh.renderOrder = 21;
    const cg = new THREE.LatheGeometry([[0, -1], [1, -1], [1, -0.86], [0.84, -0.8], [0.98, -0.72], [0.96, 0.55], [0.62, 0.72], [0.62, 1], [0.5, 1]].map(([r, y]) => new THREE.Vector2(r * 0.0062, y * 0.023)), 9);
    this.cMesh = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0xb98a3c, metalness: 0.9, roughness: 0.32 }), NCASE);
    this.cMesh.count = 0;
    this.cMesh.frustumCulled = false;
    this.tMesh.count = 0;
    this.tMesh.frustumCulled = false;
    const dc = document.createElement('canvas');
    dc.width = dc.height = 64;
    const dg = dc.getContext('2d')!;
    const q = dg.createRadialGradient(32, 32, 2, 32, 32, 30);
    q.addColorStop(0, 'rgba(8,7,6,1)');
    q.addColorStop(0.28, 'rgba(18,16,14,.95)');
    q.addColorStop(0.45, 'rgba(90,84,76,.55)');
    q.addColorStop(1, 'rgba(90,84,76,0)');
    dg.fillStyle = q;
    dg.fillRect(0, 0, 64, 64);
    this.decal = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dc), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, color: 0x8a8a8a }), 160);
    this.decal.count = 0;
    this.decal.frustumCulled = false;
    this.decal.renderOrder = 7; // on top of roads, which come at 5
    // drops on the ground: whoever bleeds can be followed. They tint what they lie on, so they are as dark at night as the ground is
    const bc = document.createElement('canvas');
    bc.width = bc.height = 64;
    const bg = bc.getContext('2d')!;
    bg.fillStyle = '#fff';
    for (const [x, y, r] of [[32, 33, 13], [40, 28, 8], [25, 38, 7], [14, 20, 3.2], [50, 46, 3.6], [47, 13, 2.2], [20, 53, 2.6], [57, 27, 1.8]]) {
      bg.beginPath();
      bg.arc(x, y, r, 0, 6.3);
      bg.fill();
    }
    this.blood = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), color: new THREE.Color(0.36, 0.022, 0.012), blending: THREE.MultiplyBlending, premultipliedAlpha: true, toneMapped: false, fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 140);
    this.blood.count = 0;
    this.blood.frustumCulled = false;
    this.blood.renderOrder = 7;
    const sg = new THREE.PlaneGeometry(1, 1);
    this.scorch = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ map: scorchTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }), 24);
    this.scorch.count = 0;
    this.scorch.frustumCulled = false;
    this.scorch.renderOrder = 6;
    this.group.add(this.mesh, this.tMesh, this.jMesh, this.cMesh, this.decal, this.blood, this.scorch);
    if (lights) {
      this.light = new THREE.PointLight(0xffb060, 0, 16, 1.6);
      this.group.add(this.light);
    }
  }

  /** Sun direction and strength, sky light: called when the weather is known. */
  setLight(dir: THREE.Vector3, sun: THREE.Color, sunK: number, over: number) {
    this.lit.uSunV.value.copy(dir);
    this.lit.uSunK.value.copy(sun).multiplyScalar(sunK);
    this.lit.uAmbK.value.setRGB(0.42 + 0.02 * over, 0.47 - 0.02 * over, 0.54 - 0.06 * over);
  }
  emit(p: Partial<P>) {
    if (this.list.length >= MAXP) this.list.shift();
    const kind = p.kind ?? 0;
    this.list.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s0: 0.1, s1: 0.3, r: 1, g: 1, b: 1, a: 1, add: 0, kind, rot: Math.random() * 6.28, spin: 0, grav: 0, drag: 1, gy: -1000, cell: kind === 0 ? Math.floor(Math.random() * 3) : CELLS[kind], ...p });
  }
  /** Lit materials that need the scene's shadow set-up. */
  get lits() {
    return [this.cMesh.material as THREE.Material];
  }
  private heat = 0;
  /** Muzzle blast. `far` widens it so a shot across the valley still shows as a spark. */
  blast(p: THREE.Vector3, dx: number, dy: number, dz: number, b: Blast, own = false, far = 1, dim = 1) {
    const R = Math.random;
    const f = V1.set(dx, dy, dz);
    const jet = (ax: THREE.Vector3, len: number, wide: number) => {
      if (this.jets.length >= NJET) this.jets.shift();
      const q = new THREE.Quaternion().setFromUnitVectors(ZP, ax).multiply(new THREE.Quaternion().setFromAxisAngle(ZP, R() * 6.28));
      this.jets.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(wide * far, wide * far, len * far)), t: 0 });
    };
    if (b.len > 0) {
      jet(f, b.len * (0.75 + R() * 0.5) * dim, b.wide * (0.8 + R() * 0.4) * dim);
      if (R() < 0.7) jet(V2.set(f.x + (R() - 0.5) * 0.3, f.y + (R() - 0.5) * 0.3, f.z + (R() - 0.5) * 0.3).normalize(), b.len * 0.55 * dim, b.wide * 0.8 * dim);
      const rt = V3.crossVectors(f, UPV).normalize();
      if (b.side) for (const s of [-1, 1]) jet(V2.copy(rt).multiplyScalar(s).addScaledVector(f, 0.35).addScaledVector(UPV, (R() - 0.3) * 0.4).normalize(), b.side * (0.7 + R() * 0.5) * dim, b.side * 0.55 * dim);
      this.emit({ x: p.x + dx * 0.05, y: p.y + dy * 0.05, z: p.z + dz * 0.05, max: 0.045, s0: 1.7 * b.wide * far * dim, s1: 2.4 * b.wide * far * dim, r: 2.6, g: 1.35, b: 0.5, a: 0.5, add: 1, kind: FX.spark });
      if (!own || dim > 0.6) for (let i = 0; i < 2 + b.len * 5; i++) this.emit({ x: p.x, y: p.y, z: p.z, vx: dx * (14 + R() * 16) + (R() - 0.5) * 8, vy: dy * 20 + (R() - 0.5) * 8, vz: dz * (14 + R() * 16) + (R() - 0.5) * 8, max: 0.05 + R() * 0.1, s0: 0.022, s1: 0.008, r: 8, g: 4.6, b: 1.6, a: 1, add: 1, kind: FX.spark, drag: 7 });
    }
    // powder gas: thrown forward, stops dead in the air and drifts up
    this.heat = own ? Math.min(1, this.heat + 0.16) : this.heat;
    const n = own ? 1 : 2;
    for (let i = 0; i < n; i++) this.emit({ x: p.x + dx * 0.1, y: p.y + dy * 0.1, z: p.z + dz * 0.1, vx: dx * (3.5 + R() * 4) + (R() - 0.5), vy: dy * 4 + 0.3 + (R() - 0.5) * 0.6, vz: dz * (3.5 + R() * 4) + (R() - 0.5), max: 0.5 + R() * 0.5, s0: 0.08, s1: (0.5 + R() * 0.4) * (0.7 + b.gas), r: 0.7, g: 0.7, b: 0.71, a: (own ? 0.13 : 0.24) * b.gas, drag: 6.5, spin: 1, grav: -0.25 });
    if (this.light && b.light > 0) {
      this.light.position.set(p.x + dx * 0.3, p.y + dy * 0.3, p.z + dz * 0.3);
      this.light.intensity = 30 * b.light * (0.8 + R() * 0.4);
      this.lightT = 0.045;
    }
  }
  /** Wisp from a barrel that has just been fired a lot. */
  wisp(p: THREE.Vector3, dt: number) {
    this.heat = Math.max(0, this.heat - dt * 0.35);
    if (this.heat < 0.3 || Math.random() > dt * 26) return;
    this.emit({ x: p.x, y: p.y, z: p.z, vx: (Math.random() - 0.5) * 0.1, vy: 0.35, vz: (Math.random() - 0.5) * 0.1, max: 0.9, s0: 0.015, s1: 0.16, r: 0.72, g: 0.72, b: 0.74, a: 0.16 * this.heat, drag: 1, spin: 0.8, grav: -0.3 });
  }
  /** Spent case thrown from the port; k is its size against a rifle round. */
  brass(p: THREE.Vector3, vx: number, vy: number, vz: number, gy: number, k: number, loud: boolean) {
    if (this.cases.length >= NCASE) this.cases.shift();
    const R = Math.random;
    this.cases.push({ x: p.x, y: p.y, z: p.z, vx: vx * (0.8 + R() * 0.4), vy: vy * (0.8 + R() * 0.5), vz: vz * (0.8 + R() * 0.4), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)), ax: new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), w: 18 + R() * 22, t: 0, gy, rest: false, k, loud });
  }
  /**
   * A round in flight. It leaves the barrel at `from` and settles onto the real path, which starts at the eye (o)
   * and falls with gravity, so what is seen is what hits. T is the time of flight.
   */
  tracer(from: { x: number; y: number; z: number }, o: { x: number; y: number; z: number }, dx: number, dy: number, dz: number, v: number, T: number, r = 1) {
    if (this.tracers.length > 60 || T * v < 5) return;
    this.tracers.push({ x: o.x, y: o.y, z: o.z, ox: from.x - o.x, oy: from.y - o.y, oz: from.z - o.z, dx, dy, dz, v, t: Math.random() * 0.004, T, r });
  }
  impact(x: number, y: number, z: number, nx: number, ny: number, nz: number, kind: 'dirt' | 'stone' | 'wood' | 'metal' | 'blood' | 'water', mark = true) {
    const c = kind === 'dirt' ? [0.42, 0.31, 0.2] : kind === 'wood' ? [0.5, 0.37, 0.24] : kind === 'blood' ? [0.36, 0.016, 0.012] : kind === 'water' ? [0.86, 0.92, 0.95] : [0.66, 0.63, 0.58];
    const n = kind === 'blood' ? 7 : 8;
    for (let i = 0; i < n; i++) {
      const s = 1.2 + Math.random() * 3;
      this.emit({ x: x + nx * 0.04, y: y + ny * 0.04, z: z + nz * 0.04, vx: nx * s + (Math.random() - 0.5) * 2.4, vy: ny * s + Math.random() * 2, vz: nz * s + (Math.random() - 0.5) * 2.4, max: 0.35 + Math.random() * 0.4, s0: 0.03 + Math.random() * 0.04, s1: 0.015, r: c[0], g: c[1], b: c[2], a: 1, kind: FX.chip, grav: 9, drag: 0.6, spin: 9 });
    }
    // soft ground and water throw up a fan, hard surfaces only smoke
    if (ny > 0.6 && (kind === 'dirt' || kind === 'water')) for (let i = 0; i < 2; i++) {
      const h = 0.45 + Math.random() * 0.45;
      this.emit({ x, y: y + h * 0.36, z, vy: 1.1, max: 0.42 + Math.random() * 0.15, s0: h * 0.55, s1: h * 1.5, r: c[0], g: c[1], b: c[2], a: 0.8, kind: FX.spray, rot: (Math.random() - 0.5) * 0.5, drag: 3, grav: 2.2 });
    }
    for (let i = 0; i < 3; i++) this.emit({ x, y, z, vx: nx * (0.8 + i * 0.5), vy: ny * (0.8 + i * 0.5) + 0.35, vz: nz * (0.8 + i * 0.5), max: 0.6 + Math.random() * 0.5, s0: 0.12, s1: 0.7 + Math.random() * 0.5, r: c[0] * 1.15, g: c[1] * 1.15, b: c[2] * 1.15, a: kind === 'blood' ? 0.6 : 0.5, drag: 2.6, spin: 0.8 });
    if (kind === 'metal') for (let i = 0; i < 6; i++) this.emit({ x, y, z, vx: nx * 4 + (Math.random() - 0.5) * 6, vy: ny * 4 + Math.random() * 4, vz: nz * 4 + (Math.random() - 0.5) * 6, max: 0.18 + Math.random() * 0.2, s0: 0.05, s1: 0.01, r: 8, g: 4.5, b: 1.5, a: 1, add: 1, kind: 1, grav: 9 });
    if (mark && kind !== 'blood' && kind !== 'water') {
      const m = new THREE.Matrix4();
      const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(nx, ny, nz).normalize());
      const up = ny > 0.5 ? this.skin?.(x, y, z) ?? 0 : 0;
      m.compose(new THREE.Vector3(x + nx * 0.008, y + ny * 0.008 + up, z + nz * 0.008), qn, new THREE.Vector3(1, 1, 1).multiplyScalar(0.7 + Math.random() * 0.5));
      const i = this.dn++ % 160;
      this.decal.setMatrixAt(i, m);
      this.decal.count = Math.min(160, this.dn);
      this.decal.instanceMatrix.needsUpdate = true;
    }
  }
  drip(x: number, y: number, z: number) {
    const k = 0.45 + Math.random() * 0.6;
    const m = new THREE.Matrix4().makeRotationY(Math.random() * 6.3).scale(new THREE.Vector3(k, 1, k * (0.7 + Math.random() * 0.5))).setPosition(x + (Math.random() - 0.5) * 0.35, y + 0.012 + (this.skin?.(x, y, z) ?? 0), z + (Math.random() - 0.5) * 0.35);
    this.blood.setMatrixAt(this.bn++ % 140, m);
    this.blood.count = Math.min(140, this.bn);
    this.blood.instanceMatrix.needsUpdate = true;
  }
  /** `gy` is the ground below; `k` scales the whole thing. */
  explosion(x: number, y: number, z: number, camDist: number, gy = y, k = 1) {
    const R = Math.random;
    this.emit({ x, y: y + 0.6 * k, z, max: 0.09, s0: 5 * k, s1: 8 * k, r: 9, g: 6.4, b: 3.6, a: 0.9, add: 1, kind: FX.spark, gy: gy - 0.4 });
    for (let i = 0; i < 15; i++) {
      const a = R() * 6.28;
      const u = R();
      this.emit({ x, y: y + 0.35 * k, z, vx: Math.cos(a) * 6.5 * u * k, vy: (1.2 + R() * 6.5) * k, vz: Math.sin(a) * 6.5 * u * k, max: 0.32 + R() * 0.42, s0: 0.7 * k, s1: (2.0 + R() * 1.3) * k, r: 1.35, a: 0.95, add: 0.55, kind: FX.fire, drag: 4.4, spin: (R() - 0.5) * 3, gy });
    }
    // black core that the fire turns into
    for (let i = 0; i < 20; i++) {
      const a = R() * 6.28;
      const u = R();
      const l = 0.055 + R() * 0.11;
      this.emit({ x, y: y + 0.5 * k, z, vx: Math.cos(a) * 5.5 * u * k, vy: (1.8 + R() * 6.5) * k, vz: Math.sin(a) * 5.5 * u * k, max: 1.7 + R() * 2.1, s0: 0.9 * k, s1: (3.2 + R() * 2) * k, r: l * 1.12, g: l, b: l * 0.9, a: 0.82, drag: 2.3, grav: -0.35, spin: (R() - 0.5) * 0.7, gy });
    }
    // dust rolling outwards along the ground
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.28 + R() * 0.3;
      const v = (8 + R() * 5) * k;
      this.emit({ x: x + Math.cos(a) * 0.5, y: gy + 0.35, z: z + Math.sin(a) * 0.5, vx: Math.cos(a) * v, vy: 0.5 + R() * 0.8, vz: Math.sin(a) * v, max: 1.2 + R() * 1.4, s0: 0.6 * k, s1: (2.4 + R() * 1.4) * k, r: 0.56, g: 0.44, b: 0.31, a: 0.55, drag: 3.4, spin: (R() - 0.5) * 0.8, gy });
    }
    // earth thrown up
    for (let i = 0; i < 5; i++) {
      const h = (2.2 + R() * 1.8) * k;
      this.emit({ x: x + (R() - 0.5) * 0.8, y: gy + h * 0.4, z: z + (R() - 0.5) * 0.8, vy: 4.5 * k, max: 0.6 + R() * 0.3, s0: h * 0.5, s1: h * 1.5, r: 0.36, g: 0.27, b: 0.18, a: 0.95, kind: FX.spray, rot: (R() - 0.5) * 1.1, drag: 3.2, grav: 5 });
    }
    for (let i = 0; i < 34; i++) {
      const a = R() * 6.28;
      this.emit({ x, y: y + 0.2, z, vx: Math.cos(a) * 12 * R() * k, vy: (4 + R() * 11) * k, vz: Math.sin(a) * 12 * R() * k, max: 0.8 + R(), s0: 0.07 + R() * 0.1, s1: 0.04, r: 0.3, g: 0.22, b: 0.15, a: 1, kind: FX.chip, grav: 13, drag: 0.3, spin: 8 });
    }
    for (let i = 0; i < 16; i++) {
      const a = R() * 6.28;
      this.emit({ x, y: y + 0.3, z, vx: Math.cos(a) * 15 * R() * k, vy: (3 + R() * 10) * k, vz: Math.sin(a) * 15 * R() * k, max: 0.35 + R() * 0.55, s0: 0.12, s1: 0.03, r: 9, g: 4.4, b: 1.2, a: 1, add: 1, kind: FX.spark, grav: 11, drag: 0.8 });
    }
    if (this.light) {
      this.light.position.set(x, y + 1.2, z);
      this.light.intensity = 420;
      this.lightT = 0.16;
    }
    this.shake = Math.max(this.shake, Math.min(1, 14 / (camDist + 4)));
  }
  /** Burn mark on open ground. */
  burn(x: number, y: number, z: number, n: { x: number; y: number; z: number }, size: number) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(n.x, n.y, n.z).normalize());
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.random() * 6.28));
    m.compose(new THREE.Vector3(x + n.x * 0.05, y + 0.05 + (this.skin?.(x, y, z) ?? 0), z + n.z * 0.05), q, new THREE.Vector3(size, size, 1));
    this.scorch.setMatrixAt(this.sn++ % 24, m);
    this.scorch.count = Math.min(24, this.sn);
    this.scorch.instanceMatrix.needsUpdate = true;
  }
  smokePuff(x: number, y: number, z: number, c: [number, number, number] = [0.6, 0.61, 0.62], s = 1) {
    const a = Math.random() * 6.28;
    const r = Math.sqrt(Math.random()) * 0.9 * s;
    this.emit({ x: x + Math.cos(a) * r, y: y + 0.35 + Math.random() * 0.8, z: z + Math.sin(a) * r, vx: Math.cos(a) * 1.7 * s, vy: 0.35 + Math.random() * 0.6, vz: Math.sin(a) * 1.7 * s, max: 4.5 + Math.random() * 2.5, s0: 1.5 * s, s1: 6 * s, r: c[0], g: c[1], b: c[2], a: 0.86, drag: 0.9, spin: (Math.random() - 0.5) * 0.35, gy: y - 0.1 });
  }

  update(dt: number, cam?: THREE.Vector3) {
    let n = 0;
    // thick smoke only reads correctly from back to front
    if (cam && this.list.length > 8) {
      for (const p of this.list) p.cam = (p.x - cam.x) ** 2 + (p.y - cam.y) ** 2 + (p.z - cam.z) ** 2 - (p.add > 0.9 ? 4 : 0);
      this.list.sort((a, b) => b.cam! - a.cam!);
    }
    const G0 = this.aGnd.array as Float32Array;
    const P0 = this.aPos.array as Float32Array;
    const C0 = this.aCol.array as Float32Array;
    const M0 = this.aMis.array as Float32Array;
    const keep: P[] = [];
    for (const p of this.list) {
      p.life += dt;
      if (p.life >= p.max) continue;
      keep.push(p);
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vz *= k;
      p.vy = p.vy * k - p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = p.life / p.max;
      P0[n * 4] = p.x;
      P0[n * 4 + 1] = p.y;
      P0[n * 4 + 2] = p.z;
      P0[n * 4 + 3] = p.s0 + (p.s1 - p.s0) * (p.kind === 0 || p.kind === FX.fire ? Math.sqrt(t) : t);
      C0[n * 4] = p.r;
      C0[n * 4 + 1] = p.g;
      C0[n * 4 + 2] = p.b;
      C0[n * 4 + 3] = p.a * (p.kind === 0 ? Math.min(1, t * 10) * Math.min(1, (1 - t) * 2.2) : p.kind === FX.spray ? Math.min(1, (1 - t) * 2) : 1 - t * t);
      if (p.kind === FX.fire) C0[n * 4] = p.r * (1 - t * 0.85); // cools down
      M0[n * 4] = p.kind;
      M0[n * 4 + 1] = p.rot + p.spin * p.life;
      M0[n * 4 + 2] = p.add;
      M0[n * 4 + 3] = t;
      G0[n * 2] = p.gy;
      G0[n * 2 + 1] = p.cell;
      n++;
    }
    this.list = keep;
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = n;
    this.mesh.visible = n > 0;
    for (const [a, s] of [[this.aPos, 4], [this.aCol, 4], [this.aMis, 4], [this.aGnd, 2]] as const) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * s);
      a.needsUpdate = true;
    }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const f = new THREE.Vector3(0, 0, 1);
    const v = new THREE.Vector3();
    let c = 0;
    const A = new THREE.Vector3();
    const Bv = new THREE.Vector3();
    const at = (t: Shot, time: number, out: THREE.Vector3) => {
      const L = t.v * time;
      const w = Math.max(0, 1 - L / Math.min(90, t.T * t.v)); // muzzle offset fades along the first stretch
      return out.set(t.x + t.dx * L + t.ox * w, t.y + t.dy * L + t.oy * w - 4.9 * time * time, t.z + t.dz * L + t.oz * w);
    };
    this.tracers = this.tracers.filter((t) => {
      t.t += dt;
      const streak = Math.min(0.032, Math.max(0.010, dt * 0.85));
      const h = Math.min(t.T, t.t);
      const b = Math.max(0, h - streak);
      if (b >= t.T - 0.0005) return false;
      at(t, h, A);
      at(t, b, Bv);
      const L = A.distanceTo(Bv);
      if (L > 0.05) {
        v.subVectors(A, Bv).divideScalar(L);
        q.setFromUnitVectors(f, v);
        A.add(Bv).multiplyScalar(0.5);
        // never thinner than a pixel or so, never a rope up close
        // measured at its nearest point, or one coming straight in would open up like a funnel
        const dc = cam ? A.addScaledVector(v, Math.max(-L / 2, Math.min(L / 2, (cam.x - A.x) * v.x + (cam.y - A.y) * v.y + (cam.z - A.z) * v.z))).distanceTo(cam) : 20;
        const r = t.r * Math.min(0.09, 0.0018 + dc * 0.00095);
        at(t, h, A).add(at(t, b, Bv)).multiplyScalar(0.5);
        m.compose(A, q, Bv.set(r, r, L));
        this.tMesh.setMatrixAt(c++, m);
      }
      return t.t < t.T + streak;
    });
    this.tMesh.count = c;
    this.tMesh.visible = c > 0;
    if (c) this.tMesh.instanceMatrix.needsUpdate = true;
    let jn = 0;
    this.jets = this.jets.filter((j) => {
      // always seen for one frame, however slow the machine
      if (j.t > 0.034) return false;
      this.jMesh.setMatrixAt(jn++, j.m);
      j.t += dt;
      return true;
    });
    this.jMesh.count = jn;
    this.jMesh.visible = jn > 0;
    if (jn) this.jMesh.instanceMatrix.needsUpdate = true;
    let cn = 0;
    this.cases = this.cases.filter((k) => {
      k.t += dt;
      if (k.t > 7) return false;
      if (!k.rest) {
        k.vy -= 9.8 * dt;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.z += k.vz * dt;
        k.q.premultiply(q.setFromAxisAngle(k.ax, k.w * dt));
        if (k.y < k.gy + 0.006 && k.vy < 0) {
          k.y = k.gy + 0.006;
          if (k.loud) this.onCase?.(k.x, k.y, k.z, k.k > 1.4);
          k.loud = false;
          k.vy *= -0.34;
          k.vx *= 0.5;
          k.vz *= 0.5;
          k.w *= 0.5;
          if (k.vy < 0.35) {
            k.rest = true;
            k.q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, Math.random() * 6.28));
          }
        }
      }
      m.compose(A.set(k.x, k.y, k.z), k.q, Bv.setScalar(k.k * Math.min(1, (7 - k.t) * 2)));
      this.cMesh.setMatrixAt(cn++, m);
      return true;
    });
    this.cMesh.count = cn;
    this.cMesh.visible = cn > 0;
    if (cn) this.cMesh.instanceMatrix.needsUpdate = true;
    if (this.light && this.lightT > 0) {
      this.lightT -= dt;
      if (this.lightT <= 0) this.light.intensity = 0;
    }
    this.shake *= Math.exp(-5 * dt);
  }
  dispose() {
    this.group.traverse((o) => {
      const x = o as THREE.Mesh;
      x.geometry?.dispose();
      const m = x.material as THREE.MeshBasicMaterial & THREE.ShaderMaterial;
      m?.map?.dispose();
      m?.uniforms?.t?.value.dispose();
      m?.dispose?.();
    });
    this.group.removeFromParent();
  }
}
