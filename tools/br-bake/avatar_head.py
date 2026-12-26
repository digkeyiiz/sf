"""Eyes, hair and hats: shells grown from the shape of the skull."""
import numpy as np
from scipy.ndimage import gaussian_filter
from avatar_mesh import M, grid, join, box, hem
from avatar_wear import SLOT, RECT, ss, unit, plain_uv

NT, NP = 48, 24  # round the head, crown to neck


class Skull:
    """Distance from a point inside the head to the scalp, by direction. th: 0 at the face, turning to the wearer's left; ph: 0 at the crown."""

    def __init__(self, b, skin):
        import trimesh
        J = b.P['Head']
        v = skin.v
        head = v[:, 1] > J[1] + .02
        self.top = v[:, 1].max()
        self.c = np.array([0, self.top - .118, J[2] - .005 + 0.])
        hz = v[head & (np.abs(v[:, 1] - self.c[1] - .03) < .03) & (np.abs(v[:, 0]) < .03), 2]
        self.c[2] = (hz.min() + hz.max()) / 2
        T = trimesh.Trimesh(v, skin.f, process=False)
        self.T = np.linspace(-np.pi, np.pi, 97)
        self.F = np.linspace(0, np.pi * .92, 60)
        tt, ff = np.meshgrid(self.T, self.F, indexing='ij')
        d = self.dir(tt, ff).reshape(-1, 3)
        loc, ri, _ = T.ray.intersects_location(np.tile(self.c, (len(d), 1)), d, multiple_hits=True)
        R = np.zeros(len(d))
        np.maximum.at(R, ri, np.linalg.norm(loc - self.c, axis=1))
        R = R.reshape(tt.shape)
        R[R == 0] = .1
        # ears off: take the envelope in front of and behind them
        y = self.c[1] + R * np.cos(ff)
        ear = (np.abs(np.abs(tt) - 1.75) < .62) & (ff > 1.15) & (ff < 2.25)
        a = np.where(ear, np.nan, R)
        for j in range(a.shape[1]):
            row = a[:, j]
            bad = np.isnan(row)
            if bad.any() and not bad.all():
                row[bad] = np.interp(self.T[bad], self.T[~bad], row[~bad])
        self.R = gaussian_filter(a, (1.2, .8), mode='nearest')
        self.b = b

    @staticmethod
    def dir(t, f):
        return np.stack([np.sin(f) * np.sin(t) * -1, np.cos(f), -np.sin(f) * np.cos(t)], -1)

    def r(self, t, f):
        from scipy.interpolate import RegularGridInterpolator
        t, f = np.broadcast_arrays((np.asarray(t, float) + np.pi) % (2 * np.pi) - np.pi, np.clip(np.asarray(f, float), 0, self.F[-1]))
        return RegularGridInterpolator((self.T, self.F), self.R, bounds_error=False, fill_value=None)(np.stack([t, f], -1)).reshape(t.shape)

    def at(self, t, f, h=0.):
        t, f = np.broadcast_arrays(np.asarray(t, float), np.asarray(f, float))
        return self.c + self.dir(t, f) * (self.r(t, f) + h)[..., None]

    def bone(self, n='Head'):
        w = np.zeros(self.b.nb)
        w[self.b.bone[n]] = 1
        return w


def noise(t, k, seed):
    r = np.random.default_rng(seed)
    o = 0
    for i in range(1, k + 1):
        o = o + r.normal() * np.sin(t * i + r.uniform(0, 7)) / i ** .6
    return o / 1.6


def strands(rows, cols, n=26, l=.9, seed=0, vmax=1.0):
    """hair coordinates: across the strands, along the strands (vmax < 0.65 keeps inner caps solid without alpha-cutout)"""
    x0, y0, w, h = RECT['plain']
    u = np.linspace(0, 1, cols)[None, :] * np.ones((rows, 1))
    v = np.linspace(0, vmax, rows)[:, None] * np.ones((1, cols))
    return np.stack([x0 + w * u, y0 + h * v], -1)


def shell(sk, line, thick, NTc=NT, NPc=14, seed=0, clump=.12, slot='hair', dark=.45, inner=True, taper=.85):
    """Hair cap: line(t) is the polar angle of the hairline, thick(t, k) the height with k = 0 crown .. 1 edge."""
    T = np.linspace(-np.pi, np.pi, NTc + 1)
    k = np.linspace(0, 1, NPc)[:, None]
    L = line(T)
    f = (k ** .9) * L[None]
    tt = np.broadcast_to(T, f.shape)
    h = thick(tt, k)
    r = np.random.default_rng(seed)
    ph = r.uniform(0, 7, 3)
    cl = np.sin(tt * 17 + ph[0] + np.sin(k * 5 + ph[1]) * 1.2) * .6 + np.sin(tt * 29 + ph[2] - k * 4) * .4
    cl[:, -1] = cl[:, 0]
    h = h * (1 + clump * cl * np.clip(k * 3, 0, 1))
    h = h * (1 - taper * ss(.72, 1, k) * np.exp(-(T / 1.5) ** 4))
    P = sk.at(tt, f, h)
    n = P.shape[0]
    sh = (.86 + .2 * cl * np.clip(k * 3, 0, 1)) * (1 - .25 * k ** 3)
    m = grid(P, sk.bone(), wrap=False, slot=SLOT[slot], shade=np.clip(sh, .2, 1.1), uv=strands(n, NTc + 1, vmax=.58 if slot == 'hair' else 1.0))
    out = [face_out(m, sk.c)]
    if inner:
        Q = np.stack([P[-1], sk.at(T, L + .02, np.full(len(T), -.002)), sk.at(T, L * .9, np.full(len(T), -.003))])
        q = grid(Q, sk.bone(), wrap=False, slot=SLOT[slot], shade=np.array([.95, .8, dark])[:, None] * np.ones((1, len(T))), uv=strands(3, NTc + 1, vmax=.58 if slot == 'hair' else 1.0))
        out.append(q if out[0].flip is False else flip(q))
    return join(*out)


