# Piezas 3D de los minijuegos de «Los Reyes del Casino» (colores en los vértices). Lo blanco se tiñe en el juego.
#   python3 casino_props.py [gente|ajedrez|ruleta]   → assets/models/hist_gente.glb (personas a piezas: control de la puerta), hist_ajedrez.glb, hist_ruleta.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import historia_props as hp
from historia_props import *
from nieves_modelos import toro, placa, cap, dos
from mathutils import Vector
import bmesh
def pieza(nombre, f):   # como la de historia_props pero suave (aristas vivas a más de 38°) y con los vértices compartidos: pesa la quinta parte
    ant = set(bpy.data.objects); f(); obs = [o for o in bpy.data.objects if o not in ant]; dg = bpy.context.evaluated_depsgraph_get(); V, F, K = [], [], []; col = {m.name: k[0] for k, m in h._m.items()}
    for o in obs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); w = o.matrix_world; b = len(V); V += [w @ v.co for v in me.vertices]; q = h.hx(col[o.data.materials[0].name])[:3]; K += [q] * len(me.vertices); inv = w.determinant() < 0; F += [[b + i for i in (reversed(p.vertices) if inv else p.vertices)] for p in me.polygons]
    me = bpy.data.meshes.new(nombre); me.from_pydata(V, [], F); at = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for i, c in enumerate(K): at.data[i].color = (*c, 1)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); sh = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .66]; bmesh.ops.split_edges(bm, edges=sh)
    for p in bm.faces: p.smooth = True
    bm.to_mesh(me); bm.free()
    for o in obs: bpy.data.objects.remove(o)
    m = bpy.data.materials.new(nombre); m.use_nodes = True; vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; m.node_tree.links.new(vc.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new(nombre, me))
C = lambda c, **k: M(c, **k)
W, ORO, NE = '#ffffff', '#ffc93c', '#1b1a26'
co, se = math.cos, math.sin
# ---- personas: cabeza centrada en (0, 0, 1.52) con radio .42; mira a -Y
def piel(): m = C(W); ball(0, 0, 1.52, .42, m, (1.02, .98, .98), 4); dos(lambda s: ball(s * .425, 0, 1.50, .085, m, (.6, 1, 1.2))); cyl((0, 0, 1.0), (0, 0, 1.2), .14, m); ball(0, -.405, 1.46, .072, m, (1.1, 1, .85))
def manos(): m = C(W); dos(lambda s: ball(s * .61, -.16, .48, .125, m))
def ojosA(): dos(lambda s: (ball(s * .155, -.372, 1.565, .088, C('#fbfbff'), (1, .55, 1.12)), ball(s * .155, -.408, 1.56, .052, C(NE), (1, .5, 1.15)), ball(s * .155 + .018, -.432, 1.585, .017, C('#ffffff', emi=1))))
def cejasA(): m = C(W); dos(lambda s: box(s * .155, -.415, 1.69, .15, .05, .04, m, (0, s * -4, 0), .015))
def cejasB(): m = C(W); dos(lambda s: box(s * .155, -.415, 1.69, .17, .06, .065, m, (0, s * -16, 0), .02))
def bocaA(): line([(x * .12, -.40 + abs(x) * .015, 1.325 + .035 * x * x) for x in (-1, -.5, 0, .5, 1)], .015, C('#7a2f35'))
def bocaB(): line([(x * .10, -.40 + abs(x) * .012, 1.31) for x in (-1, 0, 1)], .015, C('#7a2f35'))
def labios(): ball(0, -.395, 1.33, .055, C('#d83a52'), (1.35, .5, .62)); ball(0, -.393, 1.345, .045, C('#e85a6e'), (1.4, .5, .35))
def pestanas(): dos(lambda s: [cyl((s * (.17 + .035 * i), -.405 + .008 * i, 1.63 - .012 * i), (s * (.19 + .055 * i), -.43 + .012 * i, 1.675 - .020 * i), .011, C(NE), .005, 6) for i in range(3)])
# peinados (blancos: se tiñen)
def casco(m, z=1.60, s=(1.05, 1.02, .92)): ball(0, .055, z, .43, m, s, 4)
def pelo_corto(): m = C(W); casco(m); [ball(x, -.33 + abs(x) * .35, 1.86 - abs(x) * .35, .10, m, (1.2, .9, .8)) for x in (-.24, -.12, 0, .12, .24)]
def pelo_largo():
    m = C(W); casco(m); ball(.05, -.28, 1.83, .17, m, (1.7, .8, .7)); ball(-.24, -.26, 1.78, .13, m); dos(lambda s: (cap((s * .38, .06, 1.62), (s * .43, .04, 1.08), .135, m, .10), ball(s * .43, .02, 1.04, .12, m))); ball(0, .24, 1.25, .33, m, (1.15, .55, 1.0))
