# Junta en bestiario/js/charlas.js (charlas de la plaza): voces.txt (10 temas por personaje: pregunta | respuesta | reacción a esa respuesta), unicas*.txt (una charla propia por pareja)
# y parejas.txt + parejas2.txt (20 charlas por pareja con historia). Uso, desde la raíz: python3 tools/charlas/montar.py
import glob, itertools, json, os, re
D = os.path.dirname(os.path.abspath(__file__)); V = {}; P = {}; R = {}; U = {}
def lineas(f):
    for l in open(f):
        l = l.rstrip('\n')
        if l and l[0] != '#': yield l
k = None
for l in lineas(f'{D}/voces.txt'):
    if l[0] == '@': k = l; (R if l[1] == '@' else V)[l.strip('@')] = [[], []]; continue
    es, en = l.split('||'); q = k.strip('@')
    if k[1] == '@': R[q] = [es.split('|'), en.split('|')]; assert len(R[q][0]) == len(R[q][1]) == 5, l
    else:
        for i, t in enumerate((es, en)): t = t.split('|'); assert len(t) == 3, l; V[q][i].append(t)
for k, (a, b) in V.items(): assert len(a) == len(b) == 10, (k, len(a), len(b))
k = None; n = 0
for l in [*lineas(f'{D}/parejas.txt'), *lineas(f'{D}/parejas2.txt'), *lineas(f'{D}/parejas3.txt')]:
    if l[0] == '@': a, b = l[1:].split(); assert a in V and b in V, l; k = a + ' ' + b; P.setdefault(k, [[], []]); n = 0; continue
    p = [[int(x[0]), x[1:]] for x in l.split('|')]; P[k][n % 2].append(p); n += 1
for k, (a, b) in P.items(): assert len(a) == len(b) == 20 and all([q[0] for q in x] == [q[0] for q in y] for x, y in zip(a, b)), (k, len(a), len(b))
# historias.txt: de 3 a 5 charlas para quienes se cruzaron en el modo historia (H); quitan la propia de unicas*.txt
H = {}; k = None; n = 0
for l in lineas(f'{D}/historias.txt'):
    if l[0] == '@': x, y = l[1:].split(); assert x in V and y in V and f'{x} {y}' not in P and f'{y} {x}' not in P, l; k = l[1:]; assert k not in H; H[k] = [[], []]; n = 0; continue
    H[k][n % 2].append([[int(x[0]), x[1:]] for x in l.split('|')]); n += 1
for k, (a, b) in H.items(): assert len(a) == len(b) and 2 <= len(a) <= 6 and all([q[0] for q in x] == [q[0] for q in y] for x, y in zip(a, b)), k
ya = {' '.join(sorted(k.split())) for k in [*P, *H]}
# unicas*.txt: «@a» y debajo «b|a dice|b contesta|a remata||lo mismo en inglés» (de dos a cuatro frases)
mal = 0
for f in sorted(glob.glob(f'{D}/unicas*.txt')):
    for l in lineas(f):
        if l[0] == '@': k = l[1:]; assert k in V, l; continue
        try:
            es, en = l.split('||'); b, *es = es.split('|'); en = en.split('|'); assert b in V and b != k and len(es) == len(en) and len(es) in (2, 3, 4), "forma"
            if ' '.join(sorted((k, b))) in ya: continue
            assert not any(f'{x} {y}' in Q for Q in (U, P) for x, y in ((k, b), (b, k))), 'repetida'; U[f'{k} {b}'] = [es, en]
        except (AssertionError, ValueError) as e: mal += 1; print('MAL', e, k, l)
src = open(f'{D}/../../bestiario/js/game.js').read(); T = re.findall(r"^  (\w+): \{ name: '[^']+', cost: [1-5]", src, re.M)
F = [f'{a} {b}' for a, b in itertools.combinations(V, 2) if not any(f'{x} {y}' in Q for Q in (U, P, H) for x, y in ((a, b), (b, a)))]
print('personajes', len(V), 'parejas con historia', len(P), 'de historia', len(H), 'charlas propias', len(U), 'mal', mal, 'parejas sin charla propia', len(F), F[:12], 'faltan', [t for t in T if t not in V], 'sobran', [t for t in V if t not in T])
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
open(f'{D}/../../bestiario/js/charlas.js', 'w').write('''/* Charlas de la plaza (generado con tools/charlas/montar.py; no tocar a mano). 20 por cada pareja: las parejas con historia en común tienen las 20 suyas (P);
   las demás, una propia (U, la 0) y 19 de su voz (V): uno pregunta, el otro contesta y el que preguntó reacciona a ESA respuesta (la reacción va escrita con la respuesta, por eso siempre encaja).
   H = de 3 a 5 charlas de quienes se cruzaron en el modo historia (las primeras).
   R = reacciones de los que hablan a su manera. saca(a, b, i) → [[quién habla (0 = a, 1 = b), texto], …] */
(() => { const V = ''' + j(V) + ';\nconst P = ' + j(P) + ';\nconst H = ' + j(H) + ';\nconst U = ' + j(U) + ';\nconst R = ' + j(R) + ''';
window.__charlas = { V, P, H, U, saca(a, b, i) { const L = window.LANG === 'en' ? 1 : 0; let X = P[a + ' ' + b]; if (X) return X[L][i]; X = P[b + ' ' + a]; if (X) return X[L][i].map(([q, t]) => [1 - q, t]); if (!V[a] || !V[b]) return null;
  X = H[a + ' ' + b]; if (X && X[L][i]) return X[L][i]; X = H[b + ' ' + a]; if (X && X[L][i]) return X[L][i].map(([q, t]) => [1 - q, t]);
  if (!i) { X = U[a + ' ' + b]; if (X) return X[L].map((t, n) => [n % 2, t]); X = U[b + ' ' + a]; if (X) return X[L].map((t, n) => [1 - n % 2, t]); }
  const [x, y] = a < b ? [a, b] : [b, a], q = (i < 10 ? x : y) === a ? 0 : 1, k = i % 10, yo = q ? b : a, el = q ? a : b, A = V[yo][L][k], B = V[el][L][k], C = window.CHARS || {}, n = t => (C[t] || {}).name || (window.__sapi && window.__sapi.CHARS && window.__sapi.CHARS[t] || {}).name || '', pon = (s, t) => s.replace(/\\{n\\}/g, n(t));
  return [[q, pon(A[0], el)], [1 - q, pon(B[1], yo)], [q, R[yo] ? R[yo][L][(k + el.length) % 5] : B[2]]]; } }; })();
''')
