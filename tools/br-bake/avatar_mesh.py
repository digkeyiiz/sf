"""Small mesh kit for the wardrobe bake: cutting along a field, hems, pads, tubes."""
import numpy as np


class M:
    """v (n,3), f (m,3), w (n,b) skin weights, a: other per-vertex arrays (slot, shade, uv ...)."""

    def __init__(self, v, f, w, **a):
        self.v, self.f, self.w, self.a = np.asarray(v, float), np.asarray(f, int).reshape(-1, 3), np.asarray(w, float), {k: np.asarray(x) for k, x in a.items()}

    def copy(self):
        return M(self.v.copy(), self.f.copy(), self.w.copy(), **{k: x.copy() for k, x in self.a.items()})

    def pick(self, fm):
        """Only these faces, without unused vertices."""
        f = self.f[fm]
        u, i = np.unique(f, return_inverse=True)
        return M(self.v[u], i.reshape(-1, 3), self.w[u], **{k: x[u] for k, x in self.a.items()})

    def normals(self):
        n = np.zeros_like(self.v)
        a, b, c = (self.v[self.f[:, i]] for i in range(3))
        k = np.cross(b - a, c - a)
        for i in range(3):
            np.add.at(n, self.f[:, i], k)
        return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]

    def ring(self):
        """neighbours as edge list both ways"""
        e = np.concatenate([self.f[:, [0, 1]], self.f[:, [1, 2]], self.f[:, [2, 0]]])
        e = np.unique(np.sort(e, 1), axis=0)
        return np.concatenate([e, e[:, ::-1]])

    def smooth(self, it, k=.5, keep=None):
        e = self.ring()
        cnt = np.bincount(e[:, 0], minlength=len(self.v)).clip(1)[:, None]
        for _ in range(it):
            s = np.zeros_like(self.v)
            np.add.at(s, e[:, 0], self.v[e[:, 1]])
            d = (s / cnt - self.v) * k
            if keep is not None:
                d *= keep[:, None]
            self.v = self.v + d
        return self

    def border(self):
        """directed boundary edges"""
        e = np.concatenate([self.f[:, [0, 1]], self.f[:, [1, 2]], self.f[:, [2, 0]]])
        key = {}
        for i, (a, b) in enumerate(e):
            key.setdefault((min(a, b), max(a, b)), []).append(i)
        return e[[v[0] for v in key.values() if len(v) == 1]]

    def loops(self):
        nx = {}
        for a, b in self.border():
            nx.setdefault(a, []).append(b)
        out = []
        while nx:
            s = next(iter(nx))
            L = [s]
            c = s
            while c in nx:
                n = nx[c].pop()
                if not nx[c]:
                    del nx[c]
                if n == s:
                    break
                L.append(n)
                c = n
            out.append(L)
        return [l for l in out if len(l) > 2]


def cut(m, field):
    """Splits along field = 0. Returns (inside, outside)."""
    g = np.where(np.abs(field) < 1e-6, 1e-6, field)
    inn = g > 0
    v, w, a = [m.v], [m.w], {k: [x] for k, x in m.a.items()}
    n = len(m.v)
    cache = {}
    fi, fo = [], []

    def mid(i, j):
        nonlocal n
        k = (min(i, j), max(i, j))
        if k not in cache:
            t = g[i] / (g[i] - g[j])
            v.append((m.v[i] * (1 - t) + m.v[j] * t)[None])
            w.append((m.w[i] * (1 - t) + m.w[j] * t)[None])
            for q, x in m.a.items():
                a[q].append((x[i] if x.dtype.kind in 'iu' else x[i] * (1 - t) + x[j] * t)[None] if x.ndim > 1 else np.array([x[i] if x.dtype.kind in 'iu' else x[i] * (1 - t) + x[j] * t], x.dtype))
            cache[k] = n
            n += 1
        return cache[k]
    for t in m.f:
        s = inn[t]
        c = s.sum()
        if c == 3:
            fi.append(t)
        elif c == 0:
            fo.append(t)
        else:
            one = c == 1
            r = int(np.argmax(s if one else ~s))
            p, q, o = t[r], t[(r + 1) % 3], t[(r + 2) % 3]
            x, y = mid(p, q), mid(p, o)
            A, B = (fi, fo) if one else (fo, fi)
            A.append([p, x, y])
            B.append([x, q, o])
            B.append([x, o, y])
    V, WW = np.concatenate(v), np.concatenate(w)
    AA = {k: np.concatenate(x) for k, x in a.items()}
    full = lambda F: M(V, np.array(F, int).reshape(-1, 3), WW, **AA).pick(slice(None))
    return full(fi), full(fo)


def join(*ms):
    ms = [m for m in ms if m is not None and len(m.f)]
    o, F = 0, []
    for m in ms:
        F.append(m.f + o)
        o += len(m.v)
    return M(np.concatenate([m.v for m in ms]), np.concatenate(F), np.concatenate([m.w for m in ms]), **{k: np.concatenate([m.a[k] for m in ms]) for k in ms[0].a})


