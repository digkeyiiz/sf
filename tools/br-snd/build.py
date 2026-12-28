#!/usr/bin/env python3
"""
Builds the recorded sound bank of the open world: public/assets/br/snd.bin (MP3 clips back to back) and snd.json (index).
Sources are CC0 / public-domain recordings, or CC BY recordings, listed in docs/LICENSES.md; fetch.sh collects them into $RAW.
Guns are mixed from several microphones of the same shot, the way the big shooters do it: behind the shooter + near,
near + mid for others, far for the hills.
"""
import hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

RAW = os.environ.get('RAW', '/home/claude/snd/lib/raw')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/br')
SR = 44100
rng = np.random.default_rng(7)
_cache = {}


def load(f):
    if f not in _cache:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{RAW}/{f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        x = np.frombuffer(r, np.float32).reshape(-1, 2).T.astype(np.float64)
        assert x.size, f
        _cache[f] = x
    return _cache[f]


def onsets(x, gap=.35, rel=.25):
    m = np.abs(x).max(0)
    pk = m.max()
    out, last = [], -9 * SR
    for i in np.flatnonzero(m > pk * rel):
        if i - last > gap * SR:
            # walk back to where the blast actually starts
            a = max(0, i - int(.02 * SR))
            q = np.flatnonzero(m[a:i + 1] > pk * .04)
            out.append(a + (q[0] if len(q) else 0))
        last = i
    return out


def take(f, i, dur, pre=.0015, **k):
    x = load(f)
    o = onsets(x, **k)
    s = max(0, o[i % len(o)] - int(pre * SR))
    y = x[:, s:s + int(dur * SR)].copy()
    return np.pad(y, ((0, 0), (0, int(dur * SR) - y.shape[1])))


def mono(x):
    # the louder side leads, so two microphones never cancel each other
    e = (x ** 2).sum(1)
    a = 0 if e[0] >= e[1] else 1
    return x[a] * .78 + x[1 - a] * .22


def flt(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output='sos'), x)


def shelf(x, hz, db):
    g = 10 ** (db / 20) - 1
    return x + flt(x, 'low', hz, 1) * g


def air(x, hz, db):
    g = 10 ** (db / 20) - 1
    return x + flt(x, 'high', hz, 1) * g


def pitch(x, r):
    n = int(x.shape[-1] / r)
    t = np.arange(n) * r
    return np.stack([np.interp(t, np.arange(x.shape[-1]), c) for c in np.atleast_2d(x)]).reshape((*x.shape[:-1], n))


def env(x, att, rel):
    m = np.abs(np.atleast_2d(x)).max(0)
    b = 32
    n = -(-len(m) // b)
    e = np.pad(m, (0, n * b - len(m))).reshape(n, b).max(1)
    a, r = np.exp(-b / (att * SR)), np.exp(-b / (rel * SR))
    o = np.empty(n)
    v = 0.
    for i, q in enumerate(e):
        v = q + (v - q) * (a if q > v else r)
        o[i] = v
    return np.interp(np.arange(len(m)), np.arange(n) * b, o)


def lift(x, thr=.25, k=.42, most=7.):
    """Brings the tail up without touching the blast: what makes a recorded shot sound big instead of like a clap."""
    e = env(x, .001, .07)
    g = np.where(e < thr, (thr / np.maximum(e, 1e-5)) ** k, 1.)
    return x * np.minimum(g, most)


def punch(x, amt, ms):
    t = np.arange(x.shape[-1]) / SR
    return x * (1 + amt * np.exp(-t * 1000 / ms))


def fade(x, out, inn=.0008):
    n = x.shape[-1]
    a, b = max(1, int(inn * SR)), max(1, int(out * SR))
    w = np.ones(n)
    w[:a] = np.linspace(0, 1, a)
    w[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return x * w


def norm(x, pk=.94):
    return x * (pk / max(1e-6, np.abs(x).max()))


def sat(x, drive):
    return np.tanh(x * drive) / np.tanh(drive)


def sub(n, f0, f1, dec, amp):
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 38)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec) * amp * np.minimum(1, t * 900)


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def body(x, sec, amt):
    """
    Out on a range there is a clap and then nothing until the tree line answers. Next to ground, walls and one's own
    shoulder the same clap is a mass of early reflections: the blast itself, smeared, treble dying first.
    """
    from scipy.signal import fftconvolve
    n = int(sec * 5 * SR)
    t = np.arange(n) / SR
    k = int(.016 * SR)
    head = x[..., :k] * np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    ch = []
    for c in np.atleast_2d(head):
        ir = sum(band(rng.normal(0, 1, n), lo, hi) * np.exp(-t / (sec * d)) * a for lo, hi, d, a in ((60, 260, 1.5, 2.2), (260, 1100, 1., 1.2), (1100, 5200, .55, .55)))
        ir *= np.minimum(1, t * 700)
        y = fftconvolve(c, ir)[:x.shape[-1]]
        ch.append(np.pad(y, (0, x.shape[-1] - len(y))))
    y = np.stack(ch).reshape(x.shape)
    return x + y * (amt * np.abs(x).max() / max(1e-6, np.abs(y).max()))


BANK = {}


def put(key, x, kbps, grp, on=True):
    BANK[key] = (np.atleast_2d(x), kbps, grp, on)


