"""One 1024 px sheet for every garment and face. Cloth: r,g = slope of the folds, b = shade. Face: r = hair (brows full, scalp half), g = lips, b = shade."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from avatar_wear import RECT, WRAP, ss

N = 2048


def low(h, w, sy, sx, g):
    """smooth noise, periodic across, unit spread"""
    u = gaussian_filter(g.normal(size=(h, w)), (sy, sx), mode=('reflect', 'wrap'))
    return u / u.std()


def buckle(h, w, lam, ang, seed, steps=14, r=.7):
    """A few steps of Swift-Hohenberg from noise: folds that start, fork and die out like cloth pushed together. ang turns them; 0 = across the limb."""
    g = np.random.default_rng(seed)
    H = h + 64
    u = g.normal(size=(H, w))
    ky = np.fft.fftfreq(H)[:, None] * lam
    kx = np.fft.fftfreq(w)[None] * lam
    c, s = np.cos(ang), np.sin(ang)
    kn, kt = ky * c + kx * s, -ky * s + kx * c
    L = r - (1 - (kn ** 2 + kt ** 2)) ** 2 * .8 - 1.1 * kt ** 2
    E = 1 / (1 - .5 * np.maximum(L, -30))
    u *= .05
    for _ in range(steps):
        u = np.fft.ifft2(np.fft.fft2(u - .5 * u ** 3) * E).real
    u = u / (np.abs(u).std() * 2 + 1e-9)
    # bend the pattern so no two folds run parallel for long
    Y, X = np.meshgrid(np.arange(H), np.arange(w), indexing='ij')
    u = map_coordinates(u, [Y + low(H, w, 40, 40, g) * lam * .5, X + low(H, w, 40, 40, g) * lam * .4], order=1, mode='grid-wrap')
    u = np.tanh(u * 1.3)
    # sharp crests, wide valleys
    u = np.where(u > 0, u ** 1.5, u * .5)
    a = np.clip(.62 + .5 * low(H, w, 26, 26, g), 0, 1.5)
    return (u * a)[32:32 + h]


def folds(h, w, mix, seed):
    """mix: list of (amplitude map, wavelength px, angle)"""
    g = np.random.default_rng(seed)
    o = np.zeros((h, w))
    for i, (a, lam, ang) in enumerate(mix):
        o += a * buckle(h, w, lam, ang, seed + i * 7)
    # crumple left over from being worn
    c = low(h, w, 10, 10, g) * .5 + low(h, w, 4, 4, g) * .12
    return gaussian_filter(o, (1.2, 1.2), mode=('reflect', 'wrap')) + c


def put(sheet, rect, height, mm, shade=None, k=1.0):
    """height in mm on the inner lattice (periodic across); mm = size of a texel (x, y)."""
    x0, y0, w, h = (int(round(v * N)) for v in RECT[rect])
    inner = int(round(w / (1 + 2 * WRAP)))
    H, W = height.shape
    yy = np.linspace(0, H - 1, h)
    xx = (np.arange(w) + .5) / w * (1 + 2 * WRAP) - WRAP
    X, Y = np.meshgrid(xx * W, yy)
    hh = map_coordinates(height, [Y, X], order=1, mode='grid-wrap')
    gy, gx = np.gradient(hh)
    gx = gx / mm[0]
    gy = gy / mm[1]
    cav = hh - gaussian_filter(hh, 9)
    b = np.clip(.80 + cav * .075, .45, 1)
    if shade is not None:
        b = b * map_coordinates(shade, [Y, X], order=1, mode='grid-wrap')
    sheet[y0:y0 + h, x0:x0 + w, 0] = np.clip(.5 + gx * .8 * k, 0, 1)
    sheet[y0:y0 + h, x0:x0 + w, 1] = np.clip(.5 + gy * .8 * k, 0, 1)
    sheet[y0:y0 + h, x0:x0 + w, 2] = b


def cloth(sheet):
    # sleeve: 0.36 m round, s from -0.05 to 1.05
    h, w = 512, 230
    s = (np.linspace(0, 1, h) - .05) * 1.1
    s = s[:, None] * np.ones((1, w))
    th = (np.linspace(0, 1, w, endpoint=False)[None] - .5) * 2 * np.pi * np.ones((h, 1))
    el = np.exp(-((s - .5) / .10) ** 2)
    inn = .55 + .45 * np.cos(th - np.pi)  # inside of the bend
    H = folds(h, w, [(2.6 * el * inn + 1.5 * np.exp(-((s - .93) / .09) ** 2) + .55 * ss(.1, .3, s), 34, .12), (1.5 * np.exp(-((s - .22) / .16) ** 2) + 1.0 * el, 42, .62), (1.3 * np.exp(-((s - .30) / .16) ** 2) + .7 * np.exp(-((s - .72) / .1) ** 2), 40, -.6)], 3)
    put(sheet, 'arm', H, (1.4, 1.35))
    # leg: 0.52 m round
    s = (np.linspace(0, 1, h) - .08) * 1.12
    s = s[:, None] * np.ones((1, w))
    kn = np.exp(-((s - .5) / .085) ** 2)
    back = .5 + .5 * np.sin(np.abs(th)) * 0 + .5 * (np.cos(th * 2) < 0)
    H = folds(h, w, [(3.0 * kn + 2.4 * np.exp(-((s - .84) / .10) ** 2) + .5 * ss(.05, .3, s), 30, .08), (2.8 * np.exp(-((s - .06) / .13) ** 2) + 1.2 * np.exp(-((s - .34) / .1) ** 2), 40, .75), (2.6 * np.exp(-((s - .08) / .12) ** 2) + 1.4 * np.exp(-((s - .66) / .1) ** 2), 38, -.72)], 21)
    seam = np.ones_like(s)
    for a in (0, np.pi):
        d = np.abs((th - a + np.pi) % (2 * np.pi) - np.pi) * 83
        H -= 1.1 * np.exp(-(d / 2.2) ** 2)
        seam *= 1 - .25 * np.exp(-(d / 2.2) ** 2)
    put(sheet, 'leg', H, (2.0, 1.95), seam)
    # trunk: 1.05 m round, 0.65 m tall
    h, w = 512, 457
    y = .93 + .65 * np.linspace(0, 1, h)[:, None] * np.ones((1, w))
    th = (np.linspace(0, 1, w, endpoint=False)[None] - .5) * 2 * np.pi * np.ones((h, 1))
    side = np.exp(-((np.abs(th) - np.pi / 2) / .5) ** 2)
    waist = np.exp(-((y - 1.10) / .07) ** 2)
    pit = np.exp(-((y - 1.33) / .08) ** 2) * np.exp(-((np.abs(th) - 1.25) / .5) ** 2)
    left, right = (th < 0) * 1., (th >= 0) * 1.
    H = folds(h, w, [(2.6 * waist * (.5 + .6 * side) + .45, 40, .05), (3.0 * pit * right + 1.3 * waist * side * left + .8 * np.exp(-((y - 1.24) / .06) ** 2) * left, 46, .72), (3.0 * pit * left + 1.3 * waist * side * right + .8 * np.exp(-((y - 1.24) / .06) ** 2) * right, 46, -.72)], 40)
    d = np.abs(np.abs(th) - np.pi / 2) * 160
    H -= 1.0 * np.exp(-(d / 2.4) ** 2) * (y < 1.34)
    put(sheet, 'torso', H, (2.3, 1.3), 1 - .2 * np.exp(-(d / 2.4) ** 2) * (y < 1.34))


def shoes(sheet):
    for name, tall, W, Hh in (('boot', .36, 230, 512), ('sneaker', .16, 230, 256)):
        y = tall * np.linspace(0, 1, Hh)[:, None] * np.ones((1, W))
        th = (np.linspace(0, 1, W, endpoint=False)[None] - .5) * 2 * np.pi * np.ones((Hh, 1))
        x = th * (.055 if name == 'boot' else .05) * 1000  # mm across the front
        H = folds(Hh, W, [(1.3 * np.exp(-((y - .15) / .035) ** 2), 26, .05)], 60)
        b = np.ones_like(y)
        lo, hi = (.115, .30) if name == 'boot' else (.060, .112)
        zone = ss(lo - .006, lo, y) * (1 - ss(hi, hi + .006, y))
        ap = 11 + (7 if name == 'boot' else 9) * (1 - np.clip((y - lo) / (hi - lo), 0, 1)) * .5
        gap = np.exp(-(np.maximum(0, np.abs(x) - ap * .55) / 1.6) ** 2) * zone
        H -= 1.6 * gap
        b *= 1 - .35 * gap
        p = .0165 if name == 'boot' else .0125
        t = (y - lo) / p
        for sg in (-1, 1):  # crossing laces
            c = np.abs(((t - sg * x / (2 * ap)) + .5) % 1 - .5) * p * 1000
            l = np.exp(-(c / 1.5) ** 4) * (np.abs(x) < ap + 1) * zone
            H += 1.5 * l
            b *= 1 - .45 * l
        e = np.hypot(np.abs(x) - ap - 3, (((t + .5) % 1) - .5) * p * 1000)
        b *= 1 - .6 * np.exp(-(e / 1.7) ** 4) * zone
        for yy in ((.055, .115, .305) if name == 'boot' else (.045, .10)):
            b *= 1 - .3 * np.exp(-((y - yy) * 1000 / 1.0) ** 2)
            H -= .7 * np.exp(-((y - yy) * 1000 / 1.4) ** 2)
        q = np.abs(np.abs(th) - 2.0) * 52
        H -= .8 * np.exp(-(q / 1.5) ** 2)
        b *= 1 - .25 * np.exp(-(q / 1.2) ** 2)
        put(sheet, name, H, (1.45, tall * 1000 / Hh), b)


def raster(m, uv, attrs, size, depth=None):
    """Attributes interpolated into texture space, plus coverage. With depth, the outermost surface wins."""
    Z = np.full((size, size), -1e9)
    k = attrs.shape[1]
    out = np.zeros((size, size, k))
    cov = np.zeros((size, size), bool)
    P = uv * size - .5
    for f in m.f:
        p = P[f]
        lo = np.maximum(np.floor(p.min(0)).astype(int), 0)
        hi = np.minimum(np.ceil(p.max(0)).astype(int), size - 1)
        if (hi < lo).any() or (hi - lo).max() > size * .5:
            continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
        (ax, ay), (bx, by), (cx, cy) = p
        D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(D) < 1e-9:
            continue
        a = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / D
        b = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / D
        c = 1 - a - b
        s = (a >= -.01) & (b >= -.01) & (c >= -.01)
        if depth is not None:
            q = a * depth[f[0]] + b * depth[f[1]] + c * depth[f[2]]
            s &= q > Z[Y, X]
            Z[Y[s], X[s]] = q[s]
        v = a[..., None] * attrs[f[0]] + b[..., None] * attrs[f[1]] + c[..., None] * attrs[f[2]]
        out[Y[s], X[s]] = v[s]
        cov[Y[s], X[s]] = True
    return out, cov


def head_uv(b, v):
    """cylinder round the head; 0..1 inside the face rectangle"""
    J = b.P['Head']
    c = np.array([0, 0, J[2] - .012])
    t = np.arctan2(-(v[:, 0] - c[0]), -(v[:, 2] - c[2]))
    y0 = J[1] - .055
    # eyes, nose and mouth get about twice the picture the back of the head gets
    q = np.clip((v[:, 1] - y0) / .30, 0, 1)
    return .5 + warp(t / (2 * np.pi), .5, .62), np.where((q > 0) & (q < 1), HV + warp(q - HV, np.where(q > HV, 1 - HV, HV), .42), q)


HV = .43


def warp(x, r, k):
    """odd map of -r..r onto itself, steeper in the middle by 1 + k at the cost of the ends"""
    return x * (1 + k * (1 - np.abs(x / r) ** .9))


def radius(b, v):
    return np.hypot(v[:, 0], v[:, 2] - (b.P['Head'][2] - .012))


def behind(b, m, lips):
    """How deep a vertex round the mouth lies under the outer skin, 0..1 over four millimetres."""
    r = radius(b, m.v)
    im, cov = raster(m, m.a['fuv'], r[:, None], 512, r)
    c = np.clip((m.a['fuv'] * 512).astype(int), 1, 510)
    top = np.max([im[c[:, 1] + i, c[:, 0] + j, 0] for i in (-1, 0, 1) for j in (-1, 0, 1)], 0)
    v = b.B['V'][:13380][lips[:13380] > .5]
    lo, hi = v.min(0), v.max(0)
    near = (np.abs(m.v[:, 0]) < (hi[0] - lo[0]) * .62) & (np.abs(m.v[:, 1] - (lo[1] + hi[1]) / 2) < .013) & (m.v[:, 2] < J0(b))
    return np.where(near, ss(.0012, .0045, top - r), 0)


def J0(b):
    return b.P['Head'][2]


def buried(b, m):
    """faces of mouth, nostrils and sockets that lie behind the outer surface"""
    r = radius(b, m.v)
    im, cov = raster(m, m.a['fuv'], r[:, None], 256, r)
    c = m.a['fuv'][m.f].mean(1)
    i = np.clip((c * 256).astype(int), 0, 255)
    top = im[i[:, 1], i[:, 0], 0]
    J = b.P['Head'][1]
    y = m.v[m.f].mean(1)[:, 1]
    front = np.abs(c[:, 0] - .5) < .16
    return front & (r[m.f].mean(1) < top - .007) & (y > J - .005) & (y < J + .125)


def face(b, m, lips, ao, line):
    """1024 px anatomical face map: R = feathered brows (0.55..1) & hairline roots (0..0.5),
       G = sculpted gradient lips (lower face) + double-eyelid crease / lash-line / under-eye contour (eye zone),
       B = high-res baked ambient occlusion & soft micro-creases."""
    SZ = 1024
    att = np.concatenate([m.v, lips[:, None], ao[:, None]], 1)
    im, cov = raster(m, m.a['fuv'], att, SZ, radius(b, m.v))
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~cov, return_distances=False, return_indices=True)
    im = im[i[0], i[1]]
    x, y, z, lp, a = np.moveaxis(im, -1, 0)
    ey = [(b.B['V'][np.unique(b.B['G'][g][:, :, 0])]) for g in ('helper-l-eye', 'helper-r-eye')]
    ec = [(e.min(0) + e.max(0)) / 2 for e in ey]
    hair = np.zeros_like(x)
    eye_det = np.zeros_like(x)
    rng = np.random.default_rng(4)
    nz = gaussian_filter(rng.normal(size=x.shape), (1.0, 2.8), mode='wrap')
    nz /= nz.std()
    # fine high-frequency strand noise for individual feathered brow hairs
    fine_nz = gaussian_filter(rng.normal(size=x.shape), (0.6, 0.9), mode='wrap')
    fine_nz /= fine_nz.std()
    for c in ec:
        sg = np.sign(c[0])
        u = (x - c[0]) * sg * 1000  # mm outward from pupil center
        w = (y - c[1]) * 1000       # mm vertical from pupil center
        front = (z < c[2] + .028)
        # ---- 1. Natural hair-by-hair feathered Asian eyebrows
        lift, th0, th1 = (17.8, 2.0, 4.4) if b.f else (15.8, 3.0, 6.2)
        t = np.clip((u + 17.5) / 42.0, 0, 1)
        mid = lift + (3.8 if b.f else 2.6) * np.sin(np.clip(t * 1.14, 0, 1.14) * np.pi * .72) - 3.2 - 2.1 * ss(.64, 1, t)
        hw = (th1 * (1 - t) ** .78 + th0 * t ** .55 * .92) * .5 * ss(-.04, .16, t)
        inside = (u > -19.0) & (u < 25.5) & front
        # slanted hair-stroke modulation along brow growth direction
        stroke = 0.5 + 0.5 * np.sin((u * 1.95 - w * 1.15) * 1.6 + fine_nz * 1.8)
        d = np.abs(w - mid) - hw
        core = (1 - ss(-.6, 1.35, d + nz * .38))
        # softer lighter inner brow head, sleek defined arch & tail
        inner_fade = ss(-18.5, -10.5, u)
        outer_fade = 1 - ss(18.5, 25.0, u)
        br = core * inside * inner_fade * outer_fade * (0.68 + 0.32 * stroke)
        hair = np.maximum(hair, np.clip(br, 0, 1))
        # ---- 2. Anatomical eye detail: upper lash line, double-eyelid crease (ชั้นตา) & gentle under-eye contour
        et = np.clip((u + 14.5) / 30.5, 0, 1)
        eye_mask = (u > -16.5) & (u < 20.0) & (w > -13.5) & (w < 16.5) & front
        # natural almond upper eyelid margin arc
        upper_rim = 2.8 + (3.8 if b.f else 3.3) * np.sin(np.clip(et, 0, 1) * np.pi) ** 0.85 + 0.9 * et
        # upper lash-root soft liner shadow (hugs rim tightly, gently lifts at outer corner)
        d_lash = np.abs(w - (upper_rim + 0.7))
        lash_w = (1.55 if b.f else 1.25) * (0.55 + 0.65 * ss(0.08, 0.78, et)) * (1.0 - 0.35 * ss(0.85, 1.0, et))
        lash_line = np.exp(-((d_lash / np.maximum(lash_w, 0.4)) ** 2)) * ss(-14.0, -9.0, u) * (1 - ss(15.5, 19.5, u))
        # double eyelid supratarsal crease ~3.6-4.5mm above upper rim
        crease_h = upper_rim + (4.2 if b.f else 3.5) * (0.58 + 0.42 * np.sin(np.clip(et, 0, 1) * np.pi))
        d_cr = np.abs(w - crease_h)
        crease = np.exp(-((d_cr / (1.05 if b.f else 1.15)) ** 2)) * ss(-13.0, -7.5, u) * (1 - ss(14.5, 18.8, u))
        # subtle lower eyelid / aegyo-sal & outer lower corner warmth
        lower_arc = -4.6 - (2.2 if b.f else 1.9) * np.sin(np.clip(et, 0, 1) * np.pi) + 0.6 * et
        d_lo = np.abs(w - lower_arc)
        lower_soft = np.exp(-((d_lo / 1.9) ** 2)) * ss(-11.0, -4.0, u) * (1 - ss(14.0, 18.5, u))
        e_val = (lash_line * (0.78 if b.f else 0.56) + crease * (0.48 if b.f else 0.40) + lower_soft * (0.24 if b.f else 0.18)) * eye_mask
        eye_det = np.maximum(eye_det, np.clip(e_val, 0, 1))
    # ---- 3. Feathered scalp hairline with subtle baby-hair wisps
    top = b.body.v[:, 1].max()
    cc = np.array([0, top - .118, 0])
    hz = b.body.v[(np.abs(b.body.v[:, 1] - cc[1] - .03) < .03) & (np.abs(b.body.v[:, 0]) < .03), 2]
    cz = (hz.min() + hz.max()) / 2
    q = np.stack([x, y - cc[1], z - cz], -1)
    r = np.linalg.norm(q, axis=-1)
    ph = np.arccos(np.clip(q[..., 1] / r, -1, 1))
    t = np.arctan2(-q[..., 0], -q[..., 2])
    wisp = 0.012 * np.sin(t * 78.0 + fine_nz * 1.4) + 0.016 * nz
    k = ss(-.17, .17, line(t) - ph + wisp)
    hair = np.maximum(hair, k * .5)
    # ---- 4. Soft gradient sculpted lips (feathered vermilion border, richer center)
    lip_soft = gaussian_filter(np.clip(lp, 0, 1), 2.0)
    lip_core = gaussian_filter(np.clip(lp, 0, 1), 5.5)
    g_lip = np.clip(lip_soft * 0.65 + lip_core * 0.45, 0, 1)
    # combine lips (lower face) + eye detail (upper face, strictly disjoint) into G channel
    g = np.clip(np.maximum(g_lip, eye_det), 0, 1)
    out = np.stack([hair, g, np.clip(a, 0, 1)], -1)
    return gaussian_filter(out, (.6, .6, 0))


def save(sheet, path):
    Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=94, subsampling=0, optimize=True)
