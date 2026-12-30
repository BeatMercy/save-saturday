"""Build the runtime mesh, parameter bindings and motion metadata. py-moc3 0.1.0.
All inputs are registered illustration coordinates. This script handles geometry only.
"""
import itertools
import json
from math import sin, cos, exp, radians, prod
from pathlib import Path
from moc3 import Moc3

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'art/live2d'
LIVE = OUT / 'live'
PREV = ROOT / 'art/characters/motion/live'
ATLAS = json.loads((OUT/'atlas.json').read_text())
KEYS = {
    'ParamAngleX': [-30,0,30], 'ParamAngleY': [-30,0,30], 'ParamAngleZ': [-30,0,30],
    'ParamBodyAngleZ': [-10,0,10], 'ParamBreath': [0,1],
    'ParamEyeLOpen': [0,.16,1], 'ParamEyeROpen': [0,.16,1],
    'ParamMouthOpenY': [0,.18,1], 'ParamHairSwing': [-1,0,1], 'ParamEyeSmile': [0,1],
    'ParamMouthForm': [0,1], 'ParamEyeBallX': [-1,0,1],
}
LABELS = ['左右转头','抬头与低头','歪头','身体重心','呼吸','左眼开合','右眼开合','嘴型开合','发辫摆动','笑眼','嘴型宽度','视线']
IDS=list(KEYS)
DEFAULTS={k:1 if k in ('ParamEyeLOpen','ParamEyeROpen','ParamMouthForm') else 0 for k in KEYS}
def grid(name):
    basic=IDS[:3]
    if name=='Dress':return 25,29,['ParamBreath']
    if name=='Head':return 39,41,basic+['ParamHairSwing']
    if name.startswith('Lid'):return 17,12,basic+['ParamEye'+name[3]+'Open']
    if name.startswith('Braid'):return 6,15,basic+['ParamHairSwing']
    if name.startswith('Eye'):
        side=name[3]
        return 13,10,basic+['ParamEye'+side+'Open','ParamEyeBallX' if name.endswith('Open') else 'ParamEyeSmile']
    return 9,7,basic+['ParamMouthOpenY']+([] if name=='LipClosed' else ['ParamMouthForm'])

def param_grid(axes):
    for values in itertools.product(*(KEYS[k] for k in reversed(axes))):
        yield {**DEFAULTS,**dict(zip(axes,values[::-1]))}

def visibility(name,p):
    if name.startswith('Lid'):return int(p['ParamEye'+name[3]+'Open']>0)
    if name.startswith('Eye'):
        closed=p['ParamEye'+name[3]+'Open']==0
        if name.endswith('Open'):return int(not closed)
        return int(closed and (p['ParamEyeSmile']==int(name.endswith('Happy'))))
    if name.startswith('Lip'):
        closed=p['ParamMouthOpenY']==0
        if name=='LipClosed':return int(closed)
        return int(not closed and (p['ParamMouthForm']==int(name=='LipWide')))
    return 1

def clip(t):return max(0,min(1,t))