def flip(m):
    m.f = m.f[:, ::-1]
    return m


def face_out(m, c):
    n = m.normals()
    m.flip = False
    if ((m.v - c) * n).sum() < 0:
        m.f = m.f[:, ::-1]
        m.flip = True
    return m


def curtain(sk, t0, t1, top, tip, out, thick, N=30, K=12, seed=0, curl=0., bones=None, wave=.004):
    """A sheet of long hair from the side of the head down: tip(t) is the height of the ends, out(t, k) the distance off the skull line."""
    T = np.linspace(t0, t1, N)
    k = np.linspace(0, 1, K)[:, None]
    f0 = top(T)
    A = sk.at(T, f0, out(T, np.zeros_like(T)))
    fm = np.full_like(T, 1.65)
    B = sk.at(T, fm, out(T, np.full_like(T, .4)))  # widest place, over the ears
    y0, yb, y1 = A[:, 1], B[:, 1], tip(T) + noise(T * 9, 6, seed) * .006
    Y = np.where(k < .4, y0 + (yb - y0) * (k / .4), yb + (y1 - yb) * ((k - .4) / .6))
    d = unit((B - sk.c) * [1, 0, 1])
    rb = np.linalg.norm((B - sk.c) * [1, 0, 1], axis=1)
    # above the widest place follow the skull, below it fall straight
    fa = np.where(k < .4, f0 + (fm - f0) * (k / .4), fm)
    S = sk.at(np.broadcast_to(T, fa.shape), fa, out(T, k))
    rs = np.linalg.norm((S - sk.c) * [1, 0, 1], axis=-1)
    q = np.clip((k - .4) / .6, 0, 1)
    fall = rb * (1 - .10 * q ** 1.3) - curl * q ** 3
    rr = np.where(k < .4, rs, fall)
    cl = np.sin(T * 23 + seed + np.sin(k * 4) * .8) * .6 + np.sin(T * 41 + k * 3) * .4
    rr = rr + cl * wave * (0.4 + k)
    # long hair drapes softly back over the shoulders instead of hanging stiffly out in front like chopsticks
    drape_back = (0.022 if bones else 0.006) * (q ** 1.4) * np.exp(-((np.abs(T) - 1.15) / 0.55) ** 2)
    P = np.stack([sk.c[0] + d[:, 0] * rr, np.where(k < .4, S[..., 1], Y), sk.c[2] + d[:, 2] * rr + drape_back], -1)
    W = np.broadcast_to(sk.bone(), (K, N, sk.b.nb)).copy()
    if bones:
        g = np.clip((k - .55) / .45, 0, 1)[..., None] * bones
        W = W * (1 - g) + sk.bone('Neck') * g * .45 + sk.bone('Spine2') * g * .55
    sh = np.clip((.85 + .22 * cl) * (1 - .15 * k), .25, 1.1)
    m = face_out(grid(P, W, wrap=False, slot=SLOT['hair'], shade=sh, uv=strands(K, N, vmax=.92)), sk.c)
    I = P - np.stack([d[:, 0], np.zeros(N), d[:, 2]], -1) [None] * (thick * np.clip(np.sin(np.pi * np.clip(k * .9 + .1, 0, 1)) + .15, 0, 1))[..., None]
    i = grid(I, W, wrap=False, slot=SLOT['hair'], shade=np.full((K, N), .28), uv=strands(K, N, vmax=.92))
    if not m.flip:
        flip(i)
    # close the ends
    E = np.stack([P[-1], I[-1]])
    e = grid(E, np.stack([W[-1], W[-1]]), wrap=False, slot=SLOT['hair'], shade=np.full((2, N), .45), uv=strands(2, N, vmax=.92))
    if m.flip:
        flip(e)
    side = []
    for c in (0, -1):
        s = grid(np.stack([P[:, c], I[:, c]]), np.stack([W[:, c], W[:, c]]), wrap=False, slot=SLOT['hair'], shade=np.full((2, K), .5), uv=strands(2, K))
        s2 = flip(s.copy())
        side += [s, s2]
    return join(m, i, e, *side)


