import cv2,numpy as np,json,sys
from PIL import Image,ImageDraw,ImageFont
D='/tmp/plazas/'; O=D+'out/'
CL=np.float32([(357,505),(512,460),(527,522),(372,572)]); AM=np.float32([(590,1160),(758,1232),(740,1299),(562,1232)])
K=1.5
def poli(P,e):   # agranda (+) o encoge (-) el cartel e px
    c=P.mean(0); d=P-c; u=(P[1]-P[0])/np.linalg.norm(P[1]-P[0]); v=(P[3]-P[0])/np.linalg.norm(P[3]-P[0]); s=[(-1,-1),(1,-1),(1,1),(-1,1)]
    return np.float32([p+u*a*e+v*b*e for p,(a,b) in zip(P,s)])
def masc(P,sh,f=1.2): m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.int32(P*K)],255); return cv2.GaussianBlur(m,(0,0),f).astype(np.float32)/255
def rojo(a,P):
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32); mo=((h[...,0]>118)&(h[...,0]<160)&(h[...,1]>90)).astype(np.uint8)*(masc(poli(P,2),a.shape,.1)>.5); mo=cv2.GaussianBlur(cv2.morphologyEx(mo,cv2.MORPH_OPEN,np.ones((3,3))),(0,0),1).astype(np.float32); mo=cv2.GaussianBlur((mo>.4).astype(np.float32),(0,0),1); m=np.maximum(mo*(1 if P is CL else 0),masc(poli(P,-15),a.shape,2)); bl=np.clip((h[...,2]-140)/40,0,1)*np.clip((95-h[...,1])/40,0,1)
    r=h.copy(); r[...,0]=2; r[...,1]=np.maximum(h[...,1],215); r[...,2]=np.clip(h[...,2]*1.15+50,0,232); r=cv2.cvtColor(r.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
    q=(m*(1-bl))[...,None]; return (a*(1-q)+r*q).astype(np.uint8)
def ingles(a,P):
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); I=poli(P,-11); m=masc(I,a.shape,.1)>.5; w=((h[...,2]>150)&(h[...,1]<100)&m).astype(np.uint8); w=cv2.dilate(w,np.ones((19,19)))*m
    fondo=cv2.inpaint(a,w.astype(np.uint8),7,cv2.INPAINT_TELEA); W,H=900,300; ca=Image.new('L',(W,H)); so=Image.new('L',(W,H)); f=ImageFont.truetype(D+'lil.ttf',200)
    b=ImageDraw.Draw(ca).textbbox((0,0),'FRIENDS',font=f,stroke_width=3); ox=(W-b[2]-b[0])/2; oy=(H-b[3]-b[1])/2
    ImageDraw.Draw(ca).text((ox,oy),'FRIENDS',font=f,fill=255,stroke_width=3); ImageDraw.Draw(so).text((ox+4,oy+10),'FRIENDS',font=f,fill=255,stroke_width=7)
    Q=poli(P,-13)*K; u=Q[1]-Q[0]; v=Q[3]-Q[0]; c=Q.mean(0); L=np.linalg.norm(u)*.99; U=u/np.linalg.norm(u)*L; V=v/np.linalg.norm(v)*L*H/W; M=cv2.getAffineTransform(np.float32([[0,0],[W,0],[0,H]]),np.float32([c-U/2-V/2,c+U/2-V/2,c-U/2+V/2]))
    t,s=[cv2.warpAffine(np.array(i),M,(a.shape[1],a.shape[0]),flags=cv2.INTER_AREA).astype(np.float32)[...,None]/255 for i in(ca,so)]
    o=fondo*(1-s*.55)+np.float32([40,25,35])*s*.55; return (o*(1-t)+np.float32([250,246,248])*t).astype(np.uint8)
def corta(a,P,R,n,f):
    x0,y0,x1,y1=[int(v*K) for v in R]; m=masc(poli(P,7),a.shape,2); Image.fromarray(np.dstack([a[...,::-1],(m*255).astype(np.uint8)])[y0:y1,x0:x1],'RGBA').save(f'{O}{f}_{n}.webp',quality=84,method=6)
RC,RA=(335,450,550,585),(545,1145,778,1315)
v=[]
for n in 'dulce cueva zombi galaxia navidad'.split():
    a=cv2.imread(D+n+'_r.png'); cv2.imwrite(O+'x.png',a); Image.open(O+'x.png').save(f'{O}plaza_{n}.webp',quality=80,method=6)
    Image.open(O+'x.png').crop((0,230,1412,2000)).resize((280,351),3).save(f'{O}mini_{n}.webp',quality=80,method=6)
    r=rojo(a,CL); corta(r,CL,RC,n,'clan_rojo'); r2=rojo(a,AM); corta(r2,AM,RA,n,'amigos_rojo'); e=ingles(a,AM); corta(e,AM,RA,n,'amigos_en'); er=rojo(e,AM); corta(er,AM,RA,n,'amigos_en_rojo')
    v.append(np.vstack([i[int(R[1]*K):int(R[1]*K)+202,int(R[0]*K):int(R[0]*K)+322] if R is RC else cv2.resize(i[int(R[1]*K):int(R[3]*K),int(R[0]*K):int(R[2]*K)],(322,234)) for i,R in((a,RC),(r,RC),(a,RA),(r2,RA),(e,RA),(er,RA))]))
cv2.imwrite(D+'c.png',np.hstack(v))
