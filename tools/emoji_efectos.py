# Emojis animados de skin: encuadre cercano (medio cuerpo) + efectos dibujados según el gesto (lo usa fotos_skins.py con exec).
import json, math, random
from PIL import ImageDraw, ImageFilter
TAU = 2 * math.pi; NEGRO = (43, 24, 16, 255); Z = 3   # se dibuja a 480 y se reduce a 160
def poli(d, P, c, g=7):   # polígono con borde oscuro redondeado, como los demás emojis
    d.line(P + [P[0], P[1]], fill=NEGRO, width=g * 2, joint='curve'); d.polygon(P, fill=c)
def pts(f, x, y, s, a=0, n=36): return [(x + s * (u * math.cos(a) - v * math.sin(a)), y + s * (u * math.sin(a) + v * math.cos(a))) for u, v in (f(i / n) for i in range(n))]
def _cor(t): t *= TAU; return .062 * 16 * math.sin(t) ** 3, -.062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
def _gota(t): t *= TAU; return .62 * math.sin(t) * math.sin(t / 2) ** 1.4, -math.cos(t)
def _llama(t): t *= TAU; return .62 * math.sin(t) * (.55 + .45 * math.sin(t / 2) ** 3) + .12 * math.sin(2 * t), -math.cos(t) * 1.05
def estrella(d, x, y, s, a, c): poli(d, [(x + s * (1 if i % 2 == 0 else .46) * math.sin(i * TAU / 10 + a), y - s * (1 if i % 2 == 0 else .46) * math.cos(i * TAU / 10 + a)) for i in range(10)], c, 5)
def destello(d, x, y, s, c=(255, 246, 190, 255)): poli(d, [(x + s * (1 if i % 2 == 0 else .24) * math.sin(i * TAU / 8), y - s * (1 if i % 2 == 0 else .24) * math.cos(i * TAU / 8)) for i in range(8)], c, 4)
def copo(d, x, y, s, a):
    for w, c in ((11, (40, 86, 150, 255)), (5, (235, 250, 255, 255))):
        for i in range(3):
            q = a + i * math.pi / 3; dx, dy = s * math.cos(q), s * math.sin(q); d.line([(x - dx, y - dy), (x + dx, y + dy)], fill=c, width=w)
            for e in (-1, 1):
                for h in (-.6, .6): d.line([(x + e * dx * .55, y + e * dy * .55), (x + e * dx * .55 + s * .32 * math.cos(q + h) * e, y + e * dy * .55 + s * .32 * math.sin(q + h) * e)], fill=c, width=w - 1)
def nota(d, x, y, s, a, c, doble):
    r = lambda u, v: (x + s * (u * math.cos(a) - v * math.sin(a)), y + s * (u * math.sin(a) + v * math.cos(a)))
    for g, col in ((5, NEGRO), (0, c)):
        w = round(s * .17) + g * 2
        def cab(u, v): P = [r(u + .30 * math.cos(t * TAU / 20), v + .22 * math.sin(t * TAU / 20) - .1 * math.cos(t * TAU / 20)) for t in range(20)]; d.polygon(P, fill=col); g and d.line(P + P[:2], fill=col, width=g * 2, joint='curve')
        if doble: cab(-.5, .7); cab(.42, .5); d.line([r(-.27, .66), r(-.27, -.6), r(.65, -.82), r(.65, .46)], fill=col, width=w, joint='curve'); d.line([r(-.27, -.42), r(.65, -.64)], fill=col, width=w + 4)
        else: cab(-.1, .7); d.line([r(.14, .66), r(.14, -.7), r(.6, -.35), r(.52, .05)], fill=col, width=w, joint='curve')
def vena(d, x, y, s):   # marca de enfado
    for w, c in ((round(s * .62), NEGRO), (round(s * .34), (232, 38, 38, 255))):
        for i in range(4):
            q = i * TAU / 4 + .5; f = lambda r, h: (x + s * r * math.cos(q + h), y + s * r * math.sin(q + h)); d.line([f(1.05, -.42), f(.42, 0), f(1.05, .42)], fill=c, width=w, joint='curve')
