# Marco del trío Los Elementales: nubes y viento arriba (Puff), tronco, hojas y roca a la izquierda (Terrer), roca quemada y llamas a la derecha (Pyro).
#   python3.11 marco_elementales.py [salida.webp] [muestras]   → assets/marcos/trio_elementales.webp (320×320)
import bpy,sys,math,random,os
from mathutils import Vector
from PIL import Image
A='/home/user/Sorpresa/bestiario/assets/'; OUT=sys.argv[1] if len(sys.argv)>1 else A+'marcos/trio_elementales.webp'; N=int(sys.argv[2]) if len(sys.argv)>2 else 40
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; random.seed(7); R=random.uniform
lin=lambda h:tuple((lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(h,emi=0,ro=.55):
    m=bpy.data.materials.new(h); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=ro
    if emi: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=emi
    return m
LN=bpy.data.materials.new('linea'); LN.use_nodes=True; nt=LN.node_tree; nt.nodes.clear(); o,mx,tr,em,ge=[nt.nodes.new('ShaderNode'+k) for k in('OutputMaterial','MixShader','BsdfTransparent','Emission','NewGeometry')]
em.inputs[0].default_value=lin('1c1020'); lp=nt.nodes.new('ShaderNodeLightPath'); inv=nt.nodes.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; nt.links.new(lp.outputs['Is Camera Ray'],inv.inputs[1]); mm=nt.nodes.new('ShaderNodeMath'); mm.operation='MAXIMUM'; nt.links.new(inv.outputs[0],mm.inputs[0]); nt.links.new(ge.outputs['Backfacing'],mm.inputs[1]); nt.links.new(mm.outputs[0],mx.inputs[0])   # el contorno solo lo ve la cámara: no quita luz
if 1: pass
if 1: pass; nt.links.new(em.outputs[0],mx.inputs[1]); nt.links.new(tr.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0])
def pon(ob,m,linea=.035,liso=True):
    if ob.type!='MESH':
        bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); n=bpy.data.objects.new('m',me); n.matrix_world=ob.matrix_world.copy(); bpy.data.objects.remove(ob); sc.collection.objects.link(n); ob=n
    ob.data.materials.clear(); ob.data.materials.append(m)
    if liso:
        for p in ob.data.polygons: p.use_smooth=True
    if linea:
        ob.data.materials.append(LN); s=ob.modifiers.new('l','SOLIDIFY'); s.thickness=linea; s.offset=1; s.use_flip_normals=True; s.material_offset=1; s.use_rim=False; s.use_quality_normals=True
    return ob
def tubo(P,r,m,linea=.035,ini=1,fin=1):   # tubo curvo por puntos (x,y,z[,grosor])
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; c.use_fill_caps=True; s=c.splines.new('NURBS'); s.points.add(len(P)-1); s.use_endpoint_u=True; s.order_u=4; s.resolution_u=10
    for i,p in enumerate(P): s.points[i].co=(*p[:3],1); s.points[i].radius=p[3] if len(p)>3 else ini+(fin-ini)*i/(len(P)-1)
    ob=bpy.data.objects.new('t',c); sc.collection.objects.link(ob); return pon(ob,m,linea)
def plano(P,g,b,m,z,linea=.035):   # silueta con volumen
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=g; c.bevel_depth=b; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(P)-1); s.use_cyclic_u=True; s.order_u=3; s.resolution_u=8
    for i,p in enumerate(P): s.points[i].co=(p[0],p[1],0,1)
    ob=bpy.data.objects.new('p',c); ob.location.z=z; sc.collection.objects.link(ob); return pon(ob,m,linea)
def roca(x,y,z,sx,sy,sz,m,a=0):
    bpy.ops.mesh.primitive_cube_add(location=(x,y,z),rotation=(R(-.12,.12),R(-.12,.12),a)); ob=bpy.context.object
    for v in ob.data.vertices: v.co=Vector((v.co.x*sx*R(.78,1.06),v.co.y*sy*R(.78,1.06),v.co.z*sz))
    b=ob.modifiers.new('b','BEVEL'); b.width=min(sx,sy)*.34; b.segments=3; return pon(ob,m)
def nube(L,m,z=.1):
    d=bpy.data.metaballs.new('n'); d.resolution=.05; d.render_resolution=.05; d.threshold=.35
    for x,y,r in L: e=d.elements.new(); e.co=(x,y,0); e.radius=r*1.45
    ob=bpy.data.objects.new('n',d); ob.location.z=z; sc.collection.objects.link(ob); return pon(ob,m)
def espiral(x,y,r,v,m,g=.075,s=1,z=.75,cola=()):
    P=[(x+s*math.cos(a)*r*(1-k),y+math.sin(a)*r*(1-k),z) for i in range(int(v*10)) for k in[i/(v*10)*.86] for a in[-.4+k*v*2*math.pi/.86]]; P=[(*c,z) for c in cola]+P
    return tubo([(*p,.55+.45*math.sin(min(1,(i+1)/len(P)*1.05)*math.pi)) for i,p in enumerate(P)],g,m,.028)
def hoja(x,y,l,a,m,m2,z=.6):
    c,s=math.cos(a),math.sin(a); q=[(0,0),(.25,.3),(.62,.28),(1.05,0),(.62,-.28),(.25,-.3)]; plano([(x+l*(u*c-v*s),y+l*(u*s+v*c)) for u,v in q],.02,.05,m,z); tubo([(x+l*u*c,y+l*u*s,z+.1) for u in(.08,.4,.85)],.022,m2,0,1,.4)
