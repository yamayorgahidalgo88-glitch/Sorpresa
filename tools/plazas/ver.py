# Dibuja encima de cada plaza lo medido en datos.py (y las siluetas ya ajustadas, si están) para comprobarlo a ojo. Uso: ver.py <carpeta de originales> <salida> [plazas]
import sys,json,os,cv2,numpy as np
from datos import P
D,O=sys.argv[1:3]; U='no-tf tf-ne tf-arr ne-e e-se se-s s-so so-o o-no arr-ne so-s2 s-s2 s2-s3 s3-esc esc-baj baj-pu pu-fin se-c2 c2-c3 c3-e s3-f1 f1-f2 f2-f3 f3-f4 no-t1 t1-o t2-o o-t3 t3-so arr-b2 ne-b2 b2-b1'.split()
EV=[(456,1050),(368,1090),(548,1066),(392,1050),(300,1112),(275,950),(692,932),(405,1032),(572,1020),(256,850),(732,842),(300,760),(690,760),(330,1014),(420,916),(560,912),(424,1006),(566,1010)]
S=json.load(open(O+'/sil.json')) if os.path.exists(O+'/sil.json') else {}
for k in sys.argv[3:] or P:
    p=P[k]; im=cv2.imread(f"{D}/{p['img']}.webp"); cx,cy,q=p['F']; ov=im.copy(); N=p['N']
    for u in U:
        a,b=[np.float32(N[n]) for n in u.split('-')]
        for t in np.linspace(0,1,24): x,y=a+(b-a)*t; cv2.ellipse(ov,(int(x),int(y)),(int(54*q),int(36*q)),0,0,360,(255,200,0),-1)
    im=cv2.addWeighted(ov,.3,im,.7,0)
    for u in U: cv2.line(im,N[u.split('-')[0]],N[u.split('-')[1]],(0,0,255),2)
    cv2.ellipse(im,p['NO'][:2],p['NO'][2:],0,0,360,(0,0,0),3); cv2.ellipse(im,(int(cx),int(cy-16*q)),(int(122*q),int(50*q)),0,0,360,(255,0,0),2)
    for n,c in N.items(): cv2.circle(im,c,5,(0,0,255),-1); cv2.putText(im,n,(c[0]+6,c[1]-6),0,.6,(0,0,0),4); cv2.putText(im,n,(c[0]+6,c[1]-6),0,.6,(255,255,255),1)
    for x,y in EV: cv2.circle(im,(int((x-490)*q+cx),int((y-862)*q+cy)),6,(0,255,0),-1)
    for y,t in ([(y,t) for y,t in S[k]] if k in S else [(y,[list(map(int,c.split(','))) for c in s.split()]) for y,s in p['T']]): cv2.polylines(im,[np.int32(t)],True,(255,0,255),2)
    for c in p['CL'],p['AM']: cv2.polylines(im,[np.int32(c)],True,(255,255,0),1)
    for c in p['agua']+p['band']+p['fuego']+([p['casaB']] if p['casaB'] else []): cv2.rectangle(im,c[:2],c[2:],(0,140,255),2)
    for x,y in p['E']: cv2.circle(im,(x,y),22,(0,255,255),2)
    cv2.imwrite(f'{O}/v_{k}.png',im)
