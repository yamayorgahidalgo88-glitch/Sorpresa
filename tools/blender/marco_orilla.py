# Marco de Sin Orilla («Dulce como el agua salada»): ola que rompe arriba, coral a la izquierda, ancla (Ankor), farol de Lumo y caparazón de Torvo sobre la arena.
#   python3.11 marco_orilla.py [salida.webp] [muestras]   → assets/marcos/trio_orilla.webp (320×320)
import bpy,sys,math,random,os
from mathutils import Vector
from PIL import Image
A='/home/user/Sorpresa/bestiario/assets/'; OUT=sys.argv[1] if len(sys.argv)>1 else A+'marcos/trio_orilla.webp'; N=int(sys.argv[2]) if len(sys.argv)>2 else 40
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
S1,S2,S3=mat('f3cf86',0,.9),mat('e3b566',0,.9),mat('fbe3ad',0,.9); O1,O2,O3=mat('1f7fe0',.1,.25),mat('49b4f5',.2,.25),mat('f4fcff',.25,.5); C1,C2=mat('ff6f7d',.1),mat('ff9f6b',.1); K1,K2=mat('f0b43c',0,.3),mat('ffdc7a',0,.3)
V1,V2,V3=mat('1f8f83',0,.4),mat('f0b43c',0,.35),mat('57d6c4',.1,.35); E1,E2=mat('ffb04a',.1),mat('ffe0a0',.1); B1,B2=mat('ffe14a',1.1),mat('fff7c0',1.6); N1=mat('2b4a8c',0,.5); H1,H2=mat('f7a6c8',.1),mat('fff0f5',.1); J1=mat('c99a5b',0,.9)
# abajo: arena
nube([(-2.3+i*.36,-2.05+R(-.03,.05),.27+R(0,.05)) for i in range(14)],S1,.05)
for x,y,r in((-1.1,-1.93,.07),(-.2,-2.0,.06),(.35,-1.9,.07),(.9,-2.05,.06),(-.6,-2.12,.06)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,.52)); pon(bpy.context.object,S2,0)
# izquierda: coral con ramas
tubo([(-2.02,-1.9,.1),(-2.1,-1.0,.1),(-1.92,-.1,.1),(-2.06,.7,.1),(-1.98,1.35,.1)],.19,C1,.035,1.15,.75)
for P in([(-2.05,-.75,.2),(-1.72,-.55,.3),(-1.66,-.2,.3)],[(-1.98,-.25,.2),(-2.3,-.02,.3),(-2.34,.34,.3)],[(-2.0,.3,.2),(-1.68,.5,.3),(-1.66,.86,.3)],[(-2.05,.75,.2),(-2.34,.98,.3),(-2.32,1.28,.3)]): tubo(P,.115,C2,.035,1.05,.9)
# abajo izquierda: caparazón de Torvo
plano([(-2.5,-2.0),(-2.42,-1.4),(-1.95,-1.08),(-1.45,-1.35),(-1.3,-2.0),(-1.9,-2.08)],.08,.17,V1,.55); plano([(-2.14,-1.72),(-2.02,-1.4),(-1.74,-1.42),(-1.62,-1.74),(-1.88,-1.92)],.03,.06,V3,.84,.03)
for A_,B_ in(((-2.02,-1.4),(-1.97,-1.14)),((-1.74,-1.42),(-1.58,-1.28)),((-1.62,-1.74),(-1.36,-1.78)),((-2.14,-1.72),(-2.42,-1.72))): tubo([(*A_,.86),((A_[0]+B_[0])/2,(A_[1]+B_[1])/2,.86),(*B_,.76)],.035,V3,0)
tubo([(-2.52,-2.02,.72),(-1.9,-2.14,.8),(-1.28,-2.02,.72)],.085,V2,.03)
# derecha: cabo enrollado a un poste y ancla dorada
tubo([(1.98,-1.9,0),(1.98,-.6,0),(1.98,.6,0),(1.98,1.35,0)],.14,N1,.035)
tubo([(1.98+.17*math.sin(t*1.25),-1.7+t*.135,.17*math.cos(t*1.25)+.02) for t in range(23)],.055,J1,.025)
tubo([(1.9,-.62,.62),(1.9,-1.2,.62),(1.9,-1.98,.62)],.1,K1,.035); tubo([(1.55,-.86,.64),(1.9,-.86,.64),(2.25,-.86,.64)],.085,K1,.035)
tubo([(1.3,-1.42,.62),(1.38,-1.85,.62),(1.9,-2.08,.62),(2.42,-1.85,.62),(2.48,-1.42,.62)],.105,K1,.035,.9,.9)
for s in(-1,1): plano([(1.9+s*.6-.2,-1.5),(1.9+s*.6,-1.16),(1.9+s*.6+.2,-1.5)],.03,.05,K2,.66,.03)
bpy.ops.mesh.primitive_torus_add(major_radius=.17,minor_radius=.065,location=(1.9,-.42,.62)); pon(bpy.context.object,K2,.03)
# arriba: la ola, con espuma y rizo
plano([(-2.45,1.25),(-2.5,2.0),(-2.1,2.48),(-1.4,2.5),(-.7,2.2),(.1,2.28),(.8,2.1),(1.5,2.22),(2.3,2.05),(2.4,1.6),(1.6,1.62),(.8,1.72),(0,1.62),(-.8,1.68),(-1.5,1.5),(-1.9,1.2)],.1,.13,O1,.35)
tubo([(-1.2,1.85,.62),(-.5,1.86,.66),(.1,1.95,.66),(.8,1.86,.66),(1.5,1.92,.62)],.06,O2,0,.7,.5); espiral(-1.86,1.82,.42,1.5,O2,.085,1,.68)
nube([(-2.36,2.2,.2),(-2.1,2.48,.22),(-1.72,2.58,.22),(-1.35,2.5,.2),(-1.02,2.36,.17),(-.72,2.27,.14)],O3,.5); nube([(-.05,2.32,.14),(.2,2.3,.16),(.45,2.22,.13)],O3,.5); nube([(1.25,2.2,.14),(1.5,2.25,.17),(1.78,2.2,.15)],O3,.5)
# arriba derecha: la luz de Lumo colgando
tubo([(1.55,2.15,.7),(2.0,2.42,.75),(2.3,2.1,.75),(2.18,1.62,.75)],.06,N1,.03); bpy.ops.mesh.primitive_uv_sphere_add(radius=.29,location=(2.16,1.3,.75)); pon(bpy.context.object,B1,.04); bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,location=(2.07,1.4,1.02)); pon(bpy.context.object,B2,0)
# estrella de mar, concha y burbujas
def estrella(x,y,e,g,z=.7):
    plano([(x+e*(1 if i%2 else .48)*math.cos(g+i*math.pi/5),y+e*(1 if i%2 else .48)*math.sin(g+i*math.pi/5)) for i in range(10)],.03,.08,E1,z)
    for i in range(5): a=g+(2*i+1)*math.pi/5; tubo([(x+e*.1*math.cos(a),y+e*.1*math.sin(a),z+.13),(x+e*.55*math.cos(a),y+e*.55*math.sin(a),z+.12)],.03,E2,0,1,.5)
