import sys; sys.path.insert(0,'/home/claude/hrlweb/render')
from lib import *
import os,time
frames=[int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else range(*map(int,sys.argv[1].split(':')))
out,W,H,S=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); F=84
s=reset(W,H,S,True); world((.10,.11,.16),1.0); s.cycles.max_bounces=4
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
lerp=lambda a,b,t:a+(b-a)*t
# kernel material with a wipe from brown to white
m,n,b=pbsdf('k'); N=n.nodes; L=n.links
tc=N.new('ShaderNodeTexCoord'); sep=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sep.inputs[0])
mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,7,7); L.new(tc.outputs['Object'],mp.inputs[0])
nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.6; nz.inputs['Detail'].default_value=7; L.new(mp.outputs[0],nz.inputs['Vector'])
add=N.new('ShaderNodeMath'); add.operation='MULTIPLY_ADD'; L.new(nz.outputs[0],add.inputs[0]); add.inputs[1].default_value=.55; L.new(sep.outputs[0],add.inputs[2])
wipe=N.new('ShaderNodeValue'); sub=N.new('ShaderNodeMath'); sub.operation='SUBTRACT'; L.new(wipe.outputs[0],sub.inputs[0]); L.new(add.outputs[0],sub.inputs[1])
rmp=N.new('ShaderNodeMapRange'); L.new(sub.outputs[0],rmp.inputs[0]); rmp.inputs[1].default_value=-.06; rmp.inputs[2].default_value=.06
def ramp(c1,c2,lo=.35,hi=.7):
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=lo;e[1].position=hi;e[0].color=(*c1,1);e[1].color=(*c2,1); L.new(nz.outputs[0],r.inputs[0]); return r
br=ramp((.30,.135,.045),(.60,.35,.15)); wh=ramp((.80,.77,.68),(.95,.93,.87))
mix=N.new('ShaderNodeMix'); mix.data_type='RGBA'; L.new(rmp.outputs[0],mix.inputs[0]); L.new(br.outputs[0],mix.inputs[6]); L.new(wh.outputs[0],mix.inputs[7]); L.new(mix.outputs[2],b.inputs['Base Color'])
b.inputs['Subsurface Weight'].default_value=.35; b.inputs['Subsurface Radius'].default_value=(.45,.35,.22); b.inputs['Subsurface Scale'].default_value=.35
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.18; bp.inputs['Distance'].default_value=.05; L.new(nz.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
k=grain('k',L=4.5,W=.80,T=.70,seg=160,ring=72,seed=3,bend=.05); k.materials.append(m); K=bpy.data.objects.new('K',k); bpy.context.collection.objects.link(K)
# husk
hm,n2,hb=pbsdf('h'); N=n2.nodes; L=n2.links
tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.8,9,9); L.new(tc.outputs['Object'],mp.inputs[0])
nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2; nz.inputs['Detail'].default_value=9; L.new(mp.outputs[0],nz.inputs['Vector'])
r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.46,.24,.055,1); r.color_ramp.elements[1].color=(.93,.66,.26,1); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.68
L.new(nz.outputs[0],r.inputs[0]); L.new(r.outputs[0],hb.inputs['Base Color']); hb.inputs['Roughness'].default_value=.46; hb.inputs['Coat Weight'].default_value=.15
vor=N.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value=26; mp2=N.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value=(.55,1.4,1.4); L.new(tc.outputs['Object'],mp2.inputs[0]); L.new(mp2.outputs[0],vor.inputs['Vector'])
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.45; bp.inputs['Distance'].default_value=.035; L.new(vor.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],hb.inputs['Normal'])
full=grain('hf',L=5.2,W=1.02,T=.92,germ=False,ridge=.085,seg=160,ring=120,seed=5,bend=.05)
def half(sign,name):
    ring=120; vs=[v.co[:] for v in full.vertices]; seg=160; js=[j%ring for j in (range(0,61) if sign>0 else range(60,121))]
    V=[];Fc=[]
    for i in range(seg+1):
        for j in js: V.append(vs[i*ring+j])
    q=len(js)
    for i in range(seg):
        for j in range(q-1): Fc.append((i*q+j,i*q+j+1,(i+1)*q+j+1,(i+1)*q+j))
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],Fc); me.update()
    for p in me.polygons: p.use_smooth=True
    me.materials.append(hm); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.035; so.offset=-1; return o
A,B=half(1,'A'),half(-1,'B')
cu=bpy.data.curves.new('awn','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.022; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
for p,co,rad in zip(sp.bezier_points,[(2.45,0,.02),(3.6,.05,.30),(4.9,.1,1.0)],[1,.7,.15]): p.co=co; p.handle_left_type=p.handle_right_type='AUTO'; p.radius=rad
cu.materials.append(hm); aw=bpy.data.objects.new('awn',cu); bpy.context.collection.objects.link(aw); aw.parent=A
piv=bpy.data.objects.new('p',None); bpy.context.collection.objects.link(piv)
for o in (K,A,B): o.parent=piv
area((-7,-7,8),(0,0,0),5,900,(1,.93,.80)); area((8,5,6),(0,0,0),5,1100,(1,.78,.45)); area((-2,8,-4),(0,0,0),5,520,(.6,.72,1)); area((3,-9,-5),(0,0,0),6,160,(1,.95,.9))
cam=camera((0,-15,1.0),(0,0,0),50)
os.makedirs(out,exist_ok=True)
for f in frames:
    p=f/(F-1); op=ss(.15,.36,p); ck=ss(.80,1,p); pol=ss(.62,.76,p)
    piv.rotation_euler=(lerp(-.35,4.9,p),lerp(-.42,-.30,p),lerp(-.30,.16,p))
    A.location=(op*1.1,op*.1,op*2.9+op*op*2.4); A.rotation_euler=(op*.5,-op*.75,op*.35)
    B.location=(-op*1.3,-op*.1,-op*2.9-op*op*2.6); B.rotation_euler=(-op*.5,-op*.65,-op*.3)
    A.hide_render=B.hide_render=aw.hide_render=op>.985
    wipe.outputs[0].default_value=lerp(-.1,1.7,ss(.40,.64,p))
    b.inputs['Roughness'].default_value=lerp(lerp(.55,.20,pol),.42,ck); b.inputs['Coat Weight'].default_value=lerp(.05+.45*pol,.25,ck)
    b.inputs['Subsurface Weight'].default_value=lerp(.35,.6,ck)
    K.scale=(lerp(1,2.05,ck),lerp(1,1.18,ck),lerp(1,1.18,ck))
    cam.data.lens=lerp(lerp(62,78,ss(.2,.45,p)),52,ck)
    s.view_settings.exposure=lerp(.1,.85,ss(.42,.66,p))
    s.render.filepath=f'{out}/s{f:03d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FR',f,round(time.time()-t,1),flush=True)
