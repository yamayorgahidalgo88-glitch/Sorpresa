# Alarga la acera de la ciudad de noche por abajo para que quepan de pie dos personajes. python3 acera.py entrada.png salida.png
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
i=Image.open(sys.argv[1]).convert('RGB'); W,H=i.size; E=84; A=np.asarray(i).astype(float)
yb=lambda x:508+.139*x
fila=np.asarray(i.crop((0,H-5,W,H)).resize((W,1),Image.BOX).filter(ImageFilter.GaussianBlur(12))).astype(float)[0]; fila[440:]=fila[380:440].mean(0)
N=np.zeros((H+E,W,3)); N[:H]=A; f=np.array([64,35,94.]); g=np.array([52,28,82.])
for y in range(H-6,H+E):
    t=min(1,max(0,(y-H)/30)); u=max(0,(y-H)/E); c=fila*(1-t)+(f*(1-u)+g*u)*t
    m=np.clip(y-yb(np.arange(W)),0,1)[:,None]; q=c*m+np.array([63,31,87.])*(1-m); k=min(1,(y-H+6)/6) if y<H else 1; N[y]=N[y]*(1-k)+q*k if y<H else q
L=Image.new('L',(W,H+E),0); D=ImageDraw.Draw(L)   # losas suaves, con la misma inclinación
for x,y,w,h,v in [(40,590,150,15,26),(250,604,170,17,22),(455,612,120,13,24),(110,628,190,17,18),(360,642,200,15,18)]:
    s=.139; D.polygon([(x,y),(x+w,y+w*s),(x+w+30,y+w*s+h),(x+26,y+h)],fill=v)
L=np.asarray(L.filter(ImageFilter.GaussianBlur(1.2))).astype(float)[...,None]/26
N+=L*np.array([14,9,8.]); Image.fromarray(np.clip(N,0,255).astype('uint8')).save(sys.argv[2])
