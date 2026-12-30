import cv2,numpy as np,sys
D='/tmp/plazas/'
b=cv2.imread('/home/user/Sorpresa/bestiario/assets/social/plaza.webp'); print('base',b.shape); b=cv2.resize(b,(941,1672))
def ed(i):
    g=cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),2); x=cv2.Sobel(g,cv2.CV_32F,1,0);y=cv2.Sobel(g,cv2.CV_32F,0,1); return cv2.GaussianBlur(np.log1p(np.hypot(x,y)),(0,0),1.5)
eb=ed(b)
P=[(442,526,60),(149,470,55),(149,405,40),(612,372,55),(612,300,40),(404,310,60),(400,450,60),(470,625,60),(747,470,65),(690,410,45),(253,650,55),(316,1130,60),(871,1345,60),(120,640,70),(120,760,70),(90,1010,65),(110,1080,60),(500,760,60),(350,850,60),(630,850,60),(490,930,60),(570,960,55),(680,1240,65),(700,1110,55),(800,1000,60),(770,910,45),(860,1200,60),(420,1370,60),(215,1470,50),(370,1530,50),(290,1600,60),(660,540,45),(240,240,55),(470,180,55),(345,100,50),(560,1450,60),(730,650,50)]
for n in sys.argv[1:]:
    t=cv2.imread(D+n+'.webp'); print(n,t.shape); t=cv2.resize(t,(941,1672)); et=ed(t); R=[]
    for x,y,r in P:
        x0,x1,y0,y1=max(0,x-r),min(941,x+r),max(0,y-r),min(1672,y+r); q=60
        X0,X1,Y0,Y1=max(0,x0-q),min(941,x1+q),max(0,y0-q),min(1672,y1+q)
        m=cv2.matchTemplate(et[Y0:Y1,X0:X1],eb[y0:y1,x0:x1],cv2.TM_CCOEFF_NORMED); _,v,_,l=cv2.minMaxLoc(m); R.append((X0+l[0]-x0,Y0+l[1]-y0,round(v,2)))
    print(' '.join(f'{p[0]},{p[1]}:{r[0]:+d},{r[1]:+d}({r[2]})' for p,r in zip(P,R)))
