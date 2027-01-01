from warp import *
import nibabel as nib,json,re,gzip
from skimage import measure
from scipy import ndimage as nd
import fast_simplification as fs
from nibabel.affines import apply_affine as aa
T=np.array([[.9975,-.0073,.0176,-.0429],[.0146,1.0009,-.0024,1.5496],[-.0130,-.0093,.9971,1.1840],[0,0,0,1]])
OUT=[]
def put(id,side,V,F,N=None,S=None):
  V=np.asarray(V,float);F=np.asarray(F,int)
  if N is None:
    m=trimesh.Trimesh(V,F,process=True);m.fix_normals();V,F=m.vertices,m.faces;N=m.vertex_normals
  if S is None:S=np.full(len(V),255)
  OUT.append((id,side,np.array(V),np.array(F),np.array(N),np.array(S)))
def simp(V,F,n):
  if len(F)>n:V,F=fs.simplify(np.asarray(V,np.float32),np.asarray(F,np.int32),1-n/len(F))
  return V,F
# --- corteza y sustancia blanca
yeo={}
for h in'LR':
  g=nib.load(f'nii/{h}.pial.surf.gii');V=aa(T,g.darrays[0].data);F=g.darrays[1].data
  lab=nib.load(f'nii/{h}.atlas-Destrieux2009_dseg.label.gii').darrays[0].data
  ye=nib.load(f'nii/{h}.atlas-Yeo2011_seg-7n_dseg.label.gii');print({l.key:l.label for l in ye.labeltable.labels});ye=ye.darrays[0].data
  su=nib.load(f'nii/{h}.sulc.shape.gii').darrays[0].data;print('sulc',su.min(),su.max())
  sh=np.clip(200-su*75,70,255)
  m=trimesh.Trimesh(V,F,process=False)
  if m.volume<0:F=F[:,::-1];m=trimesh.Trimesh(V,F,process=False)
  N=m.vertex_normals
  # bordes entre regiones: se cortan los triángulos por donde se igualan las etiquetas suavizadas
  ed=m.edges_unique;n=len(V);P=np.zeros((n,76));P[np.arange(n),lab]=1
  for _ in range(5):
    Q=P*2;c_=np.full(n,2.);np.add.at(Q,ed[:,0],P[ed[:,1]]);np.add.at(Q,ed[:,1],P[ed[:,0]]);np.add.at(c_,ed[:,0],1);np.add.at(c_,ed[:,1],1);P=Q/c_[:,None]
  lab=P.argmax(1)
  VV,NN,SS,YY=[*V],[*N],[*sh],[*ye];cor={};TR={k:[] for k in range(76)}
  def nuevo(p,nn,s,y):VV.append(p);NN.append(nn/np.linalg.norm(nn));SS.append(s);YY.append(y);return len(VV)-1
  def corta(a,b):
    k=(min(a,b),max(a,b))
    if k not in cor:
      a,b=k;x,y=lab[a],lab[b];da=P[a,x]-P[a,y];db=P[b,y]-P[b,x];w=float(np.clip(da/(da+db+1e-9),.06,.94))
      cor[k]=nuevo(V[a]*(1-w)+V[b]*w,N[a]*(1-w)+N[b]*w,sh[a]*(1-w)+sh[b]*w,ye[a] if w<.5 else ye[b])
    return cor[k]
  for a,b,c in F.tolist():
    x,y,z=lab[a],lab[b],lab[c]
    if x==y==z:TR[x].append((a,b,c));continue
    if x!=y and y!=z and x!=z:
      d,e,f=corta(a,b),corta(b,c),corta(c,a);g_=nuevo((VV[d]+VV[e]+VV[f])/3,NN[d]+NN[e]+NN[f],(SS[d]+SS[e]+SS[f])/3,ye[a])
      for l,p,q,r in((x,a,d,f),(y,b,e,d),(z,c,f,e)):TR[l]+=[(p,q,g_),(p,g_,r)]
      continue
    while lab[b]!=lab[c]:a,b,c=b,c,a   # a queda como el vértice distinto
    d,f=corta(a,b),corta(a,c);TR[lab[a]].append((a,d,f));TR[lab[b]]+=[(d,b,c),(d,c,f)]
  VV,NN,SS,YY=map(np.array,(VV,NN,SS,YY))
  for k in range(1,76):
    if k==42 or not TR[k]:continue
    u,i=np.unique(np.array(TR[k]),return_inverse=True);put(f'ctx{k}',h,VV[u],i.reshape(-1,3),NN[u],SS[u]);yeo[f'ctx{k}{h}']=YY[u].astype(int)
  g=nib.load(f'nii/{h}.white.surf.gii');V=aa(T,g.darrays[0].data);F=g.darrays[1].data
  f=F[(lab[F]!=42).any(1)];V,f=simp(V,f,26000);m=trimesh.Trimesh(V,f,process=True)
  if trimesh.Trimesh(g.darrays[0].data,F).volume<0:m.invert()
  put('wm',h,m.vertices,m.faces,m.vertex_normals,None)