def tube(C, R, w, n=9, **a):
    """Swept tube through points C with radii R (k,2)."""
    C = np.asarray(C, float)
    t = unit(np.gradient(C, axis=0))
    e = unit(np.cross(t, [1, .01, 0.02]))
    g = np.cross(t, e)
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    R = np.asarray(R, float)
    if R.ndim == 1:
        R = np.stack([R, R], 1)
    P = C[:, None] + e[:, None] * (np.cos(th)[None, :, None] * R[:, None, :1]) + g[:, None] * (np.sin(th)[None, :, None] * R[:, None, 1:])
    m = grid(P, w if np.ndim(w) == 1 else np.repeat(w[:, None], n, 1), uv=strands(len(C), n, vmax=.60), **a)
    c = np.repeat(C[:, None], n, 1).reshape(-1, 3)
    if ((m.v - c) * m.normals()).sum() < 0:
        flip(m)
    return m


def ball(c, r, w, n=14, k=9, **a):
    f = np.linspace(.02, np.pi - .02, k)[:, None]
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)[None]
    d = np.stack([np.sin(f) * np.cos(t), np.cos(f) * np.ones_like(t), np.sin(f) * np.sin(t)], -1)
    m = grid(c + d * np.asarray(r), w, uv=strands(k, n, vmax=.58), **a)
    if ((m.v - c) * m.normals()).sum() < 0:
        flip(m)
    return m


def slerp(a, b, q):
    w = np.arccos(np.clip((a * b).sum(-1), -1, 1))
    return (np.sin((1 - q) * w) * a + np.sin(q * w) * b) / np.sin(w)


class Locks:
    """Hair as many overlapping locks: narrow blades laid along the skull, broad where they grow and pointed where they end."""

    def __init__(self, sk, seed):
        self.sk = sk
        self.rng = np.random.default_rng(seed)
        self.out = []

    def add(self, path, h, wide, n=6, w=None, dark=1., turn=0., tip=.9):
        """path(q) -> directions from the middle of the head; h(q) height over the scalp; wide in metres"""
        sk, r = self.sk, self.rng
        q = np.linspace(0, 1, n)
        d = path(q)
        t, f = np.arctan2(-d[:, 0], -d[:, 2]), np.arccos(np.clip(d[:, 1], -1, 1))
        C = sk.c + d * (sk.r(t, f) + h(q))[:, None]
        self.strip(C, d, wide, w if w is not None else sk.bone(), dark, turn, tip)

    def strip(self, C, up, wide, w, dark=1., turn=0., tip=.9):
        r = self.rng
        n = len(C)
        q = np.linspace(0, 1, n)
        along = unit(np.gradient(C, axis=0))
        side = unit(np.cross(along, up))
        up2 = unit(np.cross(side, along))
        side = side * np.cos(turn) + up2 * np.sin(turn)
        ww = wide * (.55 + .45 * np.sin(np.pi * np.clip(q * 1.25 + .1, 0, 1))) * np.clip((1 - q) / (1 - tip + .35), 0, 1) ** .75
        ww[0] = wide * .7
        ridge = up2 * (wide * .30 * np.sin(np.pi * np.clip(q * .9 + .08, 0, 1)))[:, None]
        P = np.stack([C - side * ww[:, None], C + ridge, C + side * ww[:, None]], 1)
        k = dark * r.uniform(.80, 1.12)
        sh = np.stack([.52 + .16 * q, .92 + .16 * np.sin(np.pi * q), .52 + .16 * q], 1) * k
        x0, y0, W, H = RECT['plain']
        u0 = r.uniform(.05, .8)
        uv = np.stack([x0 + W * (u0 + np.array([0, .06, .12])[None] * np.ones((n, 1))), y0 + H * np.repeat(q[:, None], 3, 1)], -1)
        WW = w if np.ndim(w) == 1 else np.repeat(w[:, None], 3, 1)
        m = grid(P, WW, wrap=False, slot=SLOT['hair'], shade=np.clip(sh, .2, 1.2), uv=uv)
        if (m.normals().reshape(n, 3, 3)[1:-1, 1] * up[1:-1]).sum() < 0:
            flip(m)
        self.out.append(m)

    def done(self, *more):
        return join(*self.out, *more)


def bulge(a, b, q, k):
    """the way from a to b, pushed out to one side"""
    d = slerp(a, b, q[:, None])
    s = unit(np.cross(a, b))
    return unit(d + s * (k * np.sin(np.pi * q))[:, None])


