"""Brick, floor boards, water ripples and the grass tuft, drawn from nothing but noise and geometry.
Replaces layers 2 and 3 of the structure strips, water_normal.jpg and layer 8 of the plant strips."""
import os
import cv2
import numpy as np

O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/br/')
S = 1024


def noise(seed, beta=2.0, ax=1.0, ay=1.0, lo=0, hi=1e9, s=S):
    """Tileable noise with a power-law spectrum, stretched by ax and ay."""
    f = np.fft.fft2(np.random.default_rng(seed).standard_normal((s, s)))
    k1 = np.fft.fftfreq(s) * s
    k = np.sqrt((k1[None] * ax) ** 2 + (k1[:, None] * ay) ** 2)
    k[0, 0] = 1
    g = k ** (-beta / 2) * (k >= lo) * (k <= hi)
    g[0, 0] = 0
    n = np.real(np.fft.ifft2(f * g))
    return ((n - n.mean()) / n.std()).astype(np.float32)


def normal(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    l = 1 / np.sqrt(dx * dx + dy * dy + 1)
    return -dx * l, dy * l


def pack(nx, ny, h):
    return np.dstack([np.clip(h, 0, 1) * 255, (ny * .5 + .5) * 255, (nx * .5 + .5) * 255]).clip(0, 255).astype(np.uint8)


def mean_to(a, rgb):
    """Shifts the average so walls keep the brightness the scenes were lit for."""
    return np.clip(a * (np.array(rgb, np.float32) / a.mean((0, 1))), 0, 255)


yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)


def brick():
    rows, cols = 30, 9
    R = np.random.default_rng(11)
    wob = noise(1, 1.8, lo=6, hi=90) * 1.3
    wob2 = noise(2, 1.8, lo=6, hi=90) * 1.3
    v = (yy + wob) / S * rows
    r = np.floor(v).astype(int) % rows
    jog = R.uniform(-.05, .05, rows)
    u = (xx + wob2) / S * cols + .5 * (r % 2) + jog[r]
    c = np.floor(u).astype(int) % cols
    fu, fv = u % 1, v % 1
    # distance to the joint in pixels; corners crumble
    d = np.minimum(np.minimum(fu, 1 - fu) * S / cols, np.minimum(fv, 1 - fv) * S / rows)
    d += np.clip(noise(3, 1.2, lo=20) - 1.1, 0, 3) * -2.2
    face = np.clip((d - 1.8) / 1.8, 0, 1)
    fine, mid, big = noise(4, .7, lo=40), noise(5, 1.6, lo=10), noise(6, 2.6, hi=12)
    tone = R.normal(0, 1, (rows, cols))[r, c]
    warm = R.normal(0, 1, (rows, cols))[r, c]
    burnt = (R.random((rows, cols)) < .07)[r, c]
    col = np.dstack([158 + 13 * tone + 5 * warm, 91 + 9 * tone - 3 * warm, 66 + 7 * tone - 5 * warm])
    col *= (1 + .055 * fine + .06 * mid + .05 * big)[..., None]
    col *= np.where(burnt, .62, 1)[..., None]
    lime = np.clip(noise(7, 2.2, ax=.7, ay=.3, lo=3) - 1.25, 0, 1)[..., None]
    col = col * (1 - .45 * lime) + np.array([196, 188, 172]) * .45 * lime
    mortar = np.dstack([128 + 12 * mid + 9 * fine, 120 + 12 * mid + 9 * fine, 108 + 11 * mid + 9 * fine]) * (.72 + .28 * np.clip(d / 2.0, 0, 1))[..., None]
    a = mortar * (1 - face[..., None]) + col * face[..., None]
    h = face * (.72 + .05 * tone + .035 * fine) + (1 - face) * (.18 + .03 * fine)
    nx, ny = normal(cv2.GaussianBlur(h.astype(np.float32), (0, 0), .8), 4.6)
    return mean_to(a, (157, 107, 82)), pack(nx, ny, h)


