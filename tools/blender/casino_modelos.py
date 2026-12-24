# Personajes de la historia de «Los Reyes del Casino»: colado (bigote falso y gabardina), ladron (antifaz y saco), ganzua (palanca) y donRuleta (jefe con sombrero de ruleta).
#   python3 casino_modelos.py nombre [foto|glb|todo]   → assets/models/nv_<nombre>.glb y assets/historia/<nombre>.webp   (TMPN=carpeta temporal, HILOS=1)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nieves_modelos as n
from nieves_modelos import *
def oro(): return M('#ffc93c', .3, .06, .08, metal=.35)
C, S_ = math.cos, math.sin
def cara(piel, pelo=None, ojo_='#2a2230', ceja='#2a1c18', ang=16, nariz=.075):
    p = mate(piel); ball(0, -.405, 1.46, nariz, mate(piel), (1.1, 1, .85)); dos(lambda s: (ojo(s * .155, -.375, 1.56, .085, ojo_, ceja=1, ang=ang, m_ceja=ceja), ball(s * .425, 0, 1.50, .085, p, (.6, 1, 1.2))))
    if pelo: ball(0, .05, 1.62, .43, mate(pelo), (1.03, 1, .86), 4); [ball(x, -.33 + abs(x) * .35, 1.85 - abs(x) * .35, .10, mate(pelo), (1.2, .9, .8)) for x in (-.24, -.12, 0, .12, .24)]
def boca(z=1.34, w=.13, triste=0): line([(x * w, -.395 + abs(x) * .015, z + (.03 if not triste else -.03) * x * x) for x in (-1, -.5, 0, .5, 1)], .014, mate('#5a2424'))
def colado():   # se quiere colar: gabardina, sombrero, gafas de sol y bigote de mentira
    humano('#b58a55', '#f0c09a', pant='#4a3f38', guante='#f0c09a', cab='#f0c09a'); g, o = mate('#b58a55'), mate('#7a5630')
    with H('head'):
        cara('#f0c09a'); boca(1.30, .08); ne = mate('#15161e', rough=.3); dos(lambda s: ball(s * .155, -.425, 1.56, .125, ne, (1.1, .4, .82))); box(0, -.45, 1.59, .12, .03, .03, ne)
        dos(lambda s: [ball(s * (.05 + i * .048), -.455 + i * .014, 1.395 - .010 * i * i, .062 - i * .010, mate('#5a3218'), (1.2, .7, .8)) for i in range(4)])
        cyl((0, 0, 1.76), (0, 0, 1.80), .60, o, .56, 32); cyl((0, 0, 1.79), (0, .01, 2.06), .43, o, .36, 32); ball(0, .01, 2.05, .36, o, (1, 1, .28)); toro((0, 0, 1.84), .425, .04, mate('#2a2028'), s=(1, 1, 1.4))
    with H('chest'):
        cyl((0, 0, .98), (0, .0, .34), .33, g, .46, 28); dos(lambda s: placa([(0, 0), (.17, .05), (.20, .25), (.03, .22)] if s > 0 else [(0, 0), (-.03, .22), (-.20, .25), (-.17, .05)], .05, mate('#c89c66'), (s * .03, -.29, .88), (12, 0, 0), .02)); toro((0, 0, .66), .385, .045, o, s=(1, 1, 1.4)); box(0, -.425, .66, .13, .05, .13, oro(), bev=.02); [ball(s * .10, -.385 - (.80 - z) * .16, z, .028, o) for s in (-1, 1) for z in (.80, .52)]
        toro((0, 0, 1.12), .24, .08, mate('#c89c66'), s=(1.1, 1.05, 1.2))
    with H('arm.R'): w = mate('#f4efe0'); placa([(-.17, -.22), (.17, -.22), (.17, .22), (-.17, .22)], .02, w, (-.63, -.30, .56), (-12, 0, 0), .005); [box(-.63, -.315, .66 - i * .07, .24, .01, .02, mate('#6a6a7a'), (-12, 0, 0)) for i in range(4)]   # periódico con agujeros
