"""Light, water and film for the picture paint.c made:  python3 tools/br-map/develop.py /tmp/map 8192"""
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
d, N = sys.argv[1], int(sys.argv[2])
f = lambda n, *s: np.memmap(f'{d}/{n}', np.float32, 'r', shape=(N, N, *s))
Z, G = f('z.f32'), f('ground.f32')
K = np.memmap(f'{d}/kind.u8', np.uint8, 'r', shape=(N, N))
px = 2048 / N
noise = np.fromfile(f'{d}/noise.f32', np.float32).reshape(256, 256, 4)
def nz(sx, sy, c, rot=0.0, ox=0.0):
    a, b = np.cos(rot), np.sin(rot)
    u, v = ((xx * a + yy * b) / sx + ox) * 256, ((yy * a - xx * b) / sy + ox) * 256
    i, j = np.floor(u).astype(np.int32), np.floor(v).astype(np.int32)
    u, v = (u - i).astype(np.float32), (v - j).astype(np.float32)
    t = noise[..., c]
    return (t[j & 255, i & 255] * (1 - u) + t[j & 255, (i + 1) & 255] * u) * (1 - v) + (t[(j + 1) & 255, i & 255] * (1 - u) + t[(j + 1) & 255, (i + 1) & 255] * u) * v
# shrimp ponds, as in island.ts
PONDS = ((35, 665, 24, 17), (92, 682, 24, 17), (150, 688, 26, 17), (38, 706, 24, 15), (96, 722, 24, 15))
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
top = np.maximum(Z, 0)
# sun from the top left, 40 degrees up: the shadow height travels down the diagonal once
drop = px * np.sqrt(2) * np.tan(np.radians(40))
S = np.empty_like(top)
S[0] = top[0]
prev = top[0].copy()
lit = np.ones((N, N), np.float32)
for j in range(1, N):
    s = np.empty(N, np.float32)
    s[0] = -99
    s[1:] = prev[:-1] - drop
    lit[j] = 1 - np.clip((s - top[j]) / 0.5, 0, 1)
    prev = np.maximum(s, top[j])
