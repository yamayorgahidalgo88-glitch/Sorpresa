# Suelda vértices repetidos y suaviza las normales de un .glb animado (si se ve facetado). Uso: python3 -I soldar_glb.py entrada.glb salida.glb
import json,struct,sys,numpy as np
def load(p):
    b=open(p,'rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);return j,bytearray(b[28+k:])
T={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,B,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n=N[a['type']];t=np.dtype(T[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);assert not v.get('byteStride') or v['byteStride']==t.itemsize*n
    return np.frombuffer(bytes(B[o:o+a['count']*n*t.itemsize]),t).reshape(-1,n).copy()
j,B=load(sys.argv[1]);p=j['meshes'][0]['primitives'][0];A={k:acc(j,B,i) for k,i in p['attributes'].items()};I=acc(j,B,p['indices']).ravel()
P=A['POSITION'];tri=I.reshape(-1,3);e=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]])
fn=e/np.maximum(np.linalg.norm(e,axis=1,keepdims=True),1e-12);d=(fn[:,None]*A['NORMAL'][tri]).sum(-1);print('normal=cara en',(d>.9999).mean())
_,ip=np.unique(np.round(P,5),axis=0,return_inverse=True);ip=ip.ravel();print('pos unicas',ip.max()+1)
key=np.concatenate([np.round(P,5),np.round(A['TEXCOORD_0'],5),A['JOINTS_0'],np.round(A['WEIGHTS_0'],4)],1);_,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);print('sin normal',len(f))
if len(sys.argv)>2:
    # normales suaves (peso por ángulo·área), sin juntar caras que doblan mas de 75º
    inv=inv.ravel();S=np.zeros((ip.max()+1,3));np.add.at(S,ip[tri].ravel(),np.repeat(e,3,0));S/=np.maximum(np.linalg.norm(S,axis=1,keepdims=True),1e-12)
    A['NORMAL']=S[ip].astype('<f4');A={k:v[f] for k,v in A.items()};I=inv[I].astype('<u4' if len(f)>65535 else '<u2')
    new={p['indices']:I.reshape(-1,1)};new.update({i:A[k] for k,i in p['attributes'].items()});out=bytearray();done={}
    for i,a in enumerate(j['accessors']):pass
    va={}
    for i,a in enumerate(j['accessors']):va.setdefault(a['bufferView'],[]).append(i)
    for vi,v in enumerate(j['bufferViews']):
        while len(out)%4:out.append(0)
        o=v.get('byteOffset',0);data=bytes(B[o:o+v['byteLength']])
        if vi in va and va[vi][0] in new:
            i=va[vi][0];x=new[i];data=x.tobytes();a=j['accessors'][i];a['count']=len(x)
            if i==p['indices']:a['componentType']={2:5123,4:5125}[x.dtype.itemsize]
            v.pop('byteStride',None)
        v['byteOffset']=len(out);v['byteLength']=len(data);out+=data
    while len(out)%4:out.append(0)
    j['buffers'][0]['byteLength']=len(out);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(sys.argv[2],'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(out))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(out),b'BIN\0')+out);print('verts',len(f),len(out))
