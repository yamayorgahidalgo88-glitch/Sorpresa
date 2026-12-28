# Clomny sin los martillos en el aire, para las conversaciones de la historia: assets/clomny_pose.webp -> assets/historia/clomny_sin.webp
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from collections import deque
i=Image.open('bestiario/assets/clomny_pose.webp').convert('RGBA'); W,H=i.size; k=H/880; q=4
def pol(P,s=1):
    m=Image.new('L',(W*q,H*q)); ImageDraw.Draw(m).polygon([(x*k*q,(y-10)*k*q) for x,y in P],fill=255); return np.asarray(m.resize((W,H),Image.LANCZOS)).astype(float)/255
a=np.asarray(i).astype(float)
der=pol([(440,0),(600,0),(600,205),(470,205),(440,180)]); a[...,3]*=1-der   # el martillo de la derecha
mar=pol([(90,252),(112,232),(148,212),(143,150),(170,96),(222,92),(296,186),(290,204),(272,222),(240,246),(205,232),(140,282),(98,272)])
pelo=pol([(160,300),(166,280),(176,262),(192,252),(212,247),(232,234),(252,220),(272,205),(300,196),(300,320),(160,320)]); mono=pol([(90,262),(112,258),(134,262),(152,273),(166,292),(150,320),(90,320)])
dentro=np.clip(pelo+mono,0,1); rojo=np.array([229,7,7.]); m=mar[...,None]
a[...,:3]=a[...,:3]*(1-m)+rojo*m; a[...,3]=a[...,3]*(1-mar)+255*dentro*mar
o=Image.fromarray(np.clip(a,0,255).astype('uint8')); b=o.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); o=o.crop(b); o.save('bestiario/assets/historia/clomny_sin.webp',quality=92,method=6); print(o.size)