# ------------------------------------------------------------------ guns
# behind, near, mid, far microphones; pitch; weight of the sub (Hz from, to, decay, level); drive; length of the own shot
G = {
    'ac5': dict(b=['D_27', 'D_27', 'D_29'], n=['D_31', 'D_31', 'D_32'], m=['D_23', 'D_24'], f=['D_25', 'D_26'], r=1., s=(150, 58, .055, .5), d=1.9, L=.78),
    'ac7': dict(b=['C_39', 'C_42', 'C_39'], n=['C_25', 'C_28', 'C_25'], m=['C_31', 'C_31'], f=['C_17', 'C_17'], r=.97, s=(128, 50, .07, .62), d=2.1, L=.82),
    'rf5': dict(b=['U_13', 'U_15', 'U_13'], n=['U_12', 'U_14', 'U_12'], m=['U_17', 'U_19'], f=['U_16', 'U_18'], r=.94, s=(120, 46, .085, .7), d=2.2, L=.86),
    'dm7': dict(b=['W_26', 'W_26', 'W_28'], n=['W_27', 'W_27', 'W_29'], m=['W_22', 'W_24'], f=['W_23', 'W_25'], r=.98, s=(112, 42, .11, .75), d=2.2, L=1.15),
    'sn8': dict(b=['B_17', 'B_18', 'M_20'], n=['B_23', 'B_24', 'M_19'], m=['B_15', 'B_16'], f=['B_21', 'M_23'], r=.86, s=(98, 34, .17, .95), d=2.6, L=1.5),
    'sm9': dict(b=['G_26', 'G_32', 'G_26'], n=['G_25', 'G_31', 'G_25'], m=['G_14', 'G_20'], f=['G_13', 'G_19'], r=1.02, s=(165, 72, .04, .34), d=1.7, L=.6),
    'sl9': dict(b=['P_25', 'P_31', 'P_25'], n=['P_24', 'P_30', 'P_24'], m=['P_13', 'P_15'], f=['P_12', 'P_14'], r=1.09, s=(180, 82, .034, .28), d=1.7, L=.56),
    'sg12': dict(b=['O_18', 'O_20', 'O_18'], n=['O_19', 'O_21', 'O_19'], m=['O_14', 'O_16'], f=['O_15', 'O_17'], r=.95, s=(104, 38, .13, .9), d=2.4, L=1.05),
    'pt9': dict(b=['A_35', 'A_36', 'A_35'], n=['A_41', 'A_42', 'A_41'], m=['A_33', 'A_34'], f=['A_39', 'A_40'], r=.88, s=(128, 48, .075, .66), d=2.1, L=.8),
    'lm5': dict(b=['D_29', 'D_27', 'D_29'], n=['C_25', 'D_31', 'C_28'], m=['D_24', 'C_31'], f=['D_26', 'C_17'], r=.93, s=(138, 52, .065, .6), d=2.1, L=.8),
    'hm7': dict(b=['U_15', 'W_26', 'U_13'], n=['U_14', 'W_27', 'U_12'], m=['U_19', 'W_22'], f=['U_18', 'W_23'], r=.86, s=(106, 38, .11, .85), d=2.5, L=1.),
}


def muzzle(f, i, dur):
    """
    The blast alone. In front of the shooter the round's own crack comes first and the muzzle 12 to 18 ms later; the
    game plays the crack by itself, when a round really goes past.
    """
    x = load(f)
    o = onsets(x)
    s = o[i % len(o)]
    low = np.abs(flt(mono(x[:, s:s + int(.04 * SR)]), 'low', 500))
    k = int(np.flatnonzero(low > low.max() * .3)[0])
    s = max(0, s + (k - int(.0022 * SR) if k > .008 * SR else 0) - int(.0015 * SR))
    y = x[:, s:s + int(dur * SR)].copy()
    return np.pad(y, ((0, 0), (0, int(dur * SR) - y.shape[1])))


