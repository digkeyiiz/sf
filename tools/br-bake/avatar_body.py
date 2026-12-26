"""Shapes the MakeHuman base mesh (CC0) into a man and a woman and fits them to the soldier's skeleton."""
import json, os, struct
import numpy as np

MH = os.environ.get('MH', '/home/claude/mh')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


def load_obj(path):
    V, VT, G, g = [], [], {}, None
    for l in open(path):
        p = l.split()
        if not p:
            continue
        if p[0] == 'v':
            V.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt':
            VT.append([float(x) for x in p[1:3]])
        elif p[0] == 'g':
            g = p[1]
        elif p[0] == 'f':
            G.setdefault(g, []).append([[int(y) - 1 for y in x.split('/')[:2]] for x in p[1:]])
    return np.array(V), np.array(VT), {k: np.array(f) for k, f in G.items()}  # faces: (n, 4, [v, vt])


def target(name):
    p = f'{MH}/t/{name}.target'
    d = [l.split() for l in open(p) if l.strip() and l[0] != '#']
    if not d:
        return np.zeros(0, int), np.zeros((0, 3))  # the average build is the mesh itself
    return np.array([int(x[0]) for x in d]), np.array([[float(y) for y in x[1:4]] for x in d])


MIX = {
    'm': {'asian-male-young': .55, 'caucasian-male-young': .45, 'universal-male-young-averagemuscle-averageweight': .45, 'universal-male-young-maxmuscle-averageweight': .55,
          'male-young-averagemuscle-averageweight-idealproportions': .55, 'head-square': .25, 'neck-scale-horiz-incr': .25, 'torso-vshape-incr': .25, 'chin-width-incr': .12, 'l-eye-scale-incr': .35, 'r-eye-scale-incr': .35, 'l-eye-height2-incr': .25, 'r-eye-height2-incr': .25},
    'f': {'asian-female-young': .55, 'caucasian-female-young': .45, 'universal-female-young-averagemuscle-averageweight': .75, 'universal-female-young-maxmuscle-averageweight': .25,
          'female-young-averagemuscle-averageweight-idealproportions': .6, 'female-young-averagemuscle-averageweight-averagecup-maxfirmness': .5, 'head-oval': .35, 'l-eye-scale-incr': .3, 'r-eye-scale-incr': .3,
          'mouth-upperlip-volume-incr': .3, 'mouth-lowerlip-volume-incr': .3, 'nose-scale-horiz-decr': .35, 'chin-triangle': .25},
}

# five more faces per body: what is added to the mixture above (a minus takes the other way)
def _eyes(k, h=0.):
    return {f'{s}-eye-scale-incr': k for s in 'lr'} | {f'{s}-eye-height2-incr': h for s in 'lr'}


FACES = {
    'm': [
        {'chin-width-decr': .55, 'head-oval': .55, 'head-square': -.25, 'nose-scale-horiz-decr': .5, 'nose-point-width-decr': .5} | _eyes(.25, .2),
        {'chin-width-incr': .65, 'head-square': .5, 'nose-scale-horiz-decr': -.45, 'mouth-lowerlip-volume-incr': .35} | _eyes(-.2, -.1),
        {'asian-male-young': .4, 'caucasian-male-young': -.4, 'head-oval': .35, 'nose-scale-vert-decr': .55, 'mouth-upperlip-volume-incr': .45} | _eyes(.1, -.35),
        {'asian-male-young': -.5, 'caucasian-male-young': .5, 'chin-triangle': .55, 'nose-scale-vert-decr': -.5, 'nose-point-width-decr': .35} | _eyes(0., .1),
        {'chin-triangle': -.45, 'chin-width-incr': .35, 'head-oval': -.35, 'nose-scale-horiz-decr': -.7, 'nose-point-width-decr': -.5, 'mouth-upperlip-volume-incr': .6, 'mouth-lowerlip-volume-incr': .6} | _eyes(-.05, .25)],
    'f': [
        {'chin-triangle': .5, 'nose-scale-horiz-decr': .35, 'nose-point-width-decr': .5} | _eyes(.35, .3),
        {'head-oval': -.45, 'head-square': .25, 'chin-width-incr': .4, 'nose-scale-vert-decr': .4, 'mouth-lowerlip-volume-incr': .3} | _eyes(.15, 0.),
        {'asian-female-young': .4, 'caucasian-female-young': -.4, 'nose-scale-horiz-decr': -.4, 'mouth-upperlip-volume-incr': .4} | _eyes(.05, -.3),
        {'asian-female-young': -.5, 'caucasian-female-young': .5, 'chin-width-decr': .5, 'nose-scale-vert-decr': -.45} | _eyes(.1, .15),
        {'chin-width-decr': -.4, 'head-oval': .4, 'nose-scale-horiz-decr': -.55, 'nose-point-width-decr': -.4, 'mouth-upperlip-volume-incr': .55, 'mouth-lowerlip-volume-incr': .55} | _eyes(.2, .2)],
}


