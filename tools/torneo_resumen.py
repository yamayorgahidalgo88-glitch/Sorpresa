import json,sys,collections,os
S=sys.argv[1]
cost={'artur':2,'barwinn':2,'bolab':2,'fix':2,'orion':2,'glop':3,'bushi':3,'cromwan':3,'duno':3,'jaspe':3,'jess':3,'kogi':3,'denton':3,'peipo':3,'pomona':3,'rogue':3,'umbra':3,'osko':3,'gloop':4,'ayew':4,'barny':4,'dirk':4,'feiron':4,'istian':4,'kairo':4,'mauna':4,'tanko':4,'ogul':4,'rix':4,'clomny':5,'nelu':5,'paira':5,'sevora':5,'batisko':4,'sise':4}
name={'glop':'Blob','cromwan':'Crowan','denton':'Lodon','osko':'Wyrex','gloop':'Aly','istian':'Intian','tanko':'Mory','orion':'Orión','feiron':'Feirón'}
nuevo={'kairo','rix','clomny','fix','istian','umbra','barny','duno','barwinn','cromwan','dirk','glop','artur','mauna','kogi','nelu','feiron','batisko','sise'}
N=lambda k:name.get(k,k.capitalize())
team=[]
for f in ('team_a.json','team_b.json','team_c.json'):
  if os.path.exists(f'{S}/{f}'): team+=json.load(open(f'{S}/{f}'))
W=collections.Counter();G=collections.Counter()
for b in team:
  for side,t in (('p',b['A']),('e',b['B'])):
    for k in t: G[k]+=1; W[k]+= b['w']==side
print('EQUIPOS: batallas',len(team))
rows=sorted(cost,key=lambda k:(cost[k],-W[k]/max(1,G[k])))
for k in rows: print(f"{cost[k]}  {N(k):9s} {'NUEVO' if k in nuevo else 'viejo'}  {100*W[k]/max(1,G[k]):5.1f}%  ({G[k]})")
for f in ('duel2.json','duel1.json','duel3.json'):
  if not os.path.exists(f'{S}/{f}'): continue
  d=json.load(open(f'{S}/{f}'));w=collections.Counter();g=collections.Counter();ws=collections.Counter();gs=collections.Counter()
  for x in d:
    for k,side in ((x['a'],'p'),(x['b'],'e')):
      g[k]+=1;w[k]+=x['w']==side
      o=x['b'] if side=='p' else x['a']
      if cost[o]==cost[k]: gs[k]+=1;ws[k]+=x['w']==side
  print('\nDUELOS',f,len(d))
  for k in sorted(cost,key=lambda k:(cost[k],-w[k]/max(1,g[k]))): print(f"{cost[k]}  {N(k):9s} {'NUEVO' if k in nuevo else 'viejo'}  total {100*w[k]/max(1,g[k]):5.1f}%   mismo coste {100*ws[k]/max(1,gs[k]):5.1f}%")
# media nuevos vs viejos por coste (equipos)
print('\nMEDIA EQUIPOS nuevos vs viejos por coste')
for c in (2,3,4,5):
  for lab,S2 in (('nuevo',[k for k in cost if cost[k]==c and k in nuevo]),('viejo',[k for k in cost if cost[k]==c and k not in nuevo])):
    if S2: print(c,lab,round(sum(100*W[k]/max(1,G[k]) for k in S2)/len(S2),1),len(S2))
