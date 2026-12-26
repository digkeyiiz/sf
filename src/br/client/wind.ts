/**
 * One wind for everything: gusts run over the island as long fronts. The shaders of trees and grass (GUST_GLSL), the leaves
 * one hears and the banners all read the same field, so what sways is also what rustles.
 */
export const WIND_DIR: [number, number] = [0.87, 0.49];
export const GUST_GLSL = /* glsl */ `
float gustAt(vec2 p, float t){
  float a = dot(p, vec2(${WIND_DIR[0]}, ${WIND_DIR[1]}));
  float c = dot(p, vec2(-${WIND_DIR[1]}, ${WIND_DIR[0]}));
  float f = 0.5 + 0.5 * sin(a * 0.052 - t * 0.62 + sin(c * 0.031 + t * 0.11) * 1.9);
  float s = 0.5 + 0.5 * sin(a * 0.017 - t * 0.17 + c * 0.009);
  float r = 0.5 + 0.5 * sin(a * 0.21 - t * 1.9 + sin(c * 0.13) * 1.3);
  return f * f * (0.35 + 0.65 * s) * 0.82 + r * 0.18 * (0.3 + 0.7 * s);
}
`;
export function gustAt(x: number, z: number, t: number): number {
  const a = x * WIND_DIR[0] + z * WIND_DIR[1];
  const c = -x * WIND_DIR[1] + z * WIND_DIR[0];
  const f = 0.5 + 0.5 * Math.sin(a * 0.052 - t * 0.62 + Math.sin(c * 0.031 + t * 0.11) * 1.9);
  const s = 0.5 + 0.5 * Math.sin(a * 0.017 - t * 0.17 + c * 0.009);
  const r = 0.5 + 0.5 * Math.sin(a * 0.21 - t * 1.9 + Math.sin(c * 0.13) * 1.3);
  return f * f * (0.35 + 0.65 * s) * 0.82 + r * 0.18 * (0.3 + 0.7 * s);
}
