# details and motion blur for the passing car: seams, pillars, handles, spinning wheels
from PIL import Image, ImageDraw, ImageFilter; import numpy as np, cv2, sys
K=2; i=Image.open('car.png').convert('RGBA'); W,H=i.size; i=i.resize((W*K,H*K),Image.LANCZOS); a=np.asarray(i).astype(np.float32)/255; al=a[...,3:]; c=a[...,:3].copy()
yy,xx=np.mgrid[0:H*K,0:W*K]/K
# darker towards the sill, as light falls from above
g=np.clip((yy-150)/160,0,1)[...,None]; c*=1-.45*g**1.4
L=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(L); P=lambda *p:[(x*K,y*K) for x,y in p]
line=lambda pts,w=2.2:d.line(P(*pts),fill=255,width=round(w*K),joint='curve')
line([(392,154),(388,240),(396,296)]); line([(604,158),(612,220),(606,296)]); line([(236,154),(262,196)]); line([(640,166),(700,172),(716,206)]); line([(82,236),(172,240)]); line([(858,238),(944,232)]); line([(330,288),(694,288)],1.6)
s=np.asarray(L).astype(np.float32)[...,None]/255; c=c*(1-.78*s)
sh=np.asarray(L.filter(ImageFilter.GaussianBlur(3*K))).astype(np.float32)[...,None]/255; c*=1-.25*sh
B=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(B); d.polygon(P((384,58),(400,58),(402,156),(380,156)),fill=255); d.polygon(P((214,82),(232,74),(250,155),(228,155)),fill=255); d.polygon(P((596,96),(604,102),(616,158),(604,158)),fill=255); G=Image.new('L',(W*K,H*K),0); ImageDraw.Draw(G).polygon(P((146,153),(206,80),(262,63),(512,60),(566,82),(640,140),(636,158),(520,155)),fill=255); q=np.asarray(G.filter(ImageFilter.GaussianBlur(2*K))).astype(np.float32)[...,None]/255; c*=1-.72*q; b=np.asarray(B).astype(np.float32)[...,None]/255; c=c*(1-b)+b*np.array([.03,.032,.036])
X=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(X)
for x in (356,566): d.rounded_rectangle([x*K,184*K,(x+26)*K,190*K],3*K,fill=255)
h=np.asarray(X).astype(np.float32)[...,None]/255; c=c*(1-h)+h*.5
S=np.clip((yy-286)/6,0,1)[...,None]*(yy<312)[...,None]; c=c*(1-.8*S*(al>.5))+.02*S
# wheels: arch, tyre, a rim blurred by its own spin
for wx in (248,776):
    r=np.hypot(xx-wx,yy-281); m=lambda q:np.clip(q-r,0,1)[...,None]; t=m(77); c=c*(1-t)+t*.012
    t=m(63); al=np.maximum(al*(1-(r<78)[...,None]*(yy>306)[...,None]),t); c=c*(1-t)+t*(.035+.02*np.clip((r-46)/17,0,1)[...,None])
    q=.30+.16*np.cos((np.arctan2(yy-281,xx-wx))*2-1.2)+.10*np.sin(r*.55); q*=np.clip(1-(r/60)**4,0,1); t=m(45); c=c*(1-t)+t*q[...,None]*np.array([.93,.95,1.]); t=m(9); c=c*(1-t)+t*.12; ring=np.exp(-((r-45)/1.6)**2)[...,None]; c=c*(1-ring*.6)+ring*.6*.5
o=np.concatenate([c*al,al],-1); k=np.zeros((1,2*13*K+1),np.float32); k[0]=np.hanning(k.shape[1]+2)[1:-1]; k/=k.sum(); o=cv2.filter2D(o,-1,k,borderType=cv2.BORDER_CONSTANT); o=cv2.resize(o,(W//2*1,H//2),interpolation=cv2.INTER_AREA)
rgb=np.where(o[...,3:]>.004,o[...,:3]/np.maximum(o[...,3:],.004),0); Image.fromarray((np.clip(np.concatenate([rgb,o[...,3:]],-1),0,1)*255+.5).astype(np.uint8),'RGBA').save('car.webp',quality=82,method=6)
j=Image.open('car.webp').convert('RGBA').resize((1040,344)); v=Image.new('RGB',j.size,(60,64,66)); v.paste(j,mask=j.split()[3]); v.save('car_v.jpg'); import os; print(os.path.getsize('car.webp'))
