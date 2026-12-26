# Encuentra los cruces de las casillas de cada dibujo (q.txt = esquinas aproximadas) y los guarda en cruces.json para tools/estadios.py
import cv2,numpy as np,sys
S='/tmp/claude-0/s/785760202663/scratchpad'; Q=eval(open(S+'/q.txt').read()); out={}; vis=[]
for n,q in Q.items():
  R=9 if n in('olimpo','cueva','heroes','lava','musica','dulce') else 8
  im=cv2.imread(f'{S}/est_d/{n}.png'); lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(float); g=cv2.cvtColor(im,6)
  UV=np.float32([[c/5,r/R] for r in range(R+1) for c in range(6)]); ins=np.array([0<c<5 and 0<r<R for r in range(R+1) for c in range(6)])
  H=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),np.float32(q)); 
  # contraste entre casillas: proyecta a la dirección de color entre las dos primeras
  P=cv2.perspectiveTransform(UV[None],H)[0]
  c0,c1=[lab[int(y)-6:int(y)+6,int(x)-6:int(x)+6].mean((0,1)) for x,y in cv2.perspectiveTransform(np.float32([[[.5,2.5/R],[.3,2.5/R]]]),H)[0]]
  d=c1-c0; p=((lab-c0)@d/(d@d)); gg=(np.clip(p,-.3,1.3)*150+60).astype(np.uint8); gg=cv2.GaussianBlur(gg,(0,0),1.2)
  X=P[ins].copy().astype(np.float32).reshape(-1,1,2)
  for w in (13,7): cv2.cornerSubPix(gg,X,(w,w),(-1,-1),(3,60,.01))
  X=X[:,0]; Hf,m=cv2.findHomography(UV[ins],X,cv2.RANSAC,3.0); F=cv2.perspectiveTransform(UV[None],Hf)[0]; res=np.linalg.norm(F[ins]-X,axis=1)
  M=F.copy(); ok=m[:,0]>0; idx=np.where(ins)[0]; M[idx[ok]]=X[ok]
  out[n]=M.reshape(R+1,6,2).round(2).tolist(); print(n,'buenos',ok.sum(),'/',len(ok),'max',res[ok].max().round(1),'esq',[F[i].round().astype(int).tolist() for i in(0,5,-1,-6)])
  v=cv2.resize(im,None,fx=1.3,fy=1.3)
  for i,(x,y) in enumerate(M): cv2.circle(v,(int(x*1.3),int(y*1.3)),3,(0,255,0) if ins[i] else (0,255,255),-1)
  vis.append(cv2.resize(v,(int(v.shape[1]*.75),int(v.shape[0]*.75))))
import json; json.dump(out,open(S+'/cruces.json','w')); cv2.imwrite(S+'/q1.png',np.hstack(vis[:4])); cv2.imwrite(S+'/q2.png',np.hstack(vis[4:8])); cv2.imwrite(S+'/q3.png',np.hstack(vis[8:]))
