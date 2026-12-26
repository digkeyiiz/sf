"""All eight wall, roof and floor materials, drawn from noise and geometry only (no photographs, nothing to license).
   python3 tools/br-bake/struct_tex.py          writes struct_color.jpg, struct_normal.jpg and their half-size copies
Order: plaster, concrete, brick, boards, roof tile, corrugated steel, floor tile, painted metal. The image is stored with
its top edge up the wall. Blue and green of the normal picture are the slopes, red is the height."""
import os
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

O = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/br/')
S = 1024
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
# the rooms and streets were lit for these averages (0 to 1): the new pictures keep them
MEAN = [(.779, .763, .722), (.582, .578, .558), (.600, .425, .335), (.445, .351, .265), (.738, .702, .668), (.658, .647, .644), (.750, .724, .686), (.796, .792, .790)]


def noise(seed, beta=2.0, ax=1.0, ay=1.0, lo=0, hi=1e9):
    f = np.fft.fft2(np.random.default_rng(seed).standard_normal((S, S)))
    k1 = np.fft.fftfreq(S) * S
    k = np.sqrt((k1[None] * ax) ** 2 + (k1[:, None] * ay) ** 2)
    k[0, 0] = 1
    g = k ** (-beta / 2) * (k >= lo) * (k <= hi)
    g[0, 0] = 0
    n = np.real(np.fft.ifft2(f * g))
    return ((n - n.mean()) / n.std()).astype(np.float32)


blur = lambda a, s: gaussian_filter(a.astype(np.float32), s, mode='wrap')
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
near = lambda a, period: np.abs((a + period / 2) % period - period / 2)
rgb = lambda *c: np.array(c, np.float32)


def bump(h, strength, soft=.7):
    h = blur(h, soft)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    l = 1 / np.sqrt(dx * dx + dy * dy + 1)
    return np.dstack([np.clip(h, 0, 1), dy * l * .5 + .5, -dx * l * .5 + .5])


def cracks(seed, n, R):
    """thin wandering lines, 0 to 1"""
    m = np.zeros((S, S), np.float32)
    for _ in range(n):
        x, y, a = R.uniform(0, S), R.uniform(0, S), R.uniform(0, 2 * np.pi)
        w, a0 = R.uniform(.5, 1), a
        for i in range(int(R.uniform(60, 260))):
            a += R.normal(0, .16) - .05 * np.sin(a - a0)
            x, y = x + np.cos(a), y + np.sin(a)
            m[int(y) % S, int(x) % S] = w * min(1, (i + 1) / 20)
    return np.clip(blur(m, .6) * 2.6, 0, 1)


def plaster():
    R = np.random.default_rng(101)
    sweep = noise(1, 1.7, ax=.35, ay=1, lo=5, hi=120) * step(-.6, .6, noise(2, 2.2, hi=9)) + noise(3, 1.7, ax=1, ay=.4, lo=5, hi=120) * step(.6, -.6, noise(2, 2.2, hi=9))
    grain, big = noise(4, .5, lo=120), noise(5, 2.8, hi=10)
    pits = np.clip(noise(6, .9, lo=40) - 2.3, 0, 1)
    cr = cracks(7, 5, R)
    a = rgb(.80, .785, .745) * (1 + .018 * sweep + .016 * grain + .02 * big)[..., None]
    a *= (1 - .35 * pits - .42 * cr)[..., None]
    h = .6 + .05 * sweep + .02 * grain - .16 * pits - .25 * cr
    return a, bump(h, 2.6)


