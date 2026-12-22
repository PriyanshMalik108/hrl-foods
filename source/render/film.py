import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
import os,time
a,b,step,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
W,H,S=int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7])
s=reset(W,H,S,False); s.cycles.max_bounces=2; s.cycles.diffuse_bounces=1; s.cycles.glossy_bounces=1; s.cycles.transmission_bounces=0; s.cycles.adaptive_threshold=.12; s.render.use_motion_blur=False; world((.004,.010,.045),1.0)
F=80; s.view_settings.exposure=.55
mats=[rice_mat('w',(.95,.92,.84),(.70,.66,.57),rough=.28,sss=0,coat=.35)]
gold=rice_mat('g',(.82,.50,.13),(.58,.30,.06),rough=.45,sss=0,coat=.1)
ms=[grain('g%d'%i,L=4.3+.35*i,W=.80,T=.68,seed=i,seg=36,ring=16,bend=.06+.05*i) for i in range(4)]
for m in ms: m.materials.append(mats[0])
hs=[grain('h%d'%i,L=5.0,W=1.02,T=.86,germ=False,ridge=.10,seed=9+i,seg=36,ring=40) for i in range(2)]
for m in hs: m.materials.append(gold)
R=random.Random(11); G=[]; ZH=46
def add(mesh,x,y,z,v,sc=1):
    r=[R.uniform(0,6.28) for _ in range(3)]; k=[R.choice([-1,0,1]),R.choice([-1,1]),R.choice([-1,0,0,1])]
    for c in range(3):
        o=bpy.data.objects.new('i',mesh); bpy.context.collection.objects.link(o); o.scale=(sc,)*3
        G.append((o,x,y,z,c,r,k))
for i in range(174):
    y=R.uniform(-7,42); sp=10+max(0,(y+14))*.55
    # stream denser on the right third
    x=R.gauss(10,5.2) if R.random()<.72 else R.uniform(-26,30)
    x*= (1+ (y+14)*.012)
    add(R.choice(ms),x,y,R.uniform(0,ZH),1,1)
for i in range(9):
    y=R.uniform(-10,30); add(R.choice(hs),R.uniform(-22,26),y,R.uniform(0,ZH),1)
area((-10,30,34),(6,4,0),10,26000,(1,.80,.50))
area((34,20,6),(8,4,0),9,15000,(.50,.66,1))
area((-20,-30,16),(8,4,0),10,15000,(1,.92,.80))
camera((0,-44,0),(2,6,0),52,fstop=.09,focus=46)
os.makedirs(out,exist_ok=True)
for f in range(a,b,step):
    p=f/F
    for o,x,y,z,v,r,k in G:
        q=(v+p)/3
        zz=(z-ZH*q)%ZH-ZH/2; o.location=(x+.5*math.sin(6.283185*q+r[0]),y,zz)
        o.rotation_euler=[r[i]+k[i]*6.283185*q for i in range(3)]
    s.render.filepath=f'{out}/f{f:04d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FR',f,round(time.time()-t,1),flush=True)
