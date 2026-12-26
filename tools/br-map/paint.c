// The island from straight above, painted from the game's own ground, houses, rocks and plants.
//   gcc -O3 -march=native -fopenmp -o /tmp/paint tools/br-map/paint.c -lm && /tmp/paint /tmp/map 8192
// Reads what dump.ts and prep.py left in the folder; writes color.f32 (linear rgb), z.f32 (top), ground.f32, kind.u8.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define HALF 1024.0f
#define GN 1025
static int N;
static float PX;
static const char *dir;
static void *load(const char *f, long *len) {
  char p[512];
  snprintf(p, 512, "%s/%s", dir, f);
  FILE *h = fopen(p, "rb");
  if (!h) { perror(p); exit(1); }
  fseek(h, 0, SEEK_END);
  long n = ftell(h);
  rewind(h);
  void *b = malloc(n);
  if (fread(b, 1, n, h) != (size_t)n) exit(1);
  fclose(h);
  if (len) *len = n;
  return b;
}
static void save(const char *f, void *b, size_t n) {
  char p[512];
  snprintf(p, 512, "%s/%s", dir, f);
  FILE *h = fopen(p, "wb");
  fwrite(b, 1, n, h);
  fclose(h);
}
static inline float clampf(float v, float a, float b) { return v < a ? a : v > b ? b : v; }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
static inline float ss(float a, float b, float x) { float t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
typedef struct { float r, g, b, a; } V4;
static inline V4 mix4(V4 a, V4 b, float t) { return (V4){mixf(a.r, b.r, t), mixf(a.g, b.g, t), mixf(a.b, b.b, t), mixf(a.a, b.a, t)}; }
static inline V4 mul(V4 a, float k) { return (V4){a.r * k, a.g * k, a.b * k, a.a}; }
static inline float dot3(V4 a) { return a.r * 0.3f + a.g * 0.59f + a.b * 0.11f; }
// ---- textures with their smaller copies
typedef struct { int s, layers, lv; V4 *m[12]; } Tex;
static Tex texture(const char *f, int s, int layers) {
  Tex t = {s, layers, 0, {0}};
  t.m[0] = load(f, 0);
  int l = 0;
  for (int k = s; k > 1; k /= 2, l++) {
    int h = k / 2;
    V4 *a = t.m[l], *b = t.m[l + 1] = malloc(sizeof(V4) * h * h * layers);
#pragma omp parallel for
    for (int L = 0; L < layers; L++) for (int y = 0; y < h; y++) for (int x = 0; x < h; x++) {
      V4 *p = a + (size_t)L * k * k + (y * 2) * k + x * 2;
      V4 q = p[0], r = p[1], u = p[k], v = p[k + 1];
      b[(size_t)L * h * h + y * h + x] = (V4){(q.r + r.r + u.r + v.r) / 4, (q.g + r.g + u.g + v.g) / 4, (q.b + r.b + u.b + v.b) / 4, (q.a + r.a + u.a + v.a) / 4};
    }
  }
  t.lv = l;
  return t;
}
static inline V4 at(const Tex *t, int lv, int L, float u, float v) {
  int s = t->s >> lv;
  float x = u * s - 0.5f, y = v * s - 0.5f;
  int i = (int)floorf(x), j = (int)floorf(y);
  float a = x - i, b = y - j;
  V4 *m = t->m[lv] + (size_t)L * s * s;
  int i0 = i & (s - 1), i1 = (i + 1) & (s - 1), j0 = (j & (s - 1)) * s, j1 = ((j + 1) & (s - 1)) * s;
  return mix4(mix4(m[j0 + i0], m[j0 + i1], a), mix4(m[j1 + i0], m[j1 + i1], a), b);
}
/** `px`: how much of the picture one map pixel covers, in texture widths */
static inline V4 smp(const Tex *t, int L, float u, float v, float px) {
  float l = clampf(log2f(fmaxf(px * t->s, 1)) - 0.35f, 0, t->lv);
  int a = (int)l;
  if (a >= t->lv) return at(t, t->lv, L, u, v);
  return mix4(at(t, a, L, u, v), at(t, a + 1, L, u, v), l - a);
}
static Tex TC, SC, VG, NO;
static inline V4 noise(float u, float v) { return at(&NO, 0, 0, u, v); }
static float *H;
static unsigned char *M;
static inline float cub(const float *p, float t) { return p[1] + 0.5f * t * (p[2] - p[0] + t * (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3] + t * (3 * (p[1] - p[2]) + p[3] - p[0]))); }
static float height(float x, float z) {
  float fx = clampf((x + HALF) / 2, 1, GN - 3.001f), fz = clampf((z + HALF) / 2, 1, GN - 3.001f);
  int i = (int)fx, j = (int)fz;
  float r[4];
  for (int k = 0; k < 4; k++) r[k] = cub(H + (j - 1 + k) * GN + i - 1, fx - i);
  return cub(r, fz - j);
}
static V4 maskat(float x, float z) {
  float fx = clampf((x + HALF) / 2, 0, GN - 1.001f), fz = clampf((z + HALF) / 2, 0, GN - 1.001f);
  int i = (int)fx, j = (int)fz;
  float a = fx - i, b = fz - j, o[4];
  for (int c = 0; c < 4; c++) {
    unsigned char *p = M + ((size_t)j * GN + i) * 4 + c;
    o[c] = mixf(mixf(p[0], p[4], a), mixf(p[GN * 4], p[GN * 4 + 4], a), b) / 255;
  }
  return (V4){o[0], o[1], o[2], o[3]};
}
static V4 macro(float x, float z) {
  V4 a = noise(x / 410, z / 410), b = noise(x / 67 + 0.37f, z / 67 + 0.37f);
  float v = a.r * 0.6f + b.g * 0.4f, dry = ss(0.42f, 0.78f, a.b * 0.7f + b.r * 0.3f), k = 0.66f + 0.56f * v;
  return (V4){mixf(0.74f, 1.14f, dry) * k, mixf(0.80f, 0.94f, dry) * k, mixf(0.58f, 0.62f, dry) * k, 1};
}
static inline V4 tint(V4 a, V4 b) { return (V4){a.r * b.r, a.g * b.g, a.b * b.b, a.a}; }
static V4 layer(int l, float x, float z, float sc) {
  V4 a = smp(&TC, l, x * sc, z * sc, PX * sc);
  V4 b = smp(&TC, l, z * sc * 0.27f + 0.31f, -x * sc * 0.27f + 0.31f, PX * sc * 0.27f);
  return mix4(a, b, 0.62f);
}
/** The shader of the ground in the game, without the parts only a walker sees. */
static V4 ground(float x, float z, float y, float *turf) {
  V4 mk = maskat(x, z), ns = noise(x / 23, z / 23), nl = noise(x / 190, z / 190);
  float e = 1.0f, dx = (height(x + e, z) - height(x - e, z)) / (2 * e), dz = (height(x, z + e) - height(x, z - e)) / (2 * e);
  float ny = 1 / sqrtf(1 + dx * dx + dz * dz), nz = ns.r - 0.5f;
  float rock = clampf(ss(0.80f, 0.66f, ny + nz * 0.16f) + ss(64, 92, y + nz * 40) * ss(0.985f, 0.90f, ny + nz * 0.05f), 0, 1);
  float sand = 1 - ss(1.7f, 3.9f, y + nz * 2.4f), town = mk.b;
  float dirt = fmaxf(ss(0.18f, 0.62f, mk.r + nz * 0.35f), ss(0.52f, 0.98f, town * 0.72f + (ns.g - 0.5f) * 1.1f + (nl.r - 0.5f) * 1.1f) * 0.8f);
  float leaf = ss(0.38f, 0.95f, mk.g + (ns.b - 0.5f) * 0.7f) * 0.85f, field = ss(0.35f, 0.65f, mk.a);
  float earth = clampf(ss(0.52f, 0.80f, nl.g * 0.55f + ns.a * 0.45f) * 0.9f + town * 0.45f, 0, 1);
  float w[7] = {0}, rest = 1 - rock;
  w[4] = rock; w[3] = sand * rest; rest *= 1 - sand; w[6] = dirt * rest; rest *= 1 - dirt; w[2] = leaf * rest; rest *= 1 - leaf; w[1] = earth * rest; w[0] = (1 - earth) * rest;
  V4 mc = macro(x, z), c = {0, 0, 0, 0};
  float tot = 0;
  for (int i = 0; i < 7; i++) {
    if (w[i] < 0.02f) continue;
    V4 L = layer(i, x + 5 * nl.r, z + 5 * ns.g, i == 4 ? 0.16f : i == 3 ? 0.22f : i == 6 || i == 2 ? 0.30f : 0.24f);
    if (i == 4) { L = mul(L, 0.62f + 0.62f * nl.a); float bed = noise((y + x * 0.13f - z * 0.08f) * 0.031f, (x + z) * 0.0016f).r; L = mul(L, 0.7f + 0.6f * bed); L = mix4(L, tint(L, (V4){0.72f, 0.86f, 0.52f, 1}), ss(0.6f, 0.95f, ny) * 0.65f); }
    if (i == 0) { float g = dot3(L); L = tint(mix4((V4){g, g, g, 1}, L, 0.86f), mul(mc, 0.98f)); }
    if (i == 1) L = tint(L, mix4((V4){1, 1, 1, 1}, mc, 0.7f));
    if (i == 2) L = mul(L, 0.75f + 0.5f * nl.r);
    if (i == 3) L = mul(L, mixf(1, 0.45f, 1 - ss(0.15f, 1.1f, y + nz * 0.5f)));
    if (i == 6) { float g = dot3(L); L = tint(mul(mix4((V4){g, g, g, 1}, L, 0.62f), 0.52f + 0.55f * ns.g), mix4((V4){1, 1, 1, 1}, (V4){0.92f, 0.97f, 1.02f, 1}, nl.b)); }
    if (i < 2) { float rows = 0.5f + 0.5f * sinf(x * 2.6f + sinf(z * 0.05f) * 2); L = mix4(L, tint(L, mix4((V4){1.42f, 1.18f, 0.62f, 1}, (V4){0.95f, 0.80f, 0.50f, 1}, rows * 0.6f)), field * 0.9f); }
    float h = w[i] * w[i];
    c.r += L.r * h; c.g += L.g * h; c.b += L.b * h; tot += h;
  }
  c = mul(c, 1 / tot);
  float mud = (1 - ss(0.86f, 1.06f, hypotf((x - 735) / 188, (z - 248) / 172) + (nl.r - 0.5f) * 0.3f + nz * 0.06f)) * (1 - ss(1.7f, 2.6f, y)) * (1 - w[6]);
  if (mud > 0.01f) c = mix4(c, mul(mix4((V4){0.085f, 0.068f, 0.050f, 1}, (V4){0.165f, 0.135f, 0.098f, 1}, ss(0.1f, 1.2f, y + nz * 0.8f)), 0.7f + 0.6f * ns.g), mud);
  // tussocks: the standing grass the player walks through
  float gd = (1 - ss(0.10f, 0.42f, mk.r)) * (1 - ss(0.35f, 0.8f, mk.b + (ns.g - 0.5f) * 0.6f)) * ss(2.4f, 4.6f, y + (ns.r - 0.5f) * 2.4f) * ss(0.78f, 0.88f, ny) * (1 - ss(66, 84, y)) * (1 - 0.4f * ss(0.45f, 0.95f, mk.g));
  V4 t1 = noise((0.8f * x + 0.6f * z) / 83, (0.8f * z - 0.6f * x) / 83), t2 = noise((0.34f * x - 0.94f * z) / 37, (0.94f * x + 0.34f * z) / 37);
  float tuft = clampf(0.5f + (t1.r - 0.5f) * 1.3f + (t2.a - 0.5f) * 1.5f, 0, 1);
  *turf = gd * tuft;
  c = mul(c, 1 - 0.34f * gd * (1 - tuft));
  V4 blade = tint((V4){0.105f, 0.135f, 0.045f, 1}, mul(mc, 1.25f));
  blade = mix4(blade, (V4){0.30f, 0.235f, 0.085f, 1}, field * 0.75f);
  return mix4(c, blade, gd * tuft * 0.62f);
}
static float *Z, *G;
static V4 *C;
static unsigned char *K;
static inline float hash(float x, float z) { float s = sinf(x * 12.9898f + z * 78.233f) * 43758.5453f; return s - floorf(s); }
static V4 stone(float x, float z, float y, V4 c) {
  V4 n1 = noise((x + z) / 46, y * 0.35f / 46), n3 = noise(x / 13 + 0.6f, z / 13 + 0.6f);
  float g = (c.r + c.g + c.b) * 0.33f;
  V4 col = mix4((V4){0.46f, 0.44f, 0.395f, 1}, (V4){0.27f, 0.268f, 0.25f, 1}, ss(0.35f, 0.72f, n1.r));
  col = mul(col, (0.42f + 1.75f * g) * (0.80f + 0.42f * n3.r));
  // green cushions wherever soil gathers on the head of the rock
  V4 n4 = noise((x * 0.8f + z * 0.6f) / 143, (z * 0.8f - x * 0.6f) / 143), n5 = noise((x * 0.3f - z * 0.95f) / 61, (z * 0.3f + x * 0.95f) / 61);
  return mix4(col, mul((V4){0.075f, 0.105f, 0.036f, 1}, 0.7f + 0.8f * n5.g), ss(0.34f, 0.52f, n4.g * 0.55f + n5.r * 0.45f) * 0.94f);
}
static void tri(const float *p, int stride, int layer, V4 col, float shade, int kind) {
  float X[3], Y[3], W[3], u[3], v[3];
  for (int i = 0; i < 3; i++) {
    const float *q = p + i * stride;
    X[i] = (q[0] + HALF) / PX - 0.5f; W[i] = q[1]; Y[i] = (q[2] + HALF) / PX - 0.5f; u[i] = q[3]; v[i] = q[4];
  }
  float den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]);
  if (fabsf(den) < 1e-7f) return;
  float lx = fminf(X[0], fminf(X[1], X[2])), hx = fmaxf(X[0], fmaxf(X[1], X[2])), ly = fminf(Y[0], fminf(Y[1], Y[2])), hy = fmaxf(Y[0], fmaxf(Y[1], Y[2]));
  int x0 = (int)clampf(ceilf(lx), 0, N - 1), x1 = (int)clampf(floorf(hx), 0, N - 1), y0 = (int)clampf(ceilf(ly), 0, N - 1), y1 = (int)clampf(floorf(hy), 0, N - 1);
  float area = fabsf((u[1] - u[0]) * (v[2] - v[0]) - (u[2] - u[0]) * (v[1] - v[0])), per = sqrtf(area / fmaxf(fabsf(den), 1e-6f));
  static const float SCL[9] = {0.32f, 0.26f, 0.55f, 0.62f, 0.40f, 0.78f, 0.38f, 0.45f, 0.45f};
  for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
    float a = ((Y[1] - Y[2]) * (x - X[2]) + (X[2] - X[1]) * (y - Y[2])) / den, b = ((Y[2] - Y[0]) * (x - X[2]) + (X[0] - X[2]) * (y - Y[2])) / den, c = 1 - a - b;
    if (a < 0 || b < 0 || c < 0) continue;
    float z = a * W[0] + b * W[1] + c * W[2];
    size_t k = (size_t)y * N + x;
    if (z <= Z[k]) continue;
    float U = a * u[0] + b * u[1] + c * u[2], V = a * v[0] + b * v[1] + c * v[2], wx = (x + 0.5f) * PX - HALF, wz = (y + 0.5f) * PX - HALF;
    V4 o;
    if (kind == 2) {
      o = smp(&VG, layer, U, V, per);
      int leaf = layer > 2;
      if (leaf && o.a < 0.30f) continue;
      if (leaf) { float g = dot3(o); if (o.a > 0.05f) o = mix4((V4){g, g, g, 1}, o, 0.74f); }
      o = mul(tint(o, leaf ? mul(col, 0.92f) : (V4){0.85f, 0.85f, 0.85f, 1}), 0.45f + 0.55f * shade);
    } else if (kind == 1) {
      o = smp(&TC, 4, wx * 0.052f, wz * 0.052f, PX * 0.052f);
      if (layer == 20) o = stone(wx, wz, z, o);
      else o = mul(o, 0.75f + 0.5f * noise(wx / 7, wz / 7).r);
    } else {
      int L = layer > 7 ? 7 : layer;
      o = smp(&SC, L, U * SCL[L], V * SCL[L], per * SCL[L]);
      if (L == 3) { float wl = (o.r + o.g + o.b) * 0.33f; o = mix4((V4){0.128f, 0.113f, 0.094f, 1}, mix4((V4){wl, wl, wl, 1}, o, 0.62f), 0.78f); o = mul(o, 5.6f); }
      o = mul(tint(o, col), L == 2 ? 1 : 1.12f);
      V4 g1 = noise(wx / 11, wz / 11), g3 = noise(U / 2.3f, V / 13);
      o = mul(o, 0.88f + 0.22f * g1.r);
      float run = ss(0.50f, 0.78f, g3.r * 0.62f + g1.g * 0.38f);
      if (L == 4) { float gl = dot3(o); o = mul(mix4((V4){gl * 1.06f, gl, gl * 0.92f, 1}, o, 0.70f), 0.90f + 0.34f * g1.b); o = mix4(o, (V4){0.055f, 0.054f, 0.045f, 1}, run * 0.45f); }
      if (L == 1 || L == 0) o = mix4(o, mul(o, 0.55f), run * 0.6f);
      if (L == 5) o = mix4(mul(o, 1 - 0.28f * run), (V4){0.17f, 0.085f, 0.045f, 1}, ss(0.56f, 0.76f, g3.g * 0.6f + g1.b * 0.4f) * 0.55f);
    }
    Z[k] = z; C[k] = o; K[k] = kind == 0 ? 1 : kind == 1 ? 3 : 2;
  }
}
int main(int n, char **v) {
  dir = v[1];
  N = n > 2 ? atoi(v[2]) : 8192;
  PX = 2 * HALF / N;
  H = load("height.f32", 0);
  M = load("mask.u8", 0);
  TC = texture("terrain.f32", 1024, 7);
  SC = texture("struct.f32", 1024, 8);
  VG = texture("veg.f32", 512, 9);
  NO = texture("noise.f32", 256, 1);
  size_t A = (size_t)N * N;
  Z = malloc(A * 4); G = malloc(A * 4); C = malloc(A * sizeof(V4)); K = calloc(A, 1);
#pragma omp parallel for schedule(dynamic, 32)
  for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) {
    float x = (i + 0.5f) * PX - HALF, z = (j + 0.5f) * PX - HALF, y = height(x, z), t = 0;
    size_t k = (size_t)j * N + i;
    C[k] = ground(x, z, y, &t);
    G[k] = y;
    Z[k] = y + t * 0.45f;
  }
  puts("ground");
  long len;
  float *R = load("roads.f32", &len);
  int nr = len / 32;
  for (int pass = 0; pass < 2; pass++) {
    // the nearest stretch of road decides, so bends and crossings have no seams
    float *best = malloc(A * 4), *al = malloc(A * 4), *sd = malloc(A * 4), *hw = malloc(A * 4);
    for (size_t k = 0; k < A; k++) best[k] = 9;
    for (int s = 0; s < nr; s++) {
      float *r = R + s * 8;
      if ((int)r[5] != pass) continue;
      float w = r[4], dx = r[2] - r[0], dz = r[3] - r[1], l2 = dx * dx + dz * dz;
      if (l2 < 1e-6f) continue;
      int x0 = (int)clampf((fminf(r[0], r[2]) - w + HALF) / PX, 0, N - 1), x1 = (int)clampf((fmaxf(r[0], r[2]) + w + HALF) / PX, 0, N - 1), y0 = (int)clampf((fminf(r[1], r[3]) - w + HALF) / PX, 0, N - 1), y1 = (int)clampf((fmaxf(r[1], r[3]) + w + HALF) / PX, 0, N - 1);
      for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) {
        float x = (i + 0.5f) * PX - HALF, z = (j + 0.5f) * PX - HALF, t = clampf(((x - r[0]) * dx + (z - r[1]) * dz) / l2, 0, 1);
        float qx = x - r[0] - dx * t, qz = z - r[1] - dz * t, d = hypotf(qx, qz);
        size_t k = (size_t)j * N + i;
        if (d > w || d / w >= best[k]) continue;
        best[k] = d / w; hw[k] = w; al[k] = r[6] + (r[7] - r[6]) * t; sd[k] = (qx * -dz + qz * dx) > 0 ? d : -d;
      }
    }