def ladron():   # jersey de rayas, antifaz, gorro y saco con el dólar
    humano('#e8e4ee', '#e6b28a', pant='#2c2f42', guante='#22242e', cab='#e6b28a'); ne = mate('#22242e')
    with H('chest'): [toro((0, 0, z), r, .052, ne, s=(1.02, .80, 1)) for z, r in ((1.02, .27), (.86, .325), (.70, .325))]; toro((0, 0, .58), .285, .05, mate('#6a4326'), s=(1.05, .86, 1.2)); box(0, -.26, .58, .12, .05, .10, oro(), bev=.02)
    def m(s):
        with H('arm.L' if s > 0 else 'arm.R'): [toro((s * (.42 + .055 * i), -.012 * i, .94 - .085 * i), .118, .028, ne, (0, s * -33, 0)) for i in range(3)]
    dos(m)
    with H('head'):
        ball(0, -.02, 1.565, .425, ne, (1.03, .99, .30), 4); cara('#e6b28a', ang=20); dos(lambda s: ball(s * .155, -.372, 1.56, .088, mate('#ffffff', var=0), (1, .5, 1.0))); dos(lambda s: ojo(s * .155, -.385, 1.56, .080, '#2a2230', ceja=1, ang=20, m_ceja='#0e0f16')); boca(1.32, .11)
        ball(0, .03, 1.72, .435, mate('#3a3f5a'), (1.02, 1, .72), 4); toro((0, .02, 1.70), .425, .06, mate('#2c2f46'), s=(1.02, 1, 1.2)); ball(0, .03, 2.05, .07, mate('#2c2f46')); [ball(S_(a) * .36, -C(a) * .355, 1.24 + (a * a) * .05, .016, mate('#7a5a48')) for a in [k * .16 for k in range(-4, 5)]]
    with H('arm.L'): sc_ = mate('#c89a5a', bump=.1); x, y = .70, -.10; ball(x, y + .06, .30, .27, sc_, (1, .95, 1.05), 4); cyl((x - .03, y - .02, .50), (x - .05, y - .04, .62), .07, sc_, .13); toro((x - .03, y - .02, .52), .085, .025, mate('#7a4a22')); w = mate('#5a3416'); line([(x + .09 * C(a) * (1 if a < 3.3 else 1), y - .205, .33 + .055 * S_(a) + (.055 if a < 3.3 else -.055)) for a in [.6 + k * .35 for k in range(8)]], .018, w); cyl((x, y - .20, .18), (x, y - .20, .45), .014, w)
    with H('arm.R'): x, y = -.61, -.17; cyl((x, y + .16, .46), (x, y - .12, .52), .055, ne); cyl((x, y - .12, .52), (x, y - .22, .54), .06, ne, .095); cyl((x, y - .22, .54), (x, y - .235, .543), .085, M('#fff2a0', .3, 2.2, 0), n=18)   # linterna
def ganzua():   # corpulento con palanca: pega fuerte
    humano('#33384e', '#c98f68', ancho=1.22, pant='#23263a', guante='#7a3a2a', cab='#c98f68'); ne = mate('#15161e'); ro = mate('#c8323e')
    with H('chest'): box(0, -.29, .84, .52, .10, .40, mate('#454c68'), bev=.05); [box(s * .16, -.35, .74, .16, .06, .16, mate('#2a2f44'), bev=.02) for s in (-1, 1)]; toro((0, 0, 1.13), .29, .10, ro, s=(1.15, 1.05, .9)); placa([(-.24, .08), (.24, .08), (0, -.26)], .05, ro, (0, -.33, 1.06), (-10, 0, 0), .02); toro((0, 0, .58), .33, .05, mate('#6a4326'), s=(1.1, .86, 1.2))
    with H('head'):
        cara('#c98f68', ang=26, ceja='#15161e', nariz=.09); ball(0, -.02, 1.565, .428, ne, (1.03, .99, .25), 4); dos(lambda s: ojo(s * .155, -.385, 1.56, .078, '#8a2a2a', ceja=1, ang=26, m_ceja='#0e0f16')); boca(1.30, .14, 1); ball(0, .05, 1.70, .425, mate('#5a2c1a'), (1.03, 1, .66), 4); [crystal(x, -.10 + abs(x) * .3, 1.86, .30, .10, mate('#5a2c1a'), (18, x * 60)) for x in (-.26, -.13, 0, .13, .26)]; ball(0, -.30, 1.23, .15, mate('#5a2c1a'), (1.4, .8, .6))
    with H('arm.R'): x, y = -.74, -.16; a = M('#c8323e', .35, 0, .1, metal=.25); line([(x, y + .12, .26), (x, y + .02, .50), (x, y - .22, 1.02), (x, y - .30, 1.18), (x, y - .40, 1.25), (x, y - .50, 1.20)], .042, a); ball(x, y - .50, 1.20, .05, a); placa([(-.05, 0), (.05, 0), (.07, -.13), (-.07, -.13)], .03, a, (x, y + .12, .27), (-22, 0, 0))
