# finished 1600 x 1300 pictures into the card pictures: python crop.py <folder of pngs> <assets/cards>
import sys, os
from PIL import Image
CARDS = {  # slug: (picture, middle of the subject across, top of the wide crop)
 'residential-electrical-installation': ('home', .5, .5), 'hybrid-solar-battery-storage': ('solar', .5, .5), 'commercial-electrical-upgrade': ('office', .5, .6),
 'industrial-machinery-power': ('pumps', .53, .5), 'cctv-access-control': ('cctv', .5, .4), 'electrical-fault-power-quality': ('board', .52, .5), 'smart-building-automation': ('smart', .5, .6),
 'generator-automatic-transfer': ('gen', .5, .6), 'earthing-surge-protection': ('strike', .5, .5), 'ev-charging-infrastructure': ('charger', .55, .6)}
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
for slug, (n, mid, top) in CARDS.items():
    p = f'{src}/{n}.png'
    if not os.path.exists(p): print('missing', n); continue
    i = Image.open(p); W, H = i.size; w = round(H*900/1300); x = round(min(W-w, max(0, W*mid-w/2))); h = round(W*1000/1600); y = round((H-h)*top)
    a = i.crop((x, 0, x+w, H)).resize((900, 1300), Image.LANCZOS); b = i.crop((0, y, W, y+h)).resize((1600, 1000), Image.LANCZOS)
    a.save(f'{out}/{slug}-tall.webp', quality=74, method=6); b.save(f'{out}/{slug}-wide.webp', quality=72, method=6); print(slug, os.path.getsize(f'{out}/{slug}-tall.webp')//1000, os.path.getsize(f'{out}/{slug}-wide.webp')//1000)
