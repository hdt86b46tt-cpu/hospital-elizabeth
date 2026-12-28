# figure NAME of leute.py -> skeleton of the guard, a mouth that opens, lids: game/mon/f_NAME.*
import sys,types,json,gzip,subprocess as sp,numpy as np,cv2
S='/tmp/claude-0/s/960392562722/scratchpad/';sys.modules['ras']=types.SimpleNamespace(ras=None,grid=None);sys.path[:0]=[S+'wache',S+'nico'];import lib;from lib import nz,ss,ID,BN,PA,GH,umstellen
from b import rast
name=sys.argv[1];nb=len(BN)-1 # without the gun
D=np.load(S+f'nico/fertig/{name}.npz');P,N,U,I=D['V'].astype(float),nz(D['N'].astype(float)),D['UV'].astype(float),D['I'].astype(int)
B0=np.load(S+'nico/nico_uv.npz')['V'].astype(float);nB=len(B0);a=np.load(S+'nico/affin.npy');T=cv2.imread(S+f'nico/fertig/{name}_a.png');R=cv2.imread(S+f'nico/fertig/{name}_r.png',0);NR=cv2.imread(S+f'nico/fertig/{name}_n.png');sz=T.shape[0]
Q=P.copy();Q[:nB]=B0;extra=np.arange(len(P))>=nB # Q: place on the common body
MX,MY=572.,{'nico':185.7,'tarek':187.2,'flo':185.8,'wirt':185.8,'gast1':186.,'gast3':187.3,'doktor':186.,'gast2':186.6,'gast4':185.8}[name]
bx=lambda q:q[:,0]*a[0]+a[2];by=lambda q:a[3]-q[:,1]*a[1]
# ---- cut along the edge of the lower lip
X,Y=bx(Q),by(Q);f=Y-MY;near=(Q[:,2]>.03)&(np.abs(f)<14)&(X>540)&(X<604);t=near[I].all(1);s=f[I]>0;cr=t&s.any(1)&~s.all(1)
vs=[np.c_[P,N,U,Q]];n0=len(P);E={};V=vs[0];nv=[];low={}
def mid(i,j):
    k=(min(i,j),max(i,j))
    if k not in E:w=f[i]/(f[i]-f[j]);E[k]=n0+len(nv);nv.append(V[i]*(1-w)+V[j]*w)
    return E[k]
new=[];side=[]
for q in I[cr]:
    u=[f[k]>0 for k in q];o=[k for k in range(3) if u.count(u[k])==1][0];A,B,C=q[o],q[(o+1)%3],q[(o+2)%3];ab,ac=mid(A,B),mid(A,C);new+=[[A,ab,ac],[ab,B,C],[ab,C,ac]];side+=[u[o],not u[o],not u[o]]
