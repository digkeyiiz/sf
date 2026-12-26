"""Repaints only the cloth of public/assets/br/avatar.jpg with deeper, denser folds; faces and shoes stay as they are.
   python3 tools/br-bake/cloth_folds.py <avatar.jpg to start from> <out.jpg>"""
import sys
import numpy as np
from PIL import Image
from avatar_paint import N, folds, put, ss

src, out = sys.argv[1:3]
sheet = np.asarray(Image.open(src).convert('RGB')).astype(float) / 255
bell = lambda v, c, w: np.exp(-((v - c) / w) ** 2)
UP = np.pi / 2 - .06  # folds that run along the limb instead of round it


def ring(h, w, a, b):
    s = (np.linspace(0, 1, h) - a) * b
    return s[:, None] * np.ones((1, w)), (np.linspace(0, 1, w, endpoint=False)[None] - .5) * 2 * np.pi * np.ones((h, 1))


h, w = 512, 230
# sleeve: pulled from the shoulder, crushed in the bend, gathered over the cuff
s, th = ring(h, w, .05, 1.1)
el = bell(s, .5, .13)
inn = .5 + .5 * np.cos(th - np.pi)
H = folds(h, w, [
    (3.6 * el * (.35 + .65 * inn) + 3.0 * bell(s, .92, .10) + .9 * ss(.1, .3, s), 34, .12),
    (2.6 * bell(s, .20, .15) + 1.6 * el + .6, 42, .62),
    (2.4 * bell(s, .30, .16) + 1.5 * bell(s, .72, .12) + .5, 40, -.6),
    (.9 * (1 - el) * (1 - bell(s, .92, .1)), 46, UP)], 3)
put(sheet, 'arm', H, (1.4, 1.35))
# leg: whiskers from the crotch, bags at the knee, a stack on the shoe
s, th = ring(h, w, .08, 1.12)
kn = bell(s, .5, .10)
H = folds(h, w, [
    (3.9 * kn + 4.2 * bell(s, .86, .12) + .8 * ss(.05, .3, s), 31, .08),
    (3.6 * bell(s, .06, .14) + 2.0 * bell(s, .36, .11) + .7, 40, .75),
    (3.4 * bell(s, .08, .13) + 2.0 * bell(s, .66, .11) + .6, 38, -.72),
    (1.3 * bell(s, .28, .16) + 1.1 * bell(s, .68, .12), 44, UP)], 21)
seam = np.ones_like(s)
for a in (0, np.pi):
    d = np.abs((th - a + np.pi) % (2 * np.pi) - np.pi) * 83
    H -= 1.1 * np.exp(-(d / 2.2) ** 2)
    seam *= 1 - .25 * np.exp(-(d / 2.2) ** 2)
put(sheet, 'leg', H, (2.0, 1.95), seam)
# trunk: drag lines from the armpits, long hanging folds, cloth bagging over the belt
h, w = 512, 457
y = .93 + .65 * np.linspace(0, 1, h)[:, None] * np.ones((1, w))
th = ring(h, w, 0, 1)[1]
side = bell(np.abs(th), np.pi / 2, .5)
waist = bell(y, 1.12, .075)
pit = bell(y, 1.33, .09) * bell(np.abs(th), 1.25, .55)
left, right = (th < 0) * 1., (th >= 0) * 1.
hang = bell(y, 1.20, .10)
H = folds(h, w, [
    (3.6 * waist * (.6 + .5 * side) + .7, 38, .05),
    (3.8 * pit * right + 2.0 * hang * side * left + 1.3 * bell(y, 1.24, .07) * left + .4, 46, .72),
    (3.8 * pit * left + 2.0 * hang * side * right + 1.3 * bell(y, 1.24, .07) * right + .4, 46, -.72),
    (1.9 * hang + .4, 52, UP)], 40)
d = np.abs(np.abs(th) - np.pi / 2) * 160
H -= 1.0 * np.exp(-(d / 2.4) ** 2) * (y < 1.34)
put(sheet, 'torso', H, (2.3, 1.3), 1 - .2 * np.exp(-(d / 2.4) ** 2) * (y < 1.34))
assert sheet.shape == (N, N, 3)
Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype(np.uint8)).save(out, quality=92, subsampling=0)
