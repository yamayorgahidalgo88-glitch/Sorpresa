# Fondos dibujados del usuario (28-12) para las conversaciones de la historia. Entrada: carpeta con <nombre>_4.png (recortes ampliados ×4 con Real-ESRGAN).
# python3 tools/fondos/dibujos.py <carpeta> [nombres]  ->  bestiario/assets/historia/fondos/d*.webp
import sys,os
from PIL import Image,ImageDraw,ImageEnhance,ImageFilter
D='bestiario/assets/'; C=sys.argv[1]; N=sys.argv[2:]
# nombre: (salida, recorte por abajo, ancho máximo respecto al alto)
F={'fogon1':('dfogon',0,1),'fogon2':('dpeipo',0,1),'nieve':('dnieve',.05,1),'fogonfuera':('dfuera',.05,1),'castillo_g':('dcastillo',.05,1),'almacen_g':('dalmacen',0,.8),'ciudad':('dciudad',0,.8)}
for k,(o,ab,mx) in F.items():
    p=f'{C}/{k}_4.png'
    if (N and k not in N) or not os.path.exists(p): continue
    i=Image.open(p).convert('RGB')
    if k=='fogon2':   # retrato de Peipo dentro del marco, en lugar de la corona
        x0,y0,x1,y1=428,157,597,310; w,h=x1-x0,y1-y0; q=4; m=Image.new('RGB',(w*q,h*q)); d=ImageDraw.Draw(m)
        for y in range(h*q): t=y/(h*q); d.line([(0,y),(w*q,y)],fill=(int(120-50*t),int(52-22*t),int(110-40*t)))
        a=Image.open(D+'ava/peipo.webp').convert('RGBA'); a=a.crop(a.getbbox()); s=h*q*.97/a.height; a=a.resize((int(a.width*s),int(a.height*s)),Image.LANCZOS)
        m.paste(a,((w*q-a.width)//2,h*q-a.height),a); m=ImageEnhance.Brightness(m).enhance(.9)
        so=Image.new('L',m.size,90); ImageDraw.Draw(so).rectangle((26,30,w*q-14,h*q-10),fill=0); m.paste((25,8,25),(0,0),so.filter(ImageFilter.GaussianBlur(14)))
        i.paste(m.resize((w,h),Image.LANCZOS),(x0,y0))
    W,H=i.size; H2=int(H*(1-ab)); w2=min(W,int(H2*mx)); i=i.crop(((W-w2)//2,0,(W+w2)//2,H2)); s=min(1,1200/i.height)
    i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS); i.save(f'{D}historia/fondos/{o}.webp',quality=86,method=6); print(o,i.size,os.path.getsize(f'{D}historia/fondos/{o}.webp')//1024,'KB')