def guns():
    for g, c in G.items():
        L = c['L'] * .82
        bs, ns = list(dict.fromkeys(c['b'])), list(dict.fromkeys(c['n']))
        q = c['s']
        # five different shots: a long burst must not sound like one shot copied
        for i in range(5):
            b = take(bs[i % len(bs)] + '.wav', i // len(bs), L * 1.2)
            n = take(ns[i % len(ns)] + '.wav', i // len(ns), L * 1.2)
            x = norm(b) * .85 + norm(n) * .55
            x = pitch(x, c['r'] * [1., 1.012, .99, 1.006, .995][i])[:, :int(L * SR)]
            x = flt(x, 'high', 30)
            # the place it is fired in answers with its own sound (tail.*), so the shot itself stays short and hard
            x = lift(norm(punch(x, .7, 7)), .3, .62, 30)
            x = body(norm(x), q[2] * .8, .6)
            x = air(shelf(x, 150, 2.5), 4200, 2.) + sub(x.shape[1], q[0] * 1.1, q[1] * 1.12, q[2] * .85, q[3] * .62)
            put(f'own.{g}.{i}', norm(fade(sat(norm(x), c['d'] * .78), .4 * L)), 104, 'gun')
        for i in range(3):
            n = mono(norm(take(ns[i % len(ns)] + '.wav', i // len(ns) + 1, 1.1)))
            m = mono(norm(muzzle(c['m'][i % 2] + '.wav', i // 2, 1.1)))
            x = pitch(n * .8 + m * .45, c['r'])[:int(min(.8, L) * SR)]
            x = lift(norm(punch(flt(x, 'high', 34), .5, 7)), .28, .58, 20)
            x = body(norm(x), q[2] * .7, .5)
            x = shelf(x, 150, 2.) + sub(len(x), *q) * .35
            put(f'near.{g}.{i}', norm(fade(sat(norm(x), c['d'] * .72), .35 * L)), 72, 'gun')
        for i in range(2):
            m = mono(muzzle(c['m'][i % 2] + '.wav', 1 - i, 1.5))
            f = mono(muzzle(c['f'][i % 2] + '.wav', i, 1.5))
            x = pitch(norm(m) * .7 + norm(f) * .7, c['r'])[:int(1.2 * SR)]
            x = lift(norm(flt(x, 'high', 38)), .3, .6, 24)
            x = body(norm(x), q[2] * .9, .4)
            put(f'mid.{g}.{i}', norm(fade(sat(norm(flt(x, 'low', 8000, 1)), 1.5), .55)), 60, 'gun')
        for i in range(2):
            f = mono(muzzle(c['f'][i] + '.wav', 1 - i, 2.6))
            x = pitch(f, c['r'] * .97)
            x = lift(norm(flt(flt(x, 'high', 34), 'low', 2400, 1)), .5, .62, 22)
            # over the hills the crack is gone and the blast is smeared by every slope it met
            y = x.copy()
            for dl, a in ((.031, .5), (.083, .42), (.19, .36), (.37, .26), (.61, .17)):
                k = int(dl * (1 + .2 * rng.random()) * SR)
                y[k:] += flt(x, 'low', 1100 - 900 * dl, 1)[:-k] * a
            put(f'far.{g}.{i}', norm(fade(sat(norm(y)[:int(2.3 * SR)], 1.6), 1.2, .003)), 48, 'gun')
    for i in range(3):
        a = take('T_15.wav', i, .9)
        x = lift(norm(flt(a, 'high', 60)), .3, .4, 5)
        put(f'hush.r.{i}', norm(fade(sat(norm(shelf(x, 180, 3) + sub(x.shape[1], 140, 70, .035, .3)), 1.6)[:, :int(.62 * SR)], .25)), 96, 'gun')
        a = take('X_29.wav', [1, 4, 7][i], .8)
        x = lift(norm(flt(a, 'high', 70)), .3, .4, 5)
        put(f'hush.p.{i}', norm(fade(sat(norm(shelf(x, 200, 2)), 1.5)[:, :int(.5 * SR)], .2)), 96, 'gun')


def wide(x, sec=.012, amt=.6):
    """Two different ears for a one-microphone recording: everything after the first instant is smeared another way on each side."""
    from scipy.signal import fftconvolve
    n = int(sec * 4 * SR)
    t = np.arange(n) / SR
    k = int(.03 * SR)
    ch = []
    for _ in range(2):
        ir = rng.normal(0, 1, n) * np.exp(-t / sec)
        ir /= np.sqrt((ir ** 2).sum())
        w = fftconvolve(x, ir)[:len(x)]
        g = np.minimum(1, np.arange(len(x)) / k) * amt
        ch.append(x * np.sqrt(1 - g ** 2 * .999) + w * g)
    return np.stack(ch)


def place(hits, diffuse, n):
    """What walls around a listener do to a clap: `hits` (seconds, level, side, dullness Hz), then `diffuse` (decay, level) in three bands."""
    ir = np.zeros((2, n))
    t = np.arange(n) / SR
    for at, a, side, hz in hits:
        k = int(at * SR)
        m = int(.004 * SR)
        d = flt(np.r_[1., np.zeros(m - 1)], 'low', hz, 1)
        ir[0, k:k + m] += d[:n - k] * a * np.sqrt(.5 - side * .45)
        ir[1, k:k + m] += d[:n - k] * a * np.sqrt(.5 + side * .45)
    for (dec, lv), (lo, hi) in zip(diffuse, ((40, 300), (300, 1800), (1800, 7000))):
        for c in range(2):
            y = band(rng.normal(0, 1, n), lo, hi) * np.exp(-t / dec) * np.minimum(1, t / .012)
            ir[c] += y * lv / np.sqrt((y ** 2).sum())
    return ir


def tails():
    """
    The answer of the place a shot is fired in. Out in the woods it is the recording's own: behind the shooter there is
    nothing for 60 ms, then the tree line of the range comes back and rolls away for two seconds. Other places are the
    same real shots sent against walls, and for the hills the roll of a real blast in the mountains.
    """
    from scipy.signal import fftconvolve
    roll = load('gates/blast_0.ogg')[0]
    for size, takes in (('big', [('B_18', 0), ('W_26', 1)]), ('small', [('D_29', 0), ('A_35', 1)])):
        for i, (f, k) in enumerate(takes):
            x = flt(take(f + '.wav', k, 3.2), 'high', 45)
            a = int(.062 * SR)
            wood = lift(norm(x[:, a:a + int(1.9 * SR)]), .4, .35, 5)
            low = pitch(roll[int(.11 * SR):], .85)[:wood.shape[1]]
            wood = norm(wood) + norm(wide(flt(np.pad(low, (0, wood.shape[1] - len(low))), 'low', 420), .02, .7)) * (.55 if size == 'big' else .25)
            put(f'tail.wood.{size}.{i}', norm(fade(wood, .9, .012), .85), 72, 'gun')
            shot = x[:, :int(.045 * SR)] * np.cos(np.linspace(0, np.pi / 2, int(.045 * SR))) ** 2
            shot = np.stack([mono(shot)] * 2)
            conv = lambda ir, sec: np.stack([fftconvolve(shot[c], ir[c])[:int(sec * SR)] for c in range(2)])
            # over open ground: thin at first, then the hills
            n = int(2.9 * SR)
            r = pitch(roll[int(.11 * SR):], 1. if i else .9)[:n]
            r = wide(np.pad(r, (0, n - len(r))), .02, .75)
            y = norm(r) * (.9 if size == 'big' else .6)
            y[:, :wood.shape[1]] += norm(flt(wood, 'low', 1500, 1)) * .45
            put(f'tail.open.{size}.{i}', norm(fade(lift(norm(y), .35, .3, 4), 1.4, .02), .8), 64, 'gun')
            # between houses: single hard slaps from left and right, then a short rattle
            R = np.random.default_rng(40 + i)
            hits = [(d * (1 + .1 * R.random()), a_, s_, hz) for d, a_, s_, hz in ((.028, .9, -.8, 7000), (.047, .75, .9, 6000), (.071, .6, -.3, 5000), (.098, .55, .6, 4500), (.139, .42, -.95, 3800), (.187, .34, .8, 3000), (.262, .24, -.5, 2400), (.35, .16, .4, 1800))]
            y = conv(place(hits, ((.32, 1.1), (.2, .8), (.1, .4)), int(1.3 * SR)), 1.5)
            y = norm(y)
            y += norm(flt(wood, 'low', 2200, 1))[:, :y.shape[1]] * .3
            put(f'tail.town.{size}.{i}', norm(fade(norm(y), .7, .001), .85), 72, 'gun')
            # under a roof the walls are there within a few thousandths of a second
            L = (5.2, 3.9, 2.8)
            src, ear = np.array((2.7, 1.5, 1.45)), np.array((2.5, 1.8, 1.6))
            hits = []
            for q in np.ndindex(5, 5, 5):
                m = np.array(q) - 2
                if not m.any():
                    continue
                im = np.where(m % 2 == 0, m * L + src, (m + 1) * L - src)
                v = im - ear
                d = np.linalg.norm(v)
                b = np.abs(m).sum()
                hits.append((d / 343, .8 ** b * 1.4 / d, np.clip(v[0] / d, -1, 1), 9000 * .72 ** b))
            y = conv(place(hits, ((.17, 1.6), (.12, .9), (.06, .4)), int(.6 * SR)), .75)
            put(f'tail.room.{size}.{i}', norm(fade(sat(norm(shelf(y, 180, 3)), 1.3), .35, .0005), .9), 80, 'gun')


def cracks():
    """Rounds going past: the crack of supersonic ones cut from the far microphones, and slow ones off the USC tapes."""
    for i, f in enumerate(('D_25', 'W_23', 'B_21', 'C_17', 'U_17')):
        x = mono(take(f + '.wav', i % 2, .7, .0008))
        k = int(.0125 * SR)
        y = np.zeros(int(.5 * SR))
        y[:k] = x[:k] * np.cos(np.linspace(0, np.pi / 2, k)) ** .5
        # what the trees gave back of it
        t = lift(norm(x[int(.07 * SR):int(.07 * SR) + len(y) - k // 2]), .4, .3, 4)
        y[k // 2:k // 2 + len(t)] += flt(fade(t, .3, .01), 'high', 700) * .2 * np.abs(x[:k]).max()
        y = flt(y, 'high', 260)
        put(f'snap.{i}', norm(fade(sat(norm(air(y, 3000, 4)), 1.5), .25, .0003), .95), 72, 'gun')
    for i in range(4):
        x = mono(load(f'gates/flyby_{i}.ogg'))
        put(f'by.{i}', norm(fade(sat(norm(air(flt(x, 'high', 250), 3500, 5)), 1.3), .15, .002), .9), 64, 'gun')


def mech():
    def part(key, f, i=0, dur=.55, pk=.8, thr=.12, r=1.):
        x = load(f + '.wav')
        o = onsets(x, .25, thr)
        s = max(0, o[min(i, len(o) - 1)] - int(.004 * SR))
        y = mono(x[:, s:s + int(dur * SR * r)])
        y = pitch(lift(norm(flt(y, 'high', 90)), .2, .35, 4), r) if r != 1. else lift(norm(flt(y, 'high', 90)), .2, .35, 4)
        put(key, norm(fade(sat(norm(y), 1.4), dur * .3), pk), 72, 'gun')
    part('mag.out.ar', 'D_5', dur=.5)
    part('mag.in.ar', 'D_4', dur=.5)
    part('bolt.ar', 'D_13', dur=.42)
    part('mag.out.ak', 'C_11', dur=.5)
    part('mag.in.ak', 'C_10', dur=.55)
    part('bolt.ak', 'C_14', dur=.62)
    part('mag.out.pi', 'X_5', dur=.42)
    part('mag.in.pi', 'X_4', dur=.42)
    part('bolt.pi', 'X_17', dur=.36)
    part('bolt.smg', 'G_10', dur=.45)
    part('cycle.bolt', 'W_16', dur=1.05)
    part('cycle.pump', 'O_6', dur=.62)
    part('shell.0', 'O_3', 0, dur=.42)
    part('shell.1', 'O_3', 1, dur=.42)
    part('dry', 'D_16', dur=.2, pk=.7)


# ------------------------------------------------------------------ world
def clip(key, f, grp, dur=None, kbps=56, pk=.85, r=1., hp=40, i=None, lft=0., drive=0., stereo=False, lo=0):
    x = load(f)
    if i is not None:
        o = onsets(x, .15, .15)
        x = x[:, max(0, o[min(i, len(o) - 1)] - int(.003 * SR)):]
    else:
        o = onsets(x, .15, .08)
        x = x[:, max(0, o[0] - int(.003 * SR)):] if o else x
    if dur:
        x = x[:, :int(dur * SR * r)]
    y = x.copy() if stereo else mono(x)
    if r != 1.:
        y = pitch(y, r)
    y = flt(y, 'high', hp)
    if lo:
        y = flt(y, 'low', lo)
    if lft:
        y = lift(norm(y), .3, lft, 6)
    if drive:
        y = sat(norm(y), drive)
    put(key, norm(fade(y, min(.3, y.shape[-1] / SR * .3)), pk), kbps, grp)


def steps():
    G2 = {'grass': 'Grass', 'dirt': 'Dirt', 'stone': 'Concrete', 'wood': 'Wood', 'metal': 'Metal', 'sand': 'Snow'}
    for g, n in G2.items():
        for i in range(1, 6):
            # snow crunches too brightly for sand: slower and darker, it is dry grains
            k = dict(r=.8, lo=3400) if g == 'sand' else {}
            clip(f'step.{g}.r{i - 1}', f'FEETHmn_Shoe{n}Run_OS_0{i}.ogg', 'step', .42, 56, .8, lft=.2, **k)
            if i < 5:
                clip(f'step.{g}.w{i - 1}', f'FEETHmn_Shoe{n}Walk_OS_0{i}.ogg', 'step', .5, 56, .7, lft=.15, **k)
        for i in (1, 2):
            clip(f'land.{g}.{i - 1}', f'FEETHmn_Shoe{n}Land_OS_0{i}.ogg', 'step', .7, 56, .9, lft=.25)
    for i, q in enumerate((1, 6, 9, 15)):
        clip(f'step.water.r{i}', f'splash_{q:02d}.ogg', 'step', .6, 56, .7)
    for i in range(4):
        clip(f'gear.{i}', f'CLOTHMvmt_MovementWithGear_OS_0{i + 1}.ogg', 'step', .8, 48, .7)
        clip(f'cloth.{i}', f'CLOTHMvmt_ClothingMovement_OS_0{i + 1}.ogg', 'step', .9, 48, .7)
    for g, n in (('stone', 'Concrete'), ('grass', 'Grass'), ('metal', 'Metal')):
        for i in range(1, 4):
            clip(f'case.{g}.{i - 1}', f'BLLTShel_ShellCasing{n}_OS_0{i}.ogg', 'step', .8, 56, .7, hp=300)
    x = load('VEGELeaf_MovementThroughBushes_OS_02.ogg')
    for i, o in enumerate(onsets(x, .3, .2)[:5]):
        y = mono(x[:, max(0, o - int(.05 * SR)):o + int(.85 * SR)])
        put(f'bush.{i}', norm(fade(y, .35, .04), .8), 56, 'step')
    clip('pick.0', 'OBJBag_KnapsackNylonClose_OS_01.ogg', 'step', .7, 48, .7)
    clip('pick.1', 'OBJBag_KnapsackNylonOpen_OS_01.ogg', 'step', .7, 48, .7)
    clip('drop.0', 'OBJBag_ToolBagDrop_OS_01.ogg', 'step', .8, 48, .8)
    clip('drop.1', 'OBJBag_CanvasCaseDrop_OS_01.ogg', 'step', .6, 48, .8)
    for i, q in enumerate((2, 4, 5)):
        clip(f'swim.{i}', f'BOATRow_RowboatOarRowing_OS_0{q}.ogg', 'step', 1.1, 48, .8)
    clip('throw', 'SWSH_Swoosh_OS_02.ogg', 'step', .7, 48, .8)
    clip('splash', 'splash_04.ogg', 'step', 1., 56, .9)


def hits():
    # a round striking: a hard tick on top of the material giving way
    def mat(key, parts, dur, pk=.9, drive=1.8, lo=0):
        n = int(dur * SR)
        y = np.zeros(n)
        for f, a, r, d in parts:
            x = load(f)
            o = onsets(x, .1, .12)
            x = pitch(norm(mono(x[:, max(0, o[0] - 40):])), r)
            k = int(d * SR)
            m = min(n - k, len(x))
            y[k:k + m] += x[:m] * a
        t = np.arange(n) / SR
        y += flt(rng.normal(0, 1, n), 'high', 1800) * np.exp(-t * 900) * .5
        if lo:
            y = flt(y, 'low', lo)
        put(key, norm(fade(sat(norm(flt(y, 'high', 60)), drive), dur * .4), pk), 64, 'hit')
    for i in range(3):
        mat(f'hit.dirt.{i}', [(f'mud_{[3, 9, 14][i]:02d}.ogg', .55, .9, 0), (f'bfh1_rock_falling_0{i + 1}.ogg', .5, 1.25, .018), (f'FEETHmn_ShoeDirtRun_OS_0{i + 1}.ogg', .9, .8, 0)], .42, lo=6500)
        mat(f'hit.stone.{i}', [(f'impactMining_00{i}.ogg', 1., 1.1, 0), (f'bfh1_rock_falling_0{i + 4}.ogg', .55, 1.4, .02), (f'bfh1_rock_hit_01.ogg', .4, 1. + i * .1, 0)], .5)
        mat(f'hit.wood.{i}', [(f'impactWood_heavy_00{i}.ogg', 1., 1.1, 0), (f'bfh1_wood_breaking_0{i + 1}.ogg', .5, 1.3, .004)], .4)
        mat(f'hit.metal.{i}', [(f'METLImpt_MetalHitSurface_OS_0{i + 1}.ogg', .8, 1.3, 0), (f'impactMetal_heavy_00{i}.ogg', .9, 1., 0)], .6)
        mat(f'hit.water.{i}', [(f'splash_{[3, 8, 14][i]:02d}.ogg', 1., 1.1, 0)], .5, drive=1.2)
        mat(f'hit.blood.{i}', [(f'FGHTImpt_PunchHarder_OS_0{i + 2}.ogg', 1., 1.05, 0), (f'GORESqsh_BloodSquishSlimy_OS_0{i + 1}.ogg', .5, 1.2, .01)], .34, lo=5200, drive=1.5)
        mat(f'hit.glass.{i}', [(f'impactGlass_heavy_00{i}.ogg', .8, 1., 0), (f'bfh1_glass_falling_0{i + 1}.ogg', .6, 1., .05)], .7)
    for i, q in enumerate((2, 3, 4, 6, 8, 9)):
        x = mono(load(f'tac/ricy_{q:02d}.ogg'))
        put(f'ric.{i}', norm(fade(sat(norm(flt(x, 'high', 420)), 1.3), .12, .002), .85), 64, 'hit')
    clip('glass', 'GLASBrk_WindowPaneSmallBreak_OS_01.ogg', 'hit', .9, 72, .95, lft=.3)
    for i in range(3):
        clip(f'punch.{i}', f'FGHTImpt_PunchRegular_OS_0{i + 1}.ogg', 'hit', .5, 56, .85)
        clip(f'crash.{i}', f'METLImpt_MetalHitSurface_OS_0{i + 3}.ogg', 'hit', 1., 64, .95, r=.7, lft=.3, drive=1.5)
    clip('crack.0', 'GOREBone_SkullCracking_OS_01.ogg', 'hit', .5, 56, .8)


def booms():
    def lay(key, parts, dur, drive, stereo, kbps, grp='hit', lo=0):
        n = int(dur * SR)
        y = np.zeros((2, n))
        for f, a, r, d in parts:
            x = load(f)
            o = onsets(x, .3, .12)
            x = pitch(norm(x[:, max(0, o[0] - 40):]), r)
            k = int(d * SR)
            m = min(n - k, x.shape[1])
            y[:, k:k + m] += x[:, :m] * a
        y += sub(n, 92, 30, .34, .8)
        if lo:
            y = flt(y, 'low', lo, 1)
        y = lift(norm(flt(y, 'high', 24)), .35, .35, 4)
        y = norm(fade(sat(norm(y), drive), dur * .45))
        put(key, y if stereo else mono(y), kbps, grp)
    # real charges: a power station chimney, a brick factory, four kilos of TNT and one with rocks coming down;
    # the first instant is a rifle beside the microphone, slowed to the size of a blast
    def blast(key, main, crack, more, dur, grp='hit', kbps=104):
        n = int(dur * SR)
        def bring(f, r, pre=30):
            x = mono(load(f))
            o = onsets(x[None], .3, .2)
            return pitch(norm(x[max(0, o[0] - pre):]), r)
        y = np.zeros(n)
        def add(x, a, at=0.):
            k = int(at * SR)
            m = min(n - k, len(x))
            y[k:k + m] += x[:m] * a
        f, r = main
        x = bring(f, r)
        add(lift(norm(punch(x, 1.1, 60)), .3, .25, 3.5), 1.)
        c = pitch(mono(take(crack + '.wav', 0, .6)), .52)
        add(norm(punch(c, .6, 14)), .95)
        t = np.arange(n) / SR
        # the push of air: what a chest feels before the ears are done
        y += sub(n, 82, 31, .36, .62) + flt(rng.normal(0, 1, n), 'low', 140) * np.exp(-t / .34) * np.minimum(1, t / .01) * .9
        y = body(norm(y), .11, .55)
        y = norm(sat(norm(flt(y, 'high', 22)), 1.7))
        z = wide(y, .016, .6)
        for f, a, r, at, side in more:
            x = pitch(norm(mono(load(f))), r)
            k = int(at * SR)
            m = min(n - k, len(x))
            x = x[:m] * np.minimum(1, np.arange(m) / (.05 * SR))
            z[0, k:k + m] += x * a * np.sqrt(.5 - side * .4)
            z[1, k:k + m] += x * a * np.sqrt(.5 + side * .4)
        return put(key, norm(fade(sat(norm(z), 1.25), dur * .42)), kbps, grp)
    blast('boom.near.0', ('gates/blast_2.ogg', .92), 'B_23', [('gates/collapse_1.ogg', .34, .95, .38, .5), ('bfh1_rock_falling_09.ogg', .16, .8, 1.1, -.7)], 3.)
    blast('boom.near.1', ('tac/boomnear_01.ogg', .95), 'M_19', [('gates/collapse_0.ogg', .26, 1.05, .5, -.5), ('bfh1_rock_falling_05.ogg', .16, .9, 1.3, .7)], 3.)
    blast('boom.near.2', ('gates/blast_1.ogg', 1.08), 'W_27', [('tac/boomtnt_01.ogg', .4, .9, .1, .2), ('bfh1_rock_falling_06.ogg', .18, .85, .8, -.6)], 3.)
    blast('boom.near.3', ('tac/boomtnt_01.ogg', .84), 'O_19', [('gates/collapse_1.ogg', .24, .85, .6, -.4), ('bfh1_rock_falling_07.ogg', .16, .85, 1.2, .6)], 3.)
    def away(key, parts, dur, lo, kbps, drive=1.8, low=(70, 28, .4, .5)):
        n = int(dur * SR)
        y = np.zeros(n)
        for f, a, r, at in parts:
            x = pitch(norm(mono(load(f))), r)
            k = int(at * SR)
            m = min(n - k, len(x))
            y[k:k + m] += x[:m] * a
        y = flt(flt(y, 'low', lo, 1), 'high', 24) + sub(n, *low)
        put(key, norm(fade(sat(norm(lift(norm(y), .35, .4, 5)), drive), dur * .5, .002)), kbps, 'hit')
    away('boom.mid.0', [('gates/blast_1.ogg', 1., .9, 0), ('gates/blast_0.ogg', .5, .9, .02)], 3., 3200, 60)
    away('boom.mid.1', [('tac/boomtnt_01.ogg', 1., .72, 0), ('gates/blast_2.ogg', .6, .8, .01)], 3., 3000, 60)
    away('boom.mid.2', [('tac/shellhit_02.ogg', 1., .8, 0), ('gates/blast_2.ogg', .7, .7, .03)], 2.8, 3000, 60)
    away('boom.far.0', [('gates/blast_0.ogg', 1., .72, 0)], 4.2, 900, 40, 1.6, (52, 26, .6, .45))
    away('boom.far.1', [('gates/blast_1.ogg', .8, .55, 0), ('gates/blast_0.ogg', .8, .62, .12)], 4.2, 800, 40, 1.6, (48, 25, .6, .45))
    clip('smoke', 'thrusterFire_002.ogg', 'hit', 2.4, 40, .6, hp=900, lo=6000)


def voices():
    for i in range(3):
        clip(f'hurt.m.{i}', f'VOXMale_Male0{1 + i % 2}Hurt_OS_0{i + 1}.ogg', 'voice', .8, 56, .8)
        clip(f'hurt.f.{i}', f'VOXFem_Female0{1 + i % 2}Hurt_OS_0{i + 1}.ogg', 'voice', .8, 56, .8)
        clip(f'die.m.{i}', f'VOXMale_Male0{1 + i % 2}Death_OS_0{i + 1}.ogg', 'voice', 1.4, 56, .85)
    for i in range(2):
        clip(f'die.f.{i}', f'VOXFem_Female0{1 + i}Death_OS_0{i + 1}.ogg', 'voice', 1.4, 56, .85)
        clip(f'jump.{i}', f'VOXEfrt_Male0{i + 1}Effort_OS_01.ogg', 'voice', .35, 48, .7)
    x = load('HMNBrth_MaleBreathing_OS_01.ogg')
    o = onsets(x, .12, .12)
    for i, a in enumerate(o[:8:2]):
        y = mono(x[:, max(0, a - int(.03 * SR)):a + int(1.05 * SR)])
        put(f'breath.{i}', norm(fade(y, .25, .02), .75), 48, 'voice')


def dead():
    """The infected: people's voices dragged down and torn, with animals mixed under them."""
    def z(key, parts, dur, drive=2.4, kbps=56, lo=6500):
        n = int(dur * SR)
        y = np.zeros(n)
        t = np.arange(n) / SR
        for f, a, r, d in parts:
            x = pitch(norm(mono(load(f))), r)
            k = int(d * SR)
            m = min(n - k, len(x))
            y[k:k + m] += x[:m] * a
        rasp = 1 + .35 * flt(rng.normal(0, 1, n), 'low', 38) * 6  # a throat that does not close
        y = flt(sat(norm(y * np.clip(rasp, .2, 2.2)), drive), 'low', lo)
        put(key, norm(fade(lift(norm(flt(y, 'high', 70)), .3, .3, 4), dur * .3, .02), .88), kbps, 'dead')
    z('z.idle.0', [('VOXMale_GroanCreepy_OS_01.ogg', 1., .84, 0), ('CREAMnstr_CreatureCreepy_OS_01.ogg', .35, .8, .3)], 3.4)
    z('z.idle.1', [('VOXFem_GroanCreepy_OS_01.ogg', 1., .72, 0), ('monster_17.ogg', .5, .7, 1.1)], 3.2)
    z('z.idle.2', [('CREAMnstr_CreatureCreepy_OS_03.ogg', 1., .9, 0), ('VOXMale_GroanCreepy_OS_01.ogg', .5, .68, .1)], 2.8)
    z('z.idle.3', [('CREAMnstr_CreatureCreepy_OS_02.ogg', 1., .78, 0), ('snore', .0, 1., 0)][:1], 2.4)
    z('z.near.0', [('monster_04.ogg', 1., .82, 0), ('grunt_01.ogg', .6, .7, .2)], 1.5)
    z('z.near.1', [('monster_07.ogg', 1., .8, 0), ('VOXMale_Male01Hurt_OS_02.ogg', .5, .62, .05)], 1.4)
    z('z.near.2', [('roar_05.ogg', 1., .85, 0), ('monster_16.ogg', .5, .8, .1)], 1.3)
    z('z.att.0', [('attack_04.ogg', 1., .8, 0), ('VOXMale_Male02Hurt_OS_01.ogg', .8, .66, 0)], 1.)
    z('z.att.1', [('roar_02.ogg', 1., .9, 0), ('attack_02.ogg', .7, .8, 0)], 1.)
    z('z.att.2', [('monster_06.ogg', 1., .85, 0), ('VOXEfrt_Male01Effort_OS_01.ogg', .8, .62, 0)], .9)
    for i in range(3):
        z(f'z.hurt.{i}', [(f'hurt_0{i + 1}.ogg', .8, .78, 0), (f'VOXMale_Male0{1 + i % 2}Hurt_OS_0{i + 1}.ogg', .7, .7, 0)], .7)
        z(f'z.die.{i}', [(f'die_0{i + 1}.ogg', .7, .72, 0), (f'VOXMale_Male0{1 + i % 2}Death_OS_0{i + 1}.ogg', 1., .74, 0), (f'GORESqsh_BloodSquishSlimy_OS_0{i + 1}.ogg', .3, 1., .3)], 1.7)
    for i in range(2):
        z(f'z.scream.{i}', [(f'scream_0{i + 1}.ogg', .6, .8, 0), (f'VOXScrm_MaleScream_OS_0{i + 2}.ogg', 1., .82, 0)], 1.5, 3.)
        z(f'z.big.{i}', [(f'CREAHmn_GiantHurt_OS_0{i + 1}.ogg', 1., .9, 0)], 2.6, 1.8)
        z(f'z.bigatt.{i}', [(['CREAHmn_GiantEffort_OS_01.ogg', 'CREAHmn_OgreHurt_OS_02.ogg'][i], 1., .92, 0)], 1.7, 1.8)
    z('z.bigdie', [('CREAHmn_GiantDeathScream_OS_01.ogg', 1., .9, 0)], 4.2, 1.8)
    for i in range(2):
        clip(f'z.hit.{i}', f'FGHTImpt_PunchHarder_OS_0{i + 2}.ogg', 'dead', .5, 56, .9, r=.9)
        clip(f'z.gore.{i}', f'GORESqsh_BloodSquishSlimy_OS_0{i + 3}.ogg', 'dead', .7, 56, .8, lft=.3)
    clip('z.stomp', 'stomp_01.ogg' if os.path.exists(f'{RAW}/stomp_01.ogg') else 'WOODImpt_LargeWoodDrop_OS_01.ogg', 'dead', .7, 56, .9, r=.7, lo=900)


# ------------------------------------------------------------------ loops: no onset, the client blends the seam
def bed(key, f, at, dur, kbps=48, pk=None, rms=-24, hp=60, lo=0, r=1.):
    x = load(f)
    y = mono(x[:, int(at * SR):int((at + dur) * SR)])
    if r != 1.:
        y = pitch(y, r)
    y = flt(y, 'high', hp)
    if lo:
        y = flt(y, 'low', lo)
    y *= 10 ** (rms / 20) / np.sqrt((y ** 2).mean())
    y = np.tanh(y * 1.1) / 1.1 if np.abs(y).max() > .95 else y
    put(key, y, kbps, 'amb', False)


def blaze(sec):
    """Wood on fire: recorded crackles end to end over a low roar. Ends where it begins."""
    R = np.random.default_rng(77)
    n = int(sec * SR)
    f = np.fft.rfftfreq(n, 1 / SR)
    spec = lambda a: np.fft.irfft(np.fft.rfft(R.standard_normal(n)) * a, n)
    roar = spec(np.where((f > 45) & (f < 500), 1 / np.maximum(f, 90), 0))
    slow = spec(np.where((f > .3) & (f < 7), 1., 0))
    y = roar / roar.std() * np.clip(1 + .4 * slow / slow.std(), .2, 2.4) * .1
    at = 0
    for q in list(R.permutation(8)) * 3:
        if at > n - int(.3 * SR):
            break
        x = norm(mono(load(f'gates/fire_crackle_{q}.ogg')))
        m, k = len(x), int(.1 * SR)
        w = np.minimum(1, np.minimum(np.arange(m), m - 1 - np.arange(m)) / k)
        y[(at + np.arange(m)) % n] += x * np.sin(w * np.pi / 2) * .6
        at += m - k
    return norm(np.tanh(y * 1.3), .82)


def beds():
    bed('amb.wood', 'WINDVege_LightWindTreesBirds_LOOP_01.ogg', 4, 22, 56, rms=-22)
    bed('amb.leaf', 'om_wind.ogg', 40, 18, 48, rms=-22, hp=180)
    bed('amb.wind', 'bl_wind.ogg', .4, 13.6, 40, rms=-20, hp=45)
    bed('amb.sea', 'WATRWave_OceanWaves_LOOP_01.ogg', 1, 26, 48, rms=-20)
    bed('amb.night', 'AMBForst_Night_LOOP_01.ogg', 24, 16, 48, rms=-24, hp=200)
    bed('amb.rain', 'RAINVege_ForestRain_LOOP_01.ogg', 6, 14, 48, rms=-20, hp=200)
    bed('amb.roof', 'RAINInt_ForestCabinRain_LOOP_01.ogg', 6, 12, 40, rms=-22)
    bed('amb.under', 'AMBUndwtr_Underwater_LOOP_01.ogg', 5, 10, 32, rms=-18, hp=30)
    bed('amb.eerie', 'bl_wind.ogg', .4, 13.6, 40, rms=-22, hp=70, lo=1500, r=.62)
    put('fire', blaze(5.), 48, 'amb', False)
    for i in range(3):
        x = wide(mono(load(f'gates/thunder_{i}.ogg')), .02, .7)
        x = lift(norm(shelf(x, 90, 4)), .3, .3, 4)
        put(f'thunder.{i}', norm(fade(sat(norm(x), 1.4), 2.4, .004)), 48, 'amb')
    bed('eng.lo', 'VEHCar_CarEngineSlow_LOOP_01.ogg', 0, 4.1, 80, rms=-14, hp=28)
    bed('eng.hi', 'VEHCar_CarEngineHigh_LOOP_01.ogg', 0, 3.9, 80, rms=-14, hp=28)
    for i in range(3):
        clip(f'bird.{i}', f'AMBForst_ForestBirds_OS_0{i + 1}.ogg', 'amb', 3.2, 48, .8, hp=1100)
    x = load('VEHCar_CarStartRunStop_OS_01.ogg')
    put('car.start', norm(fade(mono(x[:, int(.2 * SR):int(2. * SR)]), .7, .01), .85), 56, 'amb')
    clip('car.open', 'VEHDoor_CarDoorOpen_OS_01.ogg', 'amb', .8, 56, .8)
    clip('car.shut', 'VEHDoor_CarDoorClose_OS_01.ogg', 'amb', .8, 56, .95, lft=.25)
    clip('door.open', 'DOORWood_FrontDoorOpen_OS_01.ogg', 'amb', .6, 48, .8)
    clip('door.shut', 'DOORWood_OfficeDoorClose_OS_01.ogg', 'amb', .7, 48, .9)
    clip('hatch', 'DOORMetl_HatchClose_OS_01.ogg', 'amb', 1.6, 48, .9)


def encode(a):
    key, (x, kbps, grp, on) = a
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', str(x.shape[0]), '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-abr', '1', '-b:a', f'{kbps}k', '-compression_level', '0', '-write_xing', '1', '-id3v2_version', '0', '-f', 'mp3', '-'],
                       input=np.clip(x, -1, 1).T.astype(np.float32).tobytes(), capture_output=True)
    assert p.stdout, (key, p.stderr[-300:])
    return key, p.stdout


ORDER = ['gun', 'step', 'hit', 'voice', 'amb', 'dead']
if __name__ == '__main__':
    for f in (guns, tails, cracks, mech, steps, hits, booms, voices, beds, dead):
        f()
        _cache.clear()
        print(f.__name__, len(BANK), flush=True)
    with ThreadPoolExecutor(2) as e:
        mp3 = dict(e.map(encode, BANK.items()))
    out = {}
    size = {}
    for g in ORDER:
        blob, idx = b'', {}
        for k, (x, _, grp, on) in BANK.items():
            if grp != g:
                continue
            idx[k] = [len(blob), len(mp3[k]), round(x.shape[1] / SR, 3), 1 if on else 0]
            blob += mp3[k]
        open(f'{OUT}/snd-{g}.bin', 'wb').write(blob)
        size[g] = len(blob)
        out[g] = {'size': len(blob), 'clips': idx}
    # the browser keeps the big files for days: a new mix gets a new address
    out['v'] = hashlib.sha1(b''.join(mp3[k] for k in sorted(mp3))).hexdigest()[:8]
    # engines and horns are made by motor.py and stay as they are
    old = json.load(open(f'{OUT}/snd.json'))
    if 'mot' in old:
        out['mot'] = old['mot']
        out['v'] += '.' + old['v'].split('.')[-1]
    json.dump(out, open(f'{OUT}/snd.json', 'w'), separators=(',', ':'))
    print(size, sum(size.values()))
    if '--wav' in sys.argv:
        import wave
        d = sys.argv[sys.argv.index('--wav') + 1]
        os.makedirs(d, exist_ok=True)
        for k, (x, *_ ) in BANK.items():
            w = wave.open(f'{d}/{k}.wav', 'wb')
            w.setnchannels(x.shape[0]); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes())
