import json,struct,io,numpy as np
from PIL import Image
T={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read();k=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+k]),b[28+k:]
def acc(j,B,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n=N[a['type']];t=np.dtype(T[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(B[o:o+a['count']*n*t.itemsize],t).reshape(-1,n).copy()
def leer(p):
    j,B=load(p);q=j['meshes'][0]['primitives'][0];A={k:acc(j,B,i) for k,i in q['attributes'].items()};I=acc(j,B,q['indices']).reshape(-1,3)
    v=j['bufferViews'][j['images'][0]['bufferView']];o=v.get('byteOffset',0);im=Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')
    nom=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']];return j,B,A,I,im,nom
def escribir(j,B,A,I,im,p):
    q=j['meshes'][0]['primitives'][0];new={q['indices']:I.reshape(-1,1).astype('<u4' if len(A['POSITION'])>65535 else '<u2')};new.update({i:A[k] for k,i in q['attributes'].items()})
    o=io.BytesIO();im.save(o,'JPEG',quality=92,subsampling=0);iv=j['images'][0]['bufferView'];va={};out=bytearray()
    for i,a in enumerate(j['accessors']):va.setdefault(a['bufferView'],[]).append(i)
    for vi,v in enumerate(j['bufferViews']):
        while len(out)%4:out.append(0)
        s=v.get('byteOffset',0);d=B[s:s+v['byteLength']]
        if vi==iv:d=o.getvalue()
        elif va[vi][0] in new:
            i=va[vi][0];x=new[i];a=j['accessors'][i];assert len(va[vi])==1;d=x.tobytes();a['count']=len(x)
            if i==q['indices']:a['componentType']={2:5123,4:5125}[x.dtype.itemsize]
            if i==q['attributes']['POSITION']:a['min']=x.min(0).tolist();a['max']=x.max(0).tolist()
        v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
    while len(out)%4:out.append(0)
    j['buffers'][0]['byteLength']=len(out);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(p,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(out))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(out),b'BIN\0')+out)