#pragma omp parallel for schedule(dynamic, 32)
    for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) {
      size_t k = (size_t)j * N + i;
      if (best[k] > 1) continue;
      float x = (i + 0.5f) * PX - HALF, z = (j + 0.5f) * PX - HALF, w = hw[k], u = fabsf(sd[k]);
      V4 c;
      float a;
      if (pass) {
        V4 n1 = noise(x / 9, z / 9), n2 = noise(x / 61, z / 61);
        float edge = w - u - n1.r * 0.55f;
        if (edge < 0) continue;
        c = mix4(smp(&TC, 5, x * 0.21f, z * 0.21f, PX * 0.21f), smp(&TC, 5, z * 0.047f, x * 0.047f, PX * 0.047f), 0.4f);
        c = mul(c, (0.95f + 0.5f * n2.g) * (1 - 0.17f * expf(-powf((u - 1.75f) * 1.7f, 2))));
        float wear = 0.35f + 0.65f * ss(0.30f, 0.62f, n1.g * 0.6f + n2.b * 0.4f), aa = PX * 0.7f;
        if (w > 2.9f && w < 6) {
          float mid = (1 - ss(0.06f, 0.10f + aa, u)) * (fmodf(al[k] / 7, 1) < 0.5f), side = 1 - ss(0.055f, 0.055f + aa, fabsf(u - (w - 0.75f)));
          c = mix4(c, (V4){0.62f, 0.42f, 0.07f, 1}, mid * wear * 0.8f);
          c = mix4(c, (V4){0.58f, 0.58f, 0.58f, 1}, side * wear * 0.6f);
        } else if (w >= 6) c = mix4(c, (V4){0.62f, 0.62f, 0.62f, 1}, fmaxf((1 - ss(0.22f, 0.22f + aa, u)) * (fmodf(al[k] / 24, 1) < 0.6f), 1 - ss(0.16f, 0.16f + aa, fabsf(u - (w - 1.6f)))) * (0.4f + 0.5f * wear));
        V4 d = smp(&TC, 6, x * 0.3f, z * 0.3f, PX * 0.3f);
        c = mix4(c, mul(d, 0.8f), clampf(ss(1.3f, 0, edge + n2.r * 0.9f - 0.4f) * 0.9f + ss(0.62f, 0.85f, n2.a) * 0.45f, 0, 1));
        a = 1;
      } else {
        V4 n1 = noise(x / 5, z / 5), n2 = noise(x / 47, z / 47), n3 = noise(al[k] / 90, 0.37f);
        float xx = sd[k] + (n3.r - 0.5f) * 0.9f, q = fabsf(xx), rw = 0.24f + 0.10f * n2.g, rut = expf(-powf((q - 0.84f) / rw, 2)), ridge = expf(-powf(q / 0.42f, 2));
        c = mix4(smp(&TC, 6, x * 0.3f, z * 0.3f, PX * 0.3f), smp(&TC, 6, z * 0.083f, x * 0.083f, PX * 0.083f), 0.35f);
        float g = dot3(c);
        c = mul(mix4((V4){g, g, g, 1}, c, 0.66f), 0.62f + 0.42f * n2.r);
        c = mix4(c, tint(c, (V4){1.30f, 1.22f, 1.12f, 1}), rut * 0.75f);
        c = mix4(c, tint(smp(&TC, 0, x * 0.24f, z * 0.24f, PX * 0.24f), macro(x, z)), ridge * ss(0.42f, 0.66f, n1.b * 0.55f + n2.b * 0.55f) * 0.85f);
        a = ss(0, 1.1f, w - u - n1.r * 0.7f) * 0.94f;
      }
      C[k] = mix4(C[k], c, a);
      Z[k] = mixf(Z[k], G[k] + 0.03f, a);
    }
    free(best); free(al); free(sd); free(hw);
  }
  puts("roads");
  float *T = load("tris.f32", &len);
  long nt = len / 76;
  for (long i = 0; i < nt; i++) {
    float *q = T + i * 19;
    int l = (int)(q[18] + 0.5f);
    tri(q, 5, l, (V4){powf(q[15], 2.2f), powf(q[16], 2.2f), powf(q[17], 2.2f), 1}, 1, l >= 20 ? 1 : 0);
  }
  puts("houses");
  float *P = load("plants.f32", 0), *E = load("trees.f32", &len);
  int sp = (int)P[0];
  long off[32], cnt[32], o = 1 + sp;
  for (int s = 0; s < sp; s++) { cnt[s] = (long)P[1 + s]; off[s] = o; o += cnt[s] * 7; }
  long ne = len / 24;
  for (long i = 0; i < ne; i++) {
    float *q = E + i * 6;
    int s = (int)q[0];
    float c = cosf(q[4]) * q[5], e = sinf(q[4]) * q[5], h1 = hash(q[1], q[3]), h2 = hash(q[3] + 7.7f, q[1] + 7.7f), k = 0.82f + 0.36f * h2;
    V4 t = {mixf(0.86f, 1.24f, h1) * k, mixf(0.90f, 1.06f, h1) * k, mixf(0.80f, 0.86f, h1) * k, 1};
    for (long j = 0; j < cnt[s]; j += 3) {
      float r[15];
      float *a = P + off[s] + j * 7;
      for (int m = 0; m < 3; m++) {
        float *b = a + m * 7;
        r[m * 5] = q[1] + b[0] * c + b[2] * e; r[m * 5 + 1] = q[2] + b[1] * q[5]; r[m * 5 + 2] = q[3] - b[0] * e + b[2] * c; r[m * 5 + 3] = b[3]; r[m * 5 + 4] = b[4];
      }
      tri(r, 5, (int)(a[5] + 0.5f), t, (a[6] + a[13] + a[20]) / 3, 2);
    }
  }
  puts("plants");
  float *O = malloc(A * 12);
  for (size_t k = 0; k < A; k++) { O[k * 3] = C[k].r; O[k * 3 + 1] = C[k].g; O[k * 3 + 2] = C[k].b; }
  save("color.f32", O, A * 12);
  save("z.f32", Z, A * 4);
  save("ground.f32", G, A * 4);
  save("kind.u8", K, A);
  return 0;
}