# --- volumenes
def iso(mask,af,n,sig=.8,lev=None):
  P=np.argwhere(mask);lo=np.maximum(P.min(0)-5,0);hi=P.max(0)+6
  a=nd.zoom(mask[tuple(slice(x,y) for x,y in zip(lo,hi))].astype(np.float32),2,order=1,grid_mode=True,mode='nearest')
  s=nd.gaussian_filter(a,sig*2);vol=mask.sum()*8
  l=lev or float(np.clip(np.sort(s.ravel())[-int(vol)],.12,.6))
  V,F,_,_=measure.marching_cubes(np.pad(s,1),l);V=(V-1+.5)/2-.5+lo
  m=trimesh.Trimesh(aa(af,V),F);trimesh.smoothing.filter_taubin(m,iterations=8);return simp(m.vertices,m.faces,n)
mi=nib.load('nii/tpl-MNI152NLin2009cAsym_atlas-MASSP20_res-1_dseg.nii.gz');M=np.asarray(mi.dataobj).astype(int);af=mi.affine
I=np.stack(np.meshgrid(*[np.arange(s) for s in M.shape],indexing='ij'),-1);XYZ=aa(af,I.reshape(-1,3)).reshape(I.shape)
for id,k,n in[('stn',3,900),('sn',5,1600),('rojo',7,1200),('gpi',9,1600),('gpe',11,2200),('accumbens',40,1600),('claustro',30,2600),('atv',23,1000),('putamen',38,3600),('ppn',28,800),('cinf',32,800),('csup',34,900),('habenula',36,500),('ca1',42,2600),('ca23',44,1800),('dentado',46,2000),('presub',48,1200),('subic',50,2200),('uncus',52,1500),('cgl',60,700),('cgm',62,600),('basal',56,800)]:
  for s in(0,1):put(id,'LR'[s],*iso(M==k+s,af,n,.6 if n<1000 else .8))
for id,k in[('rafed',58),('rafem',59)]:put(id,'M',*iso(M==k,af,700,.6))
put('sgpa','M',*iso((M==26)|(M==27),af,1600))
put('fornix','M',*iso(M==25,af,5000,.7));put('cant','M',*iso(M==54,af,1600,.7));put('cpost','M',*iso(M==55,af,400,.6))
for id,k in[('caudado',1)]:
  for s in(0,1):
    m=M==k+s;y=XYZ[...,1];put('caudc','LR'[s],*iso(m&(y>=5),af,2400));put('caudb','LR'[s],*iso(m&(y<5)&(y>-14),af,1600));put('caudt','LR'[s],*iso(m&(y<=-14),af,900))
for s in(0,1):
  m=M==21+s;x=np.abs(XYZ[...,0]);y=XYZ[...,1]
  put('cia','LR'[s],*iso(m&(y>2),af,1800));put('cir','LR'[s],*iso(m&(y<=2)&(y>-3),af,900));put('cip','LR'[s],*iso(m&(y<=-3),af,2400))
