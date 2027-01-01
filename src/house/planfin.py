# The planner's house in three layers from one render (PLAN=plan python render.py 2 wide 1 96): python planfin.py <assets/plan>
# dark: the night with nothing on. lamps: every lamp on. tv: what the television adds, laid over either with the screen blend.
import sys, os, cv2; from dev import *
O = sys.argv[1]; os.makedirs(O, exist_ok=True); c, g = groups('out/plan-wide.exr'); z = zed(c); no = rgb(c, 'Denoising Normal'); print({k: round(float(v.mean()), 4) for k, v in g.items()})
def make(**k):
    x = far(sum(g[n]*np.float32(v) for n, v in k.items()), z, no); s = z > 2500; col = np.median(x[int(len(x)*.02):][s[int(len(x)*.02):]].reshape(-1, 3), 0)
    y = agx(bloom(haze(x, z, col, 600, .9)*6, .05)); m = y.mean(-1, keepdims=True); y = np.clip(m+(y-m)*1.1, 0, 1); return np.clip(y+(y-cv2.GaussianBlur(y, (0, 0), 1.))*.35, 0, 1)
def save(y, n, q, size=None):
    i = Image.fromarray((y*255+.5).astype(np.uint8)); i = i.resize(size, Image.LANCZOS) if size else i; i.save(f'{O}/{n}.webp', quality=q, method=6); print(n, i.size, os.path.getsize(f'{O}/{n}.webp')//1000)
dark = make(sky=.82); lamps = make(sky=1, own=.8, rooms=.8); tv = make(sky=.82, tv=.85)
save(dark, 'dark', 72); save(lamps, 'lamps', 74); save(np.clip(1-(1-tv)/np.maximum(1-dark, .02), 0, 1), 'tv', 80, (1720, 968))