def llama(x,y,e,z,k=1,s=1):   # tres capas: rojo, naranja, amarillo
    q=[(-.42,-.5),(0,-.66),(.44,-.48),(.6,-.05),(.44,.3),(.5,.68),(.2,.45),(.16,.92),(.02,1.3),(-.12,.78),(-.24,.42),(-.36,.62),(-.56,.22),(-.62,-.12)]
    for i,(m,f,dy) in enumerate(((F1,1,0),(F2,.68,-.16),(F3,.38,-.3))): plano([(x+s*u*e*f*k,y+(v*f+dy)*e) for u,v in q],.03,.07*e*(1-.2*i),m,z+.16*i,.035 if not i else 0)
W1,W2,W3=mat('7a4a2c'),mat('94603a'),mat('5c3520'); G1,G2,G3=mat('5fae34'),mat('3f7d28'),mat('86cf47'); P1,P2=mat('8d8a93'),mat('a7a4ad'); K1,K2=mat('54404c'),mat('6a4c54'); LV=mat('ff7a1c',1.6); F1,F2,F3=mat('e8331c',.35),mat('ff8a1e',.7),mat('ffe05a',1); N1,V1,V2=mat('f2f6ff',.12),mat('8fd0f2',.15),mat('c9ecff',.2)
# base: roca (izquierda con musgo, derecha con lava)
for x,s,y in((-1.62,.5,-1.95),(-.72,.52,-2.02),(.1,.44,-1.98)): roca(x,y,0,s,.4,.4,random.choice((P1,P2)),R(-.08,.08))
for x,s,y in((.86,.44,-2.0),(1.66,.5,-1.95)): roca(x,y,0,s,.42,.42,random.choice((K1,K2)),R(-.08,.08))
tubo([(.35,-2.02,.0),(1.2,-1.98,0),(2.05,-1.95,0)],.3,LV,0)
# izquierda: tronco trenzado
for i,(m,r) in enumerate(((W1,.27),(W2,.2),(W3,.16),(W2,.13))):
    f=i*1.7; tubo([(-1.98+.2*math.sin(f+t*1.25),-2.1+t*.72,.25*math.cos(f+t*1.25)+.05) for t in range(6)],r,m,.035,1.15,.85)
tubo([(-2.0,-.5,.2),(-2.3,-.3,.3),(-2.42,.05,.3),(-2.38,.3,.3)],.1,W2,.03,1,.45)
roca(-2.02,-1.93,.45,.5,.46,.4,P2,.1); roca(-1.42,-2.12,.55,.3,.27,.3,P1,-.2)
nube([(-2.22,-1.52,.2),(-1.98,-1.48,.23),(-1.74,-1.55,.17)],G1,.72)
hoja(-2.0,-1.45,.62,2.0,G3,G2,1.0); hoja(-1.95,-1.42,.62,.95,G1,G2,.95)
hoja(-2.38,.25,.5,2.1,G1,G2); hoja(-2.36,.25,.46,.75,G3,G2); hoja(-1.82,.62,.5,.1,G1,G2,.55); hoja(-1.78,-.72,.42,-.45,G3,G2,.55); hoja(-2.12,.95,.5,2.75,G1,G2,.5)
# derecha: roca quemada con lava entre bloque y bloque
tubo([(1.98,-1.9,0),(2.0,0,0),(1.95,1.6,0)],.24,LV,0)
for y,s in((-1.28,.36),(-.5,.37),(.27,.36),(1.0,.35)): roca(1.98+R(-.04,.04),y,0,.33,s,.36,random.choice((K1,K2)),R(-.1,.1))
llama(1.95,-1.72,.92,.7); llama(2.3,-.12,.42,.55,1,-1); llama(1.36,-2.0,.42,.85,1,-1); llama(2.12,.82,.5,.5)
# arriba: nubes y viento
nube([(-1.25,1.9,.32),(-.72,2.02,.36),(-.15,1.93,.33),(.42,2.04,.37),(1.0,1.93,.33),(1.45,1.98,.28)],N1,.1)
nube([(-2.3,1.72,.3),(-1.95,2.02,.42),(-1.6,1.72,.34),(-2.0,1.6,.32)],N1,.4); nube([(1.6,1.75,.3),(1.95,2.0,.4),(2.28,1.72,.3),(1.95,1.62,.3)],N1,.4)
espiral(-1.95,1.93,.36,1.55,V1,.085,1,1.0); espiral(1.98,1.93,.32,1.5,V1,.075,-1,1.0)
espiral(.12,2.3,.3,1.45,V1,.08,1,.8,((-1.05,1.98),(-.7,1.86),(-.3,1.84),(.1,1.88)))
tubo([(.55,1.78,.62),(.95,1.76,.66),(1.3,1.9,.62)],.05,V2,.022,.5,.5)
# luz y cámara
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,1,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.75
for p,e,c,z in(((-4,5,8),520,(1,.95,.86),3),((5,-3,6),120,(1,.8,.7),4)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=z; ob=bpy.data.objects.new('l',l); ob.location=p; ob.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(ob)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=5.5; ob=bpy.data.objects.new('c',c); ob.location=(0,.08,10); sc.collection.objects.link(ob); sc.camera=ob
sc.render.engine='CYCLES'; sc.cycles.samples=N; sc.cycles.use_denoising=True; sc.cycles.transparent_max_bounces=24; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=960; T=os.environ.get('S','/tmp')+'/marco.png'; sc.render.filepath=T; bpy.ops.render.render(write_still=True)
Image.open(T).resize((320,320),Image.LANCZOS).save(OUT,quality=92)
