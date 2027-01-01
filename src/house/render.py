# python render.py <chapter> <tall|wide> <scale> <samples>
import bpy, sys, os, math, numpy as np
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__)); fmt=sys.argv[2]; CARD={'home':(0,(5.5,1.8,11.5),(.6,3.55,2),54),'solar':(5,(2.7,10.5,4.9),(-3.4,8.3,-4.6),44),'gen':(3,(10.3,1.85,6.2),(9.55,1.45,-1.6),40),'strike':(4,(-17.5,2.2,24),(-5.6,9.2,3),58),'pit':(4,(-9.75,1.05,7.35),(-7.75,.7,4.9),52),'cctv':(2,(6.2,2.62,13.7),(5.0,2.86,12.1),31)}.get(sys.argv[1]); ch=CARD[0] if CARD else int(sys.argv[1]); scale=float(sys.argv[3]); spp=int(sys.argv[4])
P=lambda x,y,z: Vector((x,-z,y))
VIEW={'wide':[((23,6.4,33),(-1,6.0,-3),38,(.2,.02)),((40,27,58),(-4,3,-16),38,(.17,.02)),((12.5,4.6,21),(-1.2,4.4,0),40,(.2,.02)),((12.7,2.3,7.4),(9.4,1.95,-1.6),46,(.2,.02)),((-21,2.4,25),(-3.2,7.6,0),46,(.18,.02)),((18,14.5,26),(-1,7.6,-6),44,(.17,.04))],
 'tall':[((19,4.6,38),(-.9,5.6,0),54,(0,-.17)),((36,27,58),(1,3,-7),48,(0,-.17)),((9.5,4.0,27),(-1,4.7,0),50,(0,-.17)),((12.6,2.5,10.0),(9.75,2.15,-1.6),52,(0,-.17)),((-19,2.2,29),(-2.2,7.0,0),58,(0,-.15)),((18,18,36),(-1.2,6.2,-4),50,(0,-.15))]}
