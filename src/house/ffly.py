# Finish the flight frames: python ffly.py <tall|wide> <exr dir> <out dir> <width> [quality]. The two ends of each flight are cut from the chapter pictures themselves.
import sys, os, glob, json, cv2; from dev import *
f, D, O, WD = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); Q = int(sys.argv[5]) if len(sys.argv) > 5 else 60; os.makedirs(O, exist_ok=True); N = [16, 16, 16, 20, 16]
src = open('finish.py').read(); a = src.index('L={0:'); b = src.index('}[n]', a); exec(src[a:b]+'}')     # the look of every chapter, as in finish.py
AIR = dict(tall={0: (.524, .472, .54), 2: (.0084, .017, .0291), 3: (.0085, .0165, .0279), 4: (.0209, .0265, .0327)}, wide={0: (.907, .7275, .675), 2: (.011, .0208, .0338), 3: (.0066, .0139, .0248), 4: (.0185, .0235, .0292)})[f]
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a))))
def end(ch):  # every chapter as it stands when the reader is there: rooms already off in 2, generator already running in 3
    q = L[ch]; k = q['b'] if ch in (2, 3) else q['a']; tint = np.array(q.get('tint', (1, 1, 1)), np.float32); hc = np.array(q['hc'])*q['ex'] if 'hc' in q else np.array(AIR[ch])*k['sky']*tint*q['ex']
    return {g: k.get(g, 0)*q['ex'] for g in ('sky', 'own', 'rooms', 'street', 'gen')}, tint, q['hz'], hc
def small(c, W):
    c = {k: v for k, v in c.items() if any(q in k for q in ('Combined_', 'Denoising Normal', 'Denoising Albedo', 'Depth'))}; H0, W0 = next(iter(c.values())).shape
    if W0 == W: return c
    assert W0 > W*1.05, f'finish at the rendered width, {W0}: stretching the noise stops the denoiser'
    H = round(H0*W/W0); return {k: cv2.resize(v, (W, H), interpolation=cv2.INTER_NEAREST if 'Depth' in k else cv2.INTER_AREA) for k, v in c.items()}
import dev
def save_depth(d, y, al, path):
    # a render's depth is ragged by a pixel along every edge: give each pixel the middle depth of the neighbours that look like it
    g = np.concatenate([y, np.clip(al, 0, 1)], -1).astype(np.float32); H, W = d.shape; R = 2; gp = np.pad(g, ((R, R), (R, R), (0, 0)), 'edge')
    for _ in range(2):
        dp = np.pad(d.astype(np.float32), R, 'edge'); V = []; K = []
        for a in range(-R, R+1):
            for b in range(-R, R+1): V.append(dp[R+a:R+a+H, R+b:R+b+W]); K.append(np.exp(-((gp[R+a:R+a+H, R+b:R+b+W]-g)**2).sum(-1)*90-(a*a+b*b)*.12))
        V = np.stack(V, -1); K = np.stack(K, -1); o = np.argsort(V, -1); V = np.take_along_axis(V, o, -1); c = np.cumsum(np.take_along_axis(K, o, -1), -1); i = (c < c[..., -1:]*.5).sum(-1); d = np.take_along_axis(V, i[..., None], -1)[..., 0]
    Image.fromarray((d*255+.5).astype(np.uint8)).save(path, lossless=True, quality=100, method=6)
def one(p, ch, i):
    out = f'{O}/{f}{ch}-{i:02d}'
    if os.path.exists(out+'.json'): return
    t = i/N[ch]; k = ss(0, 1, t); (wa, ta, ha, ca), (wb, tb, hb, cb) = end(ch), end(ch+1); c = small(load(p), WD); al = rgb(c, 'Denoising Albedo'); no = rgb(c, 'Denoising Normal'); z = zed(c); H, W = z.shape; s = z > 2500
    g = {n: denoise(rgb(c, 'Combined_'+n), al, no) for n in ('sky', 'own', 'rooms', 'street', 'gen') if any('Combined_'+n+'.' in q for q in c)}
    def wt(q): kk = ss(.45, .95, t) if q == 'gen' and ch == 2 else 1-ss(0, .5, t) if q == 'gen' and ch == 3 else ss(.05, .7, t) if q == 'street' and ch == 0 else k; kk = 1-kk if q == 'gen' and ch == 3 else kk; return wa.get(q, 0)*(1-kk)+wb.get(q, 0)*kk
    if 'street' in g:  # far lamps soften into the dusk, and the blackout runs outwards from the house, street by street
        q = np.clip((z-110)/130, 0, 1)[..., None]; g['street'] = g['street']*(1-.72*q*q*(3-2*q))
        if ch == 0: q = np.clip((t-(.40+.30*np.clip((z-25)/260, 0, 1)))/.07, 0, 1)[..., None]; q = (q*q*(3-2*q)).astype(np.float32); g['street'] = g['street']*((wa['street']*(1-q)+wb['street']*q)/max(1e-6, wt('street')))
    x = sum(v*((ta*(1-k)+tb*k) if q == 'sky' else 1)*wt(q) for q, v in g.items()).astype(np.float32); x = far(x, z, no, g['street'] if ch == 4 and t > .5 and 'street' in g else None) if ((no[..., 1] > .8) & (z < 150)).sum() > 50 else x
    y = agx(bloom(haze(x, z, ca*(1-k)+cb*k, ha*(1-k)+hb*k, .9), .05)); m = y.mean(-1, keepdims=True); y = np.clip(m+(y-m)*1.1, 0, 1); b_ = cv2.GaussianBlur(y, (0, 0), 1.0); y = np.clip(y+(y-b_)*.3, 0, 1)
    Image.fromarray((y*255+.5).astype(np.uint8)).save(out+'.webp', quality=Q, method=6)
    inv = np.where(s, 0, 1/np.maximum(z, .1)); hi = float(np.percentile(inv, 99.7)); d = np.sqrt(np.clip(inv/hi, 0, 1)); save_depth(d, y, al, out+'d.webp')
    json.dump(round(hi, 6), open(out+'.json', 'w')); print(out, round(float(y.mean()), 3), os.path.getsize(out+'.webp')//1000, os.path.getsize(out+'d.webp')//1000, flush=True)
if len(sys.argv) > 6:
    ch, e = sys.argv[6].split('-'); ch = int(ch); one(f'out/{ch+int(e)}-{f}.exr', ch, N[ch] if e == '1' else 0); sys.exit()
for p in [q for q in sorted(glob.glob(f'{D}/{f}-*.exr')) if not os.path.exists(q.replace(D, O).replace(f'{f}-', f)[:-4]+'.json')][:1]: ch, i = [int(q) for q in os.path.basename(p)[len(f)+1:-4].split('-')]; one(p, ch, i)
