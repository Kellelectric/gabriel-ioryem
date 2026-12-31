# The pictures on the study cards: python cards.py <name> <scale> <samples>
import sys, os; from kit import *
name, scale, spp = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
STEELG = plain('steelg', (.60, .62, .63), .42, 0, .25); PAPER = plain('paper', (.86, .86, .84), .7); INK = plain('ink', (.02, .022, .025), .6); RED = plain('red', (.62, .02, .015), .35, 0, .3); ORANGE = plain('orange', (.9, .3, .02), .4, 0, .2); BLUEP = plain('bluep', (.012, .075, .24), .36, .1, .55); BRASS = plain('brass', (.8, .56, .24), .28, 1); RUBBER = plain('rubber', (.015, .015, .016), .72); IRON = plain('iron', (.17, .185, .2), .48, .35, .15); ZINC = plain('zinc', (.66, .68, .7), .33, 1)
BROWN, BLK, GRY, BLU, GRN, YLW = [plain('w'+k, c, .42, 0, .15) for k, c in (('br', (.16, .055, .02)), ('bk', (.012, .012, .013)), ('gr', (.3, .31, .32)), ('bl', (.015, .12, .5)), ('gn', (.02, .3, .06)), ('yl', (.85, .62, .03)))]

def pumps():
    F = tex('pf', 'concrete_floor_painted', 2.6, tint=(.62, .68, .7), rough=.55, bump=.5, gain=1.1); W1 = tex('pw', 'painted_plaster_wall', 3, tint=(.95, .94, .9), gain=1.35); W2 = tex('pw2', 'painted_plaster_wall', 3, tint=(.3, .42, .46), gain=.95, rough=.6)
    floor(14, 12, 0, F, 0, -2); box(0, 2.6, -4.6, 14, 4, .2, W1, 0); box(0, .6, -4.58, 14, 1.2, .2, W2, 0); box(0, 1.215, -4.47, 14, .03, .02, STEELG, .004); box(-6, 2, 0, .2, 5, 12, W1, 0); box(0, 4.4, -1, 14, .2, 12, CEIL, 0)
    for z in (-1.5, 1.6): box(0, .002, z+.0, 14, .004, .09, plain('ln', (.8, .5, .03), .5), 0)
    def unit(x0, z0, k=1):
        y = .92
        box(x0+.2, .13, z0, 3.0, .26, 1.05, KERB, .025); [box(x0+.15, .33, z0+s*.3, 2.6, .14, .09, IRON, .008) for s in (-1, 1)]; [box(x0+q, .33, z0, .09, .13, .6, IRON, .008) for q in (-1.1, -.2, .5, 1.3)]
        for q in (-1.05, .1, 1.3):
            for s in (-1, 1): cyl(x0+q, .415, z0+s*.3, .022, .03, ZINC, 6); cyl(x0+q, .44, z0+s*.3, .011, .05, ZINC, 12)
        # motor: cast body with cooling fins, end shields, fan cover
        mx = x0-.62; turn(mx, y, z0, [(-.42, .28), (-.42, .3), (.36, .3), (.36, .28)], BLUEP)
        for i in range(44):
            a = i/44*math.tau; c, s = math.cos(a), math.sin(a)
            if c < -.86 or (abs(s) < .33 and c > 0 and False): continue
            o = box(mx-.03, y+c*.335, z0+s*.335, .7, .075, .009, BLUEP, .003, rx=math.atan2(s, c))
        turn(mx, y, z0, [(.34, .2), (.34, .375), (.37, .385), (.41, .385), (.43, .36), (.45, .27), (.475, .16), (.5, .11), (.5, .05)], BLUEP); bolts(mx+.42, y, z0, .35, 8, ZINC, h=.03)
        turn(mx, y, z0, [(-.4, .2), (-.4, .385), (-.44, .385), (-.46, .372), (-.68, .368), (-.72, .35), (-.735, .31), (-.735, .05)], BLUEP); [cyl(mx-.737, y, z0, r, .006, BLACK, 48, 'x') for r in ()]
        for i in range(9): box(mx-.739, y-.24+i*.06, z0, .006, .026, 2*math.sqrt(max(.01, .28**2-(-.24+i*.06)**2)), BLACK, .001)
        for s in (-1, 1):
            for q in (-.28, .24): box(mx+q, y-.36, z0+s*.24, .16, .2, .12, BLUEP, .02); box(mx+q, y-.485, z0+s*.27, .18, .05, .17, BLUEP, .012); cyl(mx+q, y-.45, z0+s*.32, .018, .03, ZINC, 6)
        tb = z0+.38; box(mx+.05, y+.12, tb+.05, .3, .26, .2, BLUEP, .025); box(mx+.05, y+.12, tb+.165, .32, .28, .03, BLUEP, .012)
        for a in (-1, 1):
            for b in (-1, 1): cyl(mx+.05+a*.135, y+.12+b*.115, tb+.184, .011, .012, ZINC, 6, 'z')
        box(mx-.22, y+.02, z0+.372, .13, .085, .004, ZINC, .001); [box(mx-.22, y+.045-i*.017, z0+.3745, .11, .004, .001, INK, 0) for i in range(4)]
        cyl(mx+.05, y-.04, tb+.05, .032, .07, BRASS, 6); cable([(mx+.05, y-.06, tb+.05), (mx+.05, y-.25, tb+.06), (mx+.02, .36, tb+.16), (mx-.2, .06, tb+.32), (mx-.9, .035, tb+.3), (mx-1.9, .03, tb+.05)], .019, RUBBER)
        turn(mx-.02, y+.385, z0, [(0, .035), (.03, .035), (.03, .02)], ZINC, 'y', 24); bpy.ops.mesh.primitive_torus_add(major_radius=.045, minor_radius=.012, location=P(mx-.02, y+.45, z0), rotation=(math.pi/2, 0, 0), major_segments=40); o = bpy.context.object; o.data.materials.append(ZINC); o.data.shade_smooth()
        # shaft, coupling and its yellow guard
        cyl(x0+.07, y, z0, .032, .55, ZINC, 32, 'x'); turn(x0+.06, y, z0, [(-.1, .05), (-.1, .09), (-.02, .09), (-.02, .115), (.02, .115), (.02, .09), (.1, .09), (.1, .05)], IRON); bolts(x0+.03, y, z0, .095, 6, ZINC, h=.03)
        n = 24; v = []; f = []
        for a in (-.13, .25):
            for i in range(n+1): t = -2.0+i/n*2.6; v.append(P(x0+a, y+math.cos(t)*.165, z0+math.sin(t)*.165))
        f = [(i, i+1, n+2+i, n+1+i) for i in range(n)]; g = mesh('guard', v, f, YEL, True); m = g.modifiers.new('s', 'SOLIDIFY'); m.thickness = .006
        # pump: bearing frame, volute, flanges
        turn(x0+.36, y, z0, [(-.12, .05), (-.12, .1), (-.1, .115), (.12, .115), (.16, .15), (.2, .24), (.22, .25)], IRON); box(x0+.36, y-.28, z0, .1, .34, .24, IRON, .02); turn(x0+.3, y+.115, z0, [(0, .022), (.06, .022), (.065, .03), (.085, .03)], RED, 'y', 24)
        px = x0+.78; turn(px, y, z0, [(-.2, .1), (-.2, .335), (-.185, .35), (-.16, .35), (-.15, .33), (-.13, .345), (-.08, .385), (0, .4), (.08, .385), (.13, .34), (.155, .26), (.17, .17), (.26, .125), (.26, .19), (.3, .19), (.3, .05)], IRON); bolts(px-.205, y, z0, .315, 12, ZINC, h=.03); bolts(px+.255, y, z0, .16, 8, ZINC, h=.05)
        [box(px+.02, y-.36, z0+s*.2, .16, .3, .08, IRON, .02) for s in (-1, 1)]
        dz = z0+.0; turn(px, y+.3, dz, [(0, .15), (.18, .115), (.26, .115), (.26, .185), (.3, .185), (.3, .05)], IRON, 'y'); bolts(px, y+.6, dz, .155, 8, ZINC, 'y', h=.09)
        G = PIPE
        turn(px, y+.6, dz, [(0, .05), (0, .185), (.035, .185), (.035, .1), (.3, .1), (.3, .185), (.335, .185), (.335, .05)], G, 'y')
        vy = y+.6+.335; turn(px, vy, dz, [(.0, .185), (.035, .185), (.035, .11), (.09, .13), (.17, .165), (.25, .13), (.305, .11), (.305, .185), (.34, .185), (.34, .05)], BLUEP, 'y'); bolts(px, vy, dz, .155, 8, ZINC, 'y', h=.1); bolts(px, vy+.34, dz, .155, 8, ZINC, 'y', h=.1)
        turn(px, vy+.17, dz, [(.0, .11), (.2, .085), (.22, .11), (.25, .11), (.27, .06), (.36, .05), (.37, .016), (.55, .016)], BLUEP, 'z'); bpy.ops.mesh.primitive_torus_add(major_radius=.15, minor_radius=.014, location=P(px, vy+.17, dz+.47), rotation=(math.pi/2, 0, 0), major_segments=56); o = bpy.context.object; o.data.materials.append(RED); o.data.shade_smooth()
        for i in range(5): a = i/5*math.tau; tube([(px, vy+.17, dz+.47), (px+math.cos(a)*.15, vy+.17+math.sin(a)*.15, dz+.47)], .009, RED)
        turn(px, vy+.34, dz, [(0, .05), (0, .185), (.035, .185), (.035, .1), (1.0, .1), (1.0, .05)], G, 'y'); tube(curve([(px, vy+1.3, dz), (px, vy+1.46, dz), (px, vy+1.56, dz-.12), (px, vy+1.58, dz-.3)], 10), .1, G); cyl(px, vy+1.58, (dz-.3-4.5)/2, .1, dz-.3+4.5, G, 48, 'z')
        cyl(px, y+.78, dz+.13, .012, .1, BRASS, 16, 'z'); cyl(px, y+.86, dz+.18, .012, .1, BRASS, 16); turn(px, y+.98, dz+.16, [(0, .066), (.05, .066), (.052, .06)], ZINC, 'z', 48); cyl(px, y+.98, dz+.2125, .058, .003, PAPER, 48, 'z'); [box(px+math.cos(a)*.046, y+.98+math.sin(a)*.046, dz+.2148, .012, .002, .001, INK, 0, rz=a) for a in [math.radians(-45+i*27) for i in range(11)]]; box(px+.014, y+.995, dz+.2155, .05, .0035, .001, RED, 0, rz=.85)
        cyl(px+.3+.02, y, z0, .185, .04, G, 48, 'x'); cyl(px+1.2, y, z0, .1, 1.75, G, 48, 'x')
    PIPE = plain('pipe', (.05, .2, .13), .4, 0, .4)
    unit(-.2, 0); unit(-.2, -2.9)
    # starter panel, tray and lights on the back wall
    bx, bz = -2.3, -4.3; box(bx, 1.75, bz, 1.3, 1.7, .36, STEELG, .02); [box(bx+s*.325, 1.75, bz+.19, .63, 1.62, .025, STEELG, .012) for s in (-1, 1)]; [cyl(bx+s*.06, 1.75, bz+.21, .018, .02, BLACK, 24, 'z') for s in (-1, 1)]
    for i, c in enumerate(((1, .12, .06), (.15, 1, .3), (1, .62, .1))): cyl(bx-.5+i*.12, 2.3, bz+.215, .026, .03, emit(f'p{i}', c, 9 if i == 1 else .25), 24, 'z')
    for s in (-.36, .36): box(bx+s, 2.12, bz+.21, .13, .13, .02, BLACK, .006); box(bx+s, 2.125, bz+.2215, .11, .08, .002, PAPER, 0)
    box(0, 3.3, -4.42, 12, .02, .3, GALV, 0); box(0, 3.34, -4.27, 12, .09, .012, GALV, .003); [cable([(-6+0, 3.34+i*.004, -4.5+i*.035), (-2.7+i*.1, 3.34, -4.5+i*.035), (-2.62+i*.1, 3.1, -4.42), (-2.6+i*.1, 2.6, -4.38)], .014, RUBBER) for i in range(6)]
    for x, z in ((-2.4, .9), (1.4, .9), (-2.4, -2.2), (1.4, -2.2)): box(x, 3.9, z, 1.5, .07, .26, PLASTIC, .02); e = box(x, 3.86, z, 1.44, .02, .2, emit('tube', (1, .93, .82), 7), .008); light('AREA', x, 3.82, z, 55, '', (1, .9, .76), 1.4, (x, 0, z), sy=.25)
    light('AREA', 5.5, 2.6, 3.5, 60, '', (.75, .87, 1), 2.4, (-.5, 1, -.5)); model('korean_fire_extinguisher_01', -4.6, .9, -4.35, 1.05, 0)
    sky('boiler_room', .12, 60)
    camera((1.75, 1.62, 4.0), (-.05, 1.12, -.2), 39, 2.4, (-.1, 1.0, .35))

