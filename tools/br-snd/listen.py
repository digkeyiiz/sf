#!/usr/bin/env python3
"""A drive with every engine the way audio.ts plays it, computed loops first and recordings after: listen.py <folder>. Also checks the seams."""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfilt_zi
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
A = f'{HERE}/../../public/assets/br'
J = json.load(open(f'{A}/snd.json'))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
REVS = dict(truck=(850, 3900), bus=(790, 3700), cub=(1400, 6300), bike=(1350, 7000), tuk=(1250, 5000), tail=(1000, 4150))
OLD = dict(truck=[820, 1500, 2500, 3700], bus=[760, 1400, 2300, 3400], cub=[1500, 2900, 4800, 7200], bike=[1450, 3000, 5200, 8200], tuk=[1150, 2300, 3700, 5400], tail=[900, 1700, 2700, 3900])
BRIGHT = dict(truck=3200, bus=3800, cub=6500, bike=8500, tuk=8000, tail=12000)


def mp3(group, key):
    at, size = J[group]['clips'][key][:2]
    b = open(f'{A}/snd-{group}.bin', 'rb').read()[at:at + size]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=b, capture_output=True).stdout
    return np.frombuffer(r, np.float32).astype(float)


def ring(key):
    x = mp3('mot', key)
    n = round(J['mot']['clips'][key][2] * SR)
    at = min(len(x) - n, int(SR * .1))
    y = x[at:at + n]
    jump = abs(y[0] - y[-1]) / (np.abs(np.diff(y)).max() + 1e-9)
    # the bit past the end must be the beginning again
    k = min(1500, len(x) - at - n)
    same = np.corrcoef(x[at + n:at + n + k], y[:k])[0, 1] if k > 200 else 1
    print(f'{key:12s} step at the seam {jump:.2f} of the largest inside, continues {same:.3f}')
    return y


def car(key):
    x = mp3('amb', key)
    c, X = int(SR * .06), int(SR * .12)
    x = x[c:-c]
    y = x[:-X].copy()
    u = np.linspace(0, np.pi / 2, X)
    y[:X] = y[:X] * np.sin(u) + x[-X:] * np.cos(u)
    return y


def drive(kind, sec=11):
    """What the pedal and the gears make of the engine speed: 0 to 1, and the load."""
    dt, n = .01, int(sec / .01)
    v = gear = cut = 0.
    rpm, load, R, G = .06, .1, [], []
    SPAN = [[0, 7.5], [4.5, 14.5], [10, 22], [16, 34]]
    gear = 0
    for i in range(n):
        t = i * dt
        gas = 1. if 1.6 < t < 8.6 else .05
        load += (gas - load) * min(1, dt * 10)
        v = max(0, v + dt * (3.4 if gas > .5 else -3.5))
        if kind == 'tail':
            v = min(v, 13)
            w = np.clip(.1 + v / 20 + load * .42, .1, 1.05)
        else:
            if gear < 3 and v > SPAN[gear][1]:
                gear, cut = gear + 1, .2
            elif gear > 0 and v < SPAN[gear][0]:
                gear -= 1
            cut = max(0, cut - dt)
            a, b = SPAN[gear]
            l = .1 if cut > 0 else load
            w = np.clip(.02 + (v - a) / (b - a) * .8 + l * (.14 if gear or v > 1 else .3), 0, 1.05)
        rpm += (w - rpm) * min(1, dt * (6 if w < rpm else 3.4 if kind == 'tail' else 5))
        R.append(rpm), G.append(load)
    k = np.arange(n * int(SR * dt)) / (SR * dt)
    return np.interp(k, np.arange(n), R), np.interp(k, np.arange(n), G)


def play(kind, loops, own, kept, low, top, rec, wet):
    r, load = drive(kind)
    n = low + (top - low) * r
    out = np.zeros(len(r))
    lo = np.log(np.array(own, float))
    pos = np.interp(np.log(n), lo, np.arange(len(own)))
    for i, l in enumerate(loops):
        d = np.abs(pos - i)
        g = np.where(d < 1, np.cos(d * np.pi / 2), 0) * (.75 if rec else 1.25)
        ph = np.cumsum(n / kept[i]) % len(l)
        out += g * np.interp(ph, np.arange(len(l) + 1), np.append(l, l[0]))
    if rec:
        m = n / top * 5700
        k = np.clip((m - 2500) / 1700, 0, 1)
        for x, base, g in ((LO, 2010, np.cos(k * np.pi / 2) * .6), (HI, 5040, np.sin(k * np.pi / 2) * .55)):
            ph = np.cumsum(np.clip(m / base, .4, 2.2)) % len(x)
            out += g * np.interp(ph, np.arange(len(x) + 1), np.append(x, x[0]))
    if kind == 'tail':
        q = WASH if wet else np.random.default_rng(1).uniform(-1, 1, SR * 5)
        q = sosfilt(butter(1, [700, 2600], 'band', fs=SR, output='sos'), np.resize(q, len(out)))
        out += q * (.12 + .5 * r + .2 * load) * (1.8 if wet else 1)
    f = 420 + BRIGHT[kind] * (.22 + .78 * load) * (.45 + .55 * r)
    zi, res = None, np.zeros(len(out))
    for a in range(0, len(out), 441):
        s = butter(2, min(16000, f[a]), 'low', fs=SR, output='sos')
        zi = sosfilt_zi(s) * out[0] if zi is None else zi
        res[a:a + 441], zi = sosfilt(s, out[a:a + 441], zi=zi)
    return res * (.42 + .33 * load + .25 * r)


def save(name, x):
    x = np.clip(x, -1, 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '128k', f'{OUT}/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)


if __name__ == '__main__':
    LO, HI, WASH = car('eng.lo'), car('eng.hi'), ring('mot.wash')
    gap = np.zeros(int(SR * .5))
    everything, marks, at = [], [], 0
    for kind in ('tail', 'tuk', 'bike', 'cub', 'truck', 'bus'):
        subprocess.run(['node', f'{HERE}/synth.ts', kind, str(SR), OUT, '1.6'], check=True)
        syn = [np.fromfile(f'{OUT}/{kind}-{i}.f32', np.float32).astype(float) for i in range(4)]
        [os.remove(f'{OUT}/{kind}-{i}.f32') for i in range(4)]
        T = [J['mot']['clips'][k][4:6] for i in range(9) if (k := f'mot.{kind}.{i}') in J['mot']['clips']]
        loops = [ring(f'mot.{kind}.{i}') for i in range(len(T))]
        diesel = kind in ('truck', 'bus')
        old = play(kind, syn, OLD[kind], OLD[kind], OLD[kind][0], OLD[kind][3] * 1.06, diesel, False)
        new = play(kind, loops, [t[1] for t in T], [t[0] for t in T], *REVS[kind], diesel, True)
        h = f'horn.{kind}'
        if h in J['mot']['clips']:
            new = np.concatenate([new, gap, mp3('mot', h) * .6])
        g = .75 / max(np.abs(old).max(), np.abs(new).max())
        save(f'{kind}-before', old * g), save(f'{kind}-after', new * g)
        for what, x in (('before', old * g), ('after', new * g)):
            marks.append((kind, what, at / SR, (at + len(x)) / SR))
            everything += [x, gap, gap]
            at += len(x) + 2 * len(gap)
        print(kind, 'loudness before', round(float(np.sqrt((old ** 2).mean())), 3), 'after', round(float(np.sqrt((new ** 2).mean())), 3))
    save('all', np.concatenate(everything))
    json.dump(marks, open(f'{OUT}/all.json', 'w'))
