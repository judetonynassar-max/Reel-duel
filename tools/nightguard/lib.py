import bpy,bmesh,math,random,time,os
from mathutils import Vector,Matrix,Euler,noise
R=math.radians
COL=[None]
def reset(samples=32,w=1024,h=576):
    bpy.ops.wm.read_factory_settings(use_empty=True);MATS.clear()
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=samples;c.use_denoising=True;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    c.max_bounces=5;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=8;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.sample_clamp_direct=0;c.blur_glossy=.6
    s.render.threads_mode='AUTO';s.render.use_persistent_data=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.image_settings.file_format='PNG'
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:pass
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;world((.02,.03,.05),.25);return s
def world(c,k):
    b=[n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND']
    nt=bpy.context.scene.world.node_tree
    if not b:
        n=nt.nodes.new('ShaderNodeBackground');o=nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(n.outputs[0],o.inputs[0]);b=[n]
    b[0].inputs[0].default_value=(*c,1);b[0].inputs[1].default_value=k
def link(o,p=None,loc=(0,0,0),rot=(0,0,0)):
    bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=[R(a) for a in rot]
    if p:o.parent=p
    return o
def E(p=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new('e',None);return link(o,p,loc,rot)
def fin(bm,m,p,loc,rot,smooth=True,mods=None):
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free()
    if smooth:
        for f in me.polygons:f.use_smooth=True
    me.materials.append(m);o=bpy.data.objects.new('o',me);link(o,p,loc,rot);return o
def bev(o,w,seg=3):
    if w:
        b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=R(40);b.harden_normals=True
    return o
def box(s,m,p=None,loc=(0,0,0),rot=(0,0,0),b=.01):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts);return bev(fin(bm,m,p,loc,rot,b>0),min(b,min(s)*.45))
def cyl(r1,r2,h,m,p=None,loc=(0,0,0),rot=(0,0,0),seg=32,b=0,cap=True):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=cap,segments=seg,radius1=r1,radius2=max(r2,1e-5),depth=h);o=fin(bm,m,p,loc,rot)
    if b:bev(o,b)
    else:
        e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=R(45)
    return o
def ell(r,m,p=None,loc=(0,0,0),rot=(0,0,0),seg=32):
    if not hasattr(r,'__len__'):r=(r,r,r)
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1);bmesh.ops.scale(bm,vec=r,verts=bm.verts);return fin(bm,m,p,loc,rot)
def tor(R1,r,m,p=None,loc=(0,0,0),rot=(0,0,0),sx=1,sy=1,arc=360):
    n=48;pts=[(R1*sx*math.cos(R(arc*i/n)),R1*sy*math.sin(R(arc*i/n)),0) for i in range(n if arc==360 else n+1)]
    return tube(pts,r,m,p,loc,rot,closed=arc==360)
def tube(pts,r,m,p=None,loc=(0,0,0),rot=(0,0,0),closed=False,res=6,smooth=True):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=res;cu.use_fill_caps=True;cu.resolution_u=6
    rs=r if hasattr(r,'__len__') else [r]*len(pts)
    if len(pts)>2 and smooth:
        sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1)
        for q,a,k in zip(sp.points,pts,rs):q.co=(*a,1);q.radius=k
        sp.order_u=min(4,len(pts));sp.use_endpoint_u=True;sp.use_cyclic_u=closed
    else:
        sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
        for q,a,k in zip(sp.points,pts,rs):q.co=(*a,1);q.radius=k
        sp.use_cyclic_u=closed
    cu.materials.append(m);return link(bpy.data.objects.new('t',cu),p,loc,rot)
def blob(parts,m,p=None,loc=(0,0,0),rot=(0,0,0),vox=.018,sm=6,dents=(),nz=0,nsc=6,cut=None):
    """parts: (loc, radii, rot). joined, remeshed, smoothed, then dented by hand"""
    bm=bmesh.new()
    for q in parts:
        l,r=q[0],q[1];ro=q[2] if len(q)>2 else (0,0,0)
        if not hasattr(r,'__len__'):r=(r,r,r)
        mx=Matrix.Translation(l)@Euler([R(a) for a in ro]).to_matrix().to_4x4()@Matrix.Diagonal((*r,1));bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=16,radius=1,matrix=mx)
    o=fin(bm,m,None,(0,0,0),(0,0,0));a=o.modifiers.new('r','REMESH');a.mode='VOXEL';a.voxel_size=vox;a.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=sm
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));old=o.data;o.modifiers.clear();o.data=me;bpy.data.meshes.remove(old)
    for v in me.vertices:
        for c,rr,d in dents:
            k=1-(v.co-Vector(c)).length/rr
            if k>0:k=k*k*(3-2*k);v.co+=Vector(d)*k
        if nz:v.co+=v.normal*noise.fractal(v.co*nsc,.8,2,4)*nz
    if cut:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[v for v in bm.verts if cut(v.co)],context='VERTS');bm.to_mesh(me);bm.free()
    for f in me.polygons:f.use_smooth=True
    o.parent=p;o.location=loc;o.rotation_euler=[R(a) for a in rot];return o
