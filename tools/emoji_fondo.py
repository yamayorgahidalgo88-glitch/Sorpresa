# Emoji animado (GIF con escenario azul/morado y objeto dorado) → sin fondo. Uso: python3 -I tools/emoji_fondo.py entrada.gif nombre carpeta_salida
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
f, n, O = sys.argv[1:4]; g = Image.open(f); F = []; D = []
for i in range(g.n_frames): g.seek(i); F.append(np.asarray(g.convert('RGB')).astype(float)); D.append(g.info.get('duration') or 170)
F = np.array(F); H, W = F.shape[1:3]; Y, X = np.mgrid[:H, :W]; ss = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1)); out = []
for C in F:
    r, gg, b = [nd.gaussian_filter(C[..., k], .6) for k in range(3)]; cal = np.minimum(r - b, (gg - b) * 1.6 + 25)
    a = ss(48, 100, cal); osc = (r + gg + b < 300) & (r - b > 12) & (r > gg)    # borde marrón oscuro
    fuerte = ss(110, 150, cal); a = np.maximum(a, osc * nd.maximum_filter(fuerte, 13).clip(0, 1))
    lle = nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(a > .4, iterations=6)).astype(float), .8); cla = ss(200, 235, np.minimum(r, gg)); a = np.maximum(a, cla * lle)   # brillos blancos y amarillo pálido de dentro
    a *= 1 - ss(H * .845, H * .875, Y)                                              # suelo
    lado = (np.abs(X / W - .5) > .305) & (Y > H * .2) & (Y < H * .58); lim, k = nd.label(a > .35); keep = np.zeros_like(a)
    for j, s in enumerate(nd.find_objects(lim), 1):
        m = lim[s] == j; ar = m.sum(); fu = (fuerte[s] * m).sum() / ar
        if ar > 45 and fu > .25 and not (lado[s] * m).sum() / ar > .8: keep[s] = np.maximum(keep[s], m)
    a *= nd.gaussian_filter(nd.maximum_filter(keep, 5), .8).clip(0, 1); a = nd.median_filter(a, 3)
    br = nd.gaussian_filter(nd.maximum_filter(np.maximum(np.maximum(fuerte, osc * 1.), cla) * (a > .5), 3), .7).clip(0, 1); a = np.maximum(a * br, nd.gaussian_filter(a, 1.6) * .75 * (1 - br))   # el resplandor, con el borde suave
    P = C.copy(); P[..., 2] = np.minimum(P[..., 2], P[..., 0] * (.55 + .45 * a) + 0); out.append(np.dstack([P, a * 255]).clip(0, 255).astype(np.uint8))
S = 168; L = []
bb = np.max([o[..., 3] for o in out], 0) > 40; ys, xs = np.where(bb); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; q = int(max(np.ptp(xs), np.ptp(ys)) / 2 + 4)
def rec(o, cx, cy, q, S): return Image.fromarray(o).crop((int(cx - q), int(cy - q), int(cx + q), int(cy + q))).resize((S, S), Image.LANCZOS)
L = [rec(o, cx, cy, q, S) for o in out]; L[0].save(f'{O}/{n}_anim.webp', save_all=True, append_images=L[1:], duration=D, loop=1, quality=82, method=6)
m = nd.label(out[0][..., 3] > 120)[0]; k = np.argmax(np.bincount(m.ravel())[1:]) + 1; o = out[0].copy(); o[..., 3] = o[..., 3] * nd.maximum_filter(m == k, 5); ys, xs = np.where(m == k); rec(o, (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, max(np.ptp(xs), np.ptp(ys)) / 2 + 5, 96).save(f'{O}/{n}_emo.webp', quality=90)