def hair(sk, k):
    """Returns (what a helmet or hat hides, what still hangs out below it)."""
    a = np.abs
    # hairline: high on the forehead, down in front of the ears, round them, low at the nape
    def natural(side=1.52, nape=2.12, front=.80):
        return lambda t: np.interp(a(t), [0, .35, .8, 1.05, 1.25, 1.42, 1.62, 1.95, 2.25, 2.6, np.pi], [front, front + .01, front + .10, 1.26, side + .10, side - .08, side - .16, side - .06, nape - .22, nape - .03, nape])
    j = lambda t: .010 * np.sin(t * 31) + .013 * np.sin(t * 47 + 1) + .008 * np.sin(t * 83 + 2)
    D = lambda t, f: Skull.dir(np.asarray(t, float), np.asarray(f, float))
    L = Locks(sk, 20 + k)
    R = L.rng

    def base(line, thick, seed, rows=12):
        """a thin coat under the locks that runs out to nothing at the hairline"""
        return shell(sk, line, lambda t, q: thick(t, q) * (1 - ss(.70, 1, q)) + .0012, seed=seed, clump=.10, inner=False, taper=0, NPc=rows)

    if k == 1:  # modern Asian swept-side / comma-style short hair (natural off-center part, clean head-hugging silhouette)
        n = natural(front=.80)
        coat = base(lambda t: n(t) + j(t), lambda t, q: .007 + .016 * np.exp(-((q - .42) / .38) ** 2) * np.exp(-(t / 1.3) ** 4) + .004 * (1 - q), 5)
        for f0, f1, cnt, sp, hh, wd in ((.10, .95, 11, 1.26, .016, .0145), (.42, 1.08, 16, 1.12, .018, .014), (.76, .52, 22, .90, .019, .014)):
            for i in range(cnt):
                t = (i / (cnt - 1) * 2 - 1) * sp + R.normal() * .04
                # natural side-swept direction from soft off-center part near t = +0.32; hug temples tightly so no lock detaches
                side_bias = .18 * np.tanh((t - .32) * 2.2)
                crown_k = 0.48 + 0.52 * np.exp(-(t / 0.82) ** 2)
                s = D(t, f0 + R.normal() * .02 + (.09 * (a(t) / .90) ** 2 if f0 > .7 else 0))
                e = D(np.pi * np.sign(t - .28 + 1e-6) - (t - side_bias) * (.90 if f0 < .7 else .72), (1.32 if f0 < .2 else 1.02 if f0 < .7 else .64) + R.normal() * .08)
                L.add(lambda q, s=s, e=e, b=side_bias * .24 + R.normal() * .03: bulge(s, e, q, b), lambda q, h=hh * crown_k * R.uniform(.86, 1.12), lo=f0 > .7, ck=crown_k: (.002 if lo else .005 + .004 * ck) + h * np.sin(np.pi * np.clip(q * .82 + (.04 if lo else .14), 0, 1)) ** .8, wd * R.uniform(.86, 1.14), n=8, tip=.88)
        # soft comma-style forehead temple wisps so front hairline looks natural and modern
        for i in range(10):
            u = i / 9 * 2 - 1
            t0 = .30 + u * .62
            s = D(t0, .58 + R.uniform(-.04, .05))
            e = D(t0 + np.sign(u + .05) * .26, .92 + .14 * abs(u) + R.uniform(-.04, .05))
            L.add(lambda q, s=s, e=e, b=np.sign(u + .05) * .12: bulge(s, e, q, b), lambda q: .011 + .007 * np.sin(np.pi * q) - .005 * q, .0115, n=7, tip=.82)
        for s0 in (-1, 1):  # neatly tapered sides swept over the ears
            for i in range(10):
                t, f = 1.00 + i * .052 + R.normal() * .025, .96 + i * .022 + R.uniform(-.10, .14)
                L.add(lambda q, s=D(s0 * t, f), e=D(s0 * (t + R.uniform(.75, 1.0)), f + R.uniform(.28, .48)): slerp(s, e, q[:, None]), lambda q: .003 + .0085 * np.sin(np.pi * np.clip(q * .9 + .05, 0, 1)), .012, n=6, dark=.92, tip=.86)
        for i in range(14):  # layered nape
            t = np.pi + (i / 13 - .5) * 2.35 + R.normal() * .035
            L.add(lambda q, s=D(t, .94 + R.uniform(-.18, .10)), e=D(t + R.normal() * .07, 1.84 + R.uniform(-.08, .12) - .20 * a(i / 13 - .5)): slerp(s, e, q[:, None]), lambda q: .006 + .0065 * np.sin(np.pi * np.clip(q * .9 + .05, 0, 1)) - .005 * q ** 3, .014, n=6, dark=.9, tip=.88)
        return L.done(coat), None
    if k == 2:  # modern Asian two-block / textured taper fade (soft textured front crop hides rigid helmet line)
        n = lambda t: np.interp(a(t), [0, .35, .8, 1.1, 1.5, 2.3, np.pi], [.83, .84, .95, 1.06, 1.12, 1.24, 1.38])
        coat = base(lambda t: n(t) + j(t), lambda t, q: (.011 + .003 * (1 - q)) * (1 - .45 * ss(.55, 1, q) * (a(t) > 1.2)), 5, rows=12)
        for f0, f1, cnt in ((.0, .5, 10), (.28, .72, 18), (.54, .94, 26)):
            for i in range(cnt):
                t = (i + R.uniform(-.28, .28)) / cnt * 2 * np.pi
                t = (t + np.pi) % (2 * np.pi) - np.pi
                front = np.exp(-(t / .85) ** 2)
                e1 = min(f1 + .08 * front, float(n(t)) + (.11 * front if a(t) < .85 else -.01)) + R.normal() * .022
                s = D(t * .9 + .22, f0 + .02)
                L.add(lambda q, s=s, e=D(t + R.normal() * .08 - .14 * front, e1): bulge(s, e, q, R.normal() * .03), lambda q, h=(.011 + .008 * front) * R.uniform(.82, 1.18), g=front: .004 + h * np.sin(np.pi * np.clip(q * .74 + .16, 0, 1)) + .003 * g * q, .0115 * R.uniform(.86, 1.16), n=6, tip=.84)
        return L.done(coat), None
    if k in (3, 4):  # bob & shoulder-length with airy Asian curtain bangs + face-framing side layers
        coat = shell(sk, lambda t: np.interp(a(t), [0, .5, .9, 1.2, np.pi], [1.02, 1.06, 1.36, 1.5, 1.6]) + j(t), lambda t, q: (.013 + .005 * np.sin(np.clip(q, 0, 1) * np.pi)) * (1 - .9 * ss(.75, 1, q) * (a(t) < 1.0)) + .001, seed=8, clump=.08, taper=0, inner=False, NPc=12)
        for i in range(28):  # airy soft Asian see-through curtain bangs framing forehead & cheekbones
            u = i / 27 * 2 - 1
            t = u * .96 + R.normal() * .015
            center_gap = .075 * np.exp(-((u - .08) / .24) ** 2)
            # side pieces sweep gracefully longer past temples to frame cheeks
            side_len = .22 * (abs(u) ** 1.7)
            sweep = .12 * np.sign(u - .08) * (1 - np.exp(-((u - .08) / .42) ** 2))
            L.add(lambda q, s=D(t * .48, .08 + R.uniform(-.03, .04)), e=D(t * 1.03 + sweep + R.normal() * .018, 1.17 - center_gap + side_len + R.uniform(-.03, .03)): slerp(s, e, q[:, None]), lambda q: .012 + .0055 * np.sin(np.pi * q) - .005 * q, .0098 * R.uniform(.85, 1.12), n=8, tip=.80)
        for i in range(24):  # over the crown, down the sides and back
            t = .92 + i / 23 * (2 * np.pi - 1.84) + R.normal() * .028
            L.add(lambda q, s=D(t, .05 + R.uniform(-.02, .03)), e=D(t + R.normal() * .035, 1.48 + R.uniform(-.08, .14)): slerp(s, e, q[:, None]), lambda q: .014 + .008 * np.sin(np.pi * np.clip(q, 0, 1)), .016, n=6, dark=.95, tip=.82)
        J = sk.b.P['Head'][1]
        tip = (lambda t: J + np.interp(a(t), [0.9, 1.4, 2.2, np.pi], [-.006, -.004, .002, .008])) if k == 3 else (lambda t: J + np.interp(a(t), [0.9, 1.4, 2.2, np.pi], [-.085, -.110, -.128, -.138]))
        parts = []
        H = Locks(sk, 40 + k)
        q4 = H.rng
        for t0, t1 in ((.98, np.pi), (-np.pi, -.98)):
            curl = .022 if k == 3 else .008
            parts.append(curtain(sk, t0, t1, lambda T: np.full_like(T, 1.0), tip, lambda T, q: .011 + .011 * q + .004 * (a(T) > 2.3), .018, N=24, K=12 if k == 3 else 15, seed=k + 2, curl=curl, bones=None if k == 3 else 1.))
            for i in range(18):  # feathered layered locks draping cleanly along jaw/shoulders
                t = t0 + (t1 - t0) * (i + .5) / 18 + q4.normal() * .018
                fs = np.linspace(.95, 1.65, 4)
                A = np.stack([sk.at(np.array(t), np.array(f), np.array(.015 + .010 * (f - .95))) for f in fs])
                dn = unit((A[-1] - sk.c) * [1, 0, 1])
                y1 = float(tip(np.array(t))) + q4.uniform(-.026, .016)
                m = 4 if k == 3 else 6
                g = np.linspace(0, 1, m + 1)[1:]
                rb = np.linalg.norm((A[-1] - sk.c) * [1, 0, 1])
                rr = rb * (1 - .10 * g ** 1.3) - curl * g ** 3 + .003 + .0035 * np.sin(g * 3 + i)
                drape_z = (0.022 if k == 4 else 0.005) * (g ** 1.4) * np.exp(-((abs(t) - 1.15) / 0.55) ** 2)
                B = np.stack([sk.c[0] + dn[0] * rr, A[-1][1] + (y1 - A[-1][1]) * g, sk.c[2] + dn[2] * rr + drape_z], -1)
                C = np.concatenate([A, B])
                W = np.repeat(sk.bone()[None], len(C), 0)
                if k == 4:
                    gg = np.concatenate([np.zeros(4), np.clip((g * .6 + .4 - .55) / .45, 0, 1)])[:, None]
                    W = W * (1 - gg) + sk.bone('Neck') * gg * .45 + sk.bone('Spine2') * gg * .55
                H.strip(C, np.repeat(dn[None], len(C), 0), .0125 * q4.uniform(.82, 1.16), W, tip=.82)
        return L.done(coat), H.done(*parts)
    if k in (5, 6):  # tied back
        n = natural(front=.79)
        coat = base(lambda t: n(t) + j(t), lambda t, q: .006 + .004 * np.sin(np.clip(q, 0, 1) * np.pi), 11)
        tie_t, tie_f = np.pi, 1.22 if k == 5 else .98
        cnt = 42
        for i in range(cnt):  # everything runs to the tie
            t = (i / (cnt - 1) * 2 - 1) * 2.75
            f = float(n(t)) - .015 + R.uniform(-.02, .02)
            s, e = D(t, f), D(tie_t + R.normal() * .05, tie_f + R.normal() * .05)
            L.add(lambda q, s=s, e=e, b=(-np.sign(t) * .16 * np.sin(np.clip(a(t), 0, np.pi)) if a(t) < 1.6 else 0.): bulge(s, e, q, b), lambda q: .0005 + .0105 * np.sin(np.pi * np.clip(q * .62 + .02, 0, 1)), .0115, n=8, tip=1.1)
        for s0 in (-1, 1):  # two loose strands at the temples
            y = [0, -.022, -.050, -.080, -.104]
            A = sk.at(np.array(s0 * .98), np.array(1.10), np.array(.004))
            C = A + np.stack([np.array([0, -.004, -.006, -.002, .006]) * s0, y, np.array([0, -.004, -.004, .002, .010])], -1)
            L.strip(C, np.repeat(unit((A - sk.c) * [1, 0, 1])[None], 5, 0), .0045, sk.bone(), tip=.9)
        if k == 5:
            A = sk.at(np.pi, 1.22, .012)
            C = np.array([A, A + [0, .010, .030], A + [0, -.010, .058], A + [0, -.060, .066], A + [0, -.125, .058], A + [0, -.190, .050], A + [0, -.235, .046]])
            W = np.stack([sk.bone()] * 2 + [sk.bone() * h + sk.bone('Neck') * n + sk.bone('Spine2') * (1 - h - n) for h, n in ((.85, .15), (.55, .30), (.25, .30), (.08, .20), (.02, .10))])
            tail = tube(C, [[.014, .014], [.018, .016], [.024, .019], [.027, .020], [.025, .016], [.016, .010], [.004, .004]], W, n=12, slot=SLOT['hair'], shade=.7)
            tail.a['shade'] = .55 + .2 * np.sin(np.arange(len(tail.v)) * 2.6)
            T = Locks(sk, 61)
            rad = np.array([.012, .019, .026, .029, .027, .020, .010])
            for i in range(11):
                an = i / 11 * 2 * np.pi + .2
                o = np.array([np.cos(an), 0, np.sin(an) * .8])
                e = T.rng.uniform(-.018, .016)
                CC = C + o * rad[:, None] + np.array([0, 1., 0]) * (np.linspace(0, 1, 7) ** 2 * e)[:, None]
                T.strip(CC, np.repeat(o[None], 7, 0), .0095, W, tip=.92)
            tie = tube([A + [0, .004, .010], A + [0, .010, .024]], [.0185, .0185], sk.bone(), n=10, slot=SLOT['strap'], shade=1.)
            return L.done(coat), T.done(tail, tie)
        A = sk.at(np.pi, .98, .020)
        bun = ball(A + [0, .004, .016], [.037, .033, .031], sk.bone(), slot=SLOT['hair'], shade=.6)
        T = Locks(sk, 62)
        for i in range(12):  # wound round itself
            an = i / 12 * 2 * np.pi
            q = np.linspace(0, 1, 6)
            c = an + q * 1.7
            tilt = .35 + 1.0 * ((i * 5) % 12) / 12
            o = np.stack([np.cos(c) * np.sin(tilt + q * .5), np.sin(c) * np.sin(tilt + q * .5), np.cos(tilt + q * .5)], -1)
            T.strip(A + [0, .004, .016] + o * [.041, .037, .035], o, .0125, sk.bone(), tip=.95)
        return L.done(T.done(bun), coat), None
    return None, None


