# Personajes de la historia de «La Brigada del Fogón»: tomate y zanahoria (se fugan de la despensa), cucaracha (la cocina sucia de Peipo), factura (con patas) y cobrador (el jefe).
#   python3 fogon_modelos.py nombre [foto|glb|todo]   → assets/models/nv_<nombre>.glb y assets/historia/<nombre>.webp   (TMPN=carpeta temporal, HILOS=1)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nieves_modelos as n
from nieves_modelos import *
from casino_modelos import oro, boca, persona, C, S_
def patas(sep, z, r, bota, piel=None, brazo=None, bx=.46, bz=.78, guante='#ffffff'):   # piernas y brazos cortos para cuerpos redondos
    J.update({'chest': (0, 0, z), 'arm.L': (bx, 0, bz), 'arm.R': (-bx, 0, bz), 'leg.L': (sep, 0, z), 'leg.R': (-sep, 0, z)})
    def lado(s):
        with H('leg.L' if s > 0 else 'leg.R'): cap((s * sep, 0, z), (s * sep, 0, .14), r, mate(piel), r * .9); ball(s * sep, -.06, .09, .14, mate(bota), (.95, 1.4, .68)); box(s * sep, -.05, .02, .26, .37, .04, mate('#15161e'), bev=.015)
        with H('arm.L' if s > 0 else 'arm.R'): cap((s * bx, 0, bz), (s * (bx + .17), -.06, bz - .20), r * .9, mate(brazo or piel), r * .8); ball(s * (bx + .20), -.12, bz - .28, .125, mate(guante))
    dos(lado)
def carita(z, y, sep=.15, r=.10, ang=20, ceja='#2a1418', w=.12, bz=None): dos(lambda s: ojo(s * sep, y, z, r, '#2a1a20', ceja=1, ang=ang, m_ceja=ceja)); line([(x * w, y - .03 + abs(x) * .02, (bz or z - .22) - .04 * x * x) for x in (-1, -.5, 0, .5, 1)], .018, mate('#4a1418'))
def tomate():
    r, v = M('#e8372c', .28, .03, .10, 2), mate('#3f9a3a'); patas(.19, .36, .085, '#ffffff', '#3f9a3a', guante='#fff6e8')
    with H('chest'):
        ball(0, 0, .80, .52, r, (1.06, 1, .88), 4); carita(.86, -.475); dos(lambda s: ball(s * .30, -.40, .72, .07, mate('#ff8a7a'), (1, .5, .7)))
        cyl((0, 0, 1.20), (.03, .02, 1.42), .045, v, .06); [mesh([(0, 0, 1.27), (.13 * C(a - .5), .13 * S_(a - .5), 1.25), (.40 * C(a), .40 * S_(a), 1.12), (.13 * C(a + .5), .13 * S_(a + .5), 1.25)], [(0, 1, 2), (0, 2, 3), (2, 1, 0), (3, 2, 0)], v) for a in [i * 1.0472 for i in range(6)]]
    with H('arm.R'): x = -.66; m = M('#d8dce8', .3, 0, .05, metal=.5); cyl((x, -.12, .42), (x, -.30, .92), .028, m); box(x, -.32, .96, .17, .03, .05, m, (-20, 0, 0), .01); [cyl((x + i * .065, -.325, .97), (x + i * .065, -.385, 1.14), .016, m) for i in (-1, 0, 1)]   # tenedor