# talamo clasico: semillas aproximadas (Morel/Schaltenbrand) dentro del talamo real
sem={'tant':[(-5,-5,12),(-4,-8,14)],'tva':[(-9,-7,6),(-11,-9,10)],'tvl':[(-14,-14,5),(-16,-16,10),(-12,-12,3)],'tvpl':[(-19,-22,4),(-18,-20,0),(-20,-22,9)],'tvpm':[(-14,-21,1),(-13,-20,-2)],'tld':[(-9,-18,17),(-7,-14,17)],'tlp':[(-14,-24,13),(-13,-22,16)],'tmd':[(-5,-16,8),(-5,-20,10),(-4,-12,8)],'tcm':[(-8,-20,2)],'tpf':[(-5,-22,0)],'tpul':[(-13,-29,8),(-18,-29,5),(-9,-29,4),(-15,-31,1),(-10,-29,11)],'tlm':[(-1.5,-15,6),(-1.5,-10,5),(-1.5,-20,5)]}
ids=list(sem)
for s in(0,1):
  m=M==13+s;P=XYZ[m]*[1 if s==0 else -1,1,1]
  d=np.stack([np.min([((P-np.array(c))**2*[1,1,1]).sum(1)**.5 for c in sem[i]],0)+{'tcm':.6,'tlm':1.0,'tpf':.4}.get(i,0) for i in ids],1);a=d.argmin(1)
  er=nd.binary_erosion(m,iterations=1);edge=(m&~er)[m]&(P[:,0]<-15)&(P[:,1]>-25)&(P[:,2]<15)  # lamina lateral = reticular
  for j,i in enumerate(ids):
    q=np.zeros_like(m);q[m]=(a==j)&~edge;l,c=nd.label(q)
    if c>1:q=l==1+np.argmax(nd.sum(q,l,range(1,c+1)))
    print(i,q.sum(),end=' ');put(i,'LR'[s],*iso(q,af,1300,.6))
  q=np.zeros_like(m);q[m]=edge;q=q|(nd.binary_dilation(q)&~m&(np.abs(XYZ[...,0])>15));put('tret','LR'[s],*iso(q,af,2200,.5))
  m=M==19+s;P=XYZ[m]*[1 if s==0 else -1,1,1];c=P.mean(0);se=np.array([(-2,1,-3),(-3,2,0),(4.5,1,0),(1.5,-3,4.5)])+c;a=((P[:,None]-se)**2).sum(2).argmin(1)
  for i,js in[('amgb',(0,1)),('amgc',(2,)),('amgn',(3,))]:
    q=np.zeros_like(m);q[m]=np.isin(a,js);put(i,'LR'[s],*iso(q,af,1200,.6))
# cerebelo
c=nib.load('nii/t_atl-Anatom_space-MNI_dseg.nii');C=np.asarray(c.dataobj).squeeze().astype(int);ca=c.affine
for n,l,v,r in[('1',1,0,2),('5',3,0,4),('6',5,6,7),('c1',8,9,10),('c2',11,12,13),('7b',14,15,16),('8a',17,18,19),('8b',20,21,22),('9',23,24,25),('10',26,27,28),('den',29,0,30),('int',31,0,32),('fas',33,0,34)]:
  for k,s in((l,'L'),(v,'V'),(r,'R')):
    if not k or (C==k).sum()<15 or n+s=='c1V':continue
    nn=(C==k).sum();b=n in('den','int','fas')
    V,F=iso(C==k,ca,700 if b else int(min(6500,800+nn*.45)),.7 if b else .75);put(('cb'+n) if s!='V' else 'vm'+n,s if s!='V' else 'M',V,F)
