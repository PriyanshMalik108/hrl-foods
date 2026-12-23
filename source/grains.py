# Rice-grain positions for the HRL logo animation: reads logo.json, writes site/assets/logo-grains.js
import json,re,numpy as np,cv2,cairosvg,io,random
L=json.load(open('logo.json')); x0,y0,w,h=map(float,L['vb'].split()); Z=10
R=random.Random(3); out=[]
for ci,k in enumerate('bogr'):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{L["vb"]}"><path fill-rule="evenodd" d="{L["d"][k]}"/></svg>'
    m=cv2.imdecode(np.frombuffer(cairosvg.svg2png(svg.encode(),output_width=int(w*Z),output_height=int(h*Z)),np.uint8),-1)[...,3]
    m=(m>127).astype(np.uint8); dt=cv2.distanceTransform(np.pad(m,1),cv2.DIST_L2,5)[1:-1,1:-1]/Z
    f=cv2.GaussianBlur(m.astype(np.float32),(0,0),(1.6 if k!='r' else .5)*Z); gx=cv2.Sobel(f,5,1,0);gy=cv2.Sobel(f,5,0,1)
    s=(2.0 if k!='r' else .7)*Z; A=cv2.GaussianBlur(gx*gx,(0,0),s);B=cv2.GaussianBlur(gx*gy,(0,0),s);C=cv2.GaussianBlur(gy*gy,(0,0),s); th=.5*np.arctan2(2*B,A-C)+np.pi/2
    G=(4.3,1.42) if k!='r' else (2.3,.86)      # length, width of a grain in logo units
    ys,xs=np.nonzero(dt>(G[1]*.30)); P=[]; idx=list(range(len(xs))); R.shuffle(idx)
    cell={}
    for i in idx:
        x,y=xs[i]/Z,ys[i]/Z; a=th[ys[i],xs[i]]; ca,sa=np.cos(a),np.sin(a)
        # keep the tips inside the shape
        ok=True
        for q in(-.36,.36):
            u,v=int((x+ca*G[0]*q)*Z),int((y+sa*G[0]*q)*Z)
            if not(0<=u<m.shape[1] and 0<=v<m.shape[0] and m[v,u]): ok=False
        if not ok: continue
        c=(int(x/G[0]),int(y/G[0]))
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for X,Y in cell.get((c[0]+dx,c[1]+dy),()):
                    p=((X-x)*ca+(Y-y)*sa)/(G[0]*.62); r=(-(X-x)*sa+(Y-y)*ca)/(G[1]*.60)
                    if p*p+r*r<1: ok=False;break
                if not ok:break
            if not ok:break
        if ok: cell.setdefault(c,[]).append((x,y)); P.append((x,y,a))
    print(k,len(P)); out+=[[round(x*50),round(y*50),round((a%np.pi)*1000),ci] for x,y,a in P]
R.shuffle(out)
open('site/assets/logo-grains.js','w').write('window.HRLLOGO='+json.dumps(dict(w=w,h=h,n=len(out),c=[L['cols'][k] for k in 'bogr'],g=[v for r in out for v in r]),separators=(',',':'))+';')
print(len(out))
