"""Skin, clothes, hair and hats for both bodies. Every piece is a mesh skinned to the soldier's bones."""
import numpy as np
from scipy.interpolate import griddata, RegularGridInterpolator
from scipy.ndimage import gaussian_filter, median_filter
from avatar_body import build
from avatar_mesh import M, cut, join, hem, pad, grid, box, nearest

SLOT = dict(skin=0, hair=1, topA=2, topB=3, legA=4, legB=5, shoe=6, sole=7, glove=8, hat=9, strap=10, metal=11, white=12, iris=13, pupil=14, inner=15, lash=16)
# atlas rectangles: x0, y0, w, h
RECT = dict(torso=(0, 0, .5, .5), face=(.5, 0, .5, .5), leg=(0, .5, .25, .5), arm=(.25, .5, .25, .5), boot=(.5, .5, .25, .5), sneaker=(.75, .5, .25, .25), plain=(.75, .75, .25, .25))
WRAP = .06

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


class Body:
    def __init__(self, sex):
        self.sex = sex
        self.f = sex == 'f'
        B = self.B = build(sex)
        self.P = B['P']
        self.bone = {n: i for i, n in enumerate(B['names'])}
        self.nb = len(B['names'])
        self.body = self.part('body')
        self.tights = self.part('helper-tights')
        a = 'Left', 'Right'
        self.arm = {s: np.array([self.P[f'{s}Arm'], self.P[f'{s}ForeArm'], self.P[f'{s}Hand']]) for s in a}
        self.leg = {s: np.array([self.P[f'{s}UpLeg'], self.P[f'{s}Leg'], self.P[f'{s}Foot']]) for s in a}

    def part(self, g):
        q = self.B['G'][g]
        # split where the texture has a seam, so both sides keep their own coordinates
        c = q.reshape(-1, 2)
        u, i = np.unique(c, axis=0, return_inverse=True)
        i = i.reshape(-1, 4)
        f = np.concatenate([i[:, [0, 1, 2]], i[:, [0, 2, 3]]])
        m = M(self.B['V'][u[:, 0]], f, self.B['W'][u[:, 0]], vi=u[:, 0], mh=self.B['VT'][u[:, 1]])
        return m

    def wsum(self, m, *names):
        return m.w[:, [i for n, i in self.bone.items() if any(k in n for k in names)]].sum(1)

    # ---- where on a limb: s runs 0..1 over two bones, th is the angle round it, r the distance, p the axis point
    def limb(self, m, chain, ref):
        A, B, C = chain
        v = m.v
        d1, d2 = B - A, C - B
        t1 = ((v - A) @ d1) / (d1 @ d1)
        t2 = ((v - B) @ d2) / (d2 @ d2)
        p1 = A + np.clip(t1, -.3, 1)[:, None] * d1
        p2 = B + np.clip(t2, 0, 1.3)[:, None] * d2
        two = np.linalg.norm(v - p2, axis=1) < np.linalg.norm(v - p1, axis=1)
        s = np.where(two, .5 + np.clip(t2, 0, 1.3) / 2, np.clip(t1, -.3, 1) / 2)
        p = np.where(two[:, None], p2, p1)
        k = ss(.4, .6, s)[:, None]
        t = unit(d1) * (1 - k) + unit(d2) * k
        t = unit(t)
        e1 = unit(ref - (t @ ref)[:, None] * t)
        e2 = np.cross(t, e1)
        d = v - p
        d = d - (d * t).sum(1)[:, None] * t
        th = np.arctan2((d * e2).sum(1), (d * e1).sum(1))
        return s, th, np.linalg.norm(d, axis=1), p, unit(d)

    def side(self, m, *names):
        """which of the two limbs a vertex belongs to, and how much"""
        l = m.w[:, [self.bone[f'Left{n}'] for n in names]].sum(1)
        r = m.w[:, [self.bone[f'Right{n}'] for n in names]].sum(1)
        return l, r


ARMB = ('Arm', 'ForeArm', 'Hand')
LEGB = ('UpLeg', 'Leg', 'Foot', 'ToeBase')


def params(b, m):
    """Garment coordinates of every vertex: arm s, leg s, torso angle."""
    o = {}
    n = len(m.v)
    for nm, chain, names, ref in (('arm', b.arm, ('Arm', 'ForeArm', 'Hand'), lambda x: np.array([x * .7, .7, 0.])), ('leg', b.leg, LEGB, lambda x: np.array([x * 1., 0, 0.]))):
        l, r = b.side(m, *names)
        res = [np.zeros(n) for _ in range(3)] + [np.zeros((n, 3)) for _ in range(2)]
        for sd, x, sel in (('Left', -1, l >= r), ('Right', 1, r > l)):
            q = b.limb(m, chain[sd], ref(x))
            for i in range(5):
                res[i][sel] = q[i][sel]
        o[nm] = dict(s=res[0], th=res[1], r=res[2], p=res[3], d=res[4], w=np.maximum(l, r), left=l >= r)
    zc = .035
    o['th'] = np.arctan2(m.v[:, 0], -(m.v[:, 2] - zc))
    o['r'] = np.hypot(m.v[:, 0], m.v[:, 2] - zc)
    return o