def hem(m, thick=.004, depth=.02, sel=None):
    """Turns the open edges in, so cloth has a thickness; the inside is dark."""
    n = m.normals()
    e = m.border()
    if sel is not None:
        e = e[sel(m.v[e[:, 0]]) & sel(m.v[e[:, 1]])]
    if not len(e):
        return m
    u, i = np.unique(e, return_inverse=True)
    i = i.reshape(-1, 2)
    nb = m.ring()
    c = np.zeros_like(m.v)
    k = np.zeros(len(m.v))
    bset = np.zeros(len(m.v), bool)
    bset[u] = True
    q = nb[bset[nb[:, 0]] & ~bset[nb[:, 1]]]
    np.add.at(c, q[:, 0], m.v[q[:, 1]])
    np.add.at(k, q[:, 0], 1)
    inw = np.where(k[u][:, None] > 0, c[u] / np.maximum(k[u], 1)[:, None] - m.v[u], 0)
    inw -= (inw * n[u]).sum(1)[:, None] * n[u]
    inw /= np.maximum(np.linalg.norm(inw, axis=1), 1e-6)[:, None]
    r0 = m.v[u]
    r1 = r0 - n[u] * thick
    r2 = r1 + inw * depth - n[u] * .001
    N = len(m.v)
    a = {}
    for kk, x in m.a.items():
        y = np.concatenate([x[u]] * 4)
        if kk == 'shade':
            y = np.concatenate([x[u] * .9, x[u] * .5, x[u] * .4, x[u] * .2])
        a[kk] = np.concatenate([x, y])
    L = len(u)
    F = [m.f]
    for A, B in i:
        F.append([[N + B, N + A, N + L + A], [N + B, N + L + A, N + L + B]])
        F.append([[N + 2 * L + B, N + 2 * L + A, N + 3 * L + A], [N + 2 * L + B, N + 3 * L + A, N + 3 * L + B]])
    return M(np.concatenate([m.v, r0, r1, r1, r2]), np.concatenate([np.array(x).reshape(-1, 3) for x in F]), np.concatenate([m.w] + [m.w[u]] * 4), **a)


def pad(m, fields, h, **over):
    """A raised patch cut out of a surface: pocket, flap, badge. Fields are per-vertex arrays or functions of the mesh."""
    p = m
    for f in fields:
        p, _ = cut(p, f(p))
        if not len(p.f):
            return None
    n = p.normals()
    e = p.border()
    N = len(p.v)
    u, i = np.unique(e, return_inverse=True)
    i = i.reshape(-1, 2)
    top = p.v + n * h
    a = {}
    L = len(u)
    for k, x in p.a.items():
        x = np.full_like(x, over[k]) if k in over else x
        rim = [x[u], x[u]]
        if k == 'shade':
            rim = [x[u] * .85, x[u] * .45]
        a[k] = np.concatenate([x, *rim])
    F = [p.f]
    for A, B in i:
        F.append([[N + B, N + A, N + L + A], [N + B, N + L + A, N + L + B]])
    return M(np.concatenate([top, top[u], p.v[u] - n[u] * .002]), np.concatenate([np.array(x).reshape(-1, 3) for x in F]), np.concatenate([p.w, p.w[u], p.w[u]]), **a)


def grid(P, w, wrap=True, flip=False, **a):
    """Sheet from a (rows, cols, 3) lattice."""
    R, C = P.shape[:2]
    F = []
    for r in range(R - 1):
        for c in range(C if wrap else C - 1):
            i, j = r * C + c, r * C + (c + 1) % C
            q = [[i, j, j + C], [i, j + C, i + C]]
            F += [t[::-1] for t in q] if flip else q
    n = R * C
    W = np.broadcast_to(w, (n, w.shape[-1])) if w.ndim == 1 else w.reshape(n, -1)
    A = {}
    for k, x in a.items():
        x = np.asarray(x)
        A[k] = np.full(n, x) if x.ndim == 0 else x.reshape(n, *x.shape[2:])
    return M(P.reshape(-1, 3), F, W, **A)


def box(c, size, w, R=None, **a):
    """Block with its own faces, so edges stay crisp."""
    v, f = [], []
    for ax in range(3):
        for s in (-1, 1):
            o = len(v)
            for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                x = np.zeros(3)
                x[ax], x[(ax + 1) % 3], x[(ax + 2) % 3] = s, p, q
                v.append(x)
            t = [[o, o + 1, o + 2], [o, o + 2, o + 3]]
            f += t if s > 0 else [q[::-1] for q in t]
    v = np.array(v) * np.asarray(size) / 2
    if R is not None:
        v = v @ np.asarray(R).T
    n = len(v)
    A = {k: (np.full(n, x) if np.ndim(x) == 0 else np.tile(x, (n, 1))) for k, x in a.items()}
    return M(v + c, f, np.tile(w, (n, 1)), **A)


def nearest(v, m):
    """index of the closest vertex of m"""
    from scipy.spatial import cKDTree
    return cKDTree(m.v).query(v)[1]
