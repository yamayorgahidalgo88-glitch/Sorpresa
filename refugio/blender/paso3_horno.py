"""3) Hornea color y normales de la piel detallada sobre la malla del juego, y calcula los pesos del esqueleto."""
import sys; from especies import *; from PIL import Image; from scipy.ndimage import distance_transform_edt
def raster(uv, f, S):
    tid = np.full((S, S), -1, np.int32); bc = np.zeros((S, S, 3), np.float32); U = uv * S; U[..., 1] = S - U[..., 1]
    for i, t in enumerate(U):
        x0, y0 = np.maximum(0, np.floor(t.min(0) - 1).astype(int)); x1, y1 = np.minimum(S, np.ceil(t.max(0) + 1).astype(int)); xs, ys = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); a, b, c = t; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        w1 = ((xs - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (ys - a[1])) / d; w2 = ((b[0] - a[0]) * (ys - a[1]) - (xs - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2; m = (w0 > -.02) & (w1 > -.02) & (w2 > -.02); tid[y0:y1, x0:x1][m] = i; bc[y0:y1, x0:x1][m] = np.stack([w0, w1, w2], -1)[m]
    return tid, bc
def main(sp, out, S=1024):
    b = ALL[sp]().field(); L = np.load(f'{out}/{sp}_baja.npz'); v, f, uv = L['v'], L['f'], L['uv']; vn = b.normal(v); d = b.detail; soft = .03 * b.h / .01
    tid, bc = raster(uv.copy(), f, S); ok = tid >= 0; t, w = tid[ok], bc[ok]; P0 = (v[f[t]] * w[..., None]).sum(1); Ng = (vn[f[t]] * w[..., None]).sum(1); Ng /= np.linalg.norm(Ng, axis=1, keepdims=True); p = b.snap(P0); n = b.normal(p); N, M, F = b.infl(p, soft)
    amp, e = d['amp'], d['size'] * .5
    def height(q):
        h = strands(q, n, F, d['size'], d['length']) * d['size'] * .30 * amp + strands(q, n, F, d['size'] * 3, d['length'] * 1.8, 5) * d['size'] * .5 * amp
        if hasattr(b, 'feather'):                                                   # plumas: escamas solapadas en la dirección del plumaje
            a, c, _, pts = cells(q, b.feather, 2, .55); h = h * .5 + b.feather * .13 * smooth(0, .35, c - a) + b.feather * .1 * a
        if getattr(b, 'skin', False):                                               # piel de paquidermo: arrugas cruzadas y grietas
            a, c, _, _ = cells(q * [1, 1, 1.9], .075, 3); a2, c2, _, _ = cells(q * [1, 1, 1.5], .03, 6); tr = sum(x for x in (M[:, i] for i, k in enumerate(N) if k.startswith('trunk'))); ring = np.sin((q[:, 2] + .25 * np.abs(q[:, 1] - 2)) * 95 + fbm(q, .15) * 2); h = .011 * smooth(0, .22, c - a) + .004 * smooth(0, .25, c2 - a2) + .006 * ring * tr + .003 * fbm(q, .22)
        return h + (b.hfun(q) if hasattr(b, 'hfun') else 0)
    h0 = height(p); ax = np.eye(3) * e; g = np.stack([(height(p + a) - h0) / e for a in ax], -1).astype(np.float32); g -= (g * n).sum(1, keepdims=True) * n; g *= np.minimum(1, .9 / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-6)); nd = n - g; nd /= np.linalg.norm(nd, axis=1, keepdims=True)
    T1, T2 = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]; a, c = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; det = a[:, 0] * c[:, 1] - c[:, 0] * a[:, 1]; det = np.where(np.abs(det) < 1e-12, 1e-12, det)[:, None]; Tu = ((T1 * c[:, 1:] - T2 * a[:, 1:]) / det)[t]; Tv = ((T2 * a[:, :1] - T1 * c[:, :1]) / det)[t]
    for X in (Tu, Tv): X -= (X * Ng).sum(1, keepdims=True) * Ng; X /= np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
    ts = np.stack([(nd * Tu).sum(1), (nd * Tv).sum(1), np.maximum(.15, (nd * Ng).sum(1))], -1); ts /= np.linalg.norm(ts, axis=1, keepdims=True)
    St = strands(p, n, F, d['size'], d['length']); big = strands(p, n, F, d['size'] * 3, d['length'] * 1.8, 5); col = b.paint(p, n, N, M, F, .7 * St + .32 * big); cav = (h0 - h0.mean()) / (h0.std() + 1e-9); k = .16 if getattr(b, 'skin', False) or hasattr(b, 'hfun') else .11 * min(1.2, amp); col = col * (1 + k * np.clip(cav, -2.2, 2))[:, None] * b.occl(p, n)[:, None] ** .8; col = np.clip(col, .012, 1)
    idx = distance_transform_edt(~ok, return_distances=False, return_indices=True)
    for nm, q, qual in (('color', col, 86), ('normal', ts * .5 + .5, 86)): I = np.zeros((S, S, 3), np.float32); I[ok] = q; I = I[idx[0], idx[1]]; I = I if nm == 'color' else np.array([np.array(Image.fromarray(I[..., q]).resize((512, 512), Image.BOX)) for q in range(3)]).transpose(1, 2, 0); Image.fromarray((I * 255 + .5).clip(0, 255).astype(np.uint8)).save(f'{out}/{sp}_{nm}.png')
    res = dict(vn=vn, scale=b.scale)
    for q in ('baja', 'lejos'): V = np.load(f'{out}/{sp}_{q}.npz')['v']; n_, M_, _ = b.infl(V, soft * 1.1); res['w_' + q], res['n_' + q] = M_, b.normal(V)
    res['wn'] = np.array(n_); res['bn'] = np.array(list(b.bones)); res['bh'] = np.array([x[0] for x in b.bones.values()]); res['bt'] = np.array([x[1] for x in b.bones.values()]); res['bp'] = np.array([x[2] or '' for x in b.bones.values()]); res['eyes'] = np.array([[*e[0], e[1], *hexc(e[2])] for e in b.eyes]); res['tusk'] = np.array(getattr(b, 'tusk', [])); hv = np.load(f'{out}/{sp}_alta.npz')['v']; mid = hv[(np.abs(hv[:, 1]) < .05 * np.ptp(v[:, 1])) & (np.abs(hv[:, 0]) < .03 * np.ptp(v[:, 1]))]; res['belly'] = mid[:, 2].min(); np.savez(f'{out}/{sp}_rig.npz', **res); print(sp, 'horneado', len(f), 'triángulos')
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
