# The pictures beside "What people call me about": python calls.py <name> <scale> <samples>
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__)); src_ = open(f'{HERE_}/cards.py').read(); exec(src_[:src_.rindex("{'pumps'")])

def sun(power, to, frm, soft=.6, c=(1, .86, .68)):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = power; l.color = c; l.angle = math.radians(soft); o = bpy.data.objects.new('sun', l); o.rotation_euler = (P(*to)-P(*frm)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
def dial(x, y, z, r, value, label, mat=None):
    """A round gauge facing +z. value 0..1"""
    turn(x, y, z, [(0, r*1.12), (.008, r*1.12), (.011, r*1.02), (.011, r*.98)], BLACK, 'z', 48); z += .0065; cyl(x, y, z+.006, r, .004, PAPER, 48, 'z')
    for i in range(9): a = math.radians(215-i*31.25); box(x+math.cos(a)*r*.8, y+math.sin(a)*r*.8, z+.0085, r*.22, r*.045, .0006, RED if i < 2 else INK, 0, rz=a)
    a = math.radians(215-value*250); box(x+math.cos(a)*r*.32, y+math.sin(a)*r*.32, z+.0095, r*.85, r*.05, .001, RED, 0, rz=a); cyl(x, y, z+.0095, r*.1, .003, BLACK, 24, 'z'); words(label, x, y-r*.5, z+.0086, r*.26, INK, bold=True)

def breaker():
    board(); light('AREA', .5, .35, .5, 5, '', (1, .82, .62), .25, (.05, 0, -.08)); camera((.128, -.03, .262), (.022, -.008, -.07), 31, 7.1, (-.0175*1.02*5.5+7*.0175*1.02+.02, 0, -.045))

def pump():
    pumps(); light('AREA', -3.2, 2.4, 2.6, 45, '', (1, .86, .68), 1.2, (-.6, .9, 0)); camera((-2.55, 1.5, 2.75), (-.45, .98, -.35), 35, 3.4, (-.75, .95, .3))

def battery():
    W = tex('yw', 'painted_plaster_wall', 3, tint=(1, .98, .94), gain=1.75, bump=.35); F = tex('yf', 'large_floor_tiles_02', 1.8, tint=(.8, .82, .84), gain=1.5, rough=.55, bump=.5)
    floor(9, 7, 0, F, 0, 2.5); box(0, 1.6, -.1, 9, 3.4, .2, W, 0); box(-3.4, 1.6, 2.5, .2, 3.4, 7, W, 0); box(3.6, 1.6, 2.5, .2, 3.4, 7, W, 0); box(0, 3.2, 2.5, 9, .2, 7, CEIL, 0); box(0, .05, .012, 9, .1, .024, PLASTIC, .004)
    IW = plain('iw', (.82, .83, .83), .32, 0, .3); GF = plain('gf', (.012, .014, .017), .08, 0, 1); BG = plain('bg', (.33, .35, .37), .42, .2, .15); SEAM = plain('seam', (.02, .02, .022), .6)
    LT = emit('ylt', (.9, .97, 1), 1.6); AMB = emit('yamb', (1, .45, .04), 5); OFFL = plain('offl', (.05, .055, .06), .3); GR = emit('ygr', (.12, 1, .4), 4)
    def inverter(x, y, lines, led):
        w, h, d = .46, .66, .19; box(x, y, d/2+.03, w, h, d, IW, .022); box(x, y, .03, w-.1, h-.1, .06, ZINC, .004)
        for i in range(22): [box(x+s*(w/2+.008), y-.24+i*.0228, d/2+.01, .02, .008, d-.06, ALU, .001) for s in (-1, 1)]
        box(x, y+.085, d+.031, w-.09, .22, .006, GF, .0028); [words(t, x+u, y+v, d+.0352, s_, m, align=a, bold=b) for t, u, v, s_, m, a, b in lines]
        for i in range(3): cyl(x-.03+i*.03, y-.075, d+.031, .0045, .004, led if i == 0 else OFFL, 20, 'z')
        for i in range(4): box(x-.045+i*.03, y-.12, d+.031, .02, .013, .005, BG, .002)
        box(x, y-.27, d+.0305, w-.06, .003, .002, SEAM, 0); box(x, y-h/2-.008, d/2+.03, w-.05, .018, d-.05, SEAM, .003)
        for i, (c, r) in enumerate(((RED, .009), (RUBBER, .009), (RUBBER, .0065), (RUBBER, .0065), (GRN, .005))):
            u = x-.15+i*.075; turn(u, y-h/2-.055, d/2+.03, [(0, r*1.3), (.012, r*1.8), (.03, r*1.8), (.045, r*2.1)], BLACK, 'y', 6 if i < 0 else 20); ty = .0; yield_.append((u, y-h/2-.05, d/2+.03, c, r))
    yield_ = []
    A = [('14%', -.165, .115, .072, AMB, 'LEFT', True), ('Battery', -.165, .165, .02, LT, 'LEFT', False), ('Discharging', -.165, .045, .02, LT, 'LEFT', False), ('02:40', .165, .165, .02, LT, 'RIGHT', False), ('1.9 kW', .165, .115, .034, LT, 'RIGHT', True), ('Load', .165, .045, .02, LT, 'RIGHT', False)]
    inverter(.22, 1.78, A, AMB); inverter(.92, 1.78, [('Ready', -.165, .115, .05, LT, 'LEFT', True), ('Unit 2', -.165, .165, .02, LT, 'LEFT', False), ('02:40', .165, .165, .02, LT, 'RIGHT', False)], GR)
    # trunking under the inverters, with a lid line and the drops
    ty = 1.22; box(.75, ty, .05, 2.5, .1, .1, PLASTIC, .004); box(.75, ty+.028, .1005, 2.5, .002, .002, GRY, 0); box(.75, ty-.028, .1005, 2.5, .002, .002, GRY, 0)
    for u, y, z, c, r in yield_: cable([(u, y+.02, z), (u, y-.06, z), (u+.004, y-.13, z-.03), (u, ty+.03, .06)], r, c)
    # the battery cabinets: four modules in each stack on a plinth, one bar left on the first
    def stack(x, lit, warn):
        box(x, .05, .16, .62, .1, .27, SEAM, .008)
        for i in range(4):
            y = .22+i*.232; box(x, y, .165, .64, .226, .28, IW, .016); box(x, y+.004, .3055, .60, .0025, .002, BG, 0) if i < 3 else None
            [box(x+s*.322, y, .165, .012, .12, .10, BG, .004) for s in (-1, 1)]
        y = .22+3*.232; box(x, y+.0, .306, .30, .072, .005, GF, .0024)
        for i in range(5): box(x-.09+i*.034, y, .3088, .024, .034, .0016, (warn if i < lit else OFFL), .0006)
        cyl(x+.112, y, .3088, .011, .003, ZINC, 32, 'z'); box(x, y+.121, .165, .6, .02, .25, BG, .006)
    stack(.30, 1, AMB); stack(1.02, 1, AMB)
    for x in (.30, 1.02):
        for i, c in enumerate((RED, RUBBER)): xx = x-.2+i*.06; turn(xx, 1.035, .12, [(0, .012), (.03, .015), (.035, .01)], BLACK, 'y', 20); cable([(xx, 1.03, .12), (xx, 1.08, .12), (xx, 1.14, .085), (xx, ty-.03, .06)], .0095, c)
    # isolators and the distribution board to the right
    def isolator(x, y, lab):
        box(x, y, .055, .13, .17, .11, IW, .01); box(x, y+.005, .1115, .09, .09, .003, YEL, .001); cyl(x, y+.005, .121, .033, .018, RED, 40, 'z'); box(x, y+.005, .139, .017, .07, .022, RED, .005); words(lab, x, y-.063, .1112, .0125, INK, bold=True); words('ON', x, y+.062, .1112, .01, INK)
        for i in (-1, 1): turn(x+i*.03, y-.11, .055, [(0, .008), (.012, .012), (.026, .012)], BLACK, 'y', 20)
    isolator(1.44, 1.93, 'PV ARRAY'); isolator(1.44, 1.66, 'BATTERY'); [cable([(1.44+i*.03, y-.09, .055), (1.44+i*.03, y-.14, .055), (1.44+i*.03, y-.2 if y > 1.8 else 1.26, .05)], .006, c) for y in (1.93, 1.66) for i, c in ((-1, RED), (1, RUBBER))]
    x0, y0 = 1.83, 1.72; box(x0, y0, .06, .42, .56, .12, IW, .012); box(x0, y0+.02, .1215, .34, .36, .004, GF, .002)
    MCB = plain('ymcb', (.80, .81, .80), .42, 0, .1)
    for r in (0, 1):
        for i in range(15): X_ = x0-.137+i*.0196; box(X_, y0+.1-r*.17, .126, .0184, .086, .008, MCB, .001); box(X_, y0+.106-r*.17, .137, .009, .015, .016, INK, .002, rx=-.45); box(X_, y0+.077-r*.17, .1305, .008, .004, .001, GRN, 0)
    [cable([(x0-.12+i*.06, y0-.27, .06), (x0-.12+i*.06, 1.3, .06), (x0-.12+i*.06, 1.25, .06)], .0065, RUBBER) for i in range(5)]
    # roof cables coming down in conduit
    for i in range(3): cyl(1.38+i*.055, 2.55, .025, .0125, 1.1, PLASTIC, 24); [box(1.38+i*.055, y, .025, .036, .018, .036, GRY, .003) for y in (2.2, 2.7)]
    model('korean_fire_extinguisher_01', -.62, 0, .3, 1.05, 0)
    for x in (-1.6, .5, 2.4): cyl(x, 3.095, 1.0, .075, .012, emit(f'yd{x}', (1, .80, .58), 16), 32); light('SPOT', x, 3.07, 1.0, 130, '', (1, .80, .58), .06, (x, .6, .05), 1.7)
    light('AREA', -2.6, 2.2, 4.4, 28, '', (.62, .78, 1), 2, (.6, 1.1, 0)); sky('boiler_room', .05, 60); camera((-1.05, 1.52, 2.75), (.42, 1.18, .1), 40, 4, (.3, 1.4, .2))

def diesel():
    W = tex('dw', 'plastered_wall_04', 3, tint=(1, .955, .88), rough=1.1, bump=.9, gain=1.45); PV2 = tex('dpv', 'concrete_pavers_02', 2.2, tint=(.98, .93, .86), bump=1.3, gain=1.1); C = tex('dc', 'concrete_floor_worn_001', 2.5, gain=1.15)
    floor(40, 40, 0, PV2, 0, 0); box(-2, 1.35, -2.4, 16, 2.7, .22, W, .01); box(-2, 2.74, -2.4, 16.1, .1, .36, SLAB, .01); box(-.5, .08, -.55, 4.3, .16, 2.1, C, .02)
    # the canopy: base frame, body with rounded corners, doors, hinges, lock, louvres, exhaust
    Y = plain('dy', (.72, .37, .012), .36, 0, .35); x0, z1 = -.75, .06; box(x0, .27, -.55, 2.96, .2, 1.18, BLACK, .012); box(x0, 1.16, -.55, 2.9, 1.56, 1.12, Y, .035); box(x0, 1.965, -.55, 2.96, .05, 1.18, Y, .02)
    [box(x0-.9+i*1.2, .27, z1-.02, .3, .09, .02, INK, .004) for i in (0, 1)]
    seam = plain('dseam', (.05, .025, .002), .7); zf = z1-.05
    for x in (-1.42, -.56, .30): box(x, 1.16, zf+.0615, .006, 1.42, .003, seam, 0)
    for y in (.45, 1.87): box(-.95, y, zf+.0615, 2.5, .006, .003, seam, 0)
    for xx in (-1.85, -.99):
        for i in range(12): box(xx, .60+i*.062, zf+.068, .62, .034, .03, Y, .004, rx=.6); 
        box(xx, .94, zf+.055, .66, .80, .02, BLACK, .002)
        for y in (.7, 1.6): cyl(xx-.40, y, zf+.075, .013, .1, BLACK, 20); 
        box(xx+.33, 1.5, zf+.066, .07, .13, .014, BLACK, .006); box(xx+.33, 1.5, zf+.078, .022, .09, .012, ZINC, .004)
    # control panel behind its window
    px, py = -.13, 1.42; box(px, py, zf+.06, .66, .62, .02, BLACK, .008); PN = plain('dpn', (.10, .105, .11), .5); box(px, py, zf+.069, .61, .57, .012, PN, .004); zp = zf+.076
    box(px-.12, py+.10, zp+.008, .30, .24, .022, plain('dct', (.02, .021, .023), .45), .01); box(px-.12, py+.145, zp+.0195, .2, .105, .002, emit('dlcd', (.30, .46, .42), .8), .001)
    DI = plain('ddi', (.005, .012, .012), .6); [words(t, px-.12+u, py+.145+v, zp+.021, s, DI, align=a, bold=b) for t, u, v, s, a, b in (('Load', -.09, .034, .017, 'LEFT', False), ('18%', .09, .034, .021, 'RIGHT', True), ('Fuel', -.09, .002, .017, 'LEFT', False), ('12%', .09, .002, .021, 'RIGHT', True), ('Hours', -.09, -.03, .017, 'LEFT', False), ('6,418', .09, -.03, .021, 'RIGHT', True))]
    for i, m in enumerate((RED, PLASTIC, plain('dgn', (.02, .35, .08), .4))): cyl(px-.2+i*.08, py+.03, zp+.021, .015, .008, m, 32, 'z')
    dial(px+.17, py+.16, zp, .062, .13, 'FUEL'); dial(px+.17, py+.0, zp, .062, .55, 'TEMP')
    cyl(px+.17, py-.17, zp+.004, .046, .008, YEL, 40, 'z'); cyl(px+.17, py-.17, zp+.022, .02, .03, RED, 32, 'z'); turn(px+.17, py-.17, zp+.035, [(0, .02), (.0, .033), (.012, .033), (.018, .026)], RED, 'z', 40)
    cyl(px-.02, py-.17, zp+.006, .02, .014, ZINC, 32, 'z'); box(px-.02, py-.17, zp+.03, .006, .045, .04, ZINC, .002); cyl(px-.2, py-.17, zp+.006, .015, .014, emit('dgl', (.1, 1, .3), 5), 24, 'z')
    turn(px+.02, .93, zf+.06, [(0, .075), (.02, .075), (.022, .06), (.035, .06), (.05, .05), (.055, .03)], BLACK, 'z', 40); words('DIESEL', px+.02, 1.045, zf+.0615, .04, INK, bold=True)
    cyl(-1.6, 2.2, -.7, .055, .5, plain('dex', (.3, .29, .28), .5, .8), 40); turn(-1.6, 1.99, -.7, [(0, .12), (.012, .12), (.012, .06)], ZINC, 'y', 40)
    # fuel cans waiting beside it, one with a funnel
    model('metal_jerrycan', .98, .16, -.1, 1.12, -.5); model('metal_jerrycan_green', 1.36, .16, -.02, 1.12, .35)
    cable([(-1.0, .30, -.02), (-1.0, .2, .12), (-1.3, .17, .3), (-2.4, .17, .28), (-3.2, .03, .7), (-5, .03, .8)], .026, RUBBER); box(1.95, 1.55, -2.22, .62, .9, .22, BG2, .012); box(1.95, 1.55, -2.1, .56, .84, .015, BG2, .008); cyl(1.76, 1.55, -2.09, .014, .02, BLACK, 24, 'z'); box(1.99, 1.72, -2.088, .13, .09, .004, YEL, .001); [cyl(1.8+i*.1, .55, -2.25, .02, 1.1, GALV, 24) for i in range(4)]
    pl = load('pachira_aquatica_01'); [put(pl[f'pachira_aquatica_01_{q}_d'], x, 0, z, s, x) for x, z, s in ((3.1, -1.7, 1.7), (-4.3, -1.8, 1.9)) for q in ('bark', 'leaves')]
    tr = load('tree_small_02')['tree_small_02_LOD1']; [put(tr, x, 0, z, s, x, 2) for x, z, s in ((3.8, -5.2, 1.0), (-1.8, -7, 1.2), (-7, -6, 1.1))]
    sun(3.6, (0, 0, 0), (4.6, 3.3, 5.2), .7); sky('kloppenheim_06_puresky', .75, 120); camera((2.0, 1.5, 3.05), (.12, .96, -.1), 38, 4, (-.05, 1.35, .1))
BG2 = plain('bg2', (.36, .38, .39), .45, .2, .15)

def dim():
    smart(); [setattr(o, 'hide_render', False) for o in ()]
    # the split unit on the left wall over the sofa, running, with its line set and a socket
    AC = plain('ac', (.86, .87, .87), .28, 0, .35); x, y, z = -5.1, 2.34, -3.95; wz, h, d = 1.02, .30, .22; n = 22; prof = []
    pts = [(0, -.15), (.13, -.15), (.185, -.115), (.212, -.05), (.215, .06), (.205, .125), (.18, .15), (0, .15)]
    v = [P(x+u, y+q, z+s*wz/2) for s in (-1, 1) for u, q in pts]; k = len(pts); f = [(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)]+[tuple(range(k)), tuple(range(k, 2*k))]; o = fix(mesh('ac', v, f, AC, bevel=.012))
    box(x+.2155, y-.035, z, .003, .003, wz-.03, GRY, 0); box(x+.13, y-.152, z, .09, .012, wz-.12, BLACK, .002); box(x+.205, y-.172, z, .085, .008, wz-.13, AC, .003, rz=-.75); [box(x+.15, y-.15, z-.42+i*.07, .05, .03, .004, AC, .001) for i in range(13)]
    words('18°', x+.2185, y+.03, z-.36, .05, emit('acn', (.75, .95, 1), 1.6), 'x', bold=True); cyl(x+.2165, y-.075, z-.36, .004, .004, emit('acg', (.1, 1, .35), 6), 16, 'x')
    [box(x+.0, y+.18+i*.03, z, .02, .008, wz-.1, GRY, 0) for i in range(0)]
    camera((-.35, 1.5, -2.5), (-5, 1.93, -4.2), 36, 3.2, (-4.9, 2.2, -3.95))

def build():
    B = tex('bb', 'concrete_block_wall', 1.9, tint=(.98, .94, .88), bump=2.0, gain=4.6); FL = tex('bf', 'concrete_floor_worn_02', 3, tint=(.95, .93, .9), gain=1.35, bump=1); CS = tex('bcs', 'concrete_wall_006', 3, gain=1.35, bump=1.2); MO = tex('bmo', 'grey_plaster_02', 1.2, tint=(.9, .87, .82), gain=1.1, bump=2)
    t = B.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); l = b.inputs['Base Color'].links[0].from_socket; mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[0].default_value = .55; t.links.new(l, mx.inputs[6]); mx.inputs[7].default_value = (.36, .325, .27, 1); t.links.new(mx.outputs[2], b.inputs['Base Color'])  # sandcrete, not black stone
    WBR, WBU, WGN = plain('wbr', (.42, .10, .03), .4, 0, .2), plain('wbu', (.02, .16, .7), .4, 0, .2), plain('wgn', (.10, .42, .05), .4, 0, .2)
    floor(12, 9, 0, FL, 0, 2.5); box(0, 3.06, 2.5, 12, .16, 9, CS, 0); q = random.Random(7); CW = .078; top = 2.98
    PVC = plain('bpvc', (.78, .79, .77), .38, 0, .15); BXM = plain('bbx', (.5, .51, .52), .4, .9); IN = plain('bin', (.10, .10, .10), .7, .5)
    runs = [(-1.55, 1.30, 1), (-.35, 1.30, 2), (-.23, 1.30, 0), (.55, .36, 2), (1.42, .36, 2), (1.95, 1.72, 1)]; walls = []; e = -3.2
    # block wall in strips, so every chase is a real slot with a broken edge
    for x, y0, k in sorted(runs):
        box((e+x-CW/2)/2, top/2, -.11, x-CW/2-e, top, .22, B, 0); box(x, y0/2-.05, -.11, CW, y0-.1, .22, B, 0); box(x, top/2, -.16, CW, top, .12, MO, 0); e = x+CW/2
        y = y0-.06
        while y < top:
            s = q.uniform(.03, .09)
            for side in (-1, 1): w = q.uniform(.001, .014); box(x+side*(CW/2-w/2), y+s/2, -.06-q.uniform(0, .004), w, s, .112, B, 0)
            y += s
        cyl(x, (y0+top)/2+.06, -.045, .0125, top-y0-.08, PVC, 24); yy = y0+.42
        while yy < top-.1: box(x, yy, -.04, .04, .016, .034, PVC, .004); yy += .62
        turn(x, y0+q.uniform(.7, 1.1), -.045, [(0, .0155), (.05, .0155)], PVC, 'y', 24)
    box((e+4)/2, top/2, -.11, 4-e, top, .22, B, 0)
    # boxes set in mortar, with the tails left long and coiled
    for x, y0, k in runs:
        if not k: continue
        w = .078 if k == 1 else .15; cx = x if k == 1 else x+.036; box(cx, y0, -.004, w+.05, .13, .012, MO, .004); box(cx, y0, -.02, w, .078, .05, BXM, .003); box(cx, y0, .0045, w-.008, .070, .004, IN, .001)
        for s in (-1, 1): cyl(cx+s*(w/2-.012), y0, .0075, .0035, .004, ZINC, 12, 'z')
        n = 0
        for c in ((WBR, WBU, WGN) if k == 1 else (WBR, WBR, WBU, WBU, WGN, WGN)):
            a = q.uniform(0, 6); r = q.uniform(.035, .075); sx = cx-w*.25+n*w*.5/(2 if k == 1 else 5); n += 1; pts = [(sx, y0, -.01), (sx, y0-.004, .035)]
            for i in range(q.randint(9, 15)): t = i*.62; pts.append((cx+math.sin(t+a)*r*(1-.0*i)+q.uniform(-.004, .004), y0-.045-r+math.cos(t+a)*r, .045+.0022*i+n*.004))
            pts.append((cx+q.uniform(-.08, .08), y0-.17-q.uniform(0, .05), .09)); cable(pts, .0031, c, 8)
    # level line, circuit marks in chalk and pencil
    CH = plain('chalk', (.02, .10, .42), .95); box(0, 1.445, .0012, 7.5, .0025, .0008, CH, 0); CK = plain('ck', (.85, .85, .83), .95)
    for t, x, y in (('SW 1', -1.55, 1.52), ('SW 2', -.29, 1.52), ('KITCHEN', .66, .58), ('OVEN 6 mm²', 1.50, .58), ('AC', 1.95, 1.93)): words(t, x+.17 if t in ('AC',) else x+.15, y, .0008, .05, CK)
    # left wall with a window opening and the light from outside
    box(-3.1, .45, 2.5, .22, .9, 9, B, 0); box(-3.1, 2.6, 2.5, .22, .78, 9, CS, 0); box(-3.1, 1.55, .15, .22, 1.35, 1.1, B, 0); box(-3.1, 1.55, 4.9, .22, 1.35, 4.2, B, 0); box(-3.1, .91, 1.75, .3, .04, 2.2, MO, .005)
    tr = load('tree_small_02')['tree_small_02_LOD1']; [put(tr, x, -1, z, s, x, 2) for x, z, s in ((-9, 1, 1.4), (-12, -3, 1.5))]; box(-30, -1, 0, 40, .1, 60, SOIL, 0)
    model('wooden_ladder_02', -1.02, 0, .42, 1.0, 0); model('cement_bag', 1.95, 0, .62, 1.0, .5); model('metal_toolbox', .98, 0, .78, 1.05, -.35); model('wooden_bucket_01', 2.45, 0, .4, 1, 0)
    # a coil of conduit cable on the floor and spare lengths of pipe against the wall
    for j, (c, x, z) in enumerate(((RED, .22, .75), (BLU, .02, .98))):
        pts = [(x+math.cos(i*.5)*(.13+.004*(i % 7)), .012+.0055*(i//12)*1.0, z+math.sin(i*.5)*(.13+.004*(i % 7))) for i in range(110)]; cable(pts, .0032, c, 4)
    for i in range(5): tube([(2.72+i*.05, .0, .34+i*.015), (2.62+i*.06, 2.75, .02)], .0125, PVC)
    sun(9, (.55, 1.05, 0), (-3.1, 1.62, 1.75), .5, (1, .84, .64)); light('AREA', 1.5, 2.6, 5, 150, '', (1, .92, .82), 2.6, (.3, 1.2, 0)); sky('kloppenheim_06_puresky', .9, 200); camera((-.42, 1.35, 2.75), (.36, 1.02, 0), 41, 5.6, (.5, 1.1, 0))

{'breaker': breaker, 'pump': pump, 'battery': battery, 'diesel': diesel, 'dim': dim, 'build': build}[name](); shoot(f'{HERE}/out/card-{name}.exr', scale, spp, 1800, 1130)
