# Builds the house and the street in Blender and saves scene.blend.
# Coordinates follow src/night.js: x right, y up, z towards the road. P() turns them into Blender's.
import bpy, math, random, os
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_homefile(use_empty=True)
S = bpy.context.scene
R = random.Random(20101)
P = lambda x, y, z: Vector((x, -z, y))
col = bpy.data.collections.new('built'); S.collection.children.link(col)
lib = bpy.data.collections.new('lib')

# ---------- materials ----------
def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); return m, t, b
def tex(name, base, size, tint=None, rough=None, bump=1.0, wet=0.0, spec=None, tintf=1.0, gain=1.0):
    m, t, b = nodes(name); L = t.links.new
    tc = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/size,)*3; L(tc.outputs['Object'], mp.inputs['Vector'])
    def img(s, cs):
        n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{HERE}/t/{base}_{s}.jpg', check_existing=True); n.image.colorspace_settings.name = cs; n.projection = 'BOX'; n.projection_blend = .15; L(mp.outputs['Vector'], n.inputs['Vector']); return n
    d = img('diff', 'sRGB'); out = d.outputs['Color']
    if gain != 1 or tint:
        hs = t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .25 if tint else 1; hs.inputs['Value'].default_value = gain; L(out, hs.inputs['Color']); out = hs.outputs['Color']
    if tint:
        mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = tintf; L(out, mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); out = mx.outputs[2]
    # slow stains, so no wall is one flat colour
    no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .55; no.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], no.inputs['Vector'])
    rp = t.nodes.new('ShaderNodeMapRange'); rp.inputs['From Min'].default_value = .3; rp.inputs['From Max'].default_value = .7; rp.inputs['To Min'].default_value = .84; rp.inputs['To Max'].default_value = 1.04; L(no.outputs['Fac'], rp.inputs['Value'])
    sc = t.nodes.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; L(out, sc.inputs[0]); L(rp.outputs[0], sc.inputs['Scale']); L(sc.outputs[0], b.inputs['Base Color'])
    rg = img('rough', 'Non-Color'); r = rg.outputs['Color']
    if rough is not None:
        ma = t.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY'; ma.inputs[1].default_value = rough; L(r, ma.inputs[0]); r = ma.outputs[0]
    if wet:  # puddles: the driver is the scene property "wet"
        w = t.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = .28; w.inputs['Detail'].default_value = 5; L(tc.outputs['Object'], w.inputs['Vector'])
        wr = t.nodes.new('ShaderNodeMapRange'); wr.inputs['From Min'].default_value = .42; wr.inputs['From Max'].default_value = .62; L(w.outputs['Fac'], wr.inputs['Value'])
        v = t.nodes.new('ShaderNodeValue'); v.name = 'WET'; v.outputs[0].default_value = 0
        k = t.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L(wr.outputs[0], k.inputs[0]); L(v.outputs[0], k.inputs[1])
        mr = t.nodes.new('ShaderNodeMix'); L(k.outputs[0], mr.inputs[0]); L(r, mr.inputs[2]); mr.inputs[3].default_value = .06; r = mr.outputs[0]
    L(r, b.inputs['Roughness'])
    nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump * .35
    bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = min(1, .6 * bump); bp.inputs['Distance'].default_value = .02 * size * .5; L(img('disp', 'Non-Color').outputs['Color'], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    if spec is not None: b.inputs['Specular IOR Level'].default_value = spec
    return m
def plain(name, c, rough=.5, metal=0, coat=0, trans=0):
    m, t, b = nodes(name); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Transmission Weight'].default_value = trans; return m
def emit(name, c, s):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = s; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o.inputs[0]); return m
def glassmat():  # thin architectural glass: straight-through light, real reflections
    m = bpy.data.materials.new('glass'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new
    tr = t.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.93, .95, .94, 1); gl = t.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .015; fr = t.nodes.new('ShaderNodeFresnel'); ge = t.nodes.new('ShaderNodeNewGeometry'); io = t.nodes.new('ShaderNodeMix'); io.inputs[2].default_value = 1.5; io.inputs[3].default_value = 1/1.5; L(ge.outputs['Backfacing'], io.inputs[0]); L(io.outputs[0], fr.inputs[0])
    ma = t.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY'; ma.inputs[1].default_value = 1.6; L(fr.outputs[0], ma.inputs[0]); mx = t.nodes.new('ShaderNodeMixShader'); L(ma.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); o = t.nodes.new('ShaderNodeOutputMaterial'); L(mx.outputs[0], o.inputs[0]); return m
def clothmat(name, c):
    m, t, b = nodes(name); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .95; b.inputs['Sheen Weight'].default_value = .3; b.inputs['Subsurface Weight'].default_value = 0
    tl = t.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value = (*c, 1); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .4; o = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(tl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0]); return m
def leafmat(name, c):
    m = clothmat(name, c); b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .45; b.inputs['Sheen Weight'].default_value = 0; return m

WHITE = tex('white', 'plastered_wall_04', 3, tint=(1, .955, .88), rough=1.1, bump=.8, gain=1.55)
CREAM = tex('cream', 'painted_plaster_wall', 3, tint=(1, .92, .78), bump=1, gain=1.35)
SLAB = tex('slab', 'plastered_wall_04', 4, tint=(1, .98, .94), bump=.4, gain=1.7)
STONE = tex('stone', 'stacked_stone_wall', 2.4, tint=(.62, .62, .66), bump=1.6, gain=.75)
PAVE = tex('pave', 'concrete_pavers_02', 2.2, tint=(.98, .93, .86), bump=1.3, wet=1, gain=1.25)
ROAD = tex('road', 'asphalt_02', 4, bump=1, wet=1, gain=.9)
SOIL = tex('soil', 'red_laterite_soil_stones', 3, bump=1.2, gain=.9)
LAWN = tex('lawn', 'leafy_grass', 2, tint=(.34, .62, .16), bump=1, gain=.8)
WOOD = tex('wood', 'oak_wood_planks', 2, bump=.6, gain=.62, rough=.8)
FLOOR = tex('floor', 'granite_tile', 2.4, tint=(1, .96, .9), rough=.35, bump=.2, gain=1.5)
KERB = tex('kerb', 'concrete_wall_006', 3, gain=1.4)
TILE = tex('tile', 'clay_roof_tiles_02', 2.6, bump=2, gain=.8); GTILE = tex('gtile', 'grey_roof_tiles_02', 2.6, bump=2, gain=.8)
INNER = plain('inner', (.86, .79, .68), .85); CEIL = plain('ceil', (.93, .91, .87), .9)
DARK = plain('dark', (.018, .02, .022), .38, .6); STEEL = plain('steel', (.55, .56, .57), .28, 1); GLASS = glassmat(); BLACK = plain('black', (.012, .012, .013), .5)
CURT = clothmat('curtain', (.82, .74, .62)); CURT2 = clothmat('curtain2', (.55, .5, .42)); GREY = plain('greycloth', (.2, .21, .22), .95); TEAL = plain('teal', (.04, .13, .12), .9); RUG = plain('rug', (.5, .42, .32), 1)
YEL = plain('yellow', (.78, .42, .012), .33, 0, .5); PV = plain('pv', (.006, .012, .035), .08, .2, 1); ALU = plain('alu', (.62, .64, .66), .35, 1); PLASTIC = plain('plastic', (.8, .81, .8), .35, 0, .2); TANK = plain('tank', (.015, .016, .02), .45); COPPER = plain('copper', (.72, .36, .18), .35, 1); GALV = plain('galv', (.42, .43, .44), .5, .85)

