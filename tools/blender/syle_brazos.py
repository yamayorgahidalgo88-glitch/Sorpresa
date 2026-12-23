# Marca qué vértices son brazo donde el brazo va pegado al cuerpo (corte por los pliegues). Se ejecuta donde esté nuevo.glb (retexturar.py). Salida: syle_brazos.npz
import bpy,sys,bmesh,numpy as np; sys.path.insert(0,'/home/user/Sorpresa/tools/blender'); from corte_minimo import etiquetas
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='nuevo.glb'); o=[x for x in bpy.data.objects if x.type=='MESH' and len(x.data.polygons)>1000][0]
bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.normal_update(); bm.verts.ensure_lookup_table(); G=lambda c:(c[0],c[2],-c[1])
P=np.array([G(v.co) for v in bm.verts]); F=np.array([[v.index for v in f.verts] for f in bm.faces]); N=np.array([G(f.normal) for f in bm.faces]); C=P[F].mean(1); x,y,z=C.T
im=next(n.image for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'); w,h=im.size; px=np.array(im.pixels[:],np.float32).reshape(h,w,4); uv=bm.loops.layers.uv.active
U=np.array([np.mean([l[uv].uv[:] for l in f.loops],0) for f in bm.faces]); K=px[(U[:,1]*h).astype(int)%h,(U[:,0]*w).astype(int)%w,:3]; azul=K[:,2]>K[:,0]*1.35
r=azul&(x<-.12)&(y>.345)&(y<.5)|(x<-.225)&(y<.44)&(y>.2); nr=((np.abs(x)<.12)|(y<.18)|(y>.56)|(y>.47)&~azul|(K[:,0]>.6)&(y>.4)&(x>-.16))
l=(x>.2)&(y<.44)&(y>.3)|(z>.13)&(x>.08)&(y>.33)&(y<.5); nl=(y<.29)|(y>.56)|(x<.02)|(x<.12)&(z<.06)&(y<.56)
L=etiquetas(P,F,N,np.ones((len(F),3)),[('R',r,nr),('L',l,nl)],'0',pliegue=.08)
q=np.zeros(len(P),int); q[np.unique(F[L=='R'])]=1; q[np.unique(F[L=='L'])]=2
for k in 'RL': c=C[L==k]; print(k,c.min(0).round(3),c.max(0).round(3))
np.savez('/home/user/Sorpresa/tools/blender/syle_brazos.npz',P=P.astype(np.float32),L=q.astype(np.int8))