lit = gaussian_filter(lit, 0.18 / px)
# everything below works on one strip of the picture at a time
ROWS = N // 16
def strip(q):
    global xx, yy
    pad = int(30 / px)
    r0, r1 = q * ROWS, (q + 1) * ROWS
    a0, a1 = max(0, r0 - pad), min(N, r1 + pad)
    cut = lambda a: a[r0 - a0:r1 - a0]
    yy, xx = np.meshgrid((np.arange(r0, r1, dtype=np.float32) + .5) * px - 1024, (np.arange(N, dtype=np.float32) + .5) * px - 1024, indexing='ij')
    t, z, g0, k, sh = top[a0:a1], Z[r0:r1], np.asarray(G[a0:a1]), K[r0:r1], lit[r0:r1]
    # slopes facing the sun are brighter; crowns are softened, a leaf is not a slope
    sm = np.where(K[a0:a1] == 2, gaussian_filter(t, 0.45 / px), gaussian_filter(t, 0.12 / px))
    gy, gx = (cut(v) for v in np.gradient(sm, px))
    gx, gy = np.clip(gx, -2.2, 2.2), np.clip(gy, -2.2, 2.2)
    l = 1 / np.sqrt(1 + gx * gx + gy * gy)
    e = np.radians(40)
    h = np.cos(e) / np.sqrt(2)
    ndl = np.clip((gx * h + np.sin(e) + gy * h) * l, 0, 1)
    ndl = np.where(k == 2, 0.30 + 0.70 * ndl, ndl)
    # how much sky a spot sees
    ao = np.ones_like(l)
    for r, w in ((0.8, 0.16), (2.5, 0.085), (9, 0.030)):
        ao *= 1 - np.clip((cut(gaussian_filter(t, r / px, truncate=3)) - cut(t)) * w, 0, 0.55)
    A = lambda *v: np.array(v, np.float32)
    C = np.asarray(color[r0:r1])
    # the meadow of the game is a dusty olive, not a lawn
    lum = (C @ A(.3, .59, .11))[..., None]
    C = lum + (C - lum) * np.where(k == 0, 0.80, 0.92)[..., None]
    C = C * ((ndl * sh)[..., None] * A(1.62, 1.44, 1.14) + (ao * (0.55 + 0.45 * l))[..., None] * A(0.34, 0.41, 0.52)) * 1.02
    g = cut(g0)
    if (z < 0.06).any():
        inland = (1 - ss(0.98, 1.05, np.hypot((xx - 735) / 188, (yy - 248) / 172))) * (1 - ss(1.2, 2.2, -g))
        for x, z0, w, h in PONDS:
            inland = np.where((np.abs(xx - x) < w + 4) & (np.abs(yy - z0) < h + 4), 1, inland)
        inland = inland.astype(np.float32)
        dep = np.clip(-g, 0, None)
        path = (dep + (nz(210, 210, 0) - .5) * 0.5 * ss(0.5, 3, -g)).clip(0)[..., None] * 1.55
        bed = A(0.50, 0.42, 0.28) * (0.80 + 0.40 * nz(46, 46, 1)[..., None])
        # reefs and weed lie dark on the shallow floor
        weed = ss(0.56, 0.70, nz(150, 150, 2, .4) * .55 + nz(38, 38, 0, .9) * .45) * ss(0.7, 1.8, -g) * (1 - ss(5, 9, -g))
        bed = bed * (1 - 0.72 * weed[..., None] * A(1, .82, .78))
        ext = np.exp(-path * A(0.62, 0.20, 0.15))
        body = A(0.008, 0.062, 0.088) + A(0.042, 0.188, 0.152) * np.exp(-path * 0.24)
        # wind on the water: broad gusts, and a fine chop that only shows close up
        gust = nz(640, 300, 0, .62) * .55 + nz(233, 140, 2, .3, .2) * .45
        chop = nz(31, 11, 0, .62 + .0) * .5 + nz(17.3, 6.1, 1, .85) * .3 + nz(7.7, 3.3, 3, .4) * .2
        W = (bed * ext * 0.86 + body * (1 - ext)) * (0.80 + 0.26 * gust + 0.17 * (chop - .5))[..., None] * 1.2
        murk = A(0.085, 0.088, 0.052) * (0.8 + 0.4 * nz(40, 40, 1)[..., None]) * (0.75 + 0.5 * np.exp(-dep * 0.8)[..., None])
        W = W + (murk - W) * inland[..., None]
        W = W * (0.52 + 0.48 * sh[..., None])
        # surf: a bright lip on the sand and two broken lines behind it
        br = nz(27, 27, 3) * .6 + nz(7, 7, 2) * .4
        line = lambda c, w, th: np.exp(-((-g - c - (br - .5) * 0.5) / w) ** 2) * ss(th, th + .16, br)
        foam = np.clip(line(0.06, 0.11, .30) * .85 + line(0.52, 0.10, .50) * .45 + line(1.15, 0.13, .60) * .28, 0, 1) * (1 - inland)
        W = W + (A(.80, .84, .84) * (0.35 + 0.65 * sh[..., None]) - W) * foam[..., None]
        C = C + (W - C) * np.clip((0.05 - z) / 0.16, 0, 1)[..., None]
    # a little air between the lens and the ground, then the film curve of the game
    C = (C * 0.97 + A(0.30, 0.36, 0.42) * 0.018) * 1.06
    C = np.clip((C * (2.51 * C + 0.03)) / (C * (2.43 * C + 0.59) + 0.14), 0, 1)
    s = np.where(C <= 0.0031308, C * 12.92, 1.055 * C ** (1 / 2.4) - 0.055)
    return (np.clip(s, 0, 1) * 255 + .5).astype(np.uint8)
color = f('color.f32', 3)
if __name__ == '__main__':
    with Pool(4) as p:
        Image.fromarray(np.concatenate(p.map(strip, range(16), chunksize=1))).save(f'{d}/aerial.png', compress_level=1)