def boards():
    R = np.random.default_rng(23)
    n = 8
    row = np.floor(yy / S * n).astype(int)
    cut = np.array([.93, .58, .90, .61, .95, .55, .92, .60])
    x = xx / S
    brd = row * 2 + (x > cut[row])
    f = np.zeros((S, S), np.float32)
    v = (yy / S * n) % 1
    low = noise(31, 2.4, ax=1.0, ay=.35, lo=1, hi=14)
    for b in range(n * 2):
        m = brd == b
        heart = R.uniform(-.6, 1.6)
        q = (v - heart) * R.uniform(5.5, 9.5)
        sway = low * R.uniform(.35, .8) + np.sin(x * 2 * np.pi * R.integers(1, 3) + R.uniform(0, 6)) * R.uniform(.1, .45)
        g = np.sqrt(np.abs(q + sway) ** 2 + .35) * 1.25
        for _ in range(R.poisson(.9)):
            kx, ky, ks = R.uniform(0, 1), b // 2 + R.uniform(.15, .85), R.uniform(8, 17)
            dx = ((xx - kx * S + S / 2) % S - S / 2) / 1.7
            dy = yy - ky * S / n
            g = g + 5.5 * np.exp(-np.sqrt(dx * dx + dy * dy + 9) / ks)
        f[m] = g[m]
    ring = f % 1
    late = np.exp(-((ring - .82) / .11) ** 2) + .35 * ring  # the dark line that closes each year
    fibre = noise(32, 1.0, ax=.05, ay=1.0, lo=6)
    pore = np.clip(noise(33, .7, ax=.07, ay=1.0, lo=60) - 1.3, 0, 2)
    dirt = noise(34, 2.4, hi=24)
    tone = R.normal(0, 1, 16)[brd]
    t = np.clip(.50 + .10 * tone - .30 * late + .055 * fibre - .14 * pore + .07 * dirt, 0, 1)[..., None]
    a = np.array([62, 46, 33]) * (1 - t) + np.array([176, 143, 108]) * t
    gap = np.minimum(np.minimum(v, 1 - v) * S / n, np.where(x > cut[row], np.minimum(x - cut[row], 1 - x), np.minimum(cut[row] - x, x)) * S)
    g = np.clip((gap - .8) / 2.2, 0, 1)
    a = a * (.25 + .75 * g)[..., None]
    for b in range(n):  # two nails at every end
        for ex in (cut[b] - .012, cut[b] + .012, .012, .988):
            for ey in (.22, .78):
                r = np.hypot(xx - ex * S, yy - (b + ey) * S / n)
                a *= (1 - .6 * np.clip(3.2 - r, 0, 1))[..., None]
    h = .75 * g + .05 * tone * g - .06 * late - .05 * pore + .02 * fibre
    nx, ny = normal(h.astype(np.float32), 2.6)
    return mean_to(a, (114, 90, 68)), pack(nx, ny, h)


