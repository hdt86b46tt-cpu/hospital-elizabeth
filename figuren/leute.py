import numpy as np,cv2,sys,os
sys.path.insert(0,'/tmp/claude-0/s/960392562722/scratchpad/nico');from b import rast
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as edt,binary_fill_holes,map_coordinates,binary_closing
from scipy.spatial import ConvexHull,cKDTree
from matplotlib.path import Path
S='/tmp/claude-0/s/960392562722/scratchpad/nico/';T=2048;R=np.random.default_rng(4)
L=np.load(S+'nico_uv.npz');V0,N0,uv,ti=L['V'],L['N'],L['UV'],L['I'];Z=np.load(S+'vor.npz');on,p,nl,nh,c1,c2,IN,IT,LN,LT=[Z[k] for k in('on','p','nl','nh','c1','c2','IN','IT','LN','LT')];a=np.load(S+'affin.npy');zb=np.load(S+'vorn.npz')['z'];h,W=zb.shape;cx=575.
px=lambda q:(q[:,0]*a[0]+a[2],a[3]-q[:,1]*a[1]);X,Y=px(p);VX,VY=px(V0);c1=np.clip(c1,-3,3);c2=np.clip(c2,-3,3)
AGf=lambda y:np.interp(y,[270,470,500,600,700],[172,158,157,178,212])
ss=lambda x,a_,b_:(lambda t:t*t*(3-2*t))(np.clip((x-a_)/(b_-a_),0,1))
def smp(I,x,y):
    n=len(x);m=-n%1024;g=lambda q:np.pad(q.astype('f4'),(0,m),mode='edge').reshape(-1,1024);r=cv2.remap(I.astype('f4'),g(x),g(y),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return r.reshape(-1,*r.shape[2:])[:n]
gy,gx=np.mgrid[0:h,0:W];XY=np.stack([gx.ravel(),gy.ravel()],1)
def poly(P,f=2):
    m=np.zeros((h*4,W*4),'u1');cv2.fillPoly(m,[np.round(np.array(P)*4).astype(int)],255);return G(cv2.resize(m,(W,h),interpolation=cv2.INTER_AREA).astype('f4')/255,f)
def linie(P,w,f=1.2):
    m=np.zeros((h*4,W*4),'u1');cv2.polylines(m,[np.round(np.array(P)*4).astype(int)],False,255,int(w*4));return G(cv2.resize(m,(W,h),interpolation=cv2.INTER_AREA).astype('f4')/255,f)
def fuell(c,f=2,p_=1):return poly([(c[0]+c[2]*np.cos(t),c[1]+c[3]*np.sin(t)) for t in np.linspace(0,6.283,40)],f)*p_
lab=lambda i:cv2.cvtColor((np.clip(i,0,255)/255).astype('f4').reshape(-1,1,3) if i.ndim==2 else (np.clip(i,0,255)/255).astype('f4'),cv2.COLOR_BGR2LAB).reshape(i.shape)
bgr=lambda i:cv2.cvtColor(i.astype('f4').reshape(-1,1,3) if i.ndim==2 else i.astype('f4'),cv2.COLOR_LAB2BGR).reshape(i.shape)*255
# ---- where is what on the photos, both already pulled onto the body
HAARL=[(498,150),(512,132),(517,112),(521,95),(533,84),(550,79),(566,76),(585,74),(603,75),(615,85),(624,105),(629,128),(640,140),(700,150),(700,0),(440,0),(440,150)]
M_haar=poly(HAARL,3)*(1-ss(gy,114,122)*ss(np.abs(gx-572),57,61));M_hemd=poly([(512,262),(520,300),(531,360),(528,440),(518,520),(511,580),(503,640),(494,728),(560,735),(640,731),(637,690),(631,640),(625,540),(622,440),(626,360),(636,262),(615,284),(590,293),(560,293),(535,284)],1.3)
M_bart=poly([(508,150),(521,158),(531,174),(540,168),(549,163),(560,161),(585,161),(596,163),(607,168),(614,174),(624,158),(637,150),(634,200),(612,226),(590,236),(556,236),(530,222),(512,196)],3)*(1-fuell((572,187.5,20.5,6.6),.9))
M_schnauz=poly([(545,180),(549,167),(560,163),(585,163),(596,167),(602,180),(590,176),(572,173),(556,176)],1.8)*(1-fuell((572,185,22,8),1.5))
B_l=[(526,122),(535,118),(545,117),(556,121),(562,124)];B_r=[(580,123),(590,118),(600,116),(610,119),(617,124)];M_brau=np.clip(linie(B_l,9,1.6)+linie(B_r,9,1.6),0,1);M_iris=np.clip(fuell((547,130,5.2,4.2),.9)+fuell((597,130,5.2,4.2),.9),0,1);M_lipp=fuell((572,185,23,9),2)
M_kopf=(1-ss(gy,206,236))
haut_n=np.median(IN[135:158,525:540].reshape(-1,3),0);haut_t=np.median(IT[135:158,525:540].reshape(-1,3),0)
def spek(I,x0,y0,x1,y1,s,n=1024):
    pt=I[y0:y1,x0:x1];r=(pt-G(pt,(s,s,0))).mean(2);r-=r.mean();wi=np.outer(np.hanning(r.shape[0]),np.hanning(r.shape[1]));F=np.abs(np.fft.fft2(r*wi,(n,n)));x=np.fft.ifft2(np.fft.fft2(R.standard_normal((n,n)))*F).real;return np.tile((x/x.std()).astype('f4'),(2,2))
STOFF=spek(IN,432,505,505,570,3);JEANS=spek(IN,440,900,545,1040,4);HAUT=(lambda q:np.tile((q/q.std()).astype('f4'),(2,2)))(G(R.standard_normal((1024,1024)),.9,mode='wrap'))
def fold(I,x0,y0,x1,y1):
    q=I[y0:y1,x0:x1];g=lab(q)[...,0];g=g-G(g,40);return g
# coordinates on the cloth: around the body and up it; along the sleeve on the arm
def tuch(X_,Y_,z_):
    global arm,al,aq,zc,wink,U,VV
    arm=(np.abs(X-cx)>AGf(Y))&(Y>270)&(Y<752);ca,sa=np.cos(.30),np.sin(.30);ux,uy=np.abs(X_-cx)-170,Y_-300;al=ux*sa+uy*ca;aq=ux*ca-uy*sa;zc=(z_+.03)*a[0];wink=np.arctan2(X_-cx,(z_+.02)*a[0]*1.25);U=np.where(arm,np.arctan2(aq-10,zc)*48,wink*165);VV=np.where(arm,al,Y_)
tuch(X,Y,p[:,2])
tn=lambda I,s=1:smp(I,np.mod(U*s,1024),np.mod(VV*s+4096,1024))
# ---- the body as a solid, without the collar and with the front shut
cs=.008;lo=np.array([-.62,.30,-.26]);dim=(156,90,70)
def koerper():
    D=np.load(S+'hoch.npz')['V'];q=((D-lo)/cs).round().astype(int);ok=((q>=0)&(q<dim)).all(1);g=np.zeros(dim,bool);g[tuple(q[ok].T)]=1;g=binary_closing(g,iterations=1);g[:,0]=binary_fill_holes(g[:,0])
    for i in range(dim[1]):g[:,i]=binary_fill_holes(g[:,i])
    return g
def feld(zu,kragen):
    g=koerper();c=np.stack(np.meshgrid(*[np.arange(n)*cs+l for n,l in zip(dim,lo)],indexing='ij'),-1);x=np.abs(c[...,0]*a[0]+a[2]-cx);y=a[3]-c[...,1]*a[1];z=c[...,2]
    if zu:
        for i in range(dim[1]):
            yy=y[0,i,0]
            if 292<yy<752:
                m=g[:,i]&(x[:,i]<172);u=np.argwhere(m)
                if len(u)<20:continue
                f=np.argwhere(x[:,i]<172);H=ConvexHull(u);ins=(f@H.equations[:,:2].T+H.equations[:,2]<=1e-6).all(1);ins&=c[f[:,0],i,f[:,1],2]>-.02;g[f[ins][:,0],i,f[ins][:,1]]=1
    if not kragen:
        t=np.clip((y-170)/115,0,1.2);zm=-.005-.05*t;hals=(c[...,0]**2/.0052+(z-zm)**2/.0060)<1;g&=(y>228+np.clip(x-50,0,None)*.52+np.clip(-.06-z,0,1)*160)|hals|(y<178);g|=hals&(y>176)&(y<330)
        # collar on the chest
        fz=np.interp(y,[262,300,330,370],[.022,.066,.088,.5]);g&=~((y>240)&(y<372)&(z>fz+.004+.16*0)&(x<150))
    g[:,:2]=g[:,2:3];d=np.where(g,-(edt(g)-.5),edt(~g)-.5);return G(d,1.5)*cs
def ziehe(P,F,w,n=14):
    g=np.gradient(F,cs);Q=P.copy()
    for _ in range(n):
        t=((Q-lo)/cs).T;d=map_coordinates(F,t,order=1,mode='nearest');v=np.stack([map_coordinates(k,t,order=1,mode='nearest') for k in g],1);v/=np.linalg.norm(v,axis=1,keepdims=True)+1e-6;Q-=v*np.clip(d,-.02,.02)[:,None]*.8
    return P+(Q-P)*w[:,None]
def aufP(Q):
    _,o_=rast(np.c_[uv*T-.5,np.zeros(len(uv))].astype('f4'),Q.astype('f4'),ti.astype('i4'),T,T);return o_[on]
X0,Y0,p0,nl0=X,Y,p,nl
# welded corners, so that seams of the picture do not show
_,wi=np.unique(np.round(V0,6),axis=0,return_inverse=True);wi=wi.ravel()
def nrm(P,ti=ti,v=1):
    f=np.cross(P[ti[:,1]]-P[ti[:,0]],P[ti[:,2]]-P[ti[:,0]])*v;n=np.zeros((wi.max()+1,3))
    for k in range(3):np.add.at(n,wi[ti[:,k]],f)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;return n[wi]
def glatt(P,w,n):
    E=np.concatenate([ti[:,:2],ti[:,1:],ti[:,::2]]);E=wi[np.concatenate([E,E[:,::-1]])];m=wi.max()+1;c=np.maximum(np.bincount(E[:,0],minlength=m),1);q=np.zeros((m,3));q[wi]=P;ww=np.zeros(m);ww[wi]=w
    for i in range(n):
        s=np.stack([np.bincount(E[:,0],q[E[:,1],k],m) for k in range(3)],1)/c[:,None];q+=(s-q)*(ww*(.5 if i%2==0 else -.52))[:,None] if n>9 else (s-q)*(ww*.6)[:,None]
    return q[wi]
def baue(name,o):
    global X,Y,p,nl
    X,Y,p,nl=X0,Y0,p0,nl0;tuch(X,Y,p[:,2]);weg=None
    fa=o['fa'];kopf=lambda m,k=1:(m*k)[...,None]
    # ---- face
    hs=haut_n*(1-fa)+haut_t*fa;au,mu_=o.get('teile',(fa,fa));w_=(au+(mu_-au)*ss(gy,150,164))*np.ones((h,W));w_=w_*(1-ss(gy,216,232)*(o['oben']!='pulli'));w_=np.where(gy>232,float(o['oben']=='pulli'),w_);w_=w_*(1-M_haar)+M_haar*o.get('haarvon',0.);I=(IN*hs/haut_n)*(1-w_[...,None])+(IT*hs/haut_t)*w_[...,None];kn_=(M_kopf[...,None]);I=I+.35*(I-G(I,(1.1,1.1,0)))*kn_
    tl=lab(I);ez=LN+(LT-LN)*fa
    if 'bart' in o:
        # shave: colour of the cheek, a little darker down the jaw, pores
        d=(hs*1.03)[None,None]*(1-.16*ss(gy,205,232)-.10*np.clip(np.abs(gx-572)/62,0,1)**3)[...,None];d=d*(1+.030*np.tile(HAUT,(2,1))[:h,:W])[...,None];nf=np.exp(-((gx-572)/10.)**2-((gy-197)/3.)**2)*.13+np.exp(-((gx-572)/5.)**2-((gy-170)/6.)**2)*.07;d*=(1-nf)[...,None];rm=np.clip(M_bart*1.3,0,1);I=I*(1-kopf(rm))+d*kopf(rm)
        k,far,wo=o['bart']
        if k:
            r=np.clip(lab(IT)[...,0]/lab(haut_t[None])[0,0],.06,1.05);m=(M_bart if wo=='voll' else M_schnauz);r=1-(1-r)*k;t=np.array(far,float);w_=np.clip((1-r)*2.1,0,1)*m;w_=np.clip(w_*.97+(1-w_)*np.clip(m*1.25-.25,0,1)*(.52*k if wo=='voll' else .80),0,1);w_=G(w_,.5);st=np.tile(spek(IT,545,212,600,232,2),(1,1))[:h,:W]*.10
            I=I*(1-w_[...,None])+(t[None,None]*(1+st*2.)[...,None]*(.66+.4*r)[...,None])*w_[...,None]
    q=lab(I)
    if 'braue' in o:
        c=lab(np.array([o['braue']],float))[0];w_=M_brau*np.clip((lab(hs[None])[0,0]-q[...,0])/22,0,1);q=q*(1-w_[...,None])+np.dstack([q[...,0]*.35+c[0]*.65,np.full((h,W),c[1]),np.full((h,W),c[2])])*w_[...,None]
    if 'iris' in o:c=lab(np.array([o['iris']],float))[0];m_=M_iris*.8;q[...,1]+=(c[1]*.55-q[...,1])*m_;q[...,2]+=(c[2]*.55-q[...,2])*m_
    hm=M_haar*np.clip(1.25-np.clip((q[...,0]-lab(hs[None])[0,0]+6)/14,0,1)*0,0,1)
    ha=o['haar'];hc=lab(np.array([ha],float))[0];hl=q[...,0];mu=np.average(hl[25:75],weights=hm[25:75]+1e-6);kl=o.get('hk',1)
    if not o.get('glatze') and not o.get('echt'):q=q*(1-hm[...,None])+np.dstack([np.clip(hc[0]+(hl-mu)*kl*max(.35,hc[0]/mu)**.7,3,97),hc[1]+(q[...,1]-q[25:75,520:630,1].mean())*.3,hc[2]+(q[...,2]-q[25:75,520:630,2].mean())*.3])*hm[...,None]
    I=np.clip(bgr(q),0,255)
    alt=o.get('alt',0)
    if alt:
        f=np.zeros((h,W))
        for P,w_,s in([(553,166),(545,175),(541,185),(543,194)],2.2,.30),([(592,166),(600,175),(604,185),(602,194)],2.2,.30),([(534,139),(543,143),(553,142),(558,138)],1.8,.26),([(587,138),(592,142),(602,143),(611,139)],1.8,.26),([(536,101),(555,98),(575,100),(594,97),(611,101)],1.4,.17),([(540,93),(560,90),(582,92),(607,91)],1.4,.15),([(538,109),(556,107),(573,109),(592,107),(609,109)],1.4,.13),([(523,133),(516,137)],1.2,.2),([(523,130),(515,129)],1.2,.2),([(621,133),(628,137)],1.2,.2),([(621,130),(629,129)],1.2,.2),([(568,118),(567,126)],1.3,.22),([(576,118),(577,126)],1.3,.22),([(533,152),(538,166),(536,180)],2,.12),([(611,152),(607,166),(609,180)],2,.12):
            l=linie(P,w_,1.0);f+=l*s-np.roll(l,3,0)*s*.45
        I=I*np.clip(1-f*alt,.4,1.3)[...,None];fl=G(R.standard_normal((h,W)),2.2);I*=(1+.022*alt*fl/fl.std()*M_kopf)[...,None]
    if o.get('ring'):I=I*(1-kopf(np.clip(fuell((547,139,13,5),3)+fuell((597,139,13,5),3),0,1),o['ring'])*np.array([.55,.95,.8]))
    if o.get('rot'):I=I*(1+kopf(np.clip(fuell((534,155,12,11),6)+fuell((611,155,12,11),6)+fuell((572,154,10,8),4),0,1),o['rot'])*np.array([-.75,-.8,.18]))
    sk=np.array(o.get('sk',(1,1,1)),float);hautm=M_kopf*(1-M_haar*(0 if o.get('glatze') else 1))
    if o.get('glatze'):
        d=(np.median(I[92:104,548:598].reshape(-1,3),0))[None,None]*(1+.03*np.tile(HAUT,(2,1))[:h,:W])[...,None]*(1-.05*np.clip(np.abs(gx-572)/70,0,1)**2)[...,None];d=d*(1-o['glatze'])+np.array(ha,float)[None,None]*o['glatze'];m2=np.clip(poly([(x,y+9) for x,y in HAARL],5),0,1);kr_=o.get('kranz',0)*(ss(np.abs(gx-572),52,60)*ss(gy,78,100));kh=np.array(ha,float)[None,None]*np.clip(1+.5*(hl-mu)/30,.4,1.6)[...,None];d=d*(1-kr_[...,None])+kh*kr_[...,None];I=I*(1-m2[...,None])+d*m2[...,None]
    stirn=np.median(I[96:106,548:598].reshape(-1,3),0) if o.get('glatze') is not None else hs;hs2=hs*sk;IK=I.copy();IK*=1+(sk-1)*hautm[...,None]
    # ---- lengths of the body
    P=V0.copy()
    zu=o['oben'] in('pulli','hemd')
    if zu:
        F=feld(1,o['oben']=='hemd');w_=(1-ss(np.abs(VX-cx)-AGf(VY),np.interp(VY,[440,490],[-20,-3]),np.interp(VY,[440,490],[1,4])))*(1-ss(VY,736,750))
        if o['oben']=='hemd':w_*=ss(VY,298,322)*np.where((np.abs(VX-cx)<100)&(VY<338),ss(VY,310,338),1)
        else:w_*=ss(VY,170,184)
        kin=(VY<246)&(V0[:,2]>-.02)&(np.abs(VX-cx)<72)&(VY<236-(np.abs(VX-cx)-40).clip(0)*1.2);w_[kin]=0
        P[:,1]-=.021*ss(VY,690,731)*(smp(M_hemd,VX,VY)>.3)*(V0[:,2]>.05)*(VY<745)
        P=ziehe(P,F,w_);P=glatt(P,w_*.9,8);P=ziehe(P,F,w_,4);gF=np.gradient(F,cs);t_=((P-lo)/cs).T;fn=np.stack([map_coordinates(k,t_,order=1,mode='nearest') for k in gF],1);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9;wz=w_
        w_f=w_;fl_=np.cross(P[ti[:,1]]-P[ti[:,0]],P[ti[:,2]]-P[ti[:,0]]);weg=((fl_*fn[ti].mean(1)).sum(1)<0)&(w_[ti].min(1)>.9)
        q=aufP(np.c_[P,N0*(1-w_[:,None])+fn*w_[:,None],w_]);p=q[:,:3];nl=q[:,3:6]/(np.linalg.norm(q[:,3:6],axis=1,keepdims=True)+1e-9);wt=q[:,6];X,Y=px(p);Xk=np.where(wt>.5,X,X0);Yk=np.where(wt>.5,Y,Y0);X,Y=Xk,Yk;tuch(X,Y,p[:,2])
    if o.get('glatze') is not None or o.get('kurz'):
        k=1 if o.get('glatze') is not None else o['kurz'];hz=smp(M_haar,VX,VY);w_=np.where((V0[:,2]>.0)&(N0[:,2]>-.2),hz,1)*(1-ss(VY,150,176))*(VY<180);ohr=(np.abs(np.abs(VX-cx)-66)<9)&(VY>122)&(VY<172)&(np.abs(V0[:,2])<.05);w_[ohr]=0
        c=np.array([0,.8416,-.020]);q=P-c;un=np.clip(-q[:,1]/.10,0,1);e=q.copy();e[:,1]=np.maximum(e[:,1],0);rz=np.where(e[:,2]<0,.096-.026*un,.097);rx=.083-.010*un;l=np.sqrt((e[:,0]/rx)**2+(e[:,1]/.084)**2+(e[:,2]/rz)**2);z_=c+np.stack([e[:,0]/l,np.where(q[:,1]>0,e[:,1]/l,q[:,1]),e[:,2]/l],1);z_=P+(z_-P)*np.where(l>.6,1,0)[:,None];wh=w_
        if o.get('glatze') is None:z_+= (P-glatt(P,wh,25))*.9
        P=P+(z_-P)*(wh*k)[:,None];rd_=np.clip(wh*1.,0,1);br=np.where((VY<128)&(N0[:,2]>-.9),1.,0)*(VY<112)
        P=glatt(P,np.maximum(wh,ss(VY,60,72)*(1-ss(VY,96,108))*(V0[:,2]>.02)*(np.abs(VX-cx)<62)),120) if o.get('glatze') is not None else P;P=glatt(P,np.maximum(rd_*(1 if o.get('glatze') is not None else .3),(br*.8*(VY>70)*(VY<104)*(V0[:,2]>.02) if o.get('glatze') is not None else 0)),8)
    # face and skull: the landmarks move, everything between follows
    d=(LT-LN)*o.get('form',fa);K=LN.copy()
    for i,(x,y) in o.get('zug',{}).items():d[i]+=(x,y)
    s=o.get('kopf',(1,1));d+=(K-[572,150])*(np.array(s)-1)
    r=RBFInterpolator(np.r_[K,[[440,300],[700,300],[572,300],[440,-20],[700,-20]]],np.r_[d,np.zeros((3,2)),d[41:42],d[41:42]],kernel='thin_plate_spline',smoothing=2);m=VY<300;w_=1-ss(VY[m],200,250);dd=r(np.c_[VX[m],VY[m]])*w_[:,None];P[m,0]+=dd[:,0]/a[0];P[m,1]-=dd[:,1]/a[1]
    for(x,y,sx,sy,z) in o.get('tief',[]):P[:,2]+=z*np.exp(-((VX-x)/sx)**2-((VY-y)/sy)**2)*(V0[:,2]>.03)*(VY<240)
    # weight
    f=o.get('dick',0);b=o.get('bauch',0);sch=o.get('schulter',0)
    ax=np.abs(VX-cx);prof=np.interp(VY,[215,300,420,620,760,900,1150,1330],[0,.35,.7,1,.95,.75,.35,0]);istarm=(ax>AGf(VY))&(VY>290)&(VY<910);hw=np.interp(VY,[290,480,740],[172,172,172])
    leg=VY>845;lc=np.where(VX<cx,np.interp(VY,[845,1000,1200,1340],[490,468,440,430]),np.interp(VY,[845,1000,1200,1340],[660,682,712,722]))
    dx=np.where(leg,(VX-lc)*prof*f*.9+(lc-cx)*prof*f*.3,np.sign(VX-cx)*np.minimum(ax,hw)*prof*f);P[:,0]+=dx/a[0];P[:,2]+=np.where(istarm,0,(P[:,2]+.03)*prof*f*1.1)
    P[:,0]+=np.sign(VX-cx)*sch*ss(ax,40,170)*ss(VY,215,290)*np.where(istarm|(VY<700),1,1-ss(VY,560,730))/a[0]
    if b:
        v=np.exp(-((VY-625)/np.where(VY<625,125,95))**2)*np.clip(1-(ax/175)**2,0,1)**.6*(~istarm)*ss(P[:,2],-.03,.08);P[:,2]+=b*v;P[:,1]-=.12*b*v
    if o.get('turn'):P=glatt(P,ss(VY,1338,1350)*(1-ss(VY,1455,1470))*.8,14)
    if o.get('gr'):P*=o['gr']
    sg=np.ones(len(ti))
    if zu:g_=fl_/(np.linalg.norm(fl_,axis=1,keepdims=True)+1e-12);sg=np.where((w_f[ti].min(1)>.4)&((g_*fn[ti].mean(1)).sum(1)<0),-1.,1.)
    if o.get('glatze') is not None:
        q=P[ti].mean(1)/(o.get('gr') or 1);f_=np.cross(P[ti[:,1]]-P[ti[:,0]],P[ti[:,2]]-P[ti[:,0]]);b_=(wh[ti].min(1)>.35)&(VY[ti].max(1)<118);bad=b_&((f_*(q-[0,.80,-.02])).sum(1)<0);sg[bad]=-1;weg=bad if weg is None else weg|bad
    NN=nrm(P,ti,sg[:,None]);I_=ti if weg is None else ti[~weg]
    # ---- colours
    AG=AGf(Y)
    zs=smp(zb,X0,Y0);vis=p0[:,2]>zs-np.where((Y>240)&(Y<760),.03,.012);wf=ss(nl[:,2],.10,.42)*vis;hz_=(Y0>222)&(Y0<306)&(np.abs(X0-572)<np.interp(Y0,[222,262,306],[50,60,44]))&(p0[:,2]>-.03);wf=np.where(hz_,1,wf)
    kz=p[:,2];kopfm=(Y<222)&(np.abs(X-cx)<92)
    if zu:wf=np.where((wt>.5)&(Y<745)&(np.abs(X-cx)<AG),ss(nl[:,2],.12,.45),wf)
    C=np.zeros((len(p),3));falt=c2*.055+c1*.022
    # head
    front=smp(IK,X,Y);hy=np.where(kz>.02,100,np.where(kz>-.045,150,186));hy=hy+5*np.sin(X*.9+kz*400);hb=1-ss(Y,hy-13,hy+3);ohr=(np.abs(np.abs(X-cx)-66)<13)&(Y>120)&(Y<172)&(kz<.022)&(kz>-.048);os_=ss(np.abs(X-cx),52,57)*ss(Y,117,125)*ss(kz,-.055,-.044)*(1-ss(kz,.018,.026))*(1-ss(Y,166,176));hb=hb*(1-os_)
    st=smp(np.tile(spek(IN,530,30,610,70,3),(1,1)),np.mod(wink*330,1024),np.mod(Y*.35+zc*.15,1024));haar=np.array(ha,float)*np.clip(1+.28*c1*kl+.10*st+.05*c2,.25,1.9)[:,None];glk=(1-ss(Y,95,190))[:,None] if o.get('glatze') is not None else 0;hk=(hs2*(1-glk)+stirn*sk*glk)*(1+(.05*c1 if o.get('glatze') is None else .05*c1*ohr)+.03*smp(HAUT,np.mod(wink*140,1024),np.mod(Y,1024)))[:,None]
    if o.get('fade'):hb*=1-.93*ss(Y,o['fade'][0],o['fade'][1])
    if o.get('glatze') is not None:hb=hb*(o['glatze']*(1-o.get('kranz',0))+o.get('kranz',0)*ss(Y+20*np.clip(-kz-.05,0,1),82,104)*ss(np.abs(wink),.75,1.0))
    C[:]=hk*(1-hb[:,None])+haar*hb[:,None];bk_=ss(Y,150+np.clip(kz,0,.1)*180,166+np.clip(kz,0,.1)*180)*(1-ss(Y,206,222))*ss(kz,.004,.030)*(~ohr)*(Y<224)
    if o.get('bart') is None or (o['bart'][0] and o['bart'][2]=='voll'):bf=np.array(o['bart'][1] if o.get('bart') else np.array(ha)*(.75 if fa<.5 else 1.3),float);bk_=bk_*((.62*o['bart'][0]) if o.get('bart') else (.22 if fa<.5 else .55));C=C*(1-bk_[:,None])+bf*(1+.16*smp(HAUT,X*2,Y*1.3+zc))[:,None]*bk_[:,None]
    wk=wf*(1-ss(np.abs(nl[:,0]),.72,.93));wk=np.where(ohr,wf*(1-o.get('teile',(fa,fa))[0]),wk);C=front*wk[:,None]+C*(1-wk[:,None])
    ro=np.where(hb*(1-wk)+smp(M_haar,X,Y)*wk>.5,168,148).astype(float);ro=np.where((kz>.05)&(smp(M_lipp,X,Y)>.4),132,ro)
    # above the belt
    hm=smp(M_hemd,X,Y);kragen=(Y<340);ob=(Y>=175)&(Y<756)&~((Y>749)&(np.abs(X-cx)>AG));vorn=wf
    kl_=lambda f_,n,am=.03:np.array(f_,float)*np.clip(1+falt+am*tn(n),.3,1.8)[:,None]
    halsN=smp(IK,X,Y)
    def umf(I_,ziel,von,k=1.):
        q=lab(I_);v=lab(np.array([von],float))[0];z_=lab(np.array([ziel],float))[0];return bgr(np.stack([np.clip(z_[0]+(q[:,0]-v[0])*k,2,98),z_[1]+(q[:,1]-v[1])*.55,z_[2]+(q[:,2]-v[2])*.55],1))
    jm=np.median(IN[505:570,432:505].reshape(-1,3),0);pm=np.median(IT[420:560,500:650].reshape(-1,3),0)
    if o['oben']=='jacke':
        far=o.get('jacke',jm);fj=smp(IN,X,Y);v_=fj if 'jacke' not in o else umf(fj,far,jm,o.get('jk',1));hint=kl_(far,STOFF,.028)
        # sleeves show the photo all round, the back gets a seam across the shoulders
        wa=np.where(np.abs(X-cx)>AG,np.maximum(wf,.0),wf);r=np.where((np.abs(X-cx)>AG)[:,None],v_*.93,hint);J=v_*wa[:,None]+r*(1-wa[:,None]);bk=(kz<-.02)&(np.abs(X-cx)<AG)
        naht=np.exp(-((Y-348-np.abs(X-cx)*.03)/1.1)**2)*.30+np.exp(-((Y-352-np.abs(X-cx)*.03)/.7)**2)*.22*(np.sin(X*1.9)>-.3)+np.exp(-((Y-722)/1.1)**2)*.3+(np.exp(-((np.abs(X-cx)-62-(Y-350)*.02)/1.)**2)*.28)*(Y>350)*(Y<720);J*=(1-naht*bk)[:,None]
        if 'hemd' in o:
            he=np.array(o['hemd'],float)*np.clip(1+.045*tn(STOFF)+.05*c2+.015*c1,.4,1.5)[:,None];g=lab(IT)[...,0];g=smp(G(g,1.2)-G(g,30),X,Y);he*=np.clip(1+g*.030,.6,1.4)[:,None]
            if o.get('muster')=='schlips':
                k=np.abs(X-572)/(7+np.interp(Y,[285,300,310,600,640,660],[3,-1,0,7,8,-7]));w_=(1-ss(k,.9,1.08))*(Y<652);he=he*(1-w_[:,None])+np.array(o['schlips'],float)*(1+.06*np.sin((X+Y)*.9)+.05*tn(STOFF))[:,None]*w_[:,None]
            he*=(1-.35*np.exp(-((Y-722)/1.2)**2)-.25*np.exp(-((Y-296+((X-572)/26)**2*2.2)/1.3)**2)*(np.abs(X-572)<60))[:,None]
        else:he=smp(IN,X,Y)
        w_=hm*wf;J=J*(1-w_[:,None])+he*w_[:,None]
        # neck in front, up to the edge of the shirt
        hw_=ss(wf,.0,.3)*(1-hm)*((Y<296)&(np.abs(X-572)<np.interp(Y,[205,235,262,296],[52,54,58,30]))&(kz>-.02))*(1-ss(Y,290-((X-572)/26)**2*2.2,294-((X-572)/26)**2*2.2));J=J*(1-hw_[:,None])+(halsN if 'hemd' not in o else halsN*(1-ss(Y,250,266))[:,None]+hs2*np.clip(.92+.03*c2,.5,1.1)[:,None]*ss(Y,250,266)[:,None])*hw_[:,None];halsf=hw_
        ot=ss(Y,184,190) if 1 else 0;grenz=np.where(kz<-.03,ss(Y,184,189),np.where(np.abs(X-cx)>52,ss(Y,204,210),ss(Y,222,226)))
    elif o['oben']=='pulli':
        fj=smp(IT,X,Y);far=o.get('pulli',pm);v_=fj if 'pulli' not in o else umf(fj,far,pm,o.get('jk',1.15));ma=spek(IT,520,430,640,540,5);hint=np.array(far,float)*np.clip(1+falt*.6+.16*tn(ma),.3,1.8)[:,None];r=np.where((np.abs(X-cx)>AG)[:,None],v_*.93,hint);w2=np.where((np.abs(X-cx)>AG)|(kz<0),wf,1.);w2=wf
        J=v_*w2[:,None]+r*(1-w2[:,None]);bund=(1-w2)*((Y>703)&(Y<748)&(np.abs(X-cx)<AG));J*=(1+bund*.20*np.sin(wink*165*1.25))[:,None]*(1-.3*np.exp(-((Y-703)/1.3)**2)*(1-w2)*(np.abs(X-cx)<AG))[:,None]
        # neckline
        nk=np.where(kz<-.02,222,np.interp(np.abs(X-572),[0,20,40,54,64],[288,285,274,250,232]));t=np.clip((kz+.09)/.12,0,1);nk=np.where(np.abs(X-572)<66,222+(nk-222)*np.where(kz>.0,1,t),236)
        gr=ss(Y,nk-2.,nk+1.);rip=np.exp(-((Y-nk-17)/1.4)**2)*.35*(kz<.0);J*=(1-rip)[:,None];sc=1-.35*np.exp(-((Y-nk+5)/5)**2)*(Y<nk);J=J*gr[:,None]+(np.where((kz>0)[:,None],halsN*0+hs2*np.clip(1+.03*c2-.10*ss(Y,250,225),.5,1.2)[:,None],hs2*.93))*sc[:,None]*(1-gr[:,None]);halsf=1-gr;grenz=ss(Y,206,226)
        # the photo's own neck where it is visible
    else:
        far=np.array(o['hemd'],float);mu=o.get('muster');s_=np.ones((len(p),1))*far
        if mu=='streifen':t=np.abs(np.mod(U,9.2)/9.2-.5)*2;s_=s_*(1-(1-ss(t,.10,.24))[:,None])+np.array(o['zwei'],float)*(1-ss(t,.10,.24))[:,None]
        if mu=='karo':
            b1=lambda q,l,w_:(1-ss(np.abs(np.mod(q,l)/l-.5)*2,w_-.05,w_+.05))[:,None];z2=np.array(o['zwei'],float);z3=np.array(o['drei'],float);s_=s_*(1-.55*b1(U,34,.45))+z2*.55*b1(U,34,.45);s_=s_*(1-.55*b1(VV,34,.45))+z2*.55*b1(VV,34,.45);s_=s_*(1-.6*b1(U+17,34,.07))+z3*.6*b1(U+17,34,.07);s_=s_*(1-.6*b1(VV+17,34,.07))+z3*.6*b1(VV+17,34,.07)
        g=lab(IT)[...,0];g=smp(G(g,2.)-G(g,34),X,Y);g2=lab(IN)[...,0];g2=smp(G(g2,1.2)-G(g2,16),X,Y);arme=np.abs(X-cx)>AG;J=s_*np.clip(1+.05*tn(STOFF)+np.where(arme,c2*.07+c1*.03+g2*.028,g*.040*ss(kz,-.05,.02)+c2*.03*(kz<0)),.3,1.8)[:,None]
        kn=(np.abs(X-572)<11)&(kz>0)&(Y>300)&(Y<744);le=np.exp(-((np.abs(X-572)-11)/.9)**2)*(kz>0)*(Y>300)*(Y<744);J*=(1-.38*le-.12*np.exp(-((X-560)/2.5)**2)*(kz>0)*(Y>300))[:,None]
        for yb in range(322,740,58):
            r_=np.hypot(X-572,Y-yb);w_=(1-ss(r_,3.4,4.4))*(kz>0);sh=(1-ss(np.hypot(X-572.6,Y-yb-1.4),3.6,6.5))*(kz>0);J*=(1-.45*sh)[:,None];kf=np.array(o.get('knopf',(190,200,205)),float)*(1-.45*(1-ss(np.abs(r_-1.1),.3,.8)))[:,None];J=J*(1-w_[:,None])+kf*w_[:,None]
        J*=(1-(np.exp(-((Y-738)/1.1)**2)*.35+np.exp(-((Y-346)/1.1)**2)*.3*(kz<-.02)*(~arme)+np.exp(-((al-428)/1.2)**2)*.4*arme))[:,None]
        # open collar: skin between the flaps
        v_kr=(kz>-.02)&(np.abs(X-572)<np.interp(Y,[205,235,262,300,322],[52,54,56,34,3]))&(Y<322);hw_=ss(wf,.0,.3)*v_kr*(1-ss(hm,.3,.9)*0);J=J*(1-hw_[:,None])+(halsN*(1-ss(Y,250,266))[:,None]+hs2*np.clip(.90+.03*c2,.5,1.1)[:,None]*ss(Y,250,266)[:,None])*hw_[:,None];halsf=hw_;grenz=np.where(kz<-.03,ss(Y,184,189),np.where(np.abs(X-cx)>52,ss(Y,204,210),ss(Y,222,226)))
        if o.get('traeger'):
            tr=np.array(o['traeger'],float);xt=np.interp(Y,[230,330,740],[62,66,56]);w_=(1-ss(np.abs(np.abs(X-572)-xt),7,8.2))*(Y>242)*(~arme);sh=(1-ss(np.abs(np.abs(X-572)-xt-1.5),7,12))*(Y>242)*(~arme);J=J*(1-.35*sh)[:,None];J=J*(1-w_[:,None])+tr*(1+.06*tn(STOFF)-.3*np.exp(-((np.abs(np.abs(X-572)-xt)-6)/.7)**2))[:,None]*w_[:,None]
        if o.get('schuerze'):
            pass
    gz=(grenz*ob)[:,None];C=C*(1-gz)+J*gz;ro=np.where(gz[:,0]>.5,np.where(halsf>.5,150,o.get('jro',222)),ro)
    # trousers and shoes
    Q=IN if o.get('unten','N')=='N' else IT;hf=smp(Q,X,Y);hv=np.median(Q[900:1000,440:530].reshape(-1,3),0)
    lm=np.where(X<cx,1,0);G0=[(np.interp(Y,[845,900,1000,1100,1200,1300,1340],q)) for q in([413,412,414,399,389,391,378],[562,548,523,499,492,480,480],[585,602,627,650,660,668,672],[737,738,737,752,764,774,780])];l_=np.where(lm,G0[0],G0[2]);r_=np.where(lm,G0[1],G0[3]);mi=(l_+r_)/2;hwb=(r_-l_)/2;zz=(kz+np.interp(Y,[845,1100,1300],[.02,.03,.05]))*a[0]
    sei=smp(Q,mi+hwb*.80*np.sin(np.clip(zz/np.maximum(hwb,1),-1.5,1.5)),Y);rueck=smp(Q,np.clip(X,l_+7,r_-7),Y);ws=ss(-np.abs(nl[:,2]),-.72,-.30)[:,None];bein=(hf*0+rueck)*(1-ws)+sei*ws
    oh=np.array(hv)*np.clip(1+c2*.05+c1*.03+.10*tn(JEANS),.4,1.6)[:,None];t=ss(Y,835,905)[:,None];hint=oh*(1-t)+bein*t;w_=np.where(Y>845,wf*(1-ss(np.abs(X-mi)/hwb,.80,.97)),wf*(1-ss(np.abs(X-cx),140,162)))[:,None]
    B=hf*w_+hint*(1-w_)
    # back pockets
    if 1:
        for s_ in(-1,1):
            xm=cx+s_*82;q=np.maximum(np.abs(X-xm)-34,np.maximum(780-Y,Y-846+np.abs(X-xm)*-.35-12));B*=(1-(np.exp(-(q/1.1)**2)*.42+np.exp(-((q+3.5)/.7)**2)*.18)*(kz<-.03))[:,None]
        B*=(1-.4*np.exp(-((X-cx)/1.1)**2)*(kz<-.03)*(Y<845)-.0)[:,None]
    if 'hose' in o:
        # the washed look goes out for plain cloth
        k=o.get('hosek',.45);l=G(lab(Q)[...,0],(28,10));lw=smp(l,X,Y);q=lab(B);z_=lab(np.array([o['hose']],float))[0];q[:,0]=np.clip(z_[0]+(q[:,0]-lw*.8-lab(hv[None])[0,0]*.2)*k*1.6,2,97);q[:,1]=z_[1]+(q[:,1]-lab(hv[None])[0,1])*.2;q[:,2]=z_[2]+(q[:,2]-lab(hv[None])[0,2])*.2;B2=bgr(q);t=1-ss(Y,1326,1334);B=B2*t[:,None]+B*(1-t[:,None])
    if o.get('naht'): # side pockets on the leg
        for s_ in(-1,1):
            xs=np.where(s_<0,l_,r_);q=np.maximum(np.abs(zz)-46,np.abs(Y-1050)-52);aus=(np.sign(X-mi)==s_)&(np.abs(X-mi)>hwb*.35)&(np.sign(X-cx)==s_);B*=(1-(np.exp(-(q/1.3)**2)*.5+np.exp(-((Y-1022)/1.3)**2)*.45*(np.abs(zz)<46))*aus)[:,None]
    sm_=ss(Y,1330,1340)
    if 'schuh' in o:
        q=lab(B);v=lab(np.median(Q[1400:1460,370:440].reshape(-1,3),0)[None])[0];z_=lab(np.array([o['schuh']],float))[0];q[:,0]=np.clip(z_[0]+(q[:,0]-v[0])*o.get('schuhk',.8),2,98);q[:,1:]=z_[1:]+(q[:,1:]-v[1:])*.35;sh=bgr(q);B=B*(1-sm_[:,None])+sh*sm_[:,None]
    B*=(1-.55*ss(Y,1474,1482)*0)[:,None]
    u=(Y>=748)&~((np.abs(X-cx)>AG)&(Y<905));gz=ss(Y,749,753);gz=np.where((kz>.0)&(hm*0+Y>735)&(o['oben']=='jacke')&(np.abs(X-568)<np.interp(Y,[728,745,766],[70,72,76]))&(Y>731)&(Y<768),ss(wf,0,.3),gz)*(~((np.abs(X-cx)>AG)&(Y<905)));C=C*(1-gz[:,None])+B*gz[:,None];ro=np.where(gz>.5,np.where(Y>1335,o.get('schuhr',165),228),ro)
    # hands
    ha_=(np.abs(X-cx)>AG)&(Y>736)&(Y<905);hi=smp(IN if fa<.5 else IT,X,Y);hb0=np.median((IN if fa<.5 else IT)[770:800,258:285].reshape(-1,3),0);hi=hi/hb0*hs2*1.0;hh=hs2*np.clip(1+.05*c1+.05*c2,.6,1.3)[:,None]*np.array([.97,.97,1.02]);w_=(wf*.75)[:,None];ho=hi*w_+hh*(1-w_);gz=(ss(Y,749,751)*ha_)[:,None];C=C*(1-gz)+ho*gz;ro=np.where(gz[:,0]>.5,150,ro)
    if o.get('handschuh'):C=C*(1-gz)+np.array(o['handschuh'],float)*np.clip(1+.07*c1+.06*c2,.5,1.4)[:,None]*gz;ro=np.where(gz[:,0]>.5,95,ro)
    C*=np.clip(1+.05*np.minimum(c2,0),.7,1)[:,None]
    # ---- bumps: the fine mesh where it still fits, the weave of the cloth everywhere
    e1=V0[ti[:,1]]-V0[ti[:,0]];e2=V0[ti[:,2]]-V0[ti[:,0]];d1=(uv[ti[:,1]]-uv[ti[:,0]])*[1,-1];d2=(uv[ti[:,2]]-uv[ti[:,0]])*[1,-1];de=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];de=np.where(np.abs(de)<1e-14,1e-14,de)[:,None];Tt=(e1*d2[:,1:]-e2*d1[:,1:])/de;Bt=(e2*d1[:,:1]-e1*d2[:,:1])/de;TT=np.zeros_like(V0);BB=np.zeros_like(V0)
    for k in range(3):np.add.at(TT,ti[:,k],Tt);np.add.at(BB,ti[:,k],Bt)
    _,tb=rast(np.c_[uv*T-.5,np.zeros(len(uv))].astype('f4'),np.c_[TT,BB].astype('f4'),ti.astype('i4'),T,T);tt=tb[on];nl=nl0;tx=tt[:,:3]-nl*(tt[:,:3]*nl).sum(1)[:,None];tx/=np.linalg.norm(tx,axis=1,keepdims=True)+1e-9;by=np.cross(nl,tx);by*=np.sign((by*tt[:,3:]).sum(1))[:,None];nt=np.stack([(nh*tx).sum(1),(nh*by).sum(1),np.clip((nh*nl).sum(1),.2,1)],1)
    if zu:nt[wt>.5]=(0,0,1)
    if o.get('glatze') is not None:nt[(Y<120)&((smp(M_haar,X,Y)>.05)|(kz<0))]=(0,0,1);nt[(kz<-.02)&(Y<180)]=(0,0,1)
    def fill(v_,k=3):
        J_=np.zeros((T,T,k),'f4');J_[on]=v_;return J_[iy,ix]
    _,lb=cv2.distanceTransformWithLabels((~on).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(on);lu=np.zeros(lb.max()+1,int);lu[lb[on]]=np.arange(len(yy));k=lu[lb];iy,ix=yy[k],xx[k]
    A=np.clip(fill(C),0,255);g=cv2.GaussianBlur(A,(0,0),.8).mean(2);g=np.log(g+12);g-=cv2.GaussianBlur(g,(0,0),5);kz_=fill(np.where(Y<225,.5,1.)[:,None]*np.ones((1,1)),1)[...,0]*2.2;dx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3)/8*kz_;dy=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)/8*kz_
    mw=np.clip(smp(fuell((572,187,34,17),4),X0,Y0)*(p0[:,2]>.04)*.85+hz_*.8+.25*((Y0<222)&(smp(M_haar,X0,Y0)<.4)&(p0[:,2]>.03))+(.75*smp(M_bart,X0,Y0)*(p0[:,2]>.02) if o.get('bart') else 0),0,.92)[:,None];nt=nt*(1-mw)+np.array([0,0,1.])*mw;nt/=np.linalg.norm(nt,axis=1,keepdims=True);NM=fill(nt);NM[...,0]-=dx;NM[...,1]+=dy;NM/=np.linalg.norm(NM,axis=2,keepdims=True)
    UV_=uv;RM=np.clip(fill(ro[:,None],1)[...,0],0,255)
    if o.get('kittel'):P,NN,UV_,I_,A,NM,RM=kittel(P,NN,I_,A,NM,RM,np.array(o['jacke'],float))
    d_=S+'fertig/';os.makedirs(d_,exist_ok=True);cv2.imwrite(d_+name+'_a.png',A.astype('u1'));cv2.imwrite(d_+name+'_n.png',np.clip(NM[...,::-1]*127.5+127.5,0,255).astype('u1'));cv2.imwrite(d_+name+'_r.png',RM.astype('u1'));np.savez(d_+name+'.npz',V=P,N=NN,UV=UV_,I=I_)
    bild(name,P,NN,A,NM,UV_,I_)
