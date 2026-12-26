/** Shared GLSL helpers for the open-world materials. */
export const HEIGHT_GLSL = /* glsl */ `
uniform highp sampler2D uHeight;
float brHeight(vec2 xz){
  vec2 g = clamp((xz + 1024.0) * 0.5, vec2(0.0), vec2(1023.999));
  ivec2 i = ivec2(g); vec2 f = g - vec2(i);
  float a = texelFetch(uHeight, i, 0).r, b = texelFetch(uHeight, i + ivec2(1,0), 0).r;
  float c = texelFetch(uHeight, i + ivec2(0,1), 0).r, d = texelFetch(uHeight, i + ivec2(1,1), 0).r;
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}`;

export const SKY_GLSL = /* glsl */ `
uniform sampler2D uSky; uniform vec3 uSunDir; uniform float uSkyYaw; uniform vec3 uSkyTint; uniform float uOver; uniform float uDim;
const float SUN_TEX_EL = 0.1273;
vec3 brSky(vec3 d){
  float el = asin(clamp(d.y, -1.0, 1.0));
  const float sunEl = 0.225; // where the sun glow is displayed
  float e = max(el, 0.002);
  e = e < sunEl ? e * (SUN_TEX_EL / sunEl) : SUN_TEX_EL + (e - sunEl) * ((1.5708 - SUN_TEX_EL) / (1.5708 - sunEl));
  float az = atan(d.x, -d.z);
  vec2 uv = vec2(fract((az + uSkyYaw) / 6.2831853), clamp(e / 1.5708, 0.002, 0.998));
  vec3 c = textureLod(uSky, uv, 0.0).rgb; c *= c; c = c / max(vec3(1.0) - c, 0.03); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, 1.28), 0.0) * 0.52 * uSkyTint;
  if (uOver > 0.0) { vec3 deck = mix(vec3(0.37, 0.41, 0.455), vec3(0.23, 0.265, 0.31), smoothstep(0.0, 0.8, max(d.y, 0.0))) * (0.72 + 0.5 * min(l, 1.0)); c = mix(c, deck, uOver); }
  if (uDim < 0.5) { l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l) * vec3(0.80, 0.93, 1.16), c, 0.30) / (1.0 + 0.62 * l); } // lit by the moon: pale, never glaring
  return c * uDim;
}`;

export const HASH_GLSL = /* glsl */ `
float brHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 brHash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
`;
