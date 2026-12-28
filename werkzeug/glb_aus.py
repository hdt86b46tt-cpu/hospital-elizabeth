# the figures of the game as ordinary GLB: mesh, skeleton, textures, movements
import json,gzip,struct,base64,numpy as np,cv2,os
G='/tmp/claude-0/s/960392562722/scratchpad/game/';OUT='/tmp/claude-0/s/960392562722/scratchpad/paket/modelle/'
def rd(p):b=open(p,'rb').read();return gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b
class Glb:
    def __init__(s):s.b=bytearray();s.j=dict(asset=dict(version='2.0',generator='Hospital Elizabeth'),buffers=[{}],bufferViews=[],accessors=[],nodes=[],meshes=[],materials=[],textures=[],images=[],samplers=[dict(magFilter=9729,minFilter=9987)],scenes=[dict(nodes=[])],scene=0)
    def view(s,d,t=None):
        while len(s.b)%4:s.b.append(0)
        v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(d));
        if t:v['target']=t
        s.b+=d;s.j['bufferViews'].append(v);return len(s.j['bufferViews'])-1
    def acc(s,a,ty,t=None,mm=0):
        c={'f':5126,'u1':5121,'u2':5123,'u4':5125}[{'<f4':'f','|u1':'u1','<u2':'u2','<u4':'u4'}[a.dtype.str]]
        o=dict(bufferView=s.view(a.tobytes(),t),componentType=c,count=len(a),type=ty)
        if mm:o['min']=np.atleast_1d(a.min(0)).tolist();o['max']=np.atleast_1d(a.max(0)).tolist()
        s.j['accessors'].append(o);return len(s.j['accessors'])-1
    def img(s,b):s.j['images'].append(dict(bufferView=s.view(b),mimeType='image/jpeg'));s.j['textures'].append(dict(source=len(s.j['images'])-1,sampler=0));return len(s.j['textures'])-1
    def save(s,p):
        while len(s.b)%4:s.b.append(0)
        s.j['buffers'][0]['byteLength']=len(s.b);j={k:v for k,v in s.j.items() if v!=[]};q=json.dumps(j,separators=(',',':')).encode();q+=b' '*(-len(q)%4);open(p,'wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(q)+len(s.b),len(q),0x4E4F534A)+q+struct.pack('<II',len(s.b),0x004E4942)+s.b)
jpg=lambda a:cv2.imencode('.jpg',a,[1,92])[1].tobytes()
def clips(m,b):
    o={}
    for k,c in m.get('clips',{}).items():A=lambda n:np.frombuffer(b,'<f4',m['a'][n][1],m['a'][n][0]);q=A(k+'_q');o[k]=(np.arange(c['f'])/c['fps'],q.reshape(c['f'],-1,4),A(k+'_r').reshape(-1,3))
    return o
gm=json.load(open(G+'mon/guard.json'));wa=clips(gm,rd(G+'mon/guard.bin'))
mj=json.load(open(G+'mon/moves.json'));mb=base64.b64decode(mj['b']);mv={}
NA=dict(sRed='sitzen_reden',sHor='sitzen_zuhoeren',sBein='sitzen_bein',sKinn='sitzen_kinn',sHock='sitzen_hocker',tRed='stehen_reden',tHor='stehen_zuhoeren',tWart='stehen_warten',tWart2='stehen_warten2',tTrink='stehen_trinken',tLach='stehen_lachen',g1='gehen_schnell',g2='gehen1',g3='gehen2',g7='gehen3',r1='rennen',z1='zombie_schlurfen')
for k,n in NA.items():
    c=mj['c'][k];g=lambda s:np.frombuffer(mb,'<i2',c[s][1],c[s][0]).astype(float);q=g('q').reshape(c['f'],21,4);q/=np.linalg.norm(q,axis=2,keepdims=True);f=c['f'];mv[n]=(np.arange(f)*(c['T']/f if 'T' in c else 1/c['fps']),q.astype('<f4'),(g('r').reshape(-1,3)*1e-4).astype('<f4'))
KN={0:('haut',None),1:('hose',(.10,.13,.18)),2:('zaehne',(.2,.13,.06)),3:('augen',(.2,.21,.18)),4:('zahnfleisch',(.1,.015,.015)),5:('mantel',(.2,.19,.16)),6:('hose',(.06,.06,.06)),7:('handschuhe_stiefel',(.03,.03,.025)),8:('maske',(.2,.2,.18)),9:('pistole',(.05,.05,.05)),15:('kittel',(.10,.13,.15)),16:('haare',(.03,.02,.015)),27:('koerper',None),28:('koerper',None),29:('koerper',None),30:('mund_innen',(.12,.03,.03)),31:('augenlider',None)}
def fig(src,name,an):
    m=json.load(open(G+f'mon/{src}.json'));b=rd(G+f'mon/{src}.bin');A=lambda k,t,n:np.frombuffer(b,t,m['a'][k][1],m['a'][k][0]).reshape(-1,n)
    g=Glb();J=g.j;P=A('p','<f4',3);N=A('n','<f4',3).copy();l=np.linalg.norm(N,axis=1,keepdims=True);N=np.where(l>1e-6,N/np.maximum(l,1e-6),[0,1,0]).astype('<f4');U=A('u','<f4',2).copy();U[:,1]=1-U[:,1];W=A('w','<f4',4).copy();j=A('j','u1',4).copy();s=W.sum(1,keepdims=True);W=(W/np.maximum(s,1e-9)).astype('<f4');W[s[:,0]<1e-6]=[1,0,0,0];j[W==0]=0;K=A('k','u1',1)[:,0];I=A('i','<u4',3)
    man=src.startswith('f_');own=man or src in('wache','patient');tx={}
    tx['a']=g.img(open(G+f'mon/{src}_a.jpg','rb').read());M=cv2.imread(G+f'mon/{src}_m.jpg')
    if own:tx['n']=g.img(open(G+f'mon/{src}_n.jpg','rb').read())
    R=M.copy() # stored blue green red
    if man:R[...,0]=0;R[...,2]=255
    elif src=='patient':R[...,0]=0
    elif not own:R[...,1]=M[...,2] if src=='crawler' else M[...,1];R[...,2]=M[...,0] if src=='crawler' else M[...,2];R[...,0]=0 if src=='crawler' else M[...,0]
    tx['m']=g.img(jpg(R))
    at=dict(POSITION=g.acc(P.astype('<f4'),'VEC3',34962,1),NORMAL=g.acc(N,'VEC3',34962),TEXCOORD_0=g.acc(U.astype('<f4'),'VEC2',34962),JOINTS_0=g.acc(j,'VEC4',34962),WEIGHTS_0=g.acc(W,'VEC4',34962));pr=[]
    for k in np.unique(K[I[:,0]]):
        n,c=KN[int(k)];q=I[K[I[:,0]]==k];tex=int(k) in(0,8,9,27,28,29,31);p=dict(metallicFactor=1. if tex and not man else 0.,roughnessFactor=1. if tex else .85)
        if tex:p|=dict(baseColorTexture=dict(index=tx['a']),metallicRoughnessTexture=dict(index=tx['m']))
        else:p['baseColorFactor']=[*c,1.]
        mt=dict(name=n,doubleSided=True,pbrMetallicRoughness=p)
        if tex and own and int(k)!=9:mt['normalTexture']=dict(index=tx['n'])
        J['materials'].append(mt);pr.append(dict(attributes=at,indices=g.acc(q.reshape(-1).astype('<u4'),'SCALAR',34963),material=len(J['materials'])-1))
    J['meshes'].append(dict(name=name,primitives=pr));B=m['b'];nb=len(B);H=np.array([x['h'] for x in B],float)
    for i,x in enumerate(B):
        o=dict(name=x['n'],translation=(H[i]-(H[x['p']] if x['p']>=0 else 0)).round(6).tolist());c=[k for k,y in enumerate(B) if y['p']==i]
        if c:o['children']=c
        J['nodes'].append(o)
    ib=np.tile(np.eye(4),(nb,1,1));ib[:,3,:3]=-H;J['skins']=[dict(joints=list(range(nb)),skeleton=0,inverseBindMatrices=g.acc(ib.astype('<f4').reshape(nb,16),'MAT4'))]
    J['nodes'].append(dict(name=name,mesh=0,skin=0));J['scenes'][0]['nodes']=[0,nb];ry=m.get('ry') or 1;J['animations']=[]
    for n,(t,q,r) in an(m,b).items():
        r=r.copy();r[:,1]*=ry if src in('wache',) or man else 1;ti=g.acc(t.astype('<f4'),'SCALAR',None,1);S=[];C=[]
        for i in range(min(21,q.shape[1])):
            x=q[:,i].copy();x/=np.linalg.norm(x,axis=1,keepdims=True)
            for f in range(1,len(x)):
                if x[f]@x[f-1]<0:x[f]*=-1
            S.append(dict(input=ti,output=g.acc(x.astype('<f4'),'VEC4')));C.append(dict(sampler=len(S)-1,target=dict(node=i,path='rotation')))
        S.append(dict(input=ti,output=g.acc(r.astype('<f4'),'VEC3')));C.append(dict(sampler=len(S)-1,target=dict(node=0,path='translation')));J['animations'].append(dict(name=n,samplers=S,channels=C))
    g.save(OUT+name+'.glb');print(name,len(P),len(I),os.path.getsize(OUT+name+'.glb')//1000,'KB',[a['name'] for a in J['animations']][:4])
al=lambda m,b:{**mv,'waffe_zielen':wa['aim'],'sterben':wa['die']}
for s,n in dict(f_nico='nico',f_tarek='tarek',f_flo='flo',f_wirt='wirt',f_gast1='gast1',f_gast2='gast2',f_gast3='gast3',f_gast4='gast4',f_doktor='dr_brandt').items():fig(s,n,al)
fig('wache','wache',lambda m,b:{'gehen':wa['walk'],'waffe_zielen':wa['aim'],'sterben':wa['die']});cr=lambda m,b:clips(json.load(open(G+'mon/crawler.json')),rd(G+'mon/crawler.bin'))
fig('patient','patient',cr);fig('crawler','monster_kriecher',cr);fig('guard','forscher_alt',lambda m,b:{'gehen':wa['walk'],'waffe_zielen':wa['aim'],'sterben':wa['die']})
# weapons: plain metal, every part a node of its own
m=json.load(open(G+'gun/gun.json'));b=rd(G+'gun/gun.bin');g=Glb();g.j['materials']=[dict(name='metall',doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=[.08,.08,.085,1],metallicFactor=.8,roughnessFactor=.45))];ps=[]
for k,v in m.items():
    if not isinstance(v,dict) or 'ix' not in v or k in('right','left','left2'):continue
    f=lambda o,n:np.frombuffer(b,'<f4',v['n']*n,v[o]).reshape(-1,n)
    N=f('nr',3).copy();l=np.linalg.norm(N,axis=1,keepdims=True);N=np.where(l>1e-6,N/np.maximum(l,1e-6),[0,1,0]).astype('<f4')
    try:ix=np.frombuffer(b,'<u4',v['i'],v['ix'])
    except Exception:ix=np.array([9**9])
    if ix.max()>=v['n']:ix=np.frombuffer(b,'<u2',v['i'],v['ix']).astype('<u4')
    assert ix.max()<v['n'],k
    g.j['meshes'].append(dict(name=k,primitives=[dict(attributes=dict(POSITION=g.acc(f('p',3),'VEC3',34962,1),NORMAL=g.acc(N,'VEC3',34962),TEXCOORD_0=g.acc(f('uv',2),'VEC2',34962)),indices=g.acc(ix,'SCALAR',34963),material=0)]));g.j['nodes'].append(dict(name=k,mesh=len(g.j['meshes'])-1));ps.append(k)
g.j['scenes'][0]['nodes']=list(range(len(ps)));g.save(OUT+'waffen_teile.glb');print('waffen',ps)