def zanahoria():
    a, v = M('#ff8a1f', .45, .03, .12, 2), mate('#4aa83a'); patas(.13, .34, .08, '#6a3a22', '#ff8a1f', bx=.33, bz=.92, guante='#fff6e8')
    with H('chest'):
        cyl((0, 0, .26), (0, 0, 1.14), .17, a, .37, 30); ball(0, 0, 1.13, .372, a, (1, 1, .55), 4); ball(0, 0, .27, .172, a, (1, 1, .7)); carita(1.06, -.34, .135, .09, 24); [line([(rr * C(t), rr * S_(t), z) for t in [.6 + k * .2 + z for k in range(6)]], .012, mate('#d86a10')) for z, rr in ((.44, .215), (.62, .258), (.78, .292))]
        random.seed(4); [cap((.10 * C(t), .10 * S_(t), 1.26), (.28 * C(t), .28 * S_(t), 1.26 + hh), .05, v, .085) for t, hh in ((0, .34), (1.3, .42), (2.5, .36), (3.8, .40), (5.1, .36))]; cap((0, 0, 1.28), (0, .02, 1.78), .055, v, .09)
    with H('arm.R'): x = -.54; w = mate('#d8a868'); cyl((x, .16, .42), (x, -.40, .92), .025, w); crystal(x, -.38, .90, .20, .045, mate('#f0c888'), (42, 0)); ball(x, -.30, .83, .07, mate('#5a9a3a'))   # palillo con aceituna
def cucaracha():
    m, o, p = M('#8a4a22', .3, .02, .14, 2), M('#5a2c14', .28, .02, .1, 2), mate('#d89a5a'); patas(.16, .38, .06, '#3a1c10', '#5a2c14', bx=.32, bz=.86, guante='#5a2c14')
    with H('chest'):
        ball(0, 0, .74, .36, p, (.98, .78, 1.22), 4); dos(lambda s: ball(s * .13, .13, .72, .36, m, (.78, .78, 1.34), 4)); [toro((0, -.02, z), r, .022, mate('#b87a42'), s=(1, .8, 1)) for z, r in ((.52, .325), (.66, .355), (.80, .35))]; dos(lambda s: line([(s * .34, -.05, .62), (s * .50, -.14, .60), (s * .54, -.24, .70)], .04, o)); toro((0, -.02, 1.10), .22, .06, mate('#f4f0e6'), s=(1.1, 1, .9))
    J['head'] = (0, 0, 1.12)
    with H('head'): ball(0, -.02, 1.36, .30, m, (1.12, .98, .92), 4); carita(1.40, -.29, .135, .10, 14, '#2a1208', .10, 1.22); dos(lambda s: line([(s * .10, -.08, 1.60), (s * .20, -.16, 1.80), (s * .36, -.26, 1.90), (s * .50, -.30, 1.84)], .018, o)); dos(lambda s: line([(s * .03, -.31, 1.21), (s * .05, -.34, 1.12)], .022, mate('#fff6e0')))
def papel(): return M('#fbf6e6', .85, .06, .04, 3)
def euro(x, y, z, s, m, rot=(90, 0, 0)): h.text('€', x, y, z, s, m, rot, .012)
def factura():
    w, t, ro = papel(), mate('#8a90a8'), mate('#d8303a'); patas(.17, .34, .055, '#c8303a', '#3a3f55', bx=.40, bz=.84, guante='#fff6e8')
    with H('chest'):
        Z = [(-.40, .34), (-.40, 1.52), (.40, 1.52), (.40, .34)] ; d = [(.40 - i * .1, .34 - (.07 if i % 2 else 0)) for i in range(1, 8)]; placa(Z + d, .07, w, bev=.012)
        dos(lambda s: ojo(s * .155, -.055, 1.12, .105, '#2a1a20', ceja=1, ang=22, m_ceja='#2a1418')); line([(x * .13, -.06, .90 - .04 * x * x) for x in (-1, -.5, 0, .5, 1)], .018, mate('#4a1418')); box(0, -.045, 1.40, .56, .02, .10, ro, bev=.01); [box(-.10, -.042, .74 - i * .07, .36, .015, .022, t, bev=0) for i in range(3)]; [box(.24, -.042, .74 - i * .07, .10, .015, .022, t, bev=0) for i in range(3)]
        toro((.20, -.05, .50), .12, .018, ro, (90, 0, 0)); euro(.20, -.05, .43, .20, ro)
    with H('arm.R'): x = -.60; m = M('#4a90e8', .35); cyl((x, .02, .50), (x, -.32, .86), .04, m); crystal(x, .03, .49, -.10, .04, mate('#2a2230'))
