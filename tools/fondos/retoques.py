# Suelo añadido a dos fondos del usuario: embarcadero delante del río de almas y nubes bajo la puerta del cielo (con y sin cartel).
# python3 tools/fondos/retoques.py <carpeta con rio_4.png y puertacart_4.png>  ->  rio2_4, puertacart2_4, puertacel_4
import sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
C=sys.argv[1]; R=np.random.default_rng(4)
def rio():
    i=Image.open(C+'/rio_4.png').convert('RGB'); W,H=i.size; q=2; Y=int(H*.875); H2=int(H*1.03)
    o=Image.new('RGB',(W,H2)); o.paste(i,(0,0)); o.paste(i.crop((0,H-(H2-H),W,H)),(0,H)); L=Image.new('RGB',(W*q,(H2-Y)*q)); d=ImageDraw.Draw(L); w,h=L.size
    vx,vy=w*.5,-h*3.2; xs=[]; x=-w*.35
    while x<w*1.35: a=w*R.uniform(.15,.19); xs.append((x,x+a)); x+=a
    f=lambda x,y:vx+(x-vx)*(y-vy)/(h-vy)
    for a,b in xs:
        c=np.array([112,72,74])+R.uniform(-9,9); d.polygon([(f(a,0),0),(f(b,0),0),(b,h),(a,h)],fill=tuple(int(v) for v in c))
        for _ in range(2):   # vetas
            u=R.uniform(a+18,b-18); y0=R.uniform(0,h*.6); y1=y0+h*R.uniform(.2,.4); d.line([(f(u,y0),y0),(f(u,y1),y1)],fill=tuple(int(v*.88) for v in c),width=5)
        yj=R.uniform(.25,.85)*h; d.line([(f(a,yj),yj),(f(b,yj),yj)],fill=(66,40,58),width=7)
        d.line([(f(a,0),0),(a,h)],fill=(60,36,56),width=9); d.line([(f(a,0)+9,0),(a+9,h)],fill=(140,94,88),width=3)
    d.rectangle((0,0,w,7),fill=(150,104,98)); d.rectangle((0,8,w,12),fill=(88,56,66)); L=L.resize((W,H2-Y),Image.LANCZOS)
    g=np.asarray(L).astype(float); t=np.linspace(1.04,.72,g.shape[0])[:,None,None]; az=np.array([.86,.92,1.18]); L=Image.fromarray(np.clip(g*t*az,0,255).astype('uint8'))
    s=Image.new('L',(W,H2),0); ImageDraw.Draw(s).rectangle((0,Y-2,W,Y+4),fill=150); o.paste((8,60,120),(0,0),s.filter(ImageFilter.GaussianBlur(7))); o.paste(L,(0,Y)); o.save(C+'/rio2_4.png')
def bola(o,x,y,r,c1,c2):
    q=2; n=int(r*2*q); a=np.zeros((n,n,4)); Y,X=np.mgrid[0:n,0:n]/(n-1)*2-1; D=np.hypot(X,Y); t=np.clip((Y*.8-X*.12+.72)/1.35,0,1)[...,None]; t=t*t*(3-2*t)
    a[...,:3]=np.array(c1)*(1-t)+np.array(c2)*t; z=np.clip((Y+.75)/1.15,0,1); a[...,3]=np.clip((1-D)*r*q/3,0,1)*(1-z*z*(3-2*z))*255   # por abajo se funde con las de delante
    b=Image.fromarray(a.astype('uint8'),'RGBA').resize((int(2*r),int(2*r)),Image.LANCZOS); o.paste(b,(int(x-r),int(y-r)),b)
def nubes(o,H,W,filas):
    for k,(y,r) in enumerate(filas):
        t=k/max(1,len(filas)-1); x=-r*.3+R.uniform(0,r*.6)
        while x<W+r: rr=r*R.uniform(.6,1.35); bola(o,x,y+R.uniform(-.12,.12)*r+rr*.4,rr,(238-10*t,220-14*t,255),(176-14*t,150-12*t,243-6*t)); x+=rr*R.uniform(1.0,1.35)
def puerta():
    i=Image.open(C+'/puertacart_4.png').convert('RGB'); W,H=i.size; H2=int(W/.62)
    sin=i.copy(); x0,x1,y0,y1=int(W*.5),W,int(H*.44),H; m=i.crop((W-x1,y0,W-x0,y1)).transpose(Image.FLIP_LEFT_RIGHT)
    k=Image.new('L',m.size,0); ImageDraw.Draw(k).rectangle((14,30,m.width+60,m.height+60),fill=255); sin.paste(m,(x0,y0),k.filter(ImageFilter.GaussianBlur(9)))
    for im,n in ((i,'puertacart2'),(sin,'puertacel')):
        global R; R=np.random.default_rng(11); o=Image.new('RGB',(W,H2),(178,152,240)); o.paste(im,(0,0))
        nubes(o,H2,W,[(H-6,88),(H+30,60),(H+82,120),(H+150,85),(H+205,170),(H+290,130)])
        g=np.asarray(o).astype(float); b=np.linspace(0,1,H2-H-150)[:,None,None]**1.0; g[H+150:]=g[H+150:]*(1-b*.75)+np.array([196,172,248])*b*.75; Image.fromarray(g.astype('uint8')).save(f'{C}/{n}_4.png')
rio(); puerta()
