"""Frame strips of stick figures from tools/gait/moves.ts: python3 draw.py moves.json out.png"""
import json, sys
from PIL import Image, ImageDraw
D = json.load(open(sys.argv[1]))
S = 120; W = 1700; H = int(2.3 * S)
im = Image.new('RGB', (W, H * len(D)), '#f4f1ea'); d = ImageDraw.Draw(im)
COL = ['#222', '#b5562a', '#2a6fb5', '#d07a45', '#4a94dd']
for r, c in enumerate(D):
    fr = [f for f in c['frames'] if f['t'] >= c['from'] - 1e-6]
    n = max(1, round(c['every'] / (fr[1]['t'] - fr[0]['t'])))
    fr = fr[::n]
    y0 = H * (r + 1) - 40
    d.text((8, H * r + 6), c['name'], fill='#000')
    step = min(130, (W - 120) / len(fr))
    for i, f in enumerate(fr):
        ox = 80 + i * step
        P = lambda p: (ox + (-(p[2] - f['z'])) * S, y0 - (p[1] - f['y']) * S)
        g = [P((0, q[1], q[0])) for q in c['land'] if abs(q[0] - f['z']) < 0.45]
        d.line(g, fill='#999', width=1)
        for k in (4, 2, 0, 1, 3):
            d.line([P(p) for p in f['b'][k]], fill=COL[k], width=4 if k in (0, 3, 4) else 3, joint='curve')
        h = P(f['b'][0][-1]); d.ellipse((h[0]-9, h[1]-6, h[0]+9, h[1]+16), outline='#222', width=2)
im.save(sys.argv[2])
