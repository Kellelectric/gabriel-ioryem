import sys; from dev import *; import cv2
n=sys.argv[1]; ex=float(sys.argv[2]); O=sys.argv[3]; sat=float(sys.argv[4]) if len(sys.argv)>4 else 1.06
c=load(f'out/card-{n}.exr'); x=denoise(rgb(c,'Combined'),rgb(c,'Denoising Albedo'),rgb(c,'Denoising Normal'))
y=agx(bloom(x*ex,.045)); m=y.mean(-1,keepdims=True); y=np.clip(m+(y-m)*sat,0,1); b=cv2.GaussianBlur(y,(0,0),1.); y=np.clip(y+(y-b)*.35,0,1)
print(n,round(float(y.mean()),3)); Image.fromarray((y*255+.5).astype(np.uint8)).save(f'{O}/{n}.png')
