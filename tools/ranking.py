# Ranking de todos: 3 × «node tools/torneo.js team 500 <carpeta>/rk/t_a.json 2» (b, c) y luego python3 tools/ranking.py <carpeta>
import json,glob,sys,re,math
import numpy as np
g=open('bestiario/js/game.js').read()
N={};C={}
for m in re.finditer(r"^  (\w+): \{ name: '([^']*)', cost: (\d+)",g,re.M):
  if int(m[3])>0:N[m[1]]=m[2];C[m[1]]=int(m[3])
K=list(N);I={k:i for i,k in enumerate(K)}
D=[x for f in glob.glob(sys.argv[1]+'/rk/t_*.json') for x in json.load(open(f))]
w={k:[0,0] for k in K};X=[];Y=[]
for x in D:
  v=[0]*len(K)
  for t in x['A']:w[t][1]+=1;w[t][0]+=x['w']=='p';v[I[t]]+=1
  for t in x['B']:w[t][1]+=1;w[t][0]+=x['w']=='e';v[I[t]]-=1
  X.append(v);Y.append(1 if x['w']=='p' else 0)
X=np.array(X,float);Y=np.array(Y,float);b=np.zeros(len(K));l=2.0   # regresión logística: fuerza propia, descontando compañeros y rivales
for _ in range(30):
  p=1/(1+np.exp(-X@b));G=X.T@(Y-p)-l*b;H=(X.T*(p*(1-p)))@X+l*np.eye(len(K));b+=np.linalg.solve(H,G)
R=sorted(K,key=lambda k:-b[I[k]])
json.dump([[k,N[k],C[k],w[k][0]/w[k][1],w[k][1],float(b[I[k]])] for k in R],open(sys.argv[1]+'/rk/r.json','w'))
for i,k in enumerate(R,1):print(i,k,N[k],C[k],f"{100*w[k][0]/w[k][1]:.1f}",w[k][1],f"{b[I[k]]:+.2f}")
