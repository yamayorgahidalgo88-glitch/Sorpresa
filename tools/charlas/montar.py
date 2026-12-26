# Junta voces1.txt, voces2.txt y parejas.txt en bestiario/js/charlas.js (charlas de la plaza). Uso, desde la raíz: python3 tools/charlas/montar.py
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); V = {}; P = {}
for f in ('voces1.txt', 'voces2.txt'):
    k = None
    for l in open(f'{D}/{f}'):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        if l[0] == '@': k = l[1:]; assert k not in V, k; V[k] = [[], []]; i = 0
        elif l == '=': i = 1
        else: p = l.split('|'); assert len(p) == 3, l; V[k][i].append(p)
for k, (a, b) in V.items(): assert len(a) == len(b) == 5, k
k = None; n = 0
for l in open(f'{D}/parejas.txt'):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '@': a, b = l[1:].split(); assert a in V and b in V, l; k = a + ' ' + b; P[k] = [[], []]; n = 0; continue
    p = [[int(x[0]), x[1:]] for x in l.split('|')]; P[k][n % 2].append(p); n += 1
for k, (a, b) in P.items(): assert len(a) == len(b) == 5 and all([q[0] for q in x] == [q[0] for q in y] for x, y in zip(a, b)), k
src = open(f'{D}/../../bestiario/js/game.js').read(); T = re.findall(r"^  (\w+): \{ name: '[^']+', cost: [1-5]", src, re.M)
print('personajes', len(V), 'parejas con historia', len(P), 'faltan', [t for t in T if t not in V], 'sobran', [t for t in V if t not in T])
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
open(f'{D}/../../bestiario/js/charlas.js', 'w').write('''/* Charlas de la plaza (generado con tools/charlas/montar.py; no tocar a mano). 5 por cada pareja: las parejas con historia en común tienen las suyas;
   las demás juntan la voz de cada uno: el que empieza, lo que contesta el otro y el remate. saca(a, b, i) → [[quién habla (0 = a, 1 = b), texto], …] */
(() => { const V = ''' + j(V) + ''';
const P = ''' + j(P) + ''';
window.__charlas = { V, P, saca(a, b, i) { const L = window.LANG === 'en' ? 1 : 0; let X = P[a + ' ' + b]; if (X) return X[L][i]; X = P[b + ' ' + a]; if (X) return X[L][i].map(([q, t]) => [1 - q, t]); if (!V[a] || !V[b]) return null;
  const [x, y] = a < b ? [a, b] : [b, a], h = x.charCodeAt(0) + y.charCodeAt(1) + i, q = (h % 2 ? x : y) === a ? 0 : 1, A = V[q ? b : a][L][i], B = V[q ? a : b][L][i], C = window.CHARS || {}, n = t => (C[t] || {}).name || (window.__sapi && window.__sapi.CHARS && window.__sapi.CHARS[t] || {}).name || '', pon = (s, t) => s.replace(/\\{n\\}/g, n(t));
  return [[q, pon(A[0], q ? a : b)], [1 - q, pon(B[1], q ? b : a)], [q, pon(A[2], q ? a : b)]]; } }; })();
''')