def kittel(P,NN,I_,A,NM,RM,far):
    # the coat goes on down to the knee: a skirt from the hem on, open in front, with a strip of the picture of its own
    k=.92;b=int(T*k);x_,y_=px(P);n=72;m=26;be=(np.abs(x_-cx)<174);ang=np.arctan2(P[:,0],P[:,2]+.03)
    q=be&(y_>715)&(y_<742);th=np.linspace(.40,2*np.pi-.40,n);tq=np.where(ang<0,ang+2*np.pi,ang);rr=np.hypot(P[:,0],P[:,2]+.03);r0=np.array([rr[q&(np.abs(tq-t)<.07)].max() if (q&(np.abs(tq-t)<.07)).any() else np.nan for t in th]);ok=~np.isnan(r0);r0=np.interp(th,th[ok],r0[ok]);r0=G(r0,2.,mode='nearest')+.003
    ys=np.linspace(738,1105,m);RR=np.zeros((m,n));bp=np.stack([P[:,0],P[:,2]+.03],1)
    for j,y in enumerate(ys):
        s_=be&(np.abs(y_-y)<9);H=ConvexHull(bp[s_]);d=np.stack([np.sin(th),np.cos(th)],1);v=d@H.equations[:,:2].T;t=np.where(v>1e-6,-H.equations[:,2]/np.maximum(v,1e-6),9).min(1);RR[j]=t+.014
    f=np.linspace(0,1,m)[:,None];RR=np.maximum(RR,r0*(1-.05*f));RR[0]=r0;RR=G(RR,(2.5,2.));RR=RR*(1-ss(f,0,.12))+ss(f,0,.12)*RR+ (r0-RR)*(1-ss(f,0,.15));RR+=f*(.010*np.sin(th*7+1.3)+.007*np.sin(th*13+f*2.))+f*.012
    yy=(a[3]-ys)/a[1];vs=[];us=[];tr=[]
    for o_,s_ in((0.,1),(-.004,-1)):
        g0=sum(len(v) for v in vs);X_=np.stack([(RR+o_)*np.sin(th),np.repeat(yy[:,None],n,1),(RR+o_)*np.cos(th)-.03],-1).reshape(-1,3);vs.append(X_);us.append(np.stack([np.tile(np.linspace(.004,.996,n),m),np.repeat(np.linspace(k+.008,.994,m),n)],1))
        for j in range(m-1):
            for i in range(n-1):
                q=g0+j*n+i;t=[(q,q+n,q+1),(q+1,q+n,q+n+1)];tr+=t if s_>0 else [(u,w,v) for u,v,w in t]
    vs=np.concatenate(vs);tr=np.array(tr);fnn=np.cross(vs[tr[:,1]]-vs[tr[:,0]],vs[tr[:,2]]-vs[tr[:,0]]);nn=np.zeros_like(vs)
    for i in range(3):np.add.at(nn,tr[:,i],fnn)
    nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
    if (nn[:n*m]*np.c_[vs[:n*m,0],np.zeros(n*m),vs[:n*m,2]+.03]).sum()<0:tr=tr[:,::-1];nn=-nn
    A2=np.zeros_like(A);N2=np.zeros_like(NM);N2[...,2]=1;R2=np.full((T,T),215.,'f4');A2[:b,:b]=cv2.resize(A,(b,b),interpolation=cv2.INTER_AREA);A2[:b,b:]=A2[:b,b-1:b];N2[:b,:b]=cv2.resize(NM,(b,b),interpolation=cv2.INTER_AREA);R2[:b,:b]=cv2.resize(RM.astype('f4'),(b,b),interpolation=cv2.INTER_AREA)
    hh=T-b;v=np.linspace(0,1,hh)[:,None];u=np.linspace(0,1,T)[None];w=STOFF[:hh*1,:1024];w=np.concatenate([w,w[:,::-1]],1);fl=G(R.standard_normal((hh,T)),(14,26));fl/=fl.std();fa_=np.sin(u*2*np.pi*7+1)*.05*v+np.sin(u*2*np.pi*13)*.03*v
    c=1+.018*w+.03*fl+fa_-.10*v-.35*np.exp(-((v-.955)/.006)**2)-.3*(np.exp(-((u-.012)/.0009)**2)+np.exp(-((u-.988)/.0009)**2))-.35*np.exp(-((u-.5)/.0008)**2)*(v>.35)
    di=np.clip(fl-.9+1.1*(v-.6),0,1)*v;A2[b:]=np.clip(far[None,None]*c[...,None]*(1-di[...,None]*np.array([.42,.34,.27])),0,255);R2[b:]=225
    return np.r_[P,vs],np.r_[NN,nn],np.r_[uv*k,us[0],us[1]],np.r_[I_,tr+len(P)],A2,N2,R2
