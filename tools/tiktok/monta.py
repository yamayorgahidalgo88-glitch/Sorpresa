"""Monta el vídeo vertical de TikTok (1080x1920, 30 fps) con lo grabado por graba.js: textos, cámara, transiciones, música y sonidos del juego.
   python3.11 tools/tiktok/monta.py <carpeta con d/ f1/ f2/ pl/ y .f32> <fuente.ttf> <salida.mp4> [solo: segundos separados por comas → hoja de muestra]"""
import sys, json, glob, math, os, random, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
D, FUE, OUT = sys.argv[1:4]; SOLO = sys.argv[4] if len(sys.argv) > 4 else ''; W, H, FPS = 1080, 1920, 30; ART = 'bestiario/assets/'; cv2.setNumThreads(1)
DAT = json.load(open(D + '/d/datos.json')); GOLPE = 17   # fotograma del choque
FIN = next(i for i, d in enumerate(DAT) if d['e'] == 'result')
# ---- guion (segundos)
T_PEL, V = 1.95, 1.62; F_PEL = 66   # la pelea empieza en T_PEL desde el fotograma F_PEL a velocidad V; el último golpe a cámara lenta
LENTO = 26; T_LEN = T_PEL + (FIN - LENTO - F_PEL) / (FPS * V); T_FIN = T_LEN + LENTO / (FPS * .8); T_GAN = T_FIN + 1.35
T_PER = T_GAN + 1.95; T_F1 = T_PER + 1.05; T_F2 = T_F1 + 1.05; T_PLA = T_F2 + 1.75; T_TOT = T_PLA + 3.9; N = round(T_TOT * FPS)
def font(s): return ImageFont.truetype(FUE, s)
ORO, BLA, ROJ, AZU = ((255, 251, 214), (255, 214, 50), (255, 140, 0)), ((255, 255, 255), (255, 255, 255), (214, 226, 255)), ((255, 214, 170), (255, 92, 50), (214, 18, 30)), ((255, 255, 255), (150, 226, 255), (40, 150, 255))
def rotulo(t, tam, col=ORO, borde=(36, 12, 78), ancho=930):
    f = font(tam); d = ImageDraw.Draw(Image.new('L', (8, 8)))
    while max(d.textlength(l, font=f) for l in t.split('\n')) > ancho: tam -= 4; f = font(tam)
    b = max(8, int(tam * .13)); x0, y0, x1, y1 = d.multiline_textbbox((0, 0), t, font=f, stroke_width=b, align='center', spacing=int(tam * .06)); m = 26; w, h = int(x1 - x0 + 2 * m), int(y1 - y0 + 2 * m + tam * .1); o = (m - x0, m - y0); K = dict(font=f, align='center', spacing=int(tam * .06))
    im = Image.new('RGBA', (w, h)); so = Image.new('L', (w, h)); ImageDraw.Draw(so).multiline_text((o[0], o[1] + tam * .09), t, fill=190, stroke_width=b, **K); im.paste((10, 2, 30), (0, 0), so.filter(ImageFilter.GaussianBlur(9)))
    q = ImageDraw.Draw(im); q.multiline_text((o[0], o[1] + tam * .07), t, fill=tuple(int(c * .55) for c in borde), stroke_width=b, stroke_fill=tuple(int(c * .55) for c in borde), **K); q.multiline_text(o, t, fill=borde, stroke_width=b, stroke_fill=borde, **K)
    ma = Image.new('L', (w, h)); ImageDraw.Draw(ma).multiline_text(o, t, fill=255, **K); n = t.count('\n') + 1; g = np.zeros((h, w, 3), np.uint8); alt = (h - 2 * m) / n
    for y in range(h): k = min(1, max(0, ((y - m) % alt) / alt)); a, c, e = map(np.array, col); g[y] = a + (c - a) * min(1, k / .55) if k < .55 else c + (e - c) * min(1, (k - .55) / .35)
    im.paste(Image.fromarray(g), (0, 0), ma); return premul(im)
