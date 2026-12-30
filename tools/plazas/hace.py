# De datos.py + siluetas (sil.py) + imágenes originales a lo que usa el juego: assets/social/temas/*.webp y js/plaza_temas.js. Uso: hace.py <carpeta de originales> <carpeta con sil.json y lil.ttf>
import cv2,numpy as np,json,sys
from PIL import Image,ImageDraw,ImageFont
from datos import P as PL   # con nombres de plaza al final solo rehace las imágenes de esas (con «solo-js», ninguna)
I,D=sys.argv[1:3]; R0='/home/user/Sorpresa/bestiario/'; O=R0+'assets/social/temas/'; K=1.5; S=json.load(open(D+'/sil.json'))
def poli(P,e):   # agranda (+) o encoge (-) el cartel e px
    c=P.mean(0); u=(P[1]-P[0])/np.linalg.norm(P[1]-P[0]); v=(P[3]-P[0])/np.linalg.norm(P[3]-P[0]); s=[(-1,-1),(1,-1),(1,1),(-1,1)]
    return np.float32([p+u*a*e+v*b*e for p,(a,b) in zip(P,s)])
def masc(P,sh,f=1.2): m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.int32(P*K)],255); return cv2.GaussianBlur(m,(0,0),f).astype(np.float32)/255
def tablero(a,P,madera):   # el fondo liso del cartel, por su color (el marco es de otro); si marco y fondo son de la misma madera, por medida
    if madera: return masc(poli(P,-15),a.shape,1.5)
    L=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(np.float32); h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); d=masc(poli(P,-17),a.shape,.1)>.5; bl=(h[...,2]>140)&(h[...,1]<95); c=np.median(L[d&~bl],0)
    m=((np.hypot(L[...,1]-c[1],L[...,2]-c[2])<26)&(masc(poli(P,-4),a.shape,.1)>.5)|d).astype(np.uint8); e=lambda n:cv2.getStructuringElement(2,(n,n)); m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,e(9)),cv2.MORPH_OPEN,e(9)); return cv2.GaussianBlur(m.astype(np.float32),(0,0),1.3)
def rojo(a,P,mad):
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32); m=tablero(a,P,mad); bl=np.clip((h[...,2]-125)/40,0,1)*np.clip((125-h[...,1])/40,0,1)
    r=h.copy(); r[...,0]=2; r[...,1]=np.maximum(h[...,1],215); r[...,2]=np.clip(h[...,2]*.75+95,0,232); r=cv2.cvtColor(r.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR); q=(m*(1-bl))[...,None]; return (a*(1-q)+r*q).astype(np.uint8)
def ingles(a,P):
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); m=masc(poli(P,-11),a.shape,.1)>.5; w=((h[...,2]>150)&(h[...,1]<100)&m).astype(np.uint8); w=cv2.dilate(w,np.ones((19,19)))*m
    fondo=cv2.inpaint(a,w.astype(np.uint8),7,cv2.INPAINT_TELEA); W,H=900,300; ca=Image.new('L',(W,H)); so=Image.new('L',(W,H)); f=ImageFont.truetype(D+'/lil.ttf',200)
    b=ImageDraw.Draw(ca).textbbox((0,0),'FRIENDS',font=f,stroke_width=3); ox=(W-b[2]-b[0])/2; oy=(H-b[3]-b[1])/2
    ImageDraw.Draw(ca).text((ox,oy),'FRIENDS',font=f,fill=255,stroke_width=3); ImageDraw.Draw(so).text((ox+4,oy+10),'FRIENDS',font=f,fill=255,stroke_width=7)
    Q=poli(P,-13)*K; u=Q[1]-Q[0]; v=Q[3]-Q[0]; c=Q.mean(0); L=np.linalg.norm(u)*.97; U=u/np.linalg.norm(u)*L; V=v/np.linalg.norm(v)*L*H/W; M=cv2.getAffineTransform(np.float32([[0,0],[W,0],[0,H]]),np.float32([c-U/2-V/2,c+U/2-V/2,c-U/2+V/2]))
    t,s=[cv2.warpAffine(np.array(i),M,(a.shape[1],a.shape[0]),flags=cv2.INTER_AREA).astype(np.float32)[...,None]/255 for i in(ca,so)]
    o=fondo*(1-s*.55)+np.float32([40,25,35])*s*.55; return (o*(1-t)+np.float32([250,246,248])*t).astype(np.uint8)
