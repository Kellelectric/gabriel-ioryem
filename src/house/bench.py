# The calculators' four pictures: python bench.py <amps|drop|battery|solar> <scale> <samples> [state]
# amps: state is the cable size 0, 1 or 2. battery and solar: state 'full' or 'empty'. The page shows as many panels or modules as the answer needs.
import os, sys, math; HERE_ = os.path.dirname(os.path.abspath(__file__)); name, scale_, spp_ = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]); state = sys.argv[4] if len(sys.argv) > 4 else ''
def roof():
    """Up to 60 panels on a flat roof in the same neighbourhood as the homepage"""
    global S
    sys.argv = ['render.py', 'solar', 'wide', str(scale_), str(spp_)]; t = open(f'{HERE_}/render.py').read(); g = dict(__file__=f'{HERE_}/render.py', __name__='r'); exec(t[:t.index("r.image_settings.media_type")], g)
    bpy, P, S = g['bpy'], g['P'], g['S']; from mathutils import Matrix, Vector
    def mat(n, c, rough, metal=0, coat=0, img=None, bump=None, size=3):
        m = bpy.data.materials.new(n); m.use_nodes = True; T = m.node_tree; b = T.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04
        if img:
            i = T.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(img); T.links.new(i.outputs[0], b.inputs['Base Color'])
            if bump: tc = T.nodes.new('ShaderNodeTexCoord'); mp = T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/size,)*3; i.projection = 'BOX'; i.projection_blend = .15; T.links.new(tc.outputs['Object'], mp.inputs[0]); T.links.new(mp.outputs[0], i.inputs[0])
        return m
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1080, 1860), (168, 172, 178)); d = ImageDraw.Draw(im); nx, ny = 6, 20; cw, chh = 1044/nx, 1824/ny
    for a in range(nx):
        for b in range(ny):
            x, y = 18+a*cw, 18+b*chh+(6 if b >= 10 else -6 if False else 0); d.rectangle((x+3, y+3, x+cw-3, y+chh-3), fill=(9+(a*7+b*3) % 4, 15+(a+b*5) % 4, 38+(a*3+b) % 6)); [d.line((x+cw*(q+.5)/9, y+3, x+cw*(q+.5)/9, y+chh-3), fill=(74, 80, 96), width=1) for q in range(9)]
    im.save(f'{HERE_}/out/cells.png'); CELL = mat('cells', (1, 1, 1), .22, 0, 1, f'{HERE_}/out/cells.png'); FR = mat('frame', (.72, .73, .74), .32, 1); AL = mat('alu2', (.6, .61, .62), .4, 1)
    CON = mat('slab2', (.5, .48, .45), .85, img=f'{HERE_}/t/concrete_floor_worn_001_diff.jpg', bump=1, size=3.2); WAL = mat('par', (.62, .57, .5), .85, img=f'{HERE_}/t/painted_plaster_wall_diff.jpg', bump=1); COP = mat('cope', (.42, .41, .40), .7)
    def box(x, y, z, w, h, dd, m, rx=0, idx=0, uv=False):
        M = Matrix.Rotation(rx, 3, 'X'); v = [P(*(Vector((x, y, z))+M @ Vector((i*w/2, j*h/2, k*dd/2)))) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; me = bpy.data.meshes.new('b'); me.from_pydata(v, [], f); me.materials.append(m)
        if uv: u = me.uv_layers.new(); [setattr(u.data[l], 'uv', ((me.loops[l].vertex_index >> 2 & 1), 1-(me.loops[l].vertex_index & 1))) for l in range(len(me.loops))]
        me.validate(); me.update(); o = bpy.data.objects.new('b', me); o.pass_index = idx; S.collection.objects.link(o)
        import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
    Y, cx, cz = 8.35, -1.5, -5.5; W, D = 15.5, 17.0
    for o in list(bpy.data.objects):  # nothing of the house may stick up through the new roof
        if o.type in ('MESH', 'CURVE') and not o.hide_render:
            c = [o.matrix_world @ Vector(q) for q in o.bound_box]; x = [q.x for q in c]; y = [-q.y for q in c]; z = [q.z for q in c]
            if max(z) > Y-.6 and min(x) > cx-W/2-1.5 and max(x) < cx+W/2+7 and min(y) > cz-D/2-2 and max(y) < cz+D/2+2: o.hide_render = True
    box(cx, Y-1.2, cz+2, W, 2.4, D+4, CON); [box(cx+s*W/2, Y+.25, cz+2, .22, .9, D+4.22, WAL) for s in (-1, 1)]; box(cx, Y+.25, cz-D/2, W, .9, .22, WAL); [box(cx+s*W/2, Y+.72, cz+2, .32, .07, D+4.32, COP) for s in (-1, 1)]; box(cx, Y+.72, cz-D/2, W+.32, .07, .32, COP)
    for o in bpy.data.objects: o.pass_index = 0
    if state == 'full':
        tilt = math.radians(12)
        for i in range(60):
            row, c = divmod(i, 10); x = cx+((4, 5, 3, 6, 2, 7, 1, 8, 0, 9)[c]-4.5)*1.165; z = cz+D/2-2.6-row*2.36; y = Y+.62; o = box(x, y, z, 1.134, .035, 1.96, FR, tilt, i+1); box(x, y+.0185*math.cos(tilt)+.0005, z+.0185*math.sin(tilt), 1.106, .0016, 1.932, CELL, tilt, i+1, True)
            for s in (-1, 1):
                for q, hh in ((.62, .42), (-.62, .70)): box(x+s*.5, Y+hh/2, z+q, .04, hh, .04, AL, 0, i+1); 
                box(x+s*.5, y-.045, z, .04, .045, 1.9, AL, tilt, i+1)
    S.camera.data.angle = math.radians(50); S.camera.location = P(cx+3.0, Y+4.9, cz+D/2+4.3); S.camera.rotation_euler = (P(cx+.15, Y+.1, cz+2.6)-S.camera.location).to_track_quat('-Z', 'Y').to_euler(); S.camera.data.shift_x = S.camera.data.shift_y = 0
    r = S.render; r.resolution_x, r.resolution_y = 2000, 1600; r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; r.filepath = f'{HERE_}/out/bench-solar-{state}.exr'; r.use_file_extension = False; bpy.ops.render.render(write_still=True); print('DONE', r.filepath); sys.exit()
if name == 'solar': import bpy; roof()

src_ = open(f'{HERE_}/calls.py').read(); src_ = src_[src_.index('def sun('):src_.rindex("{'breaker'")]; c_ = open(f'{HERE_}/cards.py').read(); c_ = c_[:c_.rindex("{'pumps'")]; a_, b_ = c_.index('    # meter in front, reading the supply'), c_.index("    light('AREA', -.5, .9, 1.3, 20"); METER = c_[a_:b_]; exec(c_[:a_]+'    tx = .04\n'+c_[b_:]+src_)
def grouped(fn):
    """Runs fn and returns what it made, so it can be moved as one"""
    old = set(bpy.data.objects); fn(); bpy.context.view_layer.update(); return [o for o in bpy.data.objects if o not in old]
def move(obs, M):
    for o in obs: o.matrix_world = M @ o.matrix_world
def at_(x, y, z, rx=0, ry=0, s=1): return Matrix.Translation(P(x, y, z)) @ Matrix.Rotation(math.radians(ry), 4, 'Z') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Scale(s, 4)
def mark(o, *corners):
    global MARK; MARK = (o, corners)
def plate(pts, z, d, mat, bev, sm=True):
    """A flat shape with rounded edges: pts is its outline, facing +z"""
    n = len(pts); v = [P(x, y, z-d/2) for x, y in pts]+[P(x, y, z+d/2) for x, y in pts]; o = fix(mesh('plate', v, [tuple(range(n)), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], mat, sm, bevel=bev)); [setattr(k, 'segments', 5) for k in o.modifiers if k.type == 'BEVEL']; return o
def outline(right): return right+[(-x, y) for x, y in reversed(right)]
SCREEN = None
def lcd(x, y, z, w, h):
    global SCREEN
    L = emit('lcd2', (.50, .60, .47), .62); o = box(x, y, z, w, h, .0008, L, .0002); SCREEN = (o, [(x-w/2, y+h/2, z+.0006), (x+w/2, y+h/2, z+.0006), (x+w/2, y-h/2, z+.0006), (x-w/2, y-h/2, z+.0006)]); return o
def clamp():
    """A clamp meter with its jaws round the origin, screen facing +z"""
    B = plain('cb', (.03, .032, .036), .52); G = plain('cg', (.012, .012, .013), .75); R_ = plain('cr', (.66, .055, .012), .38, 0, .3); GL = plain('cgl', (.008, .01, .012), .07, 0, 1); K = plain('ck', (.34, .35, .36), .5)
    R0, R1 = .0215, .0335
    for s, a0, a1 in ((1, -62, 89), (-1, -62, 89)):  # two jaws, closed at the top
        A = [math.radians(a0+(a1-a0)*i/40) for i in range(41)]; pts = [(s*math.cos(a)*R1*(1+.06*max(0, math.sin(a))), math.sin(a)*R1*1.12) for a in A]+[(s*math.cos(a)*R0, math.sin(a)*R0*1.08) for a in reversed(A)]
        plate(pts, 0, .017, R_, .0035); plate([(x*.985, y*.985) for x, y in pts], .0, .0195, R_, .004) if False else None
    [box(s*.0006, .0305, 0, .0004, .015, .0176, G, 0) for s in (1,)]
    body = outline([(.027, -.026), (.0345, -.033), (.0355, -.05), (.031, -.062), (.0305, -.1), (.0315, -.13), (.0312, -.160), (.0295, -.171), (.025, -.178), (.018, -.1815), (.008, -.183)]); plate(body, .001, .033, B, .0075); plate([(x*.93, -.104+(y+.104)*.955) for x, y in body], .0025, .034, G, .006) if False else None
    guard = outline([(.031, -.0215), (.0385, -.0255), (.0415, -.032), (.0412, -.040), (.036, -.0465)]); plate(guard, .001, .037, R_, .006)
    box(.0355, -.072, -.001, .012, .036, .016, R_, .004, rz=.18)  # the trigger that opens the jaws
    box(0, -.0845, .0176, .053, .046, .003, GL, .0035); lcd(0, -.0835, .0194, .0455, .0315); words('AC', -.0165, -.0725, .0199, .0052, INK, bold=True); words('AUTO', -.003, -.0725, .0199, .0042, INK)
    turn(0, -.1350, .0165, [(0, .0152), (.0045, .0148), (.006, .0134)], G, 'z', 64); box(0, -.1350, .0245, .0058, .0265, .006, B, .002, rz=.4); box(-.0036, -.1265, .0277, .0014, .007, .0005, PAPER, 0, rz=.4)
    for i, t in enumerate(('OFF', 'A', 'V', 'Hz')): a = math.radians(160-i*47); words(t, math.cos(a)*.0245, -.1332+math.sin(a)*.0228, .0179, .0044, PAPER if i else ORANGE, bold=True)
    for i in range(3): box((i-1)*.0165, -.1605, .0178, .0125, .0062, .003, K if i != 1 else YLW, .0014)
    for s in (-1, 1): [box(s*.0312, -.105-i*.007, .003, .0022, .0035, .02, G, .0008) for i in range(8)]
def dmm():
    """A bench voltmeter with a big screen, standing at the origin and facing +z"""
    B = plain('vb', (.17, .18, .185), .45, .2); FA = plain('vf', (.015, .016, .018), .4, 0, .2); K = plain('vk', (.32, .33, .34), .5)
    box(0, .062, -.09, .27, .115, .19, B, .008); box(0, .062, .006, .276, .121, .012, B, .005); box(0, .062, .0125, .258, .103, .003, FA, .003); [box(s*.1, .004, z, .022, .01, .022, RUBBER, .003) for s in (-1, 1) for z in (-.15, -.02)]
    box(-.030, .070, .0142, .172, .070, .002, plain('vgl', (.006, .008, .009), .07, 0, 1), .002); lcd(-.030, .070, .0154, .156, .056); words('AC  VOLTS', -.098, .0905, .0161, .0062, INK, align='LEFT', bold=True)
    turn(.090, .078, .0135, [(0, .0165), (.012, .0155), (.015, .013)], K, 'z', 64); box(.090, .087, .029, .002, .012, .001, PAPER, 0)
    for x, m in ((.076, RUBBER), (.104, RED)): turn(x, .032, .0135, [(0, .0085), (.006, .0085), (.0062, .0045), (.012, .0045)], m, 'z', 40)
    for q in range(4): box(-.098+q*.045, .021, .0145, .026, .008, .003, K, .0015)

def amps():
    board(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'LIGHT']; r = (.0042, .0075, .0125)[int(state or 0)]; mx, my, mz = .035, .085, .145
    move(grouped(clamp), at_(mx, my, mz, -9, -8)); col_ = (BROWN, BLK, BLK)[0]
    cable([(mx-.36, my+.150, mz-.13), (mx-.20, my+.066, mz-.105), (mx-.075, my+.012, mz-.058), (mx-.018, my+.001, mz-.018), (mx, my, mz), (mx+.018, my+.001, mz+.018), (mx+.075, my+.012, mz+.058), (mx+.20, my+.066, mz+.105), (mx+.36, my+.150, mz+.13)], r, plain('live', (.20, .065, .022), .38, 0, .25), 16)
    light('AREA', -.55, .75, 1.0, 17, '', (1, .92, .82), .5, (0, 0, 0)); light('AREA', .95, .25, .75, 5, '', (.72, .85, 1), .5, (0, 0, 0)); light('SPOT', -.1, .55, .6, 5, '', (1, .93, .84), .03, (.03, 0, .1), .8)
    sky('auto_service', .12, 0); camera((.075, .07, .72), (.032, -.002, .1), 28, 3.2, (mx, my-.085, mz+.02))

def drop():
    W = tex('xw', 'plastered_wall_04', 2.6, tint=(.95, .92, .87), bump=.8, gain=1.25); T = tex('xt', 'oak_wood_planks', 1.1, rough=.7); F = tex('xf', 'concrete_floor_worn_001', 2.5, gain=1.1)
    floor(9, 7, 0, F, 0, 1.5); box(0, 1.6, -1.15, 9, 3.4, .2, W, 0); box(-2.6, 1.6, 1.5, .2, 3.4, 6, W, 0); box(0, .8, -.42, 2.6, .055, .95, T, .006); [box(x, .38, z, .07, .78, .07, IRON, .004) for x in (-1.2, 1.2) for z in (-.8, -.05)]
    # the lamp at the end of the run: a shaded pendant over the bench, fed by a cable along the wall
    LX, LY, LZ = .20, 1.47, -.45; SH = plain('xsh', (.015, .055, .045), .35, 0, .5); IN = plain('xin', (.86, .84, .78), .6)
    o = turn(LX, LY, LZ, [(0, .205), (.006, .206), (.03, .19), (.075, .135), (.105, .07), (.125, .045), (.175, .04), (.185, .03), (.187, .008)], SH, 'y', 96)
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); low = [f for f in bm.faces if len(f.verts) > 20 and abs(f.calc_center_median().z-LY) < .002]; bmesh.ops.delete(bm, geom=low, context='FACES_ONLY'); bm.to_mesh(o.data); bm.free(); o.data.materials.append(IN); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .003; m.material_offset = 1; m.offset = -1
    BU = emit('bulb', (1, .70, .36), 60); bpy.ops.mesh.primitive_uv_sphere_add(radius=.032, location=P(LX, LY+.045, LZ), segments=48, ring_count=24); b = bpy.context.object; b.data.materials.append(BU); b.data.shade_smooth(); cyl(LX, LY+.095, LZ, .017, .05, BRASS, 32); light('POINT', LX, LY+.02, LZ, 26, 'own', (1, .72, .42), .035)
    cable([(LX, LY+.187, LZ), (LX, 2.3, LZ), (LX, 3.2, LZ)], .0042, RUBBER); GP = 1.18
    cyl(-.75, GP+.62, -1.035, .0125, 1.6, PLASTIC, 24); box(-.75, GP-.22, -1.03, .09, .14, .045, PLASTIC, .006); box(-.75, GP-.22, -1.006, .012, .018, .008, BLACK, .002)
    # the meter leans on a stand, its leads in a connector block on the lamp's flex
    move(grouped(dmm), at_(-.12, .828, -.16, 0, 9, 1.12))
    JX, JY, JZ = .30, .85, -.40; box(JX, JY, JZ, .11, .045, .07, PLASTIC, .006); [cyl(JX-.03+i*.03, JY+.024, JZ, .006, .006, BRASS, 20) for i in range(3)]
    cable([(JX+.055, JY, JZ), (JX+.14, .84, JZ-.02), (JX+.30, .835, JZ-.2), (JX+.36, .84, -.82), (JX+.38, .95, -1.02), (JX+.37, 1.5, -1.035), (JX+.37, 3.1, -1.035)], .0052, RUBBER)
    for c, x0, z0, u in ((RUBBER, -.034, -.150, 0), (RED, -.003, -.155, .02)): cable([(x0-.002, .864, z0+.012), (x0+.012, .860, z0+.055), (x0+.07+u, .834, z0+.075), (x0+.17+u, .833, z0+.03), (.27+u, .846, -.32), (JX-.03+u*1.5, JY+.055, JZ+.03), (JX-.03+u*1.5, JY+.026, JZ)], .0027, c)
    model('measuring_tape_01', -.44, .828, -.42, 1, .6)
    light('AREA', -1.9, 2.3, 2.2, 16, 'sky', (.45, .62, 1), 1.4, (0, 1, -.4)); sky('qwantani_moonrise_puresky', .05, 150, (.5, .68, 1)); camera((-.05, 1.14, .80), (.015, 1.075, -.45), 48, 4, (-.12, .9, -.16))
    V = S.view_layers[0]; [V.lightgroups.add(name=g) for g in ('sky', 'own')]; S.world.lightgroup = 'sky'
    for o in S.objects:
        if any(s.material == BU for s in o.material_slots): o.lightgroup = 'own'
        elif any(s.material and s.material.name.startswith('lcd') for s in o.material_slots): o.lightgroup = 'sky'

