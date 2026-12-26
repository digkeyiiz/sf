import{Cn as e,Ht as t,Sn as n,Ut as r,ar as i,en as a,hr as o,mt as s,rn as c}from"./loader-CiJTG_1e.js";import{Rt as l}from"./Backdrop-CMWvEVel.js";var u=`
uniform highp sampler2D uHeight;
float brHeight(vec2 xz){
  vec2 g = clamp((xz + 1024.0) * 0.5, vec2(0.0), vec2(1023.999));
  ivec2 i = ivec2(g); vec2 f = g - vec2(i);
  float a = texelFetch(uHeight, i, 0).r, b = texelFetch(uHeight, i + ivec2(1,0), 0).r;
  float c = texelFetch(uHeight, i + ivec2(0,1), 0).r, d = texelFetch(uHeight, i + ivec2(1,1), 0).r;
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}`,d=`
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
}`,f=`
float brHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 brHash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
`,p=[.87,.49],m=`
float gustAt(vec2 p, float t){
  float a = dot(p, vec2(${p[0]}, ${p[1]}));
  float c = dot(p, vec2(-${p[1]}, ${p[0]}));
  float f = 0.5 + 0.5 * sin(a * 0.052 - t * 0.62 + sin(c * 0.031 + t * 0.11) * 1.9);
  float s = 0.5 + 0.5 * sin(a * 0.017 - t * 0.17 + c * 0.009);
  float r = 0.5 + 0.5 * sin(a * 0.21 - t * 1.9 + sin(c * 0.13) * 1.3);
  return f * f * (0.35 + 0.65 * s) * 0.82 + r * 0.18 * (0.3 + 0.7 * s);
}
`;function h(e,t,n){let r=e*p[0]+t*p[1],i=-e*p[1]+t*p[0],a=.5+.5*Math.sin(r*.052-n*.62+Math.sin(i*.031+n*.11)*1.9),o=.5+.5*Math.sin(r*.017-n*.17+i*.009),s=.5+.5*Math.sin(r*.21-n*1.9+Math.sin(i*.13)*1.3);return a*a*(.35+.65*o)*.82+s*.18*(.3+.7*o)}function g(e,t){let n=l,r=(e,t,r)=>b(n[e],t,r),i=e.fragmentShader,a=`vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );`;t||(i=b(i,`#include <lights_physical_pars_fragment>`,r(`lights_physical_pars_fragment`,a,`vec3 specularBRDF = vec3(0.0); if (material.roughness < 0.7) specularBRDF = ${a.slice(20)}`))),i=b(i,`#include <lights_fragment_maps>`,r(`lights_fragment_maps`,`vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`,`vec3 iblRadiance = vec3(0.0); if (material.roughness < 0.7) iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`)),e.fragmentShader=b(i,`#include <lights_fragment_end>`,`if (material.roughness < 0.7) {
#include <lights_fragment_end>
} else reflectedLight.indirectDiffuse += (irradiance + iblIrradiance) * RECIPROCAL_PI * (material.diffuseColor + 0.012);`)}function _(e,t,n,r,i=0){t&&t.setupMaterial(e);let a=e.onBeforeCompile;e.onBeforeCompile=(n,o)=>{t&&a.call(e,n,o),r(n),i&&g(n,i>1)},e.customProgramCacheKey=()=>n+(i?`m`:``)+(t?t.cascades:0)}function v(e){let t=e.getExtension(`WEBGL_provoking_vertex`);t?.provokingVertexWEBGL(t.FIRST_VERTEX_CONVENTION_WEBGL)}function y(e){return e.colorWrite=!1,e.polygonOffset=!0,e.polygonOffsetFactor=e.polygonOffsetUnits=1,e}var b=(e,t,n)=>{if(!e.includes(t))throw Error(`shader chunk missing: `+t);return e.replace(t,n)},x=`
vec3 brPerturb(vec3 N, vec3 P, vec2 uv, vec2 nxy, float s){
  vec3 q0 = dFdx(P), q1 = dFdy(P); vec2 st0 = dFdx(uv), st1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * st0.x + q0p * st1.x, B = q1p * st0.y + q0p * st1.y;
  float det = max(dot(T,T), dot(B,B)); float k = det == 0.0 ? 0.0 : inversesqrt(det);
  return normalize(T * (nxy.x * k * s) + B * (nxy.y * k * s) + N * sqrt(max(0.05, 1.0 - dot(nxy,nxy) * s * s)));
}`,S=`
vec2 brRippleRing(vec2 p, float t, float scale, float seed){
  vec2 g = p * scale; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
  float h = fract(sin(dot(id + seed, vec2(127.1, 311.7))) * 43758.5453);
  vec2 c = (vec2(fract(h * 19.37), fract(h * 41.13)) - 0.5) * 0.42;
  float age = fract(t * (1.05 + h * 0.45) + h * 7.3);
  vec2 d = f - c; float r = length(d);
  float rad = age * 0.44;
  float w = 0.045 + age * 0.035;
  float wave = sin((r - rad) * 48.0) * smoothstep(rad + w, rad, r) * smoothstep(max(0.0, rad - w * 1.4), rad, r);
  float fade = (1.0 - age) * smoothstep(0.0, 0.08, age);
  return r > 0.001 ? (d / r) * wave * fade : vec2(0.0);
}
vec2 brRipple(vec2 p, float t, float wet, float dist){
  float df = smoothstep(52.0, 10.0, dist);
  if (df <= 0.001 || wet <= 0.15) return vec2(0.0);
  return (brRippleRing(p, t, 2.35, 1.7) + brRippleRing(p + vec2(3.1, 5.7), t + 0.43, 3.8, 11.3) * 0.72) * wet * df;
}`;function C(){let n=new Uint8Array(262144),a=(e,t)=>{let n=new Float32Array(t*t),r=e;for(let e=0;e<n.length;e++)r=r*1664525+0x3c6ef35f>>>0,n[e]=r/4294967296;return n};for(let e=0;e<4;e++){let t=new Float32Array(65536),r=1,i=0;for(let n=0;n<5;n++){let o=4<<n,s=a(91+e*77+n*13,o);for(let e=0;e<256;e++)for(let n=0;n<256;n++){let i=n/256*o,a=e/256*o,c=Math.floor(i),l=Math.floor(a),u=i-c,d=a-l;u=u*u*(3-2*u),d=d*d*(3-2*d);let f=s[l%o*o+c%o],p=s[l%o*o+(c+1)%o],m=s[(l+1)%o*o+c%o],h=s[(l+1)%o*o+(c+1)%o];t[e*256+n]+=(f+(p-f)*u+(m-f)*d+(f-p-m+h)*u*d)*r}i+=r,r*=.55}for(let r=0;r<65536;r++)n[r*4+e]=Math.max(0,Math.min(255,((t[r]/i-.5)*1.9+.5)*255))}let o=new s(n,256,256,e);return o.wrapS=o.wrapT=i,o.minFilter=r,o.magFilter=t,o.generateMipmaps=!0,o.needsUpdate=!0,o}var w=`
uniform sampler2D uNoise;
vec3 brMacro(vec2 xz){
  vec3 a = texture2D(uNoise, xz / 410.0).rgb; vec3 b = texture2D(uNoise, xz / 67.0 + 0.37).rgb;
  float v = a.r * 0.6 + b.g * 0.4; float dry = smoothstep(0.42, 0.78, a.b * 0.7 + b.r * 0.3);
  vec3 t = mix(vec3(0.74, 0.80, 0.58), vec3(1.14, 0.94, 0.62), dry);
  return t * (0.66 + 0.56 * v);
}`,T=`
uniform vec3 uSunDir;
vec4 brStones(vec2 xz, float cell, float r0, float r1, float dens, float px, out float tone){
  vec2 q = xz / cell, id = floor(q), f = fract(q);
  vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453); tone = fract(h.x * 7.31 + h.z);
  if (h.z > dens) return vec4(0.0);
  float r = mix(r0, r1, h.x * h.x); vec2 c = (0.5 + (h.xy - 0.5) * (1.0 - 2.6 * r1 / cell)) * cell, p = f * cell - c;
  float a = h.y * 6.28; mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a)); vec2 e = R * p * vec2(1.0, 1.35); float ang = atan(e.y, e.x);
  float k = 1.0 + 0.16 * sin(ang * 3.0 + h.x * 9.0) + 0.08 * sin(ang * 7.0 + h.y * 20.0); float d = length(e) / (r * k);
  float fade = smoothstep(1.1, 0.35, px / r); float m = smoothstep(1.0 + px / r, 1.0 - px / r, d) * fade;
  vec2 sp = p + uSunDir.xz * r * 0.9; float sh = smoothstep(1.35, 0.6, length(R * sp * vec2(1.0, 1.35)) / r) * fade * (1.0 - m);
  return vec4(m, sh, normalize(p + 1e-5) * min(d, 1.0) * 0.85);
}`;function E(e,t,n,r=!1){let i=new c({roughness:1,metalness:0});return _(i,n,r?`br-terrainC`:`br-terrain`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
${u}
varying vec3 vWp;`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`vec4 brW = modelMatrix * vec4(position, 1.0);
      vec3 transformed = position; transformed.y = max(abs(brW.x), abs(brW.z)) > 1023.0 ? -90.0 : brHeight(brW.xz); vWp = vec3(brW.x, transformed.y, brW.z);`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray;
      uniform sampler2DArray uTC; uniform sampler2DArray uTN; uniform sampler2D uNrm; uniform sampler2D uMask; uniform float uZoneDummy; uniform sampler2D uBlock; uniform float uWet; uniform float uTime;
      varying vec3 vWp; ${w}
${S}
${r?``:T}
      vec3 brN; float brR; float brA;
      vec4 brNoiseL(vec2 u, float p){ return textureLod(uNoise, u, log2(max(p * 256.0, 1.0))); }
      struct Lay { vec3 c; vec3 n; };
      Lay brLayer(float l, vec2 xz, float sc, float far, vec2 dx, vec2 dy){
        Lay o; vec2 u = xz * sc; vec2 r = vec2(xz.y, -xz.x) * sc * 0.27 + 0.31;
        vec3 a = textureGrad(uTC, vec3(u, l), dx * sc, dy * sc).rgb;
${r?`o.c = a;`:`vec3 b = textureGrad(uTC, vec3(r, l), vec2(dx.y,-dx.x) * sc * 0.27, vec2(dy.y,-dy.x) * sc * 0.27).rgb; o.c = mix(a, b, 0.30 + 0.45 * far);`} o.n = textureGrad(uTN, vec3(u, l), dx * sc, dy * sc).rgb; return o; }`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`
      vec2 brUv = (vWp.xz + 1024.0) / 2048.0; vec2 brUt = (brUv * 1024.0 + 0.5) / 1025.0;
      vec2 nn = texture2D(uNrm, brUt).rg; vec3 gN = normalize(vec3(nn.x, sqrt(max(0.02, 1.0 - dot(nn, nn))), nn.y));
      vec4 mk = texture2D(uMask, brUt);
      vec4 ns = texture2D(uNoise, vWp.xz / 23.0); vec4 nl = texture2D(uNoise, vWp.xz / 190.0);
      float far = smoothstep(12.0, 140.0, length(vViewPosition));
      vec2 dx = dFdx(vWp.xz), dy = dFdy(vWp.xz); float px = (length(dx) + length(dy)) * 0.5;
      float nz = ns.r - 0.5;
      float wRock = smoothstep(0.80, 0.66, gN.y + nz * 0.16) + smoothstep(64.0, 92.0, vWp.y + nz * 40.0) * smoothstep(0.985, 0.90, gN.y + nz * 0.05);
      wRock = clamp(wRock, 0.0, 1.0);
      float wSand = 1.0 - smoothstep(1.7, 3.9, vWp.y + nz * 2.4);
      float wDirt = smoothstep(0.18, 0.62, mk.r + nz * 0.35);
      float town = mk.b; wDirt = max(wDirt, smoothstep(0.52, 0.98, town * 0.72 + (ns.g - 0.5) * 1.1 + (nl.r - 0.5) * 1.1) * 0.8);
      float wLeaf = smoothstep(0.38, 0.95, mk.g + (ns.b - 0.5) * 0.7) * 0.85;
      float field = smoothstep(0.35, 0.65, mk.a);
      float wEarth = clamp(smoothstep(0.52, 0.80, nl.g * 0.55 + ns.a * 0.45) * 0.9 + town * 0.45, 0.0, 1.0);
      float w[7];
      float rest = 1.0;
      w[4] = wRock; rest *= 1.0 - wRock; w[3] = wSand * rest; rest *= 1.0 - wSand;
      w[6] = wDirt * rest; rest *= 1.0 - wDirt; w[2] = wLeaf * rest; rest *= 1.0 - wLeaf;
      w[1] = wEarth * rest; w[0] = (1.0 - wEarth) * rest; w[5] = 0.0;
      vec3 col = vec3(0.0); vec3 nrmA = vec3(0.0); float tw = 0.0; float hTot = 0.0;
      vec3 macro = brMacro(vWp.xz);
      for (int i = 0; i < 7; i++) {
        if (w[i] < 0.02) continue;
        Lay L; float fl = float(i);
        if (i == 4) {
          vec3 an = abs(gN); an = pow(an, vec3(3.0)); an /= an.x + an.y + an.z;
          vec2 dyv = vec2(dFdx(vWp.y), dFdy(vWp.y));
          float sc = 0.16; L.c = vec3(0.0); L.n = vec3(0.0);
          if (an.x > 0.12) { Lay a = brLayer(4.0, vWp.zy, sc, far, vec2(dx.y, dyv.x), vec2(dy.y, dyv.y)); L.c += a.c * an.x; L.n += a.n * an.x; }
          if (an.z > 0.12) { Lay a = brLayer(4.0, vWp.xy, sc, far, vec2(dx.x, dyv.x), vec2(dy.x, dyv.y)); L.c += a.c * an.z; L.n += a.n * an.z; }
          if (an.y > 0.12) { Lay a = brLayer(4.0, vWp.xz, sc, far, dx, dy); L.c += a.c * an.y; L.n += a.n * an.y; }
          float k = step(0.12, an.x) * an.x + step(0.12, an.y) * an.y + step(0.12, an.z) * an.z; L.c /= k; L.n /= k;
          L.c *= 0.62 + 0.62 * nl.a; L.c = mix(L.c, L.c * vec3(0.72, 0.86, 0.52), smoothstep(0.6, 0.95, gN.y) * 0.65);
        } else {
          float sc = i == 3 ? 0.22 : i == 6 ? 0.30 : i == 2 ? 0.30 : 0.24;
          L = brLayer(fl, vWp.xz, sc, far, dx, dy);
          if (i == 0) L.c = mix(vec3(dot(L.c, vec3(0.3, 0.59, 0.11))), L.c, 0.86) * macro * 0.98; else if (i == 1) L.c *= mix(vec3(1.0), macro, 0.7); else if (i == 2) L.c *= 0.75 + 0.5 * nl.r;
          else if (i == 3) { float wet = 1.0 - smoothstep(0.15, 1.1, vWp.y + nz * 0.5); L.c *= mix(1.0, 0.45, wet); }
          else if (i == 6) { float gl6 = dot(L.c, vec3(0.33)); L.c = mix(vec3(gl6), L.c, 0.62) * (0.52 + 0.55 * ns.g) * mix(vec3(1.0), vec3(0.92, 0.97, 1.02), nl.b); }
          if (i < 2) { float rows = 0.5 + 0.5 * sin(vWp.x * 2.6 + sin(vWp.z * 0.05) * 2.0); L.c = mix(L.c, L.c * mix(vec3(1.42, 1.18, 0.62), vec3(0.95, 0.80, 0.50), rows * 0.6), field * 0.9); }
        }
        float h = w[i] * (0.25 + L.n.b); h *= h;
        col += L.c * h; nrmA += vec3(L.n.rg * 2.0 - 1.0, 0.0) * h * (i == 4 ? 1.5 : i == 6 ? 0.8 : 1.0); hTot += h;
      }
      col /= hTot; nrmA /= hTot;
      // the mangrove flats: grey-brown mud that never dries, laced with leaves and small channels
      float mud = (1.0 - smoothstep(0.86, 1.06, length((vWp.xz - vec2(735.0, 248.0)) / vec2(188.0, 172.0)) + (nl.r - 0.5) * 0.3 + nz * 0.06)) * (1.0 - smoothstep(1.7, 2.6, vWp.y)) * (1.0 - w[6]);
      if (mud > 0.01) { vec3 mc = mix(vec3(0.085, 0.068, 0.050), vec3(0.165, 0.135, 0.098), smoothstep(0.1, 1.2, vWp.y + nz * 0.8)) * (0.7 + 0.6 * ns.g); mc = mix(mc, vec3(0.12, 0.085, 0.035), smoothstep(0.55, 0.8, ns.b) * 0.5); col = mix(col, mc, mud); nrmA *= 1.0 - 0.45 * mud; }
      float dn = mix(1.0, 0.25, far);
      float vDist = length(vViewPosition), brTilt = 0.0;
${r?``:`      // rock: beds of different hardness lie on each other, joints cut through them, water leaves dark streaks
      if (wRock > 0.02) {
        float steep = smoothstep(0.93, 0.70, gN.y), px0 = max(length(dx), length(dy)) + abs(dFdx(vWp.y)) + abs(dFdy(vWp.y));
        float along = abs(gN.x) > abs(gN.z) ? vWp.z : vWp.x, bed = vWp.y + vWp.x * 0.13 - vWp.z * 0.08 + (nl.r - 0.5) * 9.0 + nz * 0.9;
        float b1 = brNoiseL(vec2(bed * 0.031, along * 0.0016), px0 * 0.031).r, b2 = brNoiseL(vec2(bed * 0.135, along * 0.0062), px0 * 0.135).g, b3 = brNoiseL(vec2((bed + 0.32) * 0.135, along * 0.0062), px0 * 0.135).g;
        float jn = abs(brNoiseL(vec2(along * 0.034, vWp.y * 0.0085), px0 * 0.034).b - 0.5), j2 = abs(brNoiseL(vec2(along * 0.012 + 0.4, bed * 0.055), px0 * 0.055).a - 0.5);
        float crack = max(smoothstep(0.045, 0.004, jn), smoothstep(0.030, 0.002, j2) * 0.8) * mix(0.35, 1.0, steep);
        float run = smoothstep(0.52, 0.80, brNoiseL(vec2(along * 0.11, vWp.y * 0.0065), px0 * 0.11).a) * steep;
        vec3 rk = mix(vec3(0.62, 0.56, 0.49), vec3(1.10, 1.04, 0.96), smoothstep(0.25, 0.75, b1)) * mix(0.74, 1.16, b2);
        rk *= 1.0 - 0.62 * crack; rk *= mix(vec3(1.0), vec3(0.50, 0.49, 0.47), run * 0.8);
        rk = mix(rk, rk * vec3(1.05, 1.12, 0.62), smoothstep(0.60, 0.78, brNoiseL(vWp.xz * 0.21, px0 * 0.21).b) * (1.0 - steep) * 0.6);
        col *= mix(vec3(1.0), rk, wRock); brTilt = ((b3 - b2) * 1.7 - crack * 0.25) * wRock * steep;
      }
      // seen from afar a meadow is not a carpet: tussocks and bare spots keep their grain
      float meadow = clamp(w[0] + w[1] * 0.75, 0.0, 1.0), gf = smoothstep(14.0, 60.0, vDist);
      if (meadow > 0.02) { vec2 m1 = mat2(0.80, 0.60, -0.60, 0.80) * vWp.xz, m2 = mat2(0.34, -0.94, 0.94, 0.34) * vWp.xz; float t1 = 0.5 + (brNoiseL(m1 * 0.071, px * 0.071).r - 0.5) * 0.9 + (brNoiseL(m2 * 0.113, px * 0.113).a - 0.5) * 0.9, t2 = brNoiseL(m2 * 0.023, px * 0.023).g; col *= mix(1.0, 0.52 + 0.62 * t1 + 0.36 * t2, meadow * gf * (1.0 - field * 0.5)); }`}
      // between the blades little light reaches the soil
      float gd = (1.0 - smoothstep(0.10, 0.42, mk.r)) * (1.0 - smoothstep(0.35, 0.8, mk.b + (ns.g - 0.5) * 0.6)) * smoothstep(2.4, 4.6, vWp.y + (ns.r - 0.5) * 2.4) * smoothstep(0.78, 0.88, gN.y) * (1.0 - smoothstep(66.0, 84.0, vWp.y)) * mix(0.45, 1.0, smoothstep(0.75, 0.35, nl.g * 0.55 + ns.a * 0.45));
      col *= 1.0 - (0.40 + 0.14 * field + 0.30 * (ns.g - 0.5)) * gd * (1.0 - smoothstep(26.0, 70.0, vDist));
      float bk = texture2D(uBlock, brUv).r; bk = smoothstep(0.0, 0.9, bk + (ns.r - 0.5) * 0.25); col *= 1.0 - 0.42 * bk * (1.0 - far); // rain, dust and little sky along the foot of a wall
      vec3 tN = normalize(vec3(gN.x + nrmA.x * dn * gN.y, gN.y + brTilt, gN.z + nrmA.y * dn * gN.y));
      ${r?``:`if (far < 0.5) {
        float loose = (w[6] * 0.85 + w[1] * 0.6 + w[3] * 0.18 + w[2] * 0.12) * smoothstep(0.25, 0.65, ns.a * 0.6 + nl.b * 0.4), tone;
        vec4 st = brStones(vWp.xz, 0.52, 0.022, 0.075, loose * 0.55, px, tone); vec3 sc = mix(vec3(0.15, 0.115, 0.085), vec3(0.33, 0.285, 0.23), tone) * (0.8 + 0.5 * ns.g);
        col *= 1.0 - 0.5 * st.y; col = mix(col, sc, st.x); tN = normalize(mix(tN, normalize(vec3(gN.x + st.z, gN.y * 0.7, gN.z + st.w)), st.x));
        st = brStones(vWp.xz * mat2(0.8, 0.6, -0.6, 0.8), 0.17, 0.009, 0.024, loose * 0.8, px, tone); sc = mix(vec3(0.12, 0.09, 0.065), vec3(0.36, 0.30, 0.235), tone);
        col *= 1.0 - 0.45 * st.y; col = mix(col, sc, st.x); tN = normalize(mix(tN, normalize(vec3(gN.x + st.z, gN.y * 0.7, gN.z + st.w)), st.x));
      }`}
      brN = tN; brR = mix(0.97, 0.80, w[4]); 
      float wetS = 1.0 - smoothstep(0.1, 0.9, vWp.y); brR = mix(brR, 0.35, wetS * 0.8); brR = mix(brR, 0.66 + 0.28 * ns.a, mud);
      brA = 1.0 - 0.42 * mk.g * (1.0 - w[4]);
      if (uWet > 0.0) { float pud = uWet * smoothstep(0.60, 0.74, ns.g * 0.5 + nl.b * 0.5) * smoothstep(0.985, 0.998, gN.y) * (w[6] + w[1]) * smoothstep(0.55, 0.95, uWet); col *= mix(1.0, 0.66, uWet); col *= 1.0 - pud * 0.45; brR = mix(brR, 0.62, uWet * 0.8); brR = mix(brR, 0.07, pud); brN = normalize(mix(brN, gN, pud)); if (pud > 0.02) { vec2 rp = brRipple(vWp.xz, uTime, uWet, length(vViewPosition)) * pud * 0.28; brN = normalize(vec3(brN.x + rp.x, brN.y, brN.z + rp.y)); } }
      diffuseColor.rgb = col;`),n.fragmentShader=b(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = brR;`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = normalize((viewMatrix * vec4(brN, 0.0)).xyz);`),n.fragmentShader=b(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= brA; reflectedLight.indirectSpecular *= brA * 0.6;`)},1),i}function D(e,t,n){let r=new c({roughness:.92,metalness:0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-6});return _(r,n,`br-road`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aRoad; attribute float aEnd; varying float vEnd; varying vec4 vRoad; varying vec3 vWp;`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
vRoad = aRoad; vEnd = aEnd; vWp = position;`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; varying vec4 vRoad; varying float vEnd; varying vec3 vWp; uniform float uWet; uniform float uTime; ${w}
${x}
${S}
vec2 rdN; float rdR;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`
      vec4 n1 = texture2D(uNoise, vWp.xz / 9.0), n2 = texture2D(uNoise, vWp.xz / 61.0);
      float hw = vRoad.z, u = abs(vRoad.x);
      // vEnd: metres left before a loose end crumbles away, or minus the metres into a round cap
      float edge = vEnd < 0.0 ? hw - length(vec2(u, vEnd)) - n1.r * 0.55 : min(hw - u - n1.r * 0.55, vEnd - n1.r * 2.4 - n2.b * 1.2 - u * u * 0.10); if (edge < 0.0) discard;
      vec3 c = texture(uTC, vec3(vWp.xz * 0.21, 5.0)).rgb; vec3 c2 = texture(uTC, vec3(vWp.zx * 0.047, 5.0)).rgb; c = mix(c, c2, 0.4);
      vec3 dirt = texture(uTC, vec3(vWp.xz * 0.30, 6.0)).rgb; dirt = mix(vec3(dot(dirt, vec3(0.33))), dirt, 0.62) * 0.8;
      c *= 0.95 + 0.5 * n2.g;
      float track = exp(-pow((u - 1.75) * 1.7, 2.0)); c *= 1.0 - 0.17 * track;
      float wear = smoothstep(0.30, 0.62, n1.g * 0.6 + n2.b * 0.4) * smoothstep(0.4, 0.6, vRoad.w);
      float aa = fwidth(vRoad.x) + 0.01;
      if (hw > 2.9 && hw < 6.0) {
        float mid = 1.0 - smoothstep(0.06, 0.06 + aa, abs(vRoad.x)); mid *= step(fract(vRoad.y / 7.0), 0.5);
        float side = 1.0 - smoothstep(0.055, 0.055 + aa, abs(u - (hw - 0.75)));
        c = mix(c, vec3(0.62, 0.42, 0.07), mid * wear * 0.85); c = mix(c, vec3(0.58), side * wear * 0.75);
      } else if (hw >= 6.0) {
        float mid = 1.0 - smoothstep(0.22, 0.22 + aa, abs(vRoad.x)); mid *= step(fract(vRoad.y / 24.0), 0.6);
        float side = 1.0 - smoothstep(0.16, 0.16 + aa, abs(u - (hw - 1.6)));
        c = mix(c, vec3(0.62), max(mid, side) * (0.4 + 0.5 * wear) * smoothstep(0.4, 0.6, vRoad.w));
      }
      float dm = smoothstep(1.3, 0.0, edge + n2.r * 0.9 - 0.4 + (1.0 - vRoad.w) * 0.8) * 0.9 + smoothstep(0.62, 0.85, n2.a) * 0.45; if (vEnd < 0.0) dm = min(dm, smoothstep(0.62, 0.85, n2.a) * 0.45); c = mix(c, dirt, clamp(dm, 0.0, 1.0));
      rdN = texture(uTN, vec3(vWp.xz * 0.30, 5.0)).rg * 2.0 - 1.0; rdR = mix(0.86, 0.72, track);
      if (uWet > 0.0) { float pud = smoothstep(0.57, 0.74, n2.r * 0.62 + n1.b * 0.38) * uWet * smoothstep(0.5, 1.0, uWet); c *= mix(1.0, 0.58, uWet); rdR = mix(rdR, 0.36, uWet); rdR = mix(rdR, 0.045, pud); rdN *= 1.0 - pud * 0.96; if (pud > 0.02) rdN += brRipple(vWp.xz, uTime, uWet, length(vViewPosition)) * pud * 0.36; }
      diffuseColor.rgb = c;`),n.fragmentShader=b(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = rdR;`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = brPerturb(normal, -vViewPosition, vWp.xz, vec2(rdN.x, rdN.y), 0.5);`)}),r}var O=`
float gH(float a, float b){ return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }
vec3 gC(float h){
  const vec3 P[8] = vec3[8](vec3(0.42, 0.035, 0.03), vec3(0.60, 0.33, 0.05), vec3(0.045, 0.11, 0.27), vec3(0.07, 0.20, 0.09), vec3(0.62, 0.58, 0.48), vec3(0.45, 0.17, 0.04), vec3(0.20, 0.09, 0.05), vec3(0.30, 0.42, 0.44));
  return P[int(h * 7.999)];
}
// the slope of the pattern and the facing come in from outside: with derivatives in here every wall would pay for the shelves
vec3 brGoods(vec2 uv, vec3 raw, float up, float fw){
  if (up > 0.7) return vec3(0.16, 0.12, 0.08) * (0.7 + 0.5 * gH(raw.r, 1.0));
  float seed = raw.r, H = raw.b / 510.0, v = clamp(fract(uv.y - raw.g / 255.0 + 0.01) / H, 0.0, 1.0);
  float kind = gH(seed, 7.0), w = kind < 0.45 ? 0.12 : kind < 0.75 ? 0.078 : 0.07, i = floor(uv.x / w), f = fract(uv.x / w);
  // neighbours usually carry the same brand, two or three in a row
  float brand = floor(i / 2.0 + gH(seed, 3.0)), a = gH(brand, seed), b = gH(brand, seed + 5.0); vec3 A = gC(a), B = mix(vec3(0.72, 0.68, 0.58), gC(fract(a + 0.37)), step(0.6, b)); vec3 c; float g = 1.0, dark = 0.025;
  float px = fw / w;
  if (kind < 0.45) { // cartons
    float top = 0.80 + 0.2 * gH(brand, 9.0); c = mix(A, B, smoothstep(0.30, 0.31, v) * step(v, 0.62)); c = mix(c, A * 0.45, step(abs(f - 0.5), 0.26) * step(abs(v - 0.46), 0.055)); c = mix(c, B, step(abs(v - 0.10), 0.02));
    g = smoothstep(0.0, 0.03 + px, f) * smoothstep(0.0, 0.03 + px, 1.0 - f) * step(v, top);
  } else {
    float r = kind < 0.75 ? 0.45 : 0.47, hw = r; bool can = kind >= 0.75; float vv = can ? fract(v * 2.0) : v;
    if (!can) hw = mix(r, 0.15, smoothstep(0.58, 0.76, v)); // shoulders and neck
    float x = (f - 0.5) / hw; float round_ = sqrt(max(0.0, 1.0 - min(x * x, 1.0)));
    c = mix(A, B, step(0.22, vv) * step(vv, can ? 0.70 : 0.50)); if (!can) c = mix(c, B * 0.8, step(0.90, v)); else c = mix(c, vec3(0.42), step(0.93, vv) + step(vv, 0.05));
    c = c * (0.35 + 0.75 * round_) + 0.05 * smoothstep(0.12, 0.0, abs(x + 0.35)); g = 1.0 - smoothstep(1.0 - px, 1.0 + px, abs(x));
  }
  // fades to an even mix before the pattern turns into noise
  return mix(mix(vec3(dark), c, g), mix(A, vec3(0.2), 0.5), smoothstep(0.35, 1.2, px));
}`;function k(e,t,n){let r=new c({roughness:.95,metalness:0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4});return _(r,n,`br-track`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aRoad; varying vec4 vRoad; varying vec3 vWp;`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
vRoad = aRoad; vWp = position;`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; varying vec4 vRoad; varying vec3 vWp; uniform float uWet; uniform float uTime; ${w}
${x}
${S}
${T}
vec2 rdN; float rdR; float rdH;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`
      vec4 n1 = texture2D(uNoise, vWp.xz / 5.0), n2 = texture2D(uNoise, vWp.xz / 47.0), n3 = texture2D(uNoise, vec2(vRoad.y / 90.0, 0.37));
      float hw = vRoad.z, x = vRoad.x + (n3.r - 0.5) * 0.9, u = abs(x);
      // the lane is one car wide where it is narrow, and trampled flat inside villages
      float gauge = 0.84, rw = 0.24 + 0.10 * n2.g, rut = exp(-pow((u - gauge) / rw, 2.0)), ridge = exp(-pow(u / 0.42, 2.0));
      float slope = (rut * (u - gauge) / rw) * sign(x) * 0.9;
      vec3 c = texture(uTC, vec3(vWp.xz * 0.30, 6.0)).rgb; vec3 cb = texture(uTC, vec3(vWp.zx * 0.083, 6.0)).rgb; c = mix(c, cb, 0.35); c = mix(vec3(dot(c, vec3(0.33))), c, 0.66) * (0.62 + 0.42 * n2.r);
      vec3 dust = c * vec3(1.30, 1.22, 1.12); float px = fwidth(vWp.x) + fwidth(vWp.z);
      float tread = smoothstep(0.35, 0.75, sin(vRoad.y * 34.0 + abs(fract((u - gauge) * 9.0) - 0.5) * 9.0)) * smoothstep(0.05, 0.02, px) * smoothstep(0.45, 0.7, n1.g);
      c = mix(c, dust, rut * 0.75); c *= 1.0 - 0.16 * tread * rut; c *= 1.0 - 0.20 * exp(-pow((u - gauge - rw * 1.5) / 0.13, 2.0));
      float turf = ridge * smoothstep(0.42, 0.66, n1.b * 0.55 + n2.b * 0.55); vec3 gr = texture(uTC, vec3(vWp.xz * 0.24, 0.0)).rgb * brMacro(vWp.xz); c = mix(c, gr, turf * 0.85);
      float loose = clamp(ridge * 0.5 + smoothstep(gauge + 0.35, gauge + 0.8, u), 0.0, 1.0) * (1.0 - rut), tone; vec2 tilt = vec2(0.0);
      if (px < 0.09) { vec4 st = brStones(vWp.xz, 0.31, 0.014, 0.05, loose * 0.6, px * 0.5, tone); c *= 1.0 - 0.45 * st.y; c = mix(c, mix(vec3(0.15, 0.115, 0.085), vec3(0.34, 0.29, 0.235), tone), st.x); tilt = st.zw * st.x; }
      rdN = (texture(uTN, vec3(vWp.xz * 0.30, 6.0)).rg * 2.0 - 1.0) * (1.0 - 0.7 * rut) * 0.8 + tilt; rdR = mix(0.96, 0.86, rut); rdH = slope;
      if (uWet > 0.0) { float pud = uWet * smoothstep(0.35, 0.8, rut) * smoothstep(0.44, 0.60, n2.a * 0.6 + n1.r * 0.4); c *= mix(1.0, 0.62, uWet); rdR = mix(rdR, 0.5, uWet * 0.8); rdR = mix(rdR, 0.05, pud); c *= 1.0 - 0.45 * pud; rdN *= 1.0 - pud; rdH *= 1.0 - pud; if (pud > 0.02) rdN += brRipple(vWp.xz, uTime, uWet, length(vViewPosition)) * pud * 0.34; }
      float a = smoothstep(0.0, 1.1, hw - abs(vRoad.x) - n1.r * 0.7) * smoothstep(0.05, 0.7, vRoad.w) * smoothstep(420.0, 260.0, length(vViewPosition));
      diffuseColor = vec4(c, a * 0.94);`),n.fragmentShader=b(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = rdR;`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = brPerturb(normal, -vViewPosition, vWp.xz, rdN, 0.7); normal = brPerturb(normal, -vViewPosition, vRoad.xy, vec2(rdH, 0.0), 0.6);`)},1),r}function A(e,t,n,r=!1){let i=new c({roughness:1,metalness:1});return _(i,n,r?`br-goods2`:`br-struct2`,n=>{Object.assign(n.uniforms,t,{uSC:{value:e.structColor},uSN:{value:e.structNormal}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aData; attribute vec2 aAo; varying float vFoot; varying vec3 vTint; flat varying float vLay; flat varying vec3 vRaw; varying float vAo; varying vec2 vSuv; varying vec3 vWp;`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
      vTint = pow(aData.rgb / 255.0, vec3(2.2)); vLay = aData.a; vRaw = aData.rgb; vAo = aAo.x; vSuv = uv; vWp = (modelMatrix * vec4(position, 1.0)).xyz; vFoot = aAo.y * 12.0 - 1.0;`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      varying float vFoot; precision highp sampler2DArray; uniform sampler2DArray uSC; uniform sampler2DArray uSN; uniform sampler2D uNoise; uniform float uWet;
      varying vec3 vTint; flat varying float vLay; flat varying vec3 vRaw; varying float vAo; varying vec2 vSuv; varying vec3 vWp; ${x}
${r?O:``}
      const float SCL[8] = float[8](0.32, 0.26, 0.55, 0.62, 0.40, 0.78, 0.38, 0.45);
      const float RGH[8] = float[8](0.93, 0.90, 0.92, 0.82, 0.80, 0.52, 0.55, 0.50);
      const float MET[8] = float[8](0.0, 0.0, 0.0, 0.0, 0.0, 0.55, 0.0, 0.45);
      const float NRM[8] = float[8](0.55, 0.9, 1.0, 0.7, 1.0, 1.0, 0.5, 0.4);
      vec2 stN; float stR; float stM; float stS;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`
      const bool goods = ${r}; int L = goods ? 7 : int(vLay + 0.5); vec2 su = vSuv * SCL[L]; vec3 c = texture(uSC, vec3(su, float(L))).rgb;
      if (L == 3) { float wl = dot(c, vec3(0.33)); c = mix(vec3(wl), c, 0.62); c = mix(vec3(0.128, 0.113, 0.094), c, 0.78) * 5.6; } float mean = L == 2 ? 1.0 : 1.12; c = c * vTint * mean; if (L == 3) { float wg = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(wg) * vec3(1.06, 1.0, 0.9), c, 0.62); c /= 0.86 + 0.9 * wg; }
      float flatY = abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y); bool level = flatY > 0.6; vec2 gq = level ? vWp.xz : vec2(vWp.x + vWp.z, vWp.y);
      vec4 g1 = texture2D(uNoise, gq / 11.0), g2 = texture2D(uNoise, level ? gq / 5.0 : vec2(gq.x, gq.y * 0.25) / 5.0);
      float inside = 1.0 - smoothstep(0.35, 0.75, vAo); c *= mix(0.88 + 0.22 * g1.r, 0.96 + 0.08 * g1.r, inside); float cloud = L == 0 ? 0.30 : L == 1 ? 0.22 : 0.0; if (cloud > 0.0) c = mix(c, vTint * mean * (L == 0 ? 0.53 : 0.29), cloud); // less of the painted clouds, the plaster itself stays
      if (L < 3) c *= mix(1.0, 0.86 + 0.24 * g2.g, mix(0.7, 0.25, inside));
      if (!goods && L != 3) {
        // years of rain: black runs down walls from the eaves and sills, soot and lichen on roofs, sun-bleached tops
        vec2 rq = level || L == 4 ? vSuv * vec2(1.0 / 2.3, 1.0 / 13.0) : vec2(gq.x / 2.6, gq.y / 17.0); vec4 g3 = texture2D(uNoise, rq);
        float run = smoothstep(0.50, 0.78, g3.r * 0.62 + g1.g * 0.38) * (1.0 - inside);
        if (L == 4) { float gl = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(gl) * vec3(1.06, 1.0, 0.92), c, 0.56) * (0.90 + 0.34 * g1.b) + 0.012; c = mix(c, vec3(0.055, 0.054, 0.045), run * 0.50); c = mix(c, vec3(0.105, 0.120, 0.050), smoothstep(0.55, 0.80, g2.g * 0.5 + g1.r * 0.5) * 0.42); }
        else if (!level && L < 2) c = mix(c, c * vec3(0.40, 0.42, 0.38), run * 0.62);
        else if (L == 5) c *= 1.0 - 0.28 * run;
      }
      // splashed soil and damp climb the first half metre of anything standing on the ground
      if (!level && !goods) { float gr = (1.0 - smoothstep(0.0, 0.95, vFoot + (g1.g - 0.62) * 0.9 + (g2.r - 0.62) * 0.6)) * mix(0.84, 0.42, inside); c = mix(c, vec3(0.105, 0.082, 0.058) * (0.7 + 0.6 * g2.b), gr); }
      stN = texture(uSN, vec3(su, float(L))).rg * 2.0 - 1.0; stS = NRM[L];
      stR = clamp(RGH[L] + (g1.b - 0.5) * 0.22, 0.2, 1.0); stM = MET[L] * (0.6 + 0.4 * g1.g);
