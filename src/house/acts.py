# The moments inside the problem pictures: python acts.py <name> <scale> <samples> <out> <t 0..1> [x0,y0,x1,y1 as shares of the picture, from the top left]
# Same scenes, cameras and light as calls.py. Only the part that moves is drawn again.
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__)); OUT, T = sys.argv[4], float(sys.argv[5]); BOX = [float(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 and sys.argv[6] else None
sys.argv = sys.argv[:4]; text = open(f'{HERE_}/calls.py').read(); NAME = sys.argv[1]
def swap(s, pairs):
    for a, b in pairs: assert a in s, a[:70]; s = s.replace(a, b)
    return s
if NAME == 'breaker':  # the lever falls from on to tripped, and its flag turns
    PATCH = lambda s: swap(s, [("rx=(-.45 if up else .45)); box(x, y, ZB+.0455", "rx=(-.45 if up else -.45+.9*T if state == 'trip' else .45)); box(x, y, ZB+.0455"), ("y+(.0075 if up else -.0075 if state == 'off' else -.002)", "y+(.0075 if up else -.0075 if state == 'off' else .0075-.0095*T)"), ("GRN if not up else RED", "GRN if (T > .5 if state == 'trip' else not up) else RED")])
    text = swap(text, [("exec(src_[:", "src_ = PATCH(src_); exec(src_[:")])
if NAME == 'battery':  # an evening and a night on the screen
    STEPS = [('68%', '20:00', 4), ('56%', '21:40', 3), ('45%', '23:10', 3), ('34%', '00:50', 2), ('24%', '02:20', 2), ('14%', '03:50', 1), ('5%', '05:10', 1)]; pc, clock, bars = STEPS[round(T*6)]; low = int(pc[:-1]) < 30
    text = swap(text, [("('14%', -.165", "(pc, -.165"), (".072, AMB, 'LEFT', True)", ".072, AMB if low else LT, 'LEFT', True)"), ("('02:40', .165, .165, .02, LT, 'RIGHT', False), ('1.9", "(clock, .165, .165, .02, LT, 'RIGHT', False), ('1.9"), ("('02:40', .165, .165, .02, LT, 'RIGHT', False)], GR", "(clock, .165, .165, .02, LT, 'RIGHT', False)], GR"), ("inverter(.22, 1.78, A, AMB)", "inverter(.22, 1.78, A, AMB if low else GR)"), ("stack(.30, 1, AMB); stack(1.02, 1, AMB)", "stack(.30, bars, AMB if low else GR); stack(1.02, bars, AMB if low else GR)")])
if NAME == 'diesel':  # the tank empties
    text = swap(text, [(".062, .13, 'FUEL'", ".062, .94-.81*T, 'FUEL'"), ("('12%', .09", "(f'{round(94-82*T)}%', .09"), ("'6,418'", "f'6,{round(394+24*T)}'")])
if NAME == 'build':  # 0: bare wall with the marks. 1: conduit and boxes, no cables yet
    if T == 0: text = swap(text, [("(1.95, 1.72, 1)]; walls", "(1.95, 1.72, 1)]; runs = []; walls")])
    else: text = swap(text, [("cable(pts, .0031, c, 8)", "None")])
text = swap(text, [("shoot(f'{HERE}/out/card-{name}.exr', scale, spp, 1800, 1130)", "finish_()")])
def finish_():
    V = S.view_layers[0]; V.use_pass_object_index = True
    if NAME in ('pump', 'dim'):  # lamps apart from daylight, and the screen of the air conditioner apart from both
        [V.lightgroups.add(name=g) for g in ('own', 'day', 'ac')]; S.world.lightgroup = 'day'
        for o in S.objects:
            ms = [s.material for s in o.material_slots if s.material] if o.type in ('MESH', 'FONT', 'CURVE') else []
            if o.type == 'LIGHT': o.lightgroup = 'day' if o.data.type == 'AREA' and (o.data.color[2] > .99 and NAME == 'pump' or NAME == 'dim' and False) else 'own'
            elif any(m.name.startswith(('acn', 'acg')) for m in ms): o.lightgroup = 'ac'
            elif any(m.node_tree and any(n.type == 'EMISSION' or (n.type == 'BSDF_PRINCIPLED' and n.inputs['Emission Strength'].default_value > 0 and (n.inputs['Emission Color'].links or max(n.inputs['Emission Color'].default_value[:3]) > 0)) for n in m.node_tree.nodes) for m in ms): o.lightgroup = 'own'
    r = S.render
    if BOX: x0, y0, x1, y1 = BOX; r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1-y1, 1-y0
    shoot(f'{HERE}/out/{OUT}.exr', scale, spp, 1800, 1130)
exec(text)