def hats(sk):
    a = np.abs
    B = sk.bone()
    out = {}
    T = np.linspace(-np.pi, np.pi, 33)

    def dome(line, h, rows=9, shade=1., T=T):
        k = np.linspace(0, 1, rows)[:, None]
        f = k * line(T)[None]
        tt = np.broadcast_to(T, f.shape)
        P = sk.at(tt, f, h(tt, k))
        seam = 1 - .22 * (a(((tt / (np.pi / 3)) + .5) % 1 - .5) < .05)
        return P, f, face_out(grid(P, B, wrap=False, slot=SLOT['hat'], shade=np.broadcast_to(shade * seam, f.shape), uv=strands(*f.shape)), sk.c)
    # ---- cap
    L = lambda t: np.interp(a(t), [0, .9, 1.6, 2.3, np.pi], [1.02, 1.10, 1.22, 1.38, 1.46])
    P, f, d = dome(L, lambda t, k: .016 + .006 * np.sin(k * np.pi) + .010 * np.exp(-(t / .9) ** 2) * np.sin(k * np.pi))
    rim = hem(d.copy(), .004, .02)
    N = 17
    tb = np.linspace(-1.02, 1.02, N)
    base = sk.at(tb, L(tb), np.full(N, .015))
    bill = []
    for q in np.linspace(0, 1, 5):
        z = .072 * q * np.sqrt(np.clip(1 - (tb / 1.10) ** 2, 0, 1)) ** .8
        bill.append(base + np.stack([tb * -.006 * q, -.014 * q * (1 + 1.3 * (tb / 1.02) ** 2) - .006 * q ** 2, -z], -1))
    bill = np.stack(bill)
    up = face_out(grid(bill, B, wrap=False, slot=SLOT['hat'], shade=np.full(bill.shape[:2], .95), uv=strands(5, N)), sk.c - [0, 1, 0])
    lo = grid(bill - [0, .004, 0], B, wrap=False, slot=SLOT['hat'], shade=np.full(bill.shape[:2], .5), uv=strands(5, N))
    if not up.flip:
        flip(lo)
    e = grid(np.stack([bill[-1], bill[-1] - [0, .004, 0]]), B, wrap=False, slot=SLOT['hat'], shade=.8, uv=strands(2, N))
    knob = ball(sk.at(np.array(0.), np.array(0.), .018), .007, B, n=8, k=5, slot=SLOT['hat'], shade=.9)
    out[1] = join(rim, up, lo, e, flip(e.copy()), knob)
    # ---- ngob: the farmer's hat of split palm leaf, a shallow cone on ribs, tilted a touch forward
    R = .222
    top = sk.c + [0, sk.r(np.array(0.), np.array(0.)) + .046, .004]
    q = np.array([0, .04, .16, .32, .5, .68, .84, .97, 1.])[:, None]
    rib = np.cos(T * 16)
    P = np.stack([np.sin(T)[None] * q * R, -(.118 * q ** 1.12) + .0025 * rib[None] * q * (q < .98), -np.cos(T)[None] * q * R], -1) + top
    P[..., 1] += (P[..., 2] - top[2]) * .07
    sh = np.concatenate([[.7, .7], np.full(5, 1.), [.8, .72]])[:, None] * (1 - .16 * (rib[None] < -.1)) * (1 - .10 * (np.arange(9) % 2))[:, None]
    up = face_out(grid(P, B, wrap=False, slot=SLOT['hat'], shade=sh, uv=strands(9, 33)), sk.c - [0, .3, 0])
    lo = face_out(grid(P[1:] - [0, .005, 0], B, wrap=False, slot=SLOT['hat'], shade=np.full((8, 33), .42), uv=strands(8, 33)), sk.c - [0, .3, 0])
    e = face_out(grid(np.stack([P[-1], P[-1] - [0, .005, 0]]), B, wrap=False, slot=SLOT['strap'], shade=.9, uv=strands(2, 33)), sk.c)
    ring = face_out(grid(np.stack([np.stack([np.sin(T) * .088, np.full(33, h), -np.cos(T) * .098], -1) + [0, 0, 0] + sk.c * [1, 0, 1] for h in (top[1] - .052, top[1] - .098)]), B, wrap=False, slot=SLOT['strap'], shade=.8, uv=strands(2, 33)), sk.c)
    out[2] = join(up, flip(lo), e, ring)
    # ---- cloth hat with a brim all round, for the sun on the water
    L = lambda t: np.interp(a(t), [0, 1.0, 1.8, np.pi], [1.02, 1.14, 1.27, 1.40])
    P, f, d = dome(L, lambda t, k: .016 + .008 * np.sin(k * np.pi) + .012 * (1 - k) ** 2)
    base = sk.at(T, L(T), np.full(33, .016))
    away = (base - sk.c) * [1, 0, 1]
    away /= np.linalg.norm(away, axis=1, keepdims=True)
    br = np.stack([base + away * (.070 * k) + np.array([0, 1., 0]) * (-.030 * k ** 1.6 + .004 * np.sin(T * 5 + 1) * k)[:, None] for k in (0, .3, .65, 1.)])
    up = face_out(grid(br, B, wrap=False, slot=SLOT['hat'], shade=np.array([.72, .95, 1, .86])[:, None] * np.ones((1, 33)), uv=strands(4, 33)), sk.c - [0, 1, 0])
    lo = face_out(grid(br - [0, .003, 0], B, wrap=False, slot=SLOT['hat'], shade=np.full((4, 33), .5), uv=strands(4, 33)), sk.c - [0, 1, 0])
    out[5] = join(d, up, flip(lo))
    # ---- bandana, knotted at the back
    L = lambda t: np.interp(a(t), [0, 1.2, 2.0, np.pi], [1.06, 1.22, 1.42, 1.62])
    P, f, d = dome(L, lambda t, k: .0125 + .002 * np.sin(t * 9 + k * 5) * k + .002 * np.sin(t * 14 - k * 9) * k, shade=1)
    A = sk.at(np.pi, 1.55, .016)
    kn = ball(A, [.017, .013, .012], B, n=9, k=6, slot=SLOT['hat'], shade=.85)
    tails = []
    for s in (-1, 1):
        q = np.linspace(0, 1, 5)[:, None]
        c0 = A + np.array([s * .008, -.004, .008]) + q * np.array([s * .040, -.085, .018]) + np.sin(q * 3) * np.array([0, 0, .010])
        wd = np.array([s * .1, 0, 1.]) * 0 + np.array([.9, .25 * s, 0])
        g = np.stack([c0 - wd * (.006 + .012 * q), c0 + wd * (.006 + .012 * q)], 1)
        x = grid(g, B, wrap=False, slot=SLOT['hat'], shade=np.full((5, 2), .9), uv=strands(5, 2))
        tails += [x, flip(x.copy())]
    out[3] = join(hem(d, .003, .015), kn, *tails)
    # ---- knitted beanie with a turned-up brim
    L = lambda t: np.interp(a(t), [0, 1.2, 2.0, np.pi], [1.02, 1.22, 1.36, 1.50])
    P, f, d = dome(L, lambda t, k: .013 + .018 * (1 - k) ** 1.5 + .0016 * np.sin(t * 24) * k, rows=10)
    br = []
    for fo, h in ((.02, .006), (.02, .021), (-.06, .024), (-.24, .024), (-.26, .012)):
        br.append(sk.at(T, L(T) + fo, h + .0014 * np.sin(T * 24)))
    b = face_out(grid(np.stack(br), B, wrap=False, slot=SLOT['hat'], shade=np.array([.4, .85, 1, .95, .5])[:, None] * (1 - .12 * (np.sin(T * 24) < 0))[None], uv=strands(5, 33)), sk.c)
    out[4] = join(d, b)
    return out