def solid(o,t):
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=t;s.offset=-1;return o
# ------------------------------------------------ materials
MATS={}
class N:
    def __init__(s,nt):s.t=nt
    def __call__(s,ty,ins=None,**kw):
        n=s.t.nodes.new('ShaderNode'+ty)
        for k,v in kw.items():setattr(n,k,v)
        for k,v in (ins or {}).items():
            i=n.inputs[k]
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            elif isinstance(v,bpy.types.Node):s.t.links.new(v.outputs[0],i)
            else:
                if i.type=='RGBA' and len(v)==3:v=(*v,1)
                i.default_value=v
        return n
    def math(s,op,a,b=0,c=0):return s('Math',{0:a,1:b,2:c},operation=op).outputs[0]
    def rng(s,v,a,b,c=0,d=1):return s('MapRange',{0:v,1:a,2:b,3:c,4:d}).outputs[0]
    def mix(s,f,a,b,bl='MIX'):
        n=s.t.nodes.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=bl
        for i,v in ((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=(*v,1) if hasattr(v,'__len__') and len(v)==3 else v
        return n.outputs[2]
    def nz(s,vec,sc,det=4,rough=.6,dis=0):return s('TexNoise',{'Vector':vec,'Scale':sc,'Detail':det,'Roughness':rough,'Distortion':dis}).outputs[0]
def hx(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tuple(((x+.055)/1.055)**2.4 if x>.04 else x/12.92 for x in c)
def M(name,col='#888888',col2=None,rough=.6,metal=0,wear=0,under='#4a3a30',um=0,ur=.7,bump=.15,bs=40,stain=0,stc='#2a2018',grime=.5,pat=None,ps=(.3,.3),gap=.01,pc=None,mort='#1a1a18',coat=0,crack=0,crs=5,salt=0,fab=0,var=.25,wet=0,sheen=0,zmask=None):
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();n=N(nt)
    tc=n('TexCoord');ob=tc.outputs['Object'];sep=n('SeparateXYZ',{0:ob}).outputs
    c=n.mix(n.rng(n.nz(ob,3),.3,.7),hx(col),hx(col2) if col2 else tuple(x*(1-var) for x in hx(col)))
    bumpH=n.nz(ob,bs,5,.65);ro=n.rng(n.nz(ob,7),.3,.7,max(.02,rough-.14),min(1,rough+.14));mt=metal;hs=.004
    hgt=n.math('MULTIPLY',bumpH,bump)
    if pat:
        if pat in('tile','plank','brick'):vec=ob
        else:vec=n('CombineXYZ',{0:n.math('ADD',sep[0],sep[1]),1:sep[2],2:0.}).outputs[0]
        if pat.startswith('v') or pat.startswith('w') and pat=='wv':vec=n('CombineXYZ',{0:sep[2],1:n.math('ADD',sep[0],sep[1]),2:0.}).outputs[0]
        off=.5 if 'brick' in pat or 'plank' in pat else 0
        br=n('TexBrick',{'Vector':vec,'Color1':(0,0,0),'Color2':(1,1,1),'Mortar':(.5,.5,.5),'Scale':1.,'Mortar Size':gap,'Mortar Smooth':.3,'Bias':0.,'Brick Width':ps[0],'Row Height':ps[1]},offset=off)
        rnd=br.outputs[0];mo=br.outputs[1]
        if pc:c=n.mix(n.math('GREATER_THAN',rnd,.5),c,hx(pc))
        else:c=n.mix(n.math('MULTIPLY',rnd,.45),c,(0,0,0))
        if 'plank' in pat:
            g=n('Mapping',{'Vector':vec,'Scale':(1.5,22,1)});c=n.mix(n.math('MULTIPLY',n.rng(n.nz(g.outputs[0],2.5,6,.7,1),.35,.7),.55),c,tuple(x*.25 for x in hx(col)))
        c=n.mix(mo,c,hx(mort));hgt=n.math('SUBTRACT',hgt,n.math('MULTIPLY',mo,.8))
    if pat=='check':pass
    if fab:
        w=n('TexWave',{'Vector':ob,'Scale':110.,'Distortion':1.5,'Detail':1.},bands_direction='DIAGONAL').outputs[0];hgt=n.math('ADD',hgt,n.math('MULTIPLY',w,.12*fab));c=n.mix(n.math('MULTIPLY',w,.25),c,(0,0,0))
    if crack:
        v=n('TexVoronoi',{'Vector':n.mix(.06,ob,n('TexNoise',{'Vector':ob,'Scale':6.}).outputs[1]),'Scale':crs},feature='DISTANCE_TO_EDGE').outputs[0];k=n.math('MULTIPLY',n.rng(v,0,.022,1,0),n.rng(n.nz(ob,2.2),.42,.6));k=n.math('MULTIPLY',k,crack);c=n.mix(k,c,(.012,.009,.007));hgt=n.math('SUBTRACT',hgt,k)
    geo=n('NewGeometry')
    if wear:
        e=n.rng(geo.outputs['Pointiness'],.5,.58);e=n.math('ADD',n.math('MULTIPLY',e,.35),n.nz(ob,5,8,.75));t=.95-wear*.55;k=n.rng(e,t,t+.05);un=n.mix(n.rng(n.nz(ob,18,6,.7),.35,.65),hx(under),tuple(x*.35 for x in hx(under)))
        c=n.mix(k,c,un);ro=n.math('ADD',n.math('MULTIPLY',ro,n.math('SUBTRACT',1,k)),n.math('MULTIPLY',k,ur));mt=n.math('ADD',n.math('MULTIPLY',metal,n.math('SUBTRACT',1,k)),n.math('MULTIPLY',k,um));hgt=n.math('SUBTRACT',hgt,n.math('MULTIPLY',k,.35))
    if stain:
        g=n('Mapping',{'Vector':ob,'Scale':(5,5,.45)});k=n.math('MULTIPLY',n.rng(n.nz(g.outputs[0],1.3,6,.65),.48,.72),stain);c=n.mix(k,c,hx(stc))
    if grime:
        a=n('AmbientOcclusion',{'Distance':.14},samples=4);c=n.mix(n.math('MULTIPLY',n.rng(a.outputs[1],.35,.95,1,0),grime),c,(.012,.010,.008))
    if salt:
        z=n('SeparateXYZ',{0:geo.outputs['Normal']}).outputs[2];k=n.math('MULTIPLY',n.rng(n.math('ADD',n.math('MULTIPLY',z,.18),n.nz(ob,11,8,.75)),.62,.78),salt);c=n.mix(k,c,(.55,.56,.52));ro=n.math('MAXIMUM',ro,k)
    if wet:
        k=n.rng(n.nz(ob,.9,3,.5),.46,.56);ro=n.math('MULTIPLY',ro,n.math('SUBTRACT',1,n.math('MULTIPLY',k,wet*.93)));c=n.mix(n.math('MULTIPLY',k,wet*.55),c,(0,0,0));hgt=n.math('MULTIPLY',hgt,n.math('SUBTRACT',1,n.math('MULTIPLY',k,wet)))
    if zmask:c=zmask(n,c,sep,ob)
    b=n('Bump',{'Height':hgt,'Strength':.7,'Distance':.008})
    p=n('BsdfPrincipled',{'Base Color':c,'Roughness':ro,'Metallic':mt,'Normal':b,'Coat Weight':coat,'Coat Roughness':.08,'Sheen Weight':sheen});o=n('OutputMaterial',{0:p});MATS[name]=m;return m
def emit(name,col,k):
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.clear();n=N(m.node_tree);n('OutputMaterial',{0:n('Emission',{0:hx(col),1:k})});MATS[name]=m;return m
def glass(name='glass',col='#dfeee8',rough=.03,crack=0,dirt=.3,thin=True):
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.clear();n=N(m.node_tree);ob=n('TexCoord').outputs['Object']
    fr=n.rng(n('LayerWeight',{0:.35}).outputs[1],0,1,.05,.75);tr=n('BsdfTransparent',{0:hx(col)});gl=n('BsdfGlossy',{0:(1,1,1),1:rough});a=n('MixShader',{0:fr,1:tr,2:gl})
    di=n('BsdfDiffuse',{0:(.35,.38,.34)});k=n.math('MULTIPLY',n.rng(n.nz(ob,4,8,.7),.45,.8),dirt)
    if crack:
        v=n('TexVoronoi',{'Vector':ob,'Scale':crack},feature='DISTANCE_TO_EDGE').outputs[0];k=n.math('MAXIMUM',k,n.rng(v,0,.02,.9,0))
    n('OutputMaterial',{0:n('MixShader',{0:k,1:a,2:di})});MATS[name]=m;return m
# ------------------------------------------------ lights, camera, render
def lamp(ty,loc,to=None,col='#ffffff',e=100,size=.1,cone=60,blend=.5,sx=None):
    l=bpy.data.lights.new('l',ty);l.energy=e;l.color=hx(col);o=bpy.data.objects.new('l',l)
    if ty=='AREA':
        l.size=size
        if sx:l.shape='RECTANGLE';l.size_y=sx
    else:l.shadow_soft_size=size
    if ty=='SPOT':l.spot_size=R(cone);l.spot_blend=blend
    link(o,None,loc);o.visible_camera=False
    if to is not None:o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def cam(loc,to,fov=75,roll=0):
    c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=R(fov);o=bpy.data.objects.new('c',c);link(o,None,loc);q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');o.rotation_euler=(q.to_matrix().to_4x4()@Matrix.Rotation(R(roll),4,'Z')).to_euler();bpy.context.scene.camera=o;c.clip_start=.02;return o
def shoot(path,exp=0):
    s=bpy.context.scene;s.view_settings.exposure=exp;s.render.filepath=path;t=time.time();bpy.ops.render.render(write_still=True);print('SHOT',os.path.basename(path),round(time.time()-t,1),flush=True)
