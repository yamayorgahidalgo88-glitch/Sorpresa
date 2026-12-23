# Montaje del corto: brillo, color, fogonazos, líneas de velocidad, títulos y sonido (todo sintetizado aquí, sin música con derechos).
#   python3 corto_montaje.py carpeta_fotogramas salida.mp4 [borrador]
import sys, os, glob, math, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter
from scipy.signal import butter, sosfilt
F, SAL = sys.argv[1:3]; W, H, FPS, SR = 1080, 1920, 24, 44100
R = os.path.dirname(os.path.abspath(__file__)) + '/../..'; FUENTE = os.path.dirname(os.path.abspath(__file__)) + '/lilita.ttf'
ORDEN = [('p1', 54), ('p2', 48), ('p3', 26), ('p4', 30), ('p5', 46), ('p6', 34), ('p7', 62), ('p8', 72)]
INI, t = {}, 0
for p, n in ORDEN: INI[p] = t; t += n
TOT = t; S = lambda p, f: (INI[p] + f) / FPS   # segundo del vídeo en que cae el fotograma f de un plano

# ---------- imagen ----------
def leer(p, n):
    fs = sorted(glob.glob(f'{F}/{p}_*.png')); ok = len(fs) >= n
    if not ok and len(fs) >= n // 2:   # plano hecho a 12 por segundo: ffmpeg calcula los intermedios
        d = f'{F}/../int_{p}'; os.makedirs(d, exist_ok=True)
        if len(glob.glob(d + '/*.png')) < n - 2: subprocess.run(f"ffmpeg -v error -y -framerate 12 -pattern_type glob -i '{F}/{p}_*.png' -vf minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1 {d}/%03d.png", shell=True, check=True)
        fs = sorted(glob.glob(d + '/*.png'))
    real = lambda i: next((q for q in (f'{F}/{p}_{i:03d}.png', f'{F}/../f2/{p}_{i:03d}.png') if os.path.exists(q)), None)   # f2: intermedios renderizados de verdad (movimientos rápidos)
    return [real(i) or fs[min(i, len(fs) - 1)] for i in range(n)] if fs else None
yy, xx = np.mgrid[0:H, 0:W].astype('f'); VI = 1 - .42 * np.clip(np.hypot((xx - W / 2) / (W * .78), (yy - H / 2) / (H * .72)) - .35, 0, 1)[..., None] ** 1.5
ANG = np.arctan2(yy - H * .5, xx - W * .5); RAD = np.hypot((xx - W / 2) / W, (yy - H / 2) / H)
def lineas(sem, fuerza):   # líneas de velocidad de anime
    r = np.random.default_rng(sem); v = r.random(220) ** 9; m = np.interp((ANG + math.pi) / 6.2832 * 220, np.arange(221), np.append(v, v[0])); return (m * np.clip((RAD - .3) * 3.2, 0, 1) * fuerza)[..., None]
def letra(tx, tam, col, borde=10):
    f = ImageFont.truetype(FUENTE, tam); b = f.getbbox(tx, stroke_width=borde); im = Image.new('RGBA', (b[2] - b[0] + 40, b[3] - b[1] + 40)); ImageDraw.Draw(im).text((20 - b[0], 20 - b[1]), tx, font=f, fill=col, stroke_width=borde, stroke_fill=(24, 10, 34)); return im
def pega(im, s, cx, cy, esc=1, alfa=1):
    if alfa <= 0 or esc <= 0: return
    s = s.resize((max(1, int(s.width * esc)), max(1, int(s.height * esc))), Image.LANCZOS)
    if alfa < 1: s.putalpha(s.getchannel('A').point(lambda v: int(v * alfa)))
    im.paste(s, (int(cx - s.width / 2), int(cy - s.height / 2)), s)
