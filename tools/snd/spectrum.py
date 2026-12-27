"""Share of energy per band of WAV files, to hold a computed engine against a recorded one: python3 spectrum.py *.wav"""
import sys, wave
import numpy as np
from scipy.signal import welch
B = [(20, 80), (80, 160), (160, 320), (320, 640), (640, 1250), (1250, 2500), (2500, 5000), (5000, 12000)]
print(' ' * 14 + 'centroid', ' '.join('%5d' % a for a, _ in B))
for f in sys.argv[1:]:
    w = wave.open(f)
    f_, p = welch(np.frombuffer(w.readframes(-1), np.int16) / 32768, w.getframerate(), nperseg=8192)
    p /= p.sum()
    print(f.split('/')[-1][:-4].ljust(14), '%7.0f' % (f_ * p).sum(), ' '.join('%5.1f' % (10 * np.log10(p[(f_ >= a) & (f_ < z)].sum() + 1e-9)) for a, z in B))
