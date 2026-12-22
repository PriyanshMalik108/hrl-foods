import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
import os
which=sys.argv[1]; W,H,S=1600,900,28
s=reset(W,H,S,False); s.view_settings.exposure=.5; c=s.cycles; c.max_bounces=3; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=0; c.adaptive_threshold=.08
R=random.Random(3); wm=rice_mat('w',(.95,.93,.87),(.80,.77,.69),rough=.28,sss=0,coat=.4)
gm,n,b=pbsdf('gold'); b.inputs['Base Color'].default_value=(.90,.55,.14,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.22
M=[grain('w%d'%i,L=1.0,W=.19,T=.16,seed=i,seg=26,ring=14,bend=.04) for i in range(5)]
G=grain('g',L=1.02,W=.20,T=.17,seed=9,seg=40,ring=20,bend=.03); G.materials.append(gm)
for m in M: m.materials.append(gm if which=='gold' else wm)
def put(m,x,y,z,a,t): 
    o=bpy.data.objects.new('i',m); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(R.uniform(0,6.28),t,a)
world((.05,.06,.12) if which!='gold' else (.02,.03,.09),1)
for layer in range(6):
    for i in range(1500):
        put(R.choice(M),R.uniform(-9,9),R.uniform(-6.5,9),layer*.12+R.uniform(-.05,.05)+(0),R.uniform(0,6.28),R.gauss(0,.16))
if which=='one': put(G,3.0,.2,.98,.55,.02)
area((-9,3,6),(0,0,0),5,1500 if which!='gold' else 2600,(1,.90,.74)); area((9,7,5),(0,0,0),4,700 if which!='gold' else 1500,(.6,.72,1))
camera((0,-7.2,6.2),(0,.6,.4),42,fstop=.35,focus=9.2)
s.render.filepath=f'still_{which}.png'; bpy.ops.render.render(write_still=True); print('done',which)
