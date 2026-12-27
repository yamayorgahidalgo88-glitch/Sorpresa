import json,re,sys
ks=json.load(open('i18n_keys.json')); o2n=json.load(open('o2n.json'))
en={}
def add(i,t):
    en[int(i)]=t
for ln in open('tr/c0.txt',encoding='utf8'):
    ln=ln.rstrip('\n')
    if '|' not in ln: continue
    i,t=ln.split('|',1)
    add(o2n[i] if isinstance(o2n,dict) else o2n[int(i)],t)
for f in ['c0b','c1','c2','c3','c4','c5','c6']:
    for ln in open(f'tr/{f}.txt',encoding='utf8'):
        ln=ln.rstrip('\n')
        if not ln.startswith('N') or '|' not in ln: continue
        i,t=ln[1:].split('|',1); add(i,t)
out={}
bad=[]
for i,t in sorted(en.items()):
    k=ks[i]
    if k==t: continue
    if set(re.findall(r'\{\d+\}',k))!=set(re.findall(r'\{\d+\}',t)): bad.append((i,k,t))
    if '{' in k and len(re.findall(r'[A-Za-zÀ-ÿ]',re.sub(r'\{\d+\}','',k)))<3: continue   # patrones demasiado genéricos ({0} de {1}) rompen frases
    out[k]=t
out.update({'🤝 {0} y {1} más quieren ser tu amigo':'🤝 {0} and {1} more want to be your friend','🤝 {0} quiere ser tu amigo':'🤝 {0} wants to be your friend','🤝 Tienes {0} solicitudes de amistad':'🤝 You have {0} friend requests','🤝 Tienes 1 solicitud de amistad':'🤝 You have 1 friend request','Cargando…':'Loading…'})
out.update(json.load(open('extras.json',encoding='utf8')))
for k in ['🤝 {0}{1} quiere{2} ser tu amigo','🤝 Tienes {0} solicitud{1} de amistad']: out.pop(k,None)
for k in list(out):   # los clubs ahora se llaman clanes: cada texto con «club» vale también con «clan»
    if re.search('club',k,re.I):
        c=lambda x:x.replace('Clubes','Clanes').replace('clubes','clanes').replace('Clubs','Clanes').replace('clubs','clanes').replace('Club','Clan').replace('club','clan')
        out.setdefault(c(k),out[k].replace('Club','Clan').replace('club','clan'))
SINEMO=re.compile('[\U0001F000-\U0001FAFF\u2600-\u2604\u2607-\u262F\u2631-\u26FF\u2702-\u2712\u2716-\u27BF\u2B50\u2B55\u23E9-\u23FA\u2B06]\ufe0f?')   # los emojis se quitaron de la interfaz el 27-12: cada texto vale también sin el suyo
def sinemo(x): x=re.sub(' '+SINEMO.pattern+'(?=[.,!)»])','',x); x=re.sub(SINEMO.pattern+' ','',x); return SINEMO.sub('',re.sub(' '+SINEMO.pattern,'',x))
for k in list(out):
    if SINEMO.search(k):
        k2=sinemo(k)
        if len(re.findall(r'[A-Za-zÀ-ÿ]',re.sub(r'\{\d+\}','',k2)))>2: out.setdefault(k2,sinemo(out[k]))
bad=[b for b in bad if b[0] not in (599,600)]
print(len(en),len(out),'sin traducir:',len(ks)-len(en))
for b in bad: print('PH',b)
json.dump(out,open('en.json','w'),ensure_ascii=False,indent=0)
miss=[(i,ks[i]) for i in range(len(ks)) if i not in en]
open('/tmp/miss.txt','w').write('\n'.join(f'{i} {k}' for i,k in miss))
open('../../bestiario/js/en.js','w',encoding='utf8').write('window.EN='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