${r?`      c = brGoods(vSuv, vRaw, flatY, fwidth(vSuv.x)); stN *= 0.15; stR = 0.42; stM = 0.0;
`:``}      float sw = uWet * smoothstep(0.42, 0.8, vAo); c *= 1.0 - 0.32 * sw; stR = mix(stR, max(0.12, stR * 0.42), sw);
      diffuseColor.rgb = c * mix(0.72, 1.0, smoothstep(0.0, 0.55, vAo));`),n.fragmentShader=b(n.fragmentShader,`#include <roughnessmap_fragment>`,`float roughnessFactor = stR;`),n.fragmentShader=b(n.fragmentShader,`#include <metalnessmap_fragment>`,`float metalnessFactor = stM;`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = brPerturb(normal, -vViewPosition, vSuv, stN, stS);`),n.fragmentShader=b(n.fragmentShader,`#include <aomap_fragment>`,`float iAo = 0.21 + 0.79 * pow(vAo, 0.72); reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * iAo + diffuseColor.rgb * vec3(0.225, 0.200, 0.168) * (1.0 - vAo) * (0.72 + 0.42 * smoothstep(0.02, 0.45, vAo)); reflectedLight.indirectSpecular *= vAo * vAo;
      float seen = smoothstep(0.10, 0.34, vAo); reflectedLight.directDiffuse *= seen; reflectedLight.directSpecular *= seen; // the thin line of sun that slips between wall and slab
      float under = smoothstep(-0.6, -0.95, inverseTransformDirection(normal, viewMatrix).y) * (1.0 - smoothstep(0.5, 0.8, vAo)); vec3 ind = reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse = mix(ind, diffuseColor.rgb * dot(ind, vec3(0.3, 0.59, 0.11)) / max(0.02, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) * vec3(1.34, 1.32, 1.26), under); // a ceiling is lit by the whole room, not by the lawn below the sky`)},+!r),i}var j=`