def premul(im): a = np.asarray(im).astype(np.float32); a[..., :3] = a[..., 2::-1] * a[..., 3:] / 255; return a
def pega(F, S, cx, cy, e=1, al=1, rot=0):
    if al <= .01 or e <= .02: return
    h, w = S.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, e); R = (abs(w * math.cos(math.radians(rot))) + abs(h * math.sin(math.radians(rot)))) * e / 2 + 2, (abs(h * math.cos(math.radians(rot))) + abs(w * math.sin(math.radians(rot)))) * e / 2 + 2
    x0, y0, x1, y1 = max(0, int(cx - R[0])), max(0, int(cy - R[1])), min(W, int(cx + R[0]) + 1), min(H, int(cy + R[1]) + 1)
    if x1 <= x0 or y1 <= y0: return
    M[0, 2] += cx - w / 2 - x0; M[1, 2] += cy - h / 2 - y0; T = cv2.warpAffine(S, M, (x1 - x0, y1 - y0), flags=cv2.INTER_AREA if e < .6 else cv2.INTER_LINEAR) * al; Z = F[y0:y1, x0:x1]; Z *= 1 - T[..., 3:] / 255; Z += T[..., :3]
def pop(t, d=.24): return 0 if t < 0 else 1 if t > d else 1 + 2.2 * (t / d - 1) ** 3 + 1.2 * (t / d - 1) ** 2 if t > 0 else .01
def golpe(t, d=.16): return 1 if t > d else 1 + 1.5 * (1 - t / d) ** 2   # entra grande y se clava
def cuadro(c, i): i = max(0, min(int(i), len(glob.glob(f'{D}/{c}/*.jpg')) - 1)) if c != 'd' else max(0, min(int(i), len(DAT) - 1)); return cv2.imread(f'{D}/{c}/{i:05d}.jpg')
def camara(I, cx, cy, z, dx=0, dy=0, rot=0):
    h, w = I.shape[:2]; z = max(z, 1.0 + abs(rot) * .035); hw, hh = W / 2 / z, H / 2 / z; cx = min(max(cx, hw), w - hw); cy = min(max(cy, hh), h - hh); M = cv2.getRotationMatrix2D((cx, cy), rot, z); M[0, 2] += W / 2 - cx + dx; M[1, 2] += H / 2 - cy + dy; return cv2.warpAffine(I, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
# centro de la acción, suavizado
def foco():
    P = []
    for d in DAT: v = [u for u in d['u'] if u[2] > 0]; k = 2 if max((u[3] for u in v), default=0) < 541 else 1; P.append((np.mean([u[3] for u in v]) * k, np.mean([u[4] for u in v]) * k) if v else P[-1])
    P = np.array(P); k = np.hanning(61); k /= k.sum(); return np.stack([np.convolve(np.pad(P[:, i], 30, 'edge'), k, 'valid') for i in (0, 1)], 1)
FO = foco(); SON = json.load(open(D + '/d/sonidos.json'))
def src(t):   # segundo del vídeo → fotograma de la pelea
    if t < T_PEL: return min(F_PEL, 2 + t * FPS * (1 if t < .85 else 1.0))
    if t < T_LEN: return F_PEL + (t - T_PEL) * FPS * V
    return min(FIN - LENTO + (t - T_LEN) * FPS * .8, len(DAT) - 1) if t < T_FIN else min(FIN + (t - T_FIN) * FPS, len(DAT) - 1)
def dst(f):   # al revés, para los sonidos
    if f < F_PEL: return (f - 2) / FPS
    return T_PEL + (f - F_PEL) / (FPS * V) if f < FIN - LENTO else T_LEN + (f - FIN + LENTO) / (FPS * .8)
SUP = [dst(z[0] * FPS) for z in SON if z[1] == 'super']; T_IMP = dst(GOLPE + .5)
PERS = 'rix paira clomny umbra feiron sevora artur nelu baltor cryo barwinn eiv pomona ogul serafo dirk glacius denton'.split()
R = {}
def carga():
    R.update(dem=rotulo('DEMONIOS', 190, ROJ, (58, 4, 20)), ang=rotulo('ÁNGELES', 190, AZU, (10, 30, 96)), vs=rotulo('VS', 330), quien=rotulo('¿QUIÉN GANA?', 170), bando=rotulo('COMENTA TU BANDO\nANTES DEL FINAL', 92, BLA), gan=rotulo('¡GANAN LOS\nDEMONIOS!', 190, ROJ, (58, 4, 20)), ac=rotulo('¿ACERTASTE?', 110, BLA),
        p53=rotulo('53 PERSONAJES', 150), pest=rotulo('ESTADIOS\nQUE CHOCAN', 150), pcom=rotulo('CADA PARTIDA,\nUNA LOCURA', 140), ppl=rotulo('¡Y SE AGOBIAN\nSI LOS AGARRAS!', 128), cta1=rotulo('¿Y TU EQUIPO,\nAGUANTA?', 118, BLA), jue=rotulo('JUEGA GRATIS', 150, BLA, (120, 52, 0)), sin=rotulo('SIN DESCARGAR NADA', 78, BLA), url=rotulo('juega.grevos.workers.dev', 84), bio=rotulo('ENLACE EN LA BIO', 84, BLA))
    l = Image.open(ART + 'logo_grevos.webp').convert('RGBA'); R['logo'] = premul(l)
    for p in PERS: im = Image.open(ART + p + '_pose.webp').convert('RGBA'); im = im.crop(im.getbbox()); k = 1000 / im.height; im = im.resize((int(im.width * k), 1000), Image.LANCZOS); m = Image.new('RGBA', (im.width + 80, 1080)); s = Image.new('RGBA', m.size); s.paste((20, 6, 50, 255), (40, 58), im); m = Image.alpha_composite(s.filter(ImageFilter.GaussianBlur(16)), m); m.alpha_composite(im, (40, 40)); R['p_' + p] = premul(m)
    b = Image.new('RGBA', (880, 210)); d = ImageDraw.Draw(b); d.rounded_rectangle((6, 18, 874, 204), 56, fill=(110, 44, 0, 255)); d.rounded_rectangle((6, 6, 874, 184), 56, fill=(255, 170, 20, 255), outline=(60, 22, 0, 255), width=8); d.rounded_rectangle((24, 20, 856, 92), 40, fill=(255, 208, 70, 255)); R['boton'] = premul(b)
def rayos(t, c1, c2):
    y, x = np.mgrid[0:H:4, 0:W:4].astype(np.float32); x -= W / 2; y -= 900; a = np.arctan2(y, x) * 16 / (2 * math.pi) + t * .9; m = np.clip(np.sin(a * 2 * math.pi) * 6 + .5, 0, 1)[..., None]; r = np.clip(1.25 - np.hypot(x, y) / 1250, .25, 1.1)[..., None]
    return cv2.resize((np.array(c1[::-1]) * m + np.array(c2[::-1]) * (1 - m)) * r, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32)
def flash(F, k): 
    if k > 0: F += (255 - F) * min(1, k)
def barra_franja(F, y0, y1, a=.5): F[max(0, y0):y1] *= 1 - a
def hace(n):
    if not R: carga()
    t = n / FPS; rn = random.Random(n)
    if t < T_GAN:
        f = src(t); I = cuadro('d', f); fi = min(int(f), len(FO) - 1); fx, fy = FO[fi]; k = min(1, max(0, (t - T_PEL + .25) / .7)); k = k * k * (3 - 2 * k)
        tem = max([0] + [1 - (t - s) / .28 for s in SUP + [T_FIN] if 0 <= t - s < .28]); im = max(0, 1 - (t - T_IMP) / .4) if t >= T_IMP else 0; z = 1.0 + .06 * min(1, t / .5) * (t < T_IMP) + .1 * im + k * (.46 + .05 * math.sin(t * .9)) + .07 * tem; sh = 11 * tem + 30 * im
        if t > T_LEN: z += .16 * min(1, (t - T_LEN) / 1.0)
        if t > T_FIN: z += .05 * (t - T_FIN)
        cx, cy = W / 2 + (fx - W / 2) * k, H / 2 + (fy + 40 - H / 2) * k if k else H / 2; F = camara(I, cx, cy, z, rn.uniform(-sh, sh), rn.uniform(-sh, sh), .5 * math.sin(t * 1.3) * k)
        if t < T_PEL + .1:
            s = 1 if t < T_PEL - .12 else max(0, 1 - (t - T_PEL + .12) / .2); a = min(1, .4 + t * 4); d = 0 if t > T_IMP else (1 - t / T_IMP) * 60
            pega(F, R['dem'], W / 2, 470 - d, s * (1 + .1 * im), a); pega(F, R['ang'], W / 2, 1300 + d, s * (1 + .1 * im), a)
            if t >= T_IMP and t < T_IMP + .62: pega(F, R['vs'], W / 2, 890, golpe(t - T_IMP), 1, -6)
            if t >= T_IMP + .62: pega(F, R['quien'], W / 2, 890, pop(t - T_IMP - .62) * s, 1, -3)
        u = t - T_PEL - .5
        if 0 < u < 3.0: pega(F, R['bando'], W / 2, 400, pop(u) * (1 if u < 2.8 else max(0, (3 - u) / .2)) * (1 + .02 * math.sin(t * 9)))
        # marcador de vida de cada bando
        if T_PEL + .2 < t < T_FIN + .1:
            al = min(1, (t - T_PEL - .2) / .3); q = DAT[fi]['u']; E = [sum(u[2] for u in q if u[1] == s) / 500 for s in ('e', 'p')]
            for j, (v, c, nom) in enumerate(((E[0], (40, 50, 235), 'dem'), (E[1], (255, 170, 60), 'ang'))):
                x, w0 = 96 + j * 452, 436; y = 236; G = F[y - 8:y + 46, x - 8:x + w0 + 8]; G *= 1 - .82 * al; w1 = int(w0 * v); 
                if w1 > 2: F[y:y + 38, x + (w0 - w1 if j == 0 else 0):x + (w0 if j == 0 else w1)] = F[y:y + 38, x + (w0 - w1 if j == 0 else 0):x + (w0 if j == 0 else w1)] * (1 - al) + np.array(c, np.float32) * al
                pega(F, R[nom], x + w0 / 2, y - 26, .27, al)
        if t >= T_FIN: k2 = min(1, (t - T_FIN) / .3); F *= 1 - .38 * k2; pega(F, R['gan'], W / 2, 800, golpe(t - T_FIN), 1, -3); pega(F, R['ac'], W / 2, 1140, pop(t - T_FIN - .4), 1)
        flash(F, .8 * max(0, 1 - (t - T_FIN) / .14) if t >= T_FIN else 0)
    elif t < T_PER:   # desfile de personajes
        u = t - T_GAN; pas = (T_PER - T_GAN) / len(PERS); i = min(len(PERS) - 1, int(u / pas)); v = u / pas - i; C = [((255, 196, 40), (255, 140, 20)), ((120, 90, 255), (80, 40, 210)), ((60, 210, 255), (20, 130, 230)), ((255, 96, 120), (214, 30, 80)), ((90, 226, 130), (20, 160, 90))][i % 5]; F = rayos(t, *C)
        pega(F, R['p_' + PERS[i]], W / 2 + (1 - v) * 40 * (-1) ** i, 1060, 1.02 + .16 * (1 - min(1, v * 2)), 1, (-1) ** i * 2); pega(F, R['p53'], W / 2, 400, pop(u, .2) * (1 + .03 * (1 - v)), 1, -3); flash(F, .35 * max(0, 1 - u / .12))
    elif t < T_F2:
        a = t < T_F1; u = t - (T_PER if a else T_F1); I = cuadro('f1' if a else 'f2', 4 + u * FPS * 1.25); im = max(0, 1 - (u - .33) / .35) if u > .33 else 0; F = camara(I, W / 2, 900, 1.08 + .1 * im + .1 * u, rn.uniform(-26, 26) * im, rn.uniform(-26, 26) * im); pega(F, R['pest' if a else 'pcom'], W / 2, 400, pop(u, .2) * (1 + .08 * im), 1, -3 if a else 3); flash(F, .5 * max(0, 1 - u / .1))
    elif t < T_PLA:
        u = t - T_F2; i = 12 + u * FPS * 1.05; I = cuadro('pl', i); q = (i - 8) / 14; px, py = 1080 * .5 + math.sin(max(0, q)) * 140, 1230 - min(300, max(0, i - 8) * 18); F = camara(I, px * .55 + 540 * .45, py, 1.62 + .08 * u); pega(F, R['ppl'], W / 2, 420, pop(u, .2) * (1 + .02 * math.sin(t * 22)), 1, 2.5 * math.sin(t * 14)); flash(F, .5 * max(0, 1 - u / .1))
    else:   # llamada a la acción
        u = t - T_PLA; F = rayos(t * .5, (112, 60, 220), (70, 30, 160)); lat = 1 + .035 * max(0, math.sin(u * 2 * math.pi * 146 / 60 / 2))
        for j, (p, x, y, e) in enumerate((('p_barwinn', 190, 1560, .56), ('p_artur', 890, 1560, .56), ('p_clomny', 365, 1620, .58), ('p_rix', 715, 1620, .58), ('p_baltor', 540, 1600, .66))): g = pop(u - .15 - j * .06, .3); pega(F, R[p], x, y + (1 - g) * 500 + 8 * math.sin(t * 6 + j * 2), e, min(1, g * 3), 2 * math.sin(t * 5 + j))
        pega(F, R['logo'], W / 2, 330, golpe(u, .2) * .84 * (1 + .012 * math.sin(t * 5))); pega(F, R['cta1'], W / 2, 610, pop(u - .3))
        if u > .55: g = pop(u - .55) * lat; pega(F, R['boton'], W / 2, 830, g); pega(F, R['jue'], W / 2, 824, g * .8)
        pega(F, R['sin'], W / 2, 975, pop(u - .8) * .9)
        if u > 1.05: pega(F, R['url'], W / 2, 1075, pop(u - 1.05) * 1.02); pega(F, R['bio'], W / 2, 1170, pop(u - 1.3) * .8 * lat)
        flash(F, .7 * max(0, 1 - u / .14))
    return np.clip(F, 0, 255).astype(np.uint8)
def trozo(a):
    k, ini, fin = a; q = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '1', '-crf', '12', f'{D}/t{k}.mp4'], stdin=subprocess.PIPE)
    for n in range(ini, fin): q.stdin.write(hace(n).tobytes())
    q.stdin.close(); q.wait()
