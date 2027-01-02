import sys; from personas import *; from skimage.measure import marching_cubes
sp, W = sys.argv[1:3]; b = G[sp]().field(); v, f, _, _ = marching_cubes(b.D, 0, spacing=(b.h,) * 3); v = b.snap(v + b.lo, 2); np.savez(f'{W}/{sp}_alta.npz', v=v.astype('f4'), f=f.astype('i4')); print(sp, len(f))
if 'ver' in sys.argv: c, h = pintar(b, v, b.normal(v), np.zeros_like(v)); np.savez(f'{W}/{sp}_ver.npz', v=v, f=f, c=np.clip(c * b.occl(v, b.normal(v))[:, None], 0, 1))