def cobrador():
    humano('#2f5a4a', '#d8a884', ancho=1.24, pant='#24463a', guante='#f4efe8', bota='#1a1418', cab='#d8a884'); v, ne, o, bl = mate('#2f5a4a'), mate('#1a1420'), oro(), mate('#f6f2ea')
    with H('chest'):
        ball(0, -.03, .78, .37, v, (1.22, .92, 1.02), 4); placa([(-.13, .26), (.13, .26), (.06, -.22), (-.06, -.22)], .05, bl, (0, -.345, .90), (-6, 0, 0), .01); dos(lambda s: placa([(.05, .28), (.24, .20), (.10, -.22), (.03, -.24)] if s > 0 else [(-.05, .28), (-.03, -.24), (-.10, -.22), (-.24, .20)], .05, mate('#3f7a62'), (s * .03, -.365, .90), (-6, 0, 0), .015))
        placa([(0, .20), (.05, .13), (.055, -.12), (0, -.20), (-.055, -.12), (-.05, .13)], .04, mate('#c8323e'), (0, -.40, .92), (-8, 0, 0), .01); toro((0, 0, .54), .36, .05, ne, s=(1.12, .88, 1.2)); [ball(0, -.40, z, .022, o) for z in (.66,)]
    with H('head'):
        ball(0, -.415, 1.45, .10, mate('#d8a884'), (1.0, 1.3, .9)); dos(lambda s: (ojo(s * .155, -.375, 1.56, .085, '#2a3a2a', ceja=1, ang=26, m_ceja='#3a3a42'), ball(s * .425, 0, 1.50, .085, mate('#d8a884'), (.6, 1, 1.2)))); dos(lambda s: toro((s * .16, -.44, 1.55), .115, .016, o, (90, 0, 0))); boca(1.28, .13, 1); dos(lambda s: [ball(s * (.05 + i * .05), -.45 + i * .02, 1.375 - .012 * i * i, .062 - i * .009, mate('#5a5a66'), (1.3, .7, .8)) for i in range(4)]); ball(0, .07, 1.50, .425, mate('#5a5a66'), (1.03, .96, .72), 4)
        cyl((0, 0, 1.76), (0, 0, 1.81), .60, ne, .58, 36); cyl((0, 0, 1.80), (0, 0, 2.40), .41, ne, .46, 32); toro((0, 0, 1.88), .415, .045, mate('#c8323e'), s=(1, 1, 1.5)); cyl((0, -.42, 2.12), (0, -.47, 2.12), .19, o, n=30); euro(0, -.475, 2.02, .28, mate('#8a5a10'))
    with H('arm.L'): x, y = .76, -.14; w = M('#7a3f22', .45, 0, .12, 3); box(x, y, .22, .20, .58, .40, w, bev=.04); [box(x, y + k, .24, .215, .05, .42, o, bev=.01) for k in (-.17, .17)]; toro((x, y, .44), .08, .022, ne, (0, 90, 90)); [box(x - .02 + i * .02, y - .10 + i * .12, .45, .12, .10, .12, papel(), (0, 8 - i * 9, 6), .004) for i in range(3)]
    with H('arm.R'): x, y = -.76, -.18; line([(x, y - .02, .52), (x - .02, y - .06, .86), (x, y - .05, 1.02)], .035, mate('#8a5a30')); cyl((x - .17, y - .05, 1.10), (x + .17, y - .05, 1.10), .11, mate('#c8323e'), n=24); box(x, y - .05, 1.10, .10, .25, .25, o, bev=.02)   # el sello de «pagar ya»
def critica(): persona('#e6b28a', 'pelo_mono:#5a5a66 cejasB:#5a5a66 gafas labios traje_t:#6a3a8a traje_f')
PJ = {k: globals()[k] for k in 'tomate zanahoria cucaracha factura cobrador critica'.split()}
n.clips = lambda k: hum()
if __name__ == '__main__':
    k = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else 'todo'
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; random.seed(3); PJ[k](); luces()
    if q != 'glb': foto(k)
    if q != 'foto' and not hasattr(persona, 'solo'): monta(k)
