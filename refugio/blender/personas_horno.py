"""Hornea color y relieve sobre la malla del juego y calcula los pesos."""
import sys; from personas import *; from paso3_horno import raster; from PIL import Image; from scipy.ndimage import distance_transform_edt
def main(sp, W, S):
    b = G[sp]().field(); L = np.load(f'{W}/{sp}_baja.npz'); v, f, uv = b.snap(L['v'].astype('f8'), 2), L['f'], L['uv']; vn = b.normal(v); tid, bc = raster(uv.copy(), f, S); ok = tid >= 0; t, w = tid[ok], bc[ok]; P0 = (v[f[t]] * w[..., None]).sum(1); Ng = (vn[f[t]] * w[..., None]).sum(1); Ng /= np.linalg.norm(Ng, axis=1, keepdims=True); p = b.snap(P0); n = b.normal(p)
    col, h0 = pintar(b, p, n, np.zeros_like(p)); e = .0025; g = np.stack([(pintar(b, p + a, n, np.zeros_like(p))[1] - h0) / e for a in np.eye(3) * e], -1); g -= (g * n).sum(1, keepdims=True) * n; l = np.linalg.norm(g, axis=1, keepdims=True); g *= np.minimum(1, .8 / (l + 1e-6)); nd = n - g; nd /= np.linalg.norm(nd, axis=1, keepdims=True)
    T1, T2 = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]; a, c = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; det = a[:, 0] * c[:, 1] - c[:, 0] * a[:, 1]; det = np.where(np.abs(det) < 1e-12, 1e-12, det)[:, None]; Tu = ((T1 * c[:, 1:] - T2 * a[:, 1:]) / det)[t]; Tv = ((T2 * a[:, :1] - T1 * c[:, :1]) / det)[t]
    for X in (Tu, Tv): X -= (X * Ng).sum(1, keepdims=True) * Ng; X /= np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
    ts = np.stack([(nd * Tu).sum(1), (nd * Tv).sum(1), np.maximum(.2, (nd * Ng).sum(1))], -1); ts /= np.linalg.norm(ts, axis=1, keepdims=True); face = smooth(1.5, 1.56, p[:, 2]) * smooth(-.03, .03, p[:, 1]); col = np.clip(col * b.occl(p, n)[:, None] ** (.75 - .68 * face[:, None]), .01, 1); idx = distance_transform_edt(~ok, return_distances=False, return_indices=True)
    for nm, q in (('color', col), ('normal', ts * .5 + .5)):
        I = np.zeros((S, S, 3), 'f4'); I[ok] = q; I = Image.fromarray((I[idx[0], idx[1]] * 255 + .5).clip(0, 255).astype('u1')); k = S // 2 if nm == 'color' else S // 4; I.resize((k, k), Image.BOX).save(f'{W}/{sp}_{nm}.webp', quality=84, method=6)
    for q in ('baja', 'lejos') if sp[0] == 'v' else ('baja',):
        L = np.load(f'{W}/{sp}_{q}.npz'); v = b.snap(L['v'].astype('f8'), 2); N, M, _ = b.infl(v, .02); M = M.copy(); np.put_along_axis(M, np.argsort(-M, 1)[:, 3:], 0, 1); M /= M.sum(1, keepdims=True); np.savez(f'{W}/{sp}_listo{"" if q == "baja" else "_lejos"}.npz', v=v, f=L['f'], uv=L['uv'], n=b.normal(v), M=M, N=np.array(N))
    print(sp, len(f))
if __name__ == '__main__': sp = sys.argv[1]; main(sp, sys.argv[2], 2048 if sp in LARGO else 1024)