V=np.r_[V,np.array(nv)];M=n0+len(nv);lx=V[n0:M,8]*a[0]+a[2];inn=np.abs(lx-MX)<20.4
dup=np.full(len(V),-1);j=np.where(inn)[0]+n0;dup[j]=len(V)+np.arange(len(j));LV=V[j].copy();LV[:,1]-=.00012;V=np.r_[V,LV]
new=np.array(new);side=np.array(side);m=side[:,None]&(dup[new]>=0);new=np.where(m,dup[new],new);I=np.r_[I[~cr],new]
isl=np.zeros(len(V),bool);isl[len(V)-len(j):]=1;ism=np.zeros(len(V),bool);ism[n0:]=1
P,N,U,Q=V[:,:3],nz(V[:,3:6]),V[:,6:8],V[:,8:11];extra=np.r_[extra,np.zeros(len(V)-len(extra),bool)];X,Y=bx(Q),by(Q);f=Y-MY
# ---- fewer triangles (meshoptimizer lives in the system python)
w0=S+f'nico/tmp_{name}';np.savez(w0+'.npz',P=P.astype('f4'),at=np.c_[N,U*2].astype('f4'),I=I.astype('u4').ravel(),lock=ism.astype('u1'),n=np.array([32000,12000,4500] if not extra.any() else [36000,14000,5500]))
sp.run(['python3','-c',f'''
import numpy as np,meshoptimizer as mo,ctypes as ct
from meshoptimizer.simplifier import lib
z=ct.c_size_t;fp=ct.POINTER(ct.c_float);up=ct.POINTER(ct.c_uint);f_=lib.meshopt_simplifyWithAttributes;f_.argtypes=[up,up,z,fp,z,z,fp,z,fp,z,ct.POINTER(ct.c_ubyte),z,ct.c_float,ct.c_uint,fp];f_.restype=z
d=np.load("{w0}.npz");I=d["I"].copy();o={{}}
for k,(t,e) in enumerate(zip(d["n"],(.03,.08,.3))):
    z=np.zeros_like(I);c=mo.simplify_with_attributes(z,I,d["P"].copy(),d["at"].copy(),np.array([.9]*3+[1.2]*2,np.float32),vertex_lock=d["lock"].copy() if k<2 else None,target_index_count=int(t)*3,target_error=e);I=z[:c].copy();o["i%d"%k]=I;print("{name}",k,c//3)
np.savez("{w0}_o.npz",**o)'''],check=1)
O=np.load(w0+'_o.npz');u=np.unique(np.concatenate([O[k] for k in O]+[np.arange(n0,len(V))]));mp=np.full(len(V),-1);mp[u]=np.arange(len(u));Ix=[mp[O[f'i{k}']].astype(int) for k in range(3)]
P,N,U,Q,extra,isl,ism,X,Y,f=[z[u] for z in(P,N,U,Q,extra,isl,ism,X,Y,f)];K=np.full(len(P),29)
# ---- joints, moved along with the shape of this one
HL=dict(hips=(0,.05,-.01),spine=(0,.15,-.02),chest=(0,.28,-.03),neck=(0,.60,-.045),head=(0,.70,-.02),clavL=(.03,.545,-.02),uarmL=(.185,.545,-.045),farmL=(.300,.275,-.05),handL=(.398,.02,.0),fingL=(.425,-.065,.02),thighL=(.105,.02,-.01),shinL=(.155,-.44,-.005),footL=(.20,-.83,-.05))
J={k:np.array(v) for k,v in HL.items()};J.update({k[:-1]+'R':v*[-1,1,1] for k,v in list(J.items()) if k[-1]=='L'})
for k in J: # depth: middle of the flesh around it
    if k[:-1] in('farm','hand','fing','shin'):
        d=np.linalg.norm(Q[:,:2]-J[k][:2],axis=1);s=(d<.03)&~extra;J[k][2]=(Q[s,2].min()+Q[s,2].max())/2
J0={k:v.copy() for k,v in J.items()}
for k in J:
    d=np.linalg.norm(Q-J0[k],axis=1);w=np.exp(-(d/.07)**2)*~extra;J[k]=J0[k]+((P-Q)*w[:,None]).sum(0)/(w.sum()+1e-9)
# ---- weights on the common body
x,y,z=Q.T;ax=np.abs(x);W=np.zeros((len(P),nb+1)) # last: jaw
def join(a,b,c,wd,off=0):n=nz(nz(b-a)+nz(c-b));return ss(-wd,wd,(Q-b)@n-off)
sep=np.interp(y,[-.05,.1,.2,.3,.4,.5,.6],[.285,.262,.24,.216,.198,.182,.165]);ww=np.interp(y,[.25,.42,.60],[.006,.02,.045]);arm=ss(-ww,ww,ax-sep)*(y>-.2)*ss(.66,.60,y);arm=np.where((y<.05)&(y>-.3)&(ax>.3),1,arm)
le=ss(.04,-.04,y-(-.085+.5*np.minimum(ax,.2)))*(1-arm);le=np.where((y<-.2)&(arm<.5),1,le)
xl=x.copy()
rn=np.hypot(x*1.0,(z+.045+.05*np.clip(y-.60,0,.1))*.92);inn_=ss(.096,.076,rn);he=ss(.655,.70,y+.25*z)*np.where(y>.70,1,np.maximum(inn_,ss(.68,.70,y)));ne=ss(.575,.635,y)*(1-he)*inn_;
lab_=cv2.cvtColor(cv2.GaussianBlur(cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA),(0,0),2),cv2.COLOR_BGR2LAB).astype(float);px_=lambda c:lab_[np.clip((U[:,1]*1024).astype(int),0,1023),np.clip((U[:,0]*1024).astype(int),0,1023),c]
hs=np.median(np.stack([px_(c)[(y>.77)&(y<.80)&(ax<.05)&(z>.05)] for c in range(3)],1),0);dl=np.hypot(px_(1)-hs[1],px_(2)-hs[2])+.25*np.clip(hs[0]-px_(0)-35,0,99);haut=np.maximum(ss(17,9,dl),ss(.645,.665,y));he*=haut;ne=ne*haut
ch=ss(.20,.30,y);sp_=ss(.07,.16,y)*(1-ch);TT=(1-arm)*(1-le)
W[:,ID['head']]=TT*he;W[:,ID['neck']]=TT*ne;r=TT*(1-he-ne);W[:,ID['chest']]=r*ch;W[:,ID['spine']]=r*sp_;W[:,ID['hips']]=r*(1-ch-sp_)
for s in'LR':
    m=(x>0) if s=='L' else (x<=0);v=lambda n:J0[n+s]
    e=join(v('uarm'),v('farm'),v('hand'),.05);h=join(v('farm'),v('hand'),v('fing'),.025);g=join(v('hand'),v('fing'),v('fing')+v('fing')-v('hand'),.02);A=arm*m
    W[:,ID['uarm'+s]]=A*(1-e);W[:,ID['farm'+s]]=A*e*(1-h);W[:,ID['hand'+s]]=A*e*h*(1-g);W[:,ID['fing'+s]]=A*e*h*g
    k=join(v('thigh'),v('shin'),v('foot'),.06);ft=ss(.03,-.03,y-v('foot')[1]);l=le*m;W[:,ID['thigh'+s]]=l*(1-k);W[:,ID['shin'+s]]=l*k*(1-ft);W[:,ID['foot'+s]]=l*k*ft
