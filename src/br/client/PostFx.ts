import * as THREE from 'three';
import { BlendFunction, BloomEffect, Effect, EffectAttribute, EffectComposer, EffectPass, RenderPass, SMAAEffect, SMAAPreset, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';
// @ts-expect-error n8ao ships without type declarations
import { N8AOPostPass } from 'n8ao';
import type { BrQuality } from './quality';

const FOG = /* glsl */ `
#define BAD vec3(0.05)
uniform mat4 uInvProj; uniform mat4 uInvView; uniform vec3 uCamPos; uniform vec3 uSun; uniform vec3 uHazeC; uniform vec3 uGlow; uniform float uDensity; uniform vec4 uZone; uniform float uUnder;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec4 clip = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 v = uInvProj * clip; v /= v.w; vec3 wp = (uInvView * v).xyz;
  vec3 d = wp - uCamPos; float dist = length(d); d /= dist;
  bool sky = depth > 0.9999999;
  float H = 0.0085;
  float a = exp(-max(uCamPos.y, 0.0) * H); float k = d.y * H; float od = abs(k) < 1e-5 ? dist : (1.0 - exp(-dist * k)) / k;
  float f = sky ? 0.0 : 1.0 - exp(-max(0.0, od) * a * uDensity);
  float s = max(dot(d, uSun), 0.0);
  vec3 c = mix(uHazeC, uGlow, pow(s, 6.0) * 0.42 + pow(s, 48.0) * 0.4);
  vec3 col = mix(inputColor.rgb, c, clamp(f, 0.0, 0.94));
  // one bad pixel would otherwise spread through bloom and black out the frame
  if (!(col.r >= 0.0 && col.r < 200.0 && col.g >= 0.0 && col.g < 200.0 && col.b >= 0.0 && col.b < 200.0)) col = BAD;
  outputColor = vec4(col, 1.0);
}`;

class AerialEffect extends Effect {
  constructor(cam: THREE.PerspectiveCamera, sun: THREE.Vector3, haze: THREE.Color, glow: THREE.Color) {
    super('AerialEffect', FOG, {
      attributes: EffectAttribute.DEPTH,
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ['uInvProj', new THREE.Uniform(cam.projectionMatrixInverse)],
        ['uInvView', new THREE.Uniform(cam.matrixWorld)],
        ['uCamPos', new THREE.Uniform(cam.position)],
        ['uSun', new THREE.Uniform(sun)],
        ['uHazeC', new THREE.Uniform(haze)],
        ['uGlow', new THREE.Uniform(glow)],
        ['uDensity', new THREE.Uniform(0.00034)],
        ['uZone', new THREE.Uniform(new THREE.Vector4())],
        ['uUnder', new THREE.Uniform(0)],
      ]),
    });
  }
}

const GRADE = /* glsl */ `
uniform float uHurt; uniform float uSat; uniform float uGas;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat); 
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  c += vec3(0.010, 0.004, -0.010) * smoothstep(0.35, 1.0, l) + vec3(-0.006, 0.0, 0.010) * (1.0 - smoothstep(0.0, 0.4, l)) * smoothstep(0.0, 0.05, l); // true blacks stay neutral
  c = mix(c, vec3(l) * vec3(0.55, 0.75, 1.15), uGas * 0.35);
  float e = smoothstep(0.25, 0.85, length(uv - 0.5) * 1.25); c = mix(c, vec3(0.45, 0.02, 0.02) * (0.4 + l), e * uHurt * 0.75);
  outputColor = vec4(max(c, 0.0), inputColor.a);
}`;
class GradeEffect extends Effect {
  constructor() {
    super('GradeEffect', GRADE, { uniforms: new Map<string, THREE.Uniform>([['uHurt', new THREE.Uniform(0)], ['uSat', new THREE.Uniform(1.04)], ['uGas', new THREE.Uniform(0)]]) });
  }
}