def board():
    W = tex('bw', 'painted_plaster_wall', 2.4, tint=(.95, .93, .88), gain=1.3); box(0, 0, -.2, 4, 3, .1, W, 0)
    BW, BH = .56, .74; [box(s*BW/2, 0, -.08, .004, BH, .14, STEELG, .001) for s in (-1, 1)]; [box(0, s*BH/2, -.08, BW, .004, .14, STEELG, .001) for s in (-1, 1)]; box(0, 0, -.148, BW, BH, .004, STEELG, 0)
    for s in (-1, 1): box(s*(BW/2-.01), 0, -.012, .024, BH-.044, .003, STEELG, .001); box(0, s*(BH/2-.01), -.012, BW, .024, .003, STEELG, .001)
    MCB = plain('mcb', (.80, .81, .80), .42, 0, .1); LEV = plain('lev', (.02, .022, .025), .35, 0, .2); LEVR = plain('levr', (.5, .015, .012), .35, 0, .2); HOLE = plain('hole', (.008, .008, .008), .8)
    ZB = -.095; q = random.Random(4); bend = []
    def rail(y): box(0, y, ZB-.03, BW-.05, .035, .008, ZINC, .001)
    def mcb(x, y, rating, state, wires):
        w = .0174; box(x, y, ZB+.0, w, .084, .046, MCB, .0012); box(x, y, ZB+.034, w, .046, .024, MCB, .0015)          # body and nose
        up = state == 'on'; box(x, y+(.0075 if up else -.0075 if state == 'off' else -.002), ZB+.052, .0085, .013, .017, LEV if state == 'on' else ORANGE, .0018, rx=(-.45 if up else .45)); box(x, y, ZB+.0455, .011, .027, .003, HOLE, .0006)
        box(x, y-.0165, ZB+.0463, .007, .004, .001, GRN if not up else RED, 0); words(rating, x, y+.0185, ZB+.0466, .0062, INK, bold=True); box(x, y-.0205, ZB+.0462, .012, .0006, .0004, BLU, 0)
        for s in (-1, 1): cyl(x, y+s*.033, ZB+.0225, .0042, .003, HOLE, 20, 'z'); cyl(x, y+s*.033, ZB+.0215, .0034, .003, ZINC, 20, 'z'); box(x, y+s*.033, ZB+.0232, .0052, .0008, .0006, HOLE, 0); box(x, y+s*.0422, ZB+.008, .008, .001, .009, HOLE, 0)
        if wires: a = q.uniform(-.003, .003); cable([(x, y-.041, ZB+.006), (x, y-.055, ZB+.007), (x+a, y-.072, ZB+.001), (x+a*2, y-.105, ZB-.012)], .00215, wires, 8); cyl(x, y-.046, ZB+.006, .0027, .009, wires, 14)
    ys = (.2, .0, -.2); C = (BROWN, BLK, GRY)
    for r, y in enumerate(ys):
        rail(y); n = 12
        for s in (-1, 1): box(0, y-.1, ZB-.02, BW-.05, .046, .05, PLASTIC, .001) if s == 1 else None
        for i in range(26): box(-BW/2+.04+i*(BW-.08)/25, y-.0775, ZB-.016, .012, .004, .044, HOLE if i % 1 else PLASTIC, .0005)
        words(f'{"ABC"[r]}', -BW/2+.022, y, -.009, .012, INK)
        for i in range(n):
            x = -.0175*1.02*(n-1)/2+i*.0175*1.02+.02; k = r*n+i
            mcb(x, y, ('C32' if i < 3 else 'C20' if i < 7 else 'C10') if r else ('C20' if i < 6 else 'C16'), 'trip' if (r, i) == (1, 7) else 'off' if (r, i) in ((2, 10), (2, 11)) else 'on', C[i % 3] if (r, i) not in ((2, 10), (2, 11)) else None)
        box(.02, y+.0465, ZB+.007, n*.0178, .012, .012, BLU if r == 9 else COPPER, .0008); box(.02, y+.0505, ZB+.012, n*.0178, .01, .016, plain('comb', (.45, .47, .48), .5), .001)
    # main isolator on the left of the top row
    for r, y in enumerate(ys): 
        for i in range(12): box(-.0175*1.02*5.5+i*.0175*1.02+.02, y-.0245, ZB+.0465, .013, .005, .0005, PAPER, 0)
    x, y = -.205, .2; box(x, y, ZB+.004, .07, .086, .05, MCB, .002); box(x, y, ZB+.038, .07, .047, .024, MCB, .002); box(x, y+.008, ZB+.056, .05, .013, .02, LEVR, .003, rx=-.45); words('MAIN SWITCH 100A', x, y-.017, ZB+.0504, .0058, INK, bold=True)
    for i, c in enumerate(C): cyl(x-.022+i*.022, y+.034, ZB+.03, .006, .003, ZINC, 20, 'z'); cable([(x-.022+i*.022, y+.043, ZB+.01), (x-.022+i*.022, y+.075, ZB+.012), (x-.022+i*.02, y+.12, ZB+.01), (x-.02+i*.018, y+.2, ZB)], .0062, c)
    # neutral and earth bars at the bottom
    for yy, c, x0 in ((-.332, BLU, -.12), (-.332, GRN, .12)):
        box(x0, yy, ZB-.01, .2, .012, .012, BRASS, .001); [box(x0+s*.09, yy, ZB-.025, .014, .03, .02, c, .002) for s in (-1, 1)]
        for i in range(12): xx = x0-.083+i*.0151; cyl(xx, yy, ZB-.002, .0036, .005, ZINC, 16, 'z'); cable([(xx, yy+.006, ZB-.01), (xx+q.uniform(-.002, .002), yy+.02, ZB-.006), (xx+q.uniform(-.006, .006), yy+.045, ZB-.016)], .002, c, 8)
    # door, open to the left, with the circuit list
    D = Matrix.Rotation(0, 3, 'X'); a = math.radians(112); dx, dz = -BW/2, -.012; mid = lambda u, off=0: (dx+math.cos(a)*u+math.sin(a)*off, dz+math.sin(a)*u-math.cos(a)*off)
    X, Z = mid(BW/2); box(X, 0, Z, BW, BH, .004, STEELG, .001, ry=-a); 
    X, Z = mid(BW/2, .004); box(X, .06, Z, .3, .4, .001, PAPER, 0, ry=-a)
    for i in range(15): X, Z = mid(BW/2, .005); box(X, .235-i*.024, Z, .26, .0008, .0004, GRY, 0, ry=-a)
    # meter in front, reading the supply
    MY = plain('my', (.82, .5, .015), .5); mx, my, mz = .2, -.27, .1
    def at(u, v, w): return mx+u, my+v*.94, mz+w-v*.3
    for u, v, w, W_, H_, D_, m, b in ((0, 0, 0, .088, .182, .04, MY, .012), (0, 0, .012, .076, .168, .03, RUBBER, .008)): box(*at(u, v, w), W_, H_, D_, m, b, rx=-.3)
    lcd = emit('lcd', (.42, .56, .4), .5); box(*at(0, .05, .0272), .06, .034, .002, lcd, .001, rx=-.3); t = words('0.0', *at(.005, .049, .0295), .027, INK, bold=True); t.rotation_euler.x -= .3; t = words('V~', *at(.024, .061, .0295), .007, INK); t.rotation_euler.x -= .3
    o = turn(0, 0, 0, [(0, .021), (.008, .02), (.01, .017)], BLACK, 'z', 48); o.location = P(*at(0, -.012, .027)); o.rotation_euler.x = -.3; box(*at(0, -.004, .0385), .003, .015, .002, PAPER, .0005, rx=-.3)
    for i in range(9): aa = math.radians(210-i*30); box(*at(math.cos(aa)*.028, -.012+math.sin(aa)*.026, .0275), .003, .003, .0006, PAPER if i % 3 else ORANGE, 0, rx=-.3)
    for i, m in enumerate((BLACK, RED, YLW)): o = turn(0, 0, 0, [(0, .0068), (.004, .0066), (.0042, .003)], m, 'z', 32); o.location = P(*at(-.022+i*.022, -.066, .027)); o.rotation_euler.x = -.3
    def probe(tip, back, m, plug):
        t, b = Vector(tip), Vector(back); d = (b-t).normalized(); tube([tuple(t), tuple(t+d*.018)], .0009, ZINC); tube([tuple(t+d*.018), tuple(t+d*.032)], .0028, m); tube([tuple(t+d*.032), tuple(t+d*.036)], .0066, m); tube([tuple(t+d*.036), tuple(t+d*.125)], .0046, m); [tube([tuple(t+d*(.05+i*.007)), tuple(t+d*(.053+i*.007))], .0052, m) for i in range(8)]
        e = t+d*.125; cable([tuple(e), tuple(e+d*.05), tuple(e+Vector((.05, -.09, .05))), tuple(Vector(plug)+Vector((0, -.1, .06))), tuple(Vector(plug)+Vector((0, -.02, .02))), plug], .0021, m)
    tx = -.0175*1.02*5.5+7*.0175*1.02+.02; probe((tx, -.033, ZB+.0225), (tx+.035, -.075, ZB+.13), RED, at(0, -.066, .032)); probe((-.1, -.332, ZB+.0), (-.06, -.385, ZB+.13), RUBBER, at(-.022, -.066, .032))
    light('AREA', -.5, .9, 1.3, 20, '', (1, .93, .84), .7, (0, 0, -.1)); light('AREA', 1.3, .2, 1.0, 5, '', (.75, .87, 1), .6, (0, 0, -.1)); light('SPOT', .05, .5, .55, 9, '', (1, .95, .88), .03, (.04, -.02, -.1), .9)
    sky('auto_service', .12, 0); camera((.15, .05, .86), (.045, -.03, -.06), 35, 5.6, (tx, 0, -.05))

