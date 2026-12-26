"""Half-size copies of the big texture strips for the low and medium tiers (a third of the download, a quarter of the memory).
Run after bake_tex.py or run.cjs changed any of the originals:  python3 tools/br-bake/half.py"""
import os
import cv2
import numpy as np

D = os.path.join(os.path.dirname(__file__), '../../public/assets/br/')
for name, layers, normal, q in [('terrain_color', 7, 0, 86), ('terrain_normal', 7, 1, 88), ('struct_color', 8, 0, 86), ('struct_normal', 8, 1, 88), ('imp_color', 1, 0, 88), ('imp_normal', 1, 0, 88)]:
    src = cv2.imread(D + name + '.jpg').astype(np.float32)
    h = src.shape[0] // layers
    out = []
    for i in range(layers):  # one layer at a time, so neighbours never bleed into each other
        t = cv2.resize(src[i * h:(i + 1) * h], (src.shape[1] // 2, h // 2), interpolation=cv2.INTER_AREA)
        if normal:  # averaging shortens the tilt a little; give it back
            t[..., 1:] = 127.5 + (t[..., 1:] - 127.5) * 1.12
        out.append(t)
    cv2.imwrite(D + name + '_s.jpg', np.vstack(out).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, q])
    print(name, os.path.getsize(D + name + '.jpg'), '->', os.path.getsize(D + name + '_s.jpg'))
