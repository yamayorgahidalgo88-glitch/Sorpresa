# Pinta la bombilla (bola gris) de amarillo luz, con el centro casi blanco, y la hace emisiva. Uso: python3.11 lumo_luz.py -- src out.glb foto (o «-»: solo el color, para el juego)
import bpy,sys,numpy as np,cv2
from mathutils import Vector
src,out,foto=sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
o=[o for o in bpy.data.objects if o.type=='MESH'][0];me=o.data;M=np.array(o.matrix_world)
n=len(me.vertices);v=np.empty(n*3,'f');me.vertices.foreach_get('co',v);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3]
C=np.array([.018,-.611,.48]);
for _ in range(20):   # centro y radio reales por mínimos cuadrados
    d=np.linalg.norm(v-C,axis=1);q=v[(d<.128)&(v[:,2]<C[2]+.07)];A=np.c_[2*q,np.ones(len(q))];x=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0];C=x[:3];R=np.sqrt(x[3]+C@C)
print('centro',C,'radio',R,len(q))
bs=me.materials[0].node_tree.nodes['Principled BSDF'];im=bs.inputs['Base Color'].links[0].from_node.image;W,H=im.size
px=np.empty(W*H*4,'f');im.pixels.foreach_get(px);px=px.reshape(H,W,4)
me.calc_loop_triangles();T=len(me.loop_triangles);tv=np.empty(T*3,'i');me.loop_triangles.foreach_get('vertices',tv);tl=np.empty(T*3,'i');me.loop_triangles.foreach_get('loops',tl);tv=tv.reshape(-1,3);tl=tl.reshape(-1,3)
uv=np.empty(len(me.loops)*2,'f');me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
d=np.linalg.norm(v-C,axis=1);cuv=uv[tl].mean(1);col=px[np.clip((cuv[:,1]*H).astype(int),0,H-1),np.clip((cuv[:,0]*W).astype(int),0,W-1),:3]
azul=col[:,2]-col[:,0]>.12
sel=(d[tv].max(1)<R*1.06)&~(azul&(v[tv].mean(1)[:,2]>C[2]+R*.55));print('triángulos',sel.sum(),'azules cerca',(azul&(d[tv].max(1)<R*1.06)).sum())
m=np.zeros((H,W),'u1');
for t in uv[tl[sel]]: cv2.fillConvexPoly(m,np.round(t*[W,H]*16-8).astype('i4'),255,shift=4)
otros=np.zeros((H,W),'u1')
for t in uv[tl[~sel & (d[tv].min(1)<R*2)]]: cv2.fillConvexPoly(otros,np.round(t*[W,H]*16-8).astype('i4'),255,shift=4)
m=np.where((cv2.dilate(m,np.ones((5,5),'u1'))>0)&~((otros>0)&(m==0)),1,0).astype(bool);print('píxeles',m.sum())
lin=lambda c:np.array(c)   # los píxeles van en sRGB
px[m,:3]=lin([1.,.86,.30]);im.pixels.foreach_set(px.ravel());im.update();im.pack()
if foto=='-':   # para el juego: solo el color (el brillo lo pone models.js)
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB');import os;os._exit(0)
e=np.zeros((H,W,4),'f');e[...,3]=1;e[m,:3]=[1.,.80,.22];ei=bpy.data.images.new('luz',W,H);ei.pixels.foreach_set(e.ravel());ei.pack()
nt=me.materials[0].node_tree;tn=nt.nodes.new('ShaderNodeTexImage');tn.image=ei;nt.links.new(tn.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=1.
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB')
# foto de muestra con resplandor
bs.inputs['Emission Strength'].default_value=1.3
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.render.resolution_x=sc.render.resolution_y=700;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.36,.55,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.1;sc.view_settings.view_transform='Standard'
l=bpy.data.objects.new('l',bpy.data.lights.new('l','POINT'));l.data.energy=9;l.data.color=(1,.8,.3);l.data.shadow_soft_size=.05;l.location=C+np.array([0,-.17,-.05]);sc.collection.objects.link(l)
s=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));s.data.energy=2;s.rotation_euler=(.8,.2,.5);sc.collection.objects.link(s)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=2.1
for k,dd in dict(f=(0,-1,.1),i=(.7,-.8,.35)).items():
    dd=Vector(dd).normalized();cam.location=dd*5;cam.rotation_euler=(-dd).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'{foto}_{k}.png';bpy.ops.render.render(write_still=True)
    a=cv2.imread(f'{foto}_{k}.png').astype('f');from bpy_extras.object_utils import world_to_camera_view as wc
    p=wc(sc,cam,Vector(C));yy,xx=np.mgrid[0:700,0:700];r=np.hypot(xx-p.x*700,yy-(1-p.y)*700)/(R/2.1*700)
    g=(np.exp(-(r/1.5)**2)*.55+np.exp(-(r/3.4)**2)*.22)[...,None];a=255-(255-a)*(1-g*np.array([.35,.82,1.]));cv2.imwrite(f'{foto}_{k}.png',a.clip(0,255).astype('u1'))