# ---------- shapes ----------
def mesh(name, v, f, mat, smooth=False, bevel=0, group=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.update(); me.validate(); o = bpy.data.objects.new(name, me); me.materials.append(mat); col.objects.link(o)
    if smooth: me.shade_smooth()
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'; b.harden_normals = False; me.shade_smooth(); o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o
F6 = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
def box(x, y, z, w, h, d, mat, bevel=.012, ry=0, rx=0, rz=0):
    M = Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(rz, 3, 'Z'); v = []
    for i in (-.5, .5):
        for j in (-.5, .5):
            for k in (-.5, .5): q = M @ Vector((i*w, j*h, k*d)); v.append(P(x+q.x, y+q.y, z+q.z))
    o = mesh('box', v, F6, mat, bevel=min(bevel, w*.3, h*.3, d*.3))
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def cyl(x, y, z, r, h, mat, n=24, axis='y', r2=None):
    v = []; f = []; r2 = r if r2 is None else r2
    for s, rr in ((-.5, r), (.5, r2)):
        for i in range(n):
            a = i/n*math.tau; c, q = math.cos(a)*rr, math.sin(a)*rr; p = (x+c, y+s*h, z+q) if axis == 'y' else (x+s*h, y+c, z+q) if axis == 'x' else (x+c, y+q, z+s*h); v.append(P(*p))
    f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)] + [tuple(range(n)), tuple(range(n, 2*n))]
    o = mesh('cyl', v, f, mat); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_auto_smooth(angle=.7) if hasattr(o.data, 'shade_auto_smooth') else o.data.set_sharp_from_angle(angle=.7) or o.data.shade_smooth(); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.7); return o
def tube(pts, r, mat, res=6):
    c = bpy.data.curves.new('tube', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*P(*p), 1)
    c.materials.append(mat); o = bpy.data.objects.new('tube', c); col.objects.link(o); return o
def wall(side, at, a0, a1, y0, y1, th, mat, holes, inner=INNER):
    """A wall with real openings. side 'z' faces the road at z=at, 'x' faces sideways at x=at. holes: (a, y, w, h) centres."""
    xs = sorted({a0, a1, *[h[0]-h[2]/2 for h in holes], *[h[0]+h[2]/2 for h in holes]}); ys = sorted({y0, y1, *[h[1]-h[3]/2 for h in holes], *[h[1]+h[3]/2 for h in holes]})
    s = 1 if th > 0 else -1; T = abs(th)
    for i in range(len(xs)-1):
        run = None
        for j in range(len(ys)):
            solid = j < len(ys)-1 and not any(abs((xs[i]+xs[i+1])/2-h[0]) < h[2]/2 and abs((ys[j]+ys[j+1])/2-h[1]) < h[3]/2 for h in holes)
            if solid and run is None: run = ys[j]
            if not solid and run is not None:
                a, w, y, h = (xs[i]+xs[i+1])/2, xs[i+1]-xs[i], (run+ys[j])/2, ys[j]-run; run = None
                for off, t, m in ((T*.3, T*.6, mat), (T*.8, T*.4, inner)):
                    box(a, y, at-s*off, w, h, t, m, 0) if side == 'z' else box(at-s*off, y, a, t, h, w, m, 0)
    for h in holes: window(side, at-s*T*.35, *h, s, frame=len(h) < 5)
def window(side, at, a, y, w, h, *rest, frame=True):
    s = rest[-1]; fr = .055; put = (lambda u, v, ww, hh, d, m, o=0: box(a+u, y+v, at+o*s, ww, hh, d, m, .004)) if side == 'z' else (lambda u, v, ww, hh, d, m, o=0: box(at+o*s, y+v, a+u, d, hh, ww, m, .004))
    if len(rest) > 1: return
    put(0, 0, w, h, .012, GLASS); n = max(2, round(w/1.25))
    for v in (-h/2+fr/2, h/2-fr/2): put(0, v, w, fr, .1, DARK)
    for i in range(n+1): u = -w/2+fr/2+(w-fr)*i/n; put(u, 0, fr, h, .1 if i in (0, n) else .075, DARK)
    put(0, -h/2-.03, w+.16, .06, .34, SLAB, .12)
def curtain(x, y0, y1, z, w, mat, along='x', amp=.055, n=None):
    n = n or int(w*46); v = []; f = []
    for i in range(n+1):
        u = i/n; q = (math.sin(u*w*15)+.35*math.sin(u*w*37+1))*amp
        for k, y in enumerate((y0, (y0+y1)/2, y1)): s = (1.15, 1, .75)[k]; v.append(P(x-w/2+u*w, y, z+q*s) if along == 'x' else P(z+q*s, y, x-w/2+u*w))
    for i in range(n):
        for k in (0, 1): f.append((i*3+k, i*3+3+k, i*3+4+k, i*3+1+k))
    return mesh('curtain', v, f, mat, True)
# ---------- lights ----------
WARM = (1, .60, .27); NEUT = (1, .68, .38)
def light(kind, x, y, z, power, group, color=WARM, size=.2, to=None, spread=None, sy=None):
    l = bpy.data.lights.new('L', kind); l.energy = power; l.color = color; o = bpy.data.objects.new('L', l); o.location = P(x, y, z); o.lightgroup = group
    if kind == 'AREA': l.size = size; l.shape = 'RECTANGLE' if sy else 'DISK'; l.size_y = sy or size; o.visible_camera = False
    elif kind != 'SUN': l.shadow_soft_size = size
    if kind == 'SPOT': l.spot_size = spread or 1.6; l.spot_blend = .6
    if to: o.rotation_euler = (P(*to)-o.location).to_track_quat('-Z', 'Y').to_euler()
    col.objects.link(o); return o
def down(x, y, z, power, group, color=WARM):
    d = cyl(x, y-.004, z, .055, .012, EM[group]); d.lightgroup = group; cyl(x, y, z, .075, .01, ALU); light('SPOT', x, y-.03, z, power, group, color, .05, (x, y-1, z), 2.1)
EM = {g: emit('em_'+g, WARM, 26) for g in ('own', 'rooms', 'street')}

