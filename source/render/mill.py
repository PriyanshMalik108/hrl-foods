import cv2,numpy as np,subprocess
def ease(t): return t*t*(3-2*t)
W,H,F=1920,1080,30
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-c:v','libx264','-preset','veryfast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','site/img/mill.mp4'],stdin=subprocess.PIPE)
M='src_ppt/ppt/media/'; A=cv2.imread(M+'image30.jpeg'); B=cv2.imread(M+'image29.jpeg')
g=lambda im:np.clip((im.astype(np.float32)-6)*np.array([1.0,1.03,1.05],np.float32)*1.04,0,255).astype(np.uint8)
A,B=g(A),g(B); print(A.shape,B.shape)
def frame(im,t,x0,y0,z0,x1,y1,z1):
    k=ease(t)*.35+t*.65; w=z0+(z1-z0)*k; x=x0+(x1-x0)*k; y=y0+(y1-y0)*k; h=w*9/16
    m=np.float32([[W/w,0,-(x-w/2)*W/w],[0,H/h,-(y-h/2)*H/h]]); return cv2.warpAffine(im,m,(W,H),flags=cv2.INTER_AREA if w>W else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
n=int(F*5); x=int(F*.8)
S1=lambda i:frame(A,i/(n-1),1560,2500,3040,1600,1500,2760)
S2=lambda i:frame(B,i/(n-1),1520,1250,2700,1560,2150,3040)
for i in range(n-x): p.stdin.write(S1(i).tobytes())
for i in range(x): a=(i+1)/(x+1); p.stdin.write(cv2.addWeighted(S1(n-x+i),1-a,S2(i),a,0).tobytes())
for i in range(x,n): p.stdin.write(S2(i).tobytes())
p.stdin.close(); p.wait()
cv2.imwrite('/tmp/m.jpg',S1(0))