pil=lambda a:Image.fromarray(a[...,::-1])
def caja(C): C=np.float32(C); x0,y0=C.min(0)-8; x1,y1=C.max(0)+8; return [int(x0)//2*2,int(y0)//2*2,(int(x1)+1)//2*2,(int(y1)+1)//2*2]   # par: así el recorte cae en píxeles enteros a ×1,5
def corta(a,C,n,f):
    x0,y0,x1,y1=[int(v*K) for v in caja(C)]; m=masc(poli(np.float32(C),3),a.shape,2); Image.fromarray(np.dstack([a[...,::-1],(m*255).astype(np.uint8)])[y0:y1,x0:x1],'RGBA').save(f'{O}{f}_{n}.webp',quality=84,method=6)
v=[]; J=[]
fx=lambda x:('%.3f'%x).rstrip('0').rstrip('.') if isinstance(x,float) else str(x)
lis=lambda L:'['+', '.join('['+', '.join(fx(c) if not isinstance(c,str) else repr(c) for c in t)+']' for t in L)+']'
for n,p in PL.items():
    o=cv2.imread(f"{I}/{p['img']}.webp"); H,W=o.shape[:2]; CL,AM=np.float32(p['CL']),np.float32(p['AM'])
    if not sys.argv[3:] or n in sys.argv[3:]:
      a=cv2.resize(o,(round(W*K),round(H*K)),interpolation=cv2.INTER_LANCZOS4); a=cv2.addWeighted(a,1.35,cv2.GaussianBlur(a,(0,0),1.6),-.35,0)
      pil(a).save(f'{O}plaza_{n}.webp',quality=80,method=6); pil(a).crop((0,230,a.shape[1],2000)).resize((280,351),3).save(f'{O}mini_{n}.webp',quality=80,method=6)
      mc=n in('cueva','vaquero'); md=n in('cueva','vaquero','dulce','zombi','navidad'); r=rojo(a,CL,mc); r2=rojo(a,AM,md); e=ingles(a,AM); er=rojo(e,AM,md)
      for i,C,f in((r,CL,'clan_rojo'),(r2,AM,'amigos_rojo'),(e,AM,'amigos_en'),(er,AM,'amigos_en_rojo')): corta(i,C,n,f)
      v.append(np.vstack([cv2.resize(i[int(R[1]*K):int(R[3]*K),int(R[0]*K):int(R[2]*K)],(300,210)) for i,R in((a,caja(CL)),(r,caja(CL)),(a,caja(AM)),(r2,caja(AM)),(e,caja(AM)),(er,caja(AM)))]))
    cy=p['F'][1]; casa=p['T'][1][0]; cap=[f"{{ k: 0, y: {cy-1}, b: {list(p['agua'][0])}, a: {lis(p['chorros'])} }}"]+[f"{{ k: 0, b: {list(b)} }}" for b in p['agua'][1:]]+[f"{{ k: 1, b: {list(b)} }}" for b in p['band']]+([f"{{ k: 1, y: {casa+1}, b: {list(p['casaB'])} }}"] if p['casaB'] else [])+[f"{{ k: 2, b: {list(b)} }}" for b in p['fuego']]
    co=lambda b:(0,b[2]) if len(b)>2 else ()
    luz=[(x,y,130) for x,y,_ in p['L']]+[(b[0],b[1],180,*co(b)) for b in p['B']]+[w for w in p['W'][:2]]; W2=p['W']
    al=[(x,f,250) for x,y,f in p['L']]+[(W2[0][0]-9,W2[0][1]+135,250),(W2[1][0]-10,W2[1][1]+70,210)]
    fa=[(x,y,66,.1) for x,y,_ in p['L']]+[(x-10,f-30,320,.1) for x,y,f in p['L']]+[(x,y,min(s,95),.1) for x,y,s in W2]+[(W2[0][0]+6,W2[0][1]+110,260,.1)]
    z=p['Z']; s=lambda b:','.join(map(str,b)); al2=lambda C:s(caja(C))
    cs=', '.join(f"{c}: {{ p: {list(q['p'])}"+(f", c: 0x{q['c']:06x}" if 'c' in q else '')+''.join(f", {t}: {q[t]!r}" for t in('fx','b','s','d') if t in q)+' }' for c,q in p['C'].items())
    J.append(f"""  {n}: {{ img: 'assets/social/temas/plaza_{n}.webp', W: {W}, H: {H}, F: {list(p['F'])},{" verde: 1, gota: 0xb8ff5a," if p.get('verde') else ''} no: [{list(p['NO'])}],
    nodos: {{ {', '.join(f'{a}: {list(b)}' for a,b in p['N'].items())} }},
    mirar: {lis(p['M'])},
    cosas: {{ {cs} }},
    capas: [{', '.join(cap)}],
    luz: {lis(luz)},
    alumbra: {lis(al)},
    farol: {lis(fa)},
    zonas: {{ clan: '{al2(CL)}', cas: '{s(z['cas'])}', ami: '{al2(AM)}', tab: '{s(z['tab'])}', casa: '{s(z['casa'])}' }}, banderas: {lis(p['E'])}, esc: {lis(p['esc'])}, post: {lis(p['post'])},
    tapa: [
""" + ',\n'.join(f"      [{y}, '{' '.join(f'{a},{b}' for a,b in t)}']" for y,t in [[cy-2,S[n][0][1]]]+S[n][1:]) + '] },')
if v: cv2.imwrite(D+'/carteles.png',np.hstack(v))
open(R0+'js/plaza_temas.js','w').write("""/* GREVOS · PLAZAS POR TEMÁTICA (imágenes del usuario). GENERADO por tools/plazas/hace.py: no tocar a mano, se cambia en tools/plazas/datos.py.
   Cada plaza tiene su propio modelo, medido sobre SU dibujo sin deformar: por dónde se anda, qué tapa, agua, fuegos, luces, puestos, carteles y zonas para tocar. Todo en píxeles de su imagen (941 de ancho).
   F = [x, y, tamaño] de la fuente: js/plaza.js coloca ahí el centro de la plaza de siempre, y así los eventos de alrededor de la fuente (tríos, conga, cumpleaños…) caen en su sitio en todas.
   cosas = lo especial de cada plaza que miran, comentan y usan (lo que dicen está en js/plaza_cosas.js). */
export const TEMAS = {
""" + '\n'.join(J) + '\n};\n')
