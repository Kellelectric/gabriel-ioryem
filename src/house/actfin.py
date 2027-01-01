# Finishes the moments from acts.py for the page: python actfin.py <name> <folder with the finished still pictures> <assets/calls>
import sys, os, cv2; from dev import *
N, SRC, OUT = sys.argv[1:4]; EX = dict(breaker=.98, pump=1.3, battery=1.15, diesel=1.05, dim=1.6, build=1.1)[N]; FULL = 1130
base = np.asarray(Image.open(f'{SRC}/{N}.png').convert('RGB')).astype(np.float32)/255
def glow(x, amt=.045): b = np.minimum(np.maximum(x-1.2, 0), 14); return x+amt*sum(cv2.GaussianBlur(b, (0, 0), FULL*q)*w for q, w in ((.003, .9), (.009, .7), (.026, .6)))
def develop(x): y = agx(glow(x*EX)); m = y.mean(-1, keepdims=True); y = np.clip(m+(y-m)*1.06, 0, 1); return np.clip(y+(y-cv2.GaussianBlur(y, (0, 0), 1.))*.35, 0, 1)
def keep(y, name, q=72, small=True):
    i = Image.fromarray((y*255+.5).astype(np.uint8)); i.save(f'{OUT}/{name}.webp', quality=q, method=6); size = [os.path.getsize(f'{OUT}/{name}.webp')//1000]
    if small: i.resize((1100, 691), Image.LANCZOS).save(f'{OUT}/{name}-1100.webp', quality=q+2, method=6); size.append(os.path.getsize(f'{OUT}/{name}-1100.webp')//1000)
    print(name, i.size, size, flush=True)
def patch(box, n, name, per=None):
    """One picture with the frames of the moving part under each other. Its edges melt into the still picture."""
    x0, y0, x1, y1 = [round(v*s/2)*2 for v, s in zip(box, (1800, 1130)*2)]; P_ = 110; X0, Y0, X1, Y1 = max(0, x0-P_), max(0, y0-P_), min(1800, x1+P_), min(1130, y1+P_); cut = lambda a: a[Y0:Y1, X0:X1]
    c = load(f'out/card-{N}.exr'); o = [np.ascontiguousarray(cut(rgb(c, k))) for k in ('Combined', 'Denoising Albedo', 'Denoising Normal')]; w = np.zeros((1130, 1800), np.float32); w[y0+4:y1-4, x0+4:x1-4] = 1; w = cut(cv2.GaussianBlur(cv2.erode(w, np.ones((13, 13))), (0, 0), 4))[..., None]; frames = []
    for i in range(n):
        d = load(f'out/act-{N}-{i}.exr'); m = np.zeros((1130, 1800), bool); m[y0+2:y1-2, x0+2:x1-2] = True; m = cut(m)[..., None]; a = [np.ascontiguousarray(np.where(m, cut(rgb(d, k)), q)) for k, q in zip(('Combined', 'Denoising Albedo', 'Denoising Normal'), o)]
        y = develop(denoise(*a)); y = cut(base)*(1-w)+y*w; frames.append(y[y0-Y0:y1-Y0, x0-X0:x1-X0])
    keep(np.concatenate(frames), name, 80, False); print('   ', N, 'x, y, w, h, frames:', [x0, y0, x1-x0, y1-y0, n])
if N == 'breaker': patch((.50, .34, .61, .60), 6, 'breaker-act')
if N == 'battery': patch((.375, .03, .745, .69), 7, 'battery-act')
if N == 'diesel': patch((.355, .17, .50, .48), 12, 'diesel-act')
if N in ('pump', 'dim'):
    c = load(f'out/act-{N}-0.exr'); al, no = rgb(c, 'Denoising Albedo'), rgb(c, 'Denoising Normal'); g = {n: denoise(rgb(c, 'Combined_'+n), al, no) for n in ('own', 'day', 'ac')}; rest = np.maximum(rgb(c, 'Combined.')-sum(rgb(c, 'Combined_'+n) for n in g), 0); print(N, {k: round(float(v.mean()), 4) for k, v in g.items()}, 'left over', round(float(rest.mean()), 5))
    if N == 'pump': keep(develop(g['own']*.012+g['day']*np.array([.75, .95, 1.25], np.float32)*1.5), 'pump-dark', 74)
    else:
        keep(develop(g['own']*.34+g['day']+g['ac']+rest), 'dim-low', 72)
        off = develop(g['own']+g['day']); x0, y0, x1, y1 = 618, 330, 1010, 510; w = np.zeros((1130, 1800), np.float32); w[y0+10:y1-10, x0+10:x1-10] = 1; w = cv2.GaussianBlur(w, (0, 0), 4)[..., None]; keep((base*(1-w)+off*w)[y0:y1, x0:x1], 'dim-act', 82, False)
if N == 'build':
    for i, n in ((0, 'build-bare'), (1, 'build-pipe')): c = load(f'out/act-build-{i}.exr'); keep(develop(denoise(rgb(c, 'Combined'), rgb(c, 'Denoising Albedo'), rgb(c, 'Denoising Normal'))), n, 70)
