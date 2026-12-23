# Monta entregables/maestrias/lista.txt en un HTML/PDF con foto por personaje. Uso: python3 tools/lista_maestrias.py
import re,os,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); s=open(R+'/bestiario/js/game.js').read()
c=s[s.index('const CHARS = {'):s.index('const TYPES = ')]
C={m[1]:(m[2],m[3]) for m in re.finditer(r"^  (\w+): \{ name: '([^']+)'.*?color: '([^']+)'",c,re.M)}
wip={m[1] for m in re.finditer(r"^  (\w+): \{.*wip: true",c,re.M)}
t=s[s.index('const TRIOS = ['):]; t=t[:t.index('\n];')]
T=[(m[1],m[2],re.findall(r"'(\w+)'",m[3])) for m in re.finditer(r"\['([^']+)', '([^']+)', \[([^\]]+)\]\]",t)]
D={};k=None
for l in open(R+'/entregables/maestrias/lista.txt').read().splitlines():
    if '|' in l: D[k].append(l.split('|'))
    elif l: k=l; D[k]=[]
falta=[x for x in C if x not in D and x not in wip]; print('sin lista:',falta)
assert all(len(v)==3 and sum(m.startswith('*') for m,_ in v)==1 for v in D.values())
ya=re.findall(r"(?:'|\")([^'\"]+)(?:'|\")",s[s.index('const MASTERY_NAMES'):s.index('const masteryName')])+re.findall(r"name: '([^']+)', plate",s)
n=[x for v in D.values() for _,x in v]; print('personajes',len(D),'títulos',len(n),'repetidos',{x for x in n if n.count(x)>1},'ya usados',set(n)&set(ya))
P=lambda t: next((p for p in (f'{R}/bestiario/assets/ava/{t}.webp',f'{R}/bestiario/assets/{t}_pose.webp') if os.path.exists(p)),'')
h='<meta charset=utf-8><style>@page{size:A5;margin:9mm}*{box-sizing:border-box}body{font:13px/1.35 Arial,sans-serif;color:#1c1638;margin:0}h1{font-size:25px;margin:0 0 6px}h2{color:#fff;border-radius:8px;padding:6px 11px;font-size:16px;margin:14px 0 7px;break-after:avoid}.c{display:flex;gap:10px;border:1px solid #d8d2ee;border-radius:9px;padding:8px;margin:0 0 7px;break-inside:avoid}.c img{width:62px;height:62px;object-fit:contain;flex:none}.c h3{margin:0 0 3px;font-size:16px}.c p{margin:0 0 4px}.c b{color:#1668c9}.f{background:#e3f4ff;border-radius:5px;padding:2px 5px;margin-left:-5px!important}</style><h1>Maestrías de diamante azul</h1><p>3 misiones por personaje. Cada una da el título que tiene debajo. En azul claro y con 💎, la que yo elegiría para cada uno.</p>'
for a,col,L in T:
    h+=f'<h2 style="background:{col}">{a}</h2>'
    for x in L:
        h+=f'<div class=c><img src="file://{P(x)}"><div><h3>{C[x][0]}</h3>'+''.join(f'<p class="{"f" if m[0]=="*" else ""}">{"💎 " if m[0]=="*" else ""}{m.lstrip("*")}<br><b>«{n}»</b></p>' for m,n in D[x])+'</div></div>'
open('/tmp/maes.html','w').write(h); print('sin foto',[x for _,_,L in T for x in L if not P(x)],'fuera de trío',set(D)-{x for _,_,L in T for x in L})
