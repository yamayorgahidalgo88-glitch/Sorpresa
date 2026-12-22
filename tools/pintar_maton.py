# pinta por zonas el modelo del matón (venía con la textura en negro)
import sys, numpy as np, json, struct, io
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1:3]
d=open(src,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[20+n+8:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
    dt={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(b,dt,a['count']*k,o).reshape(a['count'],k)
pr=j['meshes'][0]['primitives'][0]; V=acc(pr['attributes']['POSITION']).astype(float); UV=acc(pr['attributes']['TEXCOORD_0']).astype(float); F=acc(pr['indices']).reshape(-1,3).astype(int)
V=V-[0,V[:,1].min(),0]; V=V/np.ptp(V[:,1])
T=1024; P=np.zeros((T,T,3)); M=np.zeros((T,T),bool); uvp=UV*(T-1)
for tri in F:
    a,bb,c=uvp[tri]; x0,y0=np.floor(np.minimum(np.minimum(a,bb),c)).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,bb),c)).astype(int)
    xs,ys=np.meshgrid(np.arange(max(x0-1,0),min(x1+2,T)),np.arange(max(y0-1,0),min(y1+2,T)))
    den=(bb[1]-c[1])*(a[0]-c[0])+(c[0]-bb[0])*(a[1]-c[1])
    if abs(den)<1e-9: continue
    w0=((bb[1]-c[1])*(xs-c[0])+(c[0]-bb[0])*(ys-c[1]))/den; w1=((c[1]-a[1])*(xs-c[0])+(a[0]-c[0])*(ys-c[1]))/den; w2=1-w0-w1
    ins=(w0>=-.02)&(w1>=-.02)&(w2>=-.02)
    if ins.any(): P[ys[ins],xs[ins]]=np.stack([w0[ins],w1[ins],w2[ins]],1)@V[tri]; M[ys[ins],xs[ins]]=True
x,y,z=P[...,0],P[...,1],P[...,2]; C=np.zeros((T,T,3))
def paint(m,c): C[m]=c
zf=z[M&(y>.66)&(y<.8)&(np.abs(x)<.05)].max()   # punta de la cara
skin=(232,176,134); hair=(74,38,30); jacket=(176,38,52); dark=(34,32,44); white=(236,236,240); jeans=(48,66,112)
paint(M,jacket)
paint(y<.34,jeans); paint((y<.34)&(y>.305),(28,24,28)); paint((y<.34)&(y>.31)&(np.abs(x)<.03)&(z>0),(232,190,70))   # cinturón y hebilla
paint(y<.15,white); paint((y<.15)&(y>.09),(190,30,44)); paint(y<.035,dark)
torso=(y>=.34)&(y<.64)&(np.abs(x)<.14)
paint(torso&(np.abs(x)<.045)&(z>0),dark); paint(torso&(np.abs(x)>=.045)&(np.abs(x)<.058)&(z>0),white)
paint((y>=.34)&(y<.37)&(np.abs(x)<.14),dark)
arm=(np.abs(x)>.13)&(y>.33)&(y<.62); paint(arm&(y<.47)&(y>=.445),white); paint((np.abs(x)>.155)&(y<.445)&(y>.28),skin)
head=y>=.635
paint(head,hair); face=head&(y<.835)&(z>zf-.11)&(np.abs(x)<.135); paint(face,skin)
paint((y>=.615)&(y<.66)&(np.abs(x)<.055),skin)
front=face&(z>zf-.085)
for s in (-1,1):
    ex=x-s*.052
    paint(front&((ex/.026)**2+((y-.742)/.022)**2<1),white)
    paint(front&((ex/.012)**2+((y-.739)/.016)**2<1),dark)
    paint(front&(np.abs(ex)<.038)&(np.abs(y-(.775+s*ex*.55))<.009),dark)   # cejas enfadadas
paint(front&(np.abs(x)<.038)&(np.abs(y-(.690-x*x*9))<.006),(110,40,40))   # boca torcida
C=C*(1+.06*np.clip(z/ (zf+1e-6),-1,1))[...,None]
C=np.clip(C,0,255); _,ind=ndimage.distance_transform_edt(~M,return_indices=True); C=C[ind[0],ind[1]].astype(np.uint8)
buf=io.BytesIO(); Image.fromarray(C).save(buf,'PNG'); png=buf.getvalue()
im=j['images'][0]; im['mimeType']='image/png'; nb=bytearray(b)
while len(nb)%4: nb.append(0)
v=j['bufferViews'][im['bufferView']]; v['byteOffset']=len(nb); v['byteLength']=len(png); nb+=png
while len(nb)%4: nb.append(0)
j['buffers'][0]['byteLength']=len(nb)
js=json.dumps(j).encode(); js+=b' '*(-len(js)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb))