def rebote(t): return 0 if t <= 0 else 1 + 1.6 * math.exp(-7 * t) * math.cos(11 * t) if t < 1 else 1
KA, VS, PA = letra('KAIRO', 170, (255, 176, 46)), letra('VS', 110, (255, 255, 255)), letra('PAIRA', 170, (255, 74, 66))
LO = Image.open(R + '/bestiario/assets/logo_grevos.webp').convert('RGBA'); LO = LO.resize((860, int(860 * LO.height / LO.width)), Image.LANCZOS); GR, UR = letra('¡JUEGA GRATIS!', 104, (255, 216, 74)), letra('batalla-de-bestias.vercel.app', 54, (255, 255, 255), 7)
FLASH = {('p5', 13): .85, ('p5', 14): .4, ('p5', 15): .15, ('p6', 11): .6, ('p6', 12): .25, ('p7', 15): .55, ('p7', 18): .8, ('p7', 19): .35, ('p2', 9): .3}
def cuadro(p, f, ruta):
    im = Image.open(ruta).convert('RGB').resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2, 70, 2)); a = np.asarray(im, 'f') / 255
    g = a.mean(2, keepdims=True); a = g + (a - g) * 1.34; a = np.clip(a, 0, 1); a = a + .16 * (a - .5) * (1 - np.abs(2 * a - 1))   # color más vivo y algo más de contraste
    q = np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).resize((W // 4, H // 4), Image.BILINEAR), 'f') / 255; q = np.clip(q - .74, 0, 1) * 2.6; b = sum(gaussian_filter(q, (s, s, 0)) * k for s, k in ((3, .45), (11, .4), (34, .5)))
    b = np.asarray(Image.fromarray((np.clip(b, 0, 1) * 255).astype('u1')).resize((W, H), Image.BICUBIC), 'f') / 255 * [1, .82, .55]; a = 1 - (1 - np.clip(a, 0, 1)) * (1 - b * .8); a = a * VI
    if p == 'p4': a = a + lineas(f // 2, .55)
    if p == 'p5' and f < 13: a = a + lineas(f // 2 + 50, .5 * f / 13)
    if p == 'p5' and 13 <= f < 19 or p == 'p7' and 18 <= f < 24: a = a + lineas(f + 90, .5)
    fl = FLASH.get((p, f), 0); a = a + (np.array([1, .95, .82]) - a) * fl; a = a + np.random.default_rng(f).normal(0, .010, (H, W, 1))
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'))
    if p == 'p1':
        t = f / FPS; s = 1 - max(0, (t - 1.75) / .3); pega(im, KA, W / 2, 330, rebote(t - .25), s); pega(im, VS, W / 2, 475, rebote(t - .5), s); pega(im, PA, W / 2, 620, rebote(t - .7), s)
    if p == 'p8':
        t = f / FPS; pega(im, LO, W / 2, 470, rebote(t - .5)); pega(im, GR, W / 2, 770, rebote(t - 1.0) * (1 + .03 * math.sin(t * 7))); pega(im, UR, W / 2, 880, 1, min(1, max(0, (t - 1.3) * 4)))
    return im

# ---------- sonido ----------
def sonido():
    n = int((TOT / FPS + .05) * SR); L, D = np.zeros(n), np.zeros(n); r = np.random.default_rng(3); T = np.arange(n) / SR
    fil = lambda x, a, b=None: sosfilt(butter(2, [a, b] if b else a, 'band' if b else 'low', fs=SR, output='sos'), x)
    def pon(x, t, v=1, pan=0):
        i = int(t * SR); x = x[:max(0, n - i)]
        if len(x): L[i:i + len(x)] += x * v * (1 - max(0, pan)); D[i:i + len(x)] += x * v * (1 + min(0, pan))
    tt = lambda d: np.arange(int(d * SR)) / SR
    def taiko(f=62, d=1.1): t = tt(d); x = np.sin(6.283 * (f * t + f * .9 * (1 - np.exp(-t * 22)) / 22)) * np.exp(-t * 5.5) + .35 * fil(r.normal(size=len(t)), 900) * np.exp(-t * 60); return np.tanh(x * 2)
    def golpe(d=2.2): t = tt(d); x = np.sin(6.283 * (34 * t + 95 * (1 - np.exp(-t * 13)) / 13)) * np.exp(-t * 2.3) * 1.3 + fil(r.normal(size=len(t)), 2600) * np.exp(-t * 7) * 1.1 + fil(r.normal(size=len(t)), 300) * np.exp(-t * 2) * 2.4; return np.tanh(x * 1.7)
    def gong(f=110, d=4): t = tt(d); return sum(np.sin(6.283 * f * k * t + i) * np.exp(-t * (.8 + .5 * i)) / (1 + i * .6) for i, k in enumerate((1, 1.48, 2.07, 2.76, 3.43, 4.21))) * .4 * np.minimum(1, t * 120)
    def metal(d=1.6): t = tt(d); return sum(np.sin(6.283 * f * t) * np.exp(-t * q) for f, q in ((1870, 5), (2790, 6), (3510, 8), (5230, 11), (940, 4))) * .22
    def fuera(d, a=500, b=5000, pico=.7): t = tt(d) / d; x = fil(r.normal(size=len(t)), 200, 6500); e = np.where(t < pico, (t / pico) ** 2.5, ((1 - t) / (1 - pico)) ** 1.5); return x * e * 1.5
    def cuerda(f, d=2.6):   # koto (cuerda pulsada)
        N = int(SR / f); b = r.uniform(-1, 1, N); o = np.zeros(int(d * SR)); 
        for i in range(0, len(o), N): o[i:i + N] = b[:len(o[i:i + N])]; b = .5 * (b + np.roll(b, 1)) * .994
        return o * .55
    def sube(d): t = tt(d); f = 90 * (2 ** (t / d * 3)); return (np.sin(6.283 * np.cumsum(f) / SR) * .3 + fil(r.normal(size=len(t)), 500, 7000) * .5) * (t / d) ** 2.4
    v = fil(r.normal(size=n), 180, 900) * (.10 + .05 * np.sin(T * 1.3)); L += v; D += np.roll(v, 900)
    dr = sum(np.sin(6.283 * f * T + i) for i, f in enumerate((55, 82.4, 110.2))) * .035; L += dr; D += dr
    for i, (f, q) in enumerate(((293.7, .1), (349.2, .55), (440, .95), (587.3, 1.4), (523.3, 1.8))): pon(cuerda(f), q, .5, -.3 + .15 * i)
    pon(gong(), .15, .5); pon(fuera(.55), S('p2', 9) - .4, .5); pon(golpe(), S('p2', 9), .75); pon(taiko(48), S('p2', 30), .5)
    for f in (2, 14): pon(taiko(44, .6), S('p3', f), .55); pon(taiko(40, .6), S('p3', f + 4), .35)
    pon(cuerda(587.3), S('p3', 8), .35); pon(sube(S('p5', 13) - S('p3', 14)), S('p3', 14), .5)
    for i, f in enumerate(range(0, 30, 3)): pon(taiko(70 if i % 4 else 55, .5), S('p4', f), .45 + .02 * i); pon(fuera(.12, pico=.2), S('p4', f + 1), .22, .4 if i % 2 else -.4)
    pon(fuera(.5), S('p5', 13) - .38, .8); pon(golpe(2.6), S('p5', 13), 1.0); pon(metal(), S('p5', 13), .55); pon(gong(147, 3), S('p5', 13), .5)
    t = tt(1.5); pon(np.sin(6.283 * 48 * t) * np.exp(-t * 1.2) * .5, S('p5', 18), .6)
    for f in (0, 5): pon(taiko(40, .6), S('p6', f), .5)
    pon(golpe(1.6), S('p6', 11), .6); t = tt(1.7); pon(sum(np.sin(6.283 * f * t * (1 + .002 * np.sin(t * 30))) for f in (880, 1108.7, 1318.5, 1760)) * np.exp(-t * 1.6) * np.minimum(1, t * 12) * .10, S('p6', 11), 1); pon(sube(S('p7', 15) - S('p6', 12)), S('p6', 12), .55)
    t = tt(.7); pon(fil(r.normal(size=len(t)), 130) * (t / .7) ** 2 * 3.5, S('p7', 0), .7); pon(golpe(3), S('p7', 15), 1.1); pon(golpe(1.6), S('p7', 18), .8); pon(gong(98, 4), S('p7', 16), .5)
    for f in (24, 30, 33, 41, 46): pon(fil(r.normal(size=6000), 1500) * np.exp(-np.arange(6000) / 700) * 2, S('p7', f), .2, r.uniform(-.6, .6))   # piedras que caen
    pon(fuera(.35), S('p8', 7) - .28, .4); pon(golpe(1.2), S('p8', 7), .5); pon(taiko(60), S('p8', 12), .8); pon(gong(110, 4), S('p8', 12), .7); pon(taiko(60), S('p8', 24), .7)
    for i, (f, q) in enumerate(((587.3, 20), (440, 26), (523.3, 32), (587.3, 38), (880, 46))): pon(cuerda(f), S('p8', q), .5, -.3 + .15 * i)
    x = np.stack([L, D], 1); e = np.zeros_like(x)   # algo de sala
    for d, g in ((.031, .22), (.047, .18), (.083, .14), (.131, .1), (.211, .07)): k = int(d * SR); e[k:, 0] += x[:-k, 1] * g; e[k:, 1] += x[:-k, 0] * g
    x = np.tanh((x + e) * .85); x[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None]; x = x / np.abs(x).max() * .92
    w = wave.open(SAL + '.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()

def uno(a): i, p, f, ruta, d = a; cuadro(p, f, ruta).save(f'{d}/{i:04d}.jpg', quality=96)
if __name__ == '__main__':
    d = SAL + '_cuadros'; os.makedirs(d, exist_ok=True); tareas = []; i = 0
    for p, n in ORDEN:
        fs = leer(p, n)
        if fs is None: print('falta', p); sys.exit(1)
        for f in range(n): tareas.append((i, p, f, fs[f], d)); i += 1
    from multiprocessing import Pool
    with Pool(4) as P: P.map(uno, tareas, 4)
    sonido()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', d + '/%04d.jpg', '-i', SAL + '.wav', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', SAL], check=True); os.remove(SAL + '.wav'); print('hecho', SAL)