def vertex(name,x,y,p):
    if name=='Dress':
        # Raise the upper chest with a separate falloff on each sleeve. The
        # crossed fingers stay almost still and the skirt touches both edges.
        b=p['ParamBreath']*exp(-((y-609)/235)**2)
        return x+b*(x-533)*.009, y-b*(2.55+1.35*exp(-((x-533)/165)**2))
    if name.startswith('Eye') and name.endswith('Open'):
        center=467 if name[3]=='R' else 594
        open_y=p['ParamEye'+name[3]+'Open']
        gaze=exp(-((x-center)/21)**4-((y-324)/17)**4)
        x+=3.3*p['ParamEyeBallX']*gaze*open_y
        y-=2.8*clip((y-323)/17)*(1-open_y)
    if name.startswith('Lid'):
        center=463 if name[3]=='R' else 594
        f=1-p['ParamEye'+name[3]+'Open']
        lift=clip(1-((x-center)/35.5)**2)
        y+=f*28.5*lift*clip((y-290)/14)
    if name.startswith('Lip'):
        f=p['ParamMouthOpenY']
        if name=='LipWide':
            x=533+(x-533)*(.72+.28*f)
            y=408+(y-408)*(.05+.95*f)
        elif name=='LipVowel':
            x=533+(x-530)*(.84+.25*f)
            y=410+(y-411)*(.12+1.2*f)
        else:
            y+=f*3.2
    # Curved face plane. Nose, temple and back hair have distinct depths.
    yaw=p['ParamAngleX']/30
    pitch=p['ParamAngleY']/30
    angle=radians(p['ParamAngleZ']*.27)
    dx=x-532
    dy=y-440
    depth=exp(-((x-532)/150)**2-((y-311)/140)**2)
    bun=clip((185-y)/158)
    fringe=exp(-((y-224)/120)**2-((x-532)/165)**2)
    x+=yaw*(4.8+15*depth+4*fringe+5*bun) + pitch*dx*.014*depth
    y-=pitch*(2.2+12*depth+4*fringe-4*bun) + yaw*dx*.016*depth
    # Free ends of the plaits trail the roots, returning to vertical in gravity.
    if name=='Head':
        tips=clip((y-310)/165)**2*clip((abs(x-532)-121)/67)
        wisps=exp(-((x-529)/30)**2-((y-296)/44)**2)
        x+=p['ParamHairSwing']*(7.2*tips+2.9*wisps)
        y-=abs(p['ParamHairSwing'])*tips*1.45
    if name.startswith('Braid'):
        fall=clip((y-445)/174)
        x+=fall*(p['ParamHairSwing']*(12 if name=='BraidR' else 9)+angle*(y-445)*.88)
        y-=fall*abs(p['ParamHairSwing'])*1.5
    return 532+(x-532)*cos(angle)-(y-440)*sin(angle),440+(x-532)*sin(angle)+(y-440)*cos(angle)

