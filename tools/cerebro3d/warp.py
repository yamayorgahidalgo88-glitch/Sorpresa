import pickle,numpy as np,trimesh,os
from scipy.interpolate import RBFInterpolator
src,dst,nm,A=pickle.load(open('reg.pkl','rb'))
k=np.array([not any(x in n for x in('fusiform','ext2','caudate','postcentral','inferior temporal')) for n in nm])
aff=lambda P:np.c_[P,np.ones(len(P))]@A
S,D=src[k],dst[k]
ex=pickle.load(open('extra.pkl','rb')) if os.path.exists('extra.pkl') else None
A=np.linalg.lstsq(np.c_[S,np.ones(len(S))],D,rcond=None)[0]
f1=RBFInterpolator(aff(S),D-aff(S),kernel='thin_plate_spline',smoothing=60,degree=1)
def warp1(P):
  q=aff(np.asarray(P));return q+f1(q)
warp=warp1
if ex is not None:
  f2=RBFInterpolator(ex[0],ex[1]-ex[0],kernel='linear',smoothing=.5,degree=0)
  def warp(P):
    q=warp1(P);return q+f2(q)
L=[l.rstrip('\n').split('|') for l in open('all.txt')]
bp={}
for n,f,*_ in L:bp.setdefault(n,[]).append(f)
def obj(f):
  p=f'bp/isa/{f}.obj' if os.path.exists(f'bp/isa/{f}.obj') else f'bp/part/{f}.obj'
  m=trimesh.load(p,process=True,force='mesh');m.vertices=m.vertices*[-1,-1,1];m.invert();return m
def W(f):
  m=obj(f);v=np.array(warp(m.vertices));k=np.clip((-44-v[:,2])/14,0,1);k=k*k*(3-2*k)*np.clip((45-np.abs(v[:,0]))/20,0,1)
  v[:,1]-=5*k*np.clip((v[:,1]+75)/20,0,1);m.vertices=v;return m
