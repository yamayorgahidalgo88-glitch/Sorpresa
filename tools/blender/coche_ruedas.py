# Uso: blender -b -P coche_ruedas.py  (lee /tmp/coche_dl/f.bin = GLB del coche de Drive 1fe5LOYgPcuKofOGLIJpzcgLgqvWh_rsr; escribe /tmp/coche_dl/coche_fix.glb)
# Arregla las ruedas: centro gris del lado izquierdo (-Y) → cian; marcas de velocidad del lado izquierdo copiadas al derecho (+Y)
import bpy, numpy as np, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/tmp/coche_dl/f.bin')
o=[o for o in bpy.data.objects if o.type=='MESH'][0]; me=o.data
me.calc_loop_triangles()
img=bpy.data.images['Image_0']; W,H=img.size
px=np.array(img.pixels[:],dtype=np.float32).reshape(H,W,4)
nt=len(me.loop_triangles)
vi=np.zeros(nt*3,dtype=np.int32); me.loop_triangles.foreach_get('vertices',vi); vi=vi.reshape(-1,3)
li=np.zeros(nt*3,dtype=np.int32); me.loop_triangles.foreach_get('loops',li); li=li.reshape(-1,3)
co=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
uv=np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
P=co[vi]; U=uv[li]   # (nt,3,3) y (nt,3,2)
cen=P.mean(1)
WH=[(-0.536,-0.166),(0.57,-0.14)]
def near(side,rmax,ymin=.55):
    out=[]
    for (wx,wz) in WH:
        r=np.hypot(P[:,:,0]-wx,P[:,:,2]-wz).max(1)
        out.append((cen[:,1]*side>ymin)&(r<rmax))
    return out
def raster(tri2, fn):   # tri2: (3,2) en píxeles; fn(ix,iy,bary)
    x0,y0=np.floor(tri2.min(0)).astype(int); x1,y1=np.ceil(tri2.max(0)).astype(int)
    if x1<x0 or y1<y0: return
    xs,ys=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); q=np.stack([xs.ravel()+.5,ys.ravel()+.5],1)
    a,b,c=tri2; v0=b-a; v1=c-a; d=v0[0]*v1[1]-v0[1]*v1[0]
    if abs(d)<1e-9: return
    w=q-a; l1=(w[:,0]*v1[1]-w[:,1]*v1[0])/d; l2=(v0[0]*w[:,1]-v0[1]*w[:,0])/d; l0=1-l1-l2
    e=-.02; m=(l0>=e)&(l1>=e)&(l2>=e)
    if m.any(): fn(xs.ravel()[m],ys.ravel()[m],np.stack([l0[m],l1[m],l2[m]],1))
toPix=lambda u: np.stack([u[:,0]*W,u[:,1]*H],1)
# 1) color cian: media del centro del lado derecho
cy=[]
for sel in near(1,.016):
    for t in np.where(sel)[0]:
        raster(toPix(U[t]),lambda ix,iy,b: cy.append(px[np.clip(iy,0,H-1),np.clip(ix,0,W-1),:3]))
cy=np.concatenate(cy); cyan=np.median(cy,0); print('cian',cyan, len(cy))
# 3) marcas: disco interior del lado derecho ← mismo punto (x,z) del lado izquierdo
R_IN=.118; G=.0005
for k,(wx,wz) in enumerate(WH):
    selL=near(-1,R_IN+.01)[k]; selR=near(1,R_IN)[k]
    N=int(2*(R_IN+.01)/G)+2; LU=np.full((N,N,2),np.nan,dtype=np.float32)
    g=lambda p: np.stack([(p[:,0]-wx+R_IN+.01)/G,(p[:,2]-wz+R_IN+.01)/G],1)
    for t in np.where(selL)[0]:
        def f(ix,iy,b,t=t):
            ok=(ix>=0)&(iy>=0)&(ix<N)&(iy<N); LU[iy[ok],ix[ok]]=(b[ok]@U[t])
        raster(g(P[t]),f)
    cnt=0
    for t in np.where(selR)[0]:
        if np.hypot(cen[t,0]-wx,cen[t,2]-wz)<.034: continue   # el centro cian se queda
        def f(ix,iy,b,t=t):
            global cnt
            xz=b@P[t][:,[0,2]]; gx=((xz[:,0]-wx+R_IN+.01)/G).astype(int); gy=((xz[:,1]-wz+R_IN+.01)/G).astype(int)
            ok=(gx>=0)&(gy>=0)&(gx<N)&(gy<N)&(ix>=0)&(iy>=0)&(ix<W)&(iy<H)
            src=LU[gy[ok],gx[ok]]; good=~np.isnan(src[:,0])
            sx=np.clip((src[good,0]*W).astype(int),0,W-1); sy=np.clip((src[good,1]*H).astype(int),0,H-1)
            px[iy[ok][good],ix[ok][good],:3]=px[sy,sx,:3]; cnt+=good.sum()
        raster(toPix(U[t]),f)
    print('rueda',k,'pix copiados',cnt)
# 2) centro limpio en las 4 ruedas: círculo cian (r < 0,022) sobre el color oscuro de la cara
dark=[]
for sel in near(-1,.075):
    for t in np.where(sel)[0]:
        if np.hypot(cen[t,0]-WH[0][0],cen[t,2]-WH[0][1])<.05: continue
        raster(toPix(U[t]),lambda ix,iy,b: dark.append(px[np.clip(iy,0,H-1),np.clip(ix,0,W-1),:3]))
dark=np.median(np.concatenate(dark),0); print('oscuro',dark)
for side in (-1,1):
    for k,sel in enumerate(near(side,.036)):
        wx,wz=WH[k]
        for t in np.where(sel)[0]:
            def f(ix,iy,b,t=t):
                xz=b@P[t][:,[0,2]]; r=np.hypot(xz[:,0]-wx,xz[:,1]-wz)
                ok=(ix>=0)&(iy>=0)&(ix<W)&(iy<H)&(r<.034)
                a=np.clip((.0235-r[ok])/.0015,0,1)[:,None]   # borde suave
                px[iy[ok],ix[ok],:3]=cyan*a+dark*(1-a)
            raster(toPix(U[t]),f)
img.pixels.foreach_set(px.ravel())
img.filepath_raw='/tmp/coche_dl/base_fix.png'; img.file_format='PNG'; img.save()
img.pack()
bpy.ops.export_scene.gltf(filepath='/tmp/coche_dl/coche_fix.glb', export_format='GLB')
print('OK')