def packs():
    """Seen level and low, so a short stack looks the same as the bottom of a tall one. The conduits stay when a stack is missing."""
    W = tex('kw', 'painted_plaster_wall', 3, tint=(1, .98, .94), gain=1.6, bump=.35); F = tex('kf', 'concrete_floor_painted', 2.6, tint=(.78, .80, .80), rough=.5, bump=.4, gain=1.15); floor(16, 12, 0, F, 0, 4); box(0, 2.4, -.1, 16, 5, .2, W, 0); box(0, 4.6, 4, 16, .2, 12, CEIL, 0); box(0, .05, .01, 16, .1, .02, PLASTIC, .003)
    IW = plain('kiw', (.80, .81, .81), .34, 0, .3); GF = plain('kgf', (.010, .012, .014), .4); SEAM = plain('kse', (.02, .02, .022), .6); GR = emit('kgr', (.12, 1, .4), 5); BG = plain('kbg', (.30, .32, .34), .42, .2, .15); LB = emit('klb', (.8, .84, .84), .5)
    ty, PX, PH = 2.12, .775, .212; order = [3, 4, 2, 5, 1, 6, 0, 7]; box(0, ty, .05, 7.2, .1, .1, PLASTIC, .004); [box(0, ty+s*.028, .1005, 7.2, .002, .002, GRY, 0) for s in (-1, 1)]; cyl(3.3, 3.4, .03, .02, 2.5, PLASTIC, 24)
    for c in range(8): x = (c-3.5)*PX; cyl(x, (ty+.42)/2, .022, .0125, ty-.42, PLASTIC, 24); [box(x, y, .02, .038, .018, .036, GRY, .003) for y in (.7, 1.25, 1.8)]; box(x, .36, .025, .1, .13, .05, PLASTIC, .006)
    def pack(i):
        c, k = divmod(i, 8); x = (order[c]-3.5)*PX; y = .10+PH*(k+.5); old = set(bpy.data.objects)
        if k == 0: box(x, .05, .23, .58, .10, .32, SEAM, .008)
        box(x, y, .24, .60, PH-.006, .36, IW, .014); z = .42; box(x, y, z+.0005, .32, .072, .004, GF, .002); [box(x-.115+q*.031, y, z+.0028, .021, .032, .0014, GR if q < 4 else BG, .0005) for q in range(5)]; words('5 kWh', x+.093, y, z+.0027, .027, LB, bold=True); [box(x+s*.255, y, z+.003, .012, .10, .012, BG, .004) for s in (-1, 1)]; box(x, y-PH/2, .24, .57, .006, .335, SEAM, .001)
        for o in bpy.data.objects:
            if o not in old: o.pass_index = i+1
    if state == 'full': [pack(i) for i in range(64)]
    for x in (-2.7, 0, 2.7): cyl(x, 4.49, 1.9, .09, .012, emit(f'kd{x}', (1, .84, .66), 14), 32); light('SPOT', x, 4.46, 1.9, 330, '', (1, .84, .66), .1, (x, .9, .1), 1.5)
    light('AREA', 0, 2.2, 7.5, 170, '', (1, .93, .85), 3.5, (0, 1, 0)).visible_glossy = False; light('AREA', -6, 2.6, 5, 60, '', (.62, .78, 1), 2.2, (0, .9, 0)); sky('boiler_room', .06, 60); camera((.35, .34, 8.2), (.35, .34, 0), 35.5, None); S.camera.data.shift_x, S.camera.data.shift_y = -.055, .20
{'amps': amps, 'drop': drop, 'battery': packs}[name](); V = S.view_layers[0]; V.use_pass_object_index = True
if SCREEN or name == 'drop':  # where the readout sits in the picture, for the page to write on
    from bpy_extras.object_utils import world_to_camera_view as wv; S.render.resolution_x, S.render.resolution_y = 1600, 1280; bpy.context.view_layer.update()
    o, q = SCREEN; Q = [o.matrix_world @ P(*c) for c in q]
    print('SCREEN', [[round(k.x, 4), round(1-k.y, 4)] for k in (wv(S, S.camera, p) for p in Q)])
shoot(f'{HERE_}/out/bench-{name}{"-"+state if state else ""}.exr', scale_, spp_, *((2000, 1600) if name == 'battery' else (1600, 1280)))
