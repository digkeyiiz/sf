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
    'm': {
        'asian-male-young': .80, 'caucasian-male-young': .20,
        'universal-male-young-maxmuscle-averageweight': .58,
        'universal-male-young-averagemuscle-minweight': .26,
        'universal-male-young-averagemuscle-averageweight': .16,
        'male-young-maxmuscle-averageweight-idealproportions': .62,
        'male-young-averagemuscle-averageweight-idealproportions': .28,
        # Athletic V-taper Asian male physique: broad shoulders, defined chest/core, trim hips, runner legs
        'torso-vshape-incr': .42, 'torso-muscle-pectoral-incr': .38, 'torso-muscle-dorsi-incr': .30,
        'stomach-tone-incr': .48, 'stomach-pregnant-decr': .36, 'pelvis-tone-incr': .32,
        'hip-scale-horiz-decr': .12,
        'l-upperarm-shoulder-muscle-incr': .34, 'r-upperarm-shoulder-muscle-incr': .34,
        'l-upperarm-muscle-incr': .30, 'r-upperarm-muscle-incr': .30,
        'l-upperarm-fat-decr': .38, 'r-upperarm-fat-decr': .38,
        'l-lowerarm-muscle-incr': .24, 'r-lowerarm-muscle-incr': .24,
        'l-upperleg-muscle-incr': .28, 'r-upperleg-muscle-incr': .28,
        'l-upperleg-fat-decr': .32, 'r-upperleg-fat-decr': .32,
        'l-lowerleg-muscle-incr': .24, 'r-lowerleg-muscle-incr': .24,
        'neck-scale-horiz-incr': .16, 'neck-double-decr': .48,
        # Handsome sculpted Asian male face: straight bridge, sharp jawline, bright focused eyes, cleanly closed lips
        'head-oval': .22, 'head-square': .22, 'head-fat-decr': .26,
        'chin-bones-incr': .28, 'chin-prominent-incr': .22, 'chin-jaw-drop-decr': .22, 'chin-height-incr': .08, 'chin-width-decr': .06,
        'l-cheek-bones-incr': .20, 'r-cheek-bones-incr': .20,
        'l-cheek-inner-decr': .06, 'r-cheek-inner-decr': .06,
        'l-eye-scale-incr': .34, 'r-eye-scale-incr': .34,
        'l-eye-height1-incr': .12, 'r-eye-height1-incr': .12,
        'l-eye-height2-incr': .26, 'r-eye-height2-incr': .26,
        'l-eye-eyefold-up': .18, 'r-eye-eyefold-up': .18,
        'l-eye-bag-decr': .48, 'r-eye-bag-decr': .48,
        'l-eye-corner2-up': .16, 'r-eye-corner2-up': .16,
        'eyebrows-trans-down': .20,
        'nose-greek-incr': .36, 'nose-hump-decr': .36, 'nose-scale-depth-incr': .22,
        'nose-scale-horiz-decr': .30, 'nose-point-width-decr': .32, 'nose-nostrils-width-decr': .26, 'nose-flaring-decr': .24, 'nose-point-up': .10,
        'mouth-scale-horiz-decr': .12, 'mouth-scale-depth-decr': .18, 'mouth-trans-backward': .08,
        'mouth-upperlip-middle-down': .26, 'mouth-lowerlip-middle-down': .22, 'mouth-compression': .14, 'mouth-angles-up': .08,
        'mouth-upperlip-volume-incr': .12, 'mouth-lowerlip-volume-incr': .14,
        'l-ear-flap-decr': .20, 'r-ear-flap-decr': .20,
    },
    'f': {
        'asian-female-young': .82, 'caucasian-female-young': .18,
        'universal-female-young-averagemuscle-minweight': .32,
        'universal-female-young-maxmuscle-averageweight': .26,
        'universal-female-young-averagemuscle-averageweight': .42,
        'female-young-averagemuscle-averageweight-idealproportions': .78,
        'female-young-averagemuscle-averageweight-averagecup-maxfirmness': .62,
        'female-young-averagemuscle-averageweight-maxcup-maxfirmness': .24,
        'breast-trans-up': .14,
        # Fit athletic hourglass Asian female physique: slender waist, toned core, graceful shoulders, sculpted legs
        'torso-scale-horiz-decr': .10,
        'stomach-tone-incr': .48, 'stomach-pregnant-decr': .40, 'pelvis-tone-incr': .34,
        'hip-scale-horiz-incr': .12, 'buttocks-volume-incr': .32,
        'l-upperarm-fat-decr': .42, 'r-upperarm-fat-decr': .42,
        'l-upperarm-muscle-incr': .14, 'r-upperarm-muscle-incr': .14,
        'l-upperleg-fat-decr': .30, 'r-upperleg-fat-decr': .30,
        'l-upperleg-muscle-incr': .18, 'r-upperleg-muscle-incr': .18,
        'l-lowerleg-fat-decr': .28, 'r-lowerleg-fat-decr': .28,
        'l-lowerleg-muscle-incr': .16, 'r-lowerleg-muscle-incr': .16,
        'neck-scale-horiz-decr': .14, 'neck-scale-depth-decr': .12, 'neck-double-decr': .48,
        # Attractive sculpted Asian female face: graceful V-line oval, bright expressive eyes, refined nose, serene closed lips
        'head-oval': .42, 'head-fat-decr': .26,
        'chin-triangle': .30, 'chin-width-decr': .24, 'chin-jaw-drop-decr': .24,
        'l-cheek-bones-incr': .14, 'r-cheek-bones-incr': .14,
        'l-cheek-inner-decr': .06, 'r-cheek-inner-decr': .06,
        'l-eye-scale-incr': .38, 'r-eye-scale-incr': .38,
        'l-eye-height1-incr': .14, 'r-eye-height1-incr': .14,
        'l-eye-height2-incr': .30, 'r-eye-height2-incr': .30,
        'l-eye-eyefold-up': .18, 'r-eye-eyefold-up': .18,
        'l-eye-bag-decr': .48, 'r-eye-bag-decr': .48,
        'l-eye-corner2-up': .16, 'r-eye-corner2-up': .16,
        'nose-greek-incr': .34, 'nose-hump-decr': .38, 'nose-scale-depth-incr': .16,
        'nose-scale-horiz-decr': .42, 'nose-point-width-decr': .42, 'nose-nostrils-width-decr': .34, 'nose-flaring-decr': .25, 'nose-point-up': .16,
        'mouth-cupidsbow-incr': .34, 'mouth-upperlip-volume-incr': .22, 'mouth-lowerlip-volume-incr': .26,
        'mouth-scale-horiz-decr': .15, 'mouth-scale-depth-decr': .16, 'mouth-trans-backward': .08,
        'mouth-upperlip-middle-down': .22, 'mouth-lowerlip-middle-down': .18, 'mouth-compression': .12, 'mouth-angles-up': .14,
        'l-ear-flap-decr': .18, 'r-ear-flap-decr': .18, 'l-ear-shape-round': .15, 'r-ear-shape-round': .15,
    },
}

