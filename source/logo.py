import cv2,numpy as np,json
from skimage import measure
from scipy.ndimage import gaussian_filter1d
im=cv2.imread('src_ppt/ppt/media/image2.png',cv2.IMREAD_UNCHANGED); print(im.shape)
a=im[...,3].astype(np.float32)/255 if im.shape[2]==4 else None
rgb=im[...,2::-1].astype(np.float32); print('alpha',a.min(),a.max())
if a.min()>.9: a=np.clip((255-rgb.min(2))/150,0,1)
hsv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV); H=hsv[...,0]
core=(a>.9)&(hsv[...,1]>120)
P={'b':((105,135),),'o':((5,22),),'g':((60,90),),'r':((165,180),(0,4))}
cols={};lab=np.zeros(a.shape,int);D=[]
keys=list(P)
for k in keys:
    m=core&np.any([(H>=l)&(H<=h) for l,h in P[k]],0); 
    er=cv2.erode(m.astype(np.uint8),np.ones((3,3)))>0
    cols[k]='#%02x%02x%02x'%tuple(int(v) for v in np.median(rgb[er if er.sum()>50 else m],0)); D.append(cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)); print(k,m.sum(),cols[k])
lab=np.argmin(D,0); S=8; W=a.shape[1];Hh=a.shape[0]
from scipy.interpolate import splprep,splev
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
def smooth(c,sig):   # keep real corners sharp, smooth what lies between
    n=len(c); w=int(S*2.6); t=gaussian_filter1d(c,S*.8,axis=0,mode='wrap')
    d1=t-np.roll(t,w,0); d2=np.roll(t,-w,0)-t; ang=np.degrees(np.abs(np.angle(np.exp(1j*(np.arctan2(d2[:,1],d2[:,0])-np.arctan2(d1[:,1],d1[:,0]))))))
    K=[i for i in range(n) if ang[i]>48 and ang[i]==max(ang[(i+q)%n] for q in range(-w,w+1))]
    if not K: return gaussian_filter1d(c,sig,axis=0,mode='wrap')
    r=[]
    for a_,b_ in zip(K,K[1:]+[K[0]+n]):
        g=t[np.arange(a_,b_+1)%n]; m=len(g); k=min(int(S*1.6),m//4)
        # corner point: where the two sides, read a little away from the corner, meet
        def corner(i):
            p1,p2=t[(i-int(S*2.4))%n],t[(i-int(S*1.2))%n]; q1,q2=t[(i+int(S*2.4))%n],t[(i+int(S*1.2))%n]
            A=np.stack([p2-p1,-(q2-q1)],1)
            if abs(np.linalg.det(A))<1e-3: return t[i%n]
            u=np.linalg.solve(A,q1-p1); x=p1+(p2-p1)*u[0]
            return x if np.hypot(*(x-t[i%n]))<1.6 else t[i%n]
        g=np.vstack([corner(a_),g[k:m-k],corner(b_)])
        ln=np.r_[0,np.cumsum(np.hypot(*np.diff(g,axis=0).T))]; q=np.linspace(0,ln[-1],max(8,int(ln[-1]*6))); g=np.stack([np.interp(q,ln,g[:,z]) for z in(0,1)],1)
        try:
            wt=np.ones(len(g)); wt[[0,-1]]=60; tck,_=splprep(g.T,w=wt,s=len(g)*.005,k=3); g=np.array(splev(np.linspace(0,1,max(6,int(ln[-1]*2.2))),tck)).T
        except Exception as e_: pass
        r+=list(g[:-1])
    return np.array(r)
out={}; boxes=[]
for i,k in enumerate(keys):
    m=(a*(lab==i)).astype(np.float32); up=cv2.GaussianBlur(cv2.resize(m,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC),(0,0),S*.3); d=''
    for c in measure.find_contours(np.pad(up,2),.5):
        if len(c)<S*14: continue
        c=((c-2+.5)/S)[:-1,::-1]
        if k=='r': boxes.append((c[:,0].min(),c[:,1].min(),c[:,0].max(),c[:,1].max())); continue
        s_=smooth(c,S*.9); d+='M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in s_)+'Z'
    out[k]=d
bx=sorted(b for b in boxes if not any(b!=o and b[0]>=o[0] and b[2]<=o[2] for o in boxes)); print(len(bx),bx[0])
f=TTFont('/home/claude/hrlweb/npm/os/package/files/open-sans-latin-500-normal.woff2'); gs=f.getGlyphSet(); cm=f.getBestCmap(); d=''
for ch,(X0,Y0,X1,Y1) in zip('HRLFOODS',bx):
    g=gs[cm[ord(ch)]]; bp=BoundsPen(gs); g.draw(bp); u0,v0,u1,v1=bp.bounds; rp=RecordingPen(); g.draw(rp)
    f_=lambda p:f'{X0+(p[0]-u0)/(u1-u0)*(X1-X0):.2f} {Y1-(p[1]-v0)/(v1-v0)*(Y1-Y0):.2f}'
    for op,ar in rp.value:
        if op=='moveTo': d+='M'+f_(ar[0])
        elif op=='lineTo': d+='L'+f_(ar[0])
        elif op=='curveTo': d+='C'+' '.join(map(f_,ar))
        elif op=='qCurveTo':
            pts=list(ar)
            for q in range(len(pts)-1):
                e_=pts[-1] if q==len(pts)-2 else ((pts[q][0]+pts[q+1][0])/2,(pts[q][1]+pts[q+1][1])/2); d+='Q'+f_(pts[q])+' '+f_(e_)
        else: d+='Z'
out['r']=d; cols['r']='#c9252d'
import re
pts=np.array([[float(p[0]),float(p[1])] for d in out.values() for p in re.split('[MLZCQ]',d) if p for p in [p.split()] ]); x0,y0=pts.min(0);x1,y1=pts.max(0); vb=f'{x0-2:.1f} {y0-2:.1f} {x1-x0+4:.1f} {y1-y0+4:.1f}'; print(vb)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">'+''.join(f'<path fill="{cols[k]}" fill-rule="evenodd" d="{out[k]}"/>' for k in keys)+'</svg>'
open('site/img/hrl_logo.svg','w').write(svg); print(len(svg))
json.dump({'vb':vb,'cols':cols,'d':out},open('logo.json','w'))
