# Denoise every light group, develop like a photograph: python dev.py <exr> <out.png> sky=1,own=1,...
import sys,OpenEXR,numpy as np
from PIL import Image
import oidn
def load(p):
  f=OpenEXR.File(p,separate_channels=True); return {k:v.pixels.astype(np.float32) for part in f.parts for k,v in part.channels.items()}
def rgb(c,n):
  k=[q for q in c if n in q]; g=lambda e:next(c[q] for q in k if q.split('.')[-1] in e)
  return np.ascontiguousarray(np.stack([g('RrX'),g('GgY'),g('BbZ')],-1))
def denoise(x,al,no):
  H,W,_=x.shape; d=oidn.NewDevice(); oidn.CommitDevice(d); f=oidn.NewFilter(d,'RT'); o=np.zeros_like(x)
  for n,b in(('color',x),('albedo',al),('normal',no),('output',o)): oidn.SetSharedFilterImage(f,n,b,oidn.FORMAT_FLOAT3,W,H)
  import ctypes; lib=vars(oidn)['__lib_oidn']; lib.oidnSetFilter1b.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_bool]; lib.oidnSetFilter1b(f,b'hdr',True); oidn.CommitFilter(f); oidn.ExecuteFilter(f); e=oidn.GetDeviceError(d); e and print('denoiser',e); oidn.ReleaseFilter(f); oidn.ReleaseDevice(d); return o
def agx(x):
  x=x@np.array([[.842479062253094,.0423282422610123,.0423756549057051],[.0784335999999992,.878468636469772,.0784336],[.0792237451477643,.0791661274605434,.879142973793104]],np.float32)
  x=(np.clip(np.log2(np.maximum(x,1e-10)),-12.47393,4.026069)+12.47393)/16.5; a=x*x; b=a*a
  x=15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232
  x=np.maximum(x,0); l=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]; x=np.maximum(x,0)**1.18; x=l**1.18+1.3*(x-l**1.18)
  x=x@np.array([[1.19687900512017,-.0528968517574562,-.0529716355144438],[-.0980208811401368,1.15190312990417,-.0980434501171241],[-.0990297440797205,-.0989611768448433,1.15107367264116]],np.float32); return np.clip(x,0,1)
def haze(x,z,col,dist,top=1):
  # the air: far things fade towards col, the sky keeps its own colour, and edges stay soft
  import cv2; K=lambda n:np.ones((n,n),np.uint8); sky=z>2500; f=(1-np.exp(-np.maximum(z-30,0)/dist)).astype(np.float32); f[sky]=0
  rock=((z>200)&~sky).astype(np.uint8); edge=(sky&(cv2.dilate(rock,K(5))>0))[...,None]; x=np.where(edge,cv2.dilate(x.astype(np.float32),K(5)),x)
  f=cv2.GaussianBlur(np.where(sky,cv2.dilate(f*rock,K(5)),f).astype(np.float32),(0,0),.8)[...,None]*top
  return np.where(sky[...,None],x,x*(1-f)+np.array(col,np.float32)*f)
def far(x,z,no,lamps=None):
  # distant ground reads as scrub, not bare earth; by day the unlit city lamps are taken out
  import cv2
  if lamps is not None:
    m=cv2.dilate(((lamps.max(-1)>4)&(z>130)&(z<2500)).astype(np.uint8),np.ones((5,5),np.uint8)); w=((m==0)&(z>100)&(z<2500)).astype(np.float32); d=cv2.GaussianBlur((x*w[...,None]).astype(np.float32),(0,0),3)/np.maximum(cv2.GaussianBlur(w,(0,0),3),1e-4)[...,None]; x=np.where(m[...,None]>0,d,x)
    z=np.where(m>0,cv2.erode(z.astype(np.float32),np.ones((1,1),np.uint8)),z)
  up=np.median(no[(no[...,1]>.8)&(z<150)],0); up/=np.linalg.norm(up); g=np.clip((z-95)/70,0,1)*(z<2500)*np.clip(((no@up)-.9)/.08,0,1); g=cv2.GaussianBlur(cv2.morphologyEx(g.astype(np.float32),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))*(z>95)*(z<2500),(0,0),1.2)[...,None]; l=x.mean(-1,keepdims=True)
  red=np.clip((x[...,:1]/np.maximum(x[...,1:2],1e-6)-1.15)/.3,0,1); return x*(1-g*red)+l*np.array([.9,1,.76],np.float32)*g*red
def bloom(x,amt=.06):
  import cv2
  H=x.shape[0]; b=np.minimum(np.maximum(x-1.2,0),14); return x+amt*sum(cv2.GaussianBlur(b,(0,0),H*q)*w for q,w in((.003,.9),(.009,.7),(.026,.6)))
def groups(p):
  c=load(p); names=sorted({q.split('Combined_')[1].split('.')[0] for q in c if 'Combined_' in q}); al=rgb(c,'Denoising Albedo'); no=rgb(c,'Denoising Normal'); return c,{n:denoise(rgb(c,'Combined_'+n),al,no) for n in names}
def zed(c):
  k=next(q for q in c if q.endswith('Depth.Z') or q.endswith('Depth.V') or 'Depth' in q); return c[k]
if __name__=='__main__':
  c,g=groups(sys.argv[1]); k=dict(q.split('=') for q in sys.argv[3].split(',')) if len(sys.argv)>3 else {}; ex=float(k.pop('ex',1)); hz=float(k.pop('hz',0)); tn=np.array([float(q) for q in k.pop('tint','1/1/1').split('/')],np.float32); g['sky']=g['sky']*tn; x=sum(v*float(k.get(n,1)) for n,v in g.items())
  z=zed(c)
  if hz: sky=np.array([float(q) for q in k.pop('hc').split('/')]) if 'hc' in k else np.median(x[(z>2500)].reshape(-1,3),0); x=haze(x,z,sky,hz,.9)
  x=bloom(x*ex); print(list(g),{n:round(float(v.mean()),4) for n,v in g.items()})
  Image.fromarray((agx(x)*255+.5).astype(np.uint8)).save(sys.argv[2])