attribute vec4 aVeg; varying vec2 vVuv; flat varying float vVl; varying float vVao; varying vec3 vVt; uniform float uTime; uniform vec3 uWind;
${f}
${m}`,M=`
  vec3 transformed = position;
  vec3 ip = instanceMatrix[3].xyz;
  float ph = brHash(ip.xz) * 6.2832, w = aVeg.g / 255.0;
  float g = gustAt(ip.xz, uTime) * uWind.z;
  vec3 iX = instanceMatrix[0].xyz, iZ = instanceMatrix[2].xyz; vec3 wd = vec3(${p[0]}, 0.0, ${p[1]});
  vec3 al = vec3(dot(iX, wd), 0.0, dot(iZ, wd)) / dot(iX, iX), ac = vec3(-al.z, 0.0, al.x);
  float swing = g * 0.58 + sin(uTime * (1.0 + ph * 0.05) + ph) * (0.05 + 0.24 * g) + sin(uTime * 2.3 + ph * 2.0) * 0.05 * g;
  float bw = w * w * 0.72, bend = swing * bw;
  transformed += al * bend + ac * sin(uTime * 0.83 + ph * 3.0) * (0.04 + 0.15 * g) * bw; transformed.y -= bend * bend * 0.10;
  float reach = smoothstep(0.3, 3.2, length(position.xz)) * w, at = atan(position.z, position.x + 1e-4);
  transformed.y += sin(uTime * (1.6 + 0.12 * ph) + at * 2.0 + position.y * 0.55 + ph) * reach * (0.025 + 0.15 * g);
  transformed += al * sin(uTime * 2.2 + at * 3.0 + position.y * 0.8 + ph) * reach * (0.015 + 0.10 * g);
  if (aVeg.b > 2.5) transformed += vec3(sin(uTime * 5.3 + position.y * 6.3 + position.x * 4.1 + ph), sin(uTime * 6.4 + position.x * 5.7 + position.z * 3.9), cos(uTime * 4.7 + position.z * 6.9 + position.y * 2.0)) * (0.006 + 0.040 * g) * w;
  vVuv = uv; vVl = aVeg.b; vVao = aVeg.r / 255.0;`,N=`
  float vl = floor(vVl + 0.5); vec4 vc = texture(uVeg, vec3(vVuv, vl));
  if (vl > 2.5) { vec2 dd = fwidth(vVuv * 512.0); float lod = max(0.0, log2(max(dd.x, dd.y))); vc.a *= 1.0 + lod * 0.28; if (vc.a < 0.42) discard; }`;function P(e,t,r){let i=new c({roughness:.78,metalness:0,side:2,envMapIntensity:1,depthWrite:!1});_(i,r,`br-veg2`,n=>{Object.assign(n.uniforms,t,{uVeg:{value:e.veg}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
`+j),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,M+`
      float h1 = brHash(ip.xz), h2 = brHash(ip.zx + 7.7); vVt = mix(vec3(0.86, 0.90, 0.80), vec3(1.24, 1.06, 0.86), h1) * (0.82 + 0.36 * h2);`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uVeg; uniform vec3 uSunDir; uniform vec3 uSunCol; varying vec2 vVuv; flat varying float vVl; varying float vVao; varying vec3 vVt;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,N+`
      bool leaf = vl > 2.5; if (leaf) vc.rgb = mix(vec3(dot(vc.rgb, vec3(0.3, 0.59, 0.11))), vc.rgb, 0.74); diffuseColor.rgb = vc.rgb * (leaf ? vVt * 0.92 : vec3(0.85)) * (0.45 + 0.55 * vVao);`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
