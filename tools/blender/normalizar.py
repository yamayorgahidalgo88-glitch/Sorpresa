# Normaliza un glb (alto 1, pies en 0, centrado) ANTES de piezas.py: si no, las medidas del rig caen desplazadas y el corte queda mal. Uso: python3 normalizar.py in.glb out.glb
import bpy,sys
from mathutils import Matrix,Vector
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); o=next(x for x in bpy.data.objects if x.type=='MESH'); o.data.transform(o.matrix_world); o.parent=None; o.matrix_world=Matrix()
P=[v.co for v in o.data.vertices]; lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]; k=1/(hi[2]-lo[2])
o.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
print('dim',k,lo,hi); bpy.ops.export_scene.gltf(filepath=sys.argv[2],export_format='GLB',export_image_format='AUTO',export_normals=False)
