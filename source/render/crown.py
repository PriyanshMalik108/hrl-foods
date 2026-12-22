import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
from mathutils import Matrix,Quaternion
import os,time
frames=[int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else range(*map(int,sys.argv[1].split(':')))
out,W,H,S=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); F=64
s=reset(W,H,S,True); world((.09,.10,.16),1.0); s.view_settings.exposure=.75
c=s.cycles; c.max_bounces=3; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=0; c.adaptive_threshold=.08
wm=rice_mat('w',(.95,.93,.87),(.82,.79,.71),rough=.26,sss=0,coat=.45)
gm,n,b=pbsdf('gold'); b.inputs['Base Color'].default_value=(.90,.55,.14,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.24
R=random.Random(5)
W_=[grain('w%d'%i,L=1.0,W=.20,T=.17,seed=i,seg=26,ring=14,bend=.03) for i in range(4)]
G_=[grain('g%d'%i,L=1.0,W=.20,T=.17,seed=i+7,seg=26,ring=14,bend=.03) for i in range(2)]
for m in W_: m.materials.append(wm)
for m in G_: m.materials.append(gm)
P=[]   # target pos, direction, outward, gold?, scale
RR=4.0
def cyl(a,z,r=RR): return Vector((r*math.cos(a),r*math.sin(a),z))
def out_(a): return Vector((math.cos(a),math.sin(a),0))
# base band: gold rails and slanted white grains between
for z in (-2.25,-.95):
    N=30
    for i in range(N):
        a=2*math.pi*i/N; P.append((cyl(a,z,RR+.05),Vector((-math.sin(a),math.cos(a),0)),out_(a),1,.98))
N=46
for i in range(N):
    a=2*math.pi*i/N; t=Vector((-math.sin(a),math.cos(a),0)); d=(Vector((0,0,1))+t*(.55 if i%2 else -.55)).normalized(); P.append((cyl(a,-1.6,RR),d,out_(a),0,1.12))
# eight points, each a leaf of grains
K=8
for k in range(K):
    a0=2*math.pi*k/K; hw=math.pi/K*.98; big=k%2==0; Ht=4.0 if big else 2.9
    for side in (-1,1):
        n_=7 if big else 5
        for layer,(sc,g) in enumerate(((1,1 if False else 0),(.62,0),(.28,0))):
            for i in range(n_-layer):
                u=(i+.5)/(n_-layer); f=lambda u:(a0+side*hw*sc*(1-u**1.25),-.6+layer*.25+u*(Ht-layer*.55))
                a1,z1=f(max(0,u-.06)); a2,z2=f(min(1,u+.06)); a,z=f(u); fl=RR+.12*z*.35+(z+.6)*.10
                d=(cyl(a2,z2,fl+.02)-cyl(a1,z1,fl)).normalized(); P.append((cyl(a,z,fl+layer*.05),d,out_(a),0,.98))
    zt=-.6+Ht; r=RR+(zt+.6)*.10+.12*zt*.35
    # finial: five gold grains
    for q in range(5):
        an=(q-2)*.62; d=(Vector((0,0,1))*math.cos(an)+Vector((-math.sin(a0),math.cos(a0),0))*math.sin(an)).normalized(); P.append((cyl(a0,zt+.15,r)+d*.42,d,out_(a0),1,.8 if big else .62))
    # jewel: small gold diamond between points on the band
    a=a0+math.pi/K
    for q in (-1,1): P.append((cyl(a,-.35,RR+.2),(Vector((0,0,1))+Vector((-math.sin(a),math.cos(a),0))*q*.9).normalized(),out_(a),1,.6))
root=bpy.data.objects.new('r',None); bpy.context.collection.objects.link(root)
O=[]
for p,d,o_,g,sc in P:
    y=o_.cross(d); 
    if y.length<.1: y=Vector((0,0,1)).cross(d)
    y.normalize(); zz=d.cross(y).normalized(); q=Matrix((d,y,zz)).transposed().to_quaternion()
    m=R.choice(G_ if g else W_); ob=bpy.data.objects.new('i',m); bpy.context.collection.objects.link(ob); ob.parent=root; ob.rotation_mode='QUATERNION'
    th=R.uniform(0,6.283); rr=R.uniform(6,16); st=Vector((rr*math.cos(th),rr*math.sin(th)*.8,R.uniform(-9,10))); q0=Quaternion((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized()
    dl=.05+.42*((p.z+2.3)/6.2)+R.uniform(0,.16); O.append((ob,p,q,st,q0,sc,dl))
print('grains',len(O))
area((-9,-12,12),(0,0,0),7,2600,(1,.93,.80)); area((12,6,9),(0,0,0),6,3000,(1,.76,.42)); area((-4,14,-3),(0,0,0),7,1500,(.55,.68,1)); area((4,-16,-7),(0,0,0),8,650,(1,.95,.9))
camera((0,-27,5.2),(0,0,.55),62)
os.makedirs(out,exist_ok=True)
for f in frames:
    p=f/(F-1); root.rotation_euler=(0,0,-1.1+1.35*p)
    for ob,tp,tq,st,q0,sc,dl in O:
        t=max(0,min(1,(p-dl*1.05)/.36)); e=1-(1-t)**3
        dr=Vector((0,0,-1.2*p*(1-e))); a=(1-e)*1.4
        v=st.lerp(tp,e)+dr; ob.location=Matrix.Rotation(a,3,'Z')@v; ob.rotation_quaternion=q0.slerp(tq,e); ob.scale=(sc,)*3
    s.render.filepath=f'{out}/c{f:03d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FR',f,round(time.time()-t,1),flush=True)
