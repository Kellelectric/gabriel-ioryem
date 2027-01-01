# Finish the close views: python partfin.py <starter|watch|phone|paper|heat> <assets/tour>
import sys, os, cv2; from dev import *
n, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
src = dict(phone='desk-phone', paper='desk-paper', heat='breaker').get(n, n); c = load(f'out/card-{src}.exr'); al = rgb(c, 'Denoising Albedo'); x = denoise(rgb(c, 'Combined'), al, rgb(c, 'Denoising Normal'))
def put(i, p, top):
    for q in range(88, 30, -4):
        i.save(p, quality=q, method=6)
        if os.path.getsize(p) < top: break
    print(os.path.basename(p), i.size, q, os.path.getsize(p)//1000)
if n == 'heat':  # what a thermal camera shows: shapes come from the picture, the warmth is drawn in, hottest at one loose terminal
    H, W = x.shape[:2]; l = cv2.GaussianBlur(agx(x).mean(-1), (0, 0), 2.2); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u, v = xx/W, yy/H
    spot = lambda a, b, r, k=1.: np.exp(-(((u-a)*W/H)**2+((v-b)*k)**2)/(2*r*r)); px, py = [float(q) for q in sys.argv[3].split(',')]
    wire = np.exp(-((u-px)*W/H/.014)**2/2)*np.clip((v-py)/.03, 0, 1)*np.exp(-np.clip(v-py, 0, 1)/.2)
    t = .12+.30*l+.16*spot(.55, .46, .22)+.62*spot(px, py, .035)+.34*spot(px-.008, py-.1, .06, .6); t = cv2.GaussianBlur(np.clip(t, 0, 1).astype(np.float32), (0, 0), 1.6)
    y = cv2.applyColorMap((t*255).astype(np.uint8), cv2.COLORMAP_INFERNO)[..., ::-1]; put(Image.fromarray(np.ascontiguousarray(y)), f'{O}/heat.webp', 70000); sys.exit()
y = agx(bloom(x*dict(starter=1.15, watch=1.25, phone=1.3, paper=1.25)[n], .045)); m = y.mean(-1, keepdims=True); y = np.clip(m+(y-m)*1.06, 0, 1); b = cv2.GaussianBlur(y, (0, 0), 1.); y = np.clip(y+(y-b)*.4, 0, 1)
put(Image.fromarray((y*255+.5).astype(np.uint8)), f'{O}/{n}.webp', dict(starter=260000, watch=230000, phone=120000, paper=120000)[n])
