import bpy, math, random, sys
from mathutils import Vector, Euler
def reset(w,h,samples,transparent):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.05
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=2; c.caustics_reflective=False;c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent
    s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w_=bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True
    return s
def world(col,st):
    b=[n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND'][0]
    b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st
def area(loc,target,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col
    o=bpy.data.objects.new('a',l); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    bpy.context.collection.objects.link(o); return o
def camera(loc,target,lens,fstop=None,focus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=focus or (Vector(target)-Vector(loc)).length
    return o
def grain(name,L=4.2,W=1.0,T=.82,germ=True,seg=64,ring=28,ridge=0,seed=0,bend=.10):
    """slender milled grain along X; L length, W width"""
    rnd=random.Random(seed); vs=[];fs=[]
    a=[rnd.uniform(-1,1) for _ in range(6)]
    for i in range(seg+1):
        u=i/seg; x=(u-.5)*2
        r=(max(0,1-abs(x)**2.5))**.62
        r*=1-.10*x+.03*a[0]*math.sin(3*x+a[1])
        for j in range(ring):
            t=2*math.pi*j/ring; cy,cz=math.cos(t),math.sin(t)
            rr=r*(1+.012*math.sin(4*t+a[2])+ridge*(max(0,math.cos(5*t))**6))
            sc=math.copysign(abs(cy)**.9,cy); sz=math.copysign(abs(cz)**.9,cz)
            y=rr*W/2*sc; z=rr*T/2*sz
            if germ:
                d=((x+.86)/.17)**2+((t-math.pi*.30)/.55)**2
                k=math.exp(-d)*.42; y*=1-k; z*=1-k
            z+=bend*(1-x*x)*L*.1; vs.append((x*L/2,y,z))
    for i in range(seg):
        for j in range(ring):
            k=(j+1)%ring; fs.append((i*ring+j,i*ring+k,(i+1)*ring+k,(i+1)*ring+j))
    m=bpy.data.meshes.new(name); m.from_pydata(vs,[],fs); m.update()
    for p in m.polygons: p.use_smooth=True
    return m
def pbsdf(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree
    return m,n,[x for x in n.nodes if x.type=='BSDF_PRINCIPLED'][0]
def rice_mat(name,col,col2,rough=.32,sss=.35,chalk=.25,stretch=(.35,3,3),coat=.12):
    m,n,b=pbsdf(name); N=n.nodes; L=n.links
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=6
    cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.35; cr.color_ramp.elements[1].position=.68
    cr.color_ramp.elements[0].color=(*col2,1); cr.color_ramp.elements[1].color=(*col,1)
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],nz.inputs['Vector']); L.new(nz.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.5,.42,.3); b.inputs['Subsurface Scale'].default_value=.35
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.18
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.05
    n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=9; n2.inputs['Detail'].default_value=4
    L.new(mp.outputs[0],n2.inputs['Vector']); L.new(n2.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
WHITE=((.93,.91,.85),(.80,.77,.70))
