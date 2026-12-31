# Finish the calculators' pictures: python benchfin.py <amps-0|amps-1|amps-2|drop|solar|battery> <assets/bench>
# solar and battery also get an id picture (which panel or module each pixel belongs to), and the part of the picture n of them fill, kept in data.js
import sys, os, json, cv2; sys.argv, A = ['hero.py', 'none', sys.argv[2]], sys.argv[1]; src = open('hero.py').read(); exec(src[:src.index("if name in CARD:")]); D = 'out/bench-data.json'; data = json.load(open(D)) if os.path.exists(D) else {'screens': {}, 'boxes': {}}
import gc, resource
_all = load
def load(p):  # only the channels used here, so two big pictures fit in memory
    import OpenEXR; f = OpenEXR.File(p, separate_channels=True); keep = ('Combined', 'Denoising Albedo', 'Denoising Normal', 'Depth', 'IndexOB', 'Object Index'); return {k: v.pixels.astype(np.float32) for part in f.parts for k, v in part.channels.items() if any(q in k for q in keep) and 'Denoising Depth' not in k}
def groups(c):
    al, no = rgb(c, 'Denoising Albedo'), rgb(c, 'Denoising Normal'); names = [n for n in ('sky', 'own', 'rooms', 'street') if any('Combined_'+n+'.' in k for k in c)]
    if not names: return {'all': denoise(rgb(c, 'Combined'), al, no)}
    raw = {n: rgb(c, 'Combined_'+n) for n in names}; raw['own'] = raw['own']+np.maximum(rgb(c, 'Combined')-sum(raw.values()), 0); return {n: denoise(np.ascontiguousarray(raw.pop(n).astype(np.float32)), al, no) for n in list(raw)}
def mix(g, w, ex): return sum(v*w.get(n, 1) for n, v in g.items())*ex
if A.startswith('amps'):
    c = load(f'out/bench-{A}.exr'); put(grade(mix(groups(c), {}, 1.15)), f'{OUT}/{A}.webp', 1600, 170000)
    if A == 'amps-0': deep(c, f'{OUT}/amps-deep.webp')
elif A == 'drop':
    c = load('out/bench-drop.exr'); g = groups(c); deep(c, f'{OUT}/drop-deep.webp'); put(grade(mix(g, {}, 1.15)), f'{OUT}/drop-lit.webp', 1600, 170000); put(grade(mix(g, dict(own=0), 1.15)), f'{OUT}/drop-dark.webp', 1600, 90000)
else:
    ex, w = (1.75, dict(sky=1, own=.2, rooms=.2, street=.012)) if A == 'solar' else (1.05, {}); c = load(f'out/bench-{A}-full.exr'); ids = next(v for k, v in c.items() if 'IndexOB' in k or 'Object Index' in k); ids = np.rint(np.asarray(ids).reshape(ids.shape[0], ids.shape[1])).astype(np.uint8)
    if A == 'solar': ids[ids > 60] = 0
    if A == 'solar':  # fill the roof in blocks that grow from the middle of the front row, so a small system stays in view
        col = (4, 5, 3, 6, 2, 7, 1, 8, 0, 9); order = []
        for wide, rows in ((3, 1), (5, 2), (6, 3), (8, 4), (9, 5), (10, 6)): order += [q for q in ((r, k) for r in range(rows) for k in range(wide)) if q not in order]
        turn_ = np.zeros(256, np.uint8); [turn_.__setitem__(r*10+k+1, n+1) for n, (r, k) in enumerate(order)]; ids = turn_[ids]
    deep(c, f'{OUT}/{A}-deep.webp'); F = grade(mix(groups(c), w, ex)); del c; gc.collect(); e = load(f'out/bench-{A}-empty.exr'); E_ = grade(mix(groups(e), w, ex)); del e; gc.collect()
    boxes = []; H, W = ids.shape
    for n in range(1, ids.max()+1): y, x = np.where((ids > 0) & (ids <= n)); boxes.append([round(float(q), 3) for q in (x.min()/W, y.min()/H, x.max()/W, y.max()/H)])
    # shadows and reflections belong to the panel or module nearest to them (red), and fade out with distance (green)
    dist, lab = cv2.distanceTransformWithLabels((ids == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); look = np.zeros(lab.max()+1, np.uint8); look[lab[ids > 0]] = ids[ids > 0]; far = np.full(ids.shape, 90. if A == 'solar' else 46., np.float32)*W/2000
    if A == 'battery': base = np.where(ids > 0)[0].max(); far[base:] = 260*W/2000
    soft = np.clip(1-dist/far, 0, 1); soft = soft*soft*(3-2*soft); soft[dist < 2.5] = 1; near = look[lab]; near[soft < .02] = 0; ids = np.dstack([near, (np.round(soft*24)/24*255).astype(np.uint8)*(near > 0), np.zeros_like(near)])
    put(F, f'{OUT}/{A}-full.webp', 2000, 420000); put(E_, f'{OUT}/{A}-empty.webp', 2000, 260000); Image.fromarray(ids).save(f'{OUT}/{A}-id.webp', lossless=True, quality=100, method=6); print('id', os.path.getsize(f'{OUT}/{A}-id.webp')//1000, ids[..., 0].max()); data['boxes'][A] = boxes
json.dump(data, open(D, 'w'))
# bench.py prints where each readout sits (SCREEN): add it to bench-data.json under "screens"
open(f'{OUT}/data.js', 'w').write('// Made by src/house/benchfin.py. screens: corners of each readout in its picture. boxes: the part of the picture that n panels or modules fill.\nexport const DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
