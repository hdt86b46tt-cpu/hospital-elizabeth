import numpy as np,cv2,xatlas,sys,json
sys.path.insert(0,'/tmp/claude-0/s/960392562722/scratchpad/nico');from b import rast
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
S='/tmp/claude-0/s/960392562722/scratchpad/nico/';T=2048;R=np.random.default_rng(4)
D=np.load(S+'hoch.npz');HV,HN,HI=D['V'],D['N'],D['I'];L=np.load(S+'lod0.npz');v,t=L['V'],L['I']
# face and hands keep more of the unwrapped picture: blow them up for the unwrap only
A=xatlas.Atlas();vv=v.copy();hd=v[:,1]>.62;vv[hd]=(vv[hd]-[0,.62,0])*1.9+[0,.62,0];A.add_mesh(vv.astype('f4'),t.astype('u4'));po=xatlas.PackOptions();po.resolution=T;po.padding=4;co=xatlas.ChartOptions();co.max_iterations=2;A.generate(co,po);vm,ti,uv=A[0]
V=v[vm];print('uv',V.shape,ti.shape,A.width,A.height,A.utilization)
tr=cKDTree(HV);_,q=tr.query(V);N=HN[q]
P=np.c_[uv*T-.5,np.zeros(len(uv))].astype('f4');z,o=rast(P,np.c_[V,N].astype('f4'),ti.astype('i4'),T,T);on=z>-1;p=o[on][:,:3];nl=o[on][:,3:6];nl/=np.linalg.norm(nl,axis=1,keepdims=True)+1e-9
d,qi=tr.query(p,k=4);w=1/(d+1e-5);nh=(HN[qi]*w[...,None]).sum(1);nh/=np.linalg.norm(nh,axis=1,keepdims=True)+1e-9
# cavity of the fine mesh
nb_=HI.ravel();s=np.zeros_like(HV);c=np.zeros(len(HV))
for a,b in((0,1),(1,2),(2,0)):
    for x,y in((a,b),(b,a)):
        for k in range(3):s[:,k]+=np.bincount(HI[:,x],HV[HI[:,y],k],len(HV)).astype('f4')
        c+=np.bincount(HI[:,x],minlength=len(HV))
cav=((HV-s/c[:,None])*HN).sum(1);E=np.concatenate([HI[:,:2],HI[:,1:]]);
for _ in range(3):cav=.5*cav+.5*(np.bincount(E[:,0],cav[E[:,1]],len(HV))+np.bincount(E[:,1],cav[E[:,0]],len(HV)))/np.maximum(np.bincount(E[:,0],minlength=len(HV))+np.bincount(E[:,1],minlength=len(HV)),1)
cav/=np.std(cav);cv=np.clip((cav[qi]*w).sum(1)/w.sum(1),-2.5,2.5)
a=np.load(S+'affin.npy');im=cv2.imread(S+'../neu/61d9/image.0.png').astype('f4');M=cv2.imread(S+'maske.png',0)>0;h,W=M.shape
X=p[:,0]*a[0]+a[2];Y=a[3]-p[:,1]*a[1];cx=a[2];ZB=np.load(S+'vorn.npz')['z'];SM=ZB>-1e8
# limb by limb onto the photo: below the crotch and for the sleeves the outline of the mesh onto the outline of the picture
def runs(r):
    e=np.flatnonzero(np.diff(np.r_[0,r.astype(int),0]));g=[(e[i],e[i+1]-1) for i in range(0,len(e),2) if e[i+1]-e[i]>14];return g
YM=np.arange(h,dtype=float);bm=np.where(SM.any(1))[0].max();bi=np.where(M.any(1))[0].max();y0=1200;ym=lambda y:np.where(y>y0,y0+(y-y0)*(bi-3-y0)/(bm-y0),y)
tab={};
for y in range(20,bm+1):
    g=runs(SM[y]);k=runs(M[int(min(h-1,ym(np.array(y))))]);n=len(g)
    if len(k)==n and n in(1,2,3) and (y<755):tab[y]=(g,k)
    elif y>=840:
        g=runs(SM[y,400:750]);k=runs(M[int(min(h-1,ym(np.array(y))))][400:750])
        if y>1000:g=runs(SM[y]);k=runs(M[int(min(h-1,ym(np.array(y))))]);tab[y]=(g,k) if len(g)==len(k)==2 else tab.get(y-1)
        elif len(g)==len(k)==2:tab[y]=([(p_+400,q_+400) for p_,q_ in g],[(p_+400,q_+400) for p_,q_ in k])
ks=np.array(sorted(k for k in tab if tab[k]));X2=X.copy();Y2=ym(Y);yi=np.clip(np.round(Y).astype(int),0,h-1)
G0=np.full((h,3,4),np.nan)
for y in ks:
    g,k=tab[y]
    for i,(u,b) in enumerate(zip(g,k)):G0[y,i]=(*u,*b)