def bild(name,P,NN,A,NM,uv=uv,ti=ti):
    out=[]
    def an(ang,s,ox,oy,w,h_):
        b=np.radians(ang);Rm=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Q=P@Rm.T;n=NN@Rm.T;q=np.c_[Q[:,0]*s+ox,oy-Q[:,1]*s,Q[:,2]].astype('f4');z,o=rast(q,np.c_[uv*T,n].astype('f4'),ti.astype('i4'),w,h_);c=cv2.remap(A.astype('f4'),o[...,0]-.5,o[...,1]-.5,cv2.INTER_LINEAR);k=o[...,2:]/(np.linalg.norm(o[...,2:],axis=2,keepdims=True)+1e-6);l=.50+.55*np.clip(k@np.array([-.35,.45,.82]),0,1)+.18*np.clip(k@np.array([.9,.1,.3]),0,1);c=c*l[...,None];c[z<-1e8]=(58,56,54);return np.clip(c,0,255).astype('u1')
    a_=[an(g,520,270,515,540,1030) for g in(0,-38,180)];f=np.vstack([an(0,1700,260,1680,520,515),an(-42,1700,260,1680,520,515)]);cv2.imwrite(S+'fertig/'+name+'.jpg',np.hstack(a_+[f]),[1,90])
B=lambda r,g,b:(b,g,r)
C={
 'nico':dict(fa=0,oben='jacke',haar=B(112,89,63),echt=1),
 'tarek':dict(fa=1,haarvon=1.,oben='pulli',haar=B(34,29,28),hk=.6,echt=1,unten='T',fade=(96,150),kurz=.45,turn=1),
 'flo':dict(fa=.12,teile=(1,0),form=.3,bart=(0,0,0),oben='hemd',hemd=B(40,47,62),muster='streifen',zwei=B(84,94,112),haar=B(70,55,42),braue=B(66,50,38),iris=B(86,92,66),sk=(1.05,1.03,1.0),kopf=(.965,1.0),zug={18:(3,0),19:(-3,0),24:(4,0),25:(6,-2),26:(7,-3),27:(6,-4),28:(-6,-4),29:(-7,-3),30:(-6,-2),31:(-4,0),13:(2,0),14:(-2,0),15:(3,0),16:(-3,0),12:(0,-2),42:(-5,2),43:(5,2),41:(0,-5),6:(0,-2),7:(0,-3),10:(0,-3),11:(0,-2)},dick=-.10,schulter=-9,unten='N',hose=B(32,40,58),hosek=.6,schuh=B(120,122,124),schuhk=.7,turn=1,gr=.985),
 'wirt':dict(fa=.55,teile=(1,0),haarvon=1.,form=.6,bart=(1.0,B(150,138,124),'voll'),oben='hemd',hemd=B(74,30,34),muster=None,haar=B(148,143,136),hk=1.1,kurz=.6,braue=B(105,98,90),iris=B(95,110,120),alt=.9,rot=.07,sk=(.96,.97,1.0),kopf=(1.06,.99),zug={24:(-4,2),25:(-6,2),26:(-6,2),29:(6,2),30:(6,2),31:(4,2),13:(-2,1),14:(2,1),15:(-4,1),16:(4,1)},tief=[(572,152,12,10,.004)],dick=.16,bauch=.075,schulter=6,unten='N',hose=B(40,38,37),schuh=B(38,33,30)),
 'gast1':dict(fa=.12,teile=(0,0),form=-.25,bart=(1.0,B(166,154,140),'schnauz'),oben='hemd',hemd=B(112,72,48),muster='karo',zwei=B(48,34,28),drei=B(170,142,100),traeger=B(38,36,38),haar=B(172,168,162),glatze=.10,kranz=1,braue=B(140,134,126),iris=B(110,130,140),alt=1.2,rot=.10,sk=(.93,.95,1.02),kopf=(1.05,1.0),zug={24:(-5,3),25:(-7,4),26:(-6,4),27:(-4,3),28:(4,3),29:(6,4),30:(7,4),31:(5,3),12:(0,3),13:(-3,3),14:(3,3),15:(-5,2),16:(5,2),6:(0,3),11:(0,3)},tief=[(572,155,13,11,.007)],dick=.20,bauch=.12,schulter=-3,unten='N',hose=B(66,56,46),schuh=B(74,48,32),gr=.965),
 'gast3':dict(fa=.72,teile=(1,1),form=.35,bart=(1.0,B(66,44,31),'voll'),oben='jacke',jacke=B(52,64,84),jk=1.05,hemd=B(118,118,117),haar=B(78,58,46),glatze=.16,braue=B(70,48,36),iris=B(88,72,50),alt=.45,sk=(.95,.96,1.0),kopf=(1.05,.985),zug={24:(-5,0),25:(-7,1),26:(-6,2),29:(6,2),30:(7,1),31:(5,0),6:(0,3),7:(0,3),8:(0,2),9:(0,2),10:(0,3),11:(0,3),13:(-2,0),14:(2,0),15:(-3,0),16:(3,0)},tief=[(572,118,40,8,.004)],dick=.12,bauch=.02,schulter=12,unten='N',hose=B(62,60,56),naht=1,schuh=B(34,32,31),gr=1.01),
 'gast2':dict(fa=.6,teile=(1,0),form=.45,bart=(.8,B(52,38,29),'voll'),oben='hemd',hemd=B(46,62,48),muster='karo',zwei=B(24,30,26),drei=B(120,112,84),haar=B(52,38,29),hk=1.,kurz=.35,braue=B(48,35,27),iris=B(80,64,44),sk=(1.0,1.0,1.0),kopf=(1.03,.975),zug={24:(-3,0),25:(-5,1),26:(-5,1),29:(5,1),30:(5,1),31:(3,0),13:(-2,0),14:(2,0),41:(0,3)},dick=.05,bauch=.03,schulter=4,unten='N',hose=B(48,50,56),schuh=B(52,40,32),gr=.99),
 'gast4':dict(fa=.05,teile=(0,0),form=-.35,bart=(0,0,0),oben='jacke',jacke=B(84,66,48),jk=1.0,hemd=B(70,78,92),haar=B(128,112,88),hk=1.,kurz=.5,braue=B(108,92,70),iris=B(96,112,104),alt=.8,rot=.06,sk=(1.02,1.0,.98),kopf=(.98,1.02),zug={24:(4,0),25:(5,1),26:(5,0),29:(-5,0),30:(-5,1),31:(-4,0),12:(0,2),13:(2,2),14:(-2,2),41:(0,-3)},tief=[(572,155,12,10,.004)],dick=.04,bauch=.05,schulter=-3,unten='N',hose=B(58,50,42),schuh=B(48,36,28),gr=.98),
 'doktor':dict(fa=.25,teile=(0,0),form=-.15,bart=(.42,B(120,114,106),'voll'),oben='jacke',kittel=1,jacke=B(206,204,196),jk=.8,hemd=B(120,124,130),muster='schlips',schlips=B(38,36,48),haar=B(138,134,128),hk=1,kurz=.3,braue=B(104,98,92),iris=B(120,130,138),alt=.9,ring=.22,sk=(1.0,.99,.955),kopf=(.95,1.03),zug={24:(5,0),25:(7,0),26:(5,0),29:(-5,0),30:(-7,0),31:(-5,0),12:(0,3),13:(1,3),14:(-1,3)},dick=-.06,schulter=-4,unten='N',hose=B(44,45,49),schuh=B(26,25,25),schuhr=95,handschuh=B(66,104,150),gr=1.0)}
if __name__=='__main__':
    for n in sys.argv[1:] or C:baue(n,C[n]);print(n,'fertig')
