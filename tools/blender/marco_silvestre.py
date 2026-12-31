# Marco de La Corte Silvestre («Como una regadera»): regadera arriba, chorro por la derecha sobre flores amarillas (Cali) y moradas (Datura), y planta carnívora (Dionea).
#   python3.11 marco_silvestre.py [salida.webp] [muestras]   → assets/marcos/trio_silvestre.webp (320×320)
import bpy,sys,math,random,os
from mathutils import Vector
from PIL import Image
A='/home/user/Sorpresa/bestiario/assets/'; OUT=sys.argv[1] if len(sys.argv)>1 else A+'marcos/trio_silvestre.webp'; N=int(sys.argv[2]) if len(sys.argv)>2 else 40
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
G1,G2,G3=mat('5fae34'),mat('3f7d28'),mat('86cf47'); T1,T2=mat('7a4a2c'),mat('94603a'); M1,M2,M3=mat('f2a51e',0,.35),mat('d9861a',0,.35),mat('ffd45e',0,.35); A1,A2=mat('6fd0ff',.35,.2),mat('d6f4ff',.6,.2)
Y1,Y2,Y3=mat('ffb21e',.1),mat('ffd65a',.15),mat('fff0c0',.2); D1,D2,D3=mat('6a2fd0',.2),mat('47209a',.1),mat('c9a4ff',.7); R1,R2,R3=mat('4fae3a'),mat('c42f62',.1),mat('fff3dc',.1)
def flor(x,y,r,m1,m2,mc,z=.8,n=6,giro=0):
    for i in range(n):
        a=giro+i*2*math.pi/n; q=[(.12,0),(.45,.36),(.95,.2),(1.12,0),(.95,-.2),(.45,-.36)]; c,s=math.cos(a),math.sin(a)
        plano([(x+r*(u*c-v*s),y+r*(u*s+v*c)) for u,v in q],.02,.06,m1 if i%2 else m2,z+.11*(i%2),.03)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r*.4,location=(x,y,z+.2)); pon(bpy.context.object,mc,.03)
def gota(x,y,e,a=0,z=.7):
    q=[(0,.75),(.2,.3),(.4,-.1),(.3,-.45),(0,-.58),(-.3,-.45),(-.4,-.1),(-.2,.3)]; c,s=math.cos(a),math.sin(a); plano([(x+e*(u*c-v*s),y+e*(u*s+v*c)) for u,v in q],.02,.05,A1,z,.028); plano([(x+e*((u*.32-.1)*c-(v*.32-.12)*s),y+e*((u*.32-.1)*s+(v*.32-.12)*c)) for u,v in q],.01,.01,A2,z+.12,0)
def planta(x,y,e,m=1):   # boca de planta carnívora de perfil, abierta hacia arriba
    for g,k in((1,1),(-1,1)):
        P=[(0,-.1),(.35*g,-.05),(.72*g,.35),(.78*g,.85),(.52*g,.95),(.3*g,.45),(.06*g,.16)]; plano([(x+e*u,y+e*v) for u,v in P],.04,.09*e,R1,.75)
        P=[(.1*g,.14),(.36*g,.42),(.55*g,.88),(.46*g,.9),(.24*g,.48),(.02*g,.22)]; plano([(x+e*u,y+e*v) for u,v in P],.03,.05*e,R2,.9,0)
        for u,v,l in((.27,.42,.17),(.4,.62,.17),(.5,.84,.16)): plano([(x+e*u*g,y+e*(v-.07)),(x+e*(u-l)*g,y+e*(v+.03)),(x+e*u*g,y+e*(v+.07))],.02,.025*e,R3,1.0,.02)
# abajo: césped
for i in range(13): x=-2.25+i*.375; roca(x,-2.05+R(-.03,.03),0,.27,.27,.3,random.choice((G1,G1,G3)),0)
for x in(-1.0,-.45,.2,.65): hoja(x,-1.85,.36,1.57+R(-.35,.35),G3,G2,.4)
# izquierda: tallo trenzado que sube hasta la regadera
for i,(m,r) in enumerate(((G2,.17),(G1,.14))):
    tubo([(-2.0+.16*math.sin(i*3.1+t*1.1),-2.1+t*.7,.2*math.cos(i*3.1+t*1.1)+.05) for t in range(6)],r,m,.035,1.1,.9)