/** What reaches the eye through glass and shock: fringing, blast blur, rain on the lens, flare, grain, plus sharpening for upscaled frames. */
export interface LensState { sharp: number; fringe: number; blur: number; focus: number; rain: number; grain: number; flash: number; sunX: number; sunY: number; sun: number }
const LENS_KEYS = ['uSharp', 'uFringe', 'uBlur', 'uFocus', 'uRain', 'uGrain', 'uFlash', 'uSunV', 'uT'] as const;
class LensEffect extends Effect {
  constructor() {
    super('LensEffect', /* glsl */ `
      uniform float uSharp; uniform float uFringe; uniform float uBlur; uniform float uFocus; uniform float uRain; uniform float uGrain; uniform float uFlash; uniform float uSunV; uniform float uT; uniform vec2 uSun; uniform vec3 uSunC;
      float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec3 S(vec2 u) { return texture2D(inputBuffer, clamp(u, vec2(0.001), vec2(0.999))).rgb; }
      // beads that swell, hold and run off; each one is a tiny upside-down lens
      vec2 bead(vec2 uv, float G, float keep, float speed) {
        vec2 q = uv * vec2(aspect, 1.0) * G; vec2 id = floor(q); vec2 f = fract(q) - 0.5;
        float n = h1(id); if (n < keep) return vec2(0.0);
        float ph = fract(uT * speed * (0.6 + n) + n * 7.0); float gen = floor(uT * speed * (0.6 + n) + n * 7.0);
        vec2 c = (vec2(h1(id + gen + 3.1), h1(id - gen + 7.7)) - 0.5) * 0.56; c.y -= smoothstep(0.55, 1.0, ph) * 0.3;
        float r = 0.2 * (0.35 + h1(id + 1.7)) * smoothstep(0.0, 0.06, ph) * smoothstep(1.0, 0.62, ph);
        vec2 d = f - c; float l = length(d * vec2(1.0, 0.86)); float m = smoothstep(r, r * 0.55, l);
        return -d * m * 2.1 / G;
      }
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec2 p = uv - 0.5; float r2 = dot(p, p); vec2 u = uv; float wet = 0.0;
        if (uRain > 0.01) { vec2 o = (bead(uv, 7.0, 0.74, 0.11) + bead(uv + 0.37, 15.0, 0.7, 0.19)) * uRain; wet = min(1.0, length(o) * 60.0); u += o; }
        vec3 c;
        float b = uBlur * (0.25 + smoothstep(0.0, 0.32, r2)) + uFocus * smoothstep(0.07, 0.30, r2);
        if (b > 0.01) {
          float j = h1(uv * resolution + fract(uT) * 60.0); vec3 a = vec3(0.0);
          for (int i = 0; i < 9; i++) { float k = (float(i) + j) / 9.0; float an = 2.39996 * float(i) + j * 6.28; vec2 ring = vec2(cos(an) / aspect, sin(an)) * sqrt(k) * 0.011; a += S(u - p * k * 0.075 * uBlur * 1.4 + ring * b); }
          c = a / 9.0;
        } else c = u == uv ? inputColor.rgb : S(u);
        if (uFringe > 0.001) { vec2 k = p * r2 * uFringe * 0.030; c.r = mix(c.r, S(u + k).r, 0.9); c.b = mix(c.b, S(u - k).b, 0.9); }
        if (uSharp > 0.0 && b < 0.2) {
          vec3 q0 = S(u + vec2(0.0, -texelSize.y)), q1 = S(u + vec2(-texelSize.x, 0.0)), q2 = S(u + vec2(texelSize.x, 0.0)), q3 = S(u + vec2(0.0, texelSize.y));
          vec3 mn = min(c, min(min(q0, q1), min(q2, q3))), mx = max(c, max(max(q0, q1), max(q2, q3)));
          vec3 w = -sqrt(clamp(min(mn, 1.0 - mx) / max(mx, vec3(1e-3)), 0.0, 1.0)) / 6.2 * uSharp;
          c = clamp(((q0 + q1 + q2 + q3) * w + c) / (1.0 + 4.0 * w), 0.0, 1.0);
        }
        if (uSunV > 0.004) {
          vec2 A = vec2(aspect, 1.0); vec2 sp = uSun; vec3 fl = vec3(0.0);
          float d0 = length((uv - sp) * A); fl += uSunC * (0.20 * exp(-d0 * 5.5) + 0.05 * exp(-abs(uv.y - sp.y) * 130.0) * exp(-abs(uv.x - sp.x) * 2.4));
          vec2 ax = 0.5 - sp;
          for (int i = 0; i < 5; i++) { float k = 0.55 + float(i) * 0.36; float R = 0.022 + 0.020 * float((i * 2) % 5); float d = length((uv - sp - ax * k) * A); float g = smoothstep(R, R * 0.82, d) * (0.45 + 0.55 * smoothstep(R * 0.3, R, d)); fl += g * mix(vec3(0.9, 0.55, 0.3), vec3(0.35, 0.65, 0.7), float(i) / 4.0) * 0.052; }
          // the flare picks up the grease and dust on the glass
          vec2 g2 = uv * A * 26.0; float dirt = smoothstep(0.80, 1.0, h1(floor(g2))) * smoothstep(0.42, 0.1, length(fract(g2) - 0.5)) ; fl += uSunC * dirt * 0.07 * exp(-d0 * 1.7);
          c += fl * uSunV * (1.0 - c * 0.55);
        }
        c += wet * 0.035;
        c = mix(c, vec3(1.0, 0.97, 0.9), uFlash);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c += (h1(floor(uv * resolution) + fract(uT * 13.7) * 311.0) - 0.5) * uGrain * (0.009 + 0.012 * smoothstep(0.02, 0.35, l) - 0.007 * l);
        outputColor = vec4(clamp(c, 0.0, 1.0), inputColor.a);
      }`, {
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, THREE.Uniform>([...LENS_KEYS.map((k) => [k, new THREE.Uniform(0)] as [string, THREE.Uniform]), ['uSun', new THREE.Uniform(new THREE.Vector2(0.5, 0.5))], ['uSunC', new THREE.Uniform(new THREE.Color(1, 0.86, 0.66))]]),
    });
  }
}

