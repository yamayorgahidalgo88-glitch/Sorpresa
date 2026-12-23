# Objetos 3D de los minijuegos de «Los de las Profundidades» (colores en los vértices) e iconos.
#   python3 historia_props.py            → bestiario/assets/models/hist_campo.glb, hist_tunel.glb, hist_casco.glb y assets/historia/{gema,murci,buscador}.webp
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import historia_fondos as h
from historia_fondos import M, box, cyl, ball, rock, crystal, cluster, stal, line, mesh, cam, area, glb, R
A = h.HERE + '/../../bestiario/assets/'
def nuevo(): bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h._m.clear(); h.FOG = None; random.seed(3)
def pieza(nombre, f):   # construye con las funciones de los fondos, une todo y pasa los materiales a colores de vértice con algo de sombra
    ant = set(bpy.data.objects); f(); obs = [o for o in bpy.data.objects if o not in ant]; dg = bpy.context.evaluated_depsgraph_get(); V, F, C = [], [], []; col = {m.name: k[0] for k, m in h._m.items()}
    for o in obs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); w = o.matrix_world; b = len(V); V += [w @ v.co for v in me.vertices]; q = h.hx(col[o.data.materials[0].name] if hasattr(o.data, 'materials') else '#888888')[:3]; emi = [k for k, m in h._m.items() if m.name == o.data.materials[0].name][0][2]
        for p in me.polygons:
            n = (w.to_3x3() @ p.normal).normalized(); s = 1 if emi else .80 + .20 * n.z + .06 * random.random(); F.append([b + i for i in p.vertices]); C.append([min(1, c * s) for c in q])
    me = bpy.data.meshes.new(nombre); me.from_pydata(V, [], F); me.update(); at = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER'); i = 0
    for p, c in zip(me.polygons, C):
        for l in p.loop_indices: at.data[l].color = (*c, 1)
    for o in obs: bpy.data.objects.remove(o)
    m = bpy.data.materials.new(nombre); m.use_nodes = True; vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; m.node_tree.links.new(vc.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(m); o = bpy.data.objects.new(nombre, me); h.sc.collection.objects.link(o); print(nombre, len(me.polygons), [round(v, 2) for v in o.dimensions])
def sale(f): bpy.ops.export_scene.gltf(filepath=A + 'models/' + f + '.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT')
wo, wd, ir, br = '#a96a3a', '#6e4426', '#454b5a', '#d8a03a'
def libro(): box(0, 0, .06, .62, .8, .05, M('#c8453a'), bev=.02); box(.02, 0, .15, .56, .74, .14, M('#fff2d4'), bev=.01); box(0, 0, .24, .62, .8, .05, M('#c8453a'), bev=.02); box(-.3, 0, .15, .05, .8, .22, M('#a8332c'), bev=.02); crystal(0, -.1, .26, .05, .13, M('#ffd86a')); box(.1, -.42, .13, .06, .14, .02, M('#ffd86a'), bev=0)
def brujula(): cyl((0, 0, 0), (0, 0, .13), .36, M(br), n=28); cyl((0, 0, .13), (0, 0, .15), .29, M('#fff6e0'), n=28); mesh([(-.05, 0, 0), (.05, 0, 0), (0, .24, 0)], [(0, 1, 2)], M('#e03a3a', emi=.1), loc=(0, 0, .17), rot=(0, 0, 30)); mesh([(-.05, 0, 0), (.05, 0, 0), (0, -.24, 0)], [(0, 2, 1)], M('#33415e', emi=.1), loc=(0, 0, .17), rot=(0, 0, 30)); line([(.07 * math.cos(a * .5), .43 + .07 * math.sin(a * .5), .07) for a in range(14)], .02, M(br))
def farol():
    me, g = M('#8a3a2a'), M('#ffd86a', emi=1); cyl((0, 0, 0), (0, 0, .1), .3, me); cyl((0, 0, .1), (0, 0, .58), .2, g); cyl((0, 0, .58), (0, 0, .78), .3, me, .08); [cyl((.25 * math.cos(a), .25 * math.sin(a), .05), (.25 * math.cos(a), .25 * math.sin(a), .62), .025, me, n=6) for a in (.78, 2.35, 3.93, 5.5)]; line([(.24 * math.cos(a * .2618), 0, .7 + .34 * math.sin(a * .2618)) for a in range(13)], .022, M(ir))
def olla():
    m = M('#565e72'); d = M('#3c4254'); cyl((0, 0, .1), (0, 0, .2), .36, d, .5, 24); cyl((0, 0, .2), (0, 0, .62), .5, m, .54, 24); cyl((0, 0, .62), (0, 0, .7), .59, d, .59, 24); cyl((0, 0, .68), (0, 0, .71), .5, M('#f08a3a'), n=24); [ball(x, y, .72, r, M(c), (1, 1, .55), 2) for x, y, r, c in ((.2, .1, .12, '#ffd04a'), (-.2, .15, .11, '#6ac04a'), (0, -.2, .13, '#e8503a'), (-.25, -.12, .08, '#fff0c0'), (.27, -.15, .08, '#6ac04a'))]
    [line([(s * (.55 + .16 * math.sin(a * .35)), .14 - a * .031, .5) for a in range(10)], .035, d) for s in (-1, 1)]; cyl((.1, .1, .6), (.55, .3, 1.15), .035, M(wo), n=8)
def mochila():
    c, d = M('#3a8a6a'), M('#2a6650'); ball(0, 0, .45, .46, c, (.95, .68, 1.0)); ball(0, -.26, .3, .28, d, (1, .6, .8)); ball(0, .02, .74, .36, d, (1.15, .9, .5)); cyl((-.46, 0, .97), (.46, 0, .97), .15, M('#d8783a'), n=14); [box(x, -.3, .62, .07, .05, .5, M('#e8c07a'), bev=.01) for x in (-.18, .18)]; box(0, -.42, .3, .14, .04, .1, M(br), bev=.01)
def pico():
    cyl((-.55, -.1, .06), (.5, .15, .1), .05, M(wo), n=10); V = []; m = M('#8f9bb0'); pts = [(math.cos(a) * .95 - .42, math.sin(a) * .62) for a in [(-52 + 104 * i / 10) * math.pi / 180 for i in range(11)]]
    for (p, q), i in zip(zip(pts, pts[1:]), range(10)): w = lambda k: .03 + .06 * (1 - abs(k - 5) / 5); cyl((p[0], p[1] + .15, .1), (q[0], q[1] + .15, .1), w(i), m, w(i + 1), 8)
def baul():
    w, m = M(wo), M('#7f8aa4'); box(0, 0, .3, 1.05, .68, .6, w, bev=.03); [cyl((-.52, y, .6 + z), (.52, y, .6 + z), .17, w, n=10) for y, z in ((-.17, .02), (0, .1), (.17, .02))]; [box(x, 0, .36, .1, .74, .74, m, bev=.02) for x in (-.4, .4)]; box(0, -.36, .56, .18, .06, .22, M(br), bev=.02)
def taza(): c = M('#4aa8e8'); cyl((0, 0, 0), (0, 0, .34), .17, c, .2, 20); cyl((0, 0, .335), (0, 0, .345), .165, M('#6a3a20'), n=20); line([(.19 + .11 * math.sin(a * .3142), 0, .29 - a * .022) for a in range(11)], .028, c)
def radio(): box(0, 0, .32, .8, .34, .56, M('#d86a3a'), bev=.06); cyl((-.17, -.17, .3), (-.17, -.2, .3), .18, M('#3a3444'), n=20); box(.22, -.18, .42, .24, .04, .14, M('#ffe9a8'), bev=.01); [cyl((.15 + i * .14, -.17, .2), (.15 + i * .14, -.22, .2), .05, M('#ffe9c8'), n=10) for i in range(2)]; cyl((.33, .05, .6), (.5, .05, 1.15), .015, M(ir), n=6); cyl((-.3, 0, .64), (.24, 0, .64), .03, M('#8a3a20'), n=8)
def casco():
    y, d = M('#ffc22e'), M('#e09a14'); ball(0, 0, 0, 1, y, (1, 1.08, .82)); cyl((0, 0, -.10), (0, 0, .0), 1.16, d, 1.06, 28); cyl((0, -.85, .3), (0, -1.12, .32), .3, M('#4a5064'), n=16); cyl((0, -1.12, .32), (0, -1.16, .32), .24, M('#fffbd0', emi=1), n=16); [cyl((0, math.cos(a) * 1.08, math.sin(a) * .84), (0, math.cos(a + .25) * 1.08, math.sin(a + .25) * .84), .07, d, n=8) for a in [.35 + i * .25 for i in range(10)]]
def recorta():   # el casco es media esfera: fuera lo de abajo
    pass
def roca(s): return lambda: rock(0, 0, 0, 1, M('#ffffff', var=0), s, .5, 2)
def pincho(): stal(0, 0, 0, 1, .34, M('#ffffff', var=0)); rock(0, 0, 0, .36, M('#ffffff', var=0), 5, sub=2)
def cristal(): cluster(0, 0, 0, .56, M('#ffffff', var=0), 8, True)
if __name__ == '__main__':
    nuevo()
    for f in (libro, brujula, farol, olla, mochila, pico, baul, taza, radio): pieza(f.__name__, f)
    sale('hist_campo'); nuevo()
    for i in range(4): pieza(f'roca{i}', roca(i * 7.3 + 1))
    pieza('pincho', pincho); pieza('cristal', cristal); sale('hist_tunel'); nuevo(); pieza('casco', casco)
    import bmesh; o = bpy.data.objects['casco']; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, -.12), plane_no=(0, 0, -1), clear_outer=True); bm.to_mesh(o.data); bm.free(); sale('hist_casco')
    from PIL import Image
    def icono(n, f, w, ht, tam, z, tz, y=-10):
        nuevo(); f(); s = h.sc; wo_ = bpy.data.worlds.new('w'); wo_.use_nodes = True; wo_.node_tree.nodes['Background'].inputs[0].default_value = (.75, .72, 1, 1); wo_.node_tree.nodes['Background'].inputs[1].default_value = .75; s.world = wo_; area((-3, -5, 6), (0, 0, tz), 420, '#fff2dc', 3); area((4, 3, 4), (0, 0, tz), 300, '#b48aff', 3); c = cam((0, y, z), (0, 0, tz)); c.data.type = 'ORTHO'; c.data.ortho_scale = tam
        s.render.engine = 'CYCLES'; s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = w, ht; s.view_settings.view_transform = 'Standard'; t = '/tmp/ic.png'; s.render.filepath = t; bpy.ops.render.render(write_still=True); im = Image.open(t); im = im.crop(im.getbbox()); im.save(A + f'historia/{n}.webp', quality=88)
    icono('gema', lambda: cluster(0, 0, 0, 1, M('#b04dff', .15, .7, .3), 7), 220, 220, 2.6, 3, .75)
    icono('murci', lambda: glb('barny_bat', 0, 0, 0, 1, (0, 0, -18)), 440, 380, 1.3, 1.5, 0)
    def busc():
        e = glb('maton_anim', 0, 0, 0, 1, (0, 0, -20)); bpy.context.scene.frame_set(1); bpy.context.view_layer.update(); rg = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; ms = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Ico')]; dg = bpy.context.evaluated_depsgraph_get(); top = max((o.matrix_world @ v.co).z for o in ms for v in o.evaluated_get(dg).data.vertices); print('tope', top, [b.name for b in rg.pose.bones][:30]); g = glb('hist_casco', 0, 0, top - .13, .19, (0, 0, -20))
    icono('buscador', busc, 460, 620, 1.35, .9, .55)
