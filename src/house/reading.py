# Puts a reading on the clamp meter's screen: python reading.py <repo>
import sys, json, re, cv2, numpy as np; from PIL import Image, ImageDraw, ImageFont
R = sys.argv[1]; D = json.loads(re.search(r'DATA = (\{.*\});', open(f'{R}/assets/bench/data.js').read()).group(1)); print(list(D['screens']))
for k, text, out in ((1, '18.6', 'clamp'), (2, '62.4', 'clamp-heavy')):
    i = np.asarray(Image.open(f'{R}/assets/bench/amps-{k}.webp').convert('RGB')).astype(np.float32); H, W = i.shape[:2]; key = next(q for q in D['screens'] if q.startswith('amps')); c = np.array(D['screens'][key], np.float32).reshape(4, 2)*[W, H]
    w, h = 910, 630; m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); f = ImageFont.truetype(f'{R}/assets/fonts/archivo.woff2', 330); f.set_variation_by_axes([650 if a['name'] in (b'Weight', 'Weight') else a['default'] for a in f.get_variation_axes()]); d.text((w*.80, h*.60), text, font=f, fill=255, anchor='rm'); d.text((w*.84, h*.72), 'A', font=f.font_variant(size=110), fill=255, anchor='lm')
    a = cv2.warpPerspective(np.asarray(m), cv2.getPerspectiveTransform(np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32), c.astype(np.float32)), (W, H), flags=cv2.INTER_AREA).astype(np.float32)[..., None]/255
    a = cv2.GaussianBlur(a, (0, 0), .7)[..., None]*.9; o = i*(1-a)+np.array([24, 32, 26])*a; im = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)); im.save(f'{R}/assets/tour/{out}.webp', quality=86, method=6); im.crop((500, 300, 1100, 800)).save(f'/tmp/claude-0/s/526586660202/scratchpad/v/{out}.png')