# ---------- imported things ----------
CACHE = {}
def load(name):
    if name in CACHE: return CACHE[name]
    with bpy.data.libraries.load(f'{HERE}/a/{name}/{name}.blend') as (s, d): d.objects = list(s.objects)
    r = {o.name.split('.')[0]: o for o in d.objects if o and o.type == 'MESH'}; CACHE[name] = r; return r
def put(o, x, y, z, s=1, ry=0, idx=0, keep=False):
    n = bpy.data.objects.new(o.name, o.data); n.pass_index = idx
    for m in o.modifiers:
        if m.type not in ('NODES',): pass
    base = Vector(o.location) if keep else Vector((0, 0, 0)); rot = Matrix.Rotation(ry, 4, 'Z'); n.matrix_world = Matrix.Translation(P(x, y, z)) @ rot @ Matrix.Scale(s, 4) @ Matrix.Translation(base) @ (o.matrix_basis.to_3x3().to_4x4() if keep else Matrix.Identity(4)); col.objects.link(n); return n
def model(name, x, y, z, s=1, ry=0, parts=None, idx=0, keep=True):
    return [put(o, x, y, z, s, ry, idx, keep) for k, o in load(name).items() if parts is None or k in parts]

# ================= the house =================
box(0, .06, 0, 27, .12, 24, PAVE, 0)
def greener(o):
    for m in o.data.materials:
        t = m.node_tree
        if t.get('done'): continue
        t['done'] = 1; g = next(n for n in t.nodes if n.type == 'GROUP'); i = next(k for k in g.inputs if k.type == 'RGBA' and k.links); src = i.links[0].from_socket
        h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value = .535; h.inputs['Saturation'].default_value = 1.15; h.inputs['Value'].default_value = 1.7; t.links.new(src, h.inputs['Color']); t.links.new(h.outputs[0], i)
def lawn(x, z, w, d):
    box(x, .15, z, w, .1, d, LAWN, 0)
    for a, b, c, e in ((x, z-d/2, w+.2, .12), (x, z+d/2, w+.2, .12), (x-w/2, z, .12, d), (x+w/2, z, .12, d)): box(a, .16, b, c, .2, e, KERB, .02)
    g = [o for k, o in load('grass_medium_01').items() if 'LOD1' in k and 'geonodes' not in k and any(q in k for q in ('large', 'mid', 'small'))]
    [greener(o) for o in g]
    for _ in range(int(w*d*62)): put(R.choice(g), x+R.uniform(-.48, .48)*w, .19, z+R.uniform(-.48, .48)*d, R.uniform(.55, .95), R.uniform(0, 6.3), 1)
lawn(-5.5, 8.4, 10.6, 5.6); lawn(10.6, 8.6, 4.6, 5.2)
G, U = 3.72, 7.3
box(0, .18, -1, 15.2, .2, 11.2, SLAB); box(0, .29, -1, 14.8, .02, 10.8, FLOOR, 0)
DW = lambda a, y, w, h: (a, y, w, h)
wall('z', 4.5, -7.5, 7.5, .28, 3.56, .3, WHITE, [DW(-4.8, 1.92, 4.6, 2.9), DW(-.1, 1.92, 3.6, 2.9), (2.95, 1.58, 1.5, 2.6, 'door'), DW(6.2, 2.1, 1.9, 2.1)])
wall('x', 7.5, -6.5, 4.5, .28, 3.56, .3, WHITE, [DW(1.4, 2.2, 3, 2), DW(-4.2, 2.2, 2.2, 1.6)])
wall('x', -7.5, -6.5, 4.5, .28, 3.56, -.3, WHITE, []); wall('z', -6.5, -7.5, 7.5, .28, 3.56, -.3, WHITE, [])
box(0, 3.5, -1, 14.6, .04, 10.6, CEIL, 0)
box(0, G, -.3, 16.6, .32, 13.3, SLAB, .02); box(-1.2, G+.18, -.7, 12.2, .03, 10.4, FLOOR, 0)
wall('z', 4.5, -7.5, 5.1, 3.88, 7.15, .3, WHITE, [DW(-6, 5.45, 2.4, 2.7), DW(-2.5, 5.45, 3.4, 2.7), DW(1.9, 5.45, 3.6, 2.7)])
wall('x', -7.5, -6.5, 4.5, 3.88, 7.15, -.3, WHITE, [DW(1, 5.5, 3.4, 2), DW(-3.6, 5.5, 2.6, 2)]); wall('x', 5.1, -6.5, 4.5, 3.88, 7.15, .3, WHITE, []); wall('z', -6.5, -7.5, 5.1, 3.88, 7.15, -.3, WHITE, [])
box(-1.2, 7.1, -1, 12.2, .04, 10.6, CEIL, 0)
box(-1.2, U+.02, -.5, 14.8, .3, 13.2, SLAB, .02); box(-1.2, U+.2, -.5, 14.9, .1, 13.3, DARK, .01)
for a, b, c, d in ((-1.2, 5.6, 13, .2), (-1.2, -6.6, 13, .2), (-7.6, -.5, .2, 12), (5.2, -.5, .2, 12)): box(a, U+.42, b, c, .5, d, WHITE, .01)
box(4.75, 5.3, 1.4, 1.15, 9.2, 7.2, STONE, .01)                              # stone fin
box(4.75, 9.93, 1.4, 1.3, .1, 7.35, DARK)
wall('z', -1.4, 5.1, 8.1, 3.88, 9.8, .3, WHITE, [DW(6.6, 7.4, 1.6, 3)]); wall('x', 8.1, -5.8, -1.4, 3.88, 9.8, .3, WHITE, [DW(-3.6, 7.2, 1.2, 3.6)]); wall('z', -5.8, 5.1, 8.1, 3.88, 9.8, -.3, WHITE, []); box(6.6, 9.9, -3.6, 3.5, .22, 4.9, SLAB, .02)
cyl(6.6, 10.98, -3.6, .95, 1.8, TANK, 40); cyl(6.6, 11.95, -3.6, .95, .16, TANK, 40, r2=.35)
for i in range(6): cyl(6.6, 10.3+i*.27, -3.6, .975, .05, TANK, 40)
for i in range(13): box(-7.35+i*.2, 5.5, 4.72, .06, 3.2, .2, WOOD, .006)       # timber screen, left of the bedroom window
# front door, step, canopy light
box(2.95, 1.58, 4.36, 1.42, 2.56, .07, WOOD, .01); tube([(2.45, .9, 4.46), (2.45, 2.2, 4.46)], .018, STEEL); [box(2.95+s*.735, 1.58, 4.4, .06, 2.62, .16, DARK, .005) for s in (-1, 1)]
box(2.95, .2, 5.6, 3, .24, 2.1, SLAB, .02); box(2.95, .1, 6.8, 3.4, .1, .5, SLAB, .02)
# glass balustrade
for i in range(6): box(-7.2+i*2.42+1.1, 4.42, 6.12, 2.3, .98, .014, GLASS, 0)
for i in range(7): box(-7.3+i*2.42, 4.4, 6.12, .05, 1.08, .05, STEEL, .005)
tube([(-7.35, 4.96, 6.12), (4.1, 4.96, 6.12)], .026, STEEL); [box(s, 4.42, 5.3, .014, .98, 1.6, GLASS, 0) for s in (-7.32,)]
# rooms
def room(x0, x1, y0, y1, z0, group, power, pend=True, n=3):
    cx = (x0+x1)/2; w = x1-x0
    for i in range(n):
        for z in (z0-1, z0-3): down(x0+w*(i+.5)/n, y1, z, power*.16, group)
    light('AREA', cx, y1-.06, z0-2.2, power, group, NEUT, w*.6, (cx, 0, z0-2.2), sy=2.4)
