#!/usr/bin/env python3
# Plaza nevada: a partir de assets/social/plaza.webp pinta la nieve en lo que mira hacia arriba y hiela el agua.
# Saca dos capas transparentes que se ponen encima: plaza_nieve1.webp (primeros copos: manchas) y plaza_nieve2.webp (todo cubierto).
# Uso: python3.11 tools/plaza_nieve.py [salida]      Si el usuario pasa su propia imagen nevada (mismo encuadre), se usa en lugar de la 2.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
A = 'bestiario/assets/social/'; out = sys.argv[1] if len(sys.argv) > 1 else A
im = Image.open(A + 'plaza.webp').convert('RGB'); W, H = im.size; K = W / 941
a = np.asarray(im).astype(np.float32) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(2), a.min(2); sat = (mx - mn) / np.maximum(mx, 1e-3); lum = .3 * r + .59 * g + .11 * b
rng = np.random.default_rng(7)
def ruido(s, o=3):
    t = np.zeros((H, W), np.float32); am = 1
    for i in range(o):
        q = max(4, int(s / 2 ** i)); z = rng.random((H // q + 3, W // q + 3)).astype(np.float32); z = nd.zoom(z, q, order=3)[:H, :W]; t += am * z; am *= .5
    return (t - t.min()) / (t.max() - t.min())
def pol(*L):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for t in L: d.polygon([(float(p.split(',')[0]) * K, float(p.split(',')[1]) * K) for p in t.split()], fill=255)
    return np.asarray(m).astype(np.float32) / 255
bl = lambda x, s: nd.gaussian_filter(x, s * K); ss = lambda x, p, q: np.clip((x - p) / (q - p), 0, 1) ** 2 * (3 - 2 * np.clip((x - p) / (q - p), 0, 1))
suave = bl(lum, 5)
verde = ss(g - np.maximum(r, b * .95), .03, .12)
hier = verde * ss(r, .22, .36); copa = verde * (1 - ss(r, .22, .36))          # césped y setos (verde amarillo) · árboles (verde azulado)
sube = ss(suave - bl(lum, 26), -.05, .06)                                       # partes más claras que su alrededor: miran hacia arriba
piedra = ss(lum, .56, .74) * (1 - ss(sat, .24, .4)) * (1 - verde)               # losas y tapas de los muros
n1, n2 = ruido(90), ruido(28)
m = np.zeros((H, W), np.float32)
def alto(mask):   # 0 arriba … 1 abajo, dentro de cada tramo vertical seguido de la máscara
    q = nd.binary_opening(mask > .5, iterations=int(3 * K)); ar = np.zeros((H, W), np.float32); ab = np.zeros((H, W), np.float32); c = np.zeros(W, np.float32)
    for y in range(H): c = np.where(q[y], c + 1, 0); ar[y] = c
    c[:] = 0
    for y in range(H - 1, -1, -1): c = np.where(q[y], c + 1, 0); ab[y] = c
    return np.where(q, ar / np.maximum(ar + ab, 1), 1)
m = np.maximum(m, ss(hier, .1, .6) * (.97 - .1 * (1 - sube)))
m = np.maximum(m, copa * (1 - ss(bl(alto(copa), 3) + (n2 - .5) * .45, .3, .5)) * .97)
m = np.maximum(m, piedra * (.72 + .28 * ss(n1, .3, .55)) * .93)
# tejados y toldos
TE = pol('140,260 200,190 250,170 340,132 430,150 500,205 528,235 515,330 465,325 462,240 390,222 325,250 318,375 250,395 170,340', '425,30 470,0 575,0 658,75 640,95 575,28 545,105 440,70',
         '592,1015 640,985 745,930 800,932 870,985 912,1070 905,1095 818,1150 730,1030 632,1018', '0,630 70,575 195,568 220,640 95,712 5,672', '15,985 30,955 165,920 176,965 60,1032 18,1010')
teja = TE * ss(sat, .25, .45); m = np.maximum(m, teja * (1 - ss(bl(alto(teja), 4) + (n2 - .5) * .5, .6, .8)) * .95)
toldo = pol('0,630 70,575 195,568 220,640 95,712 5,672', '15,985 30,955 165,920 176,965 60,1032 18,1010'); m = np.maximum(m, toldo * ss(n2, .2, .5) * .9)
madera = ss(r - b, .22, .35) * (1 - verde) * ss(lum, .42, .6) * (1 - ss(lum, .72, .82)); m = np.maximum(m, madera * ss(sube + (n2 - .5) * .6, .45, .8) * .8)
# lo que se queda limpio: carteles, escudo, coronas, fuego, ventanas y luces
no = pol('352,498 505,456 530,520 372,576', '560,1160 760,1210 752,1304 558,1238', '320,250 390,222 465,245 455,350 400,372 328,335', '445,690 532,690 530,785 445,785', '628,1018 768,1070 755,1155 628,1115', '340,362 452,362 455,470 345,478', '660,405 820,425 800,505 668,480', '262,410 325,410 325,480 262,480', '495,360 552,360 552,420 495,420')
luz = ss(r - b, .3, .5) * ss(lum, .68, .8); no = np.maximum(no, bl(np.maximum(luz, 0), 2) * 1.2); m *= 1 - np.clip(bl(no, 1.5), 0, 1)
# agua → hielo
azul = ss(b - r, .3, .5) * ss(g - r, .1, .25); ag = pol('362,740 620,740 620,900 362,900', '0,1440 150,1440 150,1672 0,1672', '215,1540 600,1540 600,1672 215,1672', '840,110 941,110 941,220 840,220')
azul = nd.grey_closing(azul * ag, int(5 * K))
m = bl(np.clip(m, 0, 1), .8)
det = np.clip(lum - bl(lum, 14), -.2, .2); som = np.clip(bl(lum, 7), 0, 1)
nieve = np.stack([.80 + .19 * som + det * .55, .86 + .135 * som + det * .5, .97 + .03 * som + det * .3], 2)
gr = np.abs(ruido(60, 2) - .5) < .012; gr2 = np.abs(ruido(44, 2) - .5) < .010; griet = bl((gr | gr2).astype(np.float32), .7)
hl = .55 + .5 * (n1 - .3) * .5; hielo = np.stack([.58 + .22 * n1 + griet * .3, .82 + .1 * n1 + griet * .15, .95 + .04 * n1 + griet * .05], 2) * (0.92 + .35 * np.clip(det, -.1, .2))[..., None]
def capa(mk, hz):
    al = np.maximum(mk, hz); c = np.where((hz > mk)[..., None], hielo, nieve); return Image.fromarray((np.dstack([np.clip(c, 0, 1), np.clip(al, 0, 1)]) * 255).astype(np.uint8), 'RGBA')
capa(m, azul * .97).save(out + 'plaza_nieve2.webp', quality=70, alpha_quality=70, method=6)
capa(m * ss(n2 * .6 + n1 * .4 + (sube - .5) * .12, .5, .62), azul * 0).resize((941, 1672)).save(out + 'plaza_nieve1.webp', quality=78, alpha_quality=70, method=6)
Image.alpha_composite(im.convert('RGBA'), capa(m, azul * .97)).convert('RGB').resize((941, 1672)).save(sys.argv[2] if len(sys.argv) > 2 else '/dev/null', 'PNG') if len(sys.argv) > 2 else None