def donRuleta():   # jefe de la banda: sombrero con una ruleta que gira, traje rojo y bastón-dado
    humano('#8a1f34', '#e2a67e', ancho=1.26, pant='#5a1424', guante='#f4efe8', bota='#1a1418', cab='#e2a67e'); ro, or_, ne, bl = mate('#8a1f34'), oro(), mate('#1a1420'), mate('#f6f2ea')
    with H('chest'):
        ball(0, -.03, .78, .37, ro, (1.22, .92, 1.02), 4); placa([(-.13, .26), (.13, .26), (.06, -.22), (-.06, -.22)], .05, bl, (0, -.345, .90), (-6, 0, 0), .01); dos(lambda s: placa([(.05, .28), (.24, .20), (.10, -.22), (.03, -.24)] if s > 0 else [(-.05, .28), (-.03, -.24), (-.10, -.22), (-.24, .20)], .05, mate('#c8324a'), (s * .03, -.365, .90), (-6, 0, 0), .015))
        dos(lambda s: mesh([(0, 0, 0), (s * .15, -.02, .08), (s * .15, -.02, -.08)], [(0, 1, 2), (2, 1, 0)], or_, loc=(0, -.42, 1.12))); ball(0, -.43, 1.12, .045, or_); line([(-.22, -.38, .70), (-.10, -.42, .63), (.05, -.43, .62), (.2, -.40, .69)], .016, or_); toro((0, 0, .54), .36, .05, ne, s=(1.12, .88, 1.2)); [ball(0, -.40, z, .025, or_) for z in (.74, .84)]
    with H('head'):
        cara('#e2a67e', ang=24, ceja='#1a1420', nariz=.10, ojo_='#5a1a1a'); ball(0, .06, 1.56, .425, ne, (1.03, .98, .9), 4); ball(0, -.03, 1.50, .425, mate('#e2a67e'), (1.0, .98, .86), 4); toro((.155, -.425, 1.56), .11, .014, or_, (90, 0, 0)); boca(1.27, .14); ball(.06, -.425, 1.265, .025, or_)
        dos(lambda s: [ball(s * (.05 + i * .055), -.45 + i * .022, 1.375 + .012 * i * i, .064 - i * .010, ne, (1.3, .7, .8)) for i in range(5)])
        cyl((0, 0, 1.78), (0, 0, 1.83), .60, ne, .60, 36); cyl((0, 0, 1.82), (0, 0, 1.98), .42, ne, .44, 32); toro((0, 0, 1.86), .425, .035, or_)
    J['ruleta'] = (0, 0, 2.0)
    with H('ruleta'):
        cyl((0, 0, 1.98), (0, 0, 2.08), .56, mate('#5a3018'), .60, 36); toro((0, 0, 2.08), .585, .035, or_)
        for i in range(12): a, b = i * .5236, (i + 1) * .5236; mesh([(C(a) * .24, S_(a) * .24, 2.13), (C(a) * .55, S_(a) * .55, 2.10), (C((a + b) / 2) * .56, S_((a + b) / 2) * .56, 2.10), (C(b) * .55, S_(b) * .55, 2.10), (C(b) * .24, S_(b) * .24, 2.13)], [(0, 1, 2, 3, 4)], mate(('#d8323e', '#1a1420')[i % 2] if i else '#2aa85a', var=0)); [cyl((C(i * 1.5708) * .0, S_(i * 1.5708) * .0, 2.17), (C(i * 1.5708) * .22, S_(i * 1.5708) * .22, 2.17), .02, or_) for i in range(4)]
        cyl((0, 0, 2.08), (0, 0, 2.15), .25, or_, .22, 24); cyl((0, 0, 2.15), (0, 0, 2.30), .05, or_, .03); ball(0, 0, 2.32, .065, or_); ball(.40, .10, 2.155, .05, bl)
    with H('arm.R'):
        x, y = -.76, -.18; cyl((x, y, .04), (x, y, 1.0), .035, ne); toro((x, y, .92), .05, .02, or_); box(x, y, 1.12, .24, .24, .24, bl, (0, 0, 20), .04); pi_ = mate('#c8323e', var=0); q = lambda a, b: (x + .125 * S_(.349) + a * C(.349), y - .125 * C(.349) + a * S_(.349), 1.12 + b); [ball(*q(a, b), .026, pi_) for a, b in ((-.06, -.06), (.06, .06), (0, 0), (-.06, .06), (.06, -.06))]