for x, y0, y1, d in ((2.05, .28, 3.5, 5.2), (-7.2, .28, 3.5, 10.6)): box(x, (y0+y1)/2, 4.2-d/2, .12, y1-y0, d, INNER, 0)
box(-2.6, 1.9, -1.6, 9.2, 3.3, .12, INNER, 0); box(4.9, 1.9, -1.2, 5.4, 3.3, .12, INNER, 0)
box(-4.55, 5.5, 1.4, .12, 3.3, 5.6, INNER, 0); box(-.35, 5.5, 1.4, .12, 3.3, 5.6, INNER, 0); box(-1.2, 5.5, -1.4, 12.2, 3.3, .12, INNER, 0)
room(-7, 2, .3, 3.48, 4.2, 'own', 150, n=5); room(2.1, 7.2, .3, 3.48, 4.2, 'rooms', 60, n=2)
room(-.3, 5, 3.9, 7.08, 4.2, 'own', 62, n=2); room(-4.5, -.4, 3.9, 7.08, 4.2, 'rooms', 62, n=2); room(-7.2, -4.6, 3.9, 7.08, 4.2, 'rooms', 40, n=1)
light('POINT', 6.6, 8.9, -3.4, 46, 'own', WARM, .3); light('AREA', 5.5, 3.3, -4, 50, 'rooms', NEUT, 2, (5.5, 0, -4)); light('AREA', -6, 6.9, -3.6, 40, 'rooms', NEUT, 1.6, (-6, 0, -3.6))
# living room
model('sofa_02', -4.9, .3, .4, 1.25, 0);
box(-1.3, .52, 1.0, .9, .42, 2.6, GREY, .09); box(-.93, .85, 1.0, .24, .75, 2.6, GREY, .09); [box(-1.35, .8, 1+q, .72, .2, .8, GREY, .07) for q in (-.85, 0, .85)]
box(-3.4, .31, 1.4, 4.2, .02, 3, RUG, .005); model('modern_coffee_table_01', -3.5, .32, 1.7, 1.2, 0); model('mid_century_lounge_chair', -6.3, .3, 2.6, 1, 2.2)
box(-3.6, 2.02, -1.48, 2.5, 1.35, .07, BLACK, .01); tv = box(-3.6, 2.02, -1.43, 2.4, 1.26, .01, emit('tv', (.3, .5, .72), .55), 0); tv.lightgroup = 'own'; model('modern_wooden_cabinet', -3.6, .3, -1.15, 1.1, 0)
model('potted_plant_02', -7, .3, 3.5, 1.5, 0, idx=0); model('potted_plant_01', 1.5, .3, 3.4, 1.5, 0)
model('dining_table', .55, .3, .3, 1, 1.57, parts=('dining_table',)); [model('dining_chair_02', .55+a, .3, .3+b, 1, r) for a, b, r in ((-.85, -.5, 1.57), (-.85, .5, 1.57), (.85, -.5, -1.57), (.85, .5, -1.57))]
for x, y, z, g in ((.55, 2.55, .3, 'own'), (3.6, 6.1, 1.6, 'own'), (-2.4, 6.1, 1.6, 'rooms')):
    tube([(x, y, z), (x, y+1, z)], .006, BLACK); cyl(x, y-.12, z, .24, .26, clothmat('shade', (.9, .8, .62)), 32, r2=.17); light('POINT', x, y-.14, z, 26, g, WARM, .07)
for x, z, w, h, c in ((-6, -1.52, 1, .7, TEAL), (.2, -1.52, 1.2, .8, STEEL), (3.4, -1.12, .9, 1.2, TEAL)): box(x, 2.1, z, w, h, .04, c, .005)
# bedrooms
for x, g in ((2.6, 'own'), (-2.5, 'rooms')):
    box(x, 4.2, .5, 1.9, .4, 2.1, WOOD, .02); box(x, 4.5, .55, 1.84, .26, 2, PLASTIC, .09); box(x, 4.66, .95, 1.9, .12, 1.3, TEAL if g == 'own' else GREY, .05); box(x, 4.95, -.65, 2.1, 1.3, .12, GREY, .05)
    for s in (-1, 1): box(x+s*.45, 4.76, -.3, .7, .18, .42, CEIL, .07); box(x+s*1.3, 4.2, -.4, .48, .5, .42, WOOD, .01); cyl(x+s*1.3, 4.72, -.4, .13, .22, clothmat('shade2', (.95, .82, .6)), 24, r2=.09); light('POINT', x+s*1.3, 4.7, -.4, 9, g, WARM, .05)
for x, w, y0, y1, m in ((-6.75, .8, .32, 3.4, CURT), (-2.85, .75, .32, 3.4, CURT), (1.35, .75, .32, 3.4, CURT), (-3.85, .6, 3.95, 6.95, CURT), (-1.15, .6, 3.95, 6.95, CURT), (.45, .7, 3.95, 6.95, CURT2), (3.35, .7, 3.95, 6.95, CURT2), (-6.8, .7, 3.95, 6.95, CURT), (-5.2, .6, 3.95, 6.95, CURT), (5.5, .5, .5, 3.4, CURT), (6.95, .5, .5, 3.4, CURT)): curtain(x, y0, y1, 4.0, w, m)
for z, w in ((2.7, .5), (.1, .5)): curtain(z, .9, 3.4, 7.1, w, CURT, 'z')
# outside lights: soffits, wall washers, path
for x in (-6.4, -4.8, -3.2, -1, .8): down(x, 3.555, 5.3, 34, 'own')
for x in (2.95, 6.2): down(x, 3.555, 5.3, 40, 'own')
for x in (-6, -3.6, -1.2, 1.2, 3.2): down(x, 7.165, 5.2, 24, 'own')
for x, z in ((-10.3, 2.2), (-10.3, -.6), (-10.3, -3)): down(x, 3.225, z, 46, 'own', NEUT)
def updown(x, y, z, nx, nz):
    box(x+nx*.06, y, z+nz*.06, .1, .26, .1, DARK, .01)
    for s in (1, -1): light('SPOT', x+nx*.09, y+s*.15, z+nz*.09, 16, 'own', WARM, .03, (x+nx*.18, y+s*2, z+nz*.18), 1.5)
