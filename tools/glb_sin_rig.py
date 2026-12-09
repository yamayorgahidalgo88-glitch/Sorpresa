# Quita esqueleto y animaciones de un .glb (deja la malla en su pose de reposo) para volver a riggearla con animar.py.
# Uso: python3 tools/glb_sin_rig.py entrada.glb salida.glb
import sys, json, struct
d = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); rest = d[20 + n:]
j.pop('animations', None); j.pop('skins', None)
mesh_nodes = [i for i, nd in enumerate(j['nodes']) if 'mesh' in nd]
for nd in j['nodes']: nd.pop('skin', None)
for m in j['meshes']:
    for p in m['primitives']:
        for k in [k for k in p['attributes'] if k.startswith(('JOINTS', 'WEIGHTS'))]: del p['attributes'][k]
# escena: solo la malla, sin padres (su transformación de reposo ya va en los vértices al usar skin = identidad del nodo)
for nd in j['nodes']: nd.pop('children', None)
j['scenes'] = [{'nodes': mesh_nodes}]; j['scene'] = 0
for i in mesh_nodes:
    for k in ('translation', 'rotation', 'scale', 'matrix'): j['nodes'][i].pop(k, None)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
