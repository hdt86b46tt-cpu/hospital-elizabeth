# once for all: which point of the body lies under which pixel, both photos pulled onto the body, body as a solid
import numpy as np,cv2,sys
sys.path.insert(0,'/tmp/claude-0/s/960392562722/scratchpad/nico');from b import rast
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter,gaussian_filter1d,binary_fill_holes,distance_transform_edt
S='/tmp/claude-0/s/960392562722/scratchpad/nico/';T=2048
D=np.load(S+'hoch.npz');HV,HN,HI=D['V'],D['N'],D['I'];L=np.load(S+'nico_uv.npz');V,N,uv,ti=L['V'],L['N'],L['UV'],L['I'];a=np.load(S+'affin.npy')
_,o=rast(np.c_[uv*T-.5,np.zeros(len(uv))].astype('f4'),np.c_[V,N].astype('f4'),ti.astype('i4'),T,T);on=np.abs(o).sum(2)>0;p=o[on][:,:3];nl=o[on][:,3:6];nl/=np.linalg.norm(nl,axis=1,keepdims=True)+1e-9
tr=cKDTree(HV);d,qi=tr.query(p,k=4,workers=4);w=1/(d+1e-5);nh=(HN[qi]*w[...,None]).sum(1);nh/=np.linalg.norm(nh,axis=1,keepdims=True)+1e-9
s=np.zeros_like(HV);c=np.zeros(len(HV))
for x,y in((0,1),(1,0),(1,2),(2,1),(2,0),(0,2)):
    for k in range(3):s[:,k]+=np.bincount(HI[:,x],HV[HI[:,y],k],len(HV)).astype('f4')
    c+=np.bincount(HI[:,x],minlength=len(HV))
cav=((HV-s/c[:,None])*HN).sum(1);E=np.concatenate([HI[:,:2],HI[:,1:]]);E=np.concatenate([E,E[:,::-1]]);ct=np.maximum(np.bincount(E[:,0],minlength=len(HV)),1)
def sm(q,n):
    for _ in range(n):q=.5*q+.5*np.bincount(E[:,0],q[E[:,1]],len(HV))/ct
    return q
c1=sm(cav,3);c2=sm(cav,40);c1/=c1.std();c2/=c2.std();sv=lambda q:(q[qi]*w).sum(1)/w.sum(1)
zb=np.load(S+'vorn.npz')['z'];SM=zb>-1e8;h,W=SM.shape;bm=1480
def runs(r):
    e=np.flatnonzero(np.diff(np.r_[0,r.astype(int),0]));return [(e[i],e[i+1]-1) for i in range(0,len(e),2) if e[i+1]-e[i]>14]