def audio():
    sr = 44100; o = np.zeros(int(T_TOT * sr) + sr * 2, np.float32); L = lambda n: np.fromfile(f'{D}/{n}.f32', np.float32)
    def pon(x, t, v): i = int(max(0, t) * sr); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x * v
    def nor(x): return x / (np.abs(x).max() + 1e-6)
    fx = {k: [nor(L(f'fx_{k}_{i}')) for i in range(4)] for k in 'hit slash shoot super boom die win round place'.split()}; vol = dict(hit=.13, slash=.07, shoot=.07, super=.2, boom=.24, die=.2, win=.4, round=.3, place=.3); rn = random.Random(4); r = np.random.default_rng(3)
    m1, m2 = nor(L('mus_est_infierno')), nor(L('mus_est_heroes')); n1 = int((T_GAN - T_IMP) * sr); m1 = m1[:n1].copy(); m1[-int(.12 * sr):] *= np.linspace(1, 0, int(.12 * sr)); a = int((T_LEN - T_IMP) * sr); b = int((T_FIN - T_IMP) * sr); m1[a:b] *= .35; pon(m1, T_IMP, .42)
    n2 = int((T_TOT - T_GAN) * sr); m2 = m2[:n2].copy(); m2[-int(.25 * sr):] *= np.linspace(1, 0, int(.25 * sr)); pon(m2, T_GAN, .5)
    def grave(d, f0, f1): x = np.arange(int(d * sr)) / sr; f = f1 + (f0 - f1) * np.exp(-x * 9); return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-x * 3.6 / d)
    def ruido(d, sube): n = int(d * sr); x = np.convolve(r.standard_normal(n), np.ones(9) / 9, 'same'); e = np.linspace(0, 1, n); return x * (e ** 2.4 if sube else (1 - e) ** 3)
    def impacto(t, v): pon(grave(.75, 150, 38), t, .85 * v); pon(ruido(.5, False), t, .5 * v)
    def barrido(t, d, v): pon(ruido(d, True), t - d, v)
    barrido(T_IMP, T_IMP, .55); impacto(T_IMP, 1); impacto(T_IMP + .62, .45); impacto(T_FIN, 1); barrido(T_FIN, .7, .4)
    for z in SON:
        t = dst(z[0] * FPS); 
        if z[1] in fx and T_PEL - .2 < t < T_FIN + .3: pon(fx[z[1]][rn.randrange(4)], t, vol[z[1]])
    pon(fx['round'][0], T_PEL, .3); pon(fx['win'][0], T_FIN + .15, .35)
    pas = (T_PER - T_GAN) / len(PERS)
    for i in range(len(PERS)): pon(fx['place'][i % 4][:int(.1 * sr)], T_GAN + i * pas, .22)
    for t in (T_GAN, T_PER, T_F1, T_F2, T_PLA): barrido(t, .22, .28)
    impacto(T_PER + .33, .8); impacto(T_F1 + .33, .8); impacto(T_PLA, .9)
    for t in (.3, .55, .8, 1.05): pon(fx['place'][1], T_PLA + t, .25)
    o = o[:int(T_TOT * sr)]; o = np.tanh(o * 1.25); o = o / np.abs(o).max() * .93; (np.repeat(o[:, None], 2, 1) * 32767).astype('<i2').tofile(D + '/audio.raw')
