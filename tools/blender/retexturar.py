# Reduce un modelo enorme SIN romper su pintura: aligera la malla, le hace un mapa de textura nuevo y vuelve a pintar encima mirando el original.
# (Reducir a secas rompe los bordes del mapa: ojos cortados, manchas de otro color.) Uso: python3 -I retexturar.py original.glb salida.glb [caras=40000] [px=1024] (CAGE=.0025 si salen manchas de una pieza pegada encima)
import bpy, sys, bmesh, math, time
from mathutils import Vector
SRC, OUT = sys.argv[1:3]; NF = int(sys.argv[3]) if len(sys.argv) > 3 else 40000; PX = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC); s = bpy.context.scene
hi = max((x for x in bpy.data.objects if x.type == 'MESH'), key=lambda x: len(x.data.polygons)); bpy.context.view_layer.objects.active = hi
for o in bpy.data.objects: o.select_set(o == hi)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
import numpy as np
V = np.zeros(len(hi.data.vertices) * 3, np.float32); hi.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); lo, up = V.min(0), V.max(0)
V = (V - [(lo[0] + up[0]) / 2, (lo[1] + up[1]) / 2, lo[2]]) / (up[2] - lo[2]); hi.data.vertices.foreach_set('co', V.astype(np.float32).ravel()); hi.data.update()
low = hi.copy(); low.data = hi.data.copy(); s.collection.objects.link(low); bpy.ops.object.select_all(action='DESELECT'); low.select_set(True); bpy.context.view_layer.objects.active = low
bm = bmesh.new(); bm.from_mesh(low.data)
for l in list(bm.loops.layers.uv): bm.loops.layers.uv.remove(l)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(low.data); bm.free()
m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, NF / len(low.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
for p in low.data.polygons: p.use_smooth = True
low.data.attributes.remove(low.data.attributes['sharp_edge']) if 'sharp_edge' in low.data.attributes else 0
if low.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=3 / PX, margin_method='ADD' if 0 else 'SCALED'); bpy.ops.object.mode_set(mode='OBJECT'); print('N malla', len(low.data.polygons), round(time.time() - t0), 's')
im = bpy.data.images.new('color', PX, PX); mt = bpy.data.materials.new('syl'); mt.use_nodes = True; nt = mt.node_tree; tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = im; nt.nodes.active = tx
low.data.materials.clear(); low.data.materials.append(mt); 
for m in hi.data.materials:   # el original se mira a pelo: solo su color, sin luces
    t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); e = t.nodes.new('ShaderNodeEmission'); l = b.inputs['Base Color'].links
    if l: t.links.new(l[0].from_socket, e.inputs[0])
    t.links.new(e.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
s.render.engine = 'CYCLES'; s.cycles.samples = 4; s.view_settings.view_transform = 'Standard'; hi.select_set(True); low.select_set(True); bpy.context.view_layer.objects.active = low
bpy.ops.object.bake(type='EMIT', use_selected_to_active=True, cage_extrusion=float(__import__('os').environ.get('CAGE', '.006')), max_ray_distance=.02, margin=6); print('N pintado', round(time.time() - t0), 's')
b = nt.nodes['Principled BSDF']; nt.links.new(tx.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85; b.inputs['Metallic'].default_value = 0; im.pack()
bpy.data.objects.remove(hi); bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=92); print('N OK', round(time.time() - t0), 's')
