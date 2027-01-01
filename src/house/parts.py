# Close views for the study pages and the steps on the homepage: python parts.py <starter|watch|desk> <scale> <samples>
import os, sys, json
HERE_ = os.path.dirname(os.path.abspath(__file__)); src_ = open(f'{HERE_}/cards.py').read(); exec(src_[:src_.rindex("{'pumps'")])
b_ = open(f'{HERE_}/bench.py').read(); exec(b_[b_.index('def grouped(fn)'):b_.index('SCREEN = None')])
SPOTS = {}  # where each part is, in the scene: printed as a place in the picture
def picture(x, y, z, w, h, img, s, rough=None):
    """A flat picture facing +z: a screen that glows, or print on paper."""
    me = bpy.data.meshes.new('pic'); me.from_pydata([P(x-w/2, y-h/2, z), P(x+w/2, y-h/2, z), P(x+w/2, y+h/2, z), P(x-w/2, y+h/2, z)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    m = bpy.data.materials.new('pic'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{HERE_}/scr/{img}.png'); o = t.nodes.new('ShaderNodeOutputMaterial'); b = t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough or .08
    if rough: t.links.new(i.outputs[0], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (.004, .005, .006, 1); t.links.new(i.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = s
    t.links.new(b.outputs[0], o.inputs[0]); me.materials.append(m); ob = bpy.data.objects.new('pic', me); col.objects.link(ob); return ob
HOLE = plain('hole', (.008, .008, .008), .8); BODY = plain('pbody', (.045, .05, .055), .42, 0, .12); PALE = plain('ppale', (.74, .75, .74), .42, 0, .1); MID = plain('pmid', (.2, .215, .225), .45, 0, .1)
LEDG = emit('ledg', (.12, 1, .4), 7); LEDA = emit('leda', (1, .5, .06), 7); C3 = (BROWN, BLK, GRY)
def screw(x, y, z, r=.0052): cyl(x, y, z, r*1.3, .003, HOLE, 20, 'z'); cyl(x, y, z+.0006, r, .003, ZINC, 20, 'z'); box(x, y, z+.0023, r*1.6, r*.26, .0006, HOLE, 0, rz=.5)
def glow_led(x, y, z, m=LEDG, r=.0022): cyl(x, y, z, r, .003, m, 16, 'z')

def starter():
    W = tex('bw', 'painted_plaster_wall', 2.4, tint=(.80, .84, .84), gain=1.2); box(0, 0, -.2, 4, 3, .1, W, 0); BW, BH = .78, .6
    PL = plain('pplate', (.72, .735, .74), .42, .15, .15); [box(s*BW/2, 0, -.07, .004, BH, .16, STEELG, .001) for s in (-1, 1)]; [box(0, s*BH/2, -.0705, BW-.0045, .004, .158, STEELG, .001) for s in (-1, 1)]; box(0, 0, -.147, BW, BH, .004, STEELG, 0); box(0, 0, -.139, BW-.05, BH-.05, .003, PL, .001)
    for s in (-1, 1): box(s*(BW/2-.01), 0, .01, .028, BH+.004, .003, STEELG, .001); box(0, s*(BH/2-.01), .0097, BW-.05, .024, .003, STEELG, .001)
    [screw(sx*(BW/2-.045), sy*(BH/2-.045), -.136) for sx in (-1, 1) for sy in (-1, 1)]
    Z = -.1375; q = random.Random(3)
    def duct(x, y, w, h, up=True):
        """Slotted trunking with its lid on"""
        box(x, y, Z+.03, w, h-.008, .058, MID, .001); box(x, y, Z+.0605, w, h, .004, MID, .0015); n = int((w if up else h)/.0125)
        for i in range(n):
            o = (i-(n-1)/2)*.0125
            for s in (-1, 1): box(*((x+o, y+s*(h/2-.0035)) if up else (x+s*(w/2-.0035), y+o)), Z+.032, *((.0052, .0022) if up else (.0022, .0052)), .046, HOLE, 0)
    duct(0, .235, BW-.09, .05); duct(0, -.075, BW-.19, .046); duct(0, -.24, BW-.09, .046); duct(-BW/2+.062, -.003, .044, .42, False); duct(BW/2-.062, -.003, .044, .42, False)
    [box(0, y, Z+.006, BW-.2, .035, .008, ZINC, .001) for y in (.07, -.165)]
    def three(x, p, y0, y1, r=.0042, sag=.004):  # three phase conductors between a terminal and the trunking
        for i, c in enumerate(C3): u = x+(i-1)*p; a = q.uniform(-.002, .002); cable([(u, y0, Z+.05), (u, y0+(y1-y0)*.3, Z+.052+sag), (u+a, y0+(y1-y0)*.7, Z+.044), (u+a, y1, Z+.03)], r, c, 8); cyl(u, y0+(y1-y0)*.07, Z+.05, r*1.25, .014, c, 18)
    # 1 the supply: three big conductors and the earth, through a gland in the top
    for i, c in enumerate(C3): x = -.264+i*.032; turn(x, BH/2-.008, -.085, [(0, .0135), (.012, .0135), (.014, .0165), (.03, .0165), (.034, .011)], BLACK, 'y', 6 if i < 0 else 28); cable([(x, .46, -.085), (x, BH/2, -.085), (x, .262, -.07), (x, .215, -.06), (x, .165, -.076), (x, .132, -.088)], .0084, c, 12); cyl(x, .1425, -.0858, .0102, .014, c, 24)
    SPOTS['supply'] = (-.232, .225, -.06)
    # 2 the isolator, with its red handle on yellow
    x, y = -.232, .07; box(x, y, Z+.035, .112, .132, .07, PALE, .004); box(x, y, Z+.074, .084, .084, .01, PALE, .004); box(x, y, Z+.0805, .074, .074, .003, YLW, .002); turn(x, y, Z+.082, [(0, .0275), (.006, .0275), (.008, .0255), (.016, .0245)], RED, 'z', 64); box(x, y, Z+.106, .0155, .058, .018, RED, .0055); words('ON', x, y+.0325, Z+.0822, .0062, INK, bold=True); words('OFF', x+.0305, y, Z+.0822, .0052, INK, bold=True); words('1', x, y+.022, Z+.1153, .006, PAPER, bold=True)
    [screw(x+(i-1)*.032, y+s*.055, Z+.0705, .006) for i in range(3) for s in (-1, 1)]; three(x, .032, y-.064, -.052, .0062); SPOTS['isolator'] = (x, y, Z+.09)
    # 3 the motor breaker
    x, y = -.068, .07; box(x, y, Z+.035, .098, .15, .07, BODY, .004); box(x, y+.006, Z+.074, .098, .078, .012, BODY, .004); box(x, y+.006, Z+.0808, .03, .05, .002, HOLE, .001); box(x, y+.0135, Z+.091, .018, .02, .026, PALE, .003, rx=-.35); box(x, y-.0215, Z+.0812, .078, .0135, .001, PAPER, 0); words('63 A   36 kA', x, y-.0215, Z+.0819, .0075, INK, bold=True); box(x-.034, y+.02, Z+.0812, .011, .006, .001, RED, 0); words('I', x-.034, y+.02, Z+.0818, .005, PAPER, bold=True); cyl(x+.034, y+.02, Z+.082, .005, .004, RED, 24, 'z')
    [screw(x+(i-1)*.031, y+s*.0635, Z+.0705, .006) for i in range(3) for s in (-1, 1)]; three(x, .031, y+.074, .212, .0062); three(x, .031, y-.074, -.052, .0062); SPOTS['breaker'] = (x, y, Z+.08)
    # 4 and 5 the contactor with the overload relay hung underneath it
    def contactor(x, y, s, label):
        box(x, y, Z+.03, .078*s, .088*s, .06, BODY, .003); box(x, y, Z+.071, .062*s, .05*s, .024, BODY, .004); box(x, y+.003, Z+.0838, .03*s, .018*s, .002, HOLE, .001); box(x, y+.003, Z+.0852, .022*s, .011*s, .003, PALE, .001); box(x, y-.0165*s, Z+.0836, .046*s, .009*s, .001, PAPER, 0); words(label, x, y-.0165*s, Z+.0843, .0062, INK, bold=True)
        for i in range(3): [screw(x+(i-1)*.0225*s, y+k*.0355*s, Z+.0605, .0048*s) for k in (-1, 1)]
        for k in (-1, 1): box(x+k*.0365*s, y+.03*s, Z+.062, .008, .016, .006, PALE, .001); cable([(x+k*.0365*s, y+.036*s, Z+.064), (x+k*.038*s, y+.06*s, Z+.062), (x+k*.03*s, .214, Z+.045)], .0016, BLU if k > 0 else RED, 8)
    def overload(x, y, s):
        [box(x+(i-1)*.0225*s, y+.039*s, Z+.05, .006, .02*s, .006, COPPER, .0006) for i in range(3)]; box(x, y, Z+.034, .078*s, .064*s, .068, MID, .003); box(x, y+.004, Z+.0705, .066*s, .034*s, .006, BODY, .002)
        turn(x-.014*s, y+.004, Z+.073, [(0, .0118*s), (.003, .0118*s), (.0042, .0105*s)], PAPER, 'z', 48); box(x-.014*s, y+.004, Z+.0778, .002, .016*s, .0012, INK, 0, rz=-.7); [words(t, x-.014*s+math.cos(a)*.0155*s, y+.004+math.sin(a)*.0138*s, Z+.0738, .0044, PAPER) for t, a in (('28', 3.6), ('32', 2.3), ('36', .85), ('40', -.45))]
        cyl(x+.013*s, y+.009, Z+.0755, .0042, .006, BLUEP, 24, 'z'); cyl(x+.025*s, y+.009, Z+.0755, .0042, .006, RED, 24, 'z'); words('RESET', x+.013*s, y-.0005, Z+.0737, .0032, PAPER); words('TEST', x+.025*s, y-.0005, Z+.0737, .0032, PAPER); [screw(x+(i-1)*.0225*s, y-.0235*s, Z+.0685, .0048*s) for i in range(3)]
    x = .088; contactor(x, .102, 1.05, 'K1  MOTOR'); three(x, .0236, .146, .212, .0052); SPOTS['contactor'] = (x, .104, Z+.08); overload(x, .012, 1.05); three(x, .0236, -.02, -.054, .0052, .002); SPOTS['overload'] = (x, .012, Z+.07)
    # beside them: a standby starter, a phase relay and a small control breaker
    contactor(.186, .102, .92, 'K2'); overload(.186, .022, .92); three(.186, .0207, .14, .212, .0045); three(.186, .0207, -.006, -.054, .0045, .002)
    x = .268; box(x, .082, Z+.034, .036, .09, .068, PALE, .002); glow_led(x-.008, .112, Z+.0695); glow_led(x+.008, .112, Z+.0695, LEDG); cyl(x, .088, Z+.07, .0075, .005, MID, 32, 'z'); box(x, .088, Z+.0735, .0016, .011, .001, PAPER, 0); words('PHASE', x, .1, Z+.0685, .005, INK, bold=True); words('OK', x, .0735, Z+.0685, .005, INK, bold=True); [screw(x+k*.01, .082+s*.038, Z+.0685, .0036) for k in (-1, 1) for s in (-1, 1)]; [cable([(x+k*.01, .125, Z+.06), (x+k*.011, .16, Z+.064), (x+k*.01, .214, Z+.04)], .0017, c, 8) for k, c in ((-1, BROWN), (1, GRY))]
    # 6 the terminals, and the armoured cable away to the motor
    n = 30
    for i in range(n):
        x = -.222+i*.0158; m = YLW if i % 10 == 9 else BLU if i % 10 == 8 else PALE; box(x, -.165, Z+.028, .0152, .05, .046, m, .001); [screw(x, -.165+s*.0165, Z+.0505, .0038) for s in (-1, 1)]; box(x, -.165, Z+.0515, .010, .008, .001, PAPER, 0)
        if i % 10 < 7 or i % 10 == 9: c = C3[i % 3] if i % 10 != 9 else GRN; r = .0032 if i > 19 else .0021; [cable([(x, -.165+s*.026, Z+.03), (x, -.165+s*.038, Z+.034), (x+q.uniform(-.002, .002), -.165+s*.054, Z+.03)], r, c, 7) for s in (-1, 1)]
    for k, x in enumerate((-.14, -.03, .08, .19)): turn(x, -BH/2-.022, -.08, [(0, .016), (.008, .021), (.018, .021), (.02, .0175), (.032, .0175)], BRASS, 'y', 6); cyl(x, -.43, -.08, .0125, .22, RUBBER, 32)
    SPOTS['motor'] = (.17, -.165, Z+.05); SPOTS['out'] = (.19, -.3, -.07)
    light('AREA', -.55, .8, 1.25, 19, '', (1, .94, .86), .7, (0, 0, -.1)); light('AREA', 1.2, .1, 1.0, 6, '', (.72, .86, 1), .6, (0, 0, -.1)); light('SPOT', .05, .55, .7, 8, '', (1, .95, .88), .03, (0, .02, -.1), 1); sky('auto_service', .12, 0); camera((.06, .04, 1.05), (.0, -.01, -.06), 31, 6.3, (0, .05, -.05))

def watch():
    W = tex('xw', 'plastered_wall_04', 2.6, tint=(.72, .80, .78), bump=.6, gain=1.2); T = tex('xt', 'oak_wood_planks', 1.3, rough=.7); box(0, 1.4, -.1, 7, 3.4, .2, W, 0); box(-2.4, 1.4, 1.5, .2, 3.4, 5, W, 0); box(.1, .735, .33, 2.5, .04, .7, T, .005); floor(8, 7, 0, tex('xf', 'concrete_floor_worn_001', 2.5, gain=.9), 0, 2)
    # a small open wall cabinet: the switch that powers the cameras, and the recorder below it
    cx, cy, w, h, d = -.56, 1.30, .56, .50, .34; [box(cx+s*w/2, cy, d/2, .012, h, d, BODY, .002) for s in (-1, 1)]; [box(cx, cy+s*h/2, d/2, w, .012, d, BODY, .002) for s in (-1, 1)]; box(cx, cy, .006, w, h, .008, BODY, 0)
    for s in (-1, 1):
        box(cx+s*(w/2-.026), cy, d-.03, .022, h-.02, .02, MID, .001); [box(cx+s*(w/2-.026), cy-h/2+.03+i*.0222, d-.0195, .0085, .0085, .001, HOLE, 0) for i in range(20)]
    def unit(y, hh, m): box(cx, y, d/2+.02, w-.08, hh, d-.07, m, .002); box(cx, y, d-.014, w-.026, hh, .004, m, .001); [screw(cx+s*(w/2-.026), y+t*hh*.28, d-.0115, .0036) for s in (-1, 1) for t in (-1, 1)]
    # the network switch: sixteen sockets, eight in use
    y = cy+.125; unit(y, .05, MID); SW = []
    for i in range(16):
        x = cx-.125+(i % 8)*.0235+(.012 if i % 8 > 3 else 0); yy = y+(.0105 if i < 8 else -.0105); box(x, yy, d-.0115, .0158, .0142, .002, ZINC, .0004); box(x, yy, d-.0105, .0118, .0098, .002, HOLE, .0003); on = i not in (5, 6, 7, 14, 15); glow_led(x-.0052, yy+.0087*(1 if i < 8 else -1), d-.0108, LEDG if on else MID, .0012)
        if on and i >= 8 or i in (0, 1, 2, 3, 4): SW.append((x, yy, i))
    words('PoE', cx+.125, y+.006, d-.0112, .013, PAPER, bold=True); [glow_led(cx+.17+i*.012, y+.008, d-.011, m) for i, m in enumerate((LEDG, LEDG, LEDA))]
    cols = [BLU, BLU, YLW, BLU, GRN, BLU, BLU, GRY, BLU, BLU, BLU, BLU, BLU]
    for k, (x, yy, i) in enumerate(SW):
        m = cols[k % len(cols)]; box(x, yy, d-.0015, .0112, .0088, .02, PALE, .0008); box(x, yy, d+.013, .0115, .0095, .014, m, .0025); e = -.245+(k % 4)*.008; sag = -.045-.006*(k % 5); cable([(x, yy, d+.019), (x, yy-.002, d+.036), (x-.012-.01*(k % 3), yy+sag*.5, d+.05+.003*(k % 3)), (cx+e+.06, y+sag-.012, d+.036), (cx+e+.014, y-.055-.006*(k % 4), d+.012), (cx+e+.01, y-.03, d-.05)], .0027, m, 10)
    SPOTS['network'] = (cx, y, d)
    # the recorder: a wide black box with two drive bays
    y = cy-.045; unit(y, .088, BODY); box(cx-.05, y+.002, d-.011, .3, .06, .003, plain('pgl', (.006, .007, .008), .07, 0, 1), .002); words('REC', cx-.175, y+.014, d-.0088, .0115, LEDA, align='LEFT', bold=True); words('CH 1 to 8', cx-.175, y-.009, d-.0088, .0095, emit('pw', (.8, .92, 1), 1.2), align='LEFT'); [glow_led(cx-.09+i*.0135, y+.014, d-.009, LEDG if i < 4 else MID, .0026) for i in range(8)]
    for i in range(2): box(cx+.145, y+(i-.5)*.032, d-.0105, .068, .026, .004, MID, .0015); box(cx+.170, y+(i-.5)*.032, d-.008, .008, .018, .003, BLACK, .001); glow_led(cx+.118, y+(i-.5)*.032, d-.0078, LEDG, .0018)
    SPOTS['recorder'] = (cx, y, d)
    y = cy-.17; unit(y, .07, BODY); [box(cx-.14+i*.035, y, d-.0112, .026, .03, .002, HOLE, .001) for i in range(5)]; box(cx+.15, y, d-.011, .03, .03, .003, RED, .002); glow_led(cx+.11, y, d-.011); words('BACKUP POWER', cx-.07, y+.025, d-.0112, .0065, PAPER)
    [cable([(cx-.1+i*.03, cy+h/2, .1), (cx-.1+i*.03, cy+h/2+.12, .06), (cx-.1+i*.03, cy+h/2+.9, .03)], .0045, m) for i, m in enumerate((BLU, BLU, BLU, GRY))]
    # the screen on the desk with four views, and the phone beside it
    def monitor(): box(0, .24, 0, .74, .43, .022, BLACK, .006); picture(0, .243, .0125, .722, .406, 'monitor', 1.5); box(0, .11, -.05, .05, .2, .012, MID, .003); box(0, .006, -.03, .26, .012, .19, MID, .004)
    move(grouped(monitor), at_(.34, .755, .17, 0, -6)); SPOTS['display'] = (.34, 1.0, .2)
    def phone(): box(0, .083, 0, .0775, .165, .0085, BLACK, .0038); picture(0, .083, .0046, .0725, .149, 'phone-cams', 1.6); box(0, .010, .006, .05, .012, .03, MID, .003); box(0, .045, -.022, .045, .1, .006, MID, .002, rx=.25)
    move(grouped(phone), at_(.055, .757, .50, -14, 14, 1.15)); SPOTS['remote'] = (.055, .85, .5)
    box(.40, .762, .50, .36, .014, .12, MID, .004); [box(.24+(i % 14)*.0245, .771, .458+(i//14)*.021, .0205, .006, .0175, BLACK, .002) for i in range(70)]; box(.66, .766, .50, .058, .022, .1, BLACK, .01)
    model('potted_plant_04', .93, .755, .22, 1.1, .4); light('AREA', -1.2, 2.3, 2.1, 34, '', (1, .84, .66), .9, (-.2, 1, 0)); light('AREA', 1.7, 1.7, 1.9, 15, '', (.62, .82, 1), .8, (0, 1, 0)); light('SPOT', -.5, 2.35, .9, 26, '', (1, .9, .78), .05, (-.56, 1.25, .2), .9); sky('qwantani_moonrise_puresky', .06, 150, (.6, .78, 1)); camera((-.02, 1.34, 1.72), (-.06, 1.155, .1), 41, 7, (-.2, 1.15, .3))

def desk():
    T = tex('xt', 'oak_wood_planks', .9, rough=.75); box(0, -.02, 0, 2.4, .04, 1.5, T, .004); M = Matrix.Rotation(-math.pi/2, 4, 'X')
    def flat(fn, x, z, turnby, y=0): move(grouped(fn), Matrix.Translation(P(x, y, z)) @ Matrix.Rotation(math.radians(turnby), 4, 'Z') @ M)
    def phone(): box(0, 0, .0045, .0785, .165, .0088, BLACK, .0042); picture(0, 0, .0093, .0735, .151, 'phone-chat', 1.15); box(-.04, .03, .0045, .0012, .02, .003, MID, .0004)
    flat(phone, -.155, .03, 9); SPOTS['phone'] = (-.155, .01, .03)
    def board_(): box(0, 0, .0015, .232, .325, .003, plain('pcl', (.05, .105, .09), .4, 0, .3), .0012); [picture(.0005*k, -.006+.0006*k, .0034+.0003*k, .21, .297, 'paper', 1, .75) for k in range(3)]; box(0, .147, .006, .1, .024, .006, ZINC, .002); cyl(0, .156, .012, .0055, .104, ZINC, 32, 'x')
    flat(board_, .125, .01, -7); SPOTS['paper'] = (.125, .005, .01)
    def pen(): tube([(0, -.062, 0), (0, .05, 0)], .0046, BLUEP, 6); tube([(0, .05, 0), (0, .066, 0)], .0049, ZINC, 6); turn(0, -.0745, 0, [(0, .0008), (.011, .0044), (.0125, .0046)], ZINC, 'y', 32); box(.0054, .04, 0, .0018, .04, .003, ZINC, .0006)
    flat(pen, .205, .085, 32, .0092); model('measuring_tape_01', -.3, 0, -.14, 1, .7); model('potted_plant_04', .36, 0, -.27, .9, .5)
    def cup(): o = turn(0, 0, 0, [(0, .032), (.003, .035), (.09, .041), (.092, .0395), (.0905, .038), (.03, .034), (.028, .002)], PALE, 'y', 64)
    move(grouped(cup), at_(-.045, 0, -.20)); cyl(-.045, .078, -.20, .0365, .002, plain('tea', (.10, .035, .01), .08, 0, .4), 48)
    light('AREA', -.9, .9, -.5, 9, '', (1, .86, .68), .45, (0, 0, 0)); light('AREA', .8, 1.1, .7, 5, '', (.74, .87, 1), .8, (0, 0, 0)); sky('kloppenheim_06_puresky', .22, 200); camera((.0, .50, .36), (.0, .0, -.005), 38, 4.5, (0, .005, .02))

{'starter': starter, 'watch': watch, 'desk': desk}[name]()
VIEW = os.environ.get('VIEW', '')
if VIEW: bpy.data.objects.remove(S.camera); camera(*{'phone': ((-.175, .30, .225), (-.118, .0, .018), 36, 4.5, (-.155, .01, .03)), 'paper': ((.02, .33, .27), (.085, .0, .0), 37, 5, (.11, .005, .01))}[VIEW])
import bpy_extras; bpy.context.view_layer.update(); S.render.resolution_x = 1800; S.render.resolution_y = 1130
print('SPOTS', json.dumps({k: [round(v, 3) for v in (lambda c: (c.x, 1-c.y))(bpy_extras.object_utils.world_to_camera_view(S, S.camera, P(*p)))] for k, p in SPOTS.items()}))
shoot(f'{HERE}/out/card-{name}{VIEW and '-'+VIEW}.exr', scale, spp, 1800, 1130)