updown(4.75, 2.6, 5.0, 0, 1); updown(4.75, 6.4, 5.0, 0, 1); updown(7.52, 2.7, -.8, 1, 0); updown(7.52, 2.7, 3.7, 1, 0)
def bollard(x, z, y=.2):
    cyl(x, y+.24, z, .045, .48, DARK, 20); e = cyl(x, y+.44, z, .047, .05, EM['own'], 20); e.lightgroup = 'own'; cyl(x, y+.49, z, .06, .03, DARK, 20); light('POINT', x, y+.4, z, 5, 'own', WARM, .05)
for x, z in ((.6, 6.4), (.6, 8.4), (.6, 10.3), (7.9, 6.9), (7.9, 9.4)): bollard(x, z)
for x, z in ((-5.4, 9.6), (-9.6, 8.6)): light('SPOT', x+.5, .3, z+.8, 90, 'own', WARM, .06, (x, 4.5, z), 1.1)
# solar on the roof
for r in range(3):
    for c in range(5):
        x, z = -5.7+c*2.15, -4.4+r*2.7; a = .24
        box(x, 8.4, z, 2.06, .045, 2.3, ALU, .004, rx=a); box(x, 8.4+.026, z, 2.0, .01, 2.24, PV, 0, rx=a)
        for i in range(1, 6): box(x-1+i*2/6, 8.4+.032, z, .006, .002, 2.22, ALU, 0, rx=a)
        for j in range(-4, 5): box(x, 8.4+.032-j*.25*math.sin(a), z+j*.25*math.cos(a), 2.0, .002, .005, ALU, 0, rx=a)
        for q in (-.8, .8): box(x+q, 7.98, z-.85, .04, .95, .04, ALU, .003); box(x+q, 7.7, z+.85, .04, .4, .04, ALU, .003)
# carport, battery wall
box(-10.4, 3.35, -1, 5.5, .24, 8.2, SLAB, .02); box(-13, 1.7, -1, .24, 3.2, 8, CREAM, 0); box(-10.4, 1.7, -4.9, 5.4, 3.2, .24, CREAM, 0); box(-7.95, 1.7, 2.8, .2, 3.2, .2, DARK)
LED = emit('led', (.25, 1, .55), 9)
for i in range(3): box(-12.72, 1.65, -3.7+i*1.05, .3, 1.7, .86, PLASTIC, .04); e = box(-12.565, 2.2, -3.7+i*1.05, .01, .035, .34, LED, 0); e.lightgroup = 'own'; box(-12.567, 1.25, -3.7+i*1.05, .006, .5, .6, GALV, .003)
box(-12.74, 1.95, -.35, .26, 1.05, .72, PLASTIC, .04); e = box(-12.605, 2.2, -.35, .01, .2, .34, emit('lcd', (.3, .7, .75), 2), 0); e.lightgroup = 'own'; box(-12.82, 2.86, -2.02, .1, .1, 4.1, GALV)
[box(-12.82, 2.66, z, .08, .34, .08, GALV) for z in (-3.7, -2.65, -1.6, -.35)]
model('covered_car', -10.3, .12, -.2, 1, 0)
# generator: a canopy set with doors, louvres and a control window
gx, gz, g0 = 10.6, -1.5, .42
box(gx, .3, gz, 3.5, .26, 5.8, KERB, .02); box(gx, g0+.13, gz, 1.96, .24, 4.1, BLACK, .02); [box(gx+s*.99, g0+.13, gz+q, .02, .13, .5, DARK, 0) for s in (-1, 1) for q in (-1, 1)]
box(gx, g0+1.14, gz, 1.9, 1.76, 4.0, YEL, .06); box(gx, g0+2.05, gz, 1.98, .08, 4.08, BLACK, .03)
for q in (-1.34, 0, 1.34):                                                      # three doors on the side you see
    X = gx+.955
    box(X, g0+1.1, gz+q, .025, 1.5, 1.2, YEL, .012)
    for y in (.55, 1.65): cyl(X+.02, g0+y, gz+q-.57, .022, .1, BLACK, 12)
    box(X+.02, g0+1.12, gz+q+.47, .03, .2, .09, BLACK, .01)
def louvre(face, a, y, w, h, n):
    for i in range(n):
        yy = y-h/2+h*(i+.5)/n
        if face == 'x': box(gx+.975, yy, a, .05, .02, w, YEL, .003, rz=-.6)
        else: box(a, yy, gz+2.02, w, .02, .05, YEL, .003, rx=.6)
    if face == 'x': box(gx+.962, y, a, .02, h+.04, w+.04, BLACK, 0)
    else: box(a, y, gz+2.0, w+.04, h+.04, .02, BLACK, 0)
louvre('x', gz-1.34, g0+1.12, .84, .95, 13); louvre('x', gz-.03, g0+1.5, .8, .34, 5); louvre('z', gx, g0+1.1, 1.5, 1.2, 16)
box(gx+.972, g0+1.42, gz+1.27, .02, .44, .62, BLACK, .01); e = box(gx+.985, g0+1.5, gz+1.2, .006, .16, .24, emit('genlcd', (.35, .9, .5), 3), 0); e.lightgroup = 'gen'
for i, c in enumerate(((.2, 1, .3), (1, .6, .1))): e = cyl(gx+.985, g0+1.33, gz+1.12+i*.1, .014, .012, emit(f'ind{i}', c, 14), 12, 'x'); e.lightgroup = 'gen'
cyl(gx+.985, g0+1.34, gz+1.46, .04, .03, plain('stop', (.6, .01, .01), .4), 20, 'x')
tube([(gx-.4, g0+2.05, gz-1.4), (gx-.4, g0+2.7, gz-1.4), (gx-.4, g0+2.85, gz-1.5), (gx-.4, g0+2.88, gz-1.75)], .07, GALV)
for a in (-.6, .6):
    for b in (-1.7, 1.7): tube([(gx+a, g0+2.09, gz+b-.06), (gx+a, g0+2.18, gz+b-.04), (gx+a, g0+2.18, gz+b+.04), (gx+a, g0+2.09, gz+b+.06)], .014, STEEL)
