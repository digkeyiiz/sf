#!/usr/bin/env python3
"""
Recorded engines, horns and the water along a hull: public/assets/br/snd-mot.bin and the group "mot" in snd.json.
Usage: motor.py <folder for the sources> [folder for WAV copies to listen to]. Needs git, ffmpeg, numpy, scipy.

A real engine never holds its speed, but a loop has to. So each slice is followed through its firing rate, stretched until
that rate is constant, and closed into a ring of whole engine cycles. The game speeds the rings up and down and blends
neighbours (audio.ts, motors()). `rpm` in the index is the speed the ring was recorded at.
Every source and its licence page is listed in docs/LICENSES.md.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, sosfiltfilt

SR = 44100
EDGE = .1  # seconds of the ring repeated at both ends: an MP3 decoder may move the start
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/br')
REPOS = {
    'molen': ('bendyline/molen', 'ee680d55', 'content/sounds/audio/'),
    'honk': ('KartikLabhshetwar/honk-saigon', '71c7817', 'public/audio/sfx/'),
    'esc': ('karolpiczak/ESC-50', 'HEAD', 'audio/'),
    'tow': ('brandocalricia/TOW-MASTERS', '8e5d9f2', 'public/sfx/loops/'),
}


def raw(ref):
    repo, path = ref.split(':')
    name, rev, base = REPOS[repo]
    d, f = f'{SRC}/{repo}', f'{SRC}/files/{repo}-{path.replace("/", "-")}'
    if not os.path.exists(f):
        os.makedirs(f'{SRC}/files', exist_ok=True)
        if not os.path.isdir(d):
            subprocess.run(['git', 'clone', '-q', '--filter=blob:none', '--no-checkout', f'https://github.com/{name}', d], check=True)
        b = subprocess.run(['git', '-C', d, 'cat-file', 'blob', f'{rev}:{base}{path}'], check=True, capture_output=True).stdout
        open(f, 'wb').write(b)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64)


def flt(x, kind, hz, order=2):
    return sosfiltfilt(butter(order, hz, kind, fs=SR, output='sos'), x)


def tilt(x, *bands):
    """Equaliser without phase shift: (Hz, width in octaves, dB)."""
    n = len(x)
    f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)
    g = sum(db * np.exp(-.5 * (np.log2(f / hz) / w) ** 2) for hz, w, db in bands)
    return np.fft.irfft(np.fft.rfft(x) * 10 ** (g / 20), n)


def follow(x, guess, reach=.12, step=.02):
    """The firing rate over time as a smooth curve: harmonics stand out from what lies between them."""
    q = 4
    y = flt(x, 'low', 4200)[::q]
    sr = SR / q
    w = int(max(.14, 8 / guess) * sr)
    n = 1 << 16
    axis = np.fft.rfftfreq(n, 1 / sr)
    at = np.arange(0, len(y) - w, int(step * sr))
    fr = guess * np.geomspace(1 - reach, 1 + reach, 161)
    S = np.zeros((len(at), len(fr)))
    for i, a in enumerate(at):
        A = np.sqrt(np.abs(np.fft.rfft(y[a:a + w] * np.hanning(w), n)))
        A /= A[(axis > 20) & (axis < 2000)].mean()
        for k in range(1, 13):
            if fr[0] * k > 30:
                S[i] += np.interp(fr * k, axis, A) - .5 * (np.interp(fr * (k - .4), axis, A) + np.interp(fr * (k + .4), axis, A))
    # the smoothest path through it
    best, back = S[0].copy(), np.zeros(S.shape, int)
    R = 4
    for i in range(1, len(at)):
        wide = np.pad(best, R, constant_values=-1e9)
        o = np.stack([wide[R + d:R + d + len(fr)] - .25 * abs(d) for d in range(-R, R + 1)])
        c = o.argmax(0)
        back[i] = np.clip(np.arange(len(fr)) + c - R, 0, len(fr) - 1)
        best = o.max(0) + S[i]
    p = [int(best.argmax())]
    for i in range(len(at) - 1, 0, -1):
        p.append(int(back[i, p[-1]]))
    t = (at + w / 2) / sr
    f = fr[p[::-1]]
    c = np.polyfit(t - t.mean(), f, 4 if len(t) > 24 else 2)
    fit = np.polyval(c, np.clip(np.arange(len(x)) / SR, t[0], t[-1]) - t.mean())
    return fit, float(np.sqrt(np.mean((f / np.interp(t, np.arange(len(x)) / SR, fit) - 1) ** 2))), float(S.max(1).mean())


def even(x, hz):
    """Stretched so that the firing rate holds at its median."""
    mid = float(np.median(hz))
    phase = np.concatenate([[0], np.cumsum(hz[:-1] / SR)])
    t = np.interp(np.arange(0, phase[-1], mid / SR), phase, np.arange(len(x)))
    # four times finer before reading between the samples
    n = len(x)
    fine = np.fft.irfft(np.fft.rfft(x), n * 4) * 4
    return np.interp(t * 4, np.arange(n * 4), fine), mid


def flat(x, sec=.12):
    """Evens out slow swells, so that the loop does not breathe."""
    w = int(sec * SR)
    k = np.hanning(w * 2) / np.hanning(w * 2).sum()
    e = np.sqrt(np.maximum(fftconvolve(np.pad(x ** 2, w, 'reflect'), k, 'same')[w:-w], 0) + 1e-9)
    return x * np.median(e) / e


def ring(x, cyc, count, blend=2):
    """About `count` engine cycles of `cyc` samples each, from and to where the end runs best into the beginning."""
    X = int(round(blend * cyc))
    low = flt(x, 'band', [30, 1200])
    top = (-9, 0, 0)
    room = int(cyc * .6)
    for want in (count, count - 1, count - 2, count - 3):
        N0 = int(round(want * cyc))
        for s in range(X, len(x) - N0 - room, max(1, int(cyc / 8))):
            a = low[s - X:s]
            z = low[s + N0 - X - room:s + N0 + room]
            if len(z) < X + 2 * room:
                continue
            n = 1 << int(np.ceil(np.log2(len(z) + X)))
            m = np.fft.irfft(np.fft.rfft(z, n) * np.conj(np.fft.rfft(a, n)), n)[:2 * room + 1]
            q = np.concatenate([[0], np.cumsum(z ** 2)])
            e = (q[X:] - q[:-X])[:2 * room + 1]
            c = m / np.sqrt(e * (a ** 2).sum() + 1e-9)
            i = int(c.argmax())
            top = max(top, (float(c[i]), s, N0 - room + i))
    c, s, N = top
    y = x[s:s + N].copy()
    # what is alike adds up by amplitude, what is not by power
    u = np.linspace(0, 1, X)
    p = .5 + .5 * max(0, c)
    y[-X:] = y[-X:] * (1 - u) ** p + x[s - X:s] * u ** p
    return y, c


def hull(x, k):
    """
    The same engine at `k` times the speed: the strokes come closer, but the pipe, the wood and the water ring where they
    always did. Returns what to run through the ring at the new speed so that its colour stays.
    """
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    lx = np.log2(np.maximum(f, 20))
    grid = np.linspace(np.log2(20), np.log2(SR / 2), 220)
    P = np.abs(X) ** 2
    env = np.array([np.average(P, weights=np.exp(-.5 * ((lx - g) / .22) ** 2) * (f > 15) / np.maximum(f, 20)) for g in grid])
    db = 10 * np.log10(env + 1e-12)
    want = np.interp(np.log2(np.maximum(f * k, 20)), grid, db)
    have = np.interp(lx, grid, db)
    return np.fft.irfft(X * 10 ** (np.clip(want - have, -16, 16) / 20), n)


EAR = {'bike': .09, 'cub': .085, 'tuk': .108, 'truck': .084, 'bus': .088, 'tail': .088}


def ear(x):
    """How loud it is to an ear (A-weighted RMS)."""
    X = np.abs(np.fft.rfft(x)) ** 2
    f = np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 1)
    A = 1.2589 * 12194 ** 2 * f ** 4 / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194 ** 2))
    return np.sqrt((X * A * A).sum() / X.sum() * (x ** 2).mean())


def loud(y, rms=.17, to=None):
    y = y * (min(to / ear(y), .23 / np.sqrt((y ** 2).mean())) if to else rms / np.sqrt((y ** 2).mean()))
    a = np.abs(y)
    return np.where(a < .6, y, np.sign(y) * (.6 + .35 * np.tanh((a - .6) / .35)))


BANK, INFO = {}, {}


def engine(key, ref, at, dur, hz, per, rpm, count, eq=(), hp=28, lp=None, stored=None, reach=.12):
    """`hz` pulses a second heard there, `per` of them to an engine cycle, `rpm` for each pulse a second."""
    x = raw(ref)
    x = x[int(at * SR):int((at + dur) * SR)]
    x = flt(x, 'high', hp)
    if lp:
        x = flt(x, 'low', lp)
    if eq:
        x = tilt(x, *eq)
    if stored:  # already even, kept at another speed than it was recorded at
        mid, off, s = float(stored), 0, 0
        own = hz
    else:
        c, off, s = follow(x, hz, reach)
        x, mid = even(x, c)
        own = mid
    x = flat(x)
    y, fit = ring(x, SR / mid * per, count)
    if key.startswith('mot.'):
        BANK[key] = (loud(y, to=EAR[key.split('.')[1]]), 72)
    INFO[key] = [round(mid * rpm), round(own * rpm)]
    print(f'{key:14s} {own:6.1f}/s = {own * rpm:5.0f} rpm, kept at {mid * rpm:5.0f}; {len(y) / SR:.2f} s, wobble {off:.3f}, seam {fit:.2f}')
    return y, mid * rpm


def shot(key, ref, at, dur, hp=150, out=.05, peak=.85, eq=()):
    x = flt(raw(ref), 'high', hp)[int(at * SR):int((at + dur) * SR)]
    if eq:
        x = tilt(x, *eq)
    m = np.flatnonzero(np.abs(x) > np.abs(x).max() * .04)[0]
    x = x[max(0, m - 40):]
    n = int(out * SR)
    x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))
    x[:40] *= np.linspace(0, 1, 40)
    BANK[key] = (x * peak / np.abs(x).max(), 72)
    print(f'{key:14s} {len(x) / SR:.2f} s')


if __name__ == '__main__':
    ONE, FOUR = 120, 30  # a single cylinder fires every other turn, four of them twice a turn
    # 150 cc single: each ring kept at 25 strokes a second, recorded at another speed
    H = 'honk:engine-'
    def e(kind, i, *a, **k):
        engine(f'mot.{kind}.{i}', *a, **k)
    for i, (f, hz, n) in enumerate([('idle', 10.9, 26), ('low', 21.3, 40), ('mid', 26.7, 56), ('high', 36.2, 72), ('pull-high', 44.1, 60)]):
        e('bike', i, H + f + '.mp3', 0, 9, hz, 1, ONE, n, stored=25)
    # 125 with a worn silencer: duller on top, a hollow note in the middle
    worn = ((330, .7, 5), (6000, 1, -5))
    e('cub', 0, H + 'idle.mp3', 0, 9, 10.9, 1, ONE, 24, stored=25, eq=((240, .6, 5), (900, .7, 3), (6000, 1, -6)))
    e('cub', 1, H + 'low.mp3', 0, 9, 21.3, 1, ONE, 40, stored=25, eq=worn)
    e('cub', 2, 'honk:scooter-honda.mp3', 0, 9, 35, 1, ONE, 60, stored=25, eq=worn)
    e('cub', 3, H + 'pull-low.mp3', 0, 9, 40, 1, ONE, 60, stored=25, eq=worn)
    # tuk-tuk: one recorded on board in Thailand turning over slowly, two-strokes above it
    e('tuk', 0, 'molen:vehicle/engine-tuktuk.mp3', 4, 7.5, 22.5, 2, 60, 18, eq=((60, .8, -8), (500, 1.2, 6), (2500, 1.2, 3)), hp=45, reach=.2)
    e('tuk', 1, 'honk:scooter-vespa.mp3', 0, 9, 54, 1, 60, 48, stored=25, eq=((900, 1, 7), (3000, 1.2, 8)))
    e('tuk', 2, 'honk:scooter-kinetic.mp3', 0, 9, 63, 1, 60, 84, stored=25, eq=((500, .8, 4),))
    # diesels: a van at its exhaust, a car at work, a bus pulling away
    B = 'molen:street/bus-pull-away.mp3'
    e('truck', 0, 'molen:vehicle/engine-diesel.mp3', 6, 9, 30.3, 4, FOUR, 16, eq=((1500, 1.3, 6),))
    e('truck', 1, 'esc:5-243773-B-44.wav', .1, 4.8, 46.5, 4, FOUR, 22, eq=((90, .8, 4),))
    e('truck', 2, B, 3.75, 1.1, 62, 4, FOUR, 11, reach=.15)
    e('truck', 3, B, 6.1, 1.2, 88, 4, FOUR, 18, reach=.1)
    e('truck', 4, B, 10.7, 1.4, 118, 4, FOUR, 28, reach=.1)
    e('bus', 0, 'molen:vehicle/engine-diesel-heavy.mp3', 1, 10, 28.3, 4, FOUR, 18, eq=((130, .8, 5),))
    rattle = ((260, .6, 5), (5000, 1, -4))
    e('bus', 1, B, 3.75, 1.1, 62, 4, FOUR, 11, eq=rattle, reach=.15)
    e('bus', 2, B, 6.1, 1.2, 88, 4, FOUR, 18, eq=rattle, reach=.1)
    e('bus', 3, B, 10.7, 1.4, 118, 4, FOUR, 28, eq=rattle, reach=.1)
    # long-tail: recorded on board of one on a canal in Bangkok, at 2770 turns. The other speeds are the same boat with its
    # strokes closer or farther apart; a car's tailpipe fills in the slow end and an outboard the water at the fast end
    pipe, r0 = engine('pipe', 'esc:2-106015-A-44.wav', .1, 4.8, 43.5, 4, FOUR, 20)
    outb, r1 = engine('outb', 'molen:boat/outboard.mp3', 3, 7, 49.3, 1, 120, 44, eq=((400, 1.2, 5),))
    tail, r2 = engine('tail', 'tow:engOff.m4a', .15, 4, 46.1, 2, 60, 66, reach=.06)
    TAIL = [1300, 1900, round(r2), 4000]
    for i, (r, (gp, go)) in enumerate(zip(TAIL, [(.5, 0), (.25, 0), (0, 0), (0, .3)])):
        parts = [(x, len(x) * own / r, g) for x, own, g in ((hull(tail, r / r2), r2, 1), (pipe, r0, gp), (outb, r1, go)) if g]
        # whole rounds of each recording that come closest to the same length
        fits = [(max(abs(k * p[1] / n - 1) for k, p in zip(ks, parts)), n, ks)
                for ks in ([(a, c) for a in range(1, 6) for c in range(1, 6)] if len(parts) > 1 else [(1,)])
                for n in [np.mean([k * p[1] for k, p in zip(ks, parts)])] if 1.1 * SR < n < 6.6 * SR]
        off, n, ks = min(fits)
        n = int(round(n))
        y = np.zeros(n)
        for (x, _, g), rounds in zip(parts, ks):
            fine = np.fft.irfft(np.fft.rfft(x), len(x) * 4) * 4
            k = (np.arange(n) * len(x) * rounds / n) % len(x)
            z = np.interp(k * 4, np.arange(len(x) * 4 + 1), np.append(fine, fine[0]))
            y += g * z * .17 / np.sqrt((z ** 2).mean())
        BANK[f'mot.tail.{i}'] = (loud(y, to=EAR['tail']), 72)
        INFO[f'mot.tail.{i}'] = [r, r]
        print(f'mot.tail.{i}     {r} rpm, {n / SR:.2f} s, recordings bent by {off * 100:.1f}%')
    shot('horn.truck', 'molen:street/horn-car-1.mp3', 0, .7)
    shot('horn.bus', 'molen:street/horn-car-2.mp3', 0, .78)
    shot('horn.tuk', 'molen:street/horn-car-3.mp3', 0, .5)
    shot('horn.bike', 'molen:street/horn-scooter-1.mp3', 0, .62)
    shot('horn.cub', 'molen:street/horn-scooter-2.mp3', 0, .6)
    shot('kick', 'honk:engine-start.mp3', 0, 2.2, 60, .4)
    x = flat(flt(raw('molen:boat/wash.mp3'), 'high', 120)[int(2 * SR):int(12 * SR)], .5)
    BANK['mot.wash'] = (loud(ring(x, SR * .5, 14, 1.5)[0], .14), 56)

    blob, idx = b'', {}
    for k, (y, kbps) in BANK.items():
        z = y
        if k.startswith('mot.'):
            n = int(EDGE * SR)
            z = np.concatenate([y[-n:], y, y[:n]])
        p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-abr', '1', '-b:a', f'{kbps}k', '-compression_level', '0', '-map_metadata', '-1', '-f', 'mp3', '-'],
                           input=np.clip(z, -1, 1).astype(np.float32).tobytes(), capture_output=True)
        assert p.stdout, p.stderr
        # length to six digits: the ring has to close to the sample
        idx[k] = [len(blob), len(p.stdout), round(len(y) / SR, 6), 0 if k.startswith('mot.') else 1] + INFO.get(k, [])
        blob += p.stdout
        if len(sys.argv) > 2:
            os.makedirs(sys.argv[2], exist_ok=True)
            import wave
            w = wave.open(f'{sys.argv[2]}/{k}.wav', 'wb')
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
            w.writeframes((np.clip(np.tile(y, max(1, int(4 * SR / len(y)))) if k.startswith('mot.') else y, -1, 1) * 32767).astype('<i2').tobytes())
    open(f'{OUT}/snd-mot.bin', 'wb').write(blob)
    j = json.load(open(f'{OUT}/snd.json'))
    j['mot'] = {'size': len(blob), 'clips': idx}
    old = j['v'].split('.')[0]
    j['v'] = old + '.' + hashlib.sha1(blob).hexdigest()[:6]
    json.dump(j, open(f'{OUT}/snd.json', 'w'), separators=(',', ':'))
    print(len(blob), 'bytes')