if extra.any(): # the skirt of the coat hangs from the hips and follows the thighs a little
    yy=P[:,1];kk=ss(.02,-.35,yy)*.55;W[extra]=0;sl=ss(-.06,.06,P[:,0]);W[extra,ID['hips']]=(1-kk)[extra];W[extra,ID['thighL']]=(kk*sl)[extra];W[extra,ID['thighR']]=(kk*(1-sl))[extra]
# jaw
dn=np.where(isl|(ism&~isl&False),0,f);wj=np.where(isl|(~ism&(f>0)),1.,0.)*(z>-.02);wd=20.6+np.maximum(f,0)*1.35;wj*=np.clip(1-(np.abs(X-MX)/wd)**2,0,1)**.8*ss(46,30,f)*(~extra);W=W*(1-wj[:,None]);W[:,nb]=wj
W/=W.sum(1,keepdims=True)
# ---- bag behind the lips
def add(p,n,uv,w,k,tri):
    global P,N,U,W,K;o=len(P);P=np.r_[P,p];N=np.r_[N,n];U=np.r_[U,uv];W=np.r_[W,w];K=np.r_[K,np.full(len(p),k)];t=np.array(tri)+o
    for q in range(3):Ix[q]=np.r_[Ix[q].reshape(-1),t.ravel()]
up=np.where(ism&~isl&(np.abs(X-MX)<20.4))[0];lo=np.where(isl)[0];up=up[np.argsort(X[up])];lo=lo[np.argsort(X[lo])];g=np.linspace(-20.2,20.2,15)
def edge(i):return np.stack([np.interp(g+MX,X[i],P[i,c]) for c in range(3)],1),np.stack([np.interp(g+MX,X[i],W[i,nb]) for _ in(0,)],1)
eu,_=edge(up);el,wl=edge(lo);dp=np.sqrt(np.clip(1-(g/20.4)**2,0,1))[:,None];r1=lambda e,dy,dz:e+np.c_[0*g,dy*dp[:,0],-dz*dp[:,0]-.0006]
row=[r1(eu,.0012,.004),r1(eu,.006,.022),r1((eu+el)/2,0,.034),r1(el,-.008,.022),r1(el,-.0012,.004)];wr=[0*wl,0*wl,wl*.5,wl,wl];p=np.concatenate(row);wj_=np.concatenate(wr);w=np.zeros((len(p),nb+1));w[:,nb]=wj_[:,0];w[:,ID['head']]=1-wj_[:,0]
uv=np.concatenate([np.c_[g/40+.5,np.full(15,q/4)] for q in range(5)]);tri=[[q*15+i,q*15+i+1,(q+1)*15+i] for q in range(4) for i in range(14)]+[[q*15+i+1,(q+1)*15+i+1,(q+1)*15+i] for q in range(4) for i in range(14)];add(p,np.tile([0,0,1.],(len(p),1)),uv,w,30,tri)
# ---- lids: the skin around the eye once more, a hair in front, drawn only while he blinks
s=3;q=np.c_[(bx(Q))*s,(by(Q))*s,Q[:,2]].astype('f4');fz=Ix[0].reshape(-1,3);fz=fz[(K[fz]==29).all(1)];z_,o=rast(q[:],np.c_[U[:len(Q)],P[:len(Q)]].astype('f4'),fz.astype('i4'),700*s,260*s)
at=lambda x_,y_:np.array([cv2.remap(np.ascontiguousarray(o[...,c]),np.float32(x_)*s,np.float32(y_)*s,cv2.INTER_LINEAR).ravel() for c in range(o.shape[2])]).T
AU={'nico':(547,597,130)}.get(name,(547,597,130))
for cx in AU[:2]:
    gx,gy=np.meshgrid(np.linspace(-1,1,13),np.linspace(-1,1,9));gx,gy=gx.ravel(),gy.ravel();ex=cx+gx*13.5;hh=np.sqrt(np.clip(1.02-gx**2,0,1));ey=AU[2]+.4+gy*6.6*hh;c=at(ex,ey);cu=at(ex,118.5+0*ey+16*0+(gy+1)*1.4);cs=at(cx+gx*11,146+gy*2.2);p=c[:,2:]+[0,0,.0009];p[:,2]+=.0016*np.clip(1-gx**2-gy**2,0,1);w=np.zeros((len(p),nb+1));w[:,ID['head']]=1
    n=np.c_[gx*.35,-gy*.25,np.ones(len(p))];tri=[[r*13+i,(r+1)*13+i,r*13+i+1] for r in range(8) for i in range(12)]+[[r*13+i+1,(r+1)*13+i,(r+1)*13+i+1] for r in range(8) for i in range(12)];add(p,nz(n),cs[:,:2],w,31,tri)