if (leaf) { normal = normalize(vNormal); nonPerturbedNormal = normal; }`),n.fragmentShader=b(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= vVao; reflectedLight.indirectSpecular *= vVao * 0.35;
      if (leaf) { reflectedLight.directSpecular *= 0.45; vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz; float bt = pow(max(dot(normalize(-vViewPosition) * -1.0, -sv), 0.0), 3.0);
        reflectedLight.directDiffuse += vc.rgb * vc.rgb * vec3(1.25, 1.35, 0.5) * uSunCol * vVao * (0.035 + 0.16 * bt); }`)},2);let o=new a({depthPacking:n,side:2});o.onBeforeCompile=n=>{Object.assign(n.uniforms,t,{uVeg:{value:e.veg}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
`+j.replace(`varying float vVao; varying vec3 vVt;`,`varying float vVao;`)),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,M),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
precision highp sampler2DArray; uniform sampler2DArray uVeg; varying vec2 vVuv; flat varying float vVl; varying float vVao;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,N)},o.customProgramCacheKey=()=>`br-veg-depth`;let s=y(new a({depthPacking:n,side:2}));return s.onBeforeCompile=o.onBeforeCompile,s.customProgramCacheKey=o.customProgramCacheKey,{mat:i,depth:o,pre:s}}function F(e,t,n){let r=new c({roughness:.9,metalness:0});return _(r,n,`br-rock`,n=>{Object.assign(n.uniforms,t,{uTC:{value:e.terrainColor},uTN:{value:e.terrainNormal}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
attribute vec4 aVeg; varying vec3 vWp; varying vec3 vWn; varying float vVao;`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`#include <begin_vertex>
vWp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; vWn = normalize(mat3(instanceMatrix) * normal); vVao = aVeg.r / 255.0;`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; varying vec3 vWp; varying vec3 vWn; varying float vVao; ${w}`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`
      vec3 an = pow(abs(normalize(vWn)), vec3(4.0)); an /= an.x + an.y + an.z; float sc = 0.30;
      vec3 c = texture(uTC, vec3(vWp.zy * sc, 4.0)).rgb * an.x + texture(uTC, vec3(vWp.xz * sc, 4.0)).rgb * an.y + texture(uTC, vec3(vWp.xy * sc, 4.0)).rgb * an.z;
      vec3 nm = texture(uTN, vec3(vWp.zy * sc, 4.0)).rgb * an.x + texture(uTN, vec3(vWp.xz * sc, 4.0)).rgb * an.y + texture(uTN, vec3(vWp.xy * sc, 4.0)).rgb * an.z;
      vec4 n1 = texture2D(uNoise, vWp.xz / 7.0 + vWp.y * 0.05);
      c *= 0.72 + 0.6 * n1.r; float moss = smoothstep(0.55, 0.95, vWn.y + (n1.g - 0.5) * 0.9); c = mix(c, c * vec3(0.55, 0.72, 0.30), moss * 0.7);
      diffuseColor.rgb = c * (0.55 + 0.45 * vVao);`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_maps>`,`vec2 rn = nm.rg * 2.0 - 1.0; vec3 wn = normalize(vWn);
      vec3 tw = an.x > an.y && an.x > an.z ? vec3(0.0, rn.y, rn.x) : an.y > an.z ? vec3(rn.x, 0.0, rn.y) : vec3(rn.x, rn.y, 0.0);
      normal = normalize((viewMatrix * vec4(normalize(wn + tw * 0.9), 0.0)).xyz);`),n.fragmentShader=b(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= vVao; reflectedLight.indirectSpecular *= vVao;`)},1),r}function I(e,t,n,r){let i=new c({roughness:.9,metalness:0,side:2});return _(i,n,`br-imp2`,n=>{Object.assign(n.uniforms,t,{uIC:{value:e.impColor},uIN:{value:e.impNormal}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
      attribute vec4 iPos; attribute vec4 iDat; varying vec2 vA; varying vec2 vB; varying float vMx; varying float vYaw; varying vec3 vVt; varying float vHt; uniform float uTime; uniform vec3 uWind; ${f}
${m}`),n.vertexShader=b(n.vertexShader,`#include <beginnormal_vertex>`,`vec3 objectNormal = vec3(0.0, 1.0, 0.0);`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`
      vec3 toC = cameraPosition - iPos.xyz; vec2 f = normalize(toC.xz); vec3 right = vec3(f.y, 0.0, -f.x);
      float half_ = iDat.y; vec3 transformed = iPos.xyz + right * position.x * half_ * 2.0 + vec3(0.0, (position.y) * half_ * 2.0, 0.0);
      float wg = gustAt(iPos.xz, uTime) * uWind.z; transformed.xz += vec2(${p[0]}, ${p[1]}) * position.y * position.y * (wg * 0.62 + sin(uTime * 1.2 + iPos.x) * (0.04 + 0.2 * wg)) * 0.8;
      float yaw = iPos.w; float a = atan(f.x, f.y) - yaw; float k = fract(a / 6.2831853) * 8.0; float k0 = floor(k); vMx = smoothstep(0.35, 0.65, k - k0);
      float row = iDat.x; vec2 cell = vec2(1.0 / 8.0, 1.0 / ${r.toFixed(1)}); vec2 q = vec2(position.x + 0.5, position.y) * 0.985 + 0.0075;
      float v = 1.0 - (row + 1.0 - q.y) * cell.y;
      vA = vec2((mod(k0, 8.0) + q.x) * cell.x, v); vB = vec2((mod(k0 + 1.0, 8.0) + q.x) * cell.x, v); vYaw = yaw; vHt = q.y;
      float h1 = brHash(iPos.xz), h2 = brHash(iPos.zx + 7.7); vVt = mix(vec3(0.86, 0.90, 0.80), vec3(1.24, 1.06, 0.86), h1) * (0.82 + 0.36 * h2);`),n.vertexShader=n.vertexShader.replace(`v = 1.0 - (row + 1.0 - q.y) * cell.y`,`v = 1.0 - (row + 1.0 - q.y) * cell.y`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
      uniform sampler2D uIC; uniform sampler2D uIN; uniform vec3 uSunCol; varying vec2 vA; varying vec2 vB; varying float vMx; varying float vYaw; varying vec3 vVt; varying float vHt; vec3 impN;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`
      vec4 n0 = texture2D(uIN, vA), n1 = texture2D(uIN, vB); vec3 c0 = texture2D(uIC, vA).rgb, c1 = texture2D(uIC, vB).rgb;
      vec4 nb = mix(n0, n1, vMx); vec2 dd = fwidth(vA * vec2(2048.0, 2560.0)); float lod = max(0.0, log2(max(dd.x, dd.y)));
      if (nb.b * (1.0 + lod * 0.22) < 0.40) discard;
      vec2 e = nb.rg * 2.0 - 1.0; vec3 ln = vec3(e.x, sqrt(max(0.05, 1.0 - dot(e, e))), e.y); float cs = cos(vYaw), sn = sin(vYaw);
      impN = normalize(vec3(ln.x * cs + ln.z * sn, ln.y, -ln.x * sn + ln.z * cs));
      vec3 ic = mix(c0, c1, vMx); ic = mix(ic, mix(vec3(dot(ic, vec3(0.3, 0.59, 0.11))), ic, 0.74), smoothstep(0.0, 0.06, ic.g - ic.r)); diffuseColor.rgb = ic * vVt * 0.80;`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_maps>`,`normal = normalize((viewMatrix * vec4(impN, 0.0)).xyz);`),n.fragmentShader=b(n.fragmentShader,`#include <aomap_fragment>`,`float ia = 0.55 + 0.45 * vHt; reflectedLight.indirectDiffuse *= ia; reflectedLight.indirectSpecular *= 0.15; reflectedLight.directDiffuse *= 0.78; reflectedLight.directSpecular *= 0.3;`)},1),i}var L=`vec4 gt = texture(uVeg, vec3(vGu.x, vGu.y * 0.97 + 0.02, 8.0)); vec2 gd = fwidth(vGu * vec2(512.0)); gt.a *= 1.0 + max(0.0, log2(max(gd.x, gd.y))) * 0.42; if (gt.a < 0.42) discard;`;function R(e,t,n,r,i,a=!1){let o=new c({roughness:.72,metalness:0,side:2});return a&&y(o),_(o,n,`br-grass`+(i?`F`:`N`)+(a?`P`:``),n=>{Object.assign(n.uniforms,t,{uSize:r,uVeg:{value:e.veg}}),n.vertexShader=b(n.vertexShader,`#include <common>`,`#include <common>
      attribute vec2 iOff; attribute vec4 aBlade; uniform float uSize; uniform vec3 uCam; uniform float uTime; uniform vec3 uWind; uniform sampler2D uMask; uniform sampler2D uNrm; uniform sampler2D uBlock; uniform vec4 uPush[4];
      varying vec3 vGc; varying float vGt; varying vec2 vGu; ${u}
${f}
${m}
${w}`),n.vertexShader=b(n.vertexShader,`#include <beginnormal_vertex>`,`
      vec2 gp = iOff * uSize; vec2 gw = gp + uSize * floor((uCam.xz - gp) / uSize + 0.5);
      vec2 gUt = ((gw + 1024.0) * 0.5 + 0.5) / 1025.0; vec2 gnn = texture2D(uNrm, gUt).rg; vec3 gN = normalize(vec3(gnn.x, sqrt(max(0.02, 1.0 - dot(gnn, gnn))), gnn.y));
      vec3 objectNormal = gN;`),n.vertexShader=b(n.vertexShader,`#include <begin_vertex>`,`
      vec4 gm = texture2D(uMask, gUt); float gh = brHash(floor(gw * 37.0)); vec2 g2 = brHash2(floor(gw * 53.0));
      float gy = brHeight(gw); vec4 gn = texture2D(uNoise, gw / 23.0); vec4 gl = texture2D(uNoise, gw / 190.0);
      float field = smoothstep(0.35, 0.65, gm.a); float gt3 = texture2D(uNoise, gw / 3.7).b; // turf: tussocks beside short lawn, a few steps apart
      float dens = 1.0 - smoothstep(0.10, 0.42, gm.r) ; float yard = smoothstep(0.35, 0.8, gm.b + (gn.g - 0.5) * 0.6); dens *= 1.0 - yard * mix(0.80, 0.25, smoothstep(0.35, 0.65, gt3)); // yards are trodden and kept short, not bald dens *= mix(1.0, 0.35, smoothstep(0.45, 0.95, gm.g));
      dens *= smoothstep(2.4, 4.6, gy + (gn.r - 0.5) * 2.4) * smoothstep(0.78, 0.88, gN.y) * (1.0 - smoothstep(66.0, 84.0, gy)); float gk = smoothstep(0.45, 0.95, gm.g); float dens0 = dens / mix(1.0, 0.35, gk) * mix(1.0, 0.8, gk); dens *= mix(0.45, 1.0, smoothstep(0.75, 0.35, gl.g * 0.55 + gn.a * 0.45)); dens = max(dens, field * step(gm.r, 0.1));
      float dist = distance(gw, uCam.xz); float fade = 1.0 - smoothstep(uSize * 0.36, uSize * 0.495, dist); ${i?`fade *= smoothstep(uNearR * 0.62, uNearR * 0.95, dist);`:``}
      float tall = step(gh, dens * 0.98); float ok = step(gh, max(dens, dens0) * 0.98) * step(0.02, fade) * step(textureLod(uBlock, (gw + 1024.0) / 2048.0, 0.0).r, 0.25);
      vec4 vq = viewMatrix * vec4(gw.x, gy, gw.y, 1.0); ok *= step(vq.z, 1.0) * step(abs(vq.x) * projectionMatrix[0][0], 1.6 - vq.z); // nothing beside or behind the eye
      float hgt = mix(0.46, 1.0, tall) * mix(0.20, 0.50, g2.x * g2.x) * (0.60 + 0.9 * gl.r) * mix(0.58, 1.28, smoothstep(0.30, 0.72, gt3)) * mix(1.0, 1.7, field) * mix(1.0, 0.52, yard) * smoothstep(0.0, 0.35, fade) ${i?`* 1.30`:`* 1.12`};
      float ang = g2.y * 6.2831853 + aBlade.w; float ca = cos(ang), sa = sin(ang);
      float t = position.y; vec2 side = vec2(ca, sa); vec2 fwd = vec2(-sa, ca);
      // looked at from above an upright card is only a line: turn it to the eye and let it lie away
      vec3 gv = uCam - vec3(gw.x, gy, gw.y); float steep = smoothstep(0.14, 0.62, gv.y / max(0.1, length(gv))); vec2 hd = -gv.xz / max(0.05, length(gv.xz)); vec2 pp = vec2(-hd.y, hd.x); pp *= dot(pp, side) < 0.0 ? -1.0 : 1.0; side = normalize(mix(side, pp, steep * 0.7));
      vec2 root = aBlade.xy * 0.0; root = vec2(root.x * ca - root.y * sa, root.x * sa + root.y * ca);
      float bh = hgt * aBlade.z; float lean = 0.12 * t * t * bh * 1.15;
      float gust = gustAt(gw, uTime) * uWind.z; vec2 wdr = vec2(${p[0]}, ${p[1]});
      float gs = 0.10 + gust * 1.05 + sin(uTime * (2.6 + gh) + dot(gw, vec2(0.9, -0.7)) + gh * 6.0) * (0.07 + 0.20 * gust) + sin(uTime * 7.0 + gh * 40.0) * 0.05 * gust;
      vec2 bend = (wdr * gs + vec2(-wdr.y, wdr.x) * sin(uTime * 1.9 + gh * 9.0) * (0.05 + 0.12 * gust)) * t * t * bh * 0.72;
      float wd = position.x * ${i?`0.46 * (0.75 + 0.5 * g2.y)`:`0.225 * (0.7 + 0.6 * g2.y)`} * mix(1.0, 1.25, field) * clamp(bh / 0.20, 0.42, 1.0);
      vec3 transformed = vec3(gw.x, gy - 0.025, gw.y) + vec3(root.x, 0.0, root.y) + vec3(side.x * wd, t * bh * 0.96, side.y * wd) + vec3(fwd.x * lean + bend.x, -t * t * bh * (0.10 + 0.20 * gs * gs), fwd.y * lean + bend.y); transformed.xz += hd * (t * bh * steep * 0.85) - bend * steep * 0.72; transformed.y -= t * bh * steep * 0.18;
      for (int i = 0; i < 4; i++) { vec2 pd = transformed.xz - uPush[i].xy; float pl = length(pd); float pk = (1.0 - smoothstep(0.1, 0.1 + uPush[i].z, pl)) * t * step(0.01, uPush[i].z); transformed.xz += pd / max(pl, 0.05) * pk * 0.28; transformed.y -= pk * bh * 0.75; }
      if (ok < 0.02) transformed = vec3(gw.x, -500.0, gw.y);
      vec3 macro = brMacro(gw); vec3 gA = vec3(0.208, 0.226, 0.066) * macro; vec3 dryC = vec3(0.46, 0.36, 0.15); vGu = vec2(position.x * 0.5 + 0.5, t);
      vec3 gc = mix(gA, dryC * (0.8 + 0.5 * gh), clamp(smoothstep(0.55, 1.0, fract(gh * 9.7 + aBlade.w)) * 0.55 + field * 0.8, 0.0, 1.0)); vGc = gc * (0.75 + 0.55 * g2.x) * (1.0 + (gust - 0.22) * 0.55 * t); vGt = t; // blades that lie over show their paler side, so gusts are seen running through a field`),n.vertexShader=n.vertexShader.replace(`uniform float uSize;`,`uniform float uSize; uniform float uNearR;`),n.fragmentShader=b(n.fragmentShader,`#include <common>`,`#include <common>
precision highp sampler2DArray; uniform sampler2DArray uVeg; varying vec3 vGc; varying float vGt; varying vec2 vGu; uniform vec3 uSunDir; uniform vec3 uSunCol;`),n.fragmentShader=b(n.fragmentShader,`#include <map_fragment>`,`${L} diffuseColor.rgb = vGc * (0.35 + dot(gt.rgb, vec3(0.5, 1.6, 0.4))) * mix(0.70, 1.2, smoothstep(0.0, 0.8, vGt));`),n.fragmentShader=b(n.fragmentShader,`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
normal = normalize(vNormal); nonPerturbedNormal = normal;`),n.fragmentShader=b(n.fragmentShader,`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse *= mix(0.62, 1.0, vGt); reflectedLight.indirectSpecular *= 0.25; reflectedLight.directSpecular *= 0.35;
      vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz; float bt = pow(max(dot(normalize(vViewPosition), -sv), 0.0), 4.0); reflectedLight.directDiffuse += vGc * uSunCol * bt * vGt * 0.35;`),a&&(n.fragmentShader=`precision highp float; precision highp sampler2DArray; uniform sampler2DArray uVeg; varying vec2 vGu;
      void main(){ ${L} gl_FragColor = vec4(1.0); }`)},+!a),o}function z(e,t){return new o({uniforms:{...t,uWN:{value:e.waterNormal}},vertexShader:`varying vec3 vW; uniform float uTime; uniform vec3 uWind; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float swell = 1.0 + max(0.0, uWind.z - 1.0) * 1.45; w.y += (sin(w.x * 0.05 + uTime * (0.8 + max(0.0, uWind.z - 1.0) * 0.4)) * 0.06 + sin(w.z * 0.07 + uTime * 0.6) * 0.05) * swell; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`precision highp float; varying vec3 vW; uniform sampler2D uWN; uniform float uTime; uniform vec3 uSunCol; uniform vec3 uHaze; uniform vec3 uWind; uniform float uWet; uniform sampler2D uNoise; ${u}
${d}
${S}
      void main(){
        vec3 V = cameraPosition - vW; float dist = length(V); V /= dist;
        vec2 p = vW.xz; float t = uTime;
        float stormW = max(0.0, uWind.z - 1.0);
        vec2 n = texture2D(uWN, p / 9.0 + vec2(t * (0.018 + stormW * 0.014), t * 0.011)).rg + texture2D(uWN, p.yx / 23.0 - vec2(t * 0.009, -t * 0.013)).rg + texture2D(uWN, p / 71.0 + vec2(-t * 0.004, t * 0.003)).rg * 1.2 - 1.6;
        float ns = mix(0.32, 0.075, smoothstep(12.0, 420.0, dist)) * (1.0 + stormW * 0.45);
        vec2 wr = uWet > 0.25 ? brRipple(p, t, uWet, dist) * 0.24 : vec2(0.0);
        vec3 N = normalize(vec3(n.x * ns + wr.x, 1.0, n.y * ns + wr.y));
        float depth = max(0.0, -(max(abs(p.x), abs(p.y)) > 1023.0 ? -16.0 : brHeight(p)) + vW.y);
        float path = depth / max(0.25, V.y + 0.25);
        vec3 Nf = normalize(mix(N, vec3(0.0, 1.0, 0.0), smoothstep(8.0, 160.0, dist) * 0.75)); float F = 0.02 + 0.98 * pow(1.0 - max(dot(Nf, V), 0.0), 5.0);
        vec3 R = reflect(-V, N); R.y = abs(R.y) * 0.9 + 0.10 + 0.24 * smoothstep(120.0, 1400.0, dist); vec3 refl = min(brSky(normalize(R)), vec3(4.0));
        // seen from afar the waves scramble the picture: only the colour of the sky is left, ruffled by gusts
        vec3 up = brSky(normalize(vec3(-uSunDir.x * 0.6, 0.9, -uSunDir.z * 0.6))); vec3 calm = mix(uHaze, up, clamp(R.y * 1.5, 0.0, 0.9)) * (0.74 + 0.42 * texture2D(uNoise, p / 1100.0 + t * 0.0015).r);
        refl = mix(refl, calm, 0.8 * smoothstep(90.0, 1300.0, dist)); // far waves show their upper faces; lifted past the tree line painted on the sky
        vec3 deep = vec3(0.004, 0.030, 0.045), shallow = vec3(0.05, 0.22, 0.20); vec3 sand = vec3(0.46, 0.38, 0.25);
        float day = max(uSunDir.y, 0.05) * 1.6 * (1.0 - 0.45 * uOver);
        vec3 ext = exp(-path * vec3(0.62, 0.20, 0.15)); vec3 body = mix(deep, shallow, exp(-path * 0.22)); vec3 under = (sand * ext * 0.9 + body * (1.0 - ext)) * day * 1.5;
        vec3 H = normalize(uSunDir + V); float sp = pow(max(dot(N, H), 0.0), 420.0) * 18.0 + pow(max(dot(N, H), 0.0), 60.0) * 0.35;
        vec3 c = mix(under, refl, F) + uSunCol * sp * 0.35;
        float fn = texture2D(uNoise, p / 7.0 + t * 0.02).r * 0.6 + texture2D(uNoise, p / 2.3 - t * 0.03).g * 0.4; float wv = sin(depth * 5.5 + t * 1.1 + fn * 4.0) * 0.5 + 0.5;
        float whitecap = smoothstep(0.64, 0.88, fn) * clamp((uWind.z - 1.32) * 0.42, 0.0, 0.45) * smoothstep(1.0, 8.0, depth);
        float foam = smoothstep(0.85, 0.0, depth) * smoothstep(0.42, 0.62, fn * 0.75 + wv * 0.35) + smoothstep(0.16, 0.0, depth) * 0.7 + whitecap;
        c = mix(c, vec3(0.85, 0.88, 0.88) * day * 1.7, clamp(foam, 0.0, 0.9));
        float a = smoothstep(0.0, 0.10, depth); 
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!0})}function B(e,t=!1){return new o({side:1,depthWrite:!1,depthTest:!t,fog:!1,uniforms:e,vertexShader:`varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); gl_Position = p.xyww; }`,fragmentShader:`precision highp float; varying vec3 vD; uniform vec3 uSunCol; uniform vec3 uHaze; ${d}
      vec3 brStars(vec3 d){ vec3 q = d * 190.0; vec3 i = floor(q); vec3 h = fract(sin(vec3(dot(i, vec3(12.99, 78.23, 37.72)), dot(i, vec3(39.35, 11.14, 83.16)), dot(i, vec3(73.16, 52.24, 9.15)))) * 43758.5453); float r = length(fract(q) - 0.5 - (h - 0.5) * 0.6); return vec3(0.75, 0.86, 1.0) * step(0.985, h.x) * smoothstep(0.16, 0.0, r) * (0.25 + h.y) * smoothstep(0.02, 0.3, d.y) * (1.0 - uOver); }
      void main(){ vec3 d = normalize(vD);${t?``:` d.y += max(cameraPosition.y, 0.0) / 22000.0; /* the sea ends below eye level when flying */`} vec3 c = brSky(d);
        ${t?`c = min(c, vec3(2.2)); if (d.y < 0.0) c = mix(c, vec3(0.115, 0.115, 0.062) * 1.5, smoothstep(0.0, -0.12, d.y));`:`vec3 ds = normalize(vec3(uSunDir.x, 0.229 * length(uSunDir.xz), uSunDir.z)); float s = dot(d, ds); if (uDim < 0.5) { c += brStars(d); vec3 mx = normalize(cross(ds, vec3(0.0, 1.0, 0.0))), my = cross(mx, ds); vec2 mp = vec2(dot(d, mx), dot(d, my)) / 0.021; float mr = length(mp);
            // the disc with its dark seas, a ring of lit haze round it
            float sea = smoothstep(0.62, 0.20, length(mp - vec2(-0.30, 0.34))) * 0.8 + smoothstep(0.46, 0.14, length(mp - vec2(0.28, 0.30))) * 0.7 + smoothstep(0.5, 0.1, length(mp - vec2(-0.12, -0.18))) * 0.45 + smoothstep(0.30, 0.05, length(mp - vec2(0.52, -0.12))) * 0.5;
            float disc = s > 0.0 ? smoothstep(1.03, 0.95, mr) : 0.0; c = mix(c, vec3(0.80, 0.88, 1.0) * (0.95 - 0.42 * min(sea, 1.0)) * (0.82 + 0.18 * sqrt(max(0.0, 1.0 - mr * mr))), disc);
            c += uSunCol * (pow(max(s, 0.0), 900.0) * 0.34 + pow(max(s, 0.0), 60.0) * 0.07 + pow(max(s, 0.0), 10.0) * 0.022) * (1.0 - disc); }
          else c += uSunCol * (pow(max(s, 0.0), 1400.0) * 2.5 + pow(max(s, 0.0), 24.0) * 0.10); c = mix(c, uHaze, smoothstep(0.075, -0.01, d.y) * 0.85);`}
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}export{_ as a,B as c,k as d,P as f,h,C as i,A as l,p as m,R as n,D as o,z as p,I as r,F as s,v as t,E as u};