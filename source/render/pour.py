import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
import os,time
frames=[int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else range(*map(int,sys.argv[1].split(':')))
out,W,H,S=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); F=60
s=reset(W,H,S,False); world((.012,.006,.004),1); s.view_settings.exposure=.45; c=s.cycles; c.max_bounces=3; c.diffuse_bounces=1; c.glossy_bounces=1; c.transmission_bounces=0; c.adaptive_threshold=.1
R=random.Random(4); wm=rice_mat('w',(.95,.92,.84),(.78,.74,.64),rough=.3,sss=0,coat=.35)
M=[grain('w%d'%i,L=1.0,W=.19,T=.16,seed=i,seg=22,ring=12,bend=.05) for i in range(5)]
for m in M: m.materials.append(wm)
X=3.2; H0=3.1
def hz(r): return max(0,H0*(1-(r/9.5))**1.12) if r<9.5 else 0
def put(x,y,z,e): 
    o=bpy.data.objects.new('i',R.choice(M)); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=e; return o
for i in range(9000):
    r=9.8*math.sqrt(R.random()); a=R.uniform(0,6.283); x,y=r*math.cos(a),r*math.sin(a)
    put(X+x,y,hz(r)+R.uniform(-.10,.10),(R.uniform(0,6.28),R.gauss(.0,.25)+.25*math.cos(a)*0,R.uniform(0,6.28)))
for i in range(900): put(R.uniform(-16,16),R.uniform(-9,16),R.uniform(0,.08),(R.uniform(0,6.28),R.gauss(0,.08),R.uniform(0,6.28)))
fm,n,b=pbsdf('f'); b.inputs['Base Color'].default_value=(.05,.018,.012,1); b.inputs['Roughness'].default_value=.45
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(fm)
# stream: each grain falls ballistically, loops in F frames; K copies spaced through the loop
G=[]; TT=1.0; K=3; top=17
for i in range(130):
    ph=R.random(); jx,jy=R.gauss(0,.33),R.gauss(0,.33); r0=[R.uniform(0,6.28) for _ in range(3)]; k=[R.choice([-1,1,2]) for _ in range(3)]
    for q in range(K): G.append((put(0,0,-5,(0,0,0)),(ph+q)/K,jx,jy,r0,k))
for i in range(16):   # bouncing grains sliding off the peak
    a=R.uniform(0,6.283); ph=R.random(); r0=[R.uniform(0,6.28) for _ in range(3)]
    for q in range(2): G.append((put(0,0,-5,(0,0,0)),(ph+q)/2,a,None,r0,[1,1,1]))
area((-9,9,15),(2,0,3),6,3600,(1,.72,.36)); area((13,5,9),(3,0,3),5,2300,(1,.90,.74)); area((-6,-14,8),(2,0,2),6,420,(1,.86,.7))
camera((-1.5,-17,5.2),(-.6,0,4.0),40,fstop=.28,focus=17.6)
os.makedirs(out,exist_ok=True)
for f in frames:
    p=f/F
    for o,ph,jx,jy,r0,k in G:
        if jy is not None:
            t=(ph+p/K)%1; o.location=(X+jx*(1+.5*t),jy*(1+.5*t),top-(top-H0+.05)*(.35*t+.65*t*t)); o.rotation_euler=[r0[i]+6.283185*k[i]*t*1 for i in range(3)]
        else:
            t=(ph+p/2)%1; r=.4+4.2*t; o.location=(X+r*math.cos(jx),r*math.sin(jx),hz(r)+.12+max(0,.9*math.sin(min(1,t*2.2)*math.pi))*(1-t)); o.rotation_euler=[r0[i]+6.283185*t for i in range(3)]
            o.scale=(1 if .02<t<.93 else 0.001,)*3
    s.render.filepath=f'{out}/p{f:03d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FR',f,round(time.time()-t,1),flush=True)