def car(x, z, paint, ry=0, L=4.35):
    """A small electric hatchback, facing +z. Only ever seen out of focus, so the body is one smooth skin."""
    st = [(0, .52, .50, .50, 0), (.04, .62, .72, .60, 0), (.3, .79, .80, .68, 0), (.75, .87, .90, .76, 0), (1.15, .895, .98, .83, .12), (1.45, .9, 1.16, .88, .62), (1.8, .9, 1.38, .9, .64), (2.15, .9, 1.50, .92, .63), (2.7, .9, 1.535, .93, .62), (3.3, .9, 1.51, .94, .60), (3.75, .885, 1.43, .95, .57), (4.05, .86, 1.24, .95, .52), (4.25, .80, .98, .92, .4), (4.33, .70, .80, .78, 0), (4.35, .6, .55, .55, 0)]
    N = 11; v = []; f = []; mats = []
    for d, w, top, sh, g in st:
        g = g or w*.8; row = [(0, top), (g*.6, top-.008), (g*.93, top-.045), ((g+w)/2*.99, (top+sh)/2+.01), (w*.985, sh+.01), (w, sh-.07), (w*1.005, .6 if sh > .62 else sh-.1), (w*.99, .42), (w*.95, .28), (w*.8, .2), (0, .19)]
        for u, h in row: v.append(P(u, h, -d))
        for u, h in row[1:-1]: v.append(P(-u, h, -d))
    K = 20; ring = list(range(N))+[N+8-i for i in range(9)]
    for j in range(len(st)-1):
        for i in range(K): a, b = ring[i], ring[(i+1) % K]; f.append((j*K+a, j*K+b, (j+1)*K+b, (j+1)*K+a)); side = i in (2, 3, 16, 17); mats.append(1 if (side and 5 <= j <= 10) or (i in (0, 1, 18, 19) and (j in (4, 5, 6) or j in (10, 11))) or (i in (2, 17) and j in (4, 5)) else 0)
    f += [tuple(ring), tuple((len(st)-1)*K+r for r in ring)]; mats += [0, 0]
    o = fix(mesh('car', v, f, paint, True)); o.data.materials.append(DARKG); [setattr(p, 'material_index', m) for p, m in zip(o.data.polygons, mats)]; m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 3
    parts = [o]
    for d in (.86, 3.5):
        for s_ in (-1, 1):
            parts += [cyl(s_*.82, .335, -d, .385, .2, BLACK, 48, 'x'), turn(s_*.80, .315, -d, [(-.1, .2), (-.1, .30), (-.07, .318), (.07, .318), (.1, .30), (.1, .2)], RUBBER, 'x'), cyl(s_*.895, .315, -d, .205, .015, ZINC, 40, 'x')]
            for i in range(5): a = i/5*math.tau; parts.append(box(s_*.905, .315+math.cos(a)*.1, -d+math.sin(a)*.1, .012, .2, .05, IRON, .006, rx=a))
    for s_ in (-1, 1): parts += [box(s_*.60, .655, -.105, .36, .085, .16, DARKG, .035, ry=s_*.62), box(s_*.585, .672, -.055, .27, .016, .12, HEAD, .007, ry=s_*.62), box(s_*.93, .985, -1.5, .22, .13, .1, paint, .045), box(s_*.86, .955, -1.5, .16, .035, .05, BLACK, .01), box(s_*.62, .80, -4.22, .4, .07, .1, TAILL, .03)]
    parts += [box(0, .42, -.02, 1.0, .16, .05, BLACK, .02), box(0, .34, -.01, .5, .1, .03, PAPER, .004)]
    M = Matrix.Translation(P(x, 0, z)) @ Matrix.Rotation(ry, 4, 'Z')
    for q in parts: q.matrix_world = M @ q.matrix_world
    return M