def torso_table(b):
    """radius of the trunk by angle and height"""
    t = b.tights
    q = params(b, t)
    sel = (q['arm']['w'] < .35) & (q['leg']['w'] < .75) & (t.v[:, 1] > .9)
    th, y, r = q['th'][sel], t.v[sel, 1], q['r'][sel]
    T = np.linspace(-np.pi, np.pi, 49)
    Y = np.linspace(.92, 1.5, 59)
    A = np.concatenate([th - 2 * np.pi, th, th + 2 * np.pi])
    g = np.stack(np.meshgrid(T, Y, indexing='ij'), -1)
    pts = np.stack([A * .16, np.tile(y, 3)], 1)
    R = griddata(pts, np.tile(r, 3), g * [.16, 1], method='linear')
    N = griddata(pts, np.tile(r, 3), g * [.16, 1], method='nearest')
    R = np.where(np.isnan(R), N, R)
    return T, Y, gaussian_filter(R, .7)


def loosen(b, m, arm=None, leg=None, d=.01, drape=.9, chest=1.36, tab=None, waist=None, over=0., taper=.994):
    """Pushes the second skin outward into cloth. Fitted cuts use smaller drape/taper so the waist silhouette stays real."""
    q = params(b, m)
    n = m.normals()
    v = m.v + n * d
    k = .93 if b.f else 1
    q2 = params(b, M(v, m.f, m.w))
    if tab is not None and drape:
        T, Y, R = tab
        # below the chest cloth follows the natural torso taper according to garment fit
        top = Y <= chest
        H = R.copy()
        idx = np.where(top)[0]
        for i in idx[::-1][1:]:
            H[:, i] = np.maximum(H[:, i], H[:, i + 1] * taper)
        H = R + (gaussian_filter(H, (1.2, 1)) - R) * drape
        f = RegularGridInterpolator((T, Y), np.maximum(H, R), bounds_error=False, fill_value=None)
        y = np.clip(v[:, 1], Y[0], Y[-1])
        want = f(np.stack([q2['th'], y], 1)) + d
        a = (1 - ss(.25, .6, q['arm']['w'])) * (1 - ss(.8, 1, q['leg']['w'])) * (1 - ss(1.38, 1.47, v[:, 1]))
        if waist is not None:
            want = np.minimum(want, waist(v[:, 1], want))
        r = q2['r']
        want = np.maximum(want, r + over * (1 - ss(1.045, 1.10, v[:, 1])))  # clear of the trousers at hem only
        g = np.where(want > r, r + (want - r) * a, r)
        s = (g / np.maximum(r, 1e-6))[:, None]
        c = np.stack([np.zeros(len(v)), v[:, 1], np.full(len(v), .035)], 1)
        v = c + (v - c) * [1, 0, 1] * s + [0, 0, 0]
        v[:, 1] = m.v[:, 1] + n[:, 1] * d
    for nm, fn in (('arm', arm), ('leg', leg)):
        if fn is None:
            continue
        p = q2[nm]
        want = fn(p['s'], p['r'], p['th']) * 1.0
        want = np.where(want > p['r'], p['r'] + (want - p['r']), want)
        a = ss(.35, .8, q[nm]['w']) * ss(.02, .16, p['s'])
        v += p['d'] * ((want - p['r']) * a)[:, None]
    o = m.copy()
    o.v = v
    return o


def finish(m, slot, shade=1.0):
    n = len(m.v)
    m.a = {'slot': np.full(n, SLOT[slot]), 'shade': np.full(n, float(shade)), 'uv': np.zeros((n, 2)), **{k: x for k, x in m.a.items() if k in ('vi', 'mh')}}
    return m


def with_uv(b, m, region):
    """Atlas coordinates from the garment parameters; the seam gets doubled vertices."""
    q = params(b, m)
    fw = {k: q[k]['w'][m.f].mean(1) for k in ('arm', 'leg')}
    out = []
    kinds = dict(torso=~((fw['arm'] > .5) | (fw['leg'] > .62)), arm=fw['arm'] > .5, leg=(fw['leg'] > .62) & ~(fw['arm'] > .5)) if region == 'cloth' else {region: np.ones(len(m.f), bool)}
    for name, fm in kinds.items():
        if not fm.any():
            continue
        g = M(m.v, m.f, m.w, **m.a, _i=np.arange(len(m.v))).pick(fm)
        i = g.a.pop('_i')
        x0, y0, w, h = RECT[name]
        if name == 'torso':
            u, t = .5 + q['th'][i] / (2 * np.pi), np.clip((m.v[i, 1] - .93) / .65, 0, 1)
        elif name == 'arm':
            u, t = .5 + q['arm']['th'][i] / (2 * np.pi), np.clip(q['arm']['s'][i] / 1.1 + .05, 0, 1)
        elif name == 'leg':
            u, t = .5 + q['leg']['th'][i] / (2 * np.pi), np.clip(q['leg']['s'][i] / 1.12 + .08, 0, 1)
        elif name in ('boot', 'sneaker'):
            u, t = .5 + q['foot'][i] / (2 * np.pi) if 'foot' in q else foot_angle(b, g) / (2 * np.pi) + .5, np.clip(m.v[i, 1] / (.36 if name == 'boot' else .16), 0, 1)
        else:
            u, t = np.full(len(i), .5), np.full(len(i), .5)
        # double the seam
        if name != 'plain':
            fu = u[g.f]
            bad = fu.max(1) - fu.min(1) > .5
            if bad.any():
                low = np.unique(g.f[bad][fu[bad] < .5])
                mp = np.arange(len(g.v))
                mp[low] = len(g.v) + np.arange(len(low))
                F = g.f.copy()
                b2 = np.zeros_like(F, bool)
                b2[bad] = fu[bad] < .5
                F[b2] = mp[F[b2]]
                g = M(np.concatenate([g.v, g.v[low]]), F, np.concatenate([g.w, g.w[low]]), **{k: np.concatenate([x, x[low]]) for k, x in g.a.items()})
                u, t = np.concatenate([u, u[low] + 1]), np.concatenate([t, t[low]])
            u = np.clip((u + WRAP) / (1 + 2 * WRAP), 0, 1)
        g.a['uv'] = np.stack([x0 + w * u, y0 + h * t], 1)
        out.append(g)
    return join(*out)