def dump(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')

def build():
    # Keep the project's existing Cubism 3.03 header and single root warp.
    m=Moc3.from_file(PREV/'Jiatong.moc3')
    c=m.canvas
    c.pixels_per_unit=1024
    c.origin_x,c.origin_y=512,768
    c.canvas_width,c.canvas_height=1024,1536
    xy,uv,indices,weights,orders,offset=[],[],[],[],[],[]
    bands=[[],IDS[3:5]]
    draw=[]
    def pad():
        xy.extend([0]*(-len(xy)%16))
    for p in param_grid(bands[1]):
        for x,y in [(0,0),(1024,0),(0,1536),(1024,1536)]:
            dx=p['ParamBodyAngleZ']/10*(1150-y)*.020
            dy=-p['ParamBreath']*2.7*(1536-y)/1536
            xy.extend([(x+dx-512)/1024,(y+dy-768)/1024])
        pad()
    assert len(xy)==96
    for n,a in enumerate(ATLAS):
        name=a['id']
        cols,rows,axes=grid(name)
        if axes not in bands:bands.append(axes)
        base=[]
        for j in range(rows):
            for i in range(cols):
                fx=i/(cols-1)
                fy=j/(rows-1)
                base.append((a['x']+fx*a['w'],a['y']+fy*a['h']))
                uv.extend([(a['u']+fx*a['w'])/2048,(a['v']+fy*a['h'])/2048])
                if i+1<cols and j+1<rows:
                    k=i+j*cols
                    indices.extend([k,k+1,k+cols,k+1,k+1+cols,k+cols])
        draw.append(dict(n=name,ax=axes,start=len(weights),v=len(base),count=(cols-1)*(rows-1)*6))
        for p in param_grid(axes):
            offset.append(len(xy))
            orders.append(n)
            weights.append(visibility(name,p))
            for x,y in base:
                x1,y1=vertex(name,x,y,p)
                xy.extend([x1/1024,y1/1536])
            pad()
    N=len(draw)
    P=len(IDS)
    def group(prefix,**values):
        for key,v in values.items():
            assert prefix+'.'+key in m._sections
            m[prefix+'.'+key]=v
    def starts(sizes):return list(itertools.accumulate([0]+list(sizes)))[:-1]
    group('art_mesh',
        ids=[z['n'] for z in draw],keyform_binding_band_indices=[bands.index(z['ax']) for z in draw],
        keyform_begin_indices=[z['start'] for z in draw],
        keyform_counts=[prod(len(KEYS[k]) for k in z['ax']) for z in draw],
        visibles=[True]*N,enables=[True]*N,parent_part_indices=[-1]*N,
        parent_deformer_indices=[0]*N,texture_indices=[0]*N,drawable_flags=[4]*N,
        # py-moc3 0.1.0 uses these two field names in reverse order.
        position_index_counts=[z['v'] for z in draw],
        uv_begin_indices=starts([z['v']*2 for z in draw]),
        position_index_begin_indices=starts([z['count'] for z in draw]),
        vertex_counts=[z['count'] for z in draw],mask_begin_indices=[0]*N,mask_counts=[0]*N)
    group('parameter',ids=IDS,max_values=[v[-1] for v in KEYS.values()],
          min_values=[v[0] for v in KEYS.values()],default_values=list(DEFAULTS.values()),
          repeats=[False]*P,decimal_places=[3]*P,keyform_binding_begin_indices=list(range(P)),keyform_binding_counts=[1]*P)
    group('art_mesh_keyform',opacities=weights,draw_orders=orders,keyform_position_begin_indices=offset)
    m['keyform_position.xys']=xy
    bind=[IDS.index(k) for band in bands for k in band]
    m['keyform_binding_index.indices']=bind
    group('keyform_binding_band',begin_indices=starts(map(len,bands)),counts=list(map(len,bands)))
    group('keyform_binding',keys_begin_indices=starts(map(len,KEYS.values())),keys_counts=list(map(len,KEYS.values())))
    m['keys.values']=sum(KEYS.values(),[])
    m['uv.xys']=uv
    m['position_index.indices']=indices
    group('draw_order_group',object_counts=[N],object_total_counts=[N],min_draw_orders=[N-1],max_draw_orders=[0])
    group('draw_order_group_object',types=[0]*N,indices=list(range(N)),group_indices=[-1]*N)
    m.counts=[0,1,1,0,N,P,0,6,0,len(offset),len(xy),len(bind),len(bands),P,len(m['keys.values']),len(uv),len(indices),0,1,N,0,0,0]
    data=m.to_bytes()
    rt=Moc3.from_bytes(data)
    assert rt.to_bytes()==data and rt['art_mesh.ids']==[a['id'] for a in ATLAS]
    (LIVE/'Jiatong.moc3').write_bytes(data)
    def pos(k):return rt._sot_offsets[2+list(rt._sections).index(k)]
    dump(OUT/'layout.json',dict(xy=pos('keyform_position.xys'),uv=pos('uv.xys'),idx=pos('position_index.indices'),
        meshes=draw,body=m['warp_deformer_keyform.keyform_position_begin_indices'],opacity=weights,offset=offset,
        keys=KEYS,defaults=DEFAULTS,width=1024,height=1536))
    dump(LIVE/'Jiatong.cdi3.json',dict(Version=3,Parameters=[dict(Id=k,GroupId='',Name=n) for k,n in zip(IDS,LABELS)],ParameterGroups=[],Parts=[]))
    (LIVE/'Jiatong.model3.json').write_bytes((PREV/'Jiatong.model3.json').read_bytes())
    print(len(draw),'meshes /',len(uv)//2,'vertices /',len(indices)//3,'triangles /',len(offset),'forms /',len(data),'bytes')

if __name__=='__main__':build()
