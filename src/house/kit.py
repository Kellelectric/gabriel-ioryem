# Shared by the study cards: the helpers and materials of build.py without the house, plus turned parts, cables, print and a camera.
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build.py')).read(); exec(src[:src.index('# ================= the house')])
def fix(o):
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def turn(x, y, z, prof, mat, axis='x', n=64, ang=.6):
    """A turned part. prof: (distance along the axis, radius)."""
    v = []; f = []; m = len(prof)
    for a, r in prof:
        for i in range(n): t = i/n*math.tau; c, s = math.cos(t)*r, math.sin(t)*r; v.append(P(*((x+a, y+c, z+s) if axis == 'x' else (x+c, y+a, z+s) if axis == 'y' else (x+c, y+s, z+a))))
    for j in range(m-1):
        for i in range(n): f.append((j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i))
    f += [tuple(range(n)), tuple(range((m-1)*n, m*n))]; o = fix(mesh('turn', v, f, mat)); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=ang); return o
def curve(pts, k=14):  # smooth line through points
    Q = [Vector(p) for p in pts]; Q = [Q[0]*2-Q[1]]+Q+[Q[-1]*2-Q[-2]]; out = []
    for i in range(1, len(Q)-2):
        a, b, c, d = Q[i-1:i+3]
        for j in range(k): t = j/k; out.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return out+[tuple(Q[-2])]
cable = lambda pts, r, mat, k=14: tube(curve(pts, k), r, mat, 4)
def words(s, x, y, z, size, mat, face='z', align='CENTER', ry=0, bold=False):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = align; c.align_y = 'CENTER'; c.extrude = .0002; c.materials.append(mat); c.offset = size*.012 if bold else 0
    o = bpy.data.objects.new('t', c); o.location = P(x, y, z); o.rotation_euler = (math.pi/2, 0, {'z': 0, 'x': math.pi/2, '-x': -math.pi/2, '-z': math.pi}[face]+ry); col.objects.link(o); return o
def bolts(x, y, z, r, n, mat, axis='x', s=.012, h=.02):
    for i in range(n): t = (i+.5)/n*math.tau; c, q = math.cos(t)*r, math.sin(t)*r; cyl(*((x, y+c, z+q) if axis == 'x' else (x+c, y, z+q) if axis == 'y' else (x+c, y+q, z)), s, h, mat, 6, axis)
def floor(w, d, y, m, x=0, z=0): mesh('g', [P(x-w/2, y, z+d/2), P(x+w/2, y, z+d/2), P(x+w/2, y, z-d/2), P(x-w/2, y, z-d/2)], [(0, 1, 2, 3)], m)
def sky(hdr, s, az=0, tint=None):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); L = t.links.new; tc = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(az)); en = t.nodes.new('ShaderNodeTexEnvironment'); en.image = bpy.data.images.load(f'{HERE}/h/{hdr}.hdr'); bg = t.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value = s; o = t.nodes.new('ShaderNodeOutputWorld'); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], en.inputs[0]); q = en.outputs[0]
    if tint: m = t.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; L(q, m.inputs[6]); m.inputs[7].default_value = (*tint, 1); q = m.outputs[2]
    L(q, bg.inputs[0]); L(bg.outputs[0], o.inputs[0])
def camera(p, t, fov, fstop=None, focus=None):
    cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); S.collection.objects.link(co); S.camera = co; cd.sensor_fit = 'VERTICAL'; cd.angle = math.radians(fov); cd.clip_start = .02; cd.clip_end = 3000; co.location = P(*p); co.rotation_euler = (P(*t)-P(*p)).to_track_quat('-Z', 'Y').to_euler()
    if fstop: cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.focus_distance = (P(*(focus or t))-P(*p)).length
def shoot(out, scale, spp, W=1600, H=1300):
    V = S.view_layers[0]; r = S.render; r.engine = 'CYCLES'; r.resolution_x = W; r.resolution_y = H; r.resolution_percentage = round(scale*100); c = S.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.max_bounces = 9; c.diffuse_bounces = 5; c.glossy_bounces = 5; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 4; c.use_denoising = False; c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = True
    V.cycles.denoising_store_passes = True; V.use_pass_z = True
    if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; r.filepath = out; r.use_file_extension = False; bpy.ops.render.render(write_still=True); print('DONE', out)