light('SPOT', gx+2.2, 3.4, gz+2.8, 160, 'gen', NEUT, .12, (gx+.6, 1.2, gz), 1.5); light('AREA', gx+1.05, g0+1.1, gz-1.34, 5, 'gen', (1, .7, .4), .7, (gx+3, .4, gz-1.34))
box(7.68, 1.8, -1.6, .26, 1.3, .9, GALV, .02); box(7.82, 1.8, -1.6, .02, 1.22, .82, GALV, .01); box(7.84, 2.05, -1.75, .015, .18, .3, BLACK, .004); box(7.85, 1.65, -1.35, .04, .16, .05, plain('sw', (.6, .02, .02), .4), .01)
for i in range(3): tube([(7.75, 1.15, -1.85+i*.12), (7.75, .42, -1.85+i*.12), (8.2, .33, -1.85+i*.12), (9.4, .33, -1.85+i*.12), (9.62, .5, -1.85+i*.12)], .028, BLACK)
# compound walls, gate, conductor, earth pit
box(-13.6, 1.1, 0, .24, 2.2, 24, CREAM, 0); box(13.6, 1.1, 0, .24, 2.2, 24, CREAM, 0); box(0, 1.1, -12, 27.4, 2.2, .24, CREAM, 0); [box(s*13.6, 2.24, 0, .34, .1, 24.1, SLAB, .02) for s in (-1, 1)]; box(0, 2.24, -12, 27.5, .1, .34, SLAB, .02)
for x, w in ((-9.05, 9.1), (9.15, 8.9)):
    box(x, .55, 12, w, 1.1, .24, CREAM, 0); box(x, 1.13, 12, w+.05, .08, .32, SLAB, .02)
    for i in range(int(w/.14)): box(x-w/2+.07+i*.14, 1.62, 12, .02, .92, .02, DARK, 0)
    box(x, 2.06, 12, w, .04, .04, DARK, .004)
for x in (-4.3, 4.7):
    box(x, 1.35, 12, .55, 2.7, .55, STONE, .01); box(x, 2.75, 12, .7, .12, .7, SLAB, .02); e = box(x, 2.92, 12, .2, .22, .2, emit('globe', WARM, 9), .02); e.lightgroup = 'own'; box(x, 3.05, 12, .28, .04, .28, DARK, .005); light('POINT', x, 3.2, 12.0, 16, 'own', WARM, .12); light('POINT', x, 2.4, 12.6, 14, 'own', WARM, .1)
for i in range(30): box(-3.9+i*.278, 1.1, 12, .035, 2.0, .05, DARK, .004)
for y in (.15, 1.1, 2.1): box(.13, y, 12, 8.1, .07, .04, DARK, .004)
tube([(-7.45, 7.7, 5.5), (-7.45, 13.4, 5.5)], .028, STEEL); cyl(-7.45, 13.55, 5.5, .02, .4, COPPER, 12, r2=.002)
tube([(-7.45, 7.75, 5.5), (-7.72, 7.6, 5.6), (-7.72, 7.1, 5.3), (-7.6, 6.9, 4.62), (-7.6, .3, 4.62), (-8.3, .2, 6.2)], .016, COPPER); [box(-7.6, y, 4.6, .06, .03, .05, COPPER, .003) for y in (1, 2.2, 3.2, 4.6, 5.8)]
box(-8.6, .22, 6.4, .8, .1, .8, KERB, .02); box(-8.6, .28, 6.4, .6, .03, .6, GALV, .01)
box(-9.6, 1.3, 12.15, .34, .5, .16, GALV, .02)

# ---------- planting ----------
def palm(x, z, h, y=.2, seed=1, s=1):
    q = random.Random(seed); bark = PALMB; n = 26; v = []; f = []; bend = q.uniform(.3, .7); az = q.uniform(0, 6.3); top = None
    for i in range(n+1):
        t = i/n; r = (.17-.06*t+(.09*(1-t)**6))*(1+.07*(i % 2)); cx = x+math.cos(az)*bend*t*t; cz = z+math.sin(az)*bend*t*t; top = (cx, y+h*t, cz)
        for k in range(12): a = k/12*math.tau; v.append(P(cx+math.cos(a)*r, y+h*t, cz+math.sin(a)*r))
    for i in range(n):
        for k in range(12): f.append((i*12+k, i*12+(k+1) % 12, i*12+12+(k+1) % 12, i*12+12+k))
    mesh('trunk', v, f, bark, True); v = []; f = []
    for i in range(24):
        a = i/24*math.tau*2.618+q.uniform(-.2, .2); up = 1.25-1.75*(i/24)+q.uniform(-.1, .1); L = q.uniform(2.3, 2.9)*s; pts = []; px, py, d = .06, 0, up
        for j in range(30): pts.append((px, py, d)); px += math.cos(d)*L/30; py += math.sin(d)*L/30; d -= .058*(1+j*.02)
        ca, sa = math.cos(a), math.sin(a); W = lambda u, w, o: P(top[0]+ca*u-sa*o, top[1]+w, top[2]+sa*u+ca*o)
        for j in range(29):
            (u0, w0, d0), (u1, w1, _) = pts[j], pts[j+1]; b = len(v); r = .022*(1-j/32); v += [W(u0, w0, -r), W(u0, w0, r), W(u1, w1, r*.95), W(u1, w1, -r*.95)]; f.append((b, b+1, b+2, b+3))
            if j < 3: continue
            ll = L*.27*math.sin(min(1, (j-2)/7)*1.57)*(1-.62*(j/29)**2)
            for side in (-1, 1):
                for sub in (0, .5):
                    uu, ww = u0+(u1-u0)*sub, w0+(w1-w0)*sub; droop = q.uniform(.18, .5); b = len(v); wid = .03*s; m1 = .5
                    v += [W(uu-wid*.5, ww, 0), W(uu+wid*.5, ww, 0), W(uu+ll*.32+wid*.6, ww-ll*droop*.22, side*ll*m1), W(uu+ll*.32-wid*.6, ww-ll*droop*.22+.012, side*ll*m1), W(uu+ll*.62, ww-ll*droop, side*ll*.92)]
                    f += [(b, b+1, b+2, b+3), (b+3, b+2, b+4)]
    o = mesh('fronds', v, f, PALML, True); o.pass_index = 1
PALMB = tex('palmbark', 'concrete_wall_006', .5, tint=(.62, .5, .38), bump=2.5, gain=.9); PALML = leafmat('palmleaf', (.055, .12, .028))
palm(-5.4, 9.7, 5.4, .2, 3); palm(-9.7, 8.4, 4.1, .2, 8, .9); palm(9.2, 10.3, 3.4, .2, 12, .85)
sh = [o for k, o in load('shrub_04').items() if 'LOD1' in k]; s1 = [o for k, o in load('shrub_01').items() if 'LOD0' in k and k[9] in 'abcd']; fe = list(load('fern_02').values()); cal = list(load('calathea_orbifolia_01').values()); an = list(load('anthurium_botany_01').values())
def bed(x0, x1, z0, z1, n, kinds, smin, smax, y=.18):
    for _ in range(n): put(R.choice(kinds), R.uniform(x0, x1), y, R.uniform(z0, z1), R.uniform(smin, smax), R.uniform(0, 6.3), 1)