for i in range(3): # smooth from row to row
    for seg in(slice(0,755),slice(840,h)):
        for c_ in(2,3):
            r=G0[seg,i,c_]-G0[seg,i,c_-2];ok=~np.isnan(r)
            if ok.sum()>9:
                f=np.interp(np.arange(len(r)),np.flatnonzero(ok),r[ok]);G0[seg,i,c_]=np.where(ok,G0[seg,i,c_-2]+gaussian_filter(f,5),np.nan)
hand=(Y>742)&(np.abs(X-cx)>225)&(Y<905)
for i in range(3):
    g=G0[yi,i];ok=~np.isnan(g[:,0])&(X>=g[:,0]-2)&(X<=g[:,1]+2)&~hand
    f=np.clip((X-g[:,0])/(g[:,1]-g[:,0]+1e-6),0,1);X2=np.where(ok,g[:,2]+f*(g[:,3]-g[:,2]),X2)
for sg,m3,p3 in((-1,[[275,745],[235,880],[288,818]],[[275,745],[290,872],[312,822]]),(1,[[875,745],[912,880],[865,815]],[[875,745],[865,870],[840,820]])):
    Q=cv2.getAffineTransform(np.array(m3,'f4'),np.array(p3,'f4'));e=hand&(np.sign(X-cx)==sg);X2[e],Y2[e]=(np.c_[X[e],Y[e],np.ones(e.sum())]@Q.T).T