def audi(x, front):
    # "Audi e-Tron GT" by gbarzu, CC BY 4.0
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.environ.get('AUDI', f'{HERE}/a/etron.glb')); new = [o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update()
    g = next(o for o in new if 'Ground' in o.name); print('G', [tuple(round(c, 3) for c in (g.matrix_world.to_3x3() @ Vector(e)).normalized()) for e in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]); ax = [(g.matrix_world.to_3x3() @ Vector(e)).normalized() for e in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]; n = max(ax, key=lambda q: abs(q.z)); n = n if n.z > 0 else -n
    ms = [o for o in new if o.type == 'MESH' and o is not g and 'Binnana' not in [s.material.name for s in o.material_slots if s.material]]; tilt = n.rotation_difference(Vector((0, 0, 1))).to_matrix().to_4x4(); k = .01
    pts = [tilt @ (o.matrix_world @ v.co) for o in ms for v in list(o.data.vertices)[::7]]; ty = [tilt @ (o.matrix_world @ v.co) for o in ms if any(s.material and s.material.name.startswith('rubber') for s in o.material_slots) for v in list(o.data.vertices)[::3]]
    body = [p for p in pts]; cx = (min(p.x for p in ty)+max(p.x for p in ty))/2; lo = min(p.z for p in ty); nose = min(p.y for p in body); k = 4.99/(max(p.y for p in body)-nose); print('AUDI', [round(q*k, 2) for q in (cx, lo, nose)], 'k', k, 'n', n[:], 'width', (max(p.x for p in ty)-min(p.x for p in ty))*k)
    M = Matrix.Translation(P(x, 0, front)) @ Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -nose, -lo)) @ tilt
    for o in ms: w = M @ o.matrix_world; o.parent = None; o.matrix_world = w
    for o in new:
        if o not in ms: o.hide_render = True