bed(-13.2, -4.8, 11.1, 11.7, 210, sh, 2.6, 3.8); bed(5.2, 13.2, 11.1, 11.7, 190, sh, 2.6, 3.8)
box(-3.6, .22, 5.35, 7.4, .16, .8, SOIL, .02); bed(-7.1, -.1, 5.1, 5.65, 70, fe+cal+an, .9, 1.4, .28); bed(5.3, 7.3, 5.0, 5.7, 26, fe+cal+an, .9, 1.4, .14)
bed(12.9, 13.3, 1.6, 10.6, 90, sh, 2.4, 3.4, .12); bed(-13.3, -12.9, 4, 10.8, 60, sh, 2.4, 3.4, .12)
pa = load('pachira_aquatica_01')
def pach(x, z, s, ry, y=.2, k='d'): [put(pa[f'pachira_aquatica_01_{q}_{k}'], x, y, z, s, ry, 1) for q in ('bark', 'leaves')]
pach(6.9, 7.4, 1.5, 1); pach(-1.2, 10.4, 1.3, 2, k='c')
for x, z in ((1.75, 5.2), (4.15, 5.2)): cyl(x, .52, z, .24, .5, BLACK, 32, r2=.3); pach(x, z, .85, x, .75, 'c')
model('outdoor_table_chair_set_01', -2.4, 3.9, 5.3, .95, 0)

trees = {k: load(n)[k] for n, k in (('jacaranda_tree', 'jacaranda_tree_LOD1'), ('tree_small_02', 'tree_small_02_LOD1'), ('island_tree_01', 'island_tree_01_LOD1'))}
J, TS, IT = trees.values()
def tree(x, z, s, kind=TS): put(kind, x, 0, z, s, R.uniform(0, 6.3), 2)
tree(-11.4, -9.4, 1.7); tree(11.2, -9.8, 1.6, IT); tree(-22, -14, .62, J); tree(17.8, -13.5, .55, J)

# ================= the street =================
def ground(w, d, x, z, y, m): mesh('ground', [P(x-w/2, y, z+d/2), P(x+w/2, y, z+d/2), P(x+w/2, y, z-d/2), P(x-w/2, y, z-d/2)], [(0, 1, 2, 3)], m)
ground(1600, 1600, 0, 0, 0, SOIL)
for z in (17.4, -31, 62, -80): ground(460, 7.4, 0, z, .03, ROAD); [box(0, .08, z+s*3.95, 460, .2, .3, KERB, .02) for s in ((-1,) if z == 17.4 else (-1, 1))]
ground(7, 420, -47, -60, .035, ROAD)
ground(150, 32, 15, 29.6, .036, ROAD)
for i in range(-22, 23): box(i*5, .041, 17.4, 1.8, .004, .12, plain('paint', (.6, .58, .52), .8) if i == -22 else bpy.data.materials['paint'], 0)
box(.2, .05, 14, 8, .08, 1.5, PAVE, .01)
WALLS = [CREAM, WHITE] + [tex(f'w{i}', 'painted_plaster_wall', 3, tint=c, gain=1.2) for i, c in enumerate(((.93, .8, .6), (.86, .84, .8), (.92, .74, .56)))]
LITW = [emit(f'lit{i}', c, s) for i, (c, s) in enumerate((((1, .66, .36), 2.4), ((1, .76, .5), 1.7), ((.8, .9, 1), 1.6), ((1, .6, .3), 1.1)))]
DARKW = plain('darkw', (.02, .025, .028), .06)
def hip(x, y, z, w, h, d, m):
    v = [P(x-w/2, y, z+d/2), P(x+w/2, y, z+d/2), P(x+w/2, y, z-d/2), P(x-w/2, y, z-d/2), P(x-max(0, w-d)/2-.01, y+h, z), P(x+max(0, w-d)/2+.01, y+h, z)]; mesh('hip', v, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (3, 2, 1, 0)], m)
def house(x, z, s, near):
    w, d = R.uniform(9, 13), R.uniform(8, 11); fl = 2 if R.random() < .7 else 1; h = fl*3.1; m = R.choice(WALLS); flat = R.random() < .3
    box(x, h/2, z, w, h, d, m, 0); box(x, h+.1, z, w+1.2, .2, d+1.2, SLAB, .01)
    if flat: [box(x+a, h+.45, z+b, c, .6, e, m, 0) for a, b, c, e in ((0, d/2, w, .2), (0, -d/2, w, .2), (w/2, 0, .2, d), (-w/2, 0, .2, d))]
    else: hip(x, h+.2, z, w+1.4, R.uniform(2, 2.8), d+1.4, R.choice((TILE, GTILE, TILE)))
    if fl > 1: box(x, 3.1, z+s*(d/2+.6), w*.5, .2, 1.4, SLAB, .01); [box(x+i*w*.24, 1.55, z+s*(d/2+1.15), .25, 3.1, .25, SLAB, .01) for i in (-1, 1)]
    n = int(w/2.7)
    def win(wx, wy, wz, ww, wh, ax):
        lit = R.random() < .62; g = R.choice(LITW) if lit else DARKW; fw = lambda o, a, b, t, m: box(wx+(o[0] if ax == 'z' else 0), wy+o[1], wz+(0 if ax == 'z' else o[0]), a if ax == 'z' else t, b, t if ax == 'z' else a, m, 0)
        p = fw((0, 0), ww, wh, .05, g); p.lightgroup = 'street' if lit else '';
        for a in (-1, 0, 1): fw((a*(ww/2-.02), 0), .05, wh, .11, DARK)
        for b in (-1, 1): fw((0, b*(wh/2)), ww+.1, .06, .12, SLAB)
        if near:
            for i in range(1, 8): fw((-ww/2+ww*i/8, 0), .012, wh, .13, DARK)
    for f in range(fl):
        for i in range(n): win(x+(i-(n-1)/2)*(w/n), f*3.1+1.65, z+s*(d/2+.02), 1.45, 1.35, 'z')
        for i in range(3):
            for q in (-1, 1): win(x+q*(w/2+.02), f*3.1+1.65, z+(i-1)*(d/3.2), 1.2, 1.2, 'x')
    cw, cd = 17.4, 18; c = R.choice(WALLS); [box(x, 1, z+q*cd/2, cw, 2, .2, c, 0) for q in (-1, 1)]; [box(x+q*cw/2, 1, z, .2, 2, cd, c, 0) for q in (-1, 1)]; box(x+cw*.22, 1.05, z+s*(cd/2+.06), 3.6, 2.1, .12, DARK, .01)
    if R.random() < .75:
        tx, tz, th = x-w/2-1.3, z-s*3, R.uniform(4.5, 7); [box(tx+a, th/2, tz+b, .08, th, .08, GALV, 0) for a in (-.6, .6) for b in (-.6, .6)]; box(tx, th, tz, 1.7, .1, 1.7, GALV, 0); cyl(tx, th+.85, tz, .75, 1.6, TANK, 24); cyl(tx, th+1.72, tz, .75, .14, TANK, 24, r2=.3)
    for _ in range(2):
        q = R.random(); px, pz = x+R.uniform(-7, 7), z+s*R.uniform(6.6, 8)*(1 if R.random() < .5 else -1)
        if abs(px) < 16 and pz > -13 and pz < 13: continue
        tree(px, pz, R.uniform(1.5, 2.2), R.choice((TS, TS, IT))) if q < .7 else palm(px, pz, R.uniform(4, 6.5), 0, R.randrange(999))