ed=cv2.erode(M.astype('u1'),np.ones((5,5)));dist=cv2.distanceTransform(M.astype('u1'),cv2.DIST_L2,5)
# grey rim of the backdrop: colours grow outwards from a few pixels inside
core=(dist>4);_,lab=cv2.distanceTransformWithLabels((~core).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(core);lut=np.zeros(lab.max()+1,int);lut[lab[core]]=np.arange(len(yy));k=lut[lab];im2=np.where(core[...,None],im,im[yy[k],xx[k]])
def smp(I,x,y):
    n=len(x);m=-n%1024;g=lambda q:np.pad(q.astype('f4'),(0,m),mode='edge').reshape(-1,1024);r=cv2.remap(I,g(x),g(y),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return r.reshape(-1,*r.shape[2:])[:n]
front=smp(im2,X2,Y2);zs=smp(ZB.astype('f4'),X,Y);vis=(p[:,2]>zs-.012)
wf=np.clip((nl[:,2]-.12)/.33,0,1)*vis;wf=wf*wf*(3-2*wf)
# ---- what the photo does not show
def noise(box,n=1024):
    x0,y0_,x1,y1=box;pt=im2[y0_:y1,x0:x1];m=pt.reshape(-1,3).mean(0);r=pt-gaussian_filter(pt,(9,9,0));g=r.mean(2);g=g-g.mean();wi=np.outer(np.hanning(g.shape[0]),np.hanning(g.shape[1]));F=np.abs(np.fft.fft2(g*wi,(n,n)));x=np.fft.ifft2(np.fft.fft2(R.standard_normal((n,n)))*F).real;return m,(x/x.std()*g.std()).astype('f4')
u3=np.where(np.abs(nl[:,0])>np.abs(nl[:,2]),p[:,2],p[:,0])*a[0]
def cloth(box,am,var=.10):
    m,x=noise(box);t=smp(np.tile(x,(1,1)),np.mod(u3+3000,1023),np.mod(Y,1023));big=.5*np.sin(p[:,1]*31+p[:,0]*17)+.5*np.sin(p[:,2]*43-p[:,1]*13+1);return m*(1+am*cv[:,None]*.11)*(1+var*.5*big[:,None])+t[:,None]
jacke=cloth((432,505,505,570),1.0);hose_box=(470,900,560,1040)
m_haut=im2[195:225,560:590].reshape(-1,3).mean(0);m_haar=np.median(im2[34:70,545:640].reshape(-1,3),0)
haar=m_haar*np.clip(.80+.30*cv,.30,1.5)[:,None];haut=m_haut*(1+.05*cv[:,None]);handf=im2[765:800,265:285].reshape(-1,3).mean(0)*(1+.07*cv[:,None])
# sides and back of the legs and boots: the same row of the photo, moved inwards; the back takes the front picture
Xs=X2.copy();sd=(np.abs(nl[:,2])<.5);
back=smp(im2,X2,Y2)
g=np.where((X<cx)[:,None],G0[yi,0],G0[yi,1]);ok=~np.isnan(g[:,0])&(Y>840);mid=(g[:,2]+g[:,3])/2;hw=(g[:,3]-g[:,2])*.36;zc=np.where(ok,p[:,2],0);zz=(p[:,2]-.0)*a[0];Xside=np.where(ok,mid+hw*np.sin(zz/np.maximum(hw,1)*.8),X2);side=smp(im2,Xside,Y2);ws=np.clip((.62-np.abs(nl[:,2]))/.35,0,1)[:,None];bein=back*(1-ws)+side*ws
hos,xn=noise((470,900,560,1040));up=(Y>705)&(Y<=845);hose=cloth((455,770,520,850),.8)
y3=p[:,1]
rest=np.where((Y<738)[:,None]|((np.abs(X-cx)>195)&(Y<745))[:,None],jacke,np.where((Y<860)[:,None],hose,bein));f=np.clip((Y-845)/50,0,1)[:,None];rest=np.where(((Y>=738)&(Y<960))[:,None]&~hand[:,None],hose*(1-f)+bein*f,rest)
rest=np.where(hand[:,None],handf,rest)
kopf=(Y<225)&(np.abs(X-cx)<95)
# head: hair above and behind, skin on the neck and the ears
hy=np.where(p[:,2]>p[kopf][:,2].mean()+.02,95,168);hair=kopf&(Y<hy);jk=(Y>186)&(p[:,2]<p[kopf][:,2].mean()+.01)
rest=np.where((kopf&~hair)[:,None],haut,rest);kr=np.clip((Y-192)/10,0,1)[:,None];rest=np.where((kopf&jk)[:,None],haut*(1-kr)+jacke*kr,rest);hb=np.clip((hy-Y)/14,0,1)[:,None];rest=np.where(hair[:,None],haar*hb+haut*(1-hb),rest)
C=front*wf[:,None]+rest*(1-wf[:,None])
ro=np.full(len(p),215.);ro[kopf]=150;ro[hair]=165;ro[hand]=150;ro[(Y>1330)]=165;ro[(Y>=738)&(Y<=1330)&~hand]=225
# tangent frame like the shader makes it: from the picture coordinates
def tang():
    e1=V[ti[:,1]]-V[ti[:,0]];e2=V[ti[:,2]]-V[ti[:,0]];d1=uv[ti[:,1]]-uv[ti[:,0]];d2=uv[ti[:,2]]-uv[ti[:,0]];d1=d1*[1,-1];d2=d2*[1,-1];de=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];de=np.where(np.abs(de)<1e-14,1e-14,de)[:,None];Tt=(e1*d2[:,1:]-e2*d1[:,1:])/de;Bt=(e2*d1[:,:1]-e1*d2[:,:1])/de;TT=np.zeros_like(V);BB=np.zeros_like(V)
    for k in range(3):np.add.at(TT,ti[:,k],Tt);np.add.at(BB,ti[:,k],Bt)
    return TT,BB
TT,BB=tang();_,tb=rast(P,np.c_[TT,BB].astype('f4'),ti.astype('i4'),T,T);tt=tb[on];tx=tt[:,:3]-nl*(tt[:,:3]*nl).sum(1)[:,None];tx/=np.linalg.norm(tx,axis=1,keepdims=True)+1e-9;by=np.cross(nl,tx);by*=np.sign((by*tt[:,3:]).sum(1))[:,None]
nt=np.stack([(nh*tx).sum(1),(nh*by).sum(1),np.clip((nh*nl).sum(1),.2,1)],1);nt/=np.linalg.norm(nt,axis=1,keepdims=True)
def fill(vals,bg):
    I=np.zeros((T,T,3),'f4');I[on]=vals;_,lb=cv2.distanceTransformWithLabels((~on).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(on);lu=np.zeros(lb.max()+1,int);lu[lb[on]]=np.arange(len(yy));k=lu[lb];return I[yy[k],xx[k]]
cv2.imwrite(S+'nico_a.png',np.clip(fill(C,0),0,255).astype('u1'));cv2.imwrite(S+'nico_n.png',np.clip(fill((nt*127.5+127.5)[:,::-1],0),0,255).astype('u1'));cv2.imwrite(S+'nico_r.png',np.clip(fill(np.repeat(ro[:,None],3,1),0),0,255).astype('u1'))
np.savez(S+'nico_uv.npz',V=V,N=N,UV=uv,I=ti,WF=0)
# control pictures from four sides
tex=cv2.imread(S+'nico_a.png').astype('f4');out=[]
for ang in(0,50,120,180,235,310):
    b=np.radians(ang);Rm=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Vr=V@Rm.T;Nr=N@Rm.T;Hh=1000;Pp=np.c_[(Vr[:,0]*.5)*Hh+260,(.5-Vr[:,1]*.5)*Hh,Vr[:,2]].astype('f4');zz_,oo=rast(Pp,np.c_[uv*T,Nr].astype('f4'),ti.astype('i4'),520,Hh);c_=cv2.remap(tex,oo[...,0],oo[...,1],cv2.INTER_LINEAR)*(.55+.5*np.clip(oo[...,4]*.8+oo[...,3]*.3,0,1))[...,None];c_[zz_<-1e8]=60;out.append(c_)
cv2.imwrite(S+'rund.jpg',np.clip(np.hstack(out),0,255))
