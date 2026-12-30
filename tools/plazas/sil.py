# Ajusta al dibujo las siluetas a grandes rasgos de datos.py (GrabCut). Uso: sil.py <carpeta de originales> <salida> [plazas]
import sys,json,os,cv2,numpy as np
from datos import P
D,O=sys.argv[1:3]; f=O+'/sil.json'; out=json.load(open(f)) if os.path.exists(f) else {}
for k in sys.argv[3:] or P:
    im=cv2.imread(f"{D}/{P[k]['img']}.webp"); H,W=im.shape[:2]; out[k]=[]
    for y,s in P[k]['T']:
        p=np.int32([list(map(int,c.split(','))) for c in s.split()]); m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[p],1); el=lambda n:cv2.getStructuringElement(2,(2*n+1,2*n+1))
        di=cv2.dilate(m,el(9)); er=cv2.erode(m,el(9)); g=np.where(er>0,1,np.where(m>0,3,np.where(di>0,2,0))).astype(np.uint8)
        ys,xs=np.where(cv2.dilate(di,np.ones((41,41)))>0); a,b,c,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1; q=g[a:b,c:d].copy(); cv2.setRNGSeed(1)
        cv2.grabCut(im[a:b,c:d],q,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
        r=np.isin(q,(1,3)).astype(np.uint8); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,el(2)); r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(4))
        cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out[k].append([y,(cv2.approxPolyDP(max(cs,key=cv2.contourArea),1.8,True)[:,0]+[c,a]).tolist()])
json.dump(out,open(f,'w'))