def charger():
    global DARKG, HEAD, TAILL
    DARKG = plain('darkg', (.01, .012, .014), .05, 0, 1); HEAD = emit('head', (.85, .93, 1), 3); TAILL = emit('tail', (1, .05, .03), 1.5)
    W = tex('cw', 'plastered_wall_04', 3, tint=(1, .955, .88), rough=1.1, bump=.8, gain=1.5); ST = STONE; PV2 = tex('cpv', 'concrete_pavers_02', 2.2, tint=(.98, .93, .86), bump=1.3, gain=1.15, rough=.55)
    floor(30, 30, 0, PV2, 6, -6); box(-.1, 1.7, -4, .2, 3.4, 12, W, 0); box(4, 1.6, -8.6, 9, 3.2, .3, ST, .01); box(3.2, 3.3, -3.6, 6.8, .22, 10, SLAB, .02); box(3.2, 3.18, -3.6, 6.6, .02, 9.8, WOOD, 0); [box(6.4, 1.6, z, .22, 3.2, .22, DARK, .01) for z in (.9, -8)]
    for x in (1.2, 3.0, 4.8):
        for z in (.2, -2.2, -4.6, -7): d = cyl(x, 3.165, z, .06, .012, emit('dl', WARM, 26) if (x, z) == (1.2, .2) else bpy.data.materials['dl'], 24); cyl(x, 3.168, z, .08, .01, ALU, 24); light('SPOT', x, 3.14, z, 60, '', (1, .72, .44), .05, (x, 0, z), 2.0)
    # the charger: a rounded body with a light ring and a cable rest
    X, Y, Z = 0, 1.36, 0; body = plain('chw', (.84, .85, .85), .3, 0, .5); face = plain('chf', (.012, .013, .015), .1, 0, 1)
    box(X+.05, Y, Z, .1, .40, .245, body, .045); box(X+.103, Y+.035, Z, .012, .27, .19, face, .0055); 
    ring = emit('ring', (.12, 1, .42), 14); bpy.ops.mesh.primitive_torus_add(major_radius=.052, minor_radius=.0032, location=P(X+.1105, Y+.075, Z), rotation=(0, math.pi/2, 0), major_segments=96); o = bpy.context.object; o.data.materials.append(ring); o.data.shade_smooth()
    LT = emit('lt', (.9, .97, 1), 2.4); words('7.4 kW', X+.1095, Y+.075, Z, .02, LT, 'x', bold=True); words('Charging', X+.1095, Y-.012, Z, .0165, LT, 'x'); words('62%', X+.1095, Y-.045, Z, .026, emit('lt2', (.2, 1, .5), 3), 'x', bold=True)
    box(X+.11, Y-.155, Z, .02, .05, .07, face, .009); cyl(X+.04, Y-.215, Z-.07, .016, .05, RUBBER, 24)
    # cable: two loops on the hook, then away to the car
    hx = X+.075; turn(X, Y-.42, Z-.02, [(0, .05), (.09, .05), (.09, .075), (.105, .075), (.105, .02)], RUBBER, 'x', 40)
    pts = [(X+.04, Y-.24, Z-.07), (X+.045, Y-.32, Z-.10)]
    for i in range(25): a = math.radians(150+i*30); r = .165+.004*i/3; pts.append((hx-.03+.0022*i, Y-.50+math.sin(a)*r*1.12, Z-.02-math.cos(a)*r))
    port = (.62, .86, -1.2); pts += [(X+.12, .55, Z-.12), (X+.2, .12, Z-.3), (X+.32, .035, Z-.55), (X+.46, .06, Z-.9), (X+.50, .42, Z-1.16), (port[0]-.17, port[1]-.04, port[2])]; cable(pts, .0095, RUBBER, 10)
    tube([(port[0]-.19, port[1]-.05, port[2]), (port[0]-.06, port[1], port[2])], .026, body); cyl(port[0]-.03, port[1], port[2], .036, .07, BLACK, 32, 'x')
    cyl(port[0]+.02, port[1], port[2], .062, .06, BLACK, 32, 'x'); e = cyl(port[0]-.012, port[1]+.075, port[2], .008, .02, emit('pl', (.12, 1, .42), 4), 20, 'x')
    audi(1.57, -.34); light('AREA', 5.5, 2.2, 2.5, 40, '', (.6, .75, 1), 2, (1, .8, -2)); light('AREA', 1.0, 2.6, 1.6, 9, '', (1, .85, .66), .5, (0, 1.3, 0))
    pl = load('pachira_aquatica_01'); [put(pl[f'pachira_aquatica_01_{q}_d'], x, 0, z, 1.4, x) for x, z in ((3.6, -8), (5.2, -7.9)) for q in ('bark', 'leaves')]
    sky('qwantani_moonrise_puresky', .05, 40, (.6, .78, 1)); camera((1.2, 1.4, 2.0), (.33, 1.17, -.1), 35, 1.5, (.11, 1.4, 0))