def mouth(b, lips):
    """The dark behind the lips, where the cavity of the source mesh was cut away: a band that follows them from corner to corner."""
    w = np.zeros(b.nb)
    w[b.bone['Head']] = 1
    V = b.B['V'][:13380]
    v = V[lips[:13380] > .5]
    lo, hi = v.min(0), v.max(0)
    y = (lo[1] + hi[1]) / 2
    half = (hi[0] - lo[0]) / 2
    x = np.linspace(-1.28, 1.28, 15) * half
    skin = V[(np.abs(V[:, 1] - y) < .016) & (V[:, 2] < hi[2] + .02)]
    # the face at the height of the mouth, corner to corner
    z = np.array([skin[np.abs(skin[:, 0] - a) < .006, 2].min() for a in x])
    z = np.convolve(np.pad(z, 1, mode='edge'), [.25, .5, .25], 'valid')
    C = np.stack([x, np.full(15, y), z + .0140 - .0055 * np.abs(x / half / 1.28) ** 2], -1)
    # flat band, high enough to close the slit from every side
    e = (1 - .62 * np.abs(x / half / 1.28) ** 2)[:, None]
    P = np.stack([C + e * [0, .0085, .004], C + e * [0, .004, 0], C + e * [0, -.004, 0], C + e * [0, -.0085, .004]])
    m = grid(P, w, wrap=False, slot=SLOT['inner'], shade=.35, uv=np.zeros((4, 15, 2)))
    if m.normals()[:, 2].mean() > 0:
        flip(m)
    return plain_uv(m)


