# Colección cavernícola: roca y bloque de hielo de Mory; plato, café y carne de Willson; y la llave. Todo tallado en facetas.
# Uso: python3.11 cueva_fx.py bestiario/assets → models/cav_{roca,hielo,plato,cafe,carne,llama,hoguera}.glb y models/llave_cueva.glb
import os, sys, re, math, random
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'musica_fx.py')).read(); _s = _s[:_s.index('def vinilo(')].replace('np.array(col, float), luz, M', 'col if callable(col) else np.array(col, float), luz, M').replace('np.clip(col * k', 'np.clip((np.array(col(me.vertices[i].co)) if callable(col) else col) * k'); exec(_s)   # forma, circ, rect, T, pon, exporta…
import bmesh
from mathutils import noise
PIEDRA, PIEDRA2, HUESO, HUESO2, CUERO, CUERO2, NAR = (.56, .5, .58), (.4, .35, .42), (.96, .86, .74), (.86, .72, .6), (.55, .33, .2), (.3, .17, .12), (.93, .56, .24)
R = random.Random(7)
def facetas(bm):   # cada cara con su propia luz
    bmesh.ops.split_edges(bm, edges=bm.edges[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); return me
def roca(col, r=(1, 1, 1), n=26, M=Matrix(), var=.1, semilla=1, luz=1):   # piedra: envoltura de puntos al azar; cada cara, un tono
    q = random.Random(semilla); bm = bmesh.new(); g = math.pi * (3 - 5 ** .5)
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; a = i * g + q.uniform(-.35, .35); w = math.sqrt(1 - y * y); k = q.uniform(.88, 1.08); bm.verts.new((w * math.cos(a) * r[0] * k, y * r[1] * k, w * math.sin(a) * r[2] * k))
    h = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[e for e in h['geom_interior'] if isinstance(e, bmesh.types.BMVert)], context='VERTS'); bmesh.ops.dissolve_limit(bm, angle_limit=.16, verts=bm.verts, edges=bm.edges)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.035 * min(r), segments=1, affect='EDGES'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        b2 = bmesh.new(); b2.faces.new([b2.verts.new(v.co) for v in f.verts]); b2.normal_update()
        if list(b2.faces)[0].normal.dot(f.normal) < 0: bmesh.ops.reverse_faces(b2, faces=b2.faces)
        me = bpy.data.meshes.new('c'); b2.to_mesh(me); b2.free(); borde = f.calc_area() < .02 * r[0] * r[1]; pon(me, np.clip(np.array(col) * (1 + q.uniform(-var, var)) + (.09 if borde else 0), 0, 1), luz, M)
def torno(perfil, col, n=12, M=Matrix(), irr=.0, luz=1, semilla=3):   # perfil [(r, y)] girado alrededor de Y; col: color o lista por tramo
    q = random.Random(semilla); K = [1 + q.uniform(-irr, irr) for _ in range(n)]
    P = [[(r * K[i] * math.cos(i / n * TAU), y, r * K[i] * math.sin(i / n * TAU)) for i in range(n)] for r, y in perfil]
    for j in range(len(P) - 1):
        bm = bmesh.new(); V = [[bm.verts.new(p) for p in f] for f in P[j:j + 2]]
        for i in range(n): bm.faces.new((V[0][i], V[1][i], V[1][(i + 1) % n], V[0][(i + 1) % n]))
        bmesh.ops.split_edges(bm, edges=bm.edges[:]); bm.normal_update(); me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); pon(me, col[j] if isinstance(col, list) else col, luz, M)