# rows and columns of a photo for every pixel of the body picture
def zieh(im,M,rows,hands,kopf):
    ym=lambda y:np.interp(y,rows[0],rows[1]);yy,xx=np.mgrid[0:h,0:W].astype(float);mx=xx.copy();my=np.repeat(ym(np.arange(h))[:,None],W,1)
    G=np.full((h,3,4),np.nan)
    for y in range(225,h):
        g=runs(SM[min(y,bm)]);k=runs(M[int(min(h-1,ym(min(y,bm))))])
        if y>=755:g=[q for q in g if 330<(q[0]+q[1])/2<820];k=[q for q in k if 330<(q[0]+q[1])/2<820]
        if y>=840:
            if len(g)==len(k)==2:G[y,:2]=[(*u,*b) for u,b in zip(g,k)]
        elif y>=755:
            if g and k:G[y,0]=(g[0][0],g[-1][1],k[0][0],k[-1][1])
        elif len(g)==len(k) and len(g) in(1,3):G[y,:len(g)]=[(*u,*b) for u,b in zip(g,k)]
        elif len(g)==1 and len(k)==3 or len(g)==3 and len(k)==1:G[y,0]=(g[0][0],g[-1][1],k[0][0],k[-1][1])
    for seg in((225,470),(470,755),(755,840),(840,h)):
        for i in range(3):
            q=G[seg[0]:seg[1],i];ok=~np.isnan(q[:,0]);
            if ok.sum()<8:continue
            r=np.arange(len(q));f=[gaussian_filter1d(np.interp(r,r[ok],q[ok,c_]-(q[ok,c_-2] if c_>1 else 0)),4 if c_>1 else 0.01) for c_ in range(4)]
            g0,g1=f[0],f[1];lo,hi=g0-6,g1+6
            for j in range(len(q)):
                y=seg[0]+j;x=np.arange(max(0,int(lo[j])),min(W,int(hi[j])+1));t=np.clip((x-g0[j])/(g1[j]-g0[j]),0,1);mx[y,x]=g0[j]+f[2][j]+t*(g1[j]+f[3][j]-g0[j]-f[2][j])
    for sg,m3 in((-1,[[275,745],[235,880],[288,818]]),(1,[[875,745],[912,880],[865,815]])):
        Q=cv2.getAffineTransform(np.array(m3,'f4'),np.array(hands[sg],'f4'));e=(yy>746)&(yy<905)&(np.sign(xx-575)==sg)&(np.abs(xx-575)>225);mx[e],my[e]=(np.c_[xx[e],yy[e],np.ones(e.sum())]@Q.T).T
    if kopf is None:kx,ky=xx,yy
    else:
        g=np.stack(np.meshgrid(np.arange(440,712,4),np.arange(0,300,4)),-1).reshape(-1,2).astype(float);r=RBFInterpolator(*kopf,kernel='thin_plate_spline')(g).reshape(75,68,2).astype('f4');kx,ky=xx.copy(),yy.copy();q=cv2.resize(r,(68*4,300),interpolation=cv2.INTER_CUBIC);kx[0:300,440:712]=q[...,0];ky[0:300,440:712]=q[...,1]
    f=np.clip((yy-218)/34,0,1);f=f*f*(3-2*f);mx=kx*(1-f)+mx*f;my=ky*(1-f)+my*f
    core=cv2.distanceTransform(M.astype('u1'),cv2.DIST_L2,5)>3.2;_,lab=cv2.distanceTransformWithLabels((~core).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);y_,x_=np.where(core);lut=np.zeros(lab.max()+1,int);lut[lab[core]]=np.arange(len(y_));k=lut[lab];i2=np.where(core[...,None],im,im[y_[k],x_[k]]).astype('f4')
    return cv2.remap(i2,mx.astype('f4'),my.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
n_=lambda l:np.array(l,float)/5+[475,10];t_=lambda l:np.array(l,float)/5+[464,5]
LN=n_([(360,600),(610,600),(300,600),(680,605),(420,605),(550,600),(260,560),(340,540),(420,560),(530,555),(620,535),(705,565),(490,735),(440,765),(530,765),(415,760),(560,760),(487,610),(380,877),(590,877),(487,845),(487,925),(487,877),(487,1085),(215,800),(230,900),(300,1000),(390,1065),(580,1065),(680,1000),(745,900),(755,800),(135,590),(840,590),(200,800),(770,800),(200,600),(765,600),(250,400),(487,330),(735,400),(487,60),(120,400),(858,400),(238,1000),(735,1000),(300,130),(690,130)])
LT=t_([(370,562),(627,550),(300,565),(700,565),(425,575),(570,555),(255,530),(330,475),(450,490),(535,495),(640,465),(735,515),(508,680),(458,715),(535,712),(430,700),(570,700),(505,570),(393,848),(612,840),(507,795),(505,892),(505,835),(510,1080),(220,780),(250,900),(330,1010),(410,1060),(600,1060),(690,1010),(760,900),(785,780),(150,590),(850,570),(200,810),(805,795),(205,600),(790,600),(250,380),(505,285),(735,350),(465,55),(165,400),(815,400),(255,1000),(755,1000),(270,140),(680,130)])
rd=lambda f:cv2.imread(S+f)
IN=zieh(rd('../neu/61d9/image.0.png'),binary_fill_holes(rd('maske.png')[...,0]>0),([0,1200,bm,h],[0,1200,1494,1510]),{-1:[[275,745],[290,872],[312,822]],1:[[875,745],[865,870],[840,820]]},None)
IT=zieh(rd('../neu/557c/image.0.png'),rd('maske_t.png')[...,0]>0,([0,225,300,730,748,829,1000,1344,bm,h],[0,232,292,718,735,831,1000,1388,1497,1510]),{-1:[[270,738],[284,868],[306,824]],1:[[866,736],[854,868],[830,822]]},(LN,LT))
cv2.imwrite(S+'gz.jpg',np.hstack([np.where(SM[...,None],i,90) for i in(IN,IT)]))
np.savez(S+'vor.npz',on=on,p=p,nl=nl,nh=nh,c1=sv(c1),c2=sv(c2),IN=IN,IT=IT,LN=LN,LT=LT)