def eyes(b):
    """The front of the two balls; iris and pupil are painted by the shader from the place on the ball, kept in the picture coordinates."""
    out = []
    w = np.zeros(b.nb)
    w[b.bone['Head']] = 1
    x0, y0, W, H = RECT['plain']
    for g in ('helper-l-eye', 'helper-r-eye'):
        i = np.unique(b.B['G'][g][:, :, 0])
        v = b.B['V'][i]
        c = (v.min(0) + v.max(0)) / 2
        r = (v.max(0) - v.min(0)).mean() / 2
        n = 16
        th = np.linspace(0, 2 * np.pi, n, endpoint=False)
        P, Q = [], []
        for a in (.002, .30, .60, .9, 1.2, 1.5):
            d = np.stack([np.sin(a) * np.cos(th), np.sin(a) * np.sin(th), np.full(n, -np.cos(a))], -1)
            P.append(c + r * d)
            # x is measured outward from the nose, so both eyes can be shaded alike
            s = np.sign(c[0])
            Q.append(np.stack([x0 + W * (.5 + .48 * d[:, 0] * s), y0 + H * (.5 + .48 * d[:, 1])], -1))
        m = grid(np.stack(P), w, slot=SLOT['iris'], shade=np.full((6, n), 1 / 1.2 * 1.2), uv=np.stack(Q))
        if ((m.v - c) * m.normals()).sum() < 0:
            flip(m)
        out.append(m)
    return join(*out)


def lashes(b, skin):
    """Dark line along the lids: the lash strips of the source mesh, cut short."""
    from scipy.spatial import cKDTree
    out = []
    w = np.zeros(b.nb)
    w[b.bone['Head']] = 1
    T = cKDTree(skin.v)
    for g, k in (('helper-l-eyelashes-2', .62 if b.f else .40), ('helper-r-eyelashes-2', .62 if b.f else .40)):
        q = b.B['G'][g][:, :, 0]
        u, i = np.unique(q, return_inverse=True)
        i = i.reshape(-1, 4)
        v = b.B['V'][u]
        d, j = T.query(v)
        p = skin.v[j]
        v = p + (v - p) * k
        m = M(v, np.concatenate([i[:, [0, 1, 2]], i[:, [0, 2, 3]]]), np.repeat(w[None], len(v), 0), slot=np.full(len(v), SLOT['lash']), shade=np.full(len(v), .9), uv=np.zeros((len(v), 2)))
        out += [m, flip(m.copy())]
    return plain_uv(join(*out))
