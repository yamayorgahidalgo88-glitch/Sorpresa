# Aligera un modelo 3D muy pesado SIN grietas: suelda los vértices repetidos antes. Uso: python3 -I reducir.py -- entrada.glb salida.glb CARAS
import bpy,sys
a=sys.argv[sys.argv.index('--')+1:]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a[0])
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; bpy.context.view_layer.objects.active=o; o.select_set(True)
import bmesh
b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b,verts=b.verts,dist=max(o.dimensions)*2e-6); b.to_mesh(o.data); b.free(); o.data.update()
if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
m=o.modifiers.new('d','DECIMATE'); m.ratio=int(a[2])/len(o.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
mt=o.data.materials[0]; nt=mt.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
im=b.inputs['Base Color'].links[0].from_node.image
for n in ('Metallic','Roughness','Normal'):
    for l in list(b.inputs[n].links): nt.links.remove(l)
b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=.85
im.scale(2048,2048); print('CARAS',len(o.data.polygons))
bpy.ops.export_scene.gltf(filepath=a[1],export_format='GLB',export_image_format='JPEG',export_jpeg_quality=92)
