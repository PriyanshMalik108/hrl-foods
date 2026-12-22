import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
import os,time,json
frames=[int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else range(*map(int,sys.argv[1].split(':')))
out,W,S=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); F=72
s=reset(W,W,S,True); world((.10,.11,.18),1); s.view_settings.exposure=.8; c=s.cycles; c.max_bounces=3; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=0; c.adaptive_threshold=.08
R=random.Random(2); RR=4.0
wm=rice_mat('w',(.95,.93,.87),(.82,.79,.71),rough=.28,sss=0,coat=.4)
gm,n,b=pbsdf('gold'); b.inputs['Base Color'].default_value=(.92,.56,.14,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.22
sm,n,b=pbsdf('sea'); b.inputs['Base Color'].default_value=(.012,.035,.22,1); b.inputs['Roughness'].default_value=.32; b.inputs['Coat Weight'].default_value=.6
bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=RR-.03); sp=bpy.context.object; bpy.ops.object.shade_smooth(); sp.data.materials.append(sm)
root=bpy.data.objects.new('r',None); bpy.context.collection.objects.link(root); sp.parent=root
M=[grain('w%d'%i,L=.40,W=.095,T=.085,seed=i,seg=16,ring=10,bend=.0) for i in range(4)]
for m in M: m.materials.append(wm)
def place(lon,lat,m,h=.03,sc=1,ang=None):
    la,lo=math.radians(lat),math.radians(lon); n=Vector((math.cos(la)*math.cos(lo),math.cos(la)*math.sin(lo),math.sin(la)))
    e=Vector((-math.sin(lo),math.cos(lo),0)); nn=n.cross(e); a=R.uniform(0,6.28) if ang is None else ang; d=e*math.cos(a)+nn*math.sin(a); y=n.cross(d)
    from mathutils import Matrix
    o=bpy.data.objects.new('i',m); bpy.context.collection.objects.link(o); o.parent=root; o.rotation_mode='QUATERNION'; o.location=n*(RR+h); o.rotation_quaternion=Matrix((d,y,n)).transposed().to_quaternion(); o.scale=(sc,)*3
for lon,lat in json.load(open('land.json')): place(lon,lat,R.choice(M),sc=R.uniform(.9,1.12))
g=grain('g',L=.62,W=.14,T=.13,seed=9,seg=24,ring=14,bend=0); g.materials.append(gm)
for lon,lat in ((77.1,29.1),(87.9,23.2)):   # Sonipat and Burdwan: a gold flower each, no borders drawn
    for q in range(5): 
        a=q*2*math.pi/5; place(lon+2.6*math.cos(a)/math.cos(math.radians(lat)),lat+2.6*math.sin(a),g,h=.13,sc=.62,ang=a)
root.rotation_euler=(0,0,0)
tilt=bpy.data.objects.new('t',None); bpy.context.collection.objects.link(tilt); root.parent=tilt; tilt.rotation_euler=(math.radians(20),0,0)
area((-9,-11,9),(0,0,0),6,2300,(1,.94,.84)); area((11,3,6),(0,0,0),5,2300,(1,.74,.40)); area((-6,10,2),(0,0,0),6,1200,(.45,.6,1))
camera((0,-24,0),(0,0,0),88)
os.makedirs(out,exist_ok=True)
for f in frames:
    root.rotation_euler=(0,0,math.radians(-90-80+f*360/F))   # frame 0 faces India
    s.render.filepath=f'{out}/g{f:03d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FR',f,round(time.time()-t,1),flush=True)
