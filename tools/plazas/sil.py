import cv2,numpy as np,re,json
D='/tmp/plazas/'
src=open('/home/user/Sorpresa/bestiario/js/plaza.js').read(); src=src[:src.index('clan: { img')]; t=src[src.index('tapa: ['):src.index('luz: [[')]
L=[(int(y),[tuple(map(float,p.split(','))) for p in s.split()]) for y,s in re.findall(r"\[(\d+), '([\d., ]+)'\]",t)]
nom=['fuente','casa','arbol','caja','farol','seto','farolD','puente','tienda']; assert len(L)==9
out={}
for n in 'dulce cueva zombi galaxia navidad'.split():
    im=cv2.resize(cv2.imread(D+n+'_r.png'),(941,1672),interpolation=3); v=im.copy(); out[n]={}
    for (y,p),k in zip(L,nom):
        m=np.zeros((1672,941),np.uint8); cv2.fillPoly(m,[np.int32(p)],1)
        if k=='fuente': m[660:760,425:560]|=(cv2.dilate(m,np.ones((25,25)))[660:760,425:560])
        g=15 if k in('farol','farolD','caja','puente') else 21
        di=cv2.dilate(m,cv2.getStructuringElement(2,(2*g+1,2*g+1))); er=cv2.erode(m,cv2.getStructuringElement(2,((11,11) if g==15 else (23,23))))
        gm=np.where(er>0,1,np.where(m>0,3,np.where(di>0,2,0))).astype(np.uint8)
        ys,xs=np.where(cv2.dilate(di,np.ones((61,61)))>0); a,b,c,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        q=gm[a:b,c:d].copy(); cv2.setRNGSeed(1); cv2.grabCut(im[a:b,c:d],q,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
        r=np.isin(q,(1,3)).astype(np.uint8); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((5,5))); r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9)))
        cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cc=max(cs,key=cv2.contourArea); ap=cv2.approxPolyDP(cc,2.2,True)[:,0]+[c,a]
        out[n][k]=[y,ap.tolist()]; cv2.polylines(v,[ap],True,(255,0,255),2)
    cv2.imwrite(D+'s_'+n+'.png',v)
json.dump(out,open(D+'sil.json','w'))
o=np.hstack([cv2.imread(D+'s_'+n+'.png')[600:1672] for n in 'dulce cueva zombi galaxia navidad'.split()]); cv2.imwrite(D+'sa.png',cv2.resize(o[:,:2823],None,fx=.68,fy=.68,interpolation=3)); cv2.imwrite(D+'sb.png',cv2.resize(o[:,2823:],None,fx=.9,fy=.9,interpolation=3))