def persona(tono, L):   # gente de los diálogos con las piezas del control de la puerta (casino_props.py): L = 'pieza:color pieza…'
    import casino_props as g
    for q in ('piel:' + tono + ' manos:' + tono + ' ojosA ' + L).split():
        f, c = (q.split(':') + ['#ffffff'])[:2]; g.C = lambda x, c=c, **k: mate(c if x == '#ffffff' and not k else x, var=0, **k)
        with H('root'): getattr(g, f)()
    persona.solo = 1
def enroque(): persona('#ffd9b8', 'calva:#d8d8e2 cejasB:#d8d8e2 bigote_fino:#d8d8e2 monoculo bocaB traje_t:#7a2436 traje_f')
def clienta(): persona('#f0c09a', 'pelo_melena:#e0a030 pamela:#f4e8d0 cejasA:#b87a20 labios pestanas pendientes vestido_t:#d8407a vestido_f')
def cliente(): persona('#c98f68', 'pelo_corto:#2a2030 cejasA:#2a2030 bigote:#2a2030 bocaA traje_t:#2f6a8a traje_f')
def capataz(): persona('#e6b28a', 'pelo_base:#6a3a22 casco_obra:#ffc21f cejasB:#6a3a22 barba:#6a3a22 bocaB cuero_t:#e8742a cuero_f')
def amigo(): persona('#8a5a3c', 'pelo_tupe:#23202e cejasA:#23202e gafas_sol bocaA cuero_t:#3a6a4a cuero_f')
def carlh(): persona('#f0c09a', 'pelo_rizo:#2a2030 cejasA:#2a2030 bocaA cuero_t:#e88fb4 cuero_f')   # Carl antes de la fusión
def crupier(): persona('#ffd9b8', 'pelo_corto:#1f1c28 cejasB:#1f1c28 bigote_fino:#1f1c28 bocaB jersey_t:#f4f1ea jersey_f')
def botin():   # el tesoro del casino: cofre con fichas y oro (minijuego del apagón)
    w, o = M('#7a3a22', .5, 0, .14, 3), oro(); persona.solo = 1
    with H('root'):
        box(0, 0, .32, 1.3, .8, .62, w, bev=.06); [box(x, 0, .32, .10, .84, .66, o, bev=.02) for x in (-.5, 0, .5)]; box(0, -.43, .45, .24, .06, .26, o, bev=.03); cyl((0, -.47, .45), (0, -.48, .45), .045, mate('#2a1a14'))
        cyl((-.65, .52, .86), (.65, .52, .86), .40, w, n=30); [cyl((x - .05, .52, .86), (x + .05, .52, .86), .42, o, n=30) for x in (-.5, 0, .5)]; ball(0, 0, .60, .56, o, (1.05, .66, .42)); random.seed(5)
        for i in range(34): a, r = random.uniform(0, 6.28), random.uniform(0, .5); x, y = C(a) * r * 1.05, S_(a) * r * .62; z = .64 + .22 * (1 - (r / .55) ** 2); t = (random.uniform(-30, 30), random.uniform(-30, 30), 0); q = cyl((0, 0, -.025), (0, 0, .025), .11, mate(random.choice(('#e0283a', '#2f6fe0', '#1fa86a', '#8a3ad8', '#ffc93c', '#ffc93c'))), n=20); q.location = (x, y, z); q.rotation_euler = [R(v) for v in t]
PJ = {k: globals()[k] for k in 'colado ladron ganzua donRuleta enroque clienta cliente capataz amigo carlh crupier botin'.split()}
def clips(k):
    c = hum()
    if k == 'donRuleta':
        for q, v in c.items():   # la ruleta del sombrero no para de girar
            T_ = v[-1][0]; v2 = [(t, {**p, 'ruleta': [(Y, 360 * t / T_)]}) for t, p in v]; c[q] = v2
        c['idle'] = [(i * .4, {**P(-.006 * (i % 2), head=[(X, 3 * (i % 2))]), 'ruleta': [(Y, i * 90)]}) for i in range(5)]
    return c
n.clips = clips
if __name__ == '__main__':
    k = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else 'todo'
    if k == 'lista': print(*PJ); sys.exit()
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; random.seed(3); PJ[k](); luces()
    if q != 'glb': foto(k)
    if q != 'foto' and not hasattr(persona, 'solo'): monta(k)