def water(s=512):
    """Short wind waves from one quarter, crests narrower than troughs."""
    k1 = np.fft.fftfreq(s) * s
    kx, ky = np.meshgrid(k1, k1)
    k = np.hypot(kx, ky)
    k[0, 0] = 1
    out = np.zeros((s, s))
    for seed, wind, spread, lo, hi, beta, amp in ((41, .9, 3, 5, 18, 1.2, .62), (42, 1.35, 2, 12, 46, 1.8, .70), (43, .45, 1, 34, 130, 2.6, .55)):
        way = np.abs(np.cos(np.arctan2(ky, kx) - wind)) ** spread
        f = np.fft.fft2(np.random.default_rng(seed).standard_normal((s, s))) * k ** (-beta / 2) * way * (k >= lo) * (k <= hi)
        n = np.real(np.fft.ifft2(f))
        n = (n - n.mean()) / n.std()
        n = n - .16 * n * n
        gx, gy = np.gradient(n)
        out = out + n * amp / np.hypot(gx, gy).std()
    out = out.astype(np.float32)
    dx, dy = (np.roll(out, -1, 1) - np.roll(out, 1, 1)) / 2, (np.roll(out, -1, 0) - np.roll(out, 1, 0)) / 2
    q = .165 / np.hypot(dx.std(), dy.std()) * 1.35
    nx, ny = -dx * q, dy * q
    l = np.sqrt(nx * nx + ny * ny + 1)
    return np.dstack([(1 / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (nx / l * .5 + .5) * 255]).clip(0, 255).astype(np.uint8)


def tuft(s=512, k=4):
    """Blades rooted along the top edge (the strip is stored upside down), back ones darker."""
    R = np.random.default_rng(57)
    N = s * k
    col = np.zeros((N, N, 3), np.float32)
    al = np.zeros((N, N), np.uint8)
    B = 50
    for i in range(B):
        z = i / B
        x0 = N * R.uniform(.17, .79)
        side = (x0 / N - .48) * .8 + R.normal(0, .30)
        L = N * (.52 + .42 * R.random()) * (1 - .25 * abs(side))
        t = np.linspace(0, 1, 26)
        px = x0 + side * N * .42 * t ** 1.7 + R.normal(0, .012) * N * np.sin(t * 3)
        py = L * (t - .16 * abs(side) * t ** 3)
        w = N * R.uniform(.0085, .0165) * (1 - t) ** .62 * (.55 + .45 * np.minimum(1, t * 6))
        dx, dy = np.gradient(px), np.gradient(py)
        l = np.hypot(dx, dy)
        ox, oy = -dy / l * w, dx / l * w
        hue = np.array([R.uniform(76, 112), R.uniform(126, 158), R.uniform(14, 34)]) * (.62 + .52 * z)
        if R.random() < .1:
            hue = np.array([150, 138, 62]) * (.6 + .5 * z)
        for a, b in zip(range(25), range(1, 26)):
            shade = .56 + .60 * t[a]
            for sg, m in ((1, 1.0), (-1, .80)):  # a crease down the middle
                q = np.array([[px[a], py[a]], [px[a] + sg * ox[a], py[a] + sg * oy[a]], [px[b] + sg * ox[b], py[b] + sg * oy[b]], [px[b], py[b]]], np.int32)
                cv2.fillConvexPoly(col, q, tuple(float(c) for c in (hue * shade * m)[::-1]))
                cv2.fillConvexPoly(al, q, 255)
    a = cv2.resize(al, (s, s), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    c = cv2.resize(col * (al[..., None] > 0), (s, s), interpolation=cv2.INTER_AREA)
    # colour spreads beyond the edges so mip levels do not pick up black
    fill, wt = c.copy(), a.copy()
    for r in (2, 5, 12, 30, 80):
        cb, wb = cv2.GaussianBlur(c, (0, 0), r), cv2.GaussianBlur(a, (0, 0), r)
        need = (wt < .02)[..., None]
        fill = np.where(need, cb, fill)
        wt = np.where(wt < .02, wb, wt)
    return np.clip(fill / np.maximum(wt, 1e-3)[..., None], 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)


def patch(name, layer, img, size, q):
    f = O + name
    s = cv2.imread(f)
    s[layer * size:(layer + 1) * size] = img if img.ndim == 3 else img[..., None]
    cv2.imwrite(f, s, [cv2.IMWRITE_JPEG_QUALITY, q])


if __name__ == '__main__':
    for i, make in ((2, brick), (3, boards)):
        a, n = make()
        patch('struct_color.jpg', i, a[..., ::-1].astype(np.uint8), S, 86)
        patch('struct_normal.jpg', i, n, S, 88)
    cv2.imwrite(O + 'water_normal.jpg', water(), [cv2.IMWRITE_JPEG_QUALITY, 90])
    c, a = tuft()
    patch('veg_color.jpg', 8, c, 512, 90)
    patch('veg_alpha.jpg', 8, a, 512, 92)
