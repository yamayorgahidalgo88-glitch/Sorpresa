# Retratos de Micho para los diálogos (gatito sin rayas y tigre): python3.11 circo_micho.py <pintura.webp> <salida> <px> <muestras> <giro>  y luego tools/circo_micho.py los recorta
import bpy,sys,math
from mathutils import Vector
sys.path.insert(0,'/home/user/Sorpresa/tools/blender')
tex,out,px,mu=sys.argv[1:5]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='/home/user/Sorpresa/bestiario/assets/models/barwinn_tigre.glb');o=[x for x in bpy.data.objects if x.type=='MESH'][0]
nt=o.data.materials[0].node_tree;t=[n for n in nt.nodes if n.type=='TEX_IMAGE'][0];t.image=bpy.data.images.load(tex);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
s=bpy.context.scene;w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75;s.world=w;l=bpy.data.lights.new('s','SUN');l.energy=1.6;l.color=(1,.95,.86);l.angle=.4;q=bpy.data.objects.new('s',l);q.rotation_euler=(.7,0,-.5);s.collection.objects.link(q)
for i,a in enumerate(map(float,sys.argv[5].split(','))):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1.55;k=bpy.data.objects.new('c',c);r=math.radians(a);e=math.radians(8);d=Vector((math.sin(r)*math.cos(e),-math.cos(r)*math.cos(e),math.sin(e)));k.location=Vector((0,0,.5))+d*8;k.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(k);s.camera=k
    s.render.engine='CYCLES';s.cycles.samples=int(mu);s.cycles.use_denoising=False;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=int(px);s.view_settings.view_transform='Standard';s.render.filepath=f'{out}_{i}.png';bpy.ops.render.render(write_still=True)