SKY=[dict(h='belfast_sunset_puresky',s=.13,az=(-60,-46)),dict(h='qwantani_moonrise_puresky',s=.05,az=(60,40),sun=((50,62,40),.10,(.62,.78,1))),dict(h='qwantani_moonrise_puresky',s=.034,az=(60,40),sun=((44,60,50),.09,(.62,.78,1))),dict(h='qwantani_moonrise_puresky',s=.034,az=(60,40),sun=((60,60,20),.09,(.62,.78,1))),dict(h='overcast_soil_puresky',s=.028,az=(30,50),tint=(.62,.8,1),wet=1),dict(h='kloppenheim_06_puresky',s=.24,az=(46,42),sun=((46,17,42),4.6,(1,.66,.38)))][ch]
bpy.ops.wm.open_mainfile(filepath=HERE+'/scene.blend'); S=bpy.context.scene; V=S.view_layers[0]
import math as _m; HERO=os.environ.get('HERO'); W,H=(2000,1000) if HERO else (1600,1300) if CARD else (1000,1900) if fmt=='tall' else (1720,968)
r=S.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; r.resolution_percentage=round(scale*100); c=S.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.015; c.max_bounces=9; c.diffuse_bounces=4; c.glossy_bounces=4; c.transparent_max_bounces=24; c.transmission_bounces=6; c.sample_clamp_indirect=4; c.sample_clamp_direct=0; c.use_denoising=False; c.caustics_reflective=c.caustics_refractive=False; c.use_light_tree=True; r.use_persistent_data=False; r.threads_mode='AUTO'
# world, turned so its brightest side is where the story needs it
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); L=t.links.new
im=bpy.data.images.load(f"{HERE}/h/{SKY['h']}.hdr"); a=np.empty(im.size[0]*im.size[1]*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(im.size[1],im.size[0],4)[...,:3].sum(2); a=a[im.size[1]//2:][::4,::8]; u=(np.argmax(a.sum(0))+.5)/a.shape[1]
src=-(u-.5)*math.tau; x,z=SKY['az']; dst=math.atan2(-z,x)
tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,src-dst); en=t.nodes.new('ShaderNodeTexEnvironment'); en.image=im; bg=t.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value=SKY['s']; o=t.nodes.new('ShaderNodeOutputWorld'); L(tc.outputs['Generated'],mp.inputs[0]); L(mp.outputs[0],en.inputs[0]); q=en.outputs[0]
if 'tint' in SKY: m=t.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='MULTIPLY'; m.inputs[0].default_value=1; L(q,m.inputs[6]); m.inputs[7].default_value=(*SKY['tint'],1); q=m.outputs[2]
L(q,bg.inputs[0]); L(bg.outputs[0],o.inputs[0]); w.lightgroup='sky'; w.cycles.sampling_method='AUTOMATIC'
if 'sun' in SKY: d,e,k=SKY['sun']; l=bpy.data.lights.new('sun','SUN'); l.energy=e; l.color=k; l.angle=.012 if ch==5 else .02; ob=bpy.data.objects.new('sun',l); S.collection.objects.link(ob); ob.rotation_euler=P(*d).to_track_quat('Z','Y').to_euler(); ob.lightgroup='sky'
for m in bpy.data.materials:
  if m.node_tree and 'WET' in m.node_tree.nodes: m.node_tree.nodes['WET'].outputs[0].default_value=SKY.get('wet',.8 if ch<5 else .3)
if ch!=4:
  for ob in list(bpy.data.objects):
    if ob.name.startswith(('bolt','flash')): bpy.data.objects.remove(ob)
# light groups
GR=['sky','street','own','rooms','gen','flash']
if ch!=3 and ch!=4: GR.remove('gen')
if ch!=4: GR.remove('flash')
for g in GR: V.lightgroups.add(name=g)
known=set(GR)
for ob in bpy.data.objects:
  if ob.lightgroup and ob.lightgroup not in known: ob.hide_render=ob.type=='LIGHT'; ob.lightgroup=''
if os.environ.get('PLAN'):  # the planner's house: the television has its own light, so it can be chosen apart from the lamps
  V.lightgroups.add(name='tv'); m=bpy.data.materials['tv']
  for ob in bpy.data.objects:
    if ob.type=='MESH' and any(s.material==m for s in ob.material_slots): ob.lightgroup='tv'
  l=bpy.data.lights.new('tvglow','AREA'); l.energy=70; l.color=(.42,.64,1); l.shape='RECTANGLE'; l.size=2.2; l.size_y=1.1; ob=bpy.data.objects.new('tvglow',l); ob.location=P(-3.6,2.02,-1.36); ob.rotation_euler=P(0,-.12,1).to_track_quat('-Z','Y').to_euler(); ob.lightgroup='tv'; ob.visible_camera=False; S.collection.objects.link(ob)
V.use_pass_z=True; V.use_pass_object_index=True; V.cycles.denoising_store_passes=True
p,tg,f,sh=(*CARD[1:],(float(HERO or 0),float(os.environ.get('UP','0')))) if CARD else VIEW[fmt][ch]; cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); S.collection.objects.link(co); S.camera=co; cd.sensor_fit='VERTICAL'; cd.angle=math.radians(f*float(os.environ.get('ZOOM','1'))); cd.clip_end=3000; co.location=P(*p); co.rotation_euler=(P(*tg)-P(*p)).to_track_quat('-Z','Y').to_euler()

if sys.argv[1]=='cctv':
  with bpy.data.libraries.load(HERE+'/a/security_camera_01/security_camera_01.blend') as (s_,d_): d_.objects=['security_camera_01']
  k=d_.objects[0]; S.collection.objects.link(k); k.matrix_world=__import__('mathutils').Matrix.Translation(P(5.0,2.55,12.1))@__import__('mathutils').Matrix.Rotation(math.radians(float(os.environ.get('ROT','60'))),4,'Z')@__import__('mathutils').Matrix.Scale(1.15,4)
  cd.dof.use_dof=True; cd.dof.aperture_fstop=1.6; cd.dof.focus_distance=(P(5.0,2.7,12.1)-P(*p)).length
  l=bpy.data.lights.new('key','AREA'); l.energy=14; l.size=.6; l.color=(1,.86,.7); o=bpy.data.objects.new('key',l); o.location=P(7.6,3.9,14.4); o.rotation_euler=(P(5,2.7,12.1)-o.location).to_track_quat('-Z','Y').to_euler(); o.lightgroup='own'; S.collection.objects.link(o)
mx=max(W,H)/H; cd.shift_x=-sh[0]*W/H; cd.shift_y=sh[1]
r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else None; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.image_settings.exr_codec='ZIP'
out=f"{HERE}/out/{'hero' if HERO else 'card'}-{sys.argv[1]}{os.environ.get('TAG','')}.exr" if CARD else f"{HERE}/out/{os.environ.get('PLAN') or ch}-{fmt}.exr"; r.filepath=out; r.use_file_extension=False; bpy.ops.render.render(write_still=True); print('DONE',out)