if __name__ == '__main__':
    print('duración', round(T_TOT, 2), 'choque', round(T_IMP, 2), 'pelea', T_PEL, 'lento', round(T_LEN, 2), 'final', round(T_FIN, 2), 'personajes', round(T_GAN, 2), 'estadios', round(T_PER, 2), 'plaza', round(T_F2, 2), 'cta', round(T_PLA, 2))
    if SOLO:
        L = [float(x) for x in SOLO.split(',')]; C = 10; A = np.zeros(((len(L) + C - 1) // C * 355, C * 200, 3), np.uint8)
        with Pool(4) as p: Q = p.map(hace, [int(x * FPS) for x in L])
        for i, q in enumerate(Q): A[i // C * 355:i // C * 355 + 355, i % C * 200:i % C * 200 + 200] = cv2.resize(q, (200, 355), interpolation=cv2.INTER_AREA)
        cv2.imwrite(OUT, A); sys.exit()
    audio(); K = 12; c = [round(i * N / K) for i in range(K + 1)]
    with Pool(4) as p: p.map(trozo, [(i, c[i], c[i + 1]) for i in range(K)], chunksize=1)
    open(D + '/lista.txt', 'w').write(''.join(f"file 't{i}.mp4'\n" for i in range(K)))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-i', D + '/lista.txt', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', D + '/audio.raw', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', OUT], check=True); print('hecho', OUT)