def faces(b):
    """How far every vertex of the source mesh moves for each other face, in metres of the finished body: the head only, fading out down the neck."""
    V = b.B['V']
    J = b.P['Head']
    skin = np.unique(b.B['G']['body'][:, :, 0])
    y = V[:, 1] - J[1]
    fade = np.clip((y + .055) / .055, 0, 1)
    fade = fade * fade * (3 - 2 * fade)
    ring = skin[(np.abs(y[skin] + .01) < .02) & (np.hypot(V[skin, 0], V[skin, 2] - J[2]) < .10)]
    out = []
    for mix in FACES[b.sex]:
        D = np.zeros((b.B['n0'], 3))
        for k, a in mix.items():
            i, d = target(k)
            D[i] += d * a
        D = D * b.B['s0'] * np.array([-1, 1, -1])
        D -= D[ring].mean(0)  # a face changes, the head stays where it is
        D[:, 0] -= 0
        out.append(D * fade[:, None])
    return out


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def soldier():
    """Bones of the game's rig at rest: name -> (parent, rotation in the model frame, offset from the parent in cm)."""
    b = open(f'{ROOT}/public/assets/br/rig.glb', 'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    j = json.loads(b[20:20 + n])
    out = {}

    def walk(i, parent, R):
        x = j['nodes'][i]
        r = R @ quat(x.get('rotation', [0, 0, 0, 1]))
        name = x.get('name', '')
        if name.startswith('mixamorig'):
            name = name.split(':')[1]
            out[name] = (parent, r, np.array(x.get('translation', [0, 0, 0]), float))
        else:
            name = None
        for c in x.get('children', []):
            walk(c, name, r)
    for i in j['scenes'][0]['nodes']:
        walk(i, None, np.eye(3))
    root = quat(j['nodes'][j['scenes'][0]['nodes'][0]]['rotation'])
    return out, root


def fk(S, root, move):
    """Joint positions in metres; `move` replaces offsets."""
    P = {}
    for n, (p, r, t) in S.items():
        t = move.get(n, t) / 100
        P[n] = (root @ t) if p is None else P[p] + S[p][1] @ t
    return P


def arc(a, b):
    a = a / np.linalg.norm(a)
    b = b / np.linalg.norm(b)
    v = np.cross(a, b)
    c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


NEXT = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head'}
for s in ('Left', 'Right'):
    NEXT.update({f'{s}Shoulder': f'{s}Arm', f'{s}Arm': f'{s}ForeArm', f'{s}ForeArm': f'{s}Hand', f'{s}Hand': f'{s}HandMiddle1', f'{s}UpLeg': f'{s}Leg', f'{s}Leg': f'{s}Foot', f'{s}Foot': f'{s}ToeBase'})
    for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        for i in (1, 2):
            NEXT[f'{s}Hand{f}{i}'] = f'{s}Hand{f}{i + 1}'


def build(sex):
    V, VT, G = load_obj(f'{MH}/data/base.obj')
    for k, a in MIX[sex].items():
        i, d = target(k)
        V[i] += d * a
    body = np.unique(G['body'][:, :, 0])
    foot = V[body, 1].min()
    V[:, 1] -= foot
    tall = 1.79 if sex == 'm' else 1.78
    s0 = tall / V[body, 1].max()
    V = V * s0
    V = V * np.array([-1, 1, -1])  # the rig looks down -z
    # ---- joints of the source mesh
    rig = json.load(open(f'{MH}/data/rig.mixamo.json'))['bones']
    J = {}
    ends = {}
    for n, b in rig.items():
        def at(h):
            st = h['strategy']
            if st == 'CUBE':
                return V[np.unique(G[h['cube_name']][:, :, 0])].mean(0)
            if st == 'VERTEX':
                return V[h['vertex_index']]
            if st == 'MEAN':
                return V[h['vertex_indices']].mean(0)
            raise ValueError(st)
        J[n.split(':')[1]] = at(b['head'])
        ends[n.split(':')[1]] = at(b['tail'])
    S, root = soldier()
    # ---- our own proportions on the same bones: natural shoulders, arms and hands; legs and spine stay, the clips were made for them
    move = {}
    P0 = fk(S, root, {})

    def frame(Q, s):
        h = Q[f'{s}Hand']
        a = Q[f'{s}HandMiddle1'] - h
        c = np.cross(a, np.cross(Q[f'{s}HandIndex1'] - h, Q[f'{s}HandPinky1'] - h))
        a = a / np.linalg.norm(a)
        c /= np.linalg.norm(c)
        return np.stack([a, np.cross(c, a), c], 1)
    for s, x in (('Left', -1), ('Right', 1)):
        half = max(abs(J[f'{s}Arm'][0]), .182 if sex == 'm' else .158)
        sh = P0[f'{s}Shoulder']
        move[f'{s}Arm'] = S[f'{s}Shoulder'][1].T @ (np.array([x * half, sh[1] - .056, P0[f'{s}Arm'][2]]) - sh) * 100
        up = np.linalg.norm(J[f'{s}ForeArm'] - J[f'{s}Arm']) * 100
        lo = np.linalg.norm(J[f'{s}Hand'] - J[f'{s}ForeArm']) * 100
        hand = np.linalg.norm(J[f'{s}HandMiddle1'] - J[f'{s}Hand']) * 100
        want = (np.linalg.norm(S[f'{s}ForeArm'][2]) + np.linalg.norm(S[f'{s}Hand'][2]) + np.linalg.norm(S[f'{s}HandMiddle1'][2]))
        k = min((want - hand) / (up + lo), 1.06)  # the reach the aiming code expects
        move[f'{s}ForeArm'] = np.array([0, up * k, 0])
        move[f'{s}Hand'] = np.array([0, lo * k, 0])
        H = frame(P0, s) @ frame(J, s).T
        for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
            prev = f'{s}Hand'
            for i in (1, 2, 3):
                n = f'{s}Hand{f}{i}'
                if i == 1:
                    move[n] = S[prev][1].T @ H @ (J[n] - J[prev]) * 100
                else:
                    d = S[n][2]
                    move[n] = d / np.linalg.norm(d) * np.linalg.norm(J[n] - J[prev]) * 100
                prev = n
    move['Head'] = S['Head'][2] * max(1, (J['Head'] - J['Neck'])[1] * 100 / S['Head'][2][1])
    R0 = fk(S, root, move)
    # ---- the rig put into the pose of the source mesh; the skin is bound there, so nothing gets bent twice
    T = {}  # turn of each bone against its rest, in the model frame
    for n in J:
        c = NEXT.get(n)
        p = S[n][0]
        if n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'):
            T[n] = np.eye(3)
        elif n.endswith('Hand'):
            T[n] = frame(J, n[:-4]) @ frame(R0, n[:-4]).T
        elif 'Hand' in n and not c:
            T[n] = T[p]
        elif n.endswith('ToeBase') or n.endswith('Foot'):
            T[n] = np.eye(3)
        else:
            v = R0[c] - R0[n]
            T[n] = arc(T.get(p, np.eye(3)) @ v, J[c] - J[n]) @ T.get(p, np.eye(3))
    tw = {}
    for s in ('Left', 'Right'):
        # spread the roll of the wrist along the arm
        ax = J[f'{s}Hand'] - J[f'{s}ForeArm']
        ax = ax / np.linalg.norm(ax)
        D = T[f'{s}Hand'] @ T[f'{s}ForeArm'].T
        q = np.array([D[2, 1] - D[1, 2], D[0, 2] - D[2, 0], D[1, 0] - D[0, 1]])
        ang = 2 * np.arctan2(q @ ax / 2 / np.sqrt(max(1e-9, 1 + np.trace(D))), np.sqrt(max(1e-9, 1 + np.trace(D))) / 2)
        tw[s] = ang

        def spin(u, a):
            K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]])
            return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
        T[f'{s}ForeArm'] = spin(ax, ang * .7) @ T[f'{s}ForeArm']
        u = J[f'{s}ForeArm'] - J[f'{s}Arm']
        T[f'{s}Arm'] = spin(u / np.linalg.norm(u), ang * .3) @ T[f'{s}Arm']
    P = {}
    Rw = {}
    for n in J:
        pass
    order = [n for n in S if n in J]
    for n in order:
        p, r, t = S[n]
        t = move.get(n, t) / 100
        P[n] = root @ t if p is None else P[p] + Rw[p] @ t
        Rw[n] = T[n] @ r
    # ---- one affine map per bone
    M = {}
    for n in order:
        c = NEXT.get(n)
        if c:
            a, b = J[c] - J[n], P[c] - P[n]
        elif n.endswith('3'):
            q = n[:-1] + '2'
            a, b = J[n] - J[q], P[n] - P[q]
        else:
            a = b = np.array([0, 1., 0])
        k = np.linalg.norm(b) / np.linalg.norm(a)
        u = a / np.linalg.norm(a)
        R = np.eye(3)
        if n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'):
            k, u = b[1] / a[1], np.array([0, 1., 0])
        elif c or n.endswith('3'):
            R = arc(a, b)
        K = np.eye(3) + (k - 1) * np.outer(u, u)
        if n.endswith('Foot') or n.endswith('ToeBase'):
            # the ankle sits higher in the rig, it wears boots: stretch the heel down to the sole
            s = n[:5].rstrip('T') if n.startswith('Right') else 'Left'
            s = 'Right' if n.startswith('Right') else 'Left'
            K = np.diag([1, P[n][1] / J[n][1], (P[f'{s}ToeBase'][2] - P[f'{s}Foot'][2]) / (J[f'{s}ToeBase'][2] - J[f'{s}Foot'][2])])
            R = np.eye(3)
        M[n] = (R @ K, P[n] - R @ K @ J[n])
    # ---- weights
    names = list(J)
    Wj = json.load(open(f'{MH}/data/weights.mixamo.json'))['weights']
    W = np.zeros((len(V), len(names)))
    for bi, n in enumerate(names):
        for v, w in Wj['mixamorig:' + n]:
            W[int(v), bi] = w
    # joint cubes and the like carry no weight; they do not matter
    s = W.sum(1)
    W[s > 0] /= s[s > 0][:, None]
    X = np.zeros_like(V)
    # the trunk moves as one smooth sheet: its bones sit at other heights in the rig, and a map per bone would crease the chest
    hip = [(J['LeftUpLeg'] + J['RightUpLeg']) / 2, (P['LeftUpLeg'] + P['RightUpLeg']) / 2]
    top = [J['Neck'], P['Neck']]
    f = (V[:, 1] - hip[0][1]) / (top[0][1] - hip[0][1])
    trunk = V.copy()
    trunk[:, 1] = hip[1][1] + f * (top[1][1] - hip[1][1])
    g = np.clip(f, -.1, 1.05)
    trunk[:, 2] += (hip[1][2] - hip[0][2]) * (1 - g) + (top[1][2] - top[0][2]) * g
    for bi, n in enumerate(names):
        A, t = M[n]
        X += W[:, bi:bi + 1] * (trunk if n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder') else V @ A.T + t)
    X[s == 0] = V[s == 0]
    return dict(V=X, n0=len(V), src=V, VT=VT, G=G, W=W, names=names, P=P, J=J, S=S, move=move, root=root, M=M, s0=s0, Rw=Rw, rest=R0, twist=tw)


if __name__ == '__main__':
    for sex in 'mf':
        B = build(sex)
        P, J = B['P'], B['J']
        print(sex, 's0', round(B['s0'], 4), 'twist', B['twist'])
        for n in ('Hips', 'Spine', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandMiddle1', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase'):
            print(f'  {n:16}', 'src', J[n].round(3), 'rig', P[n].round(3))
        print({k: v.round(1).tolist() for k, v in B['move'].items() if 'Left' in k and k[-1] not in '23'})
        for g in ('body', 'helper-tights', 'helper-hair'):
            i = np.unique(B['G'][g][:, :, 0])
            print(g, B['V'][i].min(0).round(3), B['V'][i].max(0).round(3))
