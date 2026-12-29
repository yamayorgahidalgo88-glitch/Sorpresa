# Rehace la pierna derecha (la flexionada) de Cali: quita la hinchada y pone una nueva, suave y con la sandalia pintada en una tira añadida abajo de la textura.
# Uso: python3 cali_pierna.py entrada.glb salida.glb   (necesita glb_io.py al lado)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb_io import *
ent, sal = sys.argv[1:3]; j, B, A, I, im, nom = leer(ent); P = A['POSITION'].astype(float); T_ = np.asarray(im).astype(float); uv = A['TEXCOORD_0']; H, W = T_.shape[:2]; jl, jr, jh = map(nom.index, ('leg.L', 'leg.R', 'hips'))
def col(q): return T_[np.clip((q[..., 1] * H).astype(int), 0, H - 1), np.clip((q[..., 0] * W).astype(int), 0, W - 1)]
C = np.median(np.stack([col((uv[I] * np.array(b)[None, :, None]).sum(1)) for b in ((1/3, 1/3, 1/3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6))]), 0); r, g, b = C.T
w = np.zeros((len(P), len(nom))); [np.add.at(w, (np.arange(len(P)), A['JOINTS_0'][:, k]), A['WEIGHTS_0'][:, k]) for k in range(4)]
fw, fc = w[I].mean(1), P[I].mean(1); y = fc[:, 1]; rosa = (b > 120) & (r - g > 25) & (g - b < 25); piel = rosa | (r < 165) & (b < 90)
# caras de la pierna vieja: por componentes conexas de «piel o marrón, del lado derecho, bajo la falda»
_, ip = np.unique(np.round(P, 5), axis=0, return_inverse=True); ip = ip.ravel()
m = (y < .285) & (fc[:, 0] < .012) & (fc[:, 0] > -.155) & (fw[:, jl] < .05) & ((fw[:, jr] > .25) & (piel | (y < .13)) | piel & (fc[:, 2] > 0))
k = np.where(m)[0]; pa = np.arange(ip.max() + 1)
def f(q):
    while pa[q] != q: pa[q] = pa[pa[q]]; q = pa[q]
    return q
for t in ip[I[m]]:
    for q in t[1:]: pa[f(q)] = f(t[0])
c = np.array([f(t[0]) for t in ip[I[m]]]); R = np.zeros(len(I), bool)
for u, n in zip(*np.unique(c, return_counts=True)):
    if n > 12: R[k[c == u]] = 1