# five more attractive Asian/Southeast-Asian faces per body: what is added to the mixture above
def _eyes(k, h=0.):
    return {f'{s}-eye-scale-incr': k for s in 'lr'} | {f'{s}-eye-height2-incr': h for s in 'lr'}


FACES = {
    'm': [
        # 2: Refined K-style slender V-line
        {'chin-width-decr': .32, 'head-oval': .32, 'head-square': -.16, 'nose-scale-horiz-decr': .20, 'nose-point-width-decr': .18} | _eyes(.14, .14),
        # 3: Strong tactical sharp square jaw
        {'chin-width-incr': .34, 'chin-bones-incr': .25, 'head-square': .35, 'eyebrows-trans-down': .18, 'nose-scale-depth-incr': .12} | _eyes(-.08, -.06),
        # 4: Warm Southeast Asian natural (softer fuller lips & warm cheeks)
        {'asian-male-young': .18, 'caucasian-male-young': -.18, 'head-oval': .20, 'nose-scale-vert-decr': .22, 'mouth-upperlip-volume-incr': .20, 'mouth-lowerlip-volume-incr': .22} | _eyes(.06, -.10),
        # 5: Defined Eurasian-Asian mix (higher bridge & brow)
        {'asian-male-young': -.24, 'caucasian-male-young': .24, 'nose-greek-incr': .22, 'chin-prominent-incr': .18, 'nose-scale-depth-incr': .16} | _eyes(.04, .10),
        # 6: Editorial high cheekbones & cool lean silhouette
        {'l-cheek-bones-incr': .24, 'r-cheek-bones-incr': .24, 'head-diamond': .25, 'chin-triangle': .22, 'nose-point-width-decr': .22} | _eyes(.08, .12),
    ],
    'f': [
        # 2: Delicate V-line sweet bright eyes
        {'chin-triangle': .28, 'chin-width-decr': .22, 'nose-point-width-decr': .18, 'mouth-angles-up': .10} | _eyes(.20, .18),
        # 3: Confident cool sculpted jaw & cheekbones
        {'head-oval': -.18, 'l-cheek-bones-incr': .24, 'r-cheek-bones-incr': .24, 'chin-bones-incr': .18, 'nose-greek-incr': .18} | _eyes(.08, .02),
        # 4: Soft warm Southeast Asian beauty
        {'asian-female-young': .16, 'caucasian-female-young': -.16, 'nose-scale-vert-decr': .20, 'mouth-upperlip-volume-incr': .22, 'mouth-lowerlip-volume-incr': .24} | _eyes(.08, -.08),
        # 5: Refined Eurasian-Asian mix
        {'asian-female-young': -.24, 'caucasian-female-young': .24, 'nose-greek-incr': .22, 'nose-scale-depth-incr': .14, 'chin-width-decr': .18} | _eyes(.10, .14),
        # 6: Sleek editorial high-cheekbone model
        {'l-cheek-bones-incr': .22, 'r-cheek-bones-incr': .22, 'head-diamond': .22, 'mouth-upperlip-volume-incr': .18, 'mouth-lowerlip-volume-incr': .22} | _eyes(.14, .12),
    ],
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
        half = max(abs(J[f'{s}Arm'][0]), .184 if sex == 'm' else .154)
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
