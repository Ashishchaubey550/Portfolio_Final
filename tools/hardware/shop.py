# Studio photos of pottery for the sample website: python shop.py <name>
import os, bpy, sys, math
from mathutils import Vector
which=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=48; S.cycles.use_denoising=True
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
def lin(h): return [((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)/255<=.04045 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (1,3,5)]+[1]
def mat(n,c,r=.25,coat=.0,bump=0,speck=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if bump:
        z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=9; z.inputs['Detail'].default_value=6
        w=t.nodes.new('ShaderNodeTexWave'); w.bands_direction='Z'; w.inputs['Scale'].default_value=7; w.inputs['Distortion'].default_value=1.2
        g=t.nodes.new('ShaderNodeMix'); g.inputs[0].default_value=.5; co=t.nodes.new('ShaderNodeTexCoord')
        t.links.new(co.outputs['Object'],z.inputs['Vector']); t.links.new(co.outputs['Object'],w.inputs['Vector'])
        t.links.new(z.outputs[0],g.inputs[2]); t.links.new(w.outputs[1],g.inputs[3])
        u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.02
        t.links.new(g.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal'])
    if speck:
        v=t.nodes.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value=55; r2=t.nodes.new('ShaderNodeValToRGB')
        r2.color_ramp.elements[0].position=.66; r2.color_ramp.elements[0].color=lin(c); r2.color_ramp.elements[1].position=.7; r2.color_ramp.elements[1].color=lin(speck)
        co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],v.inputs['Vector']); t.links.new(v.outputs[0],r2.inputs[0]); t.links.new(r2.outputs[0],b.inputs['Base Color'])
    return m
coral=mat('coral','#F2532F',.3,.5,.35); white=mat('white','#F1EEE8',.42,.15,.3,'#8a7f74'); blue=mat('blue','#16169c',.22,.6,.3); clay=mat('clay','#b9674a',.75,0,.5)
def lathe(pts,m,loc,thick=.05):
    me=bpy.data.meshes.new('p'); o=bpy.data.objects.new('p',me); S.collection.objects.link(o)
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.order_u=3; sp.use_endpoint_u=True; sp.resolution_u=14
    for p,(r,z) in zip(sp.points,pts): p.co=(r,0,z,1)
    c=bpy.data.objects.new('c',cu); S.collection.objects.link(c); bpy.context.view_layer.objects.active=c; c.select_set(True); bpy.ops.object.convert(target='MESH'); o2=bpy.context.object
    s=o2.modifiers.new('s','SCREW'); s.steps=128; s.render_steps=128; s.use_merge_vertices=True; s.merge_threshold=.002; s.use_smooth_shade=True; s.use_normal_calculate=True
    d=o2.modifiers.new('t','SOLIDIFY'); d.thickness=thick; d.offset=-1
    v=o2.modifiers.new('b','BEVEL'); v.width=thick*.42; v.segments=5; v.limit_method='ANGLE'; v.angle_limit=math.radians(50)
    o2.data.materials.append(m); o2.location=loc; o2.select_set(False); bpy.data.objects.remove(o); return o2
def vase(m,l,k=1): o=lathe([(0,0),(.3,0),(.42,.05),(.62,.5),(.66,.95),(.5,1.45),(.2,1.75),(.17,2.0),(.3,2.16)],m,l); o.scale=(k,)*3; return o
def bowl(m,l,k=1): o=lathe([(0,.06),(.25,.06),(.28,0),(.34,.02),(.36,.08),(.7,.25),(.88,.62),(.92,.72)],m,l,.045); o.scale=(k,)*3; return o
def cup(m,l,k=1,turn=0):
    o=lathe([(0,0),(.3,0),(.4,.04),(.44,.3),(.43,.7),(.45,.86)],m,l,.045); o.scale=(k,)*3
    bpy.ops.mesh.primitive_torus_add(major_radius=.23,minor_radius=.05,major_segments=64,minor_segments=24,location=(0,0,0),rotation=(math.pi/2,0,0)); h=bpy.context.object; h.scale=(.9,1.25,1); bpy.ops.object.shade_smooth(); h.data.materials.append(m)
    h.location=Vector(l)+Vector((math.cos(turn)*.5,math.sin(turn)*.5,.45))*k; h.rotation_euler=(math.pi/2,0,turn); h.scale=(.9*k,1.25*k,k); return o
def stand(w,d,h,l,m): bpy.ops.mesh.primitive_cube_add(size=1,location=(l[0],l[1],l[2]+h/2)); o=bpy.context.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(scale=True); b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=3; o.data.materials.append(m)
back={'hero':'#2424c4','cup':'#dfe2ea','bowl':'#F5886c','vase':'#dfe2ea'}[which]; bm=mat('back',back,.85)
cu=bpy.data.meshes.new('cyc'); v=[];f=[]; prof=[(-9,0)]+[(3+1.5*math.sin(a*math.pi/24),1.5-1.5*math.cos(a*math.pi/24)) for a in range(13)]+[(4.5,9)]
for y,z in prof: v+=[(-12,y,z),(12,y,z)]
for i in range(len(prof)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
cu.from_pydata(v,[],f); co=bpy.data.objects.new('cyc',cu); S.collection.objects.link(co); cu.materials.append(bm)
for p in cu.polygons:p.use_smooth=True
if which=='hero':
    stand(1.5,1.5,.5,(-.75,.55,0),bm); vase(coral,(-.75,.55,.5),1.02); bowl(white,(.62,-.15,0),.95); cup(blue,(-.32,-.95,0),.72,-.5); lathe([(0,0),(.16,0),(.2,.03),(.21,.3),(.15,.5),(.13,.62),(.17,.68)],white,(1.15,-.95,0),.03)
    cam=(0,-7.6,2.35); look=(.05,0,1.08); lens=72; res=(1000,1180)
elif which=='cup': cup(coral,(0,0,0),1.3,-.45); cam=(0,-5.6,2.5); look=(.1,0,.5); lens=80; res=(620,520)
elif which=='bowl': bowl(white,(0,0,0),1); cam=(0,-5.6,2.7); look=(0,0,.33); lens=80; res=(620,520)
else: vase(blue,(0,0,0),.78); cam=(0,-6,1.9); look=(0,0,.82); lens=80; res=(620,520)
c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=cam; o.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); S.camera=o; c.dof.use_dof=True; c.dof.focus_distance=(Vector(look)-Vector(cam)).length-.3; c.dof.aperture_fstop=3.2
def area(l,e,s,t=(0,0,.6),col=(1,1,1)):
    a=bpy.data.lights.new('a','AREA'); a.energy=e; a.size=s; a.color=col; o=bpy.data.objects.new('a',a); S.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-3.6,-2.2,4.2),330,1.5,col=(1,.96,.9)); area((4,-2.5,2.6),60,3); area((1.5,2.2,4.5),90,1.5)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.28
S.render.resolution_x,S.render.resolution_y=res; S.render.threads_mode='FIXED'; S.render.threads=2; S.render.filepath=os.path.dirname(os.path.abspath(__file__))+'/'+which+'.png'; bpy.ops.render.render(write_still=True)