# --- T1
t=nib.load('nii/T1.nii.gz');D=np.asarray(t.dataobj).astype(float);ta=t.affine;print('T1',D.shape,D.max())
Ct=np.zeros(D.shape,int);ii=np.round(aa(np.linalg.inv(ca),aa(ta,np.argwhere(D>-1)))).astype(int);ok=((ii>=0)&(ii<C.shape)).all(1);v=np.zeros(len(ii),int);v[ok]=C[tuple(ii[ok].T)];Ct=v.reshape(D.shape)
ful=nd.binary_closing(np.pad(Ct>0,12),iterations=9)[12:-12,12:-12,12:-12]
X=aa(ta,np.stack(np.meshgrid(*[np.arange(s) for s in D.shape],indexing='ij'),-1).reshape(-1,3)).reshape(*D.shape,3)
wm=ful&((Ct==0)|(Ct>28))&(D>.62*D.max())&(X[...,1]<-44);l,cn=nd.label(wm);wm=l==1+np.argmax(nd.sum(wm,l,range(1,cn+1)));put('cbwm','M',*iso(wm,ta,7000,.7))
# cuerpo calloso desde la T1
z0=int(round(-ta[0,3]));thr=.60*D.max()
box=(X[...,1]>-45)&(X[...,1]<36)&(X[...,2]>-8)&(X[...,2]<36)
B=(D>thr)&box;F0=M==25 if M.shape==D.shape else None
if F0 is not None:B&=~nd.binary_dilation(F0)
B&=~((X[...,2]<2)&(X[...,1]<8)&(X[...,1]>-28));B&=~((X[...,2]<16-.25*np.abs(X[...,1]+5))&(X[...,1]<10)&(X[...,1]>-28))
l,_=nd.label(B[z0]);yy,zz=[int(round(a)) for a in np.linalg.solve(ta[1:3,1:3],np.array([26,8])-ta[1:3,3])]
print('cc seed',l[yy,zz],np.bincount(l.ravel())[1:8]);k=l[yy-4:yy+5,zz-3:zz+4];k=np.bincount(k[k>0]).argmax();mid=l==k;cc=np.zeros_like(B);cc[z0]=mid
for s in(1,-1):
  p=mid
  for i in range(1,13):p=nd.binary_dilation(p)&B[z0+s*i]&nd.binary_dilation(mid,iterations=1+i//4);cc[z0+s*i]=p
Y,Z=X[...,1],X[...,2]
for i,q in[('ccr',(Y>8)&(Z<1)),('ccg',(Y>17)&(Z>=1)),('ccc',(Y<=17)&(Y>-22)&(Z>=1)),('cci',(Y<=-22)&(Y>-30)),('cce',Y<=-30)]:
  q=cc&q;print(i,q.sum());
  if q.sum()>20:put(i,'M',*iso(q,ta,2200,.6))
# --- BodyParts3D
def bpset(id,side,names,n,cond=None):
  ms=[W(f) for nn in names for f in bp.get(nn,[])]
  if not ms:print('FALTA',id,names);return
  m=trimesh.util.concatenate(ms)
  if cond is not None:
    f=cond(m.triangles_center);m=trimesh.Trimesh(m.vertices,m.faces[f])
  V,F=simp(m.vertices,m.faces,n);N=trimesh.Trimesh(V,F,process=True)
  put(id,side,N.vertices,N.faces,N.vertex_normals)
def lr(id,pat,n):
  for s,w in(('L','left'),('R','right')):bpset(id,s,[x for x in bp if re.search(pat.replace('SIDE',w),x,re.I)],n,(lambda c:c[:,2]>-92) if id in('aci','avert') else None)
def both(id,name,n): # mismo nombre, dos ficheros: se separa por x
  for s,sg in(('L',-1),('R',1)):
    fs_=[f for f in bp[name] if np.sign(W(f).vertices[:,0].mean())==sg]
    ms=[W(f) for f in fs_]
    if ms:
      m=trimesh.util.concatenate(ms);V,F=simp(m.vertices,m.faces,n);put(id,s,V,F)
    else:print('FALTA',id,s)
bpset('puente','M',['Pons'],6000);bpset('bulbo','M',['Medulla oblongata'],5000);bpset('mesen','M',['Midbrain'],4000)
both('pedun','Peduncle of midbrain',1800);both('mamilar','Mammillary body',500);both('tuber','Tuber cinereum',700);both('hipot','Hypothalamus',2200)
bpset('pineal','M',['Pineal body'],700)
pc=W(bp['Pituitary gland'][0]).vertices;yc=np.median(pc[pc[:,2]<np.percentile(pc[:,2],60)][:,1]);zt=pc[:,2].min()+.52*np.ptp(pc[:,2])
bpset('adenoh','M',['Pituitary gland'],1200,lambda c:(c[:,2]<zt)&(c[:,1]>=yc-1.5));bpset('neuroh','M',['Pituitary gland'],900,lambda c:(c[:,2]<zt)&(c[:,1]<yc-1.5));bpset('infund','M',['Pituitary gland'],500,lambda c:c[:,2]>=zt)
bpset('quiasma','M',['Optic chiasm'],900)
for id,p,n in[('nopt','^SIDE optic nerve$',1400),('topt','^SIDE optic tract$',1400),('vlat','^SIDE lateral ventricle$',5000),('smed','^SIDE stria medullaris of thalamus',700),
 ('aca','SIDE (anterior cerebral|callosomarginal|pericallosal|medial frontobasal)|branch of SIDE (callosomarginal|pericallosal)',7000),
 ('acm','SIDE (middle cerebral|lateral frontobasal|polar temporal|anterior temporal|anterior parietal|posterior parietal|prefrontal)|SIDE .*(central|precentral|postcentral) sulcus|branch of SIDE middle cerebral',12000),
 ('lentic','Anterolateral central branch of SIDE middle',1500),
 ('acp','SIDE (posterior cerebral|lateral occipital|medial occipital|splenial)|branch of SIDE (posterior cerebral|lateral occipital)',7000),
 ('acomp','^SIDE posterior communicating',500),('aci','^SIDE internal carotid',1600),('avert','^SIDE vertebral artery',1600),('acs','SIDE superior cerebellar artery',2500),('pica','SIDE posterior inferior cerebellar',5000),('acoa','SIDE (anterior choroidal)',900),('atalam','SIDE (thalamoperforating|thalamogeniculate|posterior medial choroidal)',2500),('apont','SIDE pontine artery',800),('aoft','^SIDE ophthalmic artery',1800),('aesp','SIDE anterior spinal',500)]:
  lr(id,p,n)
put('stterm','L',*simp(*(lambda m:(m.vertices,m.faces))(W('FJ1778')),700));put('stterm','R',*simp(*(lambda m:(m.vertices,m.faces))(W('FJ1825')),700))
put('aica','L',*simp(*(lambda m:(m.vertices,m.faces))(W('FJ1656M')),1000));put('aica','R',*simp(*(lambda m:(m.vertices,m.faces))(W('FJ1656')),1000))
for s,f in(('L','M'),('R','')):
  ms=[W(x+f) for x in('FJ1664','FJ1665')];m=trimesh.util.concatenate(ms);V,F=simp(m.vertices,m.faces,4000);put('acm',s,V,F)
bpset('acoma','M',['Anterior communicating artery'],300);bpset('abas','M',['Basilar artery'],700)
bpset('v3','M',['Third ventricle'],2500);bpset('v4','M',['Fourth ventricle'],2500);bpset('acued','M',['Cerebral aqueduct'],500);bpset('fmonro','M',['Interventricular foramen'],600);bpset('ccentral','M',['Central canal of spinal cord'],400)
both('plexo','Choroid plexus of cerebral hemisphere',2200);bpset('septum','M',['Septum of telencephalon'],2000)
bpset('tentorio','M',['Tentorium cerebelli'],3500);
# --- empaquetado
json.dump({k:v.tolist() for k,v in yeo.items()},open('yeo.json','w'))
buf=bytearray();idx=[]
def app(a):
  while len(buf)%4:buf.append(0)
  o=len(buf);buf.extend(a.tobytes());return o
tot=0
for id,s,V,F,N,S in OUT:
  assert len(V)<65536;tot+=len(F)
  e=[id,s,len(V),len(F),app(np.round(V*100).clip(-32767,32767).astype('<i2')),app(np.round(N*127).astype('i1')),app(S.astype('u1')),app(F.astype('<u2'))]
  e.append(app(np.array(yeo[id+s],'u1')) if id+s in yeo else 0);idx.append(e)
vol=nd.zoom(D/D.max(),1/1.5,order=1);va=(vol*255).clip(0,255).astype('u1');P=np.argwhere(va>8);lo,hi=P.min(0),P.max(0)+1;va=va[tuple(slice(a,b) for a,b in zip(lo,hi))]
org=aa(ta,lo*np.array(D.shape)/np.array(vol.shape)).tolist();step=(np.array(D.shape)/np.array(vol.shape)).tolist()
vo=app(va.transpose(2,1,0))
import os;os.makedirs('web',exist_ok=True)
import base64;s=base64.b64encode(bytes(buf)).decode();json.dump([s[i:i+80000] for i in range(0,len(s),80000)],open('web/cerebro.json','w'),indent=0);json.dump({'m':idx,'vol':{'o':vo,'d':list(va.shape),'org':org,'paso':step}},open('web/mallas.json','w'),separators=(',',':'))
print('tri',tot,'bytes',len(buf),'mallas',len(OUT),len({o[0] for o in OUT}),'gz',len(gzip.compress(bytes(buf))))