def foot_angle(b, m):
    """0 at the shin side of the shoe, turning outward"""
    l, r = b.side(m, *LEGB)
    o = np.zeros(len(m.v))
    for sd, x, sel in (('Left', -1, l >= r), ('Right', 1, r > l)):
        a, c = b.leg[sd][2], b.leg[sd][1]
        t = np.clip((m.v[:, 1] - a[1]) / (c[1] - a[1]), 0, 1)[:, None]
        p = a + (c - a) * t
        o = np.where(sel, np.arctan2((m.v[:, 0] - p[:, 0]) * x, -(m.v[:, 2] - p[:, 2])), o)
    return o


# =============================================================================================== clothes
def neckline(v, y0, tilt):
    """above 0 below the opening; only near the neck"""
    return y0 + tilt * (v[:, 2] - .05) - v[:, 1] + np.maximum(0, np.abs(v[:, 0]) - .10) * 3


def collar(b, m, up, out, thick, fold, slot, back=0.):
    """Band standing up from the neck opening, optionally folded over."""
    L = [l for l in m.loops() if m.v[l][:, 1].mean() > 1.45 and abs(m.v[l][:, 0].mean()) < .03]
    if not L:
        raise SystemExit('no neck opening')
    L = max(L, key=len)
    P = m.v[L]
    c = P.mean(0)
    # even it out: 28 points by angle
    th = np.arctan2(P[:, 0] - c[0], -(P[:, 2] - c[2]))
    o = np.argsort(th)
    T = np.linspace(-np.pi, np.pi, 28, endpoint=False)
    th, P = th[o], P[o]
    Q = np.stack([np.interp(T, np.concatenate([th - 2 * np.pi, th, th + 2 * np.pi]), np.tile(P[:, i], 3)) for i in range(3)], 1)
    rad = unit((Q - c) * [1, 0, 1])
    bk = (.5 - .5 * np.cos(T))[:, None]  # 1 at the nape
    U = np.array([0, 1., .10])
    rows = [Q - rad * .006 - U * .010, Q + U * up * .5 + rad * out * .3, Q + U * (up + bk * back) + rad * out]
    if fold:
        rows += [Q + U * (up + bk * back + .004) + rad * (out + thick * .6), Q + U * (up + bk * back - fold) + rad * (out + thick + .012), Q + U * (up + bk * back - fold - .002) + rad * (out + thick + .004)]
    else:
        rows += [Q + U * (up + bk * back + .002) - rad * (thick - out), Q + U * up * .3 - rad * (thick + .002)]
    # lining that runs down the neck, so nobody looks past it into an empty shirt
    rows += [Q - U * .022 - rad * (thick + .016), Q - U * .050 - rad * (thick + .034)]
    G = np.stack(rows)
    sh = np.array([.6, .85, 1, 1, .95, .4, .16, .1] if fold else [.6, .9, 1, .7, .3, .14, .1])[:, None] * np.ones((1, 28))
    g = grid(G, np.zeros(b.nb), wrap=True, slot=SLOT[slot], shade=sh, uv=np.zeros((*G.shape[:2], 2)))
    g.w = m.w[nearest(g.v, m)]
    n = g.normals()
    if ((g.v - c) * n)[28:56].sum() < 0:
        g.f = g.f[:, ::-1]
    return plain_uv(g)


def plain_uv(m):
    x0, y0, w, h = RECT['plain']
    m.a['uv'] = np.tile([x0 + w / 2, y0 + h / 2], (len(m.v), 1))
    return m


def hood(b, m, slot):
    """The hood lying on the shoulders."""
    L = max([l for l in m.loops() if m.v[l][:, 1].mean() > 1.45 and abs(m.v[l][:, 0].mean()) < .03], key=len)
    P = m.v[L]
    c = P.mean(0)
    th = np.arctan2(P[:, 0] - c[0], -(P[:, 2] - c[2]))
    o = np.argsort(th)
    N = 30
    T = np.linspace(-np.pi, np.pi, N, endpoint=False)
    th, P = th[o], P[o]
    Q = np.stack([np.interp(T, np.concatenate([th - 2 * np.pi, th, th + 2 * np.pi]), np.tile(P[:, i], 3)) for i in range(3)], 1)
    rad = unit((Q - c) * [1, 0, 1])
    bk = np.clip(.5 - .5 * np.cos(T), 0, 1)[:, None] ** 1.4
    K = 11
    rows = []
    for i in range(K):
        a = -0.6 + i / (K - 1) * (np.pi * 1.55)
        rx = .013 + .036 * bk
        ry = .014 + .040 * bk
        cen = Q + rad * (rx * .72) + np.array([0, 1, 0]) * (.012 - .010 * bk)
        lump = 1 + .06 * np.sin(T * 5 + i * .9)[:, None] * bk
        rows.append(cen - rad * np.cos(a) * rx * lump + np.array([0, 1, 0]) * np.sin(a) * ry * lump + np.array([0, 0, 1.]) * bk * .012)
    G = np.stack(rows)
    sh = np.linspace(.35, 1, K)[:, None] * np.ones((1, N))
    sh[4:] = .95
    g = grid(G, np.zeros(b.nb), slot=SLOT[slot], shade=sh, uv=np.zeros((K, N, 2)))
    g.w = m.w[nearest(g.v, m)]
    n = g.normals()
    if ((g.v - c) * n)[N * 5:N * 7].sum() < 0:
        g.f = g.f[:, ::-1]
    return plain_uv(g)


