# What the screens and the paper in parts.py show, drawn from the site's own pictures: python screens.py <repo>
import sys, os; from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
A = sys.argv[1]+'/assets'; O = 'scr'; os.makedirs(O, exist_ok=True)
def font(s, bold=False):
    f = ImageFont.truetype(f'{A}/fonts/{"archivo" if bold else "inter"}.woff2', s)
    try: f.set_variation_by_axes([700 if a['name'] in (b'Weight', 'Weight') else a['default'] for a in f.get_variation_axes()]) if bold else None
    except Exception as e: print('axes', e)
    return f
def view(path, box, w, h, name, grey=.5):
    i = Image.open(f'{A}/{path}').convert('RGB'); W, H = i.size; i = ImageOps.fit(i.crop((int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H))), (w, h), Image.LANCZOS)
    i = Image.blend(i, ImageOps.autocontrast(i.convert('L'), 1).convert('RGB'), grey); d = ImageDraw.Draw(i); d.text((14, 10), name, font=font(20), fill=(240, 245, 245)); d.text((w-14, h-34), '21:40:07', font=font(19), fill=(240, 245, 245), anchor='ra'); d.ellipse((w-28, 15, w-16, 27), fill=(235, 50, 40)); return i
V = [('house/w2b.webp', (.08, .45, .62, 1), 'GATE'), ('house/w3b.webp', (.1, .1, 1, 1), 'GENERATOR'), ('house/w0.webp', (.05, .3, .7, .95), 'STREET'), ('photo/residential-electrical-installation-lit.webp', (.3, .2, 1, 1), 'FRONT DOOR')]
m = Image.new('RGB', (1600, 900), (6, 8, 9))
for k, (p, b, n) in enumerate(V): m.paste(view(p, b, 794, 444, n), (2+(k % 2)*802, 2+(k//2)*450))
m.save(f'{O}/monitor.png')
def phone(): return Image.new('RGB', (720, 1480), (10, 30, 27))
p = phone(); d = ImageDraw.Draw(p); d.text((44, 30), '21:40', font=font(34, True), fill=(235, 245, 242)); d.text((44, 120), 'Cameras', font=font(58, True), fill=(255, 255, 255)); y = 230
for q, b, n in V[:3]: i = view(q, b, 640, 372, n, .25); p.paste(i, (40, y)); y += 400
p.save(f'{O}/phone-cams.png')
p = phone(); d = ImageDraw.Draw(p); d.text((44, 30), '18:12', font=font(34, True), fill=(235, 245, 242)); d.rectangle((0, 92, 720, 220), fill=(18, 50, 45)); d.ellipse((36, 112, 124, 200), fill=(245, 184, 0)); d.text((80, 156), 'GI', font=font(38, True), fill=(12, 30, 27), anchor='mm'); d.text((150, 156), 'Gabriel Ioryem', font=font(40, True), fill=(255, 255, 255), anchor='lm')
def bubble(y, lines, mine):
    f = font(37); w = max(d.textlength(t, font=f) for t in lines)+56; h = len(lines)*50+40; x = 720-36-w if mine else 36; d.rounded_rectangle((x, y, x+w, y+h), 30, fill=(0, 104, 82) if mine else (38, 66, 61)); [d.text((x+28, y+20+i*50), t, font=f, fill=(245, 250, 248)) for i, t in enumerate(lines)]; return y+h+26
y = bubble(270, ['Good evening. Our inverter', 'trips when the pump starts.', 'We are in Gwarinpa.'], True)
i = Image.open(f'{A}/calls/pump-1100.webp').convert('RGB').resize((500, 314)); k = Image.new('L', i.size, 0); ImageDraw.Draw(k).rounded_rectangle((0, 0, 499, 313), 30, fill=255); p.paste(i, (720-36-500, y), k); y += 340
y = bubble(y, ['Thank you. Does it happen', 'every time, or only when', 'the AC is on too?'], False); d.rounded_rectangle((36, 1350, 684, 1436), 43, fill=(28, 56, 51)); d.text((76, 1393), 'Message', font=font(36), fill=(150, 175, 170), anchor='lm'); p.save(f'{O}/phone-chat.png')
W, H = 1240, 1754; p = Image.new('RGB', (W, H), (250, 249, 245)); d = ImageDraw.Draw(p); G = (16, 66, 54); K = (40, 46, 45); L = (196, 200, 196)
d.rectangle((0, 0, W, 26), fill=(245, 184, 0)); d.text((90, 110), 'Kell Electricals Ltd', font=font(46, True), fill=G); d.text((90, 210), 'Quotation', font=font(110, True), fill=K); y = 400
for t, rows in (('What needs doing', 4), ('Equipment', 5), ('How it will be tested', 3), ('Price and payment', 3)):
    d.text((90, y), t, font=font(42, True), fill=G); y += 74
    for r in range(rows): d.rounded_rectangle((90, y+8, 90+[760, 690, 820, 640, 730][r], y+20), 6, fill=L); d.rounded_rectangle((1000, y+8, 1150, y+20), 6, fill=L) if t in ('Equipment', 'Price and payment') else None; y += 48
    y += 34
d.line((90, 1610, 560, 1610), fill=K, width=3); d.text((90, 1628), 'Agreed by', font=font(30), fill=K); d.line((690, 1610, 1150, 1610), fill=K, width=3); d.text((690, 1628), 'Date', font=font(30), fill=K); p.save(f'{O}/paper.png'); print('screens done', os.listdir(O))