def office():
    F, D = 3.7, 7; bw = 1.55; NX, NZ = 14, 9; GL = GLASS; q = random.Random(12); BR = tex('obr', 'painted_plaster_wall', 3, tint=(.95, .94, .92), gain=1.35); CL = tex('ocl', 'stacked_stone_wall', 2.4, tint=(.62, .56, .5), bump=1.4, gain=.85)
    W, Dp = NX*bw, NZ*bw; CARP = plain('carp', (.16, .18, .2), .95); COOL = [emit(f'pan{i}', c, s) for i, (c, s) in enumerate((((1, .93, .82), 7), ((1, .84, .64), 6), ((.92, .97, 1), 6.5)))]; DESK = plain('desk', (.62, .55, .46), .5); SCR = emit('scr', (.5, .72, 1), 1.6)
    ground = floor; ground(500, 500, 0, tex('og', 'concrete_pavers_02', 2.4, tint=(.95, .93, .9), wet=1, gain=1), 0, 0); floor(500, 9, .02, ROAD, 0, 17.5); [box(0, .07, z, 500, .16, .3, KERB, .02) for z in (12.9, 22.1)]; [box(i*5, .03, 17.5, 1.9, .006, .13, PAPER, 0) for i in range(-14, 15)]
    ROAD.node_tree.nodes['WET'].outputs[0].default_value = .8
    for k in range(D+1): box(0, k*F+.16, 0, W+.5, .34, Dp+.5, SLAB, .02)
    box(0, D*F+.75, 0, W+.4, .9, Dp+.4, BR, .02); box(3, D*F+2.2, -2, 7, 2.2, 5, BR, .02); [model('exterior_aircon_unit', -6+i*1.6, D*F+1.2, 3, 1.1, 0) for i in range(4)]
    box(-W/2-1.6, (D*F+2.4)/2, .6, 3.4, D*F+2.4, Dp+1.4, CL, .02); [box(-W/2-1.6, k*F+2.1, Dp/2+1.32, 1.5, 1.9, .08, emit(f'st{k}', (1, .84, .62), 1.5 if k % 3 else .5), 0) for k in range(D)]
    for k in range(D):
        y0 = k*F+.33; top = (k+1)*F-.03; h = top-y0
        for wing in range(3):
            x0 = -W/2+W*wing/3; lit = q.random() < .72 or k == 0; pan = q.choice(COOL); xm = x0+W/6
            box(xm, top-.35, 0, W/3-.05, .03, Dp-.4, CEIL, 0); 
            if wing: box(x0, y0+h/2-.2, 0, .1, h-.4, Dp-1, INNER, 0)
            if lit:
                for a in range(3):
                    for b in range(5): box(x0+(a+.5)*W/9, top-.375, -Dp/2+(b+.5)*Dp/5, 1.2, .02, .3, pan, 0)
                light('AREA', xm, top-.42, Dp*.18, 95 if k else 170, '', (1, .86, .68), 4, (xm, 0, Dp*.18), sy=4)
            for a in range(3):
                for b in range(4):
                    if q.random() < .8 and k: X_, Z_ = x0+(a+.5)*W/9, Dp/2-1.7-b*2.6; box(X_, y0+.74, Z_, 1.5, .04, .75, DESK, .004); box(X_, y0+.36, Z_, 1.4, .7, .03, DESK, 0); box(X_, y0+1.05, Z_-.1, .56, .33, .02, BLACK, .003); (box(X_, y0+1.05, Z_+.0-.085, .53, .3, .004, SCR, 0) if q.random() < .4 else None); box(X_+.1, y0+.62, Z_+.7, .46, .9, .1, CARP, .04)
        box(0, y0+h/2, -2.2, W-3, h, .12, INNER, 0) if k else None
        # curtain wall
        for face in ('z', 'x'):
            n = NX if face == 'z' else NZ
            for i in range(n+1):
                u = -n*bw/2+i*bw; (box(u, y0+h/2, Dp/2+.05, .06, h, .16, DARK, .005) if face == 'z' else box(W/2+.05, y0+h/2, u, .16, h, .06, DARK, .005))
                if i < n:
                    c = u+bw/2; tilt = q.uniform(-.004, .004)
                    if face == 'z': box(c, y0+h/2, Dp/2+.02, bw-.05, h, .016, GL, 0, ry=tilt); box(c, y0+.95, Dp/2+.05, bw, .045, .1, DARK, .003)
                    else: box(W/2+.02, y0+h/2, c, .016, h, bw-.05, GL, 0, ry=tilt); box(W/2+.05, y0+.95, c, .1, .045, bw, DARK, .003)
                    if q.random() < .3 and k: hh = q.choice((.5, .9, 1.5)); (box(c, top-hh/2, Dp/2-.12, bw-.1, hh, .01, PAPER, 0) if face == 'z' else box(W/2-.12, top-hh/2, c, .01, hh, bw-.1, PAPER, 0))
    for i in range(0, NX+1, 2): box(-W/2+i*bw, D*F/2+1.9, Dp/2+.42, .09, D*F-3.6, .5, ALU, .01)
    box(2.2, 3.25, Dp/2+1.9, 7.5, .22, 3.6, SLAB, .02); [cyl(2.2+s*3.2, 1.6, Dp/2+3.2, .09, 3.2, STEEL, 24) for s in (-1, 1)]; [light('SPOT', 2.2+a, 3.1, Dp/2+2, 60, '', (1, .78, .52), .05, (2.2+a, 0, Dp/2+2), 1.9) for a in (-2.4, 0, 2.4)]
    # the supply: transformer and feeder pillars inside a fence, at the corner of the building
    tx, tz = W/2+2.6, Dp/2+1.6; box(tx, .16, tz, 3.4, .3, 2.6, KERB, .02); box(tx, 1.15, tz, 1.5, 1.5, .95, GALV, .03); [box(tx-.62+i*.14, 1.1, tz+.56, .03, 1.2, .2, GALV, .004) for i in range(10)]; [cyl(tx-.45+i*.45, 2.1, tz, .06, .45, plain('por', (.25, .1, .06), .25, 0, 1) if i == 0 else bpy.data.materials['por'], 20) for i in range(3)]; model('utility_box_02', tx+3.0, 0, tz+.6, 1.25, 0); light('SPOT', tx+1, 4.2, tz+3.4, 120, '', (1, .8, .55), .1, (tx, 1, tz), 1.3)
    tr = {n: load(n)[k] for n, k in (('tree_small_02', 'tree_small_02_LOD1'), ('island_tree_01', 'island_tree_01_LOD1'))}
    for x, z, s_, k in ((-9.5, 11.2, 1.35, 'tree_small_02'), (-3.6, 11.4, 1.2, 'island_tree_01'), (24, 6, 1.6, 'tree_small_02'), (29, -4, 1.8, 'island_tree_01'), (21, -16, 1.8, 'tree_small_02'), (-22, 10, 1.7, 'tree_small_02')): put(tr[k], x, 0, z, s_, x, 2); light('SPOT', x+.7, .2, z+.9, 60, '', WARM, .05, (x, 4, z), 1.1)
    for x, z, w, h in ((34, -34, 16, 17), (-34, -26, 18, 22), (54, -20, 18, 12)):
        box(x, h/2, z, w, h, 14, q.choice((BR, CREAM)), 0); [box(x-w/2+1.4+i*2.3, 2+j*3.2, z+7.03, 1.5, 1.6, .06, DARKG2 if q.random() < .5 else bpy.data.materials['st1'], 0) for i in range(int(w/2.3)) for j in range(int(h/3.3))]
    for i in range(70): x = q.uniform(-150, 60); put(tr[q.choice(list(tr))], x, 0, q.uniform(-70, -36), q.uniform(1.4, 2.3), x, 2)
    for i in range(26): x = -150+i*8.6; w = q.uniform(8, 12); h = q.choice((3.4, 6.4, 6.4, 9.6)); z = -52-q.uniform(0, 26); m = q.choice((BR, CREAM, WHITE)); box(x, h/2, z, w, h, 9, m, 0); box(x, h+.2, z, w+.8, .3, 9.8, SLAB, .01); [box(x-w/2+1.5+a*2.4, 1.7+b*3.1, z+4.53, 1.3, 1.3, .06, DARKG2 if q.random() < .5 else bpy.data.materials['st1'], 0) for a in range(int(w/2.6)) for b in range(int(h/3))]
    for i, o in enumerate((-4, 6, 16)): light('POINT', o, 6.5, 21, 130, '', (1, .62, .3), .2)
    sky('belfast_sunset_puresky', .16, 205); camera((23, 1.7, 37), (-.4, 1.7, 0), 52); S.camera.data.shift_y = .35
