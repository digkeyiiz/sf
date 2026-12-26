"""Bakes the wardrobe: public/assets/br/avatar.bin, avatar.json and avatar.jpg.
   MH=<dir with data/ and t/ from the MakeHuman repository (CC0)>  MESHOPT=<node_modules/meshoptimizer>  python3 tools/br-bake/bake_avatar.py"""
import json, os, subprocess, sys, tempfile
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from avatar_body import build, target, faces, ROOT  # noqa
from avatar_wear import *  # noqa
from avatar_wear import SLOT, RECT, WRAP
from avatar_mesh import cut, pad
from avatar_head import Skull, hair, hats, eyes, lashes, mouth
import avatar_paint as paint
import trimesh

OUT = f'{ROOT}/public/assets/br'
TOPS, LEGS, FEET = ('combat', 'tee', 'hoodie', 'jacket', 'tank', 'open'), ('cargo', 'jeans', 'shorts'), ('boots', 'sneakers', 'sandals', 'slides')
rng = np.random.default_rng(1)


def rays(n):
    i = np.arange(n) + .5
    ph, th = np.arccos(1 - i / n), np.pi * (1 + 5 ** .5) * i
    return np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)


HEMI = rays(48)


def ao(v, n, occ, far=.35, lift=.003):
    """open sky over each vertex, 0..1 (chunked to keep memory low on Windows)"""
    t = np.where(np.abs(n[:, :1]) > .8, [[0, 1., 0]], [[1., 0, 0]])
    a = np.cross(n, t)
    a /= np.maximum(np.linalg.norm(a, axis=1)[:, None], 1e-9)
    b = np.cross(n, a)
    out = np.ones(len(v))
    step = 1000
    for i0 in range(0, len(v), step):
        i1 = min(len(v), i0 + step)
        vi, ni, ai, bi = v[i0:i1], n[i0:i1], a[i0:i1], b[i0:i1]
        d = HEMI[None, :, 0:1] * ai[:, None] + HEMI[None, :, 1:2] * bi[:, None] + HEMI[None, :, 2:] * ni[:, None]
        o = np.repeat((vi + ni * lift)[:, None], len(HEMI), 1)
        of = o.reshape(-1, 3)
        df = d.reshape(-1, 3)
        loc, ri, _ = occ.ray.intersects_location(of, df, multiple_hits=False)
        h = np.zeros(len(of))
        if len(ri):
            dist = np.linalg.norm(loc - of[ri], axis=1)
            h[ri] = np.clip(1 - dist / far, 0, 1) ** .5
        out[i0:i1] = 1 - h.reshape(len(vi), -1).mean(1)
    return out


def tri(*ms):
    m = join(*[M(x.v, x.f, x.w) for x in ms if x is not None])
    return trimesh.Trimesh(m.v, m.f, process=False)


def line_of(kind):
    fr = .875 if kind == 'f' else .865
    return lambda t: np.interp(np.abs(t), [0, .35, .8, 1.05, 1.25, 1.42, 1.62, 1.95, 2.25, 2.6, np.pi], [fr, fr + .01, fr + .10, 1.24, 1.60, 1.42, 1.34, 1.44, 1.92, 2.10, 2.13])


