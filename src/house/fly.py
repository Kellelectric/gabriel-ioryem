# The flight between the chapters: python fly.py <tall|wide> <width> <samples> <outdir> <chapter:n:first-last> ...
# n in-between steps for that chapter; frames first..last of 1..n-1 are rendered. The camera follows the same path as assets/house.js.
import sys, os, math, json, time
fmt, width, spp, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; jobs = sys.argv[5:]
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(HERE+'/render.py').read(); os.makedirs(OUT, exist_ok=True)
import bpy, numpy as np; from mathutils import Vector
P = lambda x, y, z: Vector((x, -z, y)); a = src.index('VIEW={'); b = src.index('][ch]', a); exec(src[a:b]+']')   # VIEW and SKY, as in render.py
mix = lambda a, b, t: a+(b-a)*t
def cam(ch, t):
    v0, v1 = VIEW[fmt][ch], VIEW[fmt][ch+1]; s = math.sin(math.pi*t); p = [mix(q, r, t) for q, r in zip(v0[0], v1[0])]; p[1] += s*1.2
    if ch == 3: p[2] += s*26; p[1] += s*5
    if ch == 4: p[2] += s*16
    return p, [mix(q, r, t) for q, r in zip(v0[1], v1[1])], mix(v0[2], v1[2], t), [mix(q, r, t) for q, r in zip(v0[3], v1[3])]
bpy.ops.wm.open_mainfile(filepath=HERE+'/scene.blend'); S = bpy.context.scene; V = S.view_layers[0]
W, H = (1000, 1900) if fmt == 'tall' else (1720, 968); r = S.render; r.engine = 'CYCLES'; r.resolution_x = W; r.resolution_y = H; r.resolution_percentage = round(width/W*100); c = S.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 20; c.transmission_bounces = 5; c.sample_clamp_indirect = 3; c.use_denoising = False; c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = True; r.use_persistent_data = True; r.threads_mode = 'AUTO'
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); L = t.links.new; tc = t.nodes.new('ShaderNodeTexCoord'); add = t.nodes.new('ShaderNodeAddShader'); o = t.nodes.new('ShaderNodeOutputWorld'); L(add.outputs[0], o.inputs[0]); ends = []
for i in (0, 1):
    mp = t.nodes.new('ShaderNodeMapping'); en = t.nodes.new('ShaderNodeTexEnvironment'); m = t.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; bg = t.nodes.new('ShaderNodeBackground'); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], en.inputs[0]); L(en.outputs[0], m.inputs[6]); L(m.outputs[2], bg.inputs[0]); L(bg.outputs[0], add.inputs[i]); l = bpy.data.lights.new('sun', 'SUN'); ob = bpy.data.objects.new('sun', l); S.collection.objects.link(ob); ob.lightgroup = 'sky'; ends.append((mp, en, m, bg, ob))
w.lightgroup = 'sky'; w.cycles.sampling_method = 'AUTOMATIC'; turn = {}
def sky(slot, k):
    mp, en, m, bg, ob = ends[slot]; K = SKY[k]; im = bpy.data.images.load(f"{HERE}/h/{K['h']}.hdr", check_existing=True)
    if k not in turn:
        a = np.empty(im.size[0]*im.size[1]*4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[..., :3].sum(2); a = a[im.size[1]//2:][::4, ::8]; u = (np.argmax(a.sum(0))+.5)/a.shape[1]; x, z = K['az']; turn[k] = -(u-.5)*math.tau-math.atan2(-z, x)
    en.image = im; mp.inputs['Rotation'].default_value = (0, 0, turn[k]); m.inputs[7].default_value = (*K.get('tint', (1, 1, 1)), 1)
    d, e, kc = K.get('sun', ((0, 60, 10), 0, (1, 1, 1))); ob.data.color = kc; ob.data.angle = .012 if k == 5 else .02; ob.rotation_euler = P(*d).to_track_quat('Z', 'Y').to_euler(); return K['s'], e
for ob in list(bpy.data.objects):
    if ob.name.startswith(('bolt', 'flash')): bpy.data.objects.remove(ob)
GR = ['sky', 'street', 'own', 'rooms', 'gen']; [V.lightgroups.add(name=g) for g in GR]
for ob in bpy.data.objects:
    if ob.lightgroup and ob.lightgroup not in GR: ob.hide_render = ob.type == 'LIGHT'; ob.lightgroup = ''
V.use_pass_z = True; V.cycles.denoising_store_passes = True
cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); S.collection.objects.link(co); S.camera = co; cd.sensor_fit = 'VERTICAL'; cd.clip_end = 3000
if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'MULTI_LAYER_IMAGE'
r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; r.use_file_extension = False
for job in jobs:
    ch, n, rg = job.split(':'); ch, n = int(ch), int(n); lo, hi, st = (list(map(int, rg.split('-')))+[1])[:3]; (s0, e0), (s1, e1) = sky(0, ch), sky(1, ch+1)
    for i in range(lo, hi+1, st):
        out = f'{OUT}/{fmt}-{ch}-{i:02d}.exr'
        if os.path.exists(out) or os.path.exists(out.replace('.exr', '.done')): continue
        t_ = i/n; k = t_*t_*(3-2*t_); ends[0][3].inputs[1].default_value = s0*(1-k); ends[1][3].inputs[1].default_value = s1*k; ends[0][4].data.energy = e0*(1-k); ends[1][4].data.energy = e1*k
        wet = mix(SKY[ch].get('wet', .8 if ch < 5 else .3), SKY[ch+1].get('wet', .8 if ch+1 < 5 else .3), k)
        for m in bpy.data.materials:
            if m.node_tree and 'WET' in m.node_tree.nodes: m.node_tree.nodes['WET'].outputs[0].default_value = wet
        p, tg, f, sh = cam(ch, t_); cd.angle = math.radians(f); co.location = P(*p); co.rotation_euler = (P(*tg)-P(*p)).to_track_quat('-Z', 'Y').to_euler(); cd.shift_x = -sh[0]*W/H; cd.shift_y = sh[1]
        t0 = time.time(); r.filepath = out+'.part'; bpy.ops.render.render(write_still=True); os.rename(out+'.part', out); print('FRAME', ch, i, round(time.time()-t0), flush=True)
print('FLYDONE')
