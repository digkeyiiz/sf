import sys, numpy as np
from PIL import Image
a = np.fromfile(sys.argv[1], np.float32); mx, mz, yaw, gy, n = a[:5]; T = a[5:].reshape(-1, 12); P = T[:, :9].reshape(-1, 3, 3); C = T[:, 9:]
W, H = 1280, 720
views = {'player': ((mx - (-np.sin(yaw)) * 4.2 + 0.8, gy + 2.3, mz - (-np.cos(yaw)) * 4.2), yaw, -0.09, 70), 'side': ((mx + 26, 3.4, mz - 30), yaw + 1.05 + np.pi * 0, -0.1, 60), 'close': ((mx - np.sin(yaw) * 5 , gy + 1.5, mz - np.cos(yaw) * 5), yaw + 0.5, -0.2, 60)}
for name, (e, y, p, fov) in views.items():
    e = np.array(e); f = np.array([-np.sin(y) * np.cos(p), np.sin(p), -np.cos(y) * np.cos(p)]); r = np.array([np.cos(y), 0, -np.sin(y)]); u = np.cross(r, f)
    q = P - e; X, Y, Z = q @ r, q @ u, q @ f
    ok = (Z > 0.15).all(1); X, Y, Z, c, t = X[ok], Y[ok], Z[ok], C[ok], P[ok]
    k = H / 2 / np.tan(np.radians(fov) / 2); sx, sy = W / 2 + X / Z * k, H / 2 - Y / Z * k
    nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-9
    sun = np.array([0.45, 0.62, 0.64]); lit = 0.42 + 0.62 * np.abs(nr @ sun)
    img = np.zeros((H, W, 3), np.float32); zb = np.full((H, W), 1e9, np.float32)
    yy, xx = np.mgrid[0:H, 0:W]; d = f + r * ((xx - W / 2) / k)[..., None] + u * ((H / 2 - yy) / k)[..., None]
    img[:] = np.array([0.62, 0.74, 0.85]); s = d[..., 1] < -1e-3; dist = np.where(s, -e[1] / np.minimum(d[..., 1], -1e-3), 1e9); img[s] = [0.10, 0.34, 0.38]; zb[s] = dist[s]
    vis = (sx.max(1) > 0) & (sx.min(1) < W) & (sy.max(1) > 0) & (sy.min(1) < H)
    for i in np.nonzero(vis)[0]:
        x0, x1 = max(0, int(sx[i].min())), min(W - 1, int(sx[i].max()) + 1); y0, y1 = max(0, int(sy[i].min())), min(H - 1, int(sy[i].max()) + 1)
        if x1 < x0 or y1 < y0: continue
        (ax, bx, cx), (ay, by, cy) = sx[i], sy[i]; D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(D) < 1e-6: continue
        gx, gyy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        l0 = ((by - cy) * (gx - cx) + (cx - bx) * (gyy - cy)) / D; l1 = ((cy - ay) * (gx - cx) + (ax - cx) * (gyy - cy)) / D; l2 = 1 - l0 - l1
        z = 1 / (l0 / Z[i, 0] + l1 / Z[i, 1] + l2 / Z[i, 2]); m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0) & (z < zb[y0:y1 + 1, x0:x1 + 1])
        zb[y0:y1 + 1, x0:x1 + 1][m] = z[m]; img[y0:y1 + 1, x0:x1 + 1][m] = c[i] * lit[i]
    Image.fromarray((np.clip(img, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(f'{sys.argv[2]}/{name}.png'); print(name, vis.sum())