/** The same film curve and grade as the full chain, folded into every material for machines that cannot afford a pass. */
const IN_MATERIAL = /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
  vec3 c = ACESFilmicToneMapping( color );
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  c = mix( vec3( l ), c, 1.08 );
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.22 );
  c += vec3( 0.010, 0.004, -0.010 ) * smoothstep( 0.35, 1.0, l ) + vec3( -0.006, 0.0, 0.010 ) * ( 1.0 - smoothstep( 0.0, 0.4, l ) ) * smoothstep( 0.0, 0.05, l );
  return clamp( c, 0.0, 1.0 );
}`;
const NO_CURVE = 'vec3 CustomToneMapping( vec3 color ) { return color; }';

/** Ambient occlusion -> aerial perspective -> bloom, filmic tone map, grade -> SMAA. */
export class PostFx {
  composer: EffectComposer | null = null;
  private grade: GradeEffect | null = null;
  private aerial: AerialEffect | null = null;
  private aoPass: { enabled: boolean } | null = null;
  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, private cam: THREE.PerspectiveCamera, Q: BrQuality, sun: THREE.Vector3, haze: THREE.Color, glow: THREE.Color) {
    if (!Q.post) {
      const chunk = THREE.ShaderChunk as Record<string, string>;
      chunk.tonemapping_pars_fragment = chunk.tonemapping_pars_fragment.replace(NO_CURVE, IN_MATERIAL);
      renderer.toneMapping = THREE.CustomToneMapping;
      renderer.toneMappingExposure = 1.04;
      scene.fog = new THREE.FogExp2(haze.clone().multiplyScalar(0.92).getHex(), 0.00085);
      return;
    }
    renderer.toneMapping = THREE.NoToneMapping;
    const c = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0, stencilBuffer: false });
    c.addPass(new RenderPass(scene, cam));
    if (Q.ao) {
      const ao = new N8AOPostPass(scene, cam, 4, 4);
      ao.configuration.aoRadius = 1.9;
      ao.configuration.distanceFalloff = 0.8;
      ao.configuration.intensity = 2.6;
      ao.configuration.color = new THREE.Color(0, 0, 0);
      ao.configuration.gammaCorrection = false;
      ao.configuration.halfRes = Q.aoHalf;
      ao.configuration.depthAwareUpsampling = true;
      ao.setQualityMode(Q.aoHalf ? 'Performance' : 'Medium');
      c.addPass(ao);
      this.aoPass = ao;
    }
    this.aerial = new AerialEffect(cam, sun, haze, glow);
    this.grade = new GradeEffect();
    // haze goes in the same pass as the curve: one full-size copy of the frame less. Bloom then reads the frame before
    // the haze, so the guard against a bad pixel has to stand at its door as well.
    const fx: Effect[] = [this.aerial];
    if (Q.bloom) {
      const bloom = new BloomEffect({ intensity: 0.42, luminanceThreshold: 1.3, luminanceSmoothing: 0.4, mipmapBlur: true, radius: 0.72, levels: Q.tier === 'medium' ? 6 : 8 });
      const lum = bloom.luminancePass.fullscreenMaterial as THREE.ShaderMaterial;
      const read = /vec4 texel\s*=\s*texture2D\(\s*inputBuffer,\s*vUv\s*\);/;
      if (!read.test(lum.fragmentShader)) console.warn('bloom: the bright-pixel shader changed, its guard is off');
      lum.fragmentShader = lum.fragmentShader.replace(read, (t) => `${t} if (!(texel.r >= 0.0 && texel.r < 200.0 && texel.g >= 0.0 && texel.g < 200.0 && texel.b >= 0.0 && texel.b < 200.0)) texel = vec4(0.0);`);
      fx.push(bloom);
    }
    fx.push(new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), this.grade, new VignetteEffect({ darkness: 0.42, offset: 0.28 }));
    const main = new EffectPass(cam, ...fx);
    c.addPass(main);
    this.last = main;
    if (Q.smaa) {
      this.last = new EffectPass(cam, new SMAAEffect({ preset: Q.tier === 'ultra' ? SMAAPreset.HIGH : SMAAPreset.MEDIUM }));
      c.addPass(this.last);
    }
    this.lens = new LensEffect();
    this.sharp = new EffectPass(cam, this.lens);
    c.addPass(this.sharp);
    this.composer = c;
    this.always = Q.tier === 'high' || Q.tier === 'ultra';
    this.glass({ sharp: 0, fringe: 0, blur: 0, focus: 0, rain: 0, grain: 0, flash: 0, sunX: 0, sunY: 0, sun: 0 }, 0);
  }
  private open = 1;
  /** How far the eye has opened: 1 in the sun, more under trees and roofs. Works with and without the full chain. */
  expose(k: number) {
    if (Math.abs(k - this.open) < 0.002) return;
    this.open = k;
    this.renderer.toneMappingExposure = (this.composer ? 1 : 1.04) * k;
  }
  private sharp: EffectPass | null = null;
  private lens: LensEffect | null = null;
  private always = false;
  private up = false;
  private t = 0;
  /** Frames drawn below native size get sharpened. */
  setUpscaled(on: boolean) {
    this.up = on;
  }
  /** `k` is the player's setting. The pass is skipped entirely while it would change nothing. */
  glass(s: LensState, k: number, sunColor?: THREE.Color) {
    if (!this.lens || !this.sharp) return;
    const u = this.lens.uniforms;
    const base = this.always ? k : 0;
    const v = { uSharp: this.up ? 1 : 0, uFringe: s.fringe * k + base * 0.12, uBlur: s.blur * Math.min(1, k * 1.4), uFocus: s.focus * k * (this.always ? 1 : 0), uRain: s.rain * k, uGrain: s.grain * base, uFlash: s.flash * (0.4 + 0.6 * k), uSunV: s.sun * k };
    let any = false;
    for (const [n, x] of Object.entries(v)) {
      u.get(n)!.value = x;
      if (x > 0.004) any = true;
    }
    u.get('uT')!.value = this.t;
    (u.get('uSun')!.value as THREE.Vector2).set(s.sunX, s.sunY);
    if (sunColor) (u.get('uSunC')!.value as THREE.Color).copy(sunColor);
    if (this.sharp.enabled === any && this.last) return;
    this.sharp.enabled = any;
    // the last enabled pass is the one that draws to the canvas
    this.sharp.renderToScreen = any;
    if (this.last) this.last.renderToScreen = !any;
  }
  private last: EffectPass | null = null;
  /** What the scene is really drawn into: shaders have to be compiled for this, not for the canvas. */
  get target() {
    return this.composer?.inputBuffer ?? null;
  }
  set(hurt: number, gas: number) {
    if (this.grade) {
      this.grade.uniforms.get('uHurt')!.value = hurt;
      this.grade.uniforms.get('uGas')!.value = gas;
    }
  }
  setAir(density: number, sat: number) {
    if (this.aerial) this.aerial.uniforms.get('uDensity')!.value = density;
    if (this.grade) this.grade.uniforms.get('uSat')!.value = sat;
  }
  /** Last resort on slow machines. */
  dropAo() {
    if (this.aoPass) this.aoPass.enabled = false;
  }
  setSize(w: number, h: number) {
    this.composer?.setSize(w, h, false);
  }
  render(dt: number) {
    this.t = (this.t + dt) % 1000;
    if (this.composer) this.composer.render(dt);
    else this.renderer.render(this.scene, this.cam);
  }
  dispose() {
    this.composer?.dispose();
    this.scene.fog = null;
  }
}