hoja = (r > 165) & (g - b > 38) & (r - b > 80)      # pétalos de la falda: no se tocan
resto = (y < .29) & (fc[:, 0] < .03) & (fc[:, 0] > -.155) & (fw[:, jl] < .05) & (fc[:, 2] > -.1) & ~hoja & ((r - g > 25) & (b > 95) | (y < .235)); R |= resto | (y < .275) & (y > .1) & (fc[:, 0] < -.006) & (fc[:, 0] > -.13) & (fc[:, 2] > -.03) & ~hoja & ((r - g > 25) & (b > 110) & (g - b < 32) | (r < 165) & (b < 60) & (y < .24))
ym = P[I][..., 1].min(1); xm = P[I][..., 0].min(1)      # jirones de la pierna vieja que colgaban por detrás
R |= (ym < np.where(hoja & (fc[:, 2] < .02), .172, .225)) & (fc[:, 0] < .006) & (xm < -.004) & (fc[:, 0] > -.1) & (fc[:, 2] < .12) & (fc[:, 2] > -.055) & (fw[:, jl] < .6) & ((fc[:, 0] > -.075) | (fc[:, 2] > .03))
R |= (xm < .0025) & (fc[:, 0] < .006) & (y > .145) & (y < .225) & (fc[:, 2] > .05) & (fc[:, 2] < .105) & (r < 165) & (b < 90) & (fw[:, jl] < .75) | (xm < -.007) & (y > .15) & (y < .25) & (fc[:, 2] > .1) & (fc[:, 2] < .17) & (fc[:, 0] > -.03) & rosa
R |= rosa & (xm < .002) & (fc[:, 0] < .01) & (y > .15) & (y < .25) & (fc[:, 2] > .04) & (fw[:, jl] < .5)
mL = (fw[:, jl] > .8) & (y > .1) & (y < .2) & rosa; ROSA = np.median(C[mL], 0); mM = (fw[:, jl] > .8) & (r < 165) & (b < 90) & (y > .02); MARRON = np.median(C[mM], 0); print('quitadas', R.sum(), 'rosa', ROSA, 'marrón', MARRON)
# eje de la pierna: muslo hacia delante, rodilla suave y pie hacia atrás
s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
NV, NA, LAR = 44, 32, .245; t = np.linspace(0, 1, NV); fino = np.linspace(0, 1, 1001); an = np.radians(-12 + 50 * s(.28, .66, fino) - 6 * s(.75, 1, fino)); la = .10 * np.ones_like(fino)
d = np.stack([la, -np.cos(an), -np.sin(an)], 1); d /= np.linalg.norm(d, axis=1, keepdims=True); X = np.array([-.078, .272, .098]) + np.vstack([[0, 0, 0], np.cumsum(d[:-1] * LAR / 1000, 0)])
X = np.stack([np.interp(t, fino, X[:, q]) for q in range(3)], 1); D = np.stack([np.interp(t, fino, d[:, q]) for q in range(3)], 1); D /= np.linalg.norm(D, axis=1, keepdims=True)
lat = np.array([1., 0, 0]) - D * D[:, :1]; lat /= np.linalg.norm(lat, axis=1, keepdims=True); fr = np.cross(D, lat); fr *= np.sign(fr[:, 2:3])
K = np.array([(0, .044), (.12, .051), (.3, .053), (.46, .049), (.6, .042), (.74, .038), (.86, .034), (.94, .025), (.985, .012), (1, .0008)]); from scipy.interpolate import PchipInterpolator
ra = PchipInterpolator(*K.T)(t); ph = np.linspace(-np.pi, np.pi, NA + 1)      # 0 = delante; la costura queda detrás
Q = X[:, None] + ra[:, None, None] * (np.sin(ph)[None, :, None] * lat[:, None] + np.cos(ph)[None, :, None] * fr[:, None] * (1 - .1 * s(.5, .9, t))[:, None, None])
gt = np.gradient(Q, axis=0); gp = np.gradient(Q, axis=1); gp[:, 0] = gp[:, -1] = Q[:, 1] - Q[:, -2]; N = np.cross(gt, gp); N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-12)
if (N * (Q - X[:, None])).sum() < 0: N = -N
N[-1] = D[-1]
# pintura de la sandalia (tira nueva de TH píxeles debajo de la textura)
TH, TW, SS = 320, 448, 3; v_, u_ = np.meshgrid((np.arange(TH * SS) + .5) / (TH * SS), ((np.arange(TW * SS) + .5) / (TW * SS) - .5) * 2 * np.pi, indexing='ij')
tira = lambda c, a: np.abs(v_ - c) < a
banda = tira(.545 + .012 * np.cos(u_), .044); z = np.clip(np.abs(u_) / 1.5, 0, 1); lado = np.abs(u_) < 1.75
cruz = lado & tira(.70 - .115 * u_ / 1.5, .044); punta = v_ > .845 - .02 * np.cos(u_);
costado = np.abs(np.abs(u_) - 1.75) < .16; costado &= (v_ > .54) & (v_ < .86)
mar = (banda | cruz | punta | costado).astype(float)
sombra = 1 - .10 * s(.30, .52, v_) * (1 - s(.52, .60, v_)); capa = ROSA[None, None] * sombra[..., None]; tono = MARRON[None, None] * (1 + .10 * np.cos(u_))[..., None]
pin = capa * (1 - mar[..., None]) + tono * mar[..., None]; pin = pin.reshape(TH, SS, TW, SS, 3).mean((1, 3)); nueva = np.zeros((H + TH, W, 3)); nueva[:H] = T_; nueva[H:] = ROSA; nueva[H:, :TW] = pin; im2 = Image.fromarray(np.clip(nueva, 0, 255).astype('u1'))
uv2 = uv.copy(); uv2[:, 1] *= H / (H + TH); U = np.stack(np.broadcast_arrays((np.arange(NA + 1) / NA * (TW - 2) + 1)[None] / W, (H + 1 + t[:, None] * (TH - 3)) / (H + TH)), -1).reshape(-1, 2)
q = np.arange(NV * (NA + 1)).reshape(NV, NA + 1); a_, b_, c_, d_ = q[:-1, :-1], q[:-1, 1:], q[1:, 1:], q[1:, :-1]; Fn = np.concatenate([np.stack([a_, d_, c_], -1).reshape(-1, 3), np.stack([a_, c_, b_], -1).reshape(-1, 3)]); Q, N = Q.reshape(-1, 3), N.reshape(-1, 3)
e = Q[Fn]; 
if (np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]) * N[Fn[:, 0]]).sum() < 0: Fn = Fn[:, ::-1]
k = 1 - s(.18, .245, Q[:, 1]); J2 = np.zeros((len(Q), 4), A['JOINTS_0'].dtype); J2[:, 0], J2[:, 1] = jr, jh; W2 = np.zeros((len(Q), 4), '<f4'); W2[:, 0], W2[:, 1] = k, 1 - k
for q in range(4):      # lo que queda de la falda ya no sigue a la pierna
    A['JOINTS_0'][:, q][A['JOINTS_0'][:, q] == jr] = jh
A2 = {k: np.vstack([v, n.astype(v.dtype)]) for k, v, n in (('POSITION', A['POSITION'], Q), ('NORMAL', A['NORMAL'], N), ('TEXCOORD_0', uv2, U), ('JOINTS_0', A['JOINTS_0'], J2), ('WEIGHTS_0', A['WEIGHTS_0'], W2))}
F2 = np.vstack([I[~R], Fn + len(P)]); us, iv = np.unique(F2, return_inverse=True); escribir(j, B, {k: v[us] for k, v in A2.items()}, iv.reshape(-1, 3), im2, sal); print('verts', len(us), 'caras', len(F2), 'pierna', Q.min(0).round(3), Q.max(0).round(3))