def rayitas(d, x, y, r0, r1, angs, c=(255, 196, 40, 255)):   # rayas de risa o de susto alrededor de la cabeza
    for a in angs:
        P, Q = (x + r0 * math.cos(a), y + r0 * math.sin(a)), (x + r1 * math.cos(a), y + r1 * math.sin(a)); d.line([P, Q], fill=NEGRO, width=19); d.line([P, Q], fill=c, width=9)
QUIEN = ['']
def efectos(g, i, N, hx, hy, R, rnd):   # devuelve (detrás, delante). hx, hy = centro de la cabeza; R = su radio; todo en 480
    A, B = Image.new('RGBA', (480, 480)), Image.new('RGBA', (480, 480)); a, b = ImageDraw.Draw(A), ImageDraw.Draw(B); k = i / N; wr = lambda v: v % 1
    pop = lambda q: max(0, min(1, q / .15, (1 - q) / .2))
    if g == 'fiesta':
        for j in range(26):
            q = wr(k + rnd.random()); x0, c = rnd.random() * 480, rnd.choice([(255, 80, 110), (80, 200, 255), (255, 214, 60), (120, 230, 120), (190, 120, 255)]) + (255,); y = -30 + q * 540; w, h, t = 9 + rnd.random() * 6, 14 + rnd.random() * 8, rnd.random() * TAU + k * TAU * rnd.choice([1, 2, -1]); x = x0 + 16 * math.sin(k * TAU + j)
            sq = abs(math.cos(t * 1)) * .8 + .2; P = [(x + u * w * math.cos(t) - v * h * sq * math.sin(t), y + u * w * math.sin(t) + v * h * sq * math.cos(t)) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; poli(b if j % 3 == 0 else a, P, c, 3)
    elif g == 'musica':
        for j in range(4):
            q = wr(k + j / 4); s = 1 if j % 2 else -1; nota(b, hx + s * (R * .95 + 42 * q) + 14 * math.sin(q * TAU * 1.5), hy + R * .55 - q * (R * 1.5 + 40), 42 * pop(q) + .1, .25 * math.sin(q * TAU), [(255, 214, 60, 255), (90, 200, 255, 255), (255, 110, 170, 255), (140, 230, 120, 255)][j], j % 2) if pop(q) > .1 else None
    elif g == 'amor':
        for j in range(5):
            q = wr(k + j / 5); s = [-1, 1, -.55, .7, 1.15][j]; z = 34 * pop(q) * (1.1 - .1 * j % 2)
            if z > 4: poli(b if j != 2 else a, pts(_cor, hx + s * R * 1.05 + 14 * math.sin(q * TAU + j), hy + R * .5 - q * (R * 1.6 + 30), z, .2 * math.sin(q * TAU + j)), (255, 72, 116, 255), 6)
    elif g == 'brillo':
        for j in range(6):
            q = wr(k * 1 + j / 6); an = -2.9 + j * .95 * 1.0; z = 36 * math.sin(q * math.pi) ** 1.5
            if z > 5: (estrella(b, hx + R * 1.25 * math.cos(an), hy + R * 1.1 * math.sin(an), z, q * 1.2, (255, 214, 60, 255)) if j % 2 else destello(b, hx + R * 1.3 * math.cos(an), hy + R * 1.15 * math.sin(an), z * 1.25))
    elif g == 'frio':
        for j in range(9): q = wr(k + rnd.random()); copo(b if j % 3 == 0 else a, rnd.random() * 480 + 18 * math.sin(k * TAU + j), -30 + q * 540, 17 + rnd.random() * 13, q * 2)
        q = wr(k * 2); z = 26 * pop(q); z > 3 and poli(b, pts(_gota, hx + R * .95, hy - R * .25 + q * 34, z), (120, 205, 255, 255), 6)
    elif g == 'enfado':
        if k > .2: vena(b, hx + R * .82, hy - R * .82, 30 * min(1, (k - .2) / .12) * (1 + .12 * math.sin(k * TAU * 5)) * min(1, (1 - k) / .08 + .05))
        for s in (-1, 1):
            for j in range(3):
                q = (k - .38 - j * .09) / .45
                if 0 < q < 1: r = (13 + 20 * q); al = round(255 * (1 - q) ** .7); x, y = hx + s * (R * .95 + 80 * q), hy - 12 - 46 * q; b.ellipse((x - r - 5, y - r - 5, x + r + 5, y + r + 5), fill=NEGRO[:3] + (al,)); b.ellipse((x - r, y - r, x + r, y + r), fill=(245, 245, 250, al))
    elif g == 'fuego':
        F1, F2, F3 = ((40, 205, 84), (200, 255, 150), (12, 90, 40)) if QUIEN[0] == 'artur_heroe' else ((255, 96, 24), (255, 210, 60), (150, 40, 10))   # Artur superhéroe: fuego esmeralda
        for j in range(9):
            q = wr(k * 2 + j * .37); x = 40 + j * 50; z = (46 + 26 * math.sin(k * TAU * 2 + j * 2.1)) * (1.15 if j in (0, 1, 7, 8) else .8); y = 480 - z * .55
            poli(a, pts(_llama, x, y - 14, z, .12 * math.sin(k * TAU * 2 + j)), F1 + (255,), 6); a.polygon(pts(_llama, x, y + z * .18 - 8, z * .58, .1 * math.sin(k * TAU * 2 + j)), fill=F2 + (255,))
        for j in range(12): q = wr(k + rnd.random()); x, y = rnd.random() * 480 + 14 * math.sin(k * TAU + j), 470 - q * 460; r = 7 * (1 - q) + 2; b.ellipse((x - r - 3, y - r - 3, x + r + 3, y + r + 3), fill=F3 + (255,)); b.ellipse((x - r, y - r, x + r, y + r), fill=F2 + (255,))
    elif g == 'risa':
        m = .5 + .5 * math.sin(k * TAU * 6); rayitas(b, hx, hy, R * 1.18 + 8 * m, R * 1.42 + 14 * m, [-2.75, -2.35, -.8, -.4])
        for s in (-1, 1):
            for j in range(2): q = wr(k * 2 + j / 2); z = 20 * pop(q); z > 3 and poli(b, pts(_gota, hx + s * (R * .85 + 62 * q), hy + R * .42 - 58 * math.sin(q * math.pi) + 46 * q, z, s * (1.9 - 1.3 * q) * -1), (120, 205, 255, 255), 5)
    elif g == 'llanto':
        for s in (-1, 1):
            for j in range(4): q = wr(k * 2 + j / 4 + (s > 0) * .12); z = 24 * pop(q); z > 3 and poli(b, pts(_gota, hx + s * (R * .72 + 78 * q), hy + R * .5 - 48 * math.sin(q * math.pi) + 120 * q * q, z, -s * (1.5 - 1.3 * q)), (110, 195, 255, 255), 5)
    return A, B
def emoji(n, fr):
    QUIEN[0] = n
    J = json.load(open(f'{D}/{n}.json')); us = [bbox(f) for f in fr]; u = (min(b[0] for b in us), min(b[1] for b in us), max(b[2] for b in us), max(b[3] for b in us))
    w, h = u[2] - u[0], u[3] - u[1]; s = max(w * 1.12, h * .86); X = (u[0] + u[2]) / 2; top = u[1] - .1 * s; caja = (round(X - s / 2), round(top), round(X + s / 2), round(top + s)); e = 480 / s; out = []
    for i, f in enumerate(fr):
        q = f.crop(caja).resize((480, 480), Image.LANCZOS); nx, ny = J['neck'][i] if J['neck'] else (X, u[1] + h * .45); nx, ny = (nx - caja[0]) * e, (ny - caja[1]) * e; ty = (us[i][1] - caja[1]) * e
        R = max(78, min(125, (ny - ty) * .52)); hy = max(ny - R * 1.02, R * .9 + 40); A, B = efectos(J['g'], i, len(fr), nx, hy, R, random.Random(n)); A.alpha_composite(q); A.alpha_composite(B); out.append(A.resize((160, 160), Image.LANCZOS))
    out[0].save(f'bestiario/assets/emo/skin/{n}_anim.webp', save_all=True, append_images=out[1:], duration=83, loop=0, quality=78, method=4)