def top(b, kind, tab):
    t = finish(b.tights.copy(), 'topA')
    t = weld(M(t.v, t.f, t.w, slot=t.a['slot'], shade=t.a['shade'], uv=t.a['uv']))
    f = .92 if b.f else 1.0
    cfg = dict(
        combat=dict(d=.0085, drape=.42 if b.f else .54, taper=.974 if b.f else .982, end=.965, hem=1.058, arm=lambda s, r, th: np.maximum(r + .0055, f * np.interp(s, [0, .2, .45, .55, .8, .93, 1], [.063, .059, .051, .050, .045, .040, .035]))),
        tee=dict(d=.0085, drape=.40 if b.f else .56, taper=.970 if b.f else .980, end=.285, hem=.985, arm=lambda s, r, th: np.maximum(r + .007, f * np.interp(s, [0, .1, .3], [.066, .065, .067]))),
        hoodie=dict(d=.018, drape=.92, taper=.991, end=.985, hem=.985, arm=lambda s, r, th: np.maximum(r + .0095, f * np.interp(s, [0, .2, .45, .55, .8, .9, .945, .96, 1], [.076, .070, .062, .061, .057, .059, .050, .035, .034]))),
        jacket=dict(d=.015, drape=.88, taper=.989, end=.985, hem=1.0, arm=lambda s, r, th: np.maximum(r + .0085, f * np.interp(s, [0, .2, .45, .55, .8, .92, .95, 1], [.072, .066, .059, .058, .052, .050, .045, .040]))),
        open=dict(d=.021, drape=.86, taper=.986, end=.975, hem=1.0, arm=lambda s, r, th: np.maximum(r + .0135, f * np.interp(s, [0, .2, .45, .55, .8, .92, .95, 1], [.077, .071, .064, .063, .057, .054, .049, .044]))),
        tank=dict(d=.0125 if b.f else .0105, drape=.18 if b.f else .32, taper=.962 if b.f else .976, end=.1, hem=.985, arm=None),
    )[kind]
    # rows along the hem and cuffs: subdivide a bit where bands sit
    waist = None
    if kind == 'hoodie':
        waist = lambda y, w: np.where(y < 1.045, w - .014 * (1 - ss(1.03, 1.05, y)), 9)
    if kind in ('jacket', 'open'):
        waist = lambda y, w: np.where(y < 1.055, w - .010 * (1 - ss(1.045, 1.06, y)), 9)
    # cut first where bands begin, so they get their own row of vertices
    g = t
    q = params(b, g)
    f0 = np.where(q['arm']['w'] > .5, cfg['end'] - q['arm']['s'], 1.0)
    if kind == 'tank':
        w = .118 + .085 * (1 - ss(1.27, 1.37, g.v[:, 1]))
        w = np.where(g.v[:, 1] < 1.27, 1, w * (.97 if b.f else 1.0))
        f0 = np.where(q['arm']['w'] > .75, -1, w - np.abs(g.v[:, 0]))
    g, _ = cut(g, f0)
    g, _ = cut(g, g.v[:, 1] - cfg['hem'])
    y0, tilt = dict(combat=(1.555, .30), tee=(1.548, .42), hoodie=(1.545, .40), jacket=(1.553, .34), open=(1.548, .36), tank=(1.515, .52))[kind]
    g, _ = cut(g, neckline(g.v, y0, tilt))
    if kind == 'open':
        # cut clean open front chest panel so inner tops (tank/tee/combat) & necklaces show clearly underneath
        gap = (.044 if b.f else .050) + .018 * ss(1.05, 1.50, g.v[:, 1])
        g, _ = cut(g, np.where((g.v[:, 2] < .01) & (g.v[:, 1] < 1.56), np.abs(g.v[:, 0]) - gap, 1.0))
    bands = []
    if kind in ('hoodie', 'jacket', 'open'):
        cuff = .95
        a, c = cut(g, np.where(params(b, g)['arm']['w'] > .5, cuff - params(b, g)['arm']['s'], 1.0))
        yb = 1.04 if kind == 'hoodie' else 1.05
        a, h = cut(a, a.v[:, 1] - yb)
        g = join(a, *(x for x in (c, h)))
        # weld back into one sheet for smooth shading, remember what is band
        band = np.concatenate([np.zeros(len(a.v)), np.ones(len(c.v) + len(h.v))])
        g.a['band'] = band
        g = weld(g)
    g = loosen(b, g, arm=cfg['arm'], d=cfg['d'], drape=cfg['drape'], taper=cfg['taper'], tab=tab, waist=waist, over=.015 if kind == 'open' else .011 if kind in ('tee', 'hoodie', 'jacket') else .013 if kind == 'tank' else 0)
    if kind == 'tank':
        # keep thin shoulder straps from smoothing inward into the collarbone/shoulder skin
        g.smooth(2, .25, keep=np.where(g.v[:, 1] > 1.38, 1.0, 1 - edge_mask(g)))
    else:
        g.smooth(2, .35, keep=1 - edge_mask(g))
    raw = g
    hem_sel = (lambda v: ~((v[:, 1] > 1.44) & (np.abs(v[:, 0]) < .11))) if kind in ('combat', 'jacket', 'hoodie') else (lambda v: v[:, 1] < 1.39) if kind == 'tank' else (lambda v: np.ones(len(v), bool))
    hemd = hem(g, .005 if kind not in ('hoodie', 'jacket', 'open') else .008, .025, sel=hem_sel)
    if 'band' in hemd.a:
        # cuffs and hem get their own vertices, or their colour would bleed up the sleeve
        on = hemd.a.pop('band')[hemd.f].min(1) > .5
        x, y = hemd.pick(~on), hemd.pick(on)
        y.a['slot'][:] = SLOT['topB']
        hemd = join(x, y)
    raw.a.pop('band', None)
    out = [with_uv(b, hemd, 'cloth')]
    small = []
    q = params(b, raw)
    chest = (q['arm']['w'] < .4)
    if kind == 'combat':
        out.append(collar(b, raw, .024, .002, .005, 0, 'topA', back=.006))
        for x in (-1, 1):
            cx = x * .072 * f
            fr = lambda m, x=x, cx=cx: [np.where((m.v[:, 2] < .0), .046 - np.abs(m.v[:, 0] - cx), -1)]
            p = pad(raw, [lambda m, cx=cx: np.where(m.v[:, 2] < 0, .043 - np.abs(m.v[:, 0] - cx), -1), lambda m: 1.40 - m.v[:, 1], lambda m: m.v[:, 1] - 1.295], .006)
            fl = pad(raw, [lambda m, cx=cx: np.where(m.v[:, 2] < 0, .046 - np.abs(m.v[:, 0] - cx), -1), lambda m: 1.405 - m.v[:, 1], lambda m: m.v[:, 1] - 1.362], .010)
            small += [with_uv(b, p, 'torso'), with_uv(b, fl, 'torso')]
        # front placket and shoulder patches
        small.append(with_uv(b, pad(raw, [lambda m: np.where(m.v[:, 2] < 0, .015 - np.abs(m.v[:, 0]), -1), lambda m: m.v[:, 1] - 1.05, lambda m: 1.50 - m.v[:, 1]], .004), 'torso'))
        for left in (True, False):
            small.append(with_uv(b, pad(raw, [lambda m, left=left: (lambda q: np.where((q['arm']['w'] > .6) & (q['arm']['left'] == left), .55 - np.abs(q['arm']['th'] - .05), -1))(params(b, m)), lambda m: params(b, m)['arm']['s'] - .13, lambda m: .25 - params(b, m)['arm']['s']], .005, slot=SLOT['topB']), 'arm'))
    if kind == 'hoodie':
        out.append(hood(b, raw, 'topA'))
        small.append(with_uv(b, pad(raw, [lambda m: np.where(m.v[:, 2] < 0, .115 * f - np.abs(m.v[:, 0]) - .10 * np.maximum(0, (m.v[:, 1] - 1.10)) * 3, -1), lambda m: 1.185 - m.v[:, 1], lambda m: m.v[:, 1] - 1.05], .009), 'torso'))
    if kind == 'jacket':
        out.append(collar(b, raw, .040, .008, .008, 0, 'topB', back=.008))
        small.append(with_uv(b, pad(raw, [lambda m: np.where(m.v[:, 2] < 0, .007 - np.abs(m.v[:, 0]), -1), lambda m: m.v[:, 1] - 1.01, lambda m: 1.52 - m.v[:, 1]], .004, slot=SLOT['metal']), 'torso'))
    if kind == 'open':
        # front lapel/zipper edge trim on both sides of the open jacket
        for sg in (-1, 1):
            gap = (.044 if b.f else .050) + .018 * ss(1.05, 1.50, raw.v[:, 1])
            p_lap = pad(raw, [lambda m, sg=sg: np.where((m.v[:, 2] < .01) & (m.v[:, 0] * sg > 0), .024 - np.abs(np.abs(m.v[:, 0]) - ((.044 if b.f else .050) + .018 * ss(1.05, 1.50, m.v[:, 1]))), -1), lambda m: m.v[:, 1] - 1.015, lambda m: 1.53 - m.v[:, 1]], .0035, slot=SLOT['topB'])
            if p_lap is not None:
                small.append(with_uv(b, p_lap, 'torso'))
    if kind in ('tee', 'tank'):
        rw = .0085 if kind == 'tank' else .013
        rib = pad(raw, [lambda m: rw - neckline(m.v, y0, tilt), lambda m: .15 - np.abs(m.v[:, 0])], .0022, slot=SLOT['topB'])
        if rib is not None:
            small.append(with_uv(b, rib, 'torso'))
    return join(*out), join(*small) if small else None