def bola(col, r, M=Matrix(), n=2, luz=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1)
    for v in bm.verts: v.co = (v.co.x * r[0], v.co.y * r[1], v.co.z * r[2])
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); pon(me, col, luz, M)
def tubo(pts, rad, col, n=9, M=Matrix(), luz=1):   # tubo por una curva; rad por punto
    bm = bmesh.new(); A = []
    for i, p in enumerate(pts):
        p = Vector(p); d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); w = d.cross(u)
        A.append([bm.verts.new(p + (u * math.cos(k / n * TAU) + w * math.sin(k / n * TAU)) * rad[i]) for k in range(n)])
    for a, b in zip(A, A[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    bm.faces.new(A[0]); bm.faces.new(A[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces: f.smooth = len(f.verts) == 4
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); pon(me, col, luz, M)
def hueso(L, r, M=Matrix(), col=HUESO):   # a lo largo de X
    tubo([(-L / 2, 0, 0), (-L / 4, 0, 0), (0, 0, 0), (L / 4, 0, 0), (L / 2, 0, 0)], [r, r * .82, r * .75, r * .82, r], col, M=M)
    for s in (-1, 1):
        for t in (-1, 1): bola(col, (r * 1.35, r * 1.3, r * 1.25), M @ T(s * (L / 2 + r * .35), t * r * .95, 0))
def cuerda(R0, g, col, M=Matrix(), n=0):   # aro de cuerda (eje Y)
    n = 2 * round(TAU * R0 / g / 2.7)
    for i in range(n): a = i / n * TAU; bola(np.array(col) * (.88 if i % 2 else 1.06), (g * .95, g * 1.15, g * .95), M @ Matrix.Translation((R0 * math.cos(a), 0, R0 * math.sin(a))) @ Matrix.Rotation(-a, 4, 'Y') @ Matrix.Rotation(.6, 4, 'X'), 1)
q = sys.argv[2:] or ['roca', 'hielo', 'plato', 'cafe', 'carne', 'llave', 'llama', 'hoguera', 'sise']
if 'roca' in q: limpia(); roca(PIEDRA, (.5, .46, .5), 24, semilla=4); exporta('models/cav_roca.glb', False)
if 'hielo' in q:   # bloque de hielo prehistórico con una raspa de pescado dentro (pintada justo sobre las caras)
    limpia(); B = .43; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2 * B); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.085, segments=1, affect='EDGES'); bm.normal_update()
    for f in bm.faces:
        g = len(f.verts) == 4 and f.calc_area() > .3; b2 = bmesh.new(); b2.faces.new([b2.verts.new(v.co) for v in f.verts]); me = bpy.data.meshes.new('h'); b2.to_mesh(me); b2.free(); pon(me, (.42, .76, .96) if g else (.86, .97, 1), 1)
    for M in (T(z=B), T(z=-B) @ Matrix.Rotation(math.pi, 4, 'Y'), T(x=B) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), T(x=-B) @ Matrix.Rotation(-math.pi / 2, 4, 'Y'), T(y=B) @ Matrix.Rotation(-math.pi / 2, 4, 'X')):
        M = M @ T(z=.004); d = (.2, .47, .72)
        forma([(-.29, .29), (-.1, .29), (-.29, .1)], (.93, .99, 1), .006, .001, M, luz=0); forma([(-.04, .29), (.03, .29), (-.29, -.03), (-.29, .04)], (.78, .94, 1), .006, .001, M, luz=0)
        N = M @ Matrix.Rotation(.35, 4, 'Z') @ T(.02, -.05, .004); forma(rect(-.2, -.013, .15, .013), d, .006, .001, N, luz=0); forma([(.26, 0), (.21, .085), (.11, .07), (.11, -.07), (.21, -.085)], d, .006, .001, N, [circ(.018, 10, .2, .03)], luz=0); forma([(-.27, .09), (-.17, 0), (-.27, -.09)], d, .006, .001, N, luz=0)
        for x, h in ((-.12, .05), (-.05, .07), (.03, .08)): forma(rect(x - .012, -h, x + .012, h), d, .006, .001, N, luz=0)
    exporta('models/cav_hielo.glb', False)
if 'plato' in q: limpia(); torno([(0, -.04), (.3, -.06), (.47, -.02), (.5, .05), (.45, .085), (.36, .035), (0, .03)], [PIEDRA2, PIEDRA2, PIEDRA, (.7, .64, .7), PIEDRA2, PIEDRA], 13, irr=.035); forma(circ(.1, 7), HUESO, .02, .005, T(y=.035) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); [forma(rect(-.02, .16, .02, .3, .015), HUESO, .02, .005, T(y=.036) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Rotation(a * TAU / 5, 4, 'Z')) for a in range(5)]; exporta('models/cav_plato.glb', False)
def taza(M=Matrix()):
    torno([(0, -.3), (.24, -.3), (.27, -.24), (.33, .24), (.34, .3), (.26, .3), (.25, .2), (0, .2)], [PIEDRA2, PIEDRA2, PIEDRA, PIEDRA, (.72, .66, .72), PIEDRA2, (.3, .15, .08)], 10, M, .03)
    hueso(.3, .06, M @ T(.42, 0, 0) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); [tubo([(.28, y, 0), (.42, y, 0)], [.045, .045], HUESO2, M=M) for y in (.12, -.12)]
if 'cafe' in q: limpia(); taza(); exporta('models/cav_cafe.glb', False)
if 'carne' in q:
    limpia(); hueso(1, .075); bola((.72, .3, .16), (.31, .27, .27), n=3)
    for s in (-1, 1): Q = T(s * .235, 0, 0) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y'); forma(circ(.2, 18), (.98, .72, .56), .06, .015, Q); forma(circ(.145, 18), (.9, .4, .32), .075, .015, Q)
    for x, a in ((-.08, 0), (.04, .5), (-.02, 1.4), (.08, 2.4), (-.06, 3.6), (.05, 4.7)): bola((.5, .17, .09), (.035, .02, .075), Matrix.Rotation(a, 4, 'X') @ T(x, .262, 0), 1)
    exporta('models/cav_carne.glb', False)
