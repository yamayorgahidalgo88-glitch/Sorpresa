"""1) Extrae la piel de alta densidad. Uso: python paso1_piel.py especie carpeta"""
import sys; from especies import *; from skimage.measure import marching_cubes
def main(sp, out):
    b = ALL[sp]().field(); v, f, _, _ = marching_cubes(b.D, 0, spacing=(b.h,) * 3); v += b.lo; v = b.snap(v, 2); n = b.normal(v); N, M, F = b.infl(v, .03 * b.h / .01); d = b.detail; S = strands(v, n, F, d['size'] * 2, d['length']); c = b.paint(v, n, N, M, F, S) * b.occl(v, n)[:, None]; np.savez(f'{out}/{sp}_alta.npz', v=v.astype(np.float32), f=f.astype(np.int32), c=c.astype(np.float32), eyes=np.array([[*e[0], e[1]] for e in b.eyes])); print(sp, len(v), 'vértices, talla', np.ptp(v, 0).round(2))
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