estrella(-.62,-1.9,.42,.3)
plano([(.5,-2.14),(.16,-1.86),(.24,-1.56),(.56,-1.44),(.88,-1.56),(.96,-1.86),(.62,-2.14)],.03,.1,H1,.7)
for d in(-.26,-.09,.09,.26): tubo([(.56+d*.25,-2.06,.86),(.56+d*.8,-1.8,.9),(.56+d*1.05,-1.56,.84)],.03,H2,0,.6,1)
for x,y,r in((-2.3,-.5,.1),(-1.62,1.15,.1),(1.66,.1,.11),(2.3,.45,.13),(2.24,.02,.08),(-1.35,-.98,.08)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,.6)); pon(bpy.context.object,A1,.025); bpy.ops.mesh.primitive_uv_sphere_add(radius=r*.3,location=(x-r*.3,y+r*.35,.6+r*.85)); pon(bpy.context.object,A2,0)
# luz y cámara
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,1,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.75
for p,e,c,z in(((-4,5,8),520,(1,.95,.86),3),((5,-3,6),120,(1,.8,.7),4)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=z; ob=bpy.data.objects.new('l',l); ob.location=p; ob.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(ob)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=5.5; ob=bpy.data.objects.new('c',c); ob.location=(0,.08,10); sc.collection.objects.link(ob); sc.camera=ob
sc.render.engine='CYCLES'; sc.cycles.samples=N; sc.cycles.use_denoising=True; sc.cycles.transparent_max_bounces=24; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=960; T=os.environ.get('S','/tmp')+'/marco.png'; sc.render.filepath=T; bpy.ops.render.render(write_still=True)
Image.open(T).resize((320,320),Image.LANCZOS).save(OUT,quality=92)