if 'llave' in q:   # disco de roca tallada con un hueso de mango, cuerda y dos colmillos por dientes
    limpia(); O = T(0, .73, 0)
    for i in range(9):   # corona de piedras
        a = i / 9 * TAU; roca(PIEDRA if i % 2 else (.5, .44, .53), (.115, .095, .085), 16, O @ Matrix.Translation((.215 * math.sin(a), .215 * math.cos(a), 0)) @ Matrix.Rotation(-a, 4, 'Z'), semilla=20 + i, var=.06)
    forma(circ(.17, 20), CUERO2, .05, .01, O); forma(circ(.15, 20), NAR, .07, .012, O)
    for s in (1, -1):   # huella tallada por los dos lados
        Q = O @ (Matrix() if s > 0 else Matrix.Rotation(math.pi, 4, 'Y')) @ T(z=.036); forma(circ(.05, 14, 0, -.035, .043), CUERO2, .016, .004, Q)
        for x, y in ((-.068, .02), (-.026, .058), (.026, .058), (.068, .02)): forma(circ(.02, 10, x, y, .026), CUERO2, .016, .004, Q)
    hueso(.4, .085, T(0, .25, 0) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); [cuerda(.085, .026, CUERO, T(0, y, 0)) for y in (.45, .41, .37)]
    for y, L in ((.2, .2), (.08, .25)): cuerda(.078, .022, CUERO, T(0, y, 0)); tubo([(.03, y, 0), (.03 + L * .45, y - .012, 0), (.03 + L * .8, y + .012, 0), (.03 + L, y + .065, 0)], [.062, .052, .034, .006], HUESO)
    exporta('models/llave_cueva.glb', False)
# fuego de Duno, inventor del fuego: llama (como la de su modelo: amarilla abajo, roja en la punta) y hoguera de piedras y troncos que rodea al rival paralizado
def calor(y0, y1):   # degradado por altura
    P = [(0, (1, .86, .22)), (.3, (1, .66, .12)), (.6, (1, .38, .08)), (1, (.95, .12, .1))]
    def c(p):
        t = min(1, max(0, (p.y - y0) / (y1 - y0)))
        for (a, u), (b, v) in zip(P, P[1:]):
            if t <= b: k = (t - a) / (b - a); return [u[i] + (v[i] - u[i]) * k for i in range(3)]
        return P[-1][1]
    return c
def lengua(h, r, tw, M=Matrix(), col=None, n=14):   # gota de fuego con la punta en S
    pts, rad = [], []
    for i in range(17):
        t = i / 16; pts.append((tw * math.sin(t * math.pi * 1.7) * t ** .8, t * h, tw * .3 * math.sin(t * 4) * t)); u = max(0, (t - .24) / .76)
        rad.append(max(.003, r * (math.sin(math.pi / 2 * (.35 + .65 * t / .24)) if t < .24 else (1 - u) ** 1.35 * (1 + .55 * u))))
    tubo(pts, rad, col, n, M, 0)
if 'llama' in q:
    limpia(); C = calor(.02, .95); lengua(1, .27, .2, col=C)
    for a, h, x in ((.35, .6, .15), (2.5, .5, .16), (4.4, .56, .15)): lengua(h, .15, -.07, Matrix.Rotation(a, 4, 'Y') @ T(x, .02, 0) @ Matrix.Rotation(-.34, 4, 'Z'), calor(-.05, .62), 12)
    exporta('models/cav_llama.glb', False)
if 'hoguera' in q:   # ancho 1: queda dentro de una casilla
    limpia()
    for i in range(11): a = i / 11 * TAU; roca((PIEDRA, PIEDRA2, (.5, .44, .53))[i % 3], (.115, .085, .1), 16, Matrix.Translation((.42 * math.cos(a), .06, .42 * math.sin(a))) @ Matrix.Rotation(-a, 4, 'Y'), semilla=40 + i, var=.07)
    for i in range(5):   # troncos tumbados entre las piedras, con la punta en brasa
        a = i / 5 * TAU + .3; M = Matrix.Rotation(a, 4, 'Y'); tubo([(.36, .07, 0), (.25, .1, .01), (.13, .12, 0)], [.05, .052, .046], CUERO, 8, M); bola((1, .45, .1), (.03, .044, .044), M @ T(.12, .12, 0), 1); bola((.8, .56, .34), (.012, .042, .042), M @ T(.365, .07, 0), 1)
    for i in range(9): a = i * 2.4; roca((1, .42, .1) if i % 2 else (.36, .14, .1), (.06, .03, .055), 12, T((.05 + .022 * i) * math.cos(a), .03, (.05 + .022 * i) * math.sin(a)), semilla=70 + i)
    exporta('models/cav_hoguera.glb', False)
