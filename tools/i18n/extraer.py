# Saca todos los textos en español del juego (js + index.html) -> /tmp/i18n_es.json: lista de fragmentos con marcadores {0},{1} donde había ${...}
import re, json, sys
R = '/home/user/Sorpresa/bestiario/'
FILES = ['js/game.js', 'js/fichas.js', 'js/sobre.js', 'js/escudos.js']
ES_STOP = set('de el la los las tu tus que un una con por para en se al del no si ya mi más ver y o es son te lo le su sus este esta estos estas hay muy solo sólo cada tienes puedes ha has han sin sobre entre desde hasta cuando donde como pero también todos todas'.split())
def lits(src):
    out = []; i = 0; n = len(src)
    while i < n:
        c = src[i]
        if c == '/' and src[i+1:i+2] == '/':
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if c == '/' and src[i+1:i+2] == '*':
            j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '\'"`':
            q = c; j = i + 1; buf = []; 
            while j < n:
                d = src[j]
                if d == '\\': buf.append(src[j:j+2]); j += 2; continue
                if q == '`' and d == '$' and src[j+1:j+2] == '{':
                    depth = 1; k = j + 2
                    while k < n and depth:
                        if src[k] == '{': depth += 1
                        elif src[k] == '}': depth -= 1
                        k += 1
                    buf.append('\x00'); j = k; continue
                if d == q: break
                if d == '\n' and q != '`': break
                buf.append(d); j += 1
            out.append(''.join(buf)); i = j + 1; continue
        i += 1
    return out
def frags(s):
    s = s.replace("\\'", "'").replace('\\"', '"').replace('\\n', ' ')
    cnt = [0]
    def ph(m): k = cnt[0]; cnt[0] += 1; return '{%d}' % k
    s = re.sub('\x00', ph, s)
    res = []
    for p in re.split(r'<[^>]*>|&[a-z]+;', s):
        p = re.sub(r'\s+', ' ', p).strip()
        if p: res.append(p)
    return res
def es_like(p):
    if not re.search(r'[A-Za-zñáéíóúÁÉÍÓÚÑ]{2,}', p): return False
    if re.search(r'[áéíóúñ¿¡ÁÉÍÓÚÑ]', p): return True
    w = re.findall(r"[a-záéíóúñ]+", p.lower())
    if any(x in ES_STOP for x in w): return True
    if ' ' in p and p[0].isupper(): return True
    if ' ' not in p and p[0].isupper() and p.isalpha() and len(p) > 2: return True
    return False
def code_like(p):
    return bool(re.search(r'^(assets|http|data:|#|\.|/|[a-z]+[A-Z_-])|\.(webp|png|glb|js|css|mp3|json)\b|function|=>|\bvar\b|px\b|rgba?\(|\{[a-z]', p)) or p.startswith(('(', '[', '<')) or bool(re.search(r'[=;]', p) and len(p) < 45)
if __name__ == '__main__':
    seen = {}
    for f in FILES:
        for s in lits(open(R + f).read()):
            for p in frags(s):
                if es_like(p) and not code_like(p): seen.setdefault(p, f)
    h = open(R + 'index.html').read()
    h = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>', ' ', h)
    for p in re.split(r'<[^>]*>', h):
        p = re.sub(r'\s+', ' ', p).strip()
        if p and es_like(p) and not code_like(p): seen.setdefault(p, 'index.html')
    for m in re.finditer(r'(?:placeholder|title|alt|aria-label)="([^"]+)"', open(R + 'index.html').read()):
        p = m.group(1)
        if es_like(p): seen.setdefault(p, 'index.html')
    json.dump(seen, open('/tmp/i18n_es.json', 'w'), ensure_ascii=False, indent=0)
    print(len(seen), sum(len(k) for k in seen))
