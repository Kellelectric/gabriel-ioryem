# Finish the study openings: python hero.py <name> <assets/photo>. Two pictures from one render, before and after the power comes on, and a depth map.
import sys, os, cv2; from dev import *
OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True); name = sys.argv[1]
#        slug, exposure, how bright each light group is with the power on, and before it
LOOK = {
 'home': ('residential-electrical-installation', 1.75, dict(sky=1, own=1, rooms=1, street=1), dict(sky=.95, own=.015, rooms=.01, street=.02)),
 'solar': ('hybrid-solar-battery-storage', 1.75, dict(sky=1, own=.2, rooms=.2, street=.12), dict(sky=.13, own=.8, rooms=.8, street=.5)),
 'office': ('commercial-electrical-upgrade', 1.3, dict(sky=1, own=1), dict(sky=.9, own=.02)),
 'pumps': ('industrial-machinery-power', 1.2, dict(sky=1, own=1), dict(sky=1, own=.09)),
 'cctv': ('cctv-access-control', 1.6, dict(sky=1, own=1, rooms=1, street=1), dict(sky=1.1, own=.03, rooms=.02, street=.4)),
 'board': ('electrical-fault-power-quality', .95, dict(sky=1, own=1), dict(sky=1, own=.1)),
 'smart': ('smart-building-automation', 1.45, dict(sky=1, own=1), dict(sky=1.3, own=.08)),
 'gen': ('generator-automatic-transfer', 2.0, dict(sky=1, own=1, rooms=1, street=1, gen=1.2), dict(sky=1.2, own=.05, rooms=.03, street=.3, gen=.02)),
 'strike': ('earthing-surge-protection', 1.6, dict(sky=1, own=1, rooms=1, street=1, gen=1, flash=1), dict(sky=.9, own=1, rooms=1, street=1, gen=1, flash=0)),
 'charger': ('ev-charging-infrastructure', 1.35, dict(sky=1, own=1), dict(sky=1.4, own=.07)),
 'pitc': ('earthing-surge-protection-close', 1.35, dict(sky=1, own=1, rooms=1, street=1, gen=1, flash=.4), None), 'smartc': ('smart-building-automation-close', 1.3, dict(sky=1, own=1), None),
 'chargerc': ('ev-charging-infrastructure-close', 1.35, dict(sky=1, own=1), None), 'cctvc': ('cctv-access-control-close', 1.5, dict(sky=1, own=1, rooms=1, street=1), None)}
CARD = {'dim': 'residential-electrical-installation-close', 'battery': 'hybrid-solar-battery-storage-close', 'build': 'commercial-electrical-upgrade-close', 'pump': 'industrial-machinery-power-close', 'breaker': 'electrical-fault-power-quality-close', 'diesel': 'generator-automatic-transfer-close'}
SPAN = 85  # rooms seen through glass count as part of the wall, so window bars stay straight when the view moves
def deep(c, path, W=900):
    z = zed(c); inv = np.where(z > 2500, 0, 1/np.maximum(z, .1)).astype(np.float32); d = np.sqrt(np.clip(inv/np.percentile(inv, 99.5), 0, 1)); lo = np.percentile(d, 1); d = np.clip((d-lo)/(1-lo), 0, 1)
    d = cv2.resize(d, (W, round(d.shape[0]*W/d.shape[1])), interpolation=cv2.INTER_AREA); d = cv2.morphologyEx(cv2.copyMakeBorder(d.astype(np.float32), 90, 90, 90, 90, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (SPAN, SPAN)))[90:-90, 90:-90]; d = cv2.GaussianBlur(cv2.dilate(d, np.ones((7, 7), np.uint8)), (0, 0), 5); Image.fromarray((d*255+.5).astype(np.uint8)).save(path, quality=80, method=6)
def grade(x, sat=1.06): y = agx(bloom(x, .045)); m = y.mean(-1, keepdims=True); y = np.clip(m+(y-m)*sat, 0, 1); b = cv2.GaussianBlur(y, (0, 0), 1.); return Image.fromarray((np.clip(y+(y-b)*.35, 0, 1)*255+.5).astype(np.uint8))
def put(i, path, W, top):
    if i.width != W: i = i.resize((W, round(i.height*W/i.width)), Image.LANCZOS)
    for q in range(90, 30, -4):
        i.save(path, quality=q, method=6)
        if os.path.getsize(path) < top: break
    print(os.path.basename(path), q, os.path.getsize(path)//1000)
if name in CARD:
    s = CARD[name]; c = load(f'out/card-{name}.exr'); deep(c, f'{OUT}/{s}-deep.webp'); i = Image.open(f'{OUT}/../calls/{name}.webp'); put(i, f'{OUT}/{s}.webp', 1800, 150000); put(i, f'{OUT}/{s}-900.webp', 1100, 80000); sys.exit()
s, ex, on, off = LOOK[name]; c = load(f'out/hero-{name}.exr'); al = rgb(c, 'Denoising Albedo'); no = rgb(c, 'Denoising Normal'); raw = {n: rgb(c, 'Combined_'+n) for n in on if any('Combined_'+n+'.' in k for k in c)}; rest = 'flash' if 'flash' in raw else 'own'; raw[rest] = raw.get(rest, 0)+np.maximum(rgb(c, 'Combined')-sum(raw.values()), 0) # lettering that glows belongs to no light group
g = {n: denoise(np.ascontiguousarray(v.astype(np.float32)), al, no) for n, v in raw.items()}; print(name, list(g))
mix = lambda w: sum(v*w[n] for n, v in g.items())*ex
deep(c, f'{OUT}/{s}-deep.webp'); lit = grade(mix(on), .8 if name == 'pitc' else 1.06)
if off is None: put(lit, f'{OUT}/{s}.webp', 1800, 150000); put(lit, f'{OUT}/{s}-900.webp', 1100, 80000)
else:
    dark = grade(mix(off)*np.array([.9, .98, 1.12], np.float32), 1.); put(lit, f'{OUT}/{s}-lit.webp', 2000, 185000); put(dark, f'{OUT}/{s}.webp', 2000, 120000); put(dark, f'{OUT}/{s}-900.webp', 1200, 60000)
    w = 1200; h = 630; i = lit.crop((lit.width-round(lit.height*w/h), 0, lit.width, lit.height)).resize((w, h), Image.LANCZOS); i.save(f'{OUT}/{s}-share.jpg', quality=84)