# ---- onto the directions of the skeleton of the game
SC=.93;GW=np.c_[W[:,:nb],np.zeros(len(W))];GW[:,ID['head']]+=W[:,nb];JW=np.array([J[n] if n in J else [0,0,0] for n in BN]);P2,N2,h=umstellen(P,N,GW,J,SC,.24);pj=(np.array([0,.795,-.005])+(J['head']-J0['head']))*SC;hj=pj-J['head']*SC+h[ID['head']]
ll=lambda q:np.linalg.norm(q[ID['thighL']]-q[ID['shinL']])+np.linalg.norm(q[ID['shinL']]-q[ID['footL']]);sole=h[ID['footL'],1]-P2[(W[:,ID['footL']]>.5),1].min();ry=(ll(h)+sole)/(ll(GH)+.123)
# ---- pictures: skin mask in the third channel
uvq=np.c_[U[:len(Q)]*1024,Q[:,2]].astype('f4');fa=Ix[0].reshape(-1,3);fa=fa[(K[fa]==29).all(1)];_,ob=rast(uvq,Q.astype('f4'),fa.astype('i4'),1024,1024);t=cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA).astype(float);b_,g_,r_=t[...,0],t[...,1],t[...,2]
hell=cv2.cvtColor(np.clip(t,0,255).astype('u1'),cv2.COLOR_BGR2LAB).astype(float);sk=((hell[...,1]>133)&(hell[...,2]>130)&(hell[...,0]>70)).astype(float);oy=ob[...,1];oxx=np.abs(ob[...,0]);sk*=((oy>.56)&(oxx<.13))|((oxx>.36)&(oy<.07)&(oy>-.3));haar=oy>.86;sk=cv2.GaussianBlur(sk,(0,0),1.2)
m=np.dstack([np.full((1024,1024),255.),cv2.resize(R,(1024,1024),interpolation=cv2.INTER_AREA),sk*255]);G_=S+'game/mon/f_'+name
fl=lambda i:i # images are stored as the atlas is, v counted from above
cv2.imwrite(G_+'_a.jpg',T,[1,88]);cv2.imwrite(G_+'_n.jpg',cv2.resize(NR,(1024,1024),interpolation=cv2.INTER_AREA),[1,88]);cv2.imwrite(G_+'_m.jpg',np.clip(m,0,255).astype('u1'),[1,88])
j=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,j,1);w/=w.sum(1,keepdims=True);b=b'';am={};hh=[h[i] for i in range(nb)]+[hj,[0,0,0]];Uv=np.c_[U[:,0],1-U[:,1]];Uv[K==30]=U[K==30]
for k,v in dict(p=P2.astype('<f4'),n=N2.astype('<f4'),u=Uv.astype('<f4'),w=w.astype('<f4'),j=j.astype('u1'),k=K.astype('u1'),i=Ix[0].astype('<u4').ravel(),i1=Ix[1].astype('<u4').ravel(),i2=Ix[2].astype('<u4').ravel()).items():
    b+=b'\0'*(-len(b)%4);am[k]=[len(b),int(v.size)];b+=v.tobytes()
open(G_+'.bin','wb').write(b);json.dump(dict(b=[dict(n=n,p=p,h=[round(float(c),4) for c in q]) for n,p,q in zip(BN[:nb]+['jaw','gun'],PA[:nb]+[ID['head'],PA[nb]],hh)],a=am,nv=len(P),nt=len(Ix[0].ravel())//3,ry=round(float(ry),4)),open(G_+'.json','w'),separators=(',',':'))
np.savez(w0+'_b.npz',P=P2,N=N2,W=W,h=h,K=K,U=U);print(name,'fertig',len(b)/1e6,len(P),'ry',ry,'hoehe',P2[:,1].min(),P2[:,1].max(),'kiefer',hj,'sohle',sole)
