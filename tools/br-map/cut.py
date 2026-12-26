"""Cuts aerial.png into what the game loads:  python3 tools/br-map/cut.py /tmp/map
public/assets/br-map/0.webp is the whole island at a metre a pixel; 1-x-y and 2-x-y are 4 x 4 and 8 x 8 closer pieces."""
import hashlib, pathlib, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
root = pathlib.Path(__file__).resolve().parents[2]
out = root / 'public/assets/br-map'
out.mkdir(parents=True, exist_ok=True)
for f in out.glob('*.webp'):
    f.unlink()
im = Image.open(f'{sys.argv[1]}/aerial.png').convert('RGB')
N = im.width
a = np.asarray(im)
# the open sea runs out into one even colour, so the map has no edge
sea = np.median(a[: N // 64].reshape(-1, 3), 0)
r = np.minimum(np.arange(N), N - 1 - np.arange(N)) / N * 2048
t = np.clip(r / 70, 0, 1).astype(np.float32)
t = t * t * (3 - 2 * t)
def row(q):
    s = slice(q * N // 8, (q + 1) * N // 8)
    k = np.minimum(t[s][:, None], t[None])[..., None]
    return (sea + (a[s] - sea) * k + .5).astype(np.uint8)
with ThreadPoolExecutor(4) as p:
    im = Image.fromarray(np.concatenate(list(p.map(row, range(8)))))
    jobs = [('0', im.resize((2048, 2048), Image.LANCZOS), None)]
    for lv, S in ((1, 4096), (2, 8192)):
        j = im if S == N else im.resize((S, S), Image.LANCZOS)
        n = S // 1024
        jobs += [(f'{lv}-{x}-{y}', j, (x * 1024, y * 1024, x * 1024 + 1024, y * 1024 + 1024)) for y in range(n) for x in range(n)]
    def save(job):
        name, j, box = job
        (j.crop(box) if box else j).save(out / f'{name}.webp', 'WEBP', quality=80 if name == '0' else 76, method=5)
    list(p.map(save, jobs))
h = hashlib.md5()
for f in sorted(out.glob('*.webp')):
    h.update(f.read_bytes())
(root / 'src/br/client/mapFiles.ts').write_text(f"// written by tools/br-map/cut.py\nexport const MAP_V = '{h.hexdigest()[:8]}';\nexport const MAP_SEA = '#{int(sea[0]):02x}{int(sea[1]):02x}{int(sea[2]):02x}';\n")
print(sum(f.stat().st_size for f in out.glob('*.webp')) // 1024, 'KB')
