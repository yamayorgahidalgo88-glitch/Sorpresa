# Suaviza el giro de unos huesos en las animaciones de un .glb ya montado. Uso: python3 suaviza.py modelo.glb factor hueso [hueso...]
import sys, json, struct, numpy as np
P_, k, bones = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
d = bytearray(open(P_, 'rb').read()); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); base = 28 + n
for an in j['animations']:
    for ch in an['channels']:
        nd = j['nodes'][ch['target']['node']]
        if ch['target']['path'] != 'rotation' or nd.get('name') not in bones: continue
        a = j['accessors'][an['samplers'][ch['sampler']]['output']]; bv = j['bufferViews'][a['bufferView']]
        Q = np.ndarray((a['count'], 4), np.float32, buffer=d, offset=base + bv.get('byteOffset', 0) + a.get('byteOffset', 0))
        r = np.array(nd.get('rotation', [0, 0, 0, 1]), np.float32); q = Q.copy(); q[(q @ r) < 0] *= -1
        q = r + (q - r) * k; Q[:] = q / np.linalg.norm(q, axis=1, keepdims=True)
open(P_, 'wb').write(d); print('suavizado', bones, k)