def pelo_mono(): m = C(W); casco(m); ball(0, .12, 2.10, .19, m); ball(-.12, -.29, 1.84, .15, m, (1.6, .8, .6)); ball(.17, -.29, 1.83, .13, m, (1.4, .8, .6))
def pelo_rizo(): m = C(W); random.seed(5); casco(m, 1.62, (1.04, 1, .9)); [ball(.44 * co(a) * co(b), .06 + .42 * se(a) * co(b), 1.66 + .42 * se(b), .135, m) for b, n, o in ((.05, 9, .55), (.55, 8, .2), (1.05, 5, 0), (1.57, 1, 0)) for a in [o + i * 6.2832 / n for i in range(n)] if not (b < .2 and se(a) < -.55)]
def pelo_tupe(): m = C(W); casco(m, 1.59, (1.04, 1, .86)); [ball(-.16 + i * .10, -.27 - .02 * i, 1.90 + .05 * se(i * .9), .135, m, (1, 1.1, .95)) for i in range(5)]; ball(.22, -.30, 2.0, .10, m)
def pelo_punki(): m = C(W); [crystal(0, y, z, .36, .10, m, (t, 0), 5) for y, z, t in ((-.30, 1.80, 32), (-.17, 1.90, 18), (0, 1.94, 2), (.17, 1.90, -16), (.30, 1.78, -34))]; ball(0, .02, 1.62, .425, m, (.34, 1.02, .97))
def pelo_coletas(): m = C(W); casco(m); dos(lambda s: (ball(s * .47, .06, 1.78, .16, m), cap((s * .54, .06, 1.70), (s * .62, .02, 1.25), .12, m, .05))); ball(0, -.30, 1.85, .16, m, (1.9, .7, .6))
def calva(): m = C(W); dos(lambda s: [ball(s * (.39 - .02 * i), .08 + .10 * i, 1.55 + .01 * i, .115, m, (.7, 1, 1.05)) for i in range(4)]); ball(0, .36, 1.53, .14, m, (1.8, .6, 1))
def pelo_base(): m = C(W); ball(0, .06, 1.54, .43, m, (1.03, 1.0, .70), 4)   # debajo de un sombrero
def pelo_melena(): m = C(W); ball(0, .06, 1.54, .43, m, (1.03, 1.0, .70), 4); dos(lambda s: (cap((s * .38, .06, 1.58), (s * .43, .04, 1.08), .135, m, .10), ball(s * .43, .02, 1.04, .12, m))); ball(0, .24, 1.25, .33, m, (1.15, .55, 1.0))
# cara
def bigote(): m = C(W); dos(lambda s: [ball(s * (.05 + i * .05), -.45 + i * .016, 1.39 - .009 * i * i, .062 - i * .010, m, (1.2, .7, .8)) for i in range(4)])
def bigote_fino(): m = C(W); dos(lambda s: line([(s * .015, -.445, 1.385), (s * .08, -.44, 1.375), (s * .15, -.425, 1.40), (s * .19, -.41, 1.45)], .020, m))
def barba(): m = C(W); ball(0, -.055, 1.29, .32, m, (1.17, 1.08, .74), 4); 
def perilla(): m = C(W); ball(0, -.34, 1.20, .10, m, (1, .8, 1.25)); ball(0, -.405, 1.275, .05, m, (1.2, .6, .7))
def gafas(): m = C(NE); dos(lambda s: (toro((s * .165, -.43, 1.565), .125, .020, m, (90, 0, 0)), line([(s * .285, -.41, 1.58), (s * .41, -.12, 1.59)], .016, m))); box(0, -.445, 1.59, .09, .02, .025, m, bev=.005)
def gafas_sol(): m = C(NE); dos(lambda s: (ball(s * .16, -.425, 1.56, .13, m, (1.08, .4, .82)), line([(s * .285, -.39, 1.59), (s * .41, -.12, 1.59)], .016, m))); box(0, -.45, 1.60, .12, .03, .03, m, bev=.005); dos(lambda s: ball(s * .16 - .04, -.468, 1.60, .024, C('#8fa8d8', emi=.3), (1.5, .4, .8)))
def monoculo(): toro((.155, -.43, 1.565), .12, .018, C(ORO), (90, 0, 0)); line([(.27, -.40, 1.52), (.33, -.33, 1.36), (.31, -.30, 1.2)], .008, C(ORO))
def lunar(): ball(.215, -.375, 1.375, .024, C('#3a1c18'))
def cicatriz(): m = C('#b8504a'); line([(-.27, -.345, 1.50), (-.22, -.385, 1.40), (-.20, -.385, 1.31)], .014, m); [line([(-.27 + i * .03, -.375, 1.45 - i * .06), (-.20 + i * .03, -.405, 1.46 - i * .06)], .010, m) for i in (0, 1)]
def pendientes(): dos(lambda s: (toro((s * .445, -.03, 1.36), .055, .016, C(ORO), (0, 0, 90)), ))
def tirita(): box(.23, -.355, 1.42, .16, .03, .07, C('#f4cf9a'), (0, 24, 30), .015); box(.23, -.373, 1.42, .06, .012, .06, C('#fbe6c4'), (0, 24, 30), .005)
def nariz_roja(): ball(0, -.425, 1.46, .085, C('#f0404a'))
# sombreros
def sombrero(): m = C(W); cyl((0, 0, 1.76), (0, 0, 1.80), .60, m, .56, 32); cyl((0, 0, 1.79), (0, .01, 2.06), .43, m, .36, 32); ball(0, .01, 2.05, .36, m, (1, 1, .28)); toro((0, 0, 1.84), .425, .04, C(NE), s=(1, 1, 1.4))
def chistera(): m = C(W); cyl((0, 0, 1.77), (0, 0, 1.81), .60, m, .60, 32); cyl((0, 0, 1.80), (0, 0, 2.26), .40, m, .44, 32); toro((0, 0, 1.86), .405, .04, C('#c8323e'), s=(1, 1, 1.5))
def gorra(): m = C(W); ball(0, .03, 1.70, .44, m, (1.02, 1, .72), 4); cyl((0, -.34, 1.70), (0, -.36, 1.735), .30, m, .28, 28); ball(0, .03, 2.01, .04, m)
def boina(): m = C(W); ball(.06, .03, 1.84, .46, m, (1.08, 1.02, .38), 4); toro((0, 0, 1.74), .40, .04, m); cyl((.06, .03, 1.98), (.08, .03, 2.08), .02, m)
def pamela(): m = C(W); cyl((0, 0, 1.75), (0, 0, 1.79), .76, m, .70, 36); ball(0, 0, 1.80, .42, m, (1, 1, .68), 4); toro((0, 0, 1.84), .425, .04, C('#e84a6a'), s=(1, 1, 1.5)); [ball(.30 + .07 * co(a), -.33 + .03 * se(a), 1.90 + .07 * se(a), .05, C('#e84a6a')) for a in [i * 1.257 for i in range(5)]]; ball(.30, -.37, 1.90, .04, C(ORO))
def casco_obra(): m = C(W); ball(0, .02, 1.72, .46, m, (1.0, 1.02, .74), 4); cyl((0, -.03, 1.70), (0, -.03, 1.735), .56, m, .53, 32); [box(x, .02, 1.94 - abs(x) * .3, .05, .74, .16, m, bev=.025) for x in (-.13, 0, .13)]; box(0, -.45, 1.82, .14, .05, .12, C('#fff6d8'), (-20, 0, 0), .02)
# ropa: *_t se tiñe, *_f va fija
def brazos(m): dos(lambda s: (cap((s * .37, 0, 1.0), (s * .54, -.03, .74), .135, m, .12), cap((s * .54, -.03, .74), (s * .60, -.12, .56), .115, m, .105)))
def tronco(m, todo=1): ball(0, 0, .84, .34, m, (1.02, .78, 1.05), 4); (ball(0, 0, .60, .29, m, (1.05, .86, .9), 4) if todo else cyl((0, 0, .60), (0, 0, .82), .30, m, .33, 28))
def piernas(cad=1): p, b = C('#2c2f42'), C('#1a1c28'); (cad and (ball(0, 0, .56, .29, p, (1.04, .88, .72), 4), toro((0, 0, .60), .275, .035, C('#4a3020'), s=(1.06, .92, 1.2)), box(0, -.275, .60, .09, .04, .08, C(ORO), bev=.01))); dos(lambda s: (cap((s * .17, 0, .50), (s * .20, 0, .22), .155, p, .13), cyl((s * .20, 0, .24), (s * .20, 0, .06), .145, b, .155), ball(s * .20, -.09, .09, .15, b, (.95, 1.45, .62))))
def traje_t(): m = C(W); tronco(m, 0); brazos(m); dos(lambda s: placa([(.05, .26), (.23, .18), (.10, -.18), (.03, -.20)] if s > 0 else [(-.05, .26), (-.03, -.20), (-.10, -.18), (-.23, .18)], .05, m, (s * .02, -.285, .92), (-8, 0, 0), .015))
def traje_f(): placa([(-.12, .24), (.12, .24), (.05, -.20), (-.05, -.20)], .045, C('#f8f6f0'), (0, -.275, .92), (-8, 0, 0), .01); placa([(0, .20), (.05, .13), (.055, -.12), (0, -.20), (-.055, -.12), (-.05, .13)], .04, C('#c8323e'), (0, -.31, .92), (-8, 0, 0), .01); ball(0, -.335, 1.10, .045, C('#c8323e')); [ball(0, -.30, z, .022, C(ORO)) for z in (.76, .68)]; piernas()
def vestido_t(): m = C(W); tronco(m); brazos(m); cyl((0, 0, .72), (0, 0, .20), .30, m, .47, 32); toro((0, 0, .20), .45, .045, m)
def vestido_f(): [ball(.27 * se(a), -.255 * co(a) + .02, 1.09 - .05 * co(a), .034, C('#fdfbff')) for a in [i * .24 for i in range(-6, 7)]]; toro((0, 0, .70), .30, .04, C(ORO), s=(1.02, .95, 1.2)); dos(lambda s: (cyl((s * .17, 0, .3), (s * .18, 0, .08), .09, C('#e8b48f')), ball(s * .18, -.08, .08, .12, C('#c8323e'), (.9, 1.5, .6))))
def jersey_t(): m = C(W); tronco(m, 0); brazos(m); toro((0, 0, 1.10), .20, .09, m, s=(1.1, 1.05, 1.1)); toro((0, 0, .62), .30, .055, m, s=(1.06, .94, 1.1))
def jersey_f(): [placa([(0, .075), (.075, 0), (0, -.075), (-.075, 0)], .035, C('#fff4d8'), (x, -.29 + abs(x) * .20, .88), (-4, 0, x * 80), .008) for x in (-.18, 0, .18)]; piernas()
def abrigo_t(): m = C(W); tronco(m); brazos(m); cyl((0, 0, .98), (0, 0, .34), .33, m, .46, 28); toro((0, 0, 1.12), .24, .09, m, s=(1.1, 1.05, 1.1)); toro((0, 0, .34), .44, .035, m)
def abrigo_f(): toro((0, 0, .66), .385, .04, C('#4a3524'), s=(1, 1, 1.4)); box(0, -.42, .66, .12, .05, .12, C(ORO), bev=.02); [ball(s * .10, -.40 - (.80 - z) * .16, z, .028, C('#4a3524')) for s in (-1, 1) for z in (.82, .50)]; piernas(0)
def cuero_t(): m = C(W); tronco(m, 0); brazos(m); dos(lambda s: placa([(.02, .02), (.20, .06), (.20, .22), (.06, .20)] if s > 0 else [(-.02, .02), (-.06, .20), (-.20, .22), (-.20, .06)], .05, m, (s * .02, -.27, .92), (8, 0, 0), .015))
def cuero_f(): placa([(-.10, .26), (.10, .26), (.10, -.28), (-.10, -.28)], .04, C('#f4f4f8'), (0, -.265, .84), (-2, 0, 0), .01); line([(.02, -.30, 1.0), (.02, -.31, .60)], .012, C('#b8c0d0')); [ball(s * .37 + s * .02 * i, -.10 - .02 * i, 1.10 - .05 * i, .025, C('#d8dce8')) for s in (-1, 1) for i in range(3)]; piernas()
GENTE = [piel, manos, ojosA, cejasA, cejasB, bocaA, bocaB, labios, pestanas, pelo_corto, pelo_largo, pelo_mono, pelo_rizo, pelo_tupe, pelo_punki, pelo_coletas, pelo_base, pelo_melena, calva, bigote, bigote_fino, barba, perilla, gafas, gafas_sol, monoculo, lunar, cicatriz, pendientes, tirita, nariz_roja, sombrero, chistera, gorra, boina, pamela, casco_obra, traje_t, traje_f, vestido_t, vestido_f, jersey_t, jersey_f, abrigo_t, abrigo_f, cuero_t, cuero_f]
# ---- ajedrez: altura en casillas (1 casilla = 1), pie en z 0; el caballo mira a -Y
def torno(P, m, n=26):   # P: [(radio, z)]
    V = [(r * co(6.2832 * i / n), r * se(6.2832 * i / n), z) for r, z in P for i in range(n)]; k = len(P); return mesh(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))], m, True)
