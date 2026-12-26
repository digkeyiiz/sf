// Soft contact shadows: a sun shadow alone leaves people, vehicles and loot floating wherever they stand in shade or under a roof.
import * as THREE from 'three';

const MAX = 160;
const VERT = /* glsl */ `
attribute vec2 aK; varying vec2 vP; varying vec2 vK;
void main(){ vP = position.xz * 2.0; vK = aK; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`;
// k.x: how dark, k.y: 0 = round, 1 = a rounded box
const FRAG = /* glsl */ `
varying vec2 vP; varying vec2 vK;
void main(){
  vec2 a = abs(vP); float round_ = length(a), box = length(max(a - 0.55, 0.0)) / 0.45 * 0.55 + 0.45 * max(a.x, a.y);
  float d = mix(round_, box, vK.y); float s = 1.0 - smoothstep(0.0, 1.0, d); s *= s * (1.6 - 0.6 * s);
  float v = 1.0 - vK.x * clamp(s, 0.0, 1.0); if (v > 0.995) discard;
  gl_FragColor = vec4(vec3(v), 1.0);
}`;

/** Rebuilt every frame from whoever is near: `begin`, any number of `add`, `end`. */
export class ContactShadows {
  readonly mesh: THREE.InstancedMesh;
  private k: THREE.InstancedBufferAttribute;
  private n = 0;
  private x = new THREE.Vector3();
  private y = new THREE.Vector3();
  private z = new THREE.Vector3();
  private m = new THREE.Matrix4();
  /** `strength` is lower where screen-space occlusion already does part of the work. */
  constructor(private strength: number) {
    const g = new THREE.PlaneGeometry(1, 1);
    g.rotateX(-Math.PI / 2);
    this.k = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2);
    this.k.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aK', this.k);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    mat.blending = THREE.CustomBlending;
    mat.blendSrc = THREE.DstColorFactor;
    mat.blendDst = THREE.ZeroFactor;
    mat.blendSrcAlpha = THREE.ZeroFactor;
    mat.blendDstAlpha = THREE.OneFactor;
    this.mesh = new THREE.InstancedMesh(g, mat, MAX);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1; // the first of the see-through things, before water and smoke
    this.mesh.count = 0;
  }
  begin() {
    this.n = 0;
  }
  /** `sx`, `sz`: half sizes across and along; (nx, nz): horizontal part of the ground normal. */
  add(x: number, y: number, z: number, yaw: number, sx: number, sz: number, dark: number, box = 0, nx = 0, nz = 0) {
    if (this.n >= MAX || dark < 0.02) return;
    const up = this.y.set(nx, Math.sqrt(Math.max(0.05, 1 - nx * nx - nz * nz)), nz);
    const ax = this.x.set(Math.cos(yaw), 0, -Math.sin(yaw));
    ax.addScaledVector(up, -ax.dot(up)).normalize();
    const az = this.z.crossVectors(ax, up);
    this.m.makeBasis(ax.multiplyScalar(sx * 2), up, az.multiplyScalar(sz * 2));
    this.m.setPosition(x + nx * 0.02, y + 0.022, z + nz * 0.02);
    this.mesh.setMatrixAt(this.n, this.m);
    this.k.setXY(this.n++, dark * this.strength, box);
  }
  end() {
    this.mesh.count = this.n;
    this.mesh.visible = this.n > 0;
    if (!this.n) return;
    this.mesh.instanceMatrix.clearUpdateRanges();
    this.mesh.instanceMatrix.addUpdateRange(0, this.n * 16);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.k.clearUpdateRanges();
    this.k.addUpdateRange(0, this.n * 2);
    this.k.needsUpdate = true;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.mesh.removeFromParent();
  }
}