def concrete():
    R = np.random.default_rng(102)
    grain, mid, big = noise(11, .6, lo=90), noise(12, 1.7, lo=8, hi=160), noise(13, 2.6, hi=14)
    boards = noise(14, 1.2, ax=.03, ay=1, lo=10, hi=200)
    run = np.clip(noise(15, 1.8, ax=1, ay=.06, lo=4, hi=90) - .7, 0, 2) * step(-.5, 1.0, noise(16, 2.4, hi=7))
    pit = np.zeros((S, S), np.float32)
    for _ in range(420):
        x, y, r = R.uniform(0, S), R.uniform(0, S), R.uniform(.7, 1) ** 6 * 4.5
        X, Y = near(xx - x, S), near(yy - y, S)
        pit = np.maximum(pit, np.clip((r - np.hypot(X, Y)) / 1.4, 0, 1)) if r > .8 else pit
    joint = np.minimum(near(xx, S / 2), near(yy, S / 2))
    j = np.clip(1 - joint / 2.6, 0, 1)
    lip = np.exp(-((joint - 5) / 3) ** 2)
    hole = np.zeros((S, S), np.float32)
    for x in (.125, .375, .625, .875):
        for y in (.125, .375, .625, .875):
            hole = np.maximum(hole, np.clip((6.5 - np.hypot(xx - x * S, yy - y * S)) / 1.6, 0, 1))
    panel = R.normal(0, .02, (2, 2))[(yy // 512).astype(int), (xx // 512).astype(int)]
    v = .58 + .026 * grain + .024 * mid + .035 * big + .010 * boards + panel - .075 * run + .02 * lip
    a = np.dstack([v * 1.005, v, v * .965]) * (1 - .55 * pit - .62 * j - .6 * hole)[..., None]
    h = .7 + .018 * grain + .02 * mid + .012 * boards - .35 * pit - .55 * j - .5 * hole
    return a, bump(h, 3.2)


def brick():
    rows, cols = 24, 8
    R = np.random.default_rng(103)
    w1, w2 = noise(21, 1.8, lo=6, hi=120), noise(22, 1.8, lo=6, hi=120)
    v = (yy + w1 * 1.1) / S * rows
    r = np.floor(v).astype(int) % rows
    lay = R.normal(0, .035, (rows, cols))
    u = (xx + w2 * 1.2) / S * cols + .5 * (r % 2) + R.uniform(-.03, .03, rows)[r]
    c = np.floor(u).astype(int) % cols
    fu, fv = u % 1, v % 1 + lay[r, c] * (u % 1 - .5) * 2
    bw, bh = S / cols, S / rows
    # rounded box: distance inside the brick, pixels
    qx, qy = np.abs(fu - .5) * bw - (bw / 2 - 7.5), np.abs(fv - .5) * bh - (bh / 2 - 7.5)
    d = 5.0 - (np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0)) 
    d -= np.clip(noise(23, 1.3, lo=18) - .9, 0, 3) * 2.6 + R.uniform(0, 1.4, (rows, cols))[r, c]
    face = np.clip(d / 1.8, 0, 1)
    fine, mid, big = noise(24, .5, lo=80), noise(25, 1.5, lo=14, hi=200), noise(26, 2.6, hi=8)
    tone, hue = R.normal(0, 1, (rows, cols))[r, c], R.normal(0, 1, (rows, cols))[r, c]
    burnt = R.random((rows, cols))[r, c]
    col = rgb(.62, .345, .245) * (1 + .085 * tone[..., None]) + np.dstack([.012 * hue, .024 * hue, .022 * hue])
    col = np.where((burnt < .05)[..., None], col * rgb(.72, .70, .74), col)
    col = np.where((burnt > .90)[..., None], col * .55 + rgb(.70, .50, .38) * .5, col)
    drag = noise(27, 1.0, ax=.12, ay=1, lo=20)  # wire-cut faces have fine lines along them
    col = col * (1 + .05 * fine + .055 * mid + .025 * drag + .03 * big)[..., None]
    hole = np.clip(noise(28, .8, lo=60) - 2.2, 0, 1)
    col = col * (1 - .5 * hole)[..., None]
    lime = step(.9, 2.4, noise(29, 1.7, lo=5, hi=120) + .5 * noise(30, 2.4, hi=7))[..., None]
    col = col * (1 - .38 * lime) + rgb(.74, .70, .64) * .38 * lime
    mv = .60 + .035 * fine + .04 * mid + .03 * big
    mortar = np.dstack([mv * 1.03, mv * .985, mv * .90]) * (.60 + .40 * np.clip(-d / 3.0, 0, 1))[..., None]
    a = mortar * (1 - face[..., None]) + col * face[..., None]
    h = face * (.70 + .06 * tone * .6 + .03 * fine + .03 * mid + .02 * drag - .15 * hole) + (1 - face) * (.26 + .03 * fine)
    a *= (.80 + .20 * np.clip(blur(h, .8) - blur(h, 7) + .95, 0, 1.15))[..., None]
    return a, bump(h, 5.0)


def boards():
    R = np.random.default_rng(104)
    n = 8
    row = np.floor(yy / S * n).astype(int)
    cut = np.array([.93, .58, .90, .61, .95, .55, .92, .60])
    x = xx / S
    brd = row * 2 + (x > cut[row])
    v = (yy / S * n) % 1
    a = np.zeros((S, S, 3), np.float32)
    h = np.zeros((S, S), np.float32)
    bend = noise(41, 2.6, ax=1.0, ay=.10, lo=1, hi=10)
    for b in range(n * 2):
        m = brd == b
        # years run almost straight along a sawn board; only now and then a flame in the middle of it
        q = (v - R.uniform(-.8, 1.8)) * R.uniform(5, 11) + bend * R.uniform(.10, .34)
        flame = R.random() < .3
        if flame:
            q = np.hypot((v - .5 + .06 * bend) * R.uniform(5, 8), ((x - R.uniform(0, 1) + .5) % 1 - .5) * R.uniform(3, 5)) * 1.5
        for _ in range(R.poisson(.45)):
            kx, ky, ks = R.uniform(0, 1), (b // 2 + R.uniform(.2, .8)) * S / n, R.uniform(5, 10)
            e = np.sqrt((near(xx - kx * S, S) / 2.6) ** 2 + (yy - ky) ** 2 + 4) / ks
            q = q + 1.6 * np.exp(-e)
        year = q % 1
        late = step(.35, .92, year) * step(1.0, .93, year)
        tone = R.normal(0, 1)
        base = rgb(.475, .365, .270) * (1 + .13 * tone) + rgb(.02, 0, -.012) * R.normal(0, 1)
        a[m] = (base * (1 - .20 * late)[..., None])[m]
        h[m] = (.72 + .02 * tone - .035 * late)[m]
    fibre, pore = noise(42, .9, ax=.03, ay=1.0, lo=12), np.clip(noise(43, .6, ax=.05, ay=1.0, lo=70) - 1.2, 0, 2)
    wear = noise(44, 2.4, hi=18)
    a *= (1 + .045 * fibre - .16 * pore + .06 * wear)[..., None]
    grey = step(.4, 1.9, noise(45, 1.8, ax=.4, lo=3, hi=60))[..., None] * .30
    a = a * (1 - grey) + (a.mean(2, keepdims=True) * rgb(1.10, 1.06, 1.0)) * grey
    split = np.clip(noise(46, .8, ax=.02, ay=1, lo=40) - 2.7, 0, .8)
    a *= (1 - .8 * split)[..., None]
    ends = np.where(x > cut[row], np.minimum(x - cut[row], 1 - x), np.minimum(cut[row] - x, x)) * S
    gap = np.minimum(np.minimum(v, 1 - v) * S / n, ends)
    g = np.clip((gap - .6) / 1.9, 0, 1)
    a *= (.22 + .78 * g)[..., None] * (1 - .10 * np.exp(-gap / 5))[..., None]
    for b in range(n):
        for ex in (cut[b] - .014, cut[b] + .014, .014, .986):
            for ey in (.22, .78):
                rr = np.hypot(xx - ex * S, yy - (b + ey) * S / n)
                a *= (1 - .62 * np.clip(3.0 - rr, 0, 1) - .16 * np.exp(-(rr / 6) ** 2))[..., None]
                h -= .12 * np.clip(3.0 - rr, 0, 1)
    h = h * (.35 + .65 * g) - .03 * pore - .2 * split + .012 * fibre
    return a, bump(h, 3.0)


def roof():
    """Double-roll concrete tiles, the roof of half the houses in Thailand: 8 courses, 8 tiles across, two rolls each."""
    R = np.random.default_rng(105)
    n, m = 8, 8
    v = yy / S * n
    r = np.floor(v).astype(int) % n
    fv = v % 1  # 0 at the upper end of a course, 1 at its lower edge
    u = xx / S * m + R.normal(0, .012, n)[r]
    c = np.floor(u).astype(int) % m
    f = (u * 2) % 1
    roll = np.where(f < .56, np.maximum(np.sin(np.pi * np.minimum(f, .56) / .56), 0) ** .8, 0)
    lap = np.exp(-((f - .985) / .02) ** 2) * ((u % 1) > .5)
    fine, mid, big = noise(51, .5, lo=90), noise(52, 1.6, lo=10, hi=200), noise(53, 2.4, hi=9)
    lift = R.uniform(-.5, .5, (n, m))[r, c]
    edge = step(.955, .985, fv)  # the nose of the tile, rounded off
    sh = np.exp(-fv / (.040 + .035 * roll))  # and its shadow on the course below
    tone = R.normal(0, 1, (n, m))[r, c]
    val = .74 * (1 + .055 * tone + .035 * fine + .035 * mid + .05 * big)
    # lichen and soot settle in the pans and run down from the noses
    soil = step(.2, 1.9, noise(54, 1.6, ax=1, ay=.35, lo=4, hi=140) + .9 * (1 - roll) - .4)
    a = np.dstack([val * 1.02, val * .985, val * .95])
    a = a * (1 - .30 * soil[..., None]) + rgb(.40, .39, .33) * .30 * soil[..., None]
    moss = step(1.5, 2.6, noise(55, 1.4, lo=12) + .5 * noise(56, 2.2, hi=7))[..., None]
    a = a * (1 - .5 * moss) + rgb(.62, .63, .52) * .5 * moss
    a *= (1 - .74 * sh)[..., None] * (1 - .35 * edge)[..., None] * (1 - .45 * lap)[..., None] * (.86 + .16 * roll)[..., None]
    h = .20 + .46 * roll + .22 * fv + .03 * lift - .30 * edge - .12 * lap + .010 * fine + .008 * mid
    return a, bump(h, 7.0, .9)


def steel():
    R = np.random.default_rng(106)
    waves = 16
    p = xx / S * waves
    w = .5 + .5 * np.cos(2 * np.pi * p)
    fine, mid, big = noise(61, .5, lo=90), noise(62, 1.7, lo=8, hi=160), noise(63, 2.4, hi=8)
    run = noise(64, 1.4, ax=1, ay=.05, lo=8, hi=200)
    lap = near(yy - .02 * S, S)  # one sheet ends, the next begins
    side = near(xx - S * (.5 / waves), S / 2)
    val = .665 * (1 + .012 * fine + .02 * mid + .04 * big + .03 * run)
    a = np.dstack([val, val * 1.0, val * 1.0])
    nails = np.zeros((S, S), np.float32)
    bleed = np.zeros((S, S), np.float32)
    for y in (.06, .53):
        for k in range(0, waves, 2):
            x = (k / waves) * S
            rr = np.hypot(near(xx - x, S), yy - y * S)
            nails = np.maximum(nails, np.clip(5.2 - rr, 0, 1))
            dn = (yy - y * S) % S
            bleed = np.maximum(bleed, np.exp(-(near(xx - x, S) / (2.6 + dn * .012)) ** 2) * np.exp(-dn / R.uniform(30, 190)) * R.uniform(.2, 1))
    rust = step(1.25, 2.3, noise(65, 1.5, ax=1, ay=.45, lo=5, hi=260) + .9 * np.exp(-lap / 26) + .5 * noise(66, 2.4, hi=7)) 
    rust = np.clip(rust + .75 * bleed * (.7 + .3 * mid), 0, 1)
    deep = step(.5, 1, rust) * step(-.4, 1.2, noise(67, 1.1, lo=20))
    rc = rgb(.50, .285, .165) * (1 + .13 * fine + .1 * mid)[..., None] * (1 - .42 * deep)[..., None]
    a = a * (1 - rust[..., None]) + rc * rust[..., None]
    a *= (.80 + .22 * w)[..., None]
    seam = np.exp(-((lap - 1) / 2.0) ** 2) * .55 + np.exp(-(side / 1.6) ** 2) * .4
    a *= (1 - seam)[..., None] * (1 - .45 * nails)[..., None]
    h = .12 + .74 * w + .05 * nails - .05 * seam + .012 * fine * rust - .015 * mid
    return a, bump(h, 10.0, .8)


def floor():
    R = np.random.default_rng(107)
    n = 8
    t = S / n
    c, r = (xx // t).astype(int), (yy // t).astype(int)
    d = np.minimum(np.minimum(xx % t, t - xx % t), np.minimum(yy % t, t - yy % t))
    fine, mid, big = noise(71, .5, lo=90), noise(72, 1.8, lo=9, hi=160), noise(73, 2.4, hi=7)
    vein = np.exp(-(np.abs(noise(74, 2.0, lo=4, hi=50)) / .10) ** 2) * step(-.2, 1.4, noise(75, 2.2, hi=16))
    tone = R.normal(0, 1, (n, n))[r, c]
    # every tile takes its cloud from another place of the sheet, so the pattern stops at the joints
    ox, oy = R.integers(0, S, (n, n))[r, c], R.integers(0, S, (n, n))[r, c]
    pick = lambda q: q[(yy.astype(int) + oy) % S, (xx.astype(int) + ox) % S]
    val = .775 * (1 + .014 * tone + .012 * fine + .030 * pick(mid) + .02 * big - .055 * pick(vein))
    a = np.dstack([val * 1.02, val * .985, val * .925])
    chip = np.clip(noise(76, 1.2, lo=30) - 2.4, 0, 1) * np.exp(-d / 6)
    g = np.clip((d - 1.7 - 4 * chip) / 1.3, 0, 1)
    gv = .47 + .04 * mid + .06 * big + .03 * fine
    grout = np.dstack([gv * 1.03, gv * .98, gv * .90])
    a = grout * (1 - g[..., None]) + a * g[..., None]
    grime = step(.6, 2.2, noise(77, 1.8, lo=3, hi=90) + .5 * np.exp(-d / 9))
    a *= (1 - .13 * grime)[..., None]
    h = .45 + .47 * g * (1 - np.exp(-np.maximum(d - 2, 0) / 1.6) * .35) + .004 * fine
    return a, bump(h, 2.6)


def metal():
    R = np.random.default_rng(108)
    fine, mid, big = noise(81, .5, lo=110), noise(82, 1.8, lo=6, hi=90), noise(83, 2.4, hi=7)
    peel = noise(84, 1.0, lo=30, hi=160)
    val = .815 * (1 + .010 * fine + .014 * mid + .022 * big)
    a = np.dstack([val, val, val * .995])
    scr = np.zeros((S, S), np.float32)
    for _ in range(34):
        x, y, an, L = R.uniform(0, S), R.uniform(0, S), R.normal(0, .5) + (np.pi / 2) * (R.random() < .4), R.uniform(20, 130)
        for i in range(int(L)):
            scr[int(y + np.sin(an) * i) % S, int(x + np.cos(an) * i) % S] = R.uniform(.4, 1)
    scr = np.clip(blur(scr, .55) * 2, 0, 1)
    f = noise(85, 1.35, lo=9) + .6 * noise(86, 2.4, hi=7)
    chip = step(2.35, 2.5, f)
    halo = step(1.75, 2.45, f)
    a *= (1 - .10 * scr)[..., None]
    a = a * (1 - .30 * halo[..., None]) + rgb(.62, .50, .38) * .30 * halo[..., None]
    a = a * (1 - chip[..., None]) + (rgb(.34, .215, .14) * (1 + .15 * fine)[..., None]) * chip[..., None]
    h = .72 - .16 * chip - .05 * scr + .008 * peel + .006 * mid
    return a, bump(h, 2.4)


def one(i):
    a, n = [plaster, concrete, brick, boards, roof, steel, floor, metal][i]()
    a = np.clip(a, 0, None)
    for _ in range(3):
        a = np.clip(a * (rgb(*MEAN[i]) / np.clip(a, 0, 1).mean((0, 1))), 0, 1)
    return (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), (np.clip(n, 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == '__main__':
    with ProcessPoolExecutor() as ex:
        out = list(ex.map(one, range(8)))
    for k, (name, q, qs) in enumerate((('struct_color', 86, 86), ('struct_normal', 88, 88))):
        full = [o[k] for o in out]
        Image.fromarray(np.vstack(full)).save(f'{O}/{name}.jpg', quality=q)
        half = []
        for t in full:
            h = t.reshape(S // 2, 2, S // 2, 2, 3).astype(np.float32).mean((1, 3))
            if k:  # averaging shortens the tilt a little; give it back
                h[..., 1:] = 127.5 + (h[..., 1:] - 127.5) * 1.12
            half.append(h.clip(0, 255).astype(np.uint8))
        Image.fromarray(np.vstack(half)).save(f'{O}/{name}_s.jpg', quality=qs)
        print(name, os.path.getsize(f'{O}/{name}.jpg'), os.path.getsize(f'{O}/{name}_s.jpg'))