def weld(m, eps=1e-5):
    k = np.round(m.v / eps).astype(np.int64)
    u, first, inv = np.unique(k, axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel()
    a = {q: x[first].copy() for q, x in m.a.items()}
    if 'band' in a:
        z = np.zeros(len(u))
        np.maximum.at(z, inv, m.a['band'])
        a['band'] = z
    f = inv[m.f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    return M(m.v[first], f, m.w[first], **a)


def edge_mask(m):
    z = np.zeros(len(m.v))
    e = m.border()
    z[e.ravel()] = 1
    return z


def legs(b, kind):
    t = finish(b.tights.copy(), 'legA')
    t = weld(M(t.v, t.f, t.w, slot=t.a['slot'], shade=t.a['shade'], uv=t.a['uv']))
    f = .91 if b.f else 1.0
    cfg = dict(
        cargo=dict(d=.0075, end=.90, leg=lambda s, r, th: np.maximum(r + .007, f * np.interp(s, [0, .15, .35, .5, .62, .78, .84, .92], [.088, .090, .085, .077, .076, .076, .064, .049]))),
        jeans=dict(d=.0055, end=1.005, leg=lambda s, r, th: np.maximum(r + .0035, f * np.interp(s, [0, .3, .5, .65, .8, .95, 1.05], [.076, .073, .062, .064, .065, .064, .067]))),
        shorts=dict(d=.0095, end=.44, leg=lambda s, r, th: np.maximum(r + .011, f * np.interp(s, [0, .2, .45], [.087, .094, .095]))),
    )[kind]
    q = params(b, t)
    g, _ = cut(t, np.where(q['arm']['w'] > .3, -1, 1.078 - t.v[:, 1]))
    q = params(b, g)
    g, _ = cut(g, np.where(q['leg']['w'] > .5, cfg['end'] - q['leg']['s'], 1.0))
    # keep the two trouser legs apart at the crotch
    g = loosen(b, g, leg=cfg['leg'], d=cfg['d'], drape=0)
    x = g.v[:, 0]
    s = params(b, g)['leg']
    bad = (s['w'] > .6) & (np.sign(x) != np.where(s['left'], -1, 1))
    g.v[bad, 0] *= -.05
    g.smooth(2, .35, keep=1 - edge_mask(g))
    raw = g
    out = [with_uv(b, hem(g, .005, .03), 'cloth')]
    small = []
    band = pad(raw, [lambda m: m.v[:, 1] - 1.038], .004, slot=SLOT['strap' if kind != 'shorts' else 'legB'])
    belt = [with_uv(b, band, 'torso')]
    if kind != 'shorts':
        w = np.zeros(b.nb)
        w[b.bone['Hips']] = 1
        i = nearest(np.array([[0, 1.058, -.2]]), raw)[0]
        belt.append(plain_uv(box(raw.v[i] + [-raw.v[i][0], 0, -.008], (.046, .036, .010), w, slot=SLOT['metal'], shade=.8, uv=np.zeros(2))))
        for a in np.radians([35, 70, -35, -70, 145, -145, 180]):
            i = nearest(np.array([[np.sin(a) * .2, 1.058, .035 - np.cos(a) * .2]]), raw)[0]
            n = unit((raw.v[i] - [0, raw.v[i][1], .035])[None])[0]
            R = np.stack([np.cross([0, 1, 0], n), [0, 1, 0], n], 1)
            belt.append(plain_uv(box(raw.v[i] + n * .007, (.012, .052, .006), w, R=R, slot=SLOT['legA'], shade=.9, uv=np.zeros(2))))
    if kind == 'cargo':
        for left in (True, False):
            z = lambda m, left=left: params(b, m)['leg']
            sel = lambda m, wd, left=left: (lambda q: np.where((q['w'] > .8) & (q['left'] == left), wd - np.abs(q['th'] - .12), -1))(params(b, m)['leg'])
            small.append(with_uv(b, pad(raw, [lambda m: sel(m, .72), lambda m: z(m)['s'] - .215, lambda m: .385 - z(m)['s']], .013), 'leg'))
            small.append(with_uv(b, pad(raw, [lambda m: sel(m, .75), lambda m: z(m)['s'] - .205, lambda m: .262 - z(m)['s']], .019), 'leg'))
            # knee patch
            small.append(with_uv(b, pad(raw, [lambda m, left=left: (lambda q: np.where((q['w'] > .8) & (q['left'] == left), .75 - np.abs(((q['th'] - (-1.57 if left else 1.57)) + np.pi) % (2 * np.pi) - np.pi), -1))(params(b, m)['leg']), lambda m: z(m)['s'] - .43, lambda m: .575 - z(m)['s']], .004, slot=SLOT['legB']), 'leg'))
    return join(*out), join(*small) if small else None, join(*belt)


def feet(b, kind):
    if kind in ('sandals', 'slides'):
        return sandals_mesh(b, kind)
    t = finish(b.tights.copy(), 'shoe')
    t = weld(M(t.v, t.f, t.w, slot=t.a['slot'], shade=t.a['shade'], uv=t.a['uv']))
    top_y = .315 if kind == 'boots' else .122
    tilt = 0 if kind == 'boots' else .10
    q = params(b, t)
    g, _ = cut(t, np.where(q['leg']['w'] < .5, -1, top_y - tilt * (t.v[:, 2] * -1) - t.v[:, 1]))
    fm = ss(.16, .10, g.v[:, 1])
    g.smooth(14, .5, keep=fm * (1 - edge_mask(g)))
    n = g.normals()
    s = params(b, g)['leg']
    d = np.interp(g.v[:, 1], [0, .06, .14, .3], [.015, .0185, .0165, .010])
    g.v = g.v + n * d[:, None]
    if kind == 'boots':
        s = params(b, g)['leg']
        want = np.maximum(s['r'], np.interp(g.v[:, 1], [.13, .2, .32], [.046, .052, .059]) * (.95 if b.f else 1))
        g.v += s['d'] * ((want - s['r']) * ss(.13, .2, g.v[:, 1]))[:, None]
    # blunt toe
    toe = b.P['LeftToeBase'][2] - .055
    g.v[:, 1] += np.where((g.v[:, 2] < toe + .05) & (g.v[:, 1] > .03), .010 * ss(toe + .05, toe, g.v[:, 2]), 0)
    g.v[:, 1] = np.maximum(g.v[:, 1], 0)
    y1 = .030 if kind == 'boots' else .034
    up, so = cut(g, g.v[:, 1] - y1)
    out = [with_uv(b, hem(up, .005, .03, sel=lambda v: v[:, 1] > .08), 'boot' if kind == 'boots' else 'sneaker')]
    # sole: a welt wider than the upper, flat below
    ns = unit(so.normals() * [1, 0, 1])
    k = ss(0, .012, so.v[:, 1])[:, None]
    so.v = so.v + ns * .006 * np.maximum(k, .5)
    so.v[:, 1] = np.where(so.v[:, 1] < .016, 0, so.v[:, 1])
    so.a['slot'][:] = SLOT['sole']
    lip = hem(so, .008, .004)
    lip.a['shade'] = np.where(lip.a['shade'] < .85, .75, lip.a['shade'])
    out.append(plain_uv(lip))
    small = None
    return join(*out), small


def sandals_mesh(b, kind):
    """Real 3D flip-flops (sandals / ช้างดาว) & sporty slide sandals (slides / แตะสวม), keeping bare feet & toes visible."""
    out = []
    V = b.body.v
    for sd, sg in (('Left', -1), ('Right', 1)):
        l_w, r_w = b.side(b.body, *LEGB)
        own = (l_w >= r_w) if sd == 'Left' else (r_w > l_w)
        fv = V[own & (V[:, 1] < 0.085)]
        foot_w = np.zeros(b.nb)
        toe_w = np.zeros(b.nb)
        foot_w[b.bone[f'{sd}Foot']] = 1.0
        toe_w[b.bone[f'{sd}ToeBase']] = 1.0
        z_toe = float(fv[:, 2].min()) - 0.008  # frontmost (-Z)
        z_heel = float(fv[:, 2].max()) + 0.008  # rearmost (+Z)
        z_mid = 0.5 * (z_toe + z_heel)
        z_flex = float(b.P[f'{sd}ToeBase'][2])
        def wt_at(z):
            t = ss(z_flex + 0.03, z_flex - 0.025, z)
            return foot_w * (1 - t) + toe_w * t
        # measure foot width profile at each Z slice so the contoured sole hugs the real foot shape
        NS = 16
        zs = np.linspace(z_heel, z_toe, NS)
        xs_lo, xs_hi, ys_top = [], [], []
        for z in zs:
            sl = fv[np.abs(fv[:, 2] - z) < 0.024]
            if len(sl) < 3:
                sl = fv[np.argsort(np.abs(fv[:, 2] - z))[:8]]
            xs_lo.append(float(sl[:, 0].min()) - 0.0065)
            xs_hi.append(float(sl[:, 0].max()) + 0.0065)
            ys_top.append(float(np.percentile(sl[:, 1], 92)))
        xs_lo = gaussian_filter(np.array(xs_lo), 1.1)
        xs_hi = gaussian_filter(np.array(xs_hi), 1.1)
        ys_top = gaussian_filter(np.array(ys_top), 1.1)
        cx_arr = 0.5 * (xs_lo + xs_hi)
        hw_arr = 0.5 * (xs_hi - xs_lo)
        # 1. Contoured flat rubber sole (y = 0.000..0.015), extruded cleanly around oval perimeter
        NA = 24
        ang = np.linspace(0, 2 * np.pi, NA, endpoint=False)
        # parameterize perimeter from heel -> outer -> toe -> inner -> heel
        pz = z_mid + 0.5 * (z_heel - z_toe) * np.cos(ang)
        cx_p = np.interp(pz, zs[::-1], cx_arr[::-1])
        hw_p = np.interp(pz, zs[::-1], hw_arr[::-1])
        px = cx_p + hw_p * np.sin(ang) * (0.94 + 0.06 * np.sin(ang) ** 2)
        # 5-row solid slab: bottom center -> bottom rim -> upper rim -> footbed rim -> footbed center
        yc_lo, yc_hi = 0.0, 0.0145
        rings = np.stack([
            np.stack([cx_p, np.full(NA, yc_lo), np.full(NA, z_mid) * 0.35 + pz * 0.65], -1),
            np.stack([px, np.full(NA, yc_lo), pz], -1),
            np.stack([px * 1.0, np.full(NA, yc_hi), pz], -1),
            np.stack([cx_p + (px - cx_p) * 0.92, np.full(NA, yc_hi + 0.001), pz], -1),
            np.stack([cx_p, np.full(NA, yc_hi + 0.001), np.full(NA, z_mid) * 0.35 + pz * 0.65], -1),
        ])
        W_sole = np.stack([[wt_at(z) for z in pz]] * 5)
        sh_sole = np.array([0.45, 0.72, 0.96, 1.0, 0.92])[:, None] * np.ones((1, NA))
        sole_m = grid(rings, W_sole, wrap=True, slot=SLOT['sole'], shade=sh_sole, uv=np.zeros((5, NA, 2)))
        if ((sole_m.v - [float(cx_arr.mean()), 0.007, z_mid]) * sole_m.normals()).sum() < 0:
            sole_m.f = sole_m.f[:, ::-1]
        out.append(plain_uv(sole_m))
        # helper to sample instep surface height at (x, z)
        def instep_y(x, z):
            near = fv[(np.abs(fv[:, 2] - z) < 0.022) & (np.abs(fv[:, 0] - x) < 0.020)]
            if len(near) < 2:
                near = fv[np.argsort((fv[:, 0] - x) ** 2 + (fv[:, 2] - z) ** 2)[:6]]
            return float(near[:, 1].max())
        if kind == 'sandals':
            # 2A. Classic Y-strap flip-flop (รองเท้าแตะหนีบ / ช้างดาว): toe post between big toe & 2nd toe -> instep V -> side anchors
            z_post = z_toe + 0.050
            # big toe sits on inner side (closer to x = 0): sg = -1 -> inner is +x; sg = +1 -> inner is -x
            cx_post = float(np.interp(z_post, zs[::-1], cx_arr[::-1]))
            hw_post = float(np.interp(z_post, zs[::-1], hw_arr[::-1]))
            x_post = cx_post - sg * hw_post * 0.30
            y_post_top = instep_y(x_post, z_post) + 0.011
            # vertical toe post cylinder
            K_p, N_p = 4, 8
            th_p = np.linspace(0, 2 * np.pi, N_p, endpoint=False)
            P_post = np.stack([np.stack([x_post + np.cos(th_p) * 0.0042, np.full(N_p, y), z_post + np.sin(th_p) * 0.0042], -1) for y in np.linspace(0.012, y_post_top, K_p)])
            post_m = grid(P_post, np.broadcast_to(wt_at(z_post), (K_p, N_p, b.nb)), wrap=True, slot=SLOT['shoe'], shade=np.full((K_p, N_p), 0.92), uv=np.zeros((K_p, N_p, 2)))
            out.append(plain_uv(post_m))
            # two curved straps sweeping back from toe post to inner & outer midsole rim
            z_anch = z_mid + 0.018
            cx_a = float(np.interp(z_anch, zs[::-1], cx_arr[::-1]))
            hw_a = float(np.interp(z_anch, zs[::-1], hw_arr[::-1]))
            for side_s in (-1, 1):
                x_end = cx_a + side_s * (hw_a - 0.002)
                K_s = 11
                ts = np.linspace(0, 1, K_s)
                C_pts = []
                for t in ts:
                    xx = x_post * (1 - t) + x_end * t + side_s * 0.004 * np.sin(t * np.pi)
                    zz = z_post * (1 - t) + z_anch * t
                    yy = max(0.013, instep_y(xx, zz) + 0.009 * (1 - 0.55 * t ** 2)) if t < 0.92 else 0.012
                    C_pts.append([xx, yy, zz])
                C_pts = np.array(C_pts)
                # sweep flat strap cross-section (width 13mm, thickness 4.5mm)
                tang = unit(np.gradient(C_pts, axis=0))
                up_v = np.tile([0.0, 1.0, 0.0], (K_s, 1))
                lat = unit(np.cross(tang, up_v))
                nrm_v = unit(np.cross(lat, tang))
                prof = np.array([[-0.0068, 0.0], [-0.0052, 0.0038], [0.0052, 0.0038], [0.0068, 0.0], [0.0052, -0.0018], [-0.0052, -0.0018]])
                P_st = C_pts[:, None, :] + lat[:, None, :] * prof[None, :, 0:1] + nrm_v[:, None, :] * prof[None, :, 1:2]
                W_st = np.stack([[wt_at(C_pts[i, 2])] * len(prof) for i in range(K_s)])
                st_m = grid(P_st, W_st, wrap=True, slot=SLOT['shoe'], shade=np.full((K_s, len(prof)), 0.96), uv=np.zeros((K_s, len(prof), 2)))
                if ((st_m.v - np.repeat(C_pts, len(prof), 0)) * st_m.normals()).sum() < 0:
                    st_m.f = st_m.f[:, ::-1]
                out.append(plain_uv(st_m))
        else:
            # 2B. Sporty slide sandal (รองเท้าแตะสวม): wide arched band hugging the midfoot cleanly
            z0_s = z_toe + 0.058
            z1_s = z_toe + 0.125
            NZ_s, NU_s = 7, 15
            zs_b = np.linspace(z0_s, z1_s, NZ_s)
            us_b = np.linspace(-1, 1, NU_s)
            P_top, P_bot = [], []
            for z in zs_b:
                cxb = float(np.interp(z, zs[::-1], cx_arr[::-1]))
                hwb = float(np.interp(z, zs[::-1], hw_arr[::-1]))
                r_top, r_bot = [], []
                for u in us_b:
                    xx = cxb + u * (hwb + 0.001)
                    edge_k = 1.0 - ss(0.75, 1.0, abs(u))
                    yi = instep_y(xx, z)
                    y_surf = max(0.012, (yi + 0.009) * edge_k + 0.012 * (1 - edge_k))
                    r_bot.append([xx, y_surf - 0.002 * edge_k, z])
                    r_top.append([xx + u * 0.0025, y_surf + 0.0052 * (0.45 + 0.55 * edge_k), z])
                P_top.append(r_top)
                P_bot.append(r_bot)
            P_top = np.array(P_top)
            P_bot = np.array(P_bot)
            W_sl = np.stack([[wt_at(z)] * NU_s for z in zs_b])
            top_m = grid(P_top, W_sl, wrap=False, slot=SLOT['shoe'], shade=np.full((NZ_s, NU_s), 0.98), uv=np.zeros((NZ_s, NU_s, 2)))
            if top_m.normals()[:, 1].mean() < 0:
                top_m.f = top_m.f[:, ::-1]
            bot_m = grid(P_bot, W_sl, wrap=False, slot=SLOT['shoe'], shade=np.full((NZ_s, NU_s), 0.52), uv=np.zeros((NZ_s, NU_s, 2)))
            if bot_m.normals()[:, 1].mean() > 0:
                bot_m.f = bot_m.f[:, ::-1]
            # close front & back band rims
            f_rim = grid(np.stack([P_top[0], P_bot[0]]), np.stack([W_sl[0], W_sl[0]]), wrap=False, slot=SLOT['shoe'], shade=np.full((2, NU_s), 0.82), uv=np.zeros((2, NU_s, 2)))
            b_rim = grid(np.stack([P_bot[-1], P_top[-1]]), np.stack([W_sl[-1], W_sl[-1]]), wrap=False, slot=SLOT['shoe'], shade=np.full((2, NU_s), 0.82), uv=np.zeros((2, NU_s, 2)))
            out += [plain_uv(top_m), plain_uv(bot_m), plain_uv(f_rim), plain_uv(b_rim)]
    return join(*out), None


def skin(b):
    m = finish(b.body.copy(), 'skin')
    return m
