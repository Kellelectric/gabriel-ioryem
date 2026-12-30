# finish.py <chapter> <tall|wide> <outdir>: the finished pictures and the depth map for the page
import sys,os,cv2; from dev import *
card={'home':(0,'a'),'solar':(5,'a'),'gen':(3,'b'),'strike':(4,'b'),'cctv':(2,'a')}.get(sys.argv[1]); n=card[0] if card else int(sys.argv[1]); f=sys.argv[2]; O=sys.argv[3]; c,g=groups(f'out/card-{sys.argv[1]}.exr' if card else f'out/{n}-{f}.exr'); z=zed(c); no=rgb(c,'Denoising Normal'); H,W=z.shape
L={0:dict(a=dict(sky=1,own=5,rooms=5,street=2.6),b=dict(sky=.42,own=5,rooms=5,street=0),hz=900,ex=2.1,tint=(1.1,.95,.86),tb=(.72,.92,1.15)),
   1:dict(a=dict(sky=1.15,own=2.6,rooms=2.6,street=.006),hz=420,hc=(.006,.0105,.0165),ex=6),
   2:dict(a=dict(sky=1,own=.8,rooms=.8,street=0),b=dict(sky=1,own=.8,rooms=.03,street=0),hz=600,ex=6),
   3:dict(a=dict(sky=1.1,own=.9,rooms=.03,street=0,gen=0),b=dict(sky=1.1,own=.9,rooms=.03,street=0,gen=2.2),hz=600,ex=7),
   4:dict(a=dict(sky=.8,own=1,rooms=.03,street=0,gen=0,flash=0),b=dict(sky=.8,own=1,rooms=.03,street=0,gen=0,flash=.06),hz=600,ex=5.5),
   5:dict(a=dict(sky=1,own=.25,rooms=0,street=0),hz=1100,hc=(.36,.30,.27),ex=2.2)}[n]
def make(k,tint):
  x=sum(v*(np.array(tint,np.float32) if q=='sky' else 1)*k.get(q,0) for q,v in g.items()); s=z>2500; x=far(x,z,no,g['street'] if n==5 else None)
  col=np.array(L['hc']) if 'hc' in L else np.median(x[int(H*.02):][s[int(H*.02):]].reshape(-1,3),0) if s.mean()>.01 else np.array([.004,.007,.011])
  y=agx(bloom(haze(x,z,col,L['hz'],.9)*L['ex'],.05)); m=y.mean(-1,keepdims=True); y=np.clip(m+(y-m)*1.1,0,1)
  b=cv2.GaussianBlur(y,(0,0),1.0); return np.clip(y+(y-b)*.35,0,1)
if card: L['ex']*={'home':.84,'cctv':.82}.get(sys.argv[1],1); y=make(L[card[1]],L.get('tint',(1,1,1))); print(sys.argv[1],round(float(y.mean()),3)); Image.fromarray((y*255+.5).astype(np.uint8)).save(f'{O}/{sys.argv[1]}.png'); sys.exit()
s={'tall':'t','wide':'w'}[f]; e='.webp'
if W>1100 and f=='tall': s='r'; e='.avif' # the full sharpness pictures for phones; their depth maps are the t ones
def save(y,p,q):
  i=Image.fromarray((y*255+.5).astype(np.uint8)); p=p.replace('.webp',e); e=='.webp' and i.save(p,quality=q,method=6)
  if e=='.avif': # the best quality that keeps the download under 165 kB
    for q in (58,54,50,46,42,38,34):
      i.save(p,quality=q,speed=3,subsampling='4:2:0')
      if os.path.getsize(p)<=165000: break
save(make(L['a'],L.get('tint',(1,1,1))),f'{O}/{s}{n}.webp',71 if n==5 else 74)
if 'b' in L: save(make(L['b'],L.get('tb',L.get('tint',(1,1,1)))),f'{O}/{s}{n}b.webp',74)
if s=='r': sys.exit()
i=np.where(z>2500,0,1/np.maximum(z,.1)); hi=np.percentile(i,96); d=np.clip(i/hi,0,1)**.8; d=cv2.dilate(d.astype(np.float32),np.ones((5,5))); d=cv2.GaussianBlur(cv2.medianBlur((d*255).astype(np.uint8),5),(0,0),2.2)
k=next(q for q in c if 'Index' in q); leaf=cv2.GaussianBlur((c[k]>.5).astype(np.float32),(0,0),2.5)
m=np.stack([d/255.,leaf,d/255.],-1); m=cv2.resize(m.astype(np.float32),(W//2,H//2),interpolation=cv2.INTER_AREA); save(np.clip(m,0,1),f'{O}/{s}{n}d.webp',80)