def bola(z, r, a0=-70, a1=88, n=8): return [(r * co(R(a0 + (a1 - a0) * i / n)), z + r * se(R(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
B = [(.34, 0), (.37, .03), (.37, .09), (.33, .12), (.34, .15), (.30, .19), (.22, .23)]
def aro_(z, r): toro((0, 0, z), r, .028, C(ORO))
def peon(): torno(B + [(.14, .40), (.11, .54), (.19, .58), (.19, .61), (.10, .64)] + bola(.79, .19), C(W)); aro_(.12, .335)
def torre(): m = C(W); torno(B + [(.20, .45), (.18, .72), (.27, .80), (.28, .84), (.28, .92), (.18, .92), (.18, .87), (.02, .87)], m); [box(.235 * co(a), .235 * se(a), .97, .10, .13, .12, m, (0, 0, math.degrees(a)), .015) for a in [i * 1.0472 for i in range(6)]]; aro_(.12, .335); aro_(.80, .26)
def alfil(): torno(B + [(.14, .45), (.10, .74), (.19, .78), (.19, .81), (.10, .84), (.17, .95), (.16, 1.05), (.08, 1.17), (.03, 1.21)], C(W)); ball(0, 0, 1.24, .05, C(ORO)); aro_(.12, .335); aro_(.795, .18); box(.07, -.13, 1.05, .035, .10, .20, C('#4a4a5a'), (0, 32, 0), .005)
def dama():
    m = C(W); torno(B + [(.15, .50), (.11, .90), (.20, .95), (.20, .98), (.12, 1.01), (.17, 1.12), (.25, 1.26), (.20, 1.27), (.05, 1.30)], m); [ball(.225 * co(a), .225 * se(a), 1.29, .045, C(ORO)) for a in [i * .7854 for i in range(8)]]; ball(0, 0, 1.36, .08, m); aro_(.12, .335); aro_(.965, .19)
def rey(): m = C(W); torno(B + [(.16, .52), (.12, .96), (.21, 1.01), (.21, 1.05), (.13, 1.08), (.17, 1.20), (.23, 1.34), (.18, 1.40), (.04, 1.43)], m); box(0, 0, 1.55, .06, .06, .26, C(ORO), bev=.012); box(0, 0, 1.58, .20, .06, .06, C(ORO), bev=.012); aro_(.12, .335); aro_(1.03, .20)
def caballo():
    m = C(W); torno(B + [(.21, .30), (.02, .32)], m); S_ = [(.03, .28, .19, .15), (.075, .42, .185, .135), (.09, .58, .17, .12), (.06, .74, .16, .11), (0, .87, .15, .105), (-.09, .91, .13, .10), (-.19, .87, .10, .085), (-.28, .805, .078, .075), (-.335, .765, .055, .055)]
    n = 18; V = []; q = [Vector((a[0], a[1])) for a in S_]
    for i, (y, z, h_, w) in enumerate(S_):
        d = (q[min(i + 1, 8)] - q[max(i - 1, 0)]).normalized(); ny, nz_ = d.y, -d.x
        V += [(w * co(6.2832 * k / n), y + h_ * se(6.2832 * k / n) * ny, z + h_ * se(6.2832 * k / n) * nz_) for k in range(n)]
    mesh(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(8) for i in range(n)] + [tuple(range(8 * n, 9 * n))], m, True)
    [ball(0, .20 - .035 * abs(i - 1.5), .52 + i * .13, .075, C(ORO)) for i in range(4)]; dos(lambda s: (crystal(s * .065, .02, .98, .17, .045, m, (0, s * 8), 6), ball(s * .095, -.11, .94, .024, C('#22222e')), ball(s * .05, -.335, .80, .013, C('#22222e')))); aro_(.12, .335)
def tablero():
    box(0, 0, -.16, 9.1, 9.1, .30, C('#6a3a22'), bev=.10); box(0, 0, -.10, 8.7, 8.7, .22, C(ORO), bev=.04); box(0, 0, -.06, 8.5, 8.5, .20, C('#4a2616'), bev=.03)
    [box(c - 3.5, f - 3.5, .03, .985, .985, .06, C('#7d5fd0' if (c + f) % 2 == 0 else '#f1e6ff'), bev=0) for c in range(8) for f in range(8)]
AJEDREZ = [peon, torre, alfil, dama, rey, caballo, tablero]
# ---- ruleta de 12 casillas (radio 1): la rueda gira, el cuenco no
def cuenco(): n = 64; P = [(1.28, 0), (1.42, .10), (1.44, .26), (1.38, .32), (1.30, .30), (1.12, .16), (1.06, .10), (1.04, .02)]; torno(P, C('#7a3a1e'), n); toro((0, 0, .32), 1.38, .035, C(ORO), n=64); toro((0, 0, .155), 1.11, .018, C(ORO), n=64); [placa([(0, .09), (.045, 0), (0, -.09), (-.045, 0)], .03, C(ORO), (1.21 * co(a), 1.21 * se(a), .245), (62, 0, math.degrees(a) + 90), .005) for a in [i * .7854 for i in range(8)]]
def rueda():
    for i in range(12):
        a, b = i * .5236 - .2618, i * .5236 + .2618; c = '#22a05a' if i == 0 else ('#d8323e', '#231f30')[i % 2]; A_ = [a + (b - a) * k / 6 for k in range(7)]
        mesh([(1.03 * co(t), 1.03 * se(t), .10) for t in A_] + [(.74 * co(t), .74 * se(t), .05) for t in A_] + [(.44 * co(t), .44 * se(t), .10) for t in A_], [(k + o + 1, k + o, k + o + 7, k + o + 8) for o in (0, 7) for k in range(6)][::1], C(c)); cyl((.44 * co(a), .44 * se(a), .115), (1.04 * co(a), 1.04 * se(a), .115), .014, C(ORO), n=8)
    toro((0, 0, .11), .74, .012, C(ORO), n=48); torno([(.45, .02), (.45, .11), (.40, .14), (.20, .20), (.12, .24), (.07, .40), (.10, .43), (.05, .47), (.02, .48)], C('#8a4a26'), 40); toro((0, 0, .115), .45, .022, C(ORO), n=48); [(cyl((0, 0, .36), (.30 * co(a), .30 * se(a), .36), .024, C(ORO)), ball(.30 * co(a), .30 * se(a), .36, .045, C(ORO))) for a in [i * 1.5708 for i in range(4)]]; ball(0, 0, .50, .06, C(ORO))
def bolita(): ball(0, 0, 0, .062, C('#ffffff'))
def fichita(): cyl((0, 0, 0), (0, 0, .05), .13, C(W), n=24); toro((0, 0, .025), .125, .025, C(W), n=24); [box(.135 * co(a), .135 * se(a), .025, .03, .05, .045, C('#fff6d8'), (0, 0, math.degrees(a)), .004) for a in [i * 1.0472 for i in range(6)]]; cyl((0, 0, .05), (0, 0, .056), .07, C('#fff6d8'), n=20)
RULETA = [cuenco, rueda, bolita, fichita]
if __name__ == '__main__':
    q = sys.argv[1:] or ['gente', 'ajedrez', 'ruleta']
    for n, L in (('gente', GENTE), ('ajedrez', AJEDREZ), ('ruleta', RULETA)):
        if n in q: nuevo(); [pieza(f.__name__, f) for f in L]; sale('hist_' + n); f = A + 'models/hist_' + n + '.glb'; print(n, os.path.getsize(f) // 1024, 'KB', {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
