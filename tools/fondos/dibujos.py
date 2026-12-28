# Fondos dibujados del usuario (28-12) para las conversaciones de la historia. Entrada: carpeta con <nombre>_4.png (recortes ampliados ×4 con Real-ESRGAN).
# python3 tools/fondos/dibujos.py <carpeta> [nombres]  ->  bestiario/assets/historia/fondos/d*.webp
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageEnhance,ImageFilter
D='bestiario/assets/'; C=sys.argv[1]; N=sys.argv[2:]
# nombre: (salida, recorte por abajo, ancho máximo respecto al alto)
F={'fogon1':('dfogon',0,1),'fogon2':('dpeipo',0,1),'nieve':('dnieve',.05,1),'fogonfuera':('dfuera',.05,1),'castillo_g':('dcastillo',.05,1),'almacen_g':('dalmacen',0,.8),'ciudad':('dciudad',0,.8),
 'amatista':('damatista',.13,1),'playa':('dplaya',.14,1),'puertainf':('dpuertainf',.1,1),'ciudadcart':('dciudadcart',.1,1),'campamento':('dcampamento',.1,1),'ciudadcel':('dciudadcel',.21,1),
 'rio2':('drio',0,1),'bosque':('dbosque',0,1),'entrada':('dentrada',0,1),'casino':('dcasino',0,1),'aldea':('daldea',0,1),'guarida':('dguarida',0,1),'puertacart2':('dpuertacart',0,1),'puertacel':('dpuertacel',0,1),
 # láminas 1-10 (28-12, tarde)
 'bar':('dbar',.17,1),'torneo':('dtorneo',.2,1),'fusion':('dfusion',.17,1),'despacho':('ddespacho',.17,1),'casa':('dcasa',.17,1),'callejon':('dcallejon',.17,1),'carpa':('dcarpa',.17,1),'circofuera':('dcircofuera',.17,1),'fabuloso':('dfabuloso',.17,1),
 'aula':('daula',.17,1),'patio':('dpatio',.2,1),'zoo':('dzoo',.17,1),'cueva':('dcueva',0,1),'derrumbe':('dderrumbe',0,1),'salida':('dsalida',0,1),'templocel':('dtemplo',.17,1),'bosquecel':('dbosquecel',0,1),'nidodr':('dnido',0,1),
 'tronosueno':('dtronosueno',.17,1),'castillo':('dsalon',.17,1),'barco':('dbarco',.17,1),'cementerio':('dcementerio',.17,1),'circulo':('dcirculo',.12,1),'galopa':('dprado',.17,1),'local':('dlocal',.12,1),'murallas':('dmurallas',.17,1),
 'pinguinera':('dpinguinera',.17,1),'clan':('dclan',.17,1),'cumbre':('dcumbre',.17,1),'refugio':('drefugio',.12,1)}
# variantes con otra luz: nombre -> (salida, tipo)
V={'bosque':('dbosquen','noche'),'playa':('dplayan','noche'),'ciudadcel':('dciudadceln','noche'),'puertacel':('dpuertaroja','roja'),'barco':('dbarcon','noche')}
def luz(i,t):
    a=np.asarray(i).astype(float)/255; g=(a*[.3,.59,.11]).sum(2,keepdims=True)
    if t=='noche': b=(a*.55+g*.45)**1.25*np.array([.36,.44,.86])+np.array([.015,.02,.075])
    else: b=(a*.3+g*.7)**1.15*np.array([1.12,.44,.36])+np.array([.08,.0,.03])
    o=Image.fromarray((np.clip(b,0,1)*255).astype('uint8'))
    if t=='noche':   # estrellas, solo donde había cielo azul liso
        r=np.random.default_rng(5); H,W=a.shape[:2]; n=0; cielo=(a[...,2]>.72)&(a[...,0]<.35); d=ImageDraw.Draw(o)
        for _ in range(4000):
            x,y=int(r.integers(8,W-8)),int(r.integers(8,int(H*.42)))
            if cielo[y-6:y+7,x-6:x+7].all(): q=float(r.choice([1.2,1.6,2.4])); d.ellipse((x-q,y-q,x+q,y+q),fill=(214,224,255)); n+=1
            if n>=26: break
    return o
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
    i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS)
    if k in V: luz(i,V[k][1]).save(f'{D}historia/fondos/{V[k][0]}.webp',quality=86,method=6)
    i.save(f'{D}historia/fondos/{o}.webp',quality=86,method=6); print(o,i.size,os.path.getsize(f'{D}historia/fondos/{o}.webp')//1024,'KB')
