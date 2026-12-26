"""Textures of the game as plain linear numbers for paint.c:  python3 tools/br-map/prep.py /tmp/map"""
import sys
import numpy as np
from PIL import Image
out, src = sys.argv[1], sys.argv[0].rsplit('/', 3)[0] + '/public/assets/br/'
lin = lambda a: np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
rgb = lambda f: np.asarray(Image.open(src + f).convert('RGB'), np.float32) / 255
def put(name, c, a=None):
    o = np.ones(c.shape[:2] + (4,), np.float32)
    o[..., :3] = c
    if a is not None:
        o[..., 3] = a
    o.tofile(f'{out}/{name}')
put('terrain.f32', lin(rgb('terrain_color.jpg')))
s = lin(rgb('struct_color.jpg')).reshape(8, 1024, 1024, 3)[:, ::-1]
put('struct.f32', s.reshape(8192, 1024, 3))
put('veg.f32', lin(rgb('veg_color.jpg')), rgb('veg_alpha.jpg')[..., 0])
(np.fromfile(f'{out}/noise.u8', np.uint8).astype(np.float32) / 255).tofile(f'{out}/noise.f32')
