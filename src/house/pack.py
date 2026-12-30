# put the finished frames of each flight into one file: python pack.py <tall|wide> <dir of finished frames> <assets/house> <avif quality>
import sys, os, json, io, glob, struct
from PIL import Image
f, D, O, Q = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); N = [16, 16, 16, 20, 16]
for ch, n in enumerate(N):
    head = []; body = b''
    for i in range(n+1):
        p = f'{D}/{f}{ch}-{i:02d}'
        if not os.path.exists(p+'.json'): continue
        c = b''
        if 0 < i < n: b = io.BytesIO(); Image.open(p+'.webp').convert('RGB').save(b, 'AVIF', quality=Q, speed=5, subsampling='4:2:0'); c = b.getvalue()   # the two ends use the sharp pictures instead
        d = open(p+'d.webp', 'rb').read()
        if f == 'wide': b = io.BytesIO(); m = Image.open(p+'d.webp').convert('L'); m.resize((1024, round(m.height*1024/m.width)), Image.NEAREST).save(b, 'WEBP', lossless=True, quality=100, method=6); d = b.getvalue()
        head.append([i, json.load(open(p+'.json')), len(c), len(d), 'image/avif']); body += c+d
    if len(head) < 3: continue
    h = json.dumps(dict(n=n, frames=head), separators=(',', ':')).encode(); h += b' '*(-len(h) % 4); open(f'{O}/fly-{f[0]}{ch}.bin', 'wb').write(struct.pack('<I', len(h))+h+body); print(ch, len(head), (len(h)+len(body))//1000)
