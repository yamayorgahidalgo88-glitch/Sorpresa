import numpy as np,nibabel as nib,trimesh,os,pickle
from scipy.interpolate import RBFInterpolator
from nibabel.affines import apply_affine as aa
L=[l.rstrip('\n').split('|') for l in open('all.txt')]
def obj(f):
  p=f'bp/isa/{f}.obj' if os.path.exists(f'bp/isa/{f}.obj') else f'bp/part/{f}.obj'
  m=trimesh.load(p,process=True,force='mesh');m.vertices=m.vertices*[-1,-1,1];m.invert();return m
T=np.array([[.9975,-.0073,.0176,-.0429],[.0146,1.0009,-.0024,1.5496],[-.0130,-.0093,.9971,1.1840],[0,0,0,1]])
src=[];dst=[];nm=[]
def add(n,a,b,):
  src.append(a);dst.append(b);nm.append(n)
mi=nib.load('nii/tpl-MNI152NLin2009cAsym_atlas-MASSP20_res-1_dseg.nii.gz');M=np.asarray(mi.dataobj).astype(int);print(M.shape,M.max(),mi.affine[:3,3])
def vox(i):return aa(mi.affine,np.argwhere(M==i))
bp={n:f for n,f,*_ in L}
for n,i in [('thalamus',13),('putamen',38),('caudate nucleus',1),('amygdala',19),('lateral geniculate body',60),('medial geniculate body',62),('superior colliculus',34),('inferior colliculus',32)]:
  for k,s in enumerate(('Left','Right')):
    for cand in(f'{s} {n}',):
      if cand in bp:
        v=obj(bp[cand]);a=v.triangles_center;w=v.area_faces
        from skimage import measure
        m=(M==i+k).astype(float);vv,ff,_,_=measure.marching_cubes(np.pad(m,1),.5);t=trimesh.Trimesh(aa(mi.affine,vv-1),ff)
        add(cand,(a*w[:,None]).sum(0)/w.sum(),(t.triangles_center*t.area_faces[:,None]).sum(0)/t.area)
for n,i in[('Anterior commissure',54),('Posterior commissure',55)]:
  v=obj(bp[n]).vertices; c=(v.min(0)+v.max(0))/2; d=vox(i); print(n,c,d.mean(0),d.min(0),d.max(0)); 
  add(n,c,d.mean(0)*[0,1,1])
surf={}
pairs={'precentral gyrus':'precentral','postcentral gyrus':'postcentral','superior frontal gyrus':'superiorfrontal','supramarginal gyrus':'supramarginal','fusiform gyrus':'fusiform','inferior temporal gyrus':'inferiortemporal','middle temporal gyrus':'middletemporal','insula':'insula','superior parietal lobule':'superiorparietal','parahippocampal gyrus':'parahippocampal'}
for h,s in(('L','Left'),('R','Right')):
  g=nib.load(f'nii/{h}.pial.surf.gii');V=aa(T,g.darrays[0].data);F=g.darrays[1].data
  lg=nib.load(f'nii/{h}.atlas-Desikan2006_seg-aparc_dseg.label.gii');lab=lg.darrays[0].data;names={l.key:l.label for l in lg.labeltable.labels}
  if h=='L':print(names)
  allbp=np.vstack([obj(f).vertices for n,f,*_ in L if n.startswith(s) and ('gyrus' in n or 'lobe' in n or 'lobule' in n) and 'branch' not in n and 'rtery' not in n])
  for b,d in pairs.items():
    k=[q for q,x in names.items() if str(x).endswith(d) and 'rostral' not in str(x)]
    k=[q for q in k if str(names[q]).split('-')[-1].split('_')[-1]==d] or k
    add(s+b,obj(bp[f'{s} {b}']).vertices.mean(0),V[np.isin(lab,k)].mean(0))
  for ax in range(3):
    for e in(np.argmin,np.argmax):
      if ax==0 and ((e is np.argmin)==(h=='R')):continue
      def ext(P):
        i=e(P[:,ax]);q=np.sort(P[:,ax]);sel=np.abs(P[:,ax]-P[i,ax])<6;c=P[sel].mean(0);c[ax]=P[i,ax];return c
      add(f'{s}ext{ax}',ext(allbp),ext(V))
c=nib.load('nii/t_atl-Anatom_space-MNI_dseg.nii');C=np.asarray(c.dataobj).squeeze();P=aa(c.affine,np.argwhere(C>0));print('cereb',c.affine,P.min(0),P.max(0))
Q=np.vstack([obj('FJ1781').vertices,obj('FJ1830').vertices]);print(Q.min(0),Q.max(0))
for s in(-1,1):
  for ax,e in((0,s),(1,-1),(2,-1)):
    def ex(P):
      P=P[P[:,0]*s>0];v=P[:,ax].max() if e>0 else P[:,ax].min();k=P[np.abs(P[:,ax]-v)<4].mean(0);k[ax]=v;return k
    add(f'cer{s}{ax}',ex(Q),ex(P))
src=np.array(src);dst=np.array(dst)
A=np.linalg.lstsq(np.c_[src,np.ones(len(src))],dst,rcond=None)[0]
r=np.c_[src,np.ones(len(src))]@A-dst
for n,d in zip(nm,r):print(n,d.round(1))
print(A.round(3));pickle.dump((src,dst,nm,A),open('reg.pkl','wb'))
