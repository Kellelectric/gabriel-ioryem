# finished 1800 x 1130 pictures into the page's two sizes: python crop-calls.py <folder of pngs> <assets/calls>
import sys, os
from PIL import Image
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
for n in ('breaker', 'pump', 'battery', 'diesel', 'dim', 'build'):
    i = Image.open(f'{src}/{n}.png').convert('RGB'); i.resize((1800, 1130), Image.LANCZOS).save(f'{out}/{n}.webp', quality=74, method=6); i.resize((1100, 691), Image.LANCZOS).save(f'{out}/{n}-1100.webp', quality=76, method=6)
    print(n, os.path.getsize(f'{out}/{n}.webp')//1000, os.path.getsize(f'{out}/{n}-1100.webp')//1000)