DARKG2 = plain('dg2', (.02, .025, .03), .08)

def smart():
    W = tex('sw', 'plastered_wall_04', 3, tint=(1, .96, .9), bump=.35, gain=1.6); FL = tex('sf', 'laminate_floor_02', 2.2, rough=.6, bump=.4); NEAR = tex('sn', 'plastered_wall_04', 1.6, tint=(.62, .66, .63), bump=.5, gain=1.15)
    floor(12, 12, 0, FL, -1, -3); box(-1, 3.0, -3, 12, .1, 12, CEIL, 0); box(-1, 2.86, -3.2, 5.6, .04, 4.6, CEIL, .01); box(-1, 1.5, -7, 12, 3, .2, W, 0) if False else None; box(-5.2, 1.5, -3, .2, 3, 10, W, 0); box(3.4, 1.5, -3, .2, 3, 10, W, 0)
    for x, w in ((-4.7, 1.2), (2.9, 1.2)): box(x, 1.5, -6.9, w, 3, .2, W, 0)
    box(-.9, 2.85, -6.9, 6.5, .3, .2, W, 0); box(-.9, 1.4, -6.95, 6.4, 2.75, .012, GLASS, 0); [box(-4.1+i*1.28, 1.4, -6.95, .06, 2.75, .08, DARK, .004) for i in range(6)]; curtain(-3.3, .02, 2.72, -6.55, 1.9, clothmat('sc', (.8, .73, .62)), amp=.05); curtain(1.7, .02, 2.72, -6.55, 1.5, bpy.data.materials['sc'], amp=.05)
    cove = emit('cove', (1, .72, .42), 8); [box(x, 2.9, -3.2, w, .012, .012 if False else d, cove, 0) for x, w, d in ((-3.86, .02, 4.6), (1.86, .02, 4.6))]; [box(-1, 2.9, z, 5.7, .012, .02, cove, 0) for z in (-5.56, -.84)]
    for x in (-2.8, -1, .8):
        for z in (-4.6, -1.8): cyl(x, 2.836, z, .045, .01, EM['own'], 24); light('SPOT', x, 2.82, z, 70, '', NEUT, .04, (x, 0, z), 1.7)
    box(-1.1, .012, -3.9, 3.8, .02, 2.8, RUG, .005); model('sofa_02', -3.6, 0, -3.9, 1.25, math.pi/2); model('modern_coffee_table_01', -1.3, .02, -3.8, 1.25, 0); model('mid_century_lounge_chair', .5, 0, -4.9, 1.05, -.6); model('potted_plant_01', -4.4, 0, -6.1, 1.8, 0); model('potted_plant_02', 2.2, 0, -6.2, 1.6, 1)
    for x, z, y in ((-1.3, -3.8, 1.85), (-.75, -3.5, 2.05), (-1.8, -3.45, 2.15)): tube([(x, y, z), (x, 2.85, z)], .004, BLACK); turn(x, y-.2, z, [(0, .13), (.02, .135), (.1, .11), (.2, .03)], DARK, 'y', 48); cyl(x, y-.185, z, .1, .01, bpy.data.materials['em_own'], 32); light('POINT', x, y-.25, z, 14, '', WARM, .06)
    # the near wall with the touch panel and keypad
    box(.95, 1.5, .55, 1.6, 3, .16, NEAR, .004); wx = .12; x0, y0, z0 = .335, 1.46, .634
    BZ = plain('bz', (.012, .013, .015), .09, 0, 1); box(x0, y0, z0+.005, .272, .176, .012, BZ, .0055); box(x0, y0, z0+.0113, .252, .156, .0004, emit('scrn', (.012, .03, .028), .6), 0)
    zt = z0+.0118; LT = emit('ltx', (.94, .97, 1), 1.5); DIM = emit('dim', (.55, .68, .66), .9); AMB = emit('amb', (1, .62, .12), 2.2); TIL = emit('til', (.022, .045, .043), 1.0); TON = emit('ton', (.045, .15, .125), 1.0)
    words('21:40', x0-.118, y0+.057, zt, .024, LT, align='LEFT', bold=True); words('Evening', x0-.118, y0+.032, zt, .0125, AMB, align='LEFT'); words('26°', x0+.118, y0+.054, zt, .021, LT, align='RIGHT')
    for i, (a, b, on) in enumerate((('Lights', '40%', 1), ('Cooling', '24°', 1), ('Curtains', 'Closed', 1), ('Pump', 'Off', 0), ('Gate', 'Locked', 1), ('Battery', '88%', 1))):
        X_, Y_ = x0-.0815+(i % 3)*.0815, y0-.008-(i//3)*.047; box(X_, Y_, zt-.0001, .076, .042, .0004, TON if on else TIL, .0002); words(a, X_-.032, Y_+.009, zt+.0004, .0092, DIM, align='LEFT'); words(b, X_-.032, Y_-.008, zt+.0004, .0125, LT if on else DIM, align='LEFT', bold=True)
    box(x0, y0-.19, z0+.004, .09, .09, .009, PLASTIC, .003)
    for i in range(4): X_, Y_ = x0-.021+(i % 2)*.042, y0-.169-(i//2)*.042; box(X_, Y_, z0+.0095, .039, .039, .004, PLASTIC, .0012); cyl(X_, Y_-.013, z0+.0117, .0014, .0006, AMB if i == 0 else LT, 16, 'z')
    light('AREA', -1, 2.7, -3.4, 60, '', NEUT, 3, (-1, 0, -3.4)); light('AREA', -.6, 2.3, 1.7, 10, '', (1, .85, .66), .6, (.4, 1.4, .6)); sky('qwantani_moonrise_puresky', .07, 150, (.6, .78, 1)); camera((-.17, 1.5, 1.95), (.42, 1.40, .0), 34, 3.2, (.33, 1.44, .63))

{'pumps': pumps, 'board': board, 'charger': charger, 'office': office, 'smart': smart}[name]()
HERO = os.environ.get('HERO')
if HERO:
    # daylight in one light group and every lamp, screen and panel in another, so the page can bring the power on
    V = S.view_layers[0]; [V.lightgroups.add(name=g) for g in ('sky', 'own')]; S.world.lightgroup = 'sky'
    for o in S.objects:
        if o.type == 'LIGHT' or (o.type in ('MESH', 'FONT', 'CURVE') and any(s.material and s.material.node_tree and any(n.type == 'EMISSION' or (n.type == 'BSDF_PRINCIPLED' and n.inputs['Emission Strength'].default_value > 0 and (n.inputs['Emission Color'].links or max(n.inputs['Emission Color'].default_value[:3]) > 0)) for n in s.material.node_tree.nodes) for s in o.material_slots)): o.lightgroup = 'own'
    if os.environ.get('CAM'): v = [float(q) for q in os.environ['CAM'].split(',')]; bpy.data.objects.remove(S.camera); camera(v[:3], v[3:6], v[6], v[7] or None, v[8:11] if len(v) > 10 else None)
    cd = S.camera.data; cd.angle *= float(os.environ.get('ZOOM', '1')); cd.shift_x = -float(HERO)*2; cd.shift_y = float(os.environ.get('UP', '0')); shoot(f"{HERE}/out/hero-{name}{os.environ.get('TAG', '')}.exr", scale, spp, 2000, 1000)
else: shoot(f'{HERE}/out/card-{name}.exr', scale, spp)