hoja(-2.12,-.35,.5,2.7,G3,G2,.5); hoja(-1.88,.0,.46,.35,G1,G2,.55); hoja(-2.14,.42,.46,2.4,G1,G2,.5)
planta(-1.76,-1.93,.95)
# derecha: gotas y tallos con flores
tubo([(2.02,-2.0,0),(1.94,-1.3,0),(2.06,-.6,0),(1.96,.0,0),(2.0,.35,0)],.12,G2,.035,1.1,.7)
hoja(2.04,-.95,.42,.35,G1,G2,.4); hoja(1.95,-.35,.4,2.75,G3,G2,.4)
flor(1.75,-1.72,.52,Y1,Y2,Y3,.8,7,.2); flor(2.14,-1.12,.34,D1,D2,D3,.7,6,.1); flor(1.98,.32,.4,D1,D2,D3,.8,6,.35); flor(2.2,-.3,.26,Y1,Y2,Y3,.7,6); flor(.98,-1.98,.3,D1,D2,D3,.75,6,.5); flor(-.72,-2.0,.27,Y1,Y2,Y3,.75,6,.3)
# arriba: la regadera, con el caño a lo largo del borde y el chorro cayendo por la derecha
plano([(-2.42,1.3),(-1.38,1.12),(-1.22,1.62),(-1.32,2.2),(-2.2,2.36),(-2.46,1.9)],.1,.2,M1,.5)
tubo([(-2.3,1.36,.72),(-1.9,1.29,.78),(-1.5,1.23,.72)],.07,M3,0); tubo([(-2.12,2.28,.72),(-1.8,2.27,.78),(-1.46,2.18,.72)],.08,M3,0)
tubo([(-2.2,2.3,.5),(-2.05,2.72,.5),(-1.6,2.74,.5),(-1.36,2.2,.5)],.085,M2,.035); flor(-1.86,1.78,.34,D1,D1,Y2,.95,5,.3)
tubo([(-1.35,1.5,.35),(-.8,1.72,.35),(-.1,1.92,.35),(.75,2.02,.35),(1.25,2.05,.35)],.17,M1,.035,1.25,.72)
tubo([(-1.3,2.1,.3),(-.9,2.16,.3),(-.5,2.02,.3),(-.25,1.92,.3)],.065,M2,.03)
plano([(1.18,2.2),(1.6,2.44),(1.86,2.0),(1.66,1.62),(1.2,1.88)],.08,.1,M2,.45); tubo([(1.58,2.46,.65),(1.9,2.04,.7),(1.7,1.58,.65)],.085,M3,.03)
hoja(-.55,1.92,.4,2.0,G3,G2,.55); hoja(.35,2.05,.36,1.2,G1,G2,.55)
for x,y,e,a in((2.18,1.92,.3,.9),(2.05,1.55,.32,.5),(2.34,1.42,.26,.3),(1.98,1.06,.3,.15),(2.3,.92,.27,.1)): gota(x,y,e,a)
# luz y cámara
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,1,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.75
for p,e,c,z in(((-4,5,8),520,(1,.95,.86),3),((5,-3,6),120,(1,.8,.7),4)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=z; ob=bpy.data.objects.new('l',l); ob.location=p; ob.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(ob)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=5.5; ob=bpy.data.objects.new('c',c); ob.location=(0,.08,10); sc.collection.objects.link(ob); sc.camera=ob
sc.render.engine='CYCLES'; sc.cycles.samples=N; sc.cycles.use_denoising=True; sc.cycles.transparent_max_bounces=24; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=960; T=os.environ.get('S','/tmp')+'/marco.png'; sc.render.filepath=T; bpy.ops.render.render(write_still=True)
Image.open(T).resize((320,320),Image.LANCZOS).save(OUT,quality=92)
