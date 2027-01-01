# Models the screen, circuit board, hard drive and phone; bakes soft shadows; writes GLBs. python hw.py <board|drive|devices>
import os, bpy, sys, math, random
from mathutils import Vector
OUT=os.path.dirname(os.path.abspath(__file__))+'/'; part=sys.argv[1]; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=bpy.context
mats={}
def M(n):
    if n not in mats:
        m=bpy.data.materials.new(n); m.use_nodes=True; mats[n]=m
    return mats[n]
def done(o,m,g):
    o.data.materials.clear(); o.data.materials.append(M(m)); o['g']=g; return o
def mesh(name,v,f):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); return o
def bevel(o,w,seg=2,ang=40):
    if w: b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(ang); b.harden_normals=False
    for p in o.data.polygons:p.use_smooth=True
    return o
def apply(o):
    C.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH'); 
    o=C.object; bpy.ops.object.shade_auto_smooth(angle=math.radians(35)); bpy.ops.object.convert(target='MESH'); return C.object
def box(w,d,h,x,y,z,m,bv=.006,g='s',rot=0,seg=2):
    a=[(sx*w/2,sy*d/2,sz) for sz in (0,h) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    o=mesh('b',a,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); o.location=(x,y,z); o.rotation_euler[2]=rot
    bevel(o,bv,seg); return done(o,m,g)
def cyl(r,h,x,y,z,m,bv=.006,g='s',n=32):
    a=[(r*math.cos(t*2*math.pi/n),r*math.sin(t*2*math.pi/n),q) for q in (0,h) for t in range(n)]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=mesh('c',a,f); o.location=(x,y,z); bevel(o,bv); return done(o,m,g)
def rr(w,d,r,x=0,y=0,n=10):
    p=[]
    for cx,cy,a0 in ((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        p+=[(x+cx+r*math.cos(math.radians(a0+90*i/n)),y+cy+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return p
def circ(r,x,y,n=48): return [(x+r*math.cos(i*2*math.pi/n),y+r*math.sin(i*2*math.pi/n)) for i in range(n)]
def plate(loops,h,z,m,bv=.006,g='s',seg=2):
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=max(.0001,h/2-bv); cu.bevel_depth=bv; cu.bevel_resolution=seg; cu.offset=-bv
    for l in loops:
        s=cu.splines.new('POLY'); s.points.add(len(l)-1); s.use_cyclic_u=True
        for q,(a,b) in zip(s.points,l): q.co=(a,b,0,1)
    o=bpy.data.objects.new('p',cu); S.collection.objects.link(o); o.location=(0,0,z+h/2); return done(o,m,g)
def screw(x,y,z,r=.045,g='s',m='steel'):
    cyl(r,.022,x,y,z,m,.006,g,28); cyl(r*.5,.0235,x,y,z,'black',0,g,6)

if part=='board':
    holes=[(-1.48,.88),(1.48,.88),(-1.48,-.88),(1.48,-.88),(.1,.88),(.1,-.88)]
    plate([rr(3.2,2.04,.09)]+[circ(.045,x,y,24) for x,y in holes],.05,-.025,'pcb',.005)
    for x,y in holes: plate([circ(.085,x,y,32),circ(.046,x,y,32)],.006,.024,'gold',.001); screw(x,y,.028,.06)
    z=.025
    # processor under a finned cooler
    cx,cy=-.52,.06; box(1.02,1.02,.03,cx,cy,z,'black',.01); box(.98,.94,.055,cx,cy,z+.03,'alu',.01)
    for i in range(25): box(.013,.9,.25,cx-.462+i*.0385,cy,z+.08,'alu',.003,seg=1)
    for sx in(-1,1):
        for sy in(-1,1): cyl(.05,.07,cx+sx*.545,cy+sy*.5,z,'black',.01); screw(cx+sx*.545,cy+sy*.5,z+.07,.042)
    # power parts round the processor
    for i in range(9): box(.1,.1,.075,cx-.5+i*.125,.72,z,'choke',.012); box(.07,.045,.02,cx-.5+i*.125,.83,z,'black',.003)
    for i in range(7): cyl(.041,.11,-1.2,-.36+i*.125,z,'alu',.01,n=28); cyl(.0415,.02,-1.2,-.36+i*.125,z+.004,'black',0,n=28)
    for i in range(6): cyl(.041,.11,cx-.42+i*.17,-.62,z,'alu',.01,n=28)
    # memory
    for i in range(4):
        x=.33+i*.135; box(.062,1.56,.07,x,.05,z,'black',.008); box(.03,1.46,.235,x,.05,z+.035,'pcbdark',.004)
        for s in(-1,1): box(.012,1.44,.185,x+s*.02,.05,z+.09,'coral' if i%2==0 else 'alu',.004)
        for s in(-1,1): box(.05,.05,.12,x,.05+s*.8,z,'white',.01)
    # smaller cooler and chips
    px,py=1.2,-.42; box(.5,.5,.05,px,py,z,'alu',.01)
    for i in range(9): box(.018,.46,.1,px-.2+i*.05,py,z+.045,'alu',.003,seg=1)
    box(.3,.92,.03,1.17,.42,z+.03,'pcbdark',.004); [box(.2,.2,.022,1.17,.68-i*.25,z+.058,'black',.005) for i in range(3)]; box(.34,.07,.06,1.17,.87,z,'black',.006); screw(1.17,-.02,z+.03,.04)
    # sockets on the edge
    for y,w in ((.52,.34),(.1,.34),(-.3,.3)):
        box(.3,w,.2,-1.43,y,z,'steel',.008); box(.02,w*.78,.12,-1.585,y,z+.04,'black',0)
    box(.62,.16,.15,-.95+.25,-.86,z,'black',.01)
    for i in range(10):
        for j in range(2): box(.036,.036,.004,-.95+.25-.265+i*.059,-.86-.035+j*.07,z+.149,'steel',0)
    box(.36,.12,.1,.62,-.9,z,'white',.008)
    for x,y,w,d in ((.16,.62,.11,.16),(1.43,.1,.12,.16),(.95,-.82,.2,.14),(-.98,.66,.14,.1),(1.42,.62,.1,.1),(-1.2,-.72,.16,.16)):
        box(w,d,.028,x,y,z,'black',.005)
        for i in range(6):
            for s in(-1,1): box(.012,.02,.008,x-w*.38+i*w*.152,y+s*(d/2+.006),z,'steel',0)
    taken=[(cx,cy,.68,.68),(.53,.05,.34,.84),(px,py,.3,.3),(1.17,.42,.22,.55),(-1.43,.1,.2,.68),(-.7,-.86,.36,.12),(.62,-.9,.22,.1),(-1.2,0,.07,.48),(cx,-.62,.55,.07),(-.2,-.76,.34,.1)]
    n=0
    while n<190:
        x,y=random.uniform(-1.5,1.5),random.uniform(-.93,.93)
        if any(abs(x-a)<c and abs(y-b)<d for a,b,c,d in taken): continue
        a=random.random()<.5; w,d=(.036,.02) if a else (.02,.036); m=random.choice(('tan','black','tan','choke'))
        o=box(w*.6,d*.6 if a else d*.6,.014,x,y,z,m,0); e=.011
        for s in(-1,1): box(.009 if a else d*.6*.6+.008,d if a else .009,.0135,x+(s*.014 if a else 0),y+(0 if a else s*.014),z,'steel',0)
        n+=1
if part=='drive':
    inner=rr(2.98,1.82,.16)
    plate([rr(3.2,2.04,.13)],.06,-.1,'coral',.012,seg=3)
    plate([rr(3.2,2.04,.13),inner],.25,-.07,'coral',.012,seg=3)
    plate([rr(3.0,1.84,.16)],.01,-.042,'cast',.001)
    plate([rr(3.0,1.84,.17),rr(2.94,1.78,.15)],.008,.178,'black',.002)
    for x,y in ((-1.5,.92),(1.5,.92),(-1.5,-.92),(1.5,-.92)): cyl(.085,.2,x*.962,y*.935,-.03,'coral',.01); screw(x*.962,y*.935,.168,.055)
    px,py=-.5,0
    for z in (.0,.07): cyl(.845,.016,px,py,z,'platter' if z>.05 else 'platter2',.004,'platter' if z>.05 else 's',160)
    cyl(.3,.06,px,py,-.035,'steel',.006); cyl(.25,.03,px,py,.086,'steel',.008,'platter',96); cyl(.11,.006,px,py,.1145,'black',0,'platter',48)
    for i in range(6): screw(px+.18*math.cos(i*math.pi/3),py+.18*math.sin(i*math.pi/3),.114,.033,'platter')
    # arm: modelled pointing at -x from its pivot
    ax,ay=.93,-.52
    def A(p): return [(ax+a,ay+b) for a,b in p]
    plate([A([(.2,.15),(.05,.2),(-.2,.145),(-1.02,.045),(-1.02,-.045),(-.2,-.145),(.05,-.2),(.2,-.15)]),A([(-.27,.075),(-.62,.035),(-.62,-.035),(-.27,-.075)]),A([(-.7,.026),(-.92,.014),(-.92,-.014),(-.7,-.026)])],.035,.105,'alu',.005,'arm')
    plate([A([(-.96,.04),(-1.33,.014),(-1.33,-.014),(-.96,-.04)])],.008,.1,'steel',.001,'arm'); box(.05,.05,.014,ax-1.33,ay,.088,'black',.002,'arm')
    cyl(.125,.1,ax,ay,.06,'steel',.01,'arm',64); cyl(.07,.012,ax,ay,.16,'black',.003,'arm',48); screw(ax,ay,.17,.045,'arm')
    plate([A([(.17,.13),(.42,.27),(.5,.16),(.52,0),(.5,-.16),(.42,-.27),(.17,-.13)]),A([(.24,.08),(.38,.16),(.42,0),(.38,-.16),(.24,-.08)])],.04,.05,'copper',.006,'arm')
    # magnet over the coil, ribbon, ramp, filter
    plate([[(1.16,-.86),(1.44,-.86),(1.46,-.5),(1.43,-.14),(1.24,-.1),(1.3,-.34),(1.33,-.52),(1.3,-.7)]],.05,.1,'steel',.008); screw(1.38,-.78,.15,.045); screw(1.36,-.2,.15,.045)
    box(.3,.44,.05,1.24,.42,-.035,'black',.01); box(.2,.3,.012,1.24,.42,.015,'pcb',.002); [box(.06,.06,.016,1.2+.08*(i%2),.34+.08*(i//2),.026,'black',.003) for i in range(4)]
    plate([[(1.14,.3),(1.2,.3),(1.12,.02),(1.0,-.3),(.95,-.32),(1.05,0)]],.006,.05,'copper',.001); box(.16,.1,.09,.5,-.8,-.03,'white',.01); box(.14,.3,.13,.62,.72,-.035,'white',.03)
if part=='devices':
    plate([rr(3.2,2.04,.15,n=16)],.09,-.045,'alu',.016,'s',4)
    for s in(-1,1): plate([rr(3.15,1.99,.13,n=16)],.003,(.0442 if s>0 else -.0472),'glass',.0005,'s',1)
    for x in(-.9,-.72): box(.13,.012,.03,x,1.019,-.015,'alu',.004)
    box(.16,.012,.03,1.25,1.019,-.015,'steel',.004); cyl(.016,.0006,0,.966,.0474,'lens',0,n=24)
    plate([rr(.68,1.4,.12,n=16)],.078,-.039,'alu',.014,'phone',4); plate([rr(.652,1.372,.108,n=16)],.003,.0382,'glass',.0005,'phone',1)
    for y in(.25,.08): box(.012,.13,.028,-.341,y,-.014,'steel',.003,'phone')
    box(.012,.2,.028,.341,.16,-.014,'steel',.003,'phone')
objs=[apply(o) for o in list(S.objects)]
groups={}
for o in objs: groups.setdefault(o['g'],[]).append(o)
res=[]
for g,l in groups.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; C.view_layer.objects.active=l[0]; bpy.ops.object.join(); o=C.object; o.name=g if g!='s' else part
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    u=o.data.uv_layers.new(name='flat')
    for l2 in o.data.loops: v=o.data.vertices[l2.vertex_index].co; u.data[l2.index].uv=(v.x/3.2+.5,v.y/2.04+.5)
    a=o.data.uv_layers.new(name='ao'); o.data.uv_layers.active=a; a.active_render=True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0012,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); res.append(o)
S.render.engine='CYCLES'; S.cycles.samples=40; S.cycles.device='CPU'; S.world=bpy.data.worlds.new('w'); S.world.light_settings.distance=.55
size=2048 if part!='devices' else 512
for o in res:
    if part=='devices': continue
    im=bpy.data.images.new('ao_'+o.name,size if o.name==part else 512,size if o.name==part else 512); im.colorspace_settings.name='Non-Color'
    for sl in o.material_slots:
        t=sl.material.node_tree; n=t.nodes.new('ShaderNodeTexImage'); n.image=im; t.nodes.active=n
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o
    S.render.bake.margin=6; bpy.ops.object.bake(type='AO'); im.filepath_raw=OUT+f'ao-{o.name}.png'; im.file_format='PNG'; im.save()
    for sl in o.material_slots:
        t=sl.material.node_tree; [t.nodes.remove(n) for n in list(t.nodes) if n.type=='TEX_IMAGE']
# moving parts turn about their own centres
def origin(n,x,y):
    o=bpy.data.objects.get(n)
    if o: 
        for v in o.data.vertices: v.co-=Vector((x,y,0))
        o.location=(x,y,0)
origin('platter',-.5,0); origin('arm',.93,-.52)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT+part+'.glb',export_format='GLB',export_yup=True,export_apply=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='NONE')
for o in res: print('PART',o.name,len(o.data.polygons),[m.name for m in o.data.materials])
