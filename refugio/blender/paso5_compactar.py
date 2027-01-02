"""5) Compacta el GLB: quita pistas inútiles y guarda giros, normales, UV y pesos en enteros (KHR_mesh_quantization)."""
import sys, json, struct, numpy as np
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)
def main(fn):
    B = open(fn, 'rb').read(); n = struct.unpack('<I', B[12:16])[0]; j = json.loads(B[20:20 + n]); D = B[28 + n:]; bv = j['bufferViews']; out, nb, na, memo = bytearray(), [], [], {}
    def rd(i): a = j['accessors'][i]; v = bv[a['bufferView']]; return np.frombuffer(D, CT[a['componentType']], a['count'] * NC[a['type']], v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], -1)
    def view(b, **k):
        while len(out) % 4: out.append(0)
        nb.append(dict(buffer=0, byteOffset=len(out), byteLength=len(b), **k)); out.extend(b); return len(nb) - 1
    def put(x, ct, norm=False, mm=False, stride=None, target=None):
        t = {1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4', 16: 'MAT4'}[x.shape[1]]; x = x.astype(CT[ct]); key = (ct, x.shape, x.tobytes(), stride)
        if key in memo: return memo[key]
        b = x.tobytes()
        if stride: pad = np.zeros((len(x), stride), 'u1'); w = x.shape[1] * x.itemsize; pad[:, :w] = np.frombuffer(b, 'u1').reshape(len(x), w); b = pad.tobytes()
        k = {}; 
        if stride: k['byteStride'] = stride
        if target: k['target'] = target
        a = dict(bufferView=view(b, **k), componentType=ct, count=len(x), type=t)
        if norm: a['normalized'] = True
        if mm: a['min'], a['max'] = x.min(0).tolist(), x.max(0).tolist()
        na.append(a); memo[key] = len(na) - 1; return memo[key]
    for m in j['meshes']:
        for p in m['primitives']:
            A = {}
            for k, i in p['attributes'].items():
                x = rd(i)
                if k == 'POSITION': A[k] = put(x, 5126, mm=True, target=34962)
                elif k == 'NORMAL': A[k] = put(np.round(x * 127), 5120, True, stride=4, target=34962)
                elif k.startswith('TEXCOORD'): A[k] = put(np.round(np.clip(x, 0, 1) * 65535), 5123, True, target=34962)
                elif k == 'JOINTS_0': A[k] = put(x, 5121, target=34962)
                elif k == 'WEIGHTS_0': w = np.round(x / x.sum(1, keepdims=True) * 255); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1); A[k] = put(w, 5121, True, target=34962)
                elif k == 'COLOR_0': f = x / (1 if j['accessors'][i]['componentType'] == 5126 else 65535); A[k] = put(np.round(np.clip(np.c_[f[:, :3], np.ones(len(f))], 0, 1) * 65535), 5123, True, target=34962)
            p['attributes'] = A; x = rd(p['indices']); p['indices'] = put(x, 5123 if x.max() < 65535 else 5125, target=34963)
    for s in j.get('skins', []): s['inverseBindMatrices'] = put(rd(s['inverseBindMatrices']), 5126)
    for a in j.get('animations', []):
        S, C = [], []
        for c in a['channels']:
            s = a['samplers'][c['sampler']]; path = c['target']['path']; t, x = rd(s['input']), rd(s['output']); nd = j['nodes'][c['target']['node']]
            if path == 'scale': continue
            rest = np.array(nd.get(path, [0, 0, 0, 1] if path == 'rotation' else [0, 0, 0]))
            if path == 'translation' and np.abs(x - rest).max() < 1e-4: continue
            if np.ptp(x, 0).max() < 1e-4: t, x = t[[0, -1]], x[[0, -1]]
            S.append(dict(input=put(t, 5126, mm=True), output=put(np.round(x * 32767), 5122, True) if path == 'rotation' else put(x, 5126), interpolation=s.get('interpolation', 'LINEAR'))); C.append(dict(sampler=len(S) - 1, target=c['target']))
        a['samplers'], a['channels'] = S, C
    for i in j['images']: v = bv[i['bufferView']]; i['bufferView'] = view(D[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
    while len(out) % 4: out.append(0)
    j['bufferViews'], j['accessors'], j['buffers'] = nb, na, [dict(byteLength=len(out))]
    for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted(set(j.get(k, [])) | {'KHR_mesh_quantization'})
    import os; mf = os.path.join(sys.argv[2], fn.split('/')[-1][:-4] + '_meta.json') if len(sys.argv) > 2 else ''
    if mf and os.path.exists(mf): j['asset']['extras'] = json.load(open(mf))                     # metros que avanza por ciclo de paso
    J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(fn, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(out)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(out), 0x004E4942) + out); print(fn.split('/')[-1], len(B) // 1024, '->', (28 + len(J) + len(out)) // 1024, 'KB')
if __name__ == '__main__': main(sys.argv[1])