# Sise, chamán del Paleolítico: serpiente fósil (vértebras, costillas y calavera con ojos morados) y dardos de pluma con punta de sílex o de obsidiana. Largo 1, cabeza en +Z.
if 'sise' in q:
    HOSC, MOR, GRANA, CIR = (.42, .3, .3), (.62, .2, 1), (.72, .13, .24), (.3, .1, .2)
    limpia(); C = lambda t: Vector((.085 * math.sin(t * 9), 0, -.5 + .68 * t))   # la columna ondula; t = 0 cola, 1 cuello
    N = 12; tubo([C(i / 24) for i in range(25)], [.012 + .02 * min(1, i / 12) for i in range(25)], HOSC, 7)
    for i in range(N):
        t = (i + .5) / N; r = .026 + .034 * min(1, t * 1.7); d = (C(t + .02) - C(t - .02)).normalized(); M = Matrix.Translation(C(t)) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        bola(HUESO if i % 2 else HUESO2, (r * 1.15, r, r * .82), M, 2); tubo([(0, r * .6, 0), (0, r * 1.5, -r * .3), (0, r * 2, -r)], [r * .42, r * .3, .003], HUESO, 7, M)
        if i > 1:
            for s in (-1, 1): tubo([(s * r * .8, 0, 0), (s * r * 2.1, -r * .1, -r * .3), (s * r * 2.7, -r * .9, -r * 1.1)], [r * .4, r * .32, .003], HUESO2, 7, M)
    K = T(C(1).x * .5, .01, .3)   # calavera
    bola(HUESO, (.115, .07, .13), K, 3); bola(HUESO, (.075, .048, .12), K @ T(0, -.012, .1), 3); bola(HUESO2, (.07, .024, .13), K @ T(0, -.075, .06) @ Matrix.Rotation(.3, 4, 'X'), 2)
    for s in (-1, 1):
        bola((.2, .1, .22), (.04, .036, .045), K @ T(s * .072, .03, .035), 2); bola(MOR, (.026, .024, .028), K @ T(s * .088, .045, .048), 2, 0)
        tubo([(s * .045, -.03, .17), (s * .048, -.075, .185), (s * .042, -.12, .165)], [.018, .014, .002], (1, .97, .9), 7, K); bola(HOSC, (.01, .01, .014), K @ T(s * .022, .02, .205), 1)
    exporta('models/cav_serpiente.glb', False)
    def dardo(pl, pl2, raq, punta, fil, sal):
        limpia(); A = Matrix.Rotation(math.pi / 2, 4, 'X')   # la silueta (XY) queda tumbada: +Y pasa a +Z
        L = [(0, -.5), (.075, -.4), (.05, -.385), (.12, -.27), (.095, -.25), (.14, -.12), (.12, -.1), (.135, .02), (.1, .1), (.03, .17)]
        forma(L + [(-x, y) for x, y in L[:0:-1]], pl, .04, .012, A); forma([(x * .62, y * .9 - .01) for x, y in L] + [(-x * .62, y * .9 - .01) for x, y in L[:0:-1]], pl2, .062, .012, A)
        tubo([(0, 0, -.46), (0, 0, 0), (0, 0, .3)], [.008, .02, .026], raq, 8)
        for z in (.14, .17, .2): cuerda(.032, .02, CUERO, T(0, 0, z) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        bm = bmesh.new(); P = [(0, .5), (.052, .39), (.085, .28), (.045, .2), (-.045, .2), (-.085, .28), (-.052, .39)]   # punta tallada: silueta con cresta y lascas
        a, b = bm.verts.new((0, .05, .3)), bm.verts.new((0, -.05, .3)); V = [bm.verts.new((x, 0, z)) for x, z in P]
        for i in range(7): bm.faces.new((V[i], V[(i + 1) % 7], a)); bm.faces.new((V[(i + 1) % 7], V[i], b))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for i, f in enumerate(bm.faces): b2 = bmesh.new(); b2.faces.new([b2.verts.new(v.co) for v in f.verts]); me = bpy.data.meshes.new('p'); b2.to_mesh(me); b2.free(); pon(me, fil if i % 3 == 0 else punta)
        exporta(sal, False)
    dardo((.98, .88, .8), (.93, .74, .7), HUESO2, (.62, .56, .62), (.86, .8, .84), 'models/cav_pluma_blanca.glb')
    dardo(GRANA, CIR, HOSC, (.16, .1, .24), (.5, .32, .78), 'models/cav_pluma_negra.glb')
