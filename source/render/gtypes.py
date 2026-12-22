
import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
T={'raw':((.95,.93,.87),(.86,.83,.75),.30,5.0,.80),'steam':((.93,.88,.76),(.84,.76,.60),.24,5.0,.80),'creamy':((.90,.80,.58),(.80,.66,.40),.20,5.0,.80),'golden':((.86,.62,.24),(.74,.45,.12),.18,5.0,.80),'parboiled':((.88,.78,.56),(.78,.64,.40),.22,4.0,1.0),'gobindo':((.95,.93,.88),(.86,.84,.77),.34,2.5,1.05)}
for k,(a,b,r,L_,W_) in T.items():
    s=reset(900,300,48,True); world((.12,.13,.17),1); s.view_settings.exposure=.75
    g=grain(k,L=L_,W=W_,T=W_*.85,seg=160,ring=72,seed=3,bend=.03); g.materials.append(rice_mat(k,a,b,rough=r,sss=.45,coat=.4,stretch=(1.2,7,7)))
    o=bpy.data.objects.new(k,g); bpy.context.collection.objects.link(o); o.rotation_euler=(.6,0,0)
    area((-7,-7,8),(0,0,0),5,900,(1,.95,.86)); area((8,5,6),(0,0,0),5,900,(1,.85,.6)); area((-2,8,-4),(0,0,0),5,500,(.7,.8,1))
    c=camera((0,-15,1),(0,0,0),50); c.data.type='ORTHO'; c.data.ortho_scale=6
    s.render.filepath='gt/'+k+'.png'; bpy.ops.render.render(write_still=True)
