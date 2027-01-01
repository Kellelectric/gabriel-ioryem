# The depth of every study card, cut exactly like its picture (crop.py): python cdeep.py <assets/cards>
import sys, os, cv2; from dev import *
import importlib.util; src = open(''+os.path.dirname(os.path.abspath(__file__))+'/crop.py').read(); ns = {}; exec(src[src.index('CARDS'):src.index('src, out')], ns); O = sys.argv[1]
for slug, (n, mid, top) in ns['CARDS'].items():
    f = OpenEXR.File(f'out/card-{n}.exr', separate_channels=True); z = next(v.pixels for part in f.parts for k, v in part.channels.items() if k.endswith('Depth.Z') and 'Denoising' not in k).astype(np.float32); H, W = z.shape
    i = np.where(z > 2500, 0, 1/np.maximum(z, .05)); lo, hi = np.percentile(i, 3), np.percentile(i, 97); d = np.clip((i-lo)/max(hi-lo, 1e-6), 0, 1)**.8; d = cv2.dilate(d.astype(np.float32), np.ones((9, 9))); d = cv2.GaussianBlur(cv2.medianBlur((d*255).astype(np.uint8), 7), (0, 0), 7)
    w = round(H*900/1300); x = round(min(W-w, max(0, W*mid-w/2))); h = round(W*1000/1600); y = round((H-h)*top)
    for name, a, size in (('tall', d[:, x:x+w], (252, 364)), ('wide', d[y:y+h], (400, 250))): Image.fromarray(cv2.resize(a, size, interpolation=cv2.INTER_AREA)).convert('RGB').save(f'{O}/{slug}-{name}-deep.webp', quality=78, method=6)
    print(slug, [os.path.getsize(f'{O}/{slug}-{q}-deep.webp') for q in ('tall', 'wide')], flush=True)