for i in range(-7, 8):
    x = i*19.2+5
    if abs(x+47) < 12: continue
    if abs(x) > 16: house(x+1.6 if x > 0 else x-1.2, 1.5, 1, abs(x) < 45)
    house((24 if 0 < x < 20 else x)-3, -20.5, -1, abs(x) < 40); house(x+2, -44.5, 1, False); house(x-5, -66, -1, False); house(x, -94, 1, False); house(x+6, -116, -1, False)
for _ in range(60):
    x, z = R.uniform(-150, 150), R.choice((12.9, -26.3, -35.8, -76, -84.8))
    if abs(x) > 17 or z < 0: tree(x, z, R.choice((R.uniform(1.4, 2), R.uniform(1.4, 2))), R.choice((TS, IT)))
for x, z, s in ((52, -28, .6), (-66, -38, .7), (24, -74, .7), (-12, -34, .55)): tree(x, z, s, J)
# poles, cables and street lights
pp = load('modular_electricity_poles'); SODIUM = (1, .6, .27); LAMP = emit('lamphead', SODIUM, 90)
for z in (22.6, -26.3):
    s = 1 if z > 0 else -1; tops = []
    for i in range(-6, 7):
        x = i*24-24; tops.append(x)
        if x == 24 and z > 0: continue
        cyl(x, 4.4, z, .15, 8.8, KERB, 14, r2=.1); box(x, 8.3, z, .1, .1, 2, GALV, .01)
        for o in (-.85, 0, .85): cyl(x, 8.45, z+o, .045, .2, PLASTIC, 12)
        tube([(x, 7, z), (x, 7.35, z-s*.5), (x, 7.4, z-s*1.8)], .035, GALV); box(x, 7.4, z-s*2.0, .22, .09, .6, GALV, .03); e = box(x, 7.35, z-s*2.05, .16, .01, .42, LAMP, 0); e.lightgroup = 'street'
        light('SPOT', x, 7.3, z-s*2.05, 900, 'street', SODIUM, .14, (x, 0, z-s*2.6), 2.5)
    for a, b in zip(tops, tops[1:]):
        for o in (-.85, 0, .85): tube([(a+(b-a)*k/14, 8.55-3.0*(k/14)*(1-k/14), z+o) for k in range(15)], .011, BLACK, 1)
[put(o, -31, 0, 23.2, 1.5, 0, 0, True) for k, o in pp.items() if k in ('transformer_01',)] if False else None
box(-31, 4.6, 23.4, 2.2, .14, 1.4, GALV, .01); box(-31, 5.4, 23.4, 1.5, 1.3, 1, GALV, .03); [box(-31+i*.13-.6, 5.35, 23.95, .03, 1.0, .16, GALV, .004) for i in range(10)]; [cyl(-31+i*.4-.4, 6.25, 23.4, .06, .42, PLASTIC, 14) for i in range(3)]; [cyl(-31+q, 3.2, 23.4, .13, 6.4, KERB, 14) for q in (-1.1, 1.1)]
# Aso rock on the horizon
ROCK = tex('rock', 'concrete_wall_006', 60, tint=(.75, .66, .62), bump=2.5, gain=.55)
for x, z, w, h, d, k in ((-165, -470, 118, 118, 60, 1), (-20, -560, 110, 52, 60, 2), (120, -600, 190, 40, 70, 3), (300, -520, 120, 66, 60, 4), (-400, -560, 160, 46, 70, 5)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1); o = bpy.context.object; n = o.data; import mathutils
    for vv in n.vertices: c = vv.co; f = 1+.16*mathutils.noise.fractal(c*1.6+Vector((k*7, 0, 0)), 1, 2, 6)+.02*mathutils.noise.noise(c*Vector((22, 22, 3))); vv.co = Vector((c.x*f*w, c.y*f*d, math.copysign(abs(c.z)**.62, c.z)*f*h))
    o.location = P(x, -8, z); n.materials.append(ROCK); n.shade_smooth(); [q.objects.unlink(o) for q in list(o.users_collection)]; col.objects.link(o)
# far city lights
FAR = [emit(f'far{i}', c, 60) for i, c in enumerate(((1, .6, .3), (1, .75, .5), (.8, .9, 1)))]
for k in range(3):
    v = []; f = []
    for _ in range(420): a, r = R.uniform(-1.15, 1.15), 150+370*R.random()**.7; x, y, z, q = math.sin(a)*r, R.uniform(1.5, 8), -math.cos(a)*r, .05+r*.0006; b = len(v); v += [P(x-q, y-q, z), P(x+q, y-q, z), P(x+q, y+q, z), P(x-q, y+q, z)]; f.append((b, b+1, b+2, b+3))
    mesh('far', v, f, FAR[k]).lightgroup = 'street'
# lightning: only in its own light group
BOLT = emit('bolt', (.72, .82, 1), 900); t = BOLT.node_tree; em = next(n for n in t.nodes if n.type == 'EMISSION'); tr = t.nodes.new('ShaderNodeBsdfTransparent'); ad = t.nodes.new('ShaderNodeAddShader'); t.links.new(em.outputs[0], ad.inputs[0]); t.links.new(tr.outputs[0], ad.inputs[1]); t.links.new(ad.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0]); q = random.Random(11)
def jag(a, b, n, amp):  # split in half again and again, the way lightning really forks
    pts = [a, b]
    while len(pts) < n:
        new = [pts[0]]
        for u, w in zip(pts, pts[1:]): m = (u+w)/2+Vector((q.uniform(-1, 1), q.uniform(-.35, .35), q.uniform(-1, 1)))*(w-u).length*amp; new += [m, w]
        pts = new
    return pts
def strike(pts, r): o = tube([tuple(k) for k in pts], r, BOLT, 1); o.lightgroup = 'flash'; o.name = 'bolt'
main = jag(Vector((-26, 120, -46)), Vector((-7.45, 13.7, 5.5)), 128, .13); strike(main, .055)
for k in range(9):
    i = q.randrange(8, 100); a = main[i]; L = q.uniform(9, 26)*(1-i/170); b = a+Vector((q.uniform(-1, 1)*L, -L*q.uniform(.5, 1), q.uniform(-.6, .6)*L)); br = jag(a, b, 40, .17); strike(br, .02)
    for _ in range(2): c = br[q.randrange(8, 30)]; strike(jag(c, c+Vector((q.uniform(-1, 1), -.8, q.uniform(-1, 1)))*L*.4, 16, .18), .009)
fl = light('AREA', -30, 90, 10, 220000, 'flash', (.72, .82, 1), 40, (0, 4, 0)); fl.name = 'flashlight'
light('POINT', -7.45, 13.9, 5.5, 5000, 'flash', (.7, .82, 1), .3).name = 'flashtip'

bpy.ops.wm.save_as_mainfile(filepath=f'{HERE}/scene.blend', compress=False)
print('objects', len(bpy.data.objects))