def main():
    sheet = np.full((paint.N, paint.N, 3), [.5, .5, .9])
    paint.cloth(sheet)
    paint.shoes(sheet)
    pieces = {}
    fields = {}
    meta = {'bones': None, 'rect': RECT, 'sex': {}}
    for sex in 'mf':
        b = Body(sex)
        tab = torso_table(b)
        fields[sex] = face_field(b)
        whole = finish(b.body.copy(), 'skin')
        solid = weld(M(whole.v, whole.f, whole.w), 1e-6)
        sk = Skull(b, solid)
        wear = {}
        for k in TOPS:
            wear[f'top-{k}'], wear[f'top-{k}+'] = top(b, k, tab)
        for k in LEGS:
            wear[f'legs-{k}'], wear[f'legs-{k}+'], wear[f'belt-{k}'] = legs(b, k)
        for k in FEET:
            wear[f'feet-{k}'], _ = feet(b, k)
        for i in range(1, 7):
            c, t = hair(sk, i)
            wear[f'hair-{i}'], wear[f'tail-{i}'] = c, t
        for i, h in hats(sk).items():
            wear[f'hat-{i}'] = h
        wear['eyes'] = eyes(b)
        wear = {k: v for k, v in wear.items() if v is not None}
        # ---- skin: no mouth cavity, no sockets, doubled seam behind the head
        lp = np.zeros(len(b.B['V']))
        for nm in ('mouth-upperlip-volume-incr', 'mouth-lowerlip-volume-incr'):
            i, d = target(nm)
            q = np.linalg.norm(d, axis=1)
            lp[i] = np.maximum(lp[i], np.clip(q / np.percentile(q, 80), 0, 1))
        wear['eyes'] = join(wear['eyes'], mouth(b, lp))
        n = solid.normals()
        T = tri(solid, wear['eyes'])
        wear['eyes'] = join(wear['eyes'], lashes(b, M(b.body.v, b.body.f, b.body.w)))
        a = ao(solid.v, n, T, .25)
        near = ao(solid.v, n, T, .035, .0012)  # creases: sockets, nostrils, the parting of the lips
        # vertices that see nothing are inside the head
        seen = a > .07
        keep = seen[solid.f].any(1)
        solid.a = {'ao': a, 'near': near, 'lip': nearest_lips(b, solid, lp)}
        solid = solid.pick(keep)
        u, v = paint.head_uv(b, solid.v)
        head = solid.w[:, [b.bone['Head'], b.bone['Neck']]].sum(1) > .5
        solid.a['u'], solid.a['t'] = np.where(head, u, .5), np.where(head, v, 0)
        fu = solid.a['u'][solid.f]
        bad = (fu.max(1) - fu.min(1) > .5)
        low = np.unique(solid.f[bad][fu[bad] < .5])
        mp = np.arange(len(solid.v))
        mp[low] = len(solid.v) + np.arange(len(low))
        F = solid.f.copy()
        sel = np.zeros_like(F, bool)
        sel[bad] = fu[bad] < .5
        F[sel] = mp[F[sel]]
        N0 = solid.normals()
        nn = np.concatenate([N0, N0[low]])
        ex = {k: np.concatenate([x, x[low] + (1 if k == 'u' else 0)]) for k, x in solid.a.items()}
        S = M(np.concatenate([solid.v, solid.v[low]]), F, np.concatenate([solid.w, solid.w[low]]), **ex)
        S.a['fuv'] = np.stack([(S.a['u'] + WRAP) / (1 + 2 * WRAP), S.a['t']], 1)
        hf = (S.a['t'][S.f] > .001).any(1)
        hid = np.zeros(len(S.f), bool)
        hid[hf] = paint.buried(b, M(S.v, S.f[hf], S.w, **S.a))
        # the lining of the lips goes too, the dark band behind them closes the gap
        hid |= paint.behind(b, S, lp)[S.f].mean(1) > .30
        print(sex, 'buried faces', hid.sum())
        S.a['norm'] = nn
        S = S.pick(~hid)
        nn = S.a.pop('norm')
        # slivers at the corners of the mouth: a normal that looks into the head would glitter
        nn = np.where((paint.behind(b, S, lp) > .05)[:, None] | ((nn[:, 2] > -.1) & in_mouth(b, S, lp))[:, None], [0, 0, -1.], nn)
        hf = (S.a['t'][S.f] > .001).any(1)
        img = paint.face(b, S.pick(hf), S.pick(hf).a['lip'], np.clip(S.pick(hf).a['ao'] * 1.18, 0, 1) * np.clip(.30 + .78 * S.pick(hf).a['near'], 0, 1), line_of(sex))
        fx = {'m': 0, 'f': 1}[sex]
        # both faces share the square, one above the other (1024x512 each in 2048 atlas)
        from PIL import Image
        fw, fh = int(RECT['face'][2] * paint.N), int(RECT['face'][3] * paint.N) // 2
        half = np.stack([np.asarray(Image.fromarray((img[..., c] * 255).astype(np.uint8)).resize((fw, fh), Image.LANCZOS)) / 255. for c in range(3)], -1)
        x0, y0, w, h = RECT['face']
        X, Y = int(x0 * paint.N), int(y0 * paint.N) + fx * fh
        sheet[Y:Y + fh, X:X + fw] = half
        S.a['uv'] = np.stack([x0 + w * S.a['fuv'][:, 0], y0 + h * (fx + np.clip(S.a['fuv'][:, 1], .004, .996)) / 2], 1)
        S.a['slot'] = np.full(len(S.v), SLOT['skin'])
        isface = S.a['t'] > .001
        S.a['shade'] = np.where(isface, np.clip((S.a['near'] - .16) / .34, .16, 1.0) * (1 - .42 * paint.behind(b, S, lp)), np.clip(S.a['ao'] * 1.2, .3, 1))
        # ---- which garment hides which skin
        q = params(b, S)
        y, arm, leg = S.v[:, 1], q['arm'], q['leg']
        onarm, onleg = arm['w'] > .5, leg['w'] > .5
        trunk = ~onarm & (y > 1.0)
        mask = np.zeros(len(S.v), int)
        neck = dict(combat=(1.555, .30), tee=(1.548, .42), hoodie=(1.545, .40), jacket=(1.553, .34), tank=(1.505, .62), open=(1.548, .36))
        from avatar_wear import neckline
        for i, k in enumerate(TOPS):
            end = dict(combat=.965, tee=.285, hoodie=.985, jacket=.985, tank=0, open=.975)[k] - .035
            cover = np.where(onarm, arm['s'] < end, y > 1.02) & (neckline(S.v, *neck[k]) > .062)
            if k == 'tank':
                ww = (.118 + .085 * (1 - ss(1.27, 1.37, y))) * (.92 if b.f else 1)
                cover = ~onarm & (y > 1.02) & (neckline(S.v, *neck[k]) > .062) & ((y < 1.25) | (np.abs(S.v[:, 0]) < ww - .02)) & (arm['w'] < .3)
            if k == 'open':
                gap = (.044 if b.f else .050) + .018 * ss(1.05, 1.50, y)
                cover = cover & ((S.v[:, 2] > .01) | (np.abs(S.v[:, 0]) > gap + .02) | onarm)
                mask |= cover.astype(int) << 10
            else:
                mask |= cover.astype(int) << i
        for i, k in enumerate(LEGS):
            end = dict(cargo=.90, jeans=1.0, shorts=.44)[k] - .035
            mask |= (~onarm & (y < 1.055) & np.where(onleg, leg['s'] < end, True)).astype(int) << (5 + i)
        for i, k in enumerate(FEET):
            if k in ('boots', 'sneakers'):
                mask |= (onleg & (y < (.29 if k == 'boots' else .105))).astype(int) << (8 + i)
        S.a['mask'] = mask
        S.a['norm'] = nn
        q = params(b, S)['arm']
        grip = S.w[:, [i for nme, i in b.bone.items() if 'Hand' in nme]].sum(1)
        rest, hand = cut(S, np.where(grip > .6, np.minimum(.955 - q['s'], -.01), np.where(q['w'] > .5, .955 - q['s'], 1.0)))
        # a glove ends in a raised cuff; bare hands leave it out
        q = params(b, hand)['arm']
        knuckle = [i for nme, i in b.bone.items() if 'Hand' in nme and nme[-1].isdigit()]
        ring = pad(hand, [lambda m: np.where(m.w[:, knuckle].sum(1) > .3, -1, 1.035 - params(b, m)['arm']['s'])], .004, slot=SLOT['glove'])
        ring.a['norm'] = ring.normals()
        ring.a['mask'][:] = 0
        pieces[f'{sex}/cuffs'] = plain_uv(ring)
        for nm, p in (('skin', rest), ('hands', hand)):
            if nm == 'hands':
                p.a['slot'][:] = SLOT['glove']
                p = plain_uv(p)
            pieces[f'{sex}/{nm}'] = p
        # ---- shade of the clothes
        for k, m in wear.items():
            nrm = m.normals()
            m.a['norm'] = nrm
            m.a['mask'] = np.zeros(len(m.v), int)
            part = k.split('-')[0]
            if part in ('top', 'legs', 'belt', 'feet'):
                other = {'top': ['legs-jeans', 'feet-boots'], 'legs': ['top-tee' if k == 'legs-shorts' else 'top-combat'], 'belt': [], 'feet': []}[part]
                occ = tri(m, *(wear[o] for o in other), M(S.v, S.f, S.w))
            elif part in ('hair', 'tail', 'hat'):
                occ = tri(m, M(S.v, S.f, S.w))
            else:
                occ = None
            if occ is not None:
                a = ao(m.v, nrm, occ, .22)
                m.a['shade'] = np.clip(m.a['shade'], 0, 1.1) * np.clip(a * 1.25, .25, 1)
            pieces[f'{sex}/{k}'] = m
        order = b.B['names']
        meta['bones'] = order
        inv = []
        for nme in order:
            X4 = np.eye(4)
            X4[:3, :3] = b.B['Rw'][nme] * .01  # the rig is modelled in centimetres
            X4[:3, 3] = b.P[nme]
            inv.append(np.linalg.inv(X4).T.ravel().round(6).tolist())
        meta['sex'][sex] = {'scale': 1.0 if sex == 'm' else .945, 'inv': inv, 'move': {k: np.round(x, 3).tolist() for k, x in b.B['move'].items()}, 'hand': [round(float(np.linalg.norm(b.B['S'][f'{s}HandMiddle1'][2]) / 100 - np.linalg.norm(b.B['move'][f'{s}HandMiddle1']) / 100), 4) for s in ('Right', 'Left')], 'skull': [round(float(x), 4) for x in sk.c]}
    paint.save(sheet, f'{OUT}/avatar.jpg')
    # ---- levels of detail in node
    tmp = tempfile.mkdtemp()
    head = []
    blob = b''
    for k, m in pieces.items():
        head.append({'name': k, 'n': len(m.v), 'f': len(m.f), 'at': len(blob)})
        blob += m.v.astype('<f4').tobytes() + m.a['norm'].astype('<f4').tobytes() + m.f.astype('<u4').tobytes()
    open(f'{tmp}/a.bin', 'wb').write(blob)
    json.dump(head, open(f'{tmp}/a.json', 'w'))
    subprocess.run(['node', f'{ROOT}/tools/br-bake/avatar_lod.mjs', tmp, os.environ.get('MESHOPT', '/home/claude/t/mo/node_modules/meshoptimizer')], check=True)
    lod = json.load(open(f'{tmp}/b.json'))
    ib = np.fromfile(f'{tmp}/b.bin', '<u4')
    out, table, extra = b'', {}, {}
    for k, m in pieces.items():
        L = [ib[a:a + c].reshape(-1, 3) for a, c in lod[k]]
        # drop vertices no level uses; order by level so a coarse copy touches the front of the buffer
        seq = np.concatenate([x.ravel() for x in L[::-1]])
        u, first = np.unique(seq, return_index=True)
        o = u[np.argsort(first)]
        mp = np.zeros(len(m.v), int)
        mp[o] = np.arange(len(o))
        w4 = np.argsort(-m.w[o], axis=1)[:, :4]
        ww = np.take_along_axis(m.w[o], w4, 1)
        ww /= ww.sum(1)[:, None]
        wi = np.floor(ww * 255 + .5).astype(int)
        wi[:, 0] += 255 - wi.sum(1)
        n = len(o)
        rec = np.zeros(n, dtype=[('p', '<i2', 3), ('m', '<u2'), ('n', 'i1', 3), ('s', 'u1'), ('uv', '<u2', 2), ('sh', 'u1', 4), ('j', 'u1', 4), ('w', 'u1', 4)])
        rec['p'] = np.round(m.v[o] * 16000)
        rec['m'] = m.a['mask'][o]
        rec['n'] = np.round(m.a['norm'][o] * 127)
        rec['s'] = m.a['slot'][o]
        rec['uv'] = np.round(np.clip(m.a['uv'][o], 0, 1) * 65535)
        rec['sh'][:, 0] = np.round(np.clip(m.a['shade'][o], 0, 1.2) / 1.2 * 255)
        rec['j'], rec['w'] = w4, wi
        vb = rec.tobytes()
        idx = np.concatenate([mp[x].ravel() for x in L]).astype('<u2').tobytes()
        if len(idx) % 4:
            idx += b'\0\0'
        table[k] = [len(out), n, len(out) + len(vb), *[len(x) * 3 for x in L]]
        out += vb + idx
        moved = fields[k[0]](m.v[o])
        if moved is not None:
            u, q = moved
            if len(u) % 2:
                u, q = np.append(u, u[-1]), np.concatenate([q, q[-1:]])
            extra[k] = (u, q)
    # the other faces: which vertices move, and how far for each of them, in 1/14000 m
    meta['faces'] = {}
    for k, (u, q) in extra.items():
        meta['faces'][k] = [len(out), len(u)]
        out += u.astype('<u2').tobytes() + np.clip(np.round(q * 14000), -127, 127).astype('i1').tobytes()
        out += b'\0' * (-len(out) % 4)
    print('face bytes', sum(17 * len(u) for u, _ in extra.values()))
    open(f'{OUT}/avatar.bin', 'wb').write(out)
    meta['pieces'] = table
    json.dump(meta, open(f'{OUT}/avatar.json', 'w'), separators=(',', ':'))
    print('bytes', len(out))
    for k, t in table.items():
        print(f'{k:20} v {t[1]:5} tris', [x // 3 for x in t[3:]])


def face_field(b):
    """The other faces as a field in space, so lashes, hair and hats move with the skin they sit on."""
    from scipy.spatial import cKDTree
    D = np.stack(faces(b), 1)  # vertex, face, xyz
    i = np.unique(b.B['G']['body'][:, :, 0])
    i = i[b.B['V'][i, 1] > b.P['Head'][1] - .08]
    T = cKDTree(b.B['V'][i])

    def at(v):
        hit = np.flatnonzero(v[:, 1] > b.P['Head'][1] - .06)
        if not len(hit):
            return None
        d, j = T.query(v[hit], k=6)
        w = 1 / (d + 2e-5) ** 2
        w /= w.sum(1)[:, None]
        q = (D[i[j]] * w[..., None, None]).sum(1) * np.clip(1.6 - d[:, :1, None] / .05, 0, 1)
        on = np.abs(q).reshape(len(q), -1).max(1) > 1 / 28000
        return (hit[on], q[on]) if on.any() else None
    return at


def in_mouth(b, m, lp):
    v = b.B['V'][:13380][lp[:13380] > .5]
    lo, hi = v.min(0), v.max(0)
    return (np.abs(m.v[:, 0]) < (hi[0] - lo[0]) * .62) & (np.abs(m.v[:, 1] - (lo[1] + hi[1]) / 2) < .013) & (m.v[:, 2] < hi[2] + .01)


def nearest_lips(b, m, lp):
    from scipy.spatial import cKDTree
    d, i = cKDTree(b.B['V'][:13380]).query(m.v)
    return lp[i]


if __name__ == '__main__':
    main()
