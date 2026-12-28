# claro.webp (render de Blender) → claronoche.webp: el mismo bosque de noche, con luna y estrellas en el hueco del cielo
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter
D='bestiario/assets/historia/fondos/'; im=Image.open(D+'claro.webp').convert('RGB'); W,H=im.size; a=np.asarray(im).astype(float)/255
lum=a@[.3,.59,.11]; r,g,b=a[...,0],a[...,1],a[...,2]
yy=np.arange(H)[:,None]/H
cielo=np.clip((b-g*.98)*12,0,1)*(yy<.42)
n=np.stack([lum*.30+r*.10,lum*.38+g*.16,lum*.55+b*.22+.05],-1)**1.12
S=np.stack([.05+.16*yy*2+0*r,.06+.18*yy*2+0*r,.24+.42*yy*2+0*r],-1)
cielo=np.asarray(Image.fromarray((cielo*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)))/255.
m=cielo[...,None]; o=n*(1-m)+S*m
E=Image.new('L',(W*2,H*2),0); d=ImageDraw.Draw(E); R=random.Random(4)
for _ in range(170):
    x,y,q=R.random()*W*2,R.random()*H*.72,R.choice([1,1.6,2.2,3]); d.ellipse([x-q,y-q,x+q,y+q],fill=255)
e=np.asarray(E.resize((W,H),Image.LANCZOS))/255.; o+=(e*(cielo>.85))[...,None]*.9
Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).save(D+'claronoche.webp',quality=86)
