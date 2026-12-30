// The wearer's rifle: modelled bolt action, gloved hands closed around it, a scope with its own camera, spring recoil, hand-worked bolt.
// Everything lives in camera space, so arms and weapon always follow the view, also straight up and down.
import * as T from './three.module.min.js';import{SUNV}from'./shaders.js';import*as H from'./hand.js';import{BEADS,SPL}from'./wunde.js';import{Gurt,PG}from'./gurt.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)},sm=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
// how each weapon is carried: rifle, minigun, revolver. hold pos; [rad/s, damping] of: a turning, l shifting, up coming up, ru into the run, bk pt yw recoil; g: inertia turning, lag s, inertia shifting, lever; st footfall; run pose and swing: x y z pitch yaw roll; rl the way it is shown to the eyes while loading: r + the same six; ev: jolts [r, x y z m/s, pitch yaw roll rad/s]
export const CARRY=[
 {hold:[.056,-.138,-.262],a:[9.5,.50],l:[10.5,.52],up:[12.5,.62],ru:[9.5,.62],bk:[24,.75],pt:[12.5,1.15],yw:[15,.65],g:[.40,.038,.42,.32],st:.030,run:[.10,-.040,-.16,-.20,.95,.16],sw:[.020,.012,.010,.035,.055,.05],arc:[.004,.010,.012],dn:[.32,.55,.35],set:.10,
  rl:[[0,0,0,0,0,0,0,1],[.10,-.004,.040,.0,.10,.03,-.36],[.19,-.004,.070,.004,.17,-.01,-.66],[.26,-.002,.078,.006,.21,-.03,-.74],[.33,-.006,.062,.004,.15,.01,-.66],[.47,-.004,.068,.0,.20,.03,-.72],[.58,-.004,.076,.004,.22,.0,-.74],[.655,-.002,.074,.006,.20,-.03,-.76],[.70,-.004,.084,.004,.24,-.02,-.70],[.785,-.004,.066,.0,.15,.0,-.52],[.88,-.002,.026,.0,.06,.02,-.22],[1,0,0,0,0,0,0,1]],
  // contacts: thumb on the catch, magazine free, front edge hooked in, rocked home, the slap, the hand back under the wood
  ev:[[.172,.03,.02,.02,.10,.12,.22],[.212,0,-.13,0,.34,.04,.28],[.662,.02,.05,.03,.12,-.10,-.16],[.700,0,.15,.03,.34,-.10,-.42],[.790,.01,.21,.0,.42,.05,-.20],[.955,0,.06,0,.14,0,.12]]},
 {hold:[.090,-.130,-.347],a:[6.4,.44],l:[7.5,.42],up:[9,.56],ru:[7.5,.58],bk:[62,.35],pt:[52,.32],yw:[48,.32],g:[.50,.052,.50,.36],st:.070,run:[.03,-.030,-.05,-.22,.50,.10],sw:[.026,.018,.008,.03,.045,.06],arc:[.004,.016,.010],dn:[.38,.42,.20],set:.09,
  rl:[[0,0,0,0,0,0,0,1],[.09,-.008,.030,.02,.06,-.06,-.12],[.15,-.010,.034,.02,.06,-.08,-.17],[.236,-.012,.046,.03,.10,-.10,-.20],[.285,-.013,.040,.03,.09,-.10,-.25],[.36,-.010,.066,.03,.15,-.10,-.14],[.54,-.008,.062,.03,.14,-.08,-.12],[.64,-.011,.052,.03,.12,-.10,-.17],[.70,-.013,.036,.03,.08,-.10,-.23],[.81,-.013,.034,.03,.07,-.10,-.24],[.885,-.008,.020,.02,.04,-.05,-.12],[1,0,0,0,0,0,0,1]],ev:[[.092,.01,.02,0,.06,.04,.12],[.150,.02,-.01,0,.02,-.05,-.35],[.252,-.01,-.07,0,-.10,.05,.35],[.285,0,.12,0,.22,-.08,-.70],[.648,.03,.03,-.03,.08,-.06,-.20],[.688,0,.10,0,.15,.05,.35],[.703,0,-.17,0,-.22,.10,-.70],[.806,.02,-.06,0,-.06,-.04,.25],[.876,.03,-.17,0,-.20,-.05,.65],[.896,0,0,0,0,.05,-.35],[.980,0,.05,0,.10,0,.12]]},
 {hold:[.044,-.112,-.367],a:[17,.55],l:[17,.58],up:[17,.62],ru:[12.5,.60],bk:[27,.80],pt:[19,1.35],yw:[20,.70],g:[.20,.022,.32,.42],st:.020,run:[.045,-.030,.075,.42,.20,-.12],sw:[.008,.014,.045,.10,.05,.05],arc:[.0,.006,-.012],dn:[.24,.75,.15],set:.15,
  rl:[[0,0,0,0,0,0,0,1],[.06,-.016,.022,.02,.14,.05,-.10],[.12,-.040,.046,.04,.26,.03,-.34],[.185,-.050,.056,.055,.50,-.03,-.46],[.255,-.050,.052,.060,.84,-.05,-.40],[.325,-.052,.058,.058,.78,-.03,-.40],[.43,-.050,.076,.075,.24,.05,-.44],[.55,-.050,.110,.085,-.05,.08,-.42],[.64,-.050,.117,.085,-.13,.07,-.44],[.72,-.052,.114,.085,-.10,.05,-.46],[.795,-.046,.088,.07,.02,.03,-.52],[.865,-.030,.050,.045,.08,.06,-.20],[.93,-.012,.014,.012,.05,.02,-.05],[1,0,0,0,0,0,0,1]],
  // contacts: latch, cylinder at its stop, rod, rod back, loader touches, rounds home, twist, cylinder shut, second hand on the grip
  ev:[[.104,.02,0,0,.05,.12,.18],[.182,-.06,-.02,0,.05,.30,-.75],[.284,0,-.03,.16,-1.05,.05,.12],[.330,0,.01,-.04,.22,0,0],[.588,.01,.01,-.05,.16,-.08,-.10],[.666,.01,-.02,-.19,.55,-.06,.12],[.700,0,0,0,0,.10,-.55],[.866,.13,.03,0,.12,-.45,1.35],[.958,.04,.03,.01,.14,-.16,.22]]}];
// grips of the left hand found by tools/posen.py: X palm in weapon space (mirrored, Blender axes), a finger angles
const FIT={mag:{X:[[-0.04059,-0.90626,0.42076,0.0297],[-0.74101,-0.25519,-0.62112,0.07771],[0.67027,-0.33699,-0.66119,-0.07121],[0.0,0.0,0.0,1.0]],a:{ix:[0.15,1.43,1.01],md:[0.15,1.43,1.01],rg:[0.15,0.39,1.01],pk:[0.15,0.35,1.01],th:[[-0.5,-0.194,-0.05],0.989,1.15]}},box:{X:[[0.93447,-0.05814,0.35125,0.08163],[0.26866,-0.53221,-0.80286,0.08756],[0.23362,0.84462,-0.48171,-0.13043],[0.0,0.0,0.0,1.0]],a:{ix:[0.0,0.2,0.8],md:[0.0,0.2,0.84],rg:[0.0,1.16,0.44],pk:[0.0,1.2,0.92],th:[[-0.5,-0.47,0.299],1.011,0.713]}},load:{X:[[-0.52046,-0.67543,0.52241,0.11509],[-0.71094,0.00391,-0.70324,-0.02007],[0.47295,-0.73741,-0.48222,0.0205],[0.0,0.0,0.0,1.0]],a:{ix:[1.06,1.02,0.7],md:[1.06,0.66,0.36],rg:[0.8,0.85,0.45],pk:[0.9,0.95,0.5],th:[[0.418,0.18,0.628],0.296,0.335]}},open:{X:[[0.82965,0.09662,0.54986,0.01731],[0.48285,-0.61858,-0.61985,0.05597],[0.28025,0.77976,-0.55986,-0.05819],[0.0,0.0,0.0,1.0]],a:{ix:[0.35,0.45,0.2],md:[0.35,0.5,0.81],rg:[0.84,0.68,0.3],pk:[0.45,1.2,0.3],th:[[-0.495,-0.245,0.959],0.983,-0.1]}},shut:{X:[[0.02008,-0.78415,0.62025,0.09954],[-0.59942,-0.50595,-0.62025,0.02978],[0.80018,-0.35934,-0.48019,-0.03616],[0.0,0.0,0.0,1.0]],a:{ix:[0.22,0.25,0.47],md:[0.1,0.49,0.15],rg:[0.52,0.3,0.2],pk:[0.63,0.83,0.52],th:[[0.565,-0.122,0.653],-0.1,-0.1]}}};
// grips of the reloads of revolver and rifle, fitted by tools/greif_ladenA.mjs against the metal itself
const GR={op0:{p:[0.00094,-0.06518,-0.10561],q:[0.88557,-0.23394,0.06793,0.39549],a:{ix:[0.212,0.551,0.762],md:[0.716,0.847,0.646],rg:[1.132,0.402,0.472],pk:[0.612,0.782,0.428],th:[[0.327,-0.186,0.233],0.559,-0.03]}},
 op1:{p:[-0.08958,-0.06671,-0.10465],q:[0.88702,-0.20645,-0.23751,0.33787],a:{ix:[0.7,0.665,0.564],md:[0.886,0.708,0.015],rg:[1.155,0.081,0.128],pk:[0.543,1.016,0.258],th:[[0.462,0.382,0.223],0.275,0.021]}},
 rod0:{p:[-0.07817,-0.08333,-0.11965],q:[0.86563,-0.38109,-0.08801,0.31259],a:{ix:[0.517,0.914,0.273],md:[0.678,1.027,0.004],rg:[1.039,0.364,0.307],pk:[1.031,0.844,0.205],th:[[0.088,0.4,0.349],0.074,-0.037]}},
 rod1:{p:[-0.06967,-0.09309,-0.10173],q:[0.94097,-0.22738,-0.09668,0.23135],a:{ix:[0.06,0.55,0.347],md:[0.373,0.781,0.226],rg:[0.686,0.815,0.252],pk:[0.66,0.763,0.49],th:[[-0.123,0.236,0.523],0.344,0.346]}},
 load:{p:[-0.10115,-0.04788,0.04094],q:[0.44569,-0.28879,-0.66467,0.52552],a:{ix:[0.613,1.007,0.503],md:[0.923,0.81,0.539],rg:[0.789,0.803,0.526],pk:[1.137,0.713,0.483],th:[[0.368,0.009,0.452],0.098,0.187]}},
 sh1:{p:[-0.08457,-0.07961,-0.01802],q:[0.82908,-0.37852,-0.34972,0.2169],a:{ix:[-0.152,0.031,0.047],md:[-0.249,0.278,0.202],rg:[-0.057,0.22,0.535],pk:[0.205,0.257,0.185],th:[[0.105,-0.175,0.088],0.113,0.112]}},
 sh0:{p:[-0.06693,-0.04464,-0.01067],q:[0.77342,-0.31294,-0.41775,0.35969],a:{ix:[0.709,0.057,-0.033],md:[0.308,0.318,0.1],rg:[-0.171,0.336,0.193],pk:[-0.109,0.216,0.132],th:[[0.113,-0.149,0.211],0.102,0.1]}},
 mag:{p:[0.02038,-0.13454,-0.16241],q:[0.8414,-0.34658,0.23316,0.34288],a:{ix:[1.07,0.392,0.696],md:[0.95,1.097,0.444],rg:[1.137,0.726,0.144],pk:[1.2,0.868,0.269],th:[[0.643,-0.6,0.515],0.872,-0.007]}},
 slap:{p:[0.01414,-0.13426,-0.13398],q:[0.79034,-0.21199,0.26375,0.51074],a:{ix:[0.308,0.251,0.142],md:[0.276,0.254,0.146],rg:[0.287,0.258,0.147],pk:[0.308,0.299,0.186],th:[[0.118,-0.328,0.116],0.124,0.081]}},
 lat:[-.8,.122,-.671,-.8,-.8]};
// moments of the revolver as shares of its reload: cylinder out, rod struck and let go, rounds in, loader free, cylinder shut
const OA=2.0,RV={o0:.120,o1:.182,s0:.262,s1:.284,s2:.306,s3:.330,in:.668,free:.738,c0:.802,c1:.866};
const LOOK=[[0,-.03,.02,1],[.26,-.012,.022],[.44,-.070,.045],[.62,-.052,.034],[.80,-.040,.026],[1,0,0,1]];
const SY=.066,EYE=.0600,BALL=V(.86,-.47,.18).normalize().multiplyScalar(.066); // scope axis above the bore, eyepiece glass behind the origin, bolt ball
const NOI=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}`;
const DEP=`gl_Position.z=gl_Position.z*.06-gl_Position.w*.94;`; // the weapon owns the first slice of the depth range: it can never sink into a wall
const VS=`in vec2 auv;in float ao,k;
#ifdef ARM
in vec3 r;
#endif
#ifdef MO
in vec3 p2,n2;uniform float uMo;
#endif
uniform vec3 uOff;uniform mat4 uVP,uCam;centroid out vec3 vP,vR,vG;centroid out vec3 vN;centroid out vec2 vU;centroid out float vA;flat out float vK;out float vK2;
#ifdef BE
in float bi;uniform mat4 uQ[BE];
#endif
void main(){vec3 p=position,n=normal;
#ifdef BE
{mat4 A=uQ[int(bi+.5)];p=(A*vec4(p,1.)).xyz;n=mat3(A)*n;}
#endif
#ifdef MO
float q=clamp(uMo,0.,1.);p=mix(p,p2,q)+uOff*q;n=normalize(mix(n,n2,q));
#else
p+=uOff;
#endif
vG=p;
#ifdef ARM
vR=r;
#else
vR=position;
#endif
vU=auv;vA=ao;vK=k;vK2=k;
#ifdef WORLD
vec4 w=viewMatrix*modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(viewMatrix)*mat3(modelMatrix)*n;gl_Position=projectionMatrix*w;
#else
vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=uVP*w;${DEP}
#endif
}`;
const FS=`precision highp float;precision highp samplerCube;precision highp sampler2DShadow;precision highp sampler2DArray;centroid in vec3 vP,vR,vG;centroid in vec3 vN;centroid in vec2 vU;centroid in float vA;flat in float vK;in float vK2;out vec4 o;
uniform sampler2D tG,tH;uniform sampler2DArray tD;uniform samplerCube tProbe;uniform float uPMip,uAmb,uHands,uFlash,uSun,uLa;uniform mat4 uCam,modelMatrix;uniform vec3 uFlC,uFlP,uFlD,uBoP,uBoN,uBoC,uMz;${SUNV}
${NOI}
float D(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d+1e-6);}
vec3 lt(vec3 N,vec3 V,vec3 L,vec3 dif,vec3 F0,float ro){vec3 H=normalize(L+V);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.05),nh=max(dot(N,H),0.),a=ro*ro,k=a*.5;return(dif/3.14159+min(D(nh,a)*.25/((nv*(1.-k)+k)*(nl*(1.-k)+k)),24.)*(F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.)))*nl;}
float lum3(vec3 c){return dot(c,vec3(.3,.55,.15));}
// tangent frame from the picture itself: works for both hands and every bend
vec3 tn(vec3 N,vec2 u,vec2 d){vec3 p1=dFdx(vP),p2=dFdy(vP);vec2 a=dFdx(u),b=dFdy(u);vec3 q1=cross(p2,N),q2=cross(N,p1),t=q1*a.x+q2*b.x,s=q1*a.y+q2*b.y;float m=max(dot(t,t),dot(s,s));if(m<1e-30)return N;m=inversesqrt(m);return normalize(N+(t*d.x+s*d.y)*m);}
float tri(float x){return abs(fract(x)-.5)*2.;}
${BEADS}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 Ng=N,V=normalize(-vP),alb,F0=vec3(.04),she=vec3(0.),emi=vec3(0.),lam=vec3(0.);float ro,ao=1.,rim=1.;
#ifdef ARM
 ao=vA*vA*(3.-2.*vA);ao=mix(ao,1.,.08);
 if(vK2<11.5){ // glove: stretch knit on the back, synthetic leather in the hand, moulded pads, thread. tH: relief + cavity on top, zone/wear/thread below
  vec4 a=texture(tH,vec2(vU.x,vU.y*.6666667+.3333333)),m=texture(tH,vec2(vU.x*.5,vU.y*.3333333));vec3 dl=texture(tD,vec3(vU*5.1,0.)).xyz,dk=texture(tD,vec3(vU*4.75,1.)).xyz;
  float le=smoothstep(.62,.88,m.r),ru=smoothstep(.2,.42,m.r)*(1.-le),kn=1.-le-ru,w=m.g,st=smoothstep(.25,.7,m.b),cv=a.b;
  vec2 d=(a.xy-.50196)*2.1+((dl.xy-.50196)*1.15*le+(dk.xy-.50196)*1.7*kn+(dl.xy-.50196)*.25*ru)*(1.-st);N=tn(N,vU,d);
  alb=vec3(.0165,.0170,.0185)*(.55+.9*dk.z)*kn+vec3(.0125,.0122,.0122)*(.7+.6*dl.z)*le+vec3(.0100,.0102,.0107)*ru;ro=.86*kn+mix(.76,.56,smoothstep(.35,.75,w)*dl.z+.2*w)*le+mix(.50,.62,w)*ru;
  // rubbed high spots, dust in the creases, lighter thread
  float hi=smoothstep(.54,.72,cv),lo=smoothstep(.49,.30,cv);alb=mix(alb,vec3(.046,.043,.039),hi*w*(.55*le+.35*ru+.15*kn));alb=mix(alb,vec3(.078,.069,.056),smoothstep(.42,.95,w)*(.10+.32*lo+.16*kn*(1.-dk.z)));alb=mix(alb,vec3(.040,.040,.041),st*.85);ro=mix(ro,.78,st);
  ao*=clamp(1.-1.5*max(.5-cv,0.),.3,1.);F0=vec3(.042)*(1.-.45*kn-.22*le);she=vec3(.030,.031,.034)*(kn*(.5+.8*dk.z)+st*.5+.12*le);}
 else{ // sleeve: ripstop twill
  vec3 d=texture(tD,vec3(vU*27.8,2.)).xyz;float n1=v3(vR*vec3(34.,34.,26.)),n2=v3(vR*vec3(150.,150.,120.));N=tn(N,vU,(d.xy-.50196)*1.5);alb=mix(vec3(.0205,.0215,.0200),vec3(.0140,.0148,.0145),n1)*(.45+1.1*d.z);alb=mix(alb,vec3(.080,.071,.057),smoothstep(.45,.95,n1*.6+n2*.45)*.10);ro=.90;ao*=.55+.45*smoothstep(0.,.5,d.z);
  float z=abs(vR.y-.0935),sw=smoothstep(.0007,.0003,abs(z-.0018)),q=smoothstep(.15,.45,tri(vU.x*370.));alb=mix(alb,vec3(.030,.031,.030),sw*q*.8);ao*=1.-.25*sw*(1.-q);F0=vec3(.022);she=vec3(.018,.019,.019)*(.5+.8*d.z);
  // seam underneath, stitched patch on the elbow, pale where the cloth rubs, earth on the forearm
  vec2 e=vec2(vU.x-.1445,vU.y-.335);vec2 pq=abs(e)-vec2(.030,.052);float pd=length(max(pq,0.))+min(max(pq.x,pq.y),0.)-.012,es=abs(vU.x-.232),fo=smoothstep(.95,.55,vA),s1=smoothstep(.0011,.0004,min(es,abs(pd))),s2=smoothstep(.0006,.0002,min(abs(es-.0035),abs(pd+.0035)))*smoothstep(.2,.45,tri((abs(pd+.0035)<abs(es-.0035)&&abs(pq.x)<abs(pq.y)?vU.x:vU.y)*300.));
  alb*=1.-.55*s1;alb=mix(alb,vec3(.040,.041,.038),s2*.7);alb*=1.-.45*fo;alb=mix(alb,alb*1.9+.004,smoothstep(.95,1.,vA)*smoothstep(.35,.85,n2)*.16);alb=mix(alb,vec3(.052,.042,.030)*(.5+.9*n2),smoothstep(.40,.95,v3(vR*vec3(11.,11.,8.)+2.)*.55+n2*.25+n1*.1+.24*smoothstep(.02,-.05,pd))*.36);ao*=mix(1.,vA*vA,.6);ro-=.04*s1;}
#else
 vec3 t=texture(tG,vU).rgb;ao=mix(t.r,t.g,uHands);ao=mix(ao,1.,(1.-uHands)*.45);ao=mix(ao*ao,ao,.45);float w=t.b,k=vK;
 // tiles laid on from the side the surface faces
 mat3 OM=mat3(modelMatrix);
#ifdef WORLD
 OM=mat3(viewMatrix)*OM;
#endif
 vec3 No=transpose(OM)*N,aN=abs(No),gx=dFdx(vR),gy=dFdy(vR),Tx,Ty;vec2 q,q1,q2;if(aN.x>aN.y&&aN.x>aN.z){q=vR.zy;q1=gx.zy;q2=gy.zy;Tx=OM[2];Ty=OM[1];}else if(aN.y>aN.z){q=vR.zx;q1=gx.zx;q2=gy.zx;Tx=OM[2];Ty=OM[0];}else{q=vR.xy;q1=gx.xy;q2=gy.xy;Tx=OM[0];Ty=OM[1];}
#define DT(l,s) textureGrad(tD,vec3(q*s,l),q1*s,q2*s).xyz
 vec3 mt=DT(3.,8.3);float sc=mt.r,sm=mt.g,gr=mt.b,n1=v3(vR*62.),fp=length(gx)+length(gy),fe=1.-.85*smoothstep(.0007,.0022,fp),ew=smoothstep(.22,.66,w*(.55+.55*n1+.5*gr)+sc*.22*step(.06,w))*fe; // worn edges thinner than a pixel would crawl
 vec2 bu=vec2(0.);
 if(k<.5){ // the working metal of the long guns: phosphate that wears through to steel
#ifdef SG
  alb=vec3(.021,.0215,.023);F0=vec3(.115,.118,.124);ro=.40+.16*sm;
#else
  alb=vec3(.016,.0165,.0175);F0=vec3(.075,.077,.082);ro=.42+.17*sm;
#endif
  alb*=.75+.5*gr;float s=smoothstep(.25,.9,sc);F0=mix(F0,vec3(.33,.32,.31),max(ew*.85,s*.30));alb*=1.-.8*ew;ro=mix(ro,.33+.12*gr,max(ew,s*.5));}
 else if(k<1.5){vec3 g=DT(4.,24.);bu=(g.xy-.50196)*(.95-.55*ew);alb=vec3(.0175,.0175,.0180)*(.75+.5*g.z);alb=mix(alb,vec3(.050,.048,.046),max(ew*.6,smoothstep(.3,.9,sc)*.35));ro=.56+.14*sm-.14*ew;}
 else if(k<2.5){alb=vec3(.0125,.0127,.0135);F0=vec3(.058,.059,.063);ro=.36+.16*sm+.05*gr;float s=smoothstep(.3,.95,sc);F0=mix(F0,vec3(.42,.42,.43),max(ew*.8,s*.22));ro=mix(ro,.36,ew);}
 else if(k<3.5){alb=vec3(.010);F0=vec3(.50,.485,.47)*(.66+.34*n1);ro=.25+.17*sm+.16*sc;F0*=1.-.35*smoothstep(.6,.2,t.g);}
 else if(k<4.5){vec3 g=DT(4.,16.);bu=(g.xy-.50196)*.6;alb=vec3(.0120)*(.8+.4*g.z);ro=.78;}
 else if(k<6.5){alb=vec3(.02,.012,.004);F0=vec3(.80,.56,.23)*(.62+.38*sm);ro=.22+.20*sm+.15*sc;ao=mix(ao,1.,.45);
#ifdef KA
  if(k<5.5){alb=vec3(.085,.040,.022);F0=vec3(.80,.46,.30)*(.62+.38*sm);}else{alb=vec3(.105,.070,.024)*(.7+.6*n1);F0=vec3(.84,.60,.27)*(.60+.40*sm)*(.80+.3*n1);}ro=.30+.18*sm+.14*sc;ao*=.45+.55*t.g; // brass that has been handled, copper of the bullet
#endif
 }
 else if(k<7.5){alb=vec3(.60,.59,.55)*(.8+.3*gr);ro=.6;}
 else if(k<8.5){alb=mix(vec3(.040,.041,.028),vec3(.027,.028,.020),n1)*(.85+.3*gr);ro=.55+.18*sm;float s=smoothstep(.3,.9,sc);alb=mix(alb,vec3(.075,.070,.055),s*.5);F0=mix(F0,vec3(.30,.29,.27),ew*.8);alb*=1.-.6*ew;ro=mix(ro,.38,ew);
#ifdef KA
  { // the ammunition box: thick olive paint over red primer, pressed panels, stencil, grime in the corners
   float n2=v3(vR*210.),n3=v3(vR*21.),f1=smoothstep(.0016,.0005,fp);alb=mix(vec3(.060,.061,.037),vec3(.040,.043,.028),n3)*(.80+.35*gr);ro=.50+.20*sm+.08*n3;F0=vec3(.04);
   bool tp=aN.y>.7;vec2 pc=aN.x>.7?vec2(-.110,-.071):vec2(-.073,-.071),d=q-pc,hh=vec2(aN.x>.7?.0285:.0255,.0245),e=abs(d)-hh+.007;float sd=length(max(e,0.))+min(max(e.x,e.y),0.)-.007,sl=tp?0.:max(1.-abs(sd)/.0019,0.);
   if(sl>0.){vec2 g=e.x>0.&&e.y>0.?normalize(e+1e-5):e.x>e.y?vec2(1.,0.):vec2(0.,1.);bu+=g*sign(d+1e-6)*sl*.85;}
   float gv=tp?0.:smoothstep(.0045,.0010,abs(sd-.0022)),lw=smoothstep(-.090,-.110,vR.y);ao*=1.-.30*gv;
   if(aN.z>.7&&vR.z>-.08||aN.x>.7&&vR.x<-.1){vec2 uv=(q-vec2(pc.x,-.0735))/vec2(aN.x>.7?-.050:.050,.025)+.5;uv.x=clamp(uv.x,0.,1.);if(uv.y>0.&&uv.y<1.){float m=texture(tG,vec2(uv.x,.502+uv.y*.496)).r;m*=smoothstep(.20,.55,n2*.5+n1*.35+.25*gr);alb=mix(alb,vec3(.33,.29,.115),m*.62);}}
   float wc=w*(.45+.75*n1)+.42*n2*step(.02,w)+sc*.18,pr=smoothstep(.50,.62,wc)*f1,ba=smoothstep(.66,.78,wc)*f1,s2=smoothstep(.50,.95,sc);
   alb=mix(alb,vec3(.105,.030,.016),pr*.75);alb=mix(alb,vec3(.020),ba);F0=mix(F0,vec3(.34,.33,.31),ba);ro=mix(ro,.36+.2*n2,ba);alb=mix(alb,vec3(.125,.115,.085),s2*.45);
   float gi=clamp(gv*.6+lw*.55+smoothstep(.75,.35,t.g)*.8,0.,1.)*(.35+.9*n3)*(1.-ba);alb=mix(alb,vec3(.030,.024,.017),gi*.75);ro=mix(ro,.82,gi*.7);}
#endif
 }
 else if(k<9.5){alb=vec3(.016,.0165,.018);F0=vec3(.10,.105,.115);ro=.5;}
 else if(k<10.5||abs(vR.x)<.0052){ // deep blueing: a dark mirror under finger marks, bare steel on the edges and where the cylinder drags
  alb=vec3(.0145,.0152,.0172);F0=vec3(.185,.198,.228)*(.80+.4*n1);ro=.25+.22*sm*sm+.05*gr;ew=smoothstep(.13,.46,w*(.6+.5*n1+.5*gr))*fe;float s=smoothstep(.16,.75,sc);
  F0=mix(F0,vec3(.52,.50,.48),clamp(ew*1.1+s*.42,0.,1.));ro=mix(ro,.27+.10*gr,max(ew,s*.6));if(k>10.5){float e=abs(vR.x);ao=mix(ao,1.,.30)*mix(.25,1.,smoothstep(.0052,.0046,e));F0=mix(F0,vec3(.46,.45,.43),.35*sm);}}
 else if(k<11.5){ // oiled walnut, cut checkering on the panels
  vec3 g=textureGrad(tD,vec3(vR.yz*vec2(1.,1.)*vec2(4.,9.)+vR.x*3.,5.),gx.yz*vec2(4.,9.),gy.yz*vec2(4.,9.)).xyz;float lu=smoothstep(.15,.85,g.x);ao=mix(ao,1.,.30);alb=mix(vec3(.046,.0205,.0110),vec3(.165,.082,.041),lu);bu=(g.yz-.50196)*.45;ro=.33+.16*sm+.10*(1.-lu);
  vec2 b=vec2(-vR.z,vR.y)-vec2(-.0520,-.0560),e1=vec2(-.265,-.964),e2=vec2(.964,-.265);float u=dot(b,e1),v=dot(b,e2);float in1=min(min(u-.004,.066-u),min(v+.0175+.05*u*.0,.0125-v-.10*max(.02-u,0.)));if(aN.x>.55){float ed=smoothstep(.0012,.0004,abs(in1));float on=smoothstep(0.,.0005,in1);vec2 c=vec2(u*.5+v,u*.5-v)*720.;vec2 fw=fwidth(c);float fa=on*clamp(1.6-1.6*max(fw.x,fw.y),0.,1.);float h=min(tri(c.x),tri(c.y));vec2 s=tri(c.x)<tri(c.y)?vec2(.5,1.)*sign(.5-fract(c.x)):vec2(.5,-1.)*sign(.5-fract(c.y));vec2 gd=(e1*s.x+e2*s.y)*.62*fa;bu+=vec2(gd.x,-gd.y);alb*=mix(1.,.40+.95*h,fa)*mix(1.,.72,on);ro=mix(ro,.52,on);ao*=1.-.55*ed;alb=mix(alb,vec3(.20,.105,.055),on*fa*smoothstep(.75,1.,h)*.35);}
  alb=mix(alb,vec3(.17,.095,.055),ew*.5);ro=mix(ro,.5,ew*.5);}
 else{alb=vec3(.35);F0=vec3(.3);ro=.10;lam=vec3(1.,.96,.88)*uLa*34.;}
 if(k<5.5||k>9.5&&k<11.5){float up=dot(N,normalize(transpose(mat3(uCam))*vec3(0,1,0))),du=smoothstep(.2,.95,up)*smoothstep(.45,.85,n1*.6+gr*.35)*.10+smoothstep(.75,.35,t.g)*.10*n1;alb=mix(alb,vec3(.10,.09,.075),du);F0*=1.-du*1.5;ro=mix(ro,.85,du*1.6);}
 N=normalize(N+Tx*bu.x+Ty*bu.y);
#endif
#ifndef WORLD
#ifdef ARM
#define SPLN uSpl.x
#else
#define SPLN uSpl.y
#endif
 if(SPLN>.004){float b=beads(vR,SPLN);alb=mix(alb,vec3(.050,.0026,.0020),b);F0=mix(F0,vec3(.035),b);she*=1.-b;ro=mix(ro,.30,b);}
#endif
 {float f=dot(N,V);if(f<.10)N=normalize(N+V*(.10-f));} // no normal looks away from the eye: that is what sparkled along the outlines
 // glints narrower than a pixel become a rougher surface instead of sparkle
 {vec3 a=dFdx(N),b=dFdy(N);ro=clamp(sqrt(sqrt(ro*ro*ro*ro+min((dot(a,a)+dot(b,b))*.30,.20))),.07,1.);}
 
#ifndef ARM
 {float f=smoothstep(.10,.42,dot(N,V));F0=mix(min(F0,vec3(.07)),F0,f);ro=mix(max(ro,.55),ro,f);rim=mix(.10,1.,smoothstep(.12,.50,dot(N,V)));} // bright rims one pixel wide would crawl: a side seen edge-on is one sample wide and mirrors the sun
#endif
 vec3 dif=alb,Nw=mat3(uCam)*N,Rw=mat3(uCam)*reflect(-V,N);float nv=clamp(dot(N,V),.001,1.);
 vec3 E=textureLod(tProbe,Nw,uPMip-1.35).rgb*uAmb,S=min(textureLod(tProbe,Rw,sqrt(ro)*(uPMip-1.)).rgb,vec3(14.))*uAmb*rim;
 vec4 rr=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);vec2 AB=vec2(-1.04,1.04)*(min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y)+rr.zw;float so=clamp(pow(nv+ao,exp2(-16.*ro-1.))-1.+ao,0.,1.)*clamp(1.+1.6*dot(reflect(-V,N),Ng),0.,1.)*mix(ao*ao,1.,smoothstep(.05,.55,nv)); // a grazing glance out of a gap sees the neighbour, not the sky

 vec3 c=lam+emi*(uAmb*.5*lum3(textureLod(tProbe,vec3(0,1,0),uPMip-1.).rgb)+.035+uFlC.r*.02)+dif*E*ao+S*(F0*AB.x+AB.y)*so+she*E*pow(1.-nv,3.)*ao;
#ifdef WORLD
 {vec3 l=(viewMatrix*vec4(uFlP,1.)).xyz-vP;float d=length(l);l/=d;float an=acos(clamp(dot(-l,mat3(viewMatrix)*uFlD),-1.,1.));c+=uFlC*(exp(-an*an/.0072)+exp(-an*an/.075)*.2+.004)/(d*d+.12)*lt(N,V,l,dif,F0,max(ro,.2))*ao;}
#else
 // a trace of the lamp spills back over the weapon
 c+=uFlC*.020*(lt(N,V,normalize(vec3(-.30,.42,.30)),dif,F0,max(ro,.3))+she*.3*pow(1.-nv,2.))*ao;
 // the sun, kept out of creases and off what the other parts cover
 if(uSun>0.&&uSunC.r>.001){vec3 pw=(uCam*vec4(vP,1.)).xyz,l=transpose(mat3(uCam))*uSunD;float ms=clamp(max(dot(Ng,l),0.)+2.*ao*ao-.55,0.,1.);c+=uSunC*3.14159*uSun*sun1(pw+uSunD*.05)*ms*rim*(lt(N,V,l,dif,F0,max(ro,.17))+she*.5*pow(1.-nv,3.)*max(dot(N,l),0.));}
#endif
 vec3 bp=(inverse(uCam)*vec4(uBoP,1.)).xyz-vP;float db=dot(bp,bp);bp/=sqrt(db);c+=uBoC*(dif/3.14159*(.35+.65*max(dot(N,bp),0.))+(F0*AB.x+AB.y)*.55*(1.-ro*.6)*pow(max(dot(reflect(-V,N),bp),0.),mix(26.,3.,ro)))/(db+.45)*ao;
 {vec3 l=uMz-vP;float d=dot(l,l);l/=sqrt(d);c+=uFlash*vec3(1.,.62,.30)*lt(N,V,l,dif,F0,max(ro,.3))*2.2/(d+.02)*ao;}
 o=vec4(min(c,vec3(120.)),0.);}`;
const LF=`precision highp float;precision highp samplerCube;in vec3 vP;in vec2 u;out vec4 o;uniform sampler2D tS;uniform samplerCube tProbe;uniform mat4 uCam;uniform float uOn,uAmb,uMag,uGlow;uniform vec2 uEye;uniform vec3 uLight;
void main(){float r=length(u);if(r>1.)discard;
 // coated glass when nobody looks through it
 vec3 Vw=mat3(uCam)*normalize(vP);vec3 R=reflect(Vw,mat3(uCam)*normalize(vec3(u*.42,1.)));vec3 R2=reflect(Vw,mat3(uCam)*normalize(vec3(-u*.75,1.)));float fr=pow(1.-min(abs(dot(Vw,mat3(uCam)*vec3(0.,0.,1.))),1.),2.);vec3 c=min(textureLod(tProbe,R,.8).rgb,vec3(9.))*uAmb*mix(vec3(.035,.060,.150),vec3(.110,.050,.150),smoothstep(.25,1.,r))*(.55+1.6*fr)+min(textureLod(tProbe,R2,2.2).rgb,vec3(9.))*uAmb*vec3(.012,.034,.022)*smoothstep(1.,.55,r)+vec3(.0008);
 if(uOn>.001){ // the picture: exit pupil slides against the tube as the eye leaves the axis
  vec2 q=u*(1.+.035*r*r);vec2 uv=q*.5+.5;vec2 ca=u*r*r*.0065;vec3 s=vec3(texture(tS,uv+ca).r,texture(tS,uv).g,texture(tS,uv-ca).b);
  float e=smoothstep(1.0,.88,length(u+uEye*2.1))*smoothstep(1.0,.93,length(u-uEye*.5));s*=e;
  // reticle in the second focal plane: heavy posts, hairlines, mil dots, lit centre
  vec2 a=abs(u);float w=fwidth(u.x)*.9;float hl=max(smoothstep(.0045+w,.0045,a.y)*step(a.x,.98),smoothstep(.0045+w,.0045,a.x)*step(a.y,.98));float ps=max(smoothstep(.014+w,.014,a.y)*step(.42,a.x),smoothstep(.014+w,.014,a.x)*step(.42,a.y)*step(u.y,0.));
  float d=0.;for(int i=1;i<5;i++){float k=float(i)*.085;d=max(d,smoothstep(.011+w,.011,length(vec2(a.x-k,u.y))));d=max(d,smoothstep(.011+w,.011,length(vec2(u.x,a.y-k))));}
  s*=1.-.96*max(max(hl,ps),d);float ct=max(smoothstep(.0055+w,.0045,a.y)*step(a.x,.075),smoothstep(.0055+w,.0045,a.x)*step(a.y,.075));s=mix(s,uLight*vec3(1.,.035,.09)*3.2+vec3(.004,0.,0.),ct*uGlow);
  c=mix(c,s*.95+c*.035,uOn);}
 c*=smoothstep(1.,.965,r);o=vec4(c,0.);}`;
const FF=`precision highp float;in vec2 u;out vec4 o;uniform float s,a,kind;${NOI}
// torn fire: orange, only its heart is pale. The brightness has a ceiling, so the tone curve never turns it white
void main(){float r=length(u),f;vec2 d=u/max(r,1e-3);if(kind<.5){float n=v3(vec3(d*1.5+3.,s*7.)),m=v3(vec3(d*4.+u*3.+9.,s*3.)),R=.17+.90*n*n+.28*m*n,q=r/R;f=exp(-q*q*2.6)*(.25+1.5*v3(vec3(u*7.+5.,s*5.))*m)*1.5+exp(-r*r*70.)*1.2;}else{float y=u.x*.5+.5;float t=v3(vec3(u.x*3.5-s*3.,u.y*3.,s*9.)),t2=v3(vec3(u.x*9.-s*5.,u.y*9.,s*4.));float w=.14+.45*y,q=(u.y+(t-.5)*.7*y)/w;f=exp(-q*q*3.)*smoothstep(0.,.04,y)*pow(max(1.-y,0.),1.9)*smoothstep(.18,.75,t*.6+t2*.55)*1.6;}
 f=1.-exp(-1.4*f*smoothstep(1.,.6,r));vec3 c=mix(vec3(1.,.29,.05),vec3(1.,.60,.21),smoothstep(.2,.9,f))*f*a;o=vec4(c,0.);}`;
// tiles of leather, knit, twill, metal, polymer and walnut as layers of one texture
async function tiles(u,z,an){const b=await(await fetch(u)).blob(),i=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),n=Math.round(i.height/i.width),w=i.width,c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d',{willReadFrequently:true}),o=new Uint8Array(z*z*4*n);for(let k=0;k<n;k++){x.drawImage(i,0,k*w,w,w,0,0,z,z);o.set(x.getImageData(0,0,z,z).data,z*z*4*k)}i.close?.();c.width=c.height=1;const t=new T.DataArrayTexture(o,z,z,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.needsUpdate=true;return t}
export async function loadRifle(G,{half,tex}){const J=await(await fetch('gun/gun.json')).json(),B=await(await fetch('gun/gun.bin')).arrayBuffer(),[t,t2,t3,tH,tD]=await Promise.all([tex('gun/gun.jpg',0,half?1024:2048),tex('gun/sg.jpg',0,1024),tex('gun/rv.jpg',0,1024),tex('gun/hand.jpg',0,half?1024:2048),tiles('gun/det.jpg',half?512:1024,8)]);return{J,B,t,t2,t3,tH,tD,G,half}}
export class Rifle{
 constructor(R,scn){const{J,B,G,half}=R;this.G=G;this.root=new T.Group;this.root.matrixAutoUpdate=false;scn.add(this.root);this.muzzle=V();this.fwd=V(0,0,-1);this.nod=V();this.hr=this.bs=-1;this.kick=0;this.low=0;this.mo=0;this.ang=0;this.sl=0;this.cyc=-1;this.rl=-1;this.fl=0;this.mag=5;this.zi=0;this.zoom=4;this.zt=4;
  this.u={tG:{value:R.t},tH:{value:R.tH},tD:{value:R.tD},tProbe:{value:null},uPMip:{value:7},uAmb:{value:1},uHands:{value:1},uFlash:{value:0},uSun:{value:0},uLa:{value:0},uSpl:SPL,uFlP:G.uFlP,uFlD:G.uFlD,tSun:G.tSun,uSunN:G.uSunN,uSunM:G.uSunM,uSunC:G.uSunC,uSunD:G.uSunD,uCam:{value:new T.Matrix4},uVP:{value:new T.Matrix4},uMz:{value:V()},uFlC:G.uFlC,uBoP:G.uBoP,uBoN:G.uBoN,uBoC:G.uBoC};this.P={};
  const mk=(n,def={},ov={})=>{const q=J[n],g=new T.BufferGeometry(),A=(o,s)=>new T.BufferAttribute(new Float32Array(B,o,q.n*s),s);g.setAttribute('position',A(q.p,3));g.setAttribute('normal',A(q.nr,3));g.setAttribute('auv',A(q.uv,2));g.setAttribute('ao',A(q.ao,1));g.setAttribute('k',A(q.k,1));for(const e of['r','p2','n2'])if(q[e]!=null)g.setAttribute(e,A(q[e],3));g.setIndex(new T.BufferAttribute(new Uint32Array(B,q.ix,q.i),1));
   const u={...this.u,...ov,uOff:{value:V()},uMo:{value:0}},m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:u,defines:def,side:def.ARM?T.FrontSide:T.DoubleSide}));m.frustumCulled=false;m.layers.set(2);m.renderOrder=-5;m.matrixAutoUpdate=false;this.root.add(m);this.P[n]={m,u};return m};
  mk('gun');mk('bolt');mk('mag');mk('trig');mk('right',{ARM:1,MO:1});mk('left',{ARM:1});const g2={tG:{value:R.t2}};for(const n of['sgun','rotor','mbox','belt'])mk(n,{SG:1},g2);mk('left2',{ARM:1});const g3={tG:{value:R.t3}};for(const n of['rev','cyl','ham','rtr','tl0','tl1','tl2'])mk(n,{},g3);mk('duo',{ARM:1});this.ca=0;this.ct=0;this.hm=0;this.torch=V();this.tdir=V(0,0,-1);this.rot=0;this.vx=0;this.w=2;this.want=2;this.sw=0;const cg=n=>{const q=J[n],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(B,q.p,q.n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(B,q.nr,q.n*3),3));g.setIndex(new T.BufferAttribute(new Uint32Array(B,q.ix,q.i),1));return g};this.caseG=cg('case');this.gb=new Gurt(this);this.pick();
  // the round picture in the eyepiece
  const s=half?512:768;this.rt=new T.WebGLRenderTarget(s,s,{type:T.HalfFloatType,samples:4});this.cam=new T.PerspectiveCamera(8,1,.12,400);this.cam.layers.enable(1);
  const pv=`out vec3 vP;out vec2 u;uniform mat4 uVP;void main(){u=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=uVP*w;${DEP}}`;
  this.lu={tS:{value:this.rt.texture},tProbe:this.u.tProbe,uCam:this.u.uCam,uVP:this.u.uVP,uAmb:this.u.uAmb,uOn:{value:0},uMag:{value:4},uGlow:{value:1},uEye:{value:new T.Vector2},uLight:{value:V(1,1,1)}};
  const lens=new T.Mesh(new T.PlaneGeometry(.0404,.0404),new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:pv,fragmentShader:LF,uniforms:this.lu,side:T.DoubleSide}));lens.position.set(0,SY,EYE);this.lens=lens;
  this.fm=[0,1,2,3].map(i=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:pv,fragmentShader:FF,uniforms:{uVP:this.u.uVP,s:{value:0},a:{value:0},kind:{value:i?1:0}},side:T.DoubleSide}));m.visible=false;m.renderOrder=20;return m});
  for(const m of[lens,...this.fm]){m.frustumCulled=false;m.layers.set(2);this.root.add(m)}
  const z=()=>({x:0,v:0});this.sp={back:z(),pit:z(),yaw:z(),rol:z(),cp:z(),cr:z(),cy:z()};this.oa=0;this.shock=0;this.hands(z);this.pick()}
 // 0: rifle, 1: minigun. The weapon goes down, the other one comes up.
 pick(){const s=this.w;for(const n in this.P)this.P[n].m.visible=n=='right'||[/^(gun|bolt|mag|trig|left|tl1)$/,/^(sgun|rotor|mbox|belt|lade|deck|trig|left2|tl2)$/,/^(rev|cyl|ham|rtr|duo|tl0)$/][s].test(n);if(this.lens)this.lens.visible=!s;if(this.cs){this.star.visible=s==2;this.arm.visible=this.rod.visible=this.ld.visible=this.hol.visible=false;this.lf.s=0;for(const c of this.cs){c.s=0;c.m.visible=false}}this.zt=[4,1.35,1.2][s];this.zoom=this.zt;this.cyc=-1;this.busy=false;this.dw=0;if(this.W)this.W.up.x=1,this.W.up.v=0}
 change(w){if(this.want==w)return 0;if(this.want==this.w){this.s0=this.sw;this.x0=this.W.up.x}this.want=w;this.sd=1;return 1}
 // the supporting hand lets go before a weapon is put away and finds the next one when it is already on its way up. 1 = off the weapon
 off(dt,snd){const t0=[.13,.16,.09][this.w],t1=[.33,.38,.25][this.w];if(this.want!=this.w)return this.of1=Math.max(this.of1||0,ss(.05,.75,this.sw));const a=this.dw;this.dw=Math.min(9,a+dt);if(a<t1&&this.dw>=t1){snd.play('w_fass',.24);this.W.ly.v+=.045;this.W.ar.v+=.45}return this.of1=this.dw>=t1?0:Math.min(a<t0?1:9,1-ss(t0,t1,this.dw))}
 // one of the long weapons as it hangs or lies in the world
 show(w,tp){const g=new T.Group;for(const n of[['gun','bolt','mag','trig','tl1'],['sgun','rotor','mbox','belt','lade','deck','trig','tl2']][w]){const o=this.P[n].m,m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,defines:{...o.material.defines,WORLD:1},uniforms:{...o.material.uniforms,...(o.material.uniforms.uQ?{uQ:{value:o.material.uniforms.uQ.value.map(m=>m.clone())}}:{}),uOff:{value:V()},uAmb:{value:1},tProbe:tp,uHands:{value:1},uFlash:{value:0},uLa:{value:0}}});const q=new T.Mesh(o.geometry,m);q.layers.set(1);g.add(q)}return g}
 // ---------- the hands: poses that touch the parts, and the way between them (r = share of the reload, tools/posen.py fitted the grips)
 hands(z){{const m=this.P.right.m,g=m.geometry.clone(),q=m.material;this.gloveR={g,m:new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader,defines:{...q.defines},uniforms:{...q.uniforms,uOff:{value:V()},uMo:{value:0}},side:q.side}),vs:q.vertexShader};this.gloveL=this.P.left.m.geometry.clone()}const A=this.A={};for(const n of['right','left','left2','duo'])A[n]=new H.Arm(this.P[n].m,n!='right');this.W={up:z()};for(const n of['ay','ap','ar','lx','ly','lz','rp','rr','cy','fa','oy','op','or','ey','ep','el','psh','tr','ty','ix','g1','g2','np','ny','nr'])this.W[n]=z();this.W.rl=[0,1,2,3,4,5].map(z);this.of={p:0,y:0,r:0};this.sq=0;this.fi=0;this.fd=0;this.ow=z().x;this.bd=null;
  for(const n in A){const a=A[n];a.o=H.copy(a.n0);a.last=H.copy(a.n0)}
  const L=A.left,D=A.duo,M=A.left2,R=A.right,mv=H.move,G=this.K={},gr=(a,n)=>{const g=GR[n];return{p:V(...g.p),q:new T.Quaternion(...g.q),L:a.fingers(g.a)}},wh=(o,r,c,d=[0,0,0])=>{const q=new T.Quaternion().setFromEuler(new T.Euler(...r)),x=H.copy(o),e=V(...c);x.p.sub(e).applyQuaternion(q).add(e).add(V(...d));x.q.premultiply(q);return x}; // wh: turned about a point of the weapon, then moved
  // right hand: index laid along the frame, or on the trigger, or squeezing it; on the bolt ball
  {const n=R.n0,f=R.fingers({ix:[-.02,.16,.12],md:[0,0,0],rg:[0,0,0],pk:[0,0,0],th:[[0,0,0],0,0]},{ix:-.05});G.reg=f.slice(3,6);G.trg=n.L.slice(3,6);const q=R.fingers({ix:[.24,.80,.62],md:[0,0,0],rg:[0,0,0],pk:[0,0,0],th:[[0,0,0],0,0]}),q0=R.fingers({ix:[.22,.62,.45],md:[0,0,0],rg:[0,0,0],pk:[0,0,0],th:[[0,0,0],0,0]});G.sqz=[3,4,5].map(i=>q0[i].invert().multiply(q[i]))}
  // cam: a place in front of the body instead of on the weapon
  const cam=o=>(o.cam=1,o),half={ix:[.45,.6,.35],md:[.5,.65,.4],rg:[.55,.7,.4],pk:[.6,.7,.4],th:[[.25,-.05,.35],.25,.2]},flat={ix:[.10,.18,.12],md:[.08,.18,.12],rg:[.10,.20,.14],pk:[.14,.24,.16],th:[[.10,-.20,.10],.12,.08]},fist={ix:[1.05,1.25,.75],md:[1.15,1.35,.8],rg:[1.2,1.35,.8],pk:[1.2,1.3,.8],th:[[.55,.15,.55],.45,.45]};
  G.half=half;G.flat=flat;G.fist=fist;
  const belt=a=>cam(L.place([-.45,-.75,.48],[.9,-.1,-.35],[-.15,-.35,-.15],[-.010,.016,-.02],a));
  {// rifle: thumb on the catch, the old magazine rocks out rear edge first and is let go below, a full one hooks in with its front edge, is rocked home and gets a slap
   const mag=gr(L,'mag'),sl=gr(L,'slap'),n=L.n0,f=[0,-.046,-.152],so=L.fingers({ix:[.42,.35,.2],md:[.42,.35,.2],rg:[.42,.38,.2],pk:[.45,.4,.25],th:[[-.10,-.38,.10],.05,.05]}),op={...mag,L:so},mx=(a,d)=>mv({...H.mix(H.copy(n),n,a,.5),L:so},d),c=[.55,-.35,-.42],ct={...mag,L:mag.L.slice()};G.mag=mag;ct.L[1]=ct.L[1].clone().multiply(new T.Quaternion().setFromAxisAngle(V(...c).normalize(),.16));
   G.kl=[[0,n,1],[.030,mv({...n,L:so},[.002,-.014,.006])],[.080,mx(mag,[.002,-.030,.0])],[.128,mv(op,[.003,-.017,-.010])],[.160,mag,1,1],[.178,wh(ct,[-.012,0,0],f),1],[.205,wh(mag,[-.10,0,0],f,[0,-.004,.001])],[.250,wh(mag,[-.17,.02,.02],f,[-.002,-.046,.012])],[.310,wh(mag,[-.10,.10,.22],f,[-.050,-.125,.045])],[.365,wh(mag,[.10,.16,.42],f,[-.105,-.255,.085])],[.400,wh({...mag,L:H.mix(H.copy(mag),mag,op,.8).L},[.20,.16,.45],f,[-.125,-.33,.10])],[.455,belt(fist)],[.492,mv({...belt(fist),L:mag.L},[.004,-.022,.004]),1],[.560,wh(mag,[.34,.12,.42],f,[-.070,-.170,.050])],[.612,wh(mag,[.27,.05,.14],f,[-.018,-.062,.010])],[.640,wh(mag,[.24,.015,.03],f,[-.003,-.026,-.007])],[.664,wh(mag,[.17,0,0],f,[0,-.006,-.001]),1],[.700,mag,1],[.716,wh(mag,[.006,0,0],f),1],[.733,mv({...mag,L:sl.L},[.002,-.028,-.004])],[.752,mv({...sl,L:sl.L},[-.010,-.050,.004],[-.06,0,.06])],[.768,mv(sl,[-.004,-.050,.006],[-.05,0,.04])],[.790,sl,1],[.806,mv(sl,[-.001,-.009,.001])],[.862,mx(sl,[.004,-.050,.004])],[.920,mv({...n,L:so},[.002,-.015,.006])],[.965,n,1,1],[1,n,1]]}
  {// minigun: cover, box on its handle, belt, cover. All of it in gurt.js
   this.gb.poses(M);G.km=this.gb.k}
  {// revolver: fingers push the cylinder out and keep it, the thumb strikes the rod, down to the belt, ten rounds in one go, twist, let go, shut it with the flat hand
   const g=k=>gr(D,k),o0=g('op0'),o1=g('op1'),r0=g('rod0'),r1=g('rod1'),ld=g('load'),s1=g('sh1'),s0=g('sh0'),n=D.n0,so=D.fingers(half),c=this.cyl(OA),C=[c.x,c.y,0];G.load=ld;G.rod=c;
   const op=(o,d,r)=>mv({...o,L:so},d,r),fa=D.fingers({...flat,th:[[-.05,-.30,.20],.05,.05]}),up=mv({...r0,L:r0.L.map((q,i)=>i<3?q.clone().slerp(D.fingers({...half,th:[[-.25,-.35,.35],.05,.05]})[i],.75):q)},[-.004,-.002,-.010],[-.10,0,.05]),fl={...ld,L:D.fingers({...half,th:[[.05,-.25,.35],.15,.1]})},ms=mv({...H.mix(H.copy(s1),s1,s0,.5),L:fa},[-.010,.004,0]);
   G.kr=[[0,n,1],[.030,mv({...n,L:fa},[-.026,-.020,-.004],[0,0,.08])],[.068,mv({...o0,L:fa},[-.010,-.044,-.004],[0,0,.06])],[.094,mv({...o0,L:so},[-.001,-.012,0])],[.114,o0,1,1],[.122,mv(o0,[-.0012,0,0]),1],[.150,mv({...o0,L:so},[-.010,-.046,.002])],[.180,mv({...o1,L:fa},[-.012,-.038,-.008])],[.210,o1,1,1],[.246,up,1],[.262,mv(up,[0,.001,-.002]),1],[.284,r1,1],[.306,mv(r1,[0,0,.0008]),1],[.336,mv({...o1,L:fa},[-.010,-.040,-.012])],[.362,mv({...o1,L:so},[-.050,-.100,.010])],[.415,belt(half)],[.440,belt(fist)],[.462,mv({...belt(fist),L:ld.L},[.004,-.020,.004]),1],[.540,wh(ld,[.34,-.30,.42],C,[-.052,-.060,.098])],[.584,wh(ld,[.10,-.10,.16],C,[-.0070,.0045,.034])],[.602,wh(ld,[.045,.050,-.05],C,[.0030,-.0028,.0262])],[.622,wh(ld,[-.012,-.012,.02],C,[-.0006,.0006,.0235]),1],[.668,ld,1],[.676,wh(ld,[0,0,.05],C),1],[.712,wh(ld,[0,0,-.42],C),1],[.738,wh(fl,[0,0,-.30],C,[-.010,-.002,.014])],[.762,mv({...ld,L:fa},[-.036,-.006,.012])],[.780,mv({...s1,L:fa},[-.024,-.004,.006])],[.796,s1,0,1],[.802,mv(s1,[.0008,.0005,0]),1],[.834,ms],[.866,s0,1],[.880,mv(s0,[.0006,0,0]),1],[.904,mv({...s0,L:fa},[-.030,-.010,.006])],[.938,mv({...n,L:fa},[-.034,-.014,-.006],[0,0,.10])],[.970,n,1,1],[1,n,1]]}
  // running with the revolver in one hand, the free arm swings
  G.run=cam(D.place([-.30,-.42,.86],[.92,.06,-.10],[-.150,-.215,-.300],[-.010,.016,-.02],fist));
  // the free hand beside the body while a weapon is put away or drawn
  G.frei=[L,M,D].map(a=>[mv({...a.n0,L:a.fingers(half)},[-.022,-.034,.022]),this.gb.place(a,[-.42,-.60,.66],[.75,-.35,-.40],[-.13,-.36,-.30],[-.004,.018,-.05],half)]);
  G.bolt=R.p2;{const t=GR.lat,f=R.fingers({ix:[0,0,0],md:[0,0,0],rg:[0,0,0],pk:[0,0,0],th:[[t[0],t[1],t[2]],t[3],t[4]]});G.lat=[0,1,2].map(i=>R.n0.L[i].clone().multiply(f[i]));G.th0=R.n0.L.slice(0,3)}this.loader()}
 // share of the reload. An empty rifle is opened first and closed last: the magazine change lies in between. A weapon that is put away in the middle of it keeps what is open and what is in the hand
 share(o){let r=o.rl;if(this.w!=1){if(r>=0){this.bs=!this.w&&o.re?r*3.4:-1;if(this.bs>=0)r=Math.max(0,Math.min(1,(this.bs-.45)/2.7));this.hr=r}else{if(this.want!=this.w&&this.hr>=0)return this.hr;this.hr=this.bs=-1}}else this.hr=this.bs=-1;return r}
 // centre of the cylinder when it is swung out by A
 cyl(A){const c=Math.cos(A),s=Math.sin(A);return V(-.012+.012*c-.021*s,-.024+.012*s+.021*c,0)}
 // what the revolver shows while it is loaded: speed loader, ejector rod with the crane, star, and ten cases that come out one by one
 loader(){const w=new T.DataTexture(new Uint8Array([225,225,40,255]),1,1);w.needsUpdate=true;const c=this.P.cyl.m,tint=new T.DataTexture(new Uint8Array([225,225,120,255]),1,1);tint.needsUpdate=true;
  const add=(g,t,vis)=>{const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:c.material.vertexShader,fragmentShader:c.material.fragmentShader,defines:{...c.material.defines},uniforms:{...c.material.uniforms,...(t?{tG:{value:t}}:{}),uOff:{value:V()}},side:T.DoubleSide}));m.frustumCulled=false;m.layers.set(2);m.renderOrder=-5;m.matrixAutoUpdate=false;m.visible=!!vis;this.root.add(m);return m};
  // tubes along the barrel axis, x y of the axis, radii at both ends, material; rib: finger ridges
  const build=f=>{const p=[],n=[],k=[],ix=[],tube=(x,y,r0,r1,z0,z1,m,N,rib=0,open=0)=>{const b=p.length/3,R=(r,a)=>r+rib*Math.max(0,Math.cos(a*12));for(let i=0;i<=N;i++){const a=i/N*6.28319,c=Math.cos(a),s=Math.sin(a),d=rib?rib*12*Math.sin(a*12)*(Math.cos(a*12)>0)/r0:0,l=Math.hypot(1,d);p.push(x+c*R(r0,a),y+s*R(r0,a),z0,x+c*R(r1,a),y+s*R(r1,a),z1);for(let j=0;j<2;j++)n.push((c-s*d)/l,(s+c*d)/l,0);k.push(m,m)}for(let i=0;i<N;i++){const a=b+i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}for(const[r,z,d]of[[r0,z0,-1],[r1,z1,1]]){if(open&&d<0)continue;const q=p.length/3;p.push(x,y,z);n.push(0,0,d);k.push(m);for(let i=0;i<=N;i++){const a=i/N*6.28319;p.push(x+Math.cos(a)*R(r,a),y+Math.sin(a)*R(r,a),z);n.push(0,0,d);k.push(m)}for(let i=0;i<N;i++)d<0?ix.push(q,q+i+2,q+i+1):ix.push(q,q+i+1,q+i+2)}},
    bar=(a,b,h,z0,z1,m)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),u=[dx/l*h,dy/l*h],v=[-u[1],u[0]],q=[[a[0]-u[0]-v[0],a[1]-u[1]-v[1]],[b[0]+u[0]-v[0],b[1]+u[1]-v[1]],[b[0]+u[0]+v[0],b[1]+u[1]+v[1]],[a[0]-u[0]+v[0],a[1]-u[1]+v[1]]],F=(A,B,C,D,N)=>{const o=p.length/3;for(const e of[A,B,C,D]){p.push(...e);n.push(...N);k.push(m)}ix.push(o,o+1,o+2,o,o+2,o+3)};for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)%4],e=Math.hypot(B[0]-A[0],B[1]-A[1]);F([...A,z0],[...B,z0],[...B,z1],[...A,z1],[(B[1]-A[1])/e,-(B[0]-A[0])/e,0])}F([...q[3],z0],[...q[2],z0],[...q[1],z0],[...q[0],z0],[0,0,-1]);F([...q[0],z1],[...q[1],z1],[...q[2],z1],[...q[3],z1],[0,0,1])};const mark=f(tube,bar,()=>ix.length);
   const g=new T.BufferGeometry,A=(a,s)=>new T.BufferAttribute(new Float32Array(a),s),N=k.length;g.setAttribute('position',A(p,3));g.setAttribute('normal',A(n,3));g.setAttribute('auv',A(new Float32Array(N*2).fill(.5),2));g.setAttribute('ao',A(new Float32Array(N).fill(1),1));g.setAttribute('k',A(k,1));g.setIndex(ix);return[g,mark]};
  const cb=[...Array(10).keys()].map(i=>[Math.cos(i*.62832+1.5708)*.0150,Math.sin(i*.62832+1.5708)*.0150]);this.cb=cb;
  {const[g,n]=build((tube,bar,at)=>{tube(0,0,.0184,.0188,-.0005,.0045,1,40);tube(0,0,.0188,.0172,.0045,.0060,1,40);tube(0,0,.0138,.0138,.0060,.0215,1,96,.0009);tube(0,0,.0140,.0118,.0215,.0240,1,40);tube(0,0,.0034,.0030,.0240,.0247,3,16);const q=at();for(const[x,y]of cb){tube(x,y,.0030,.0030,-.0170,-.0005,6,14);tube(x,y,.0012,.0029,-.0225,-.0170,3,12)}return q});this.ld=add(g,w);this.nr=n}
  // empty chambers: ten holes no light comes out of
  {const[g]=build(tube=>{for(const[x,y]of cb)tube(x,y,.0031,.0031,-.0290,-.02812,4,18)});g.attributes.ao.array.fill(0);this.hol=add(g,w);this.hol.material.uniforms.tG={value:(t=>(t.needsUpdate=true,t))(new T.DataTexture(new Uint8Array([0,0,0,255]),1,1))}}
  // the rod and the arm it hangs on swing out with the cylinder
  this.arm=add(build((tube,bar)=>{tube(0,0,.0036,.0036,-.0905,-.0700,3,16);bar([0,0],[-.0120,-.0210],.0042,-.0905,-.0792,10)})[0],w);this.rod=add(build(tube=>{tube(0,0,.0022,.0022,-.1160,-.0780,3,14);tube(0,0,.0036,.0036,-.1230,-.1160,3,30,.0003)})[0],w);
  {const shape=live=>build((tube,bar,at)=>{tube(0,0,.0036,.0036,.0068,.0080,6,18);tube(0,0,.0029,.0029,-.0080,.0068,6,16,0,1);tube(0,0,.0024,.0024,-.0075,-.0070,4,12);if(live)tube(0,0,.0010,.0028,-.0150,-.0080,3,14)})[0];this.gs=shape(0);this.gl=shape(1);this.lf={s:0,p:V(),v:V(),q:new T.Quaternion,w:V()};this.cs=cb.map((_,i)=>({m:add(this.gs,tint),s:0,p:V(),v:V(),q:new T.Quaternion,w:V(),i}))}
  // the cylinder in three pieces that share their points: steel, star, and the rounds, which an emptied cylinder is drawn without. The arm of the closed gun hides when it is open
  const q=c.geometry,I=q.index.array,Z=q.attributes.position.array,K=q.attributes.k.array,a=[],b=[],s=[];for(let i=0;i<I.length;i+=3){const e=I[i],k=K[e],z=Z[e*3+2];(k>5.5&&k<6.5||k>2.5&&k<3.5&&z<-.0690?b:k>2.5&&k<3.5&&z>-.0290?s:a).push(I[i],I[i+1],I[i+2])}I.set(a);I.set(b,a.length);I.set(s,a.length+b.length);this.nb=a.length;this.ns=b.length;
  {const g=new T.BufferGeometry;for(const n in q.attributes)g.setAttribute(n,q.attributes[n]);g.setIndex(new T.BufferAttribute(new Uint32Array(s),1));this.star=add(g,0)}
  {const q=this.P.rev.m.geometry,I=q.index.array,Z=q.attributes.position.array,a=[],b=[];for(let i=0;i<I.length;i+=3){let h=1;for(let j=0;j<3;j++){const e=I[i+j]*3;if(Math.hypot(Z[e],Z[e+1]+.003)>.0038||Z[e+2]>-.0265||Z[e+2]<-.0805)h=0}(h?b:a).push(I[i],I[i+1],I[i+2])}I.set(a);I.set(b,a.length);this.nv=a.length}}
 // ---------- recoil. S holds what the weapon does, cp cr cy what reaches the chest camera
 // ten chambers: the wrist flips up, the forearm swallows it, it comes back a little beside where it was
 snap(ads){const a=ads?.5:1,r=()=>Math.random()-.5,S=this.sp,W=this.W,o=this.of,h=.86+.3*Math.random();S.back.v+=1.55*a*h;S.pit.v+=18*a*h;S.yaw.v+=(1.5*r()+.30)*a;S.rol.v+=(2.6*r()-1.7)*a;W.fa.v+=1.15*a*h;S.cp.v+=.9+.5*r();S.cr.v+=1.3*r();S.cy.v+=.8*r();o.p=Math.min(.05,o.p+(.010+.016*Math.random())*a);o.y+=.034*r()*a;o.r+=.05*r()*a;this.fl=.8;this.fn=1;this.kick=1;this.sq=1;this.shock=.45;this.fs=Math.random()*9;this.ct+=.62832;this.hm=1}
 // .308 against the shoulder: straight back first, then the muzzle climbs
 fire(ads){const a=ads?1:0,r=()=>Math.random()-.5,S=this.sp,W=this.W,o=this.of,h=.9+.2*Math.random();S.back.v+=(a?1.5:2.9)*h;S.pit.v+=(a?2.1:5.2)*h;S.yaw.v+=(a?.6:1.5)*r()+(a?0:.35);S.rol.v+=(a?.8:2.2)*(.5+.6*Math.random());W.fa.v+=a?.25:.8;S.cp.v+=a?2.0:2.7;S.cr.v+=(Math.random()<.5?-1:1)*(1.5+Math.random());S.cy.v+=r()*1.6;o.p+=(a?.003:.014)*(.5+Math.random());o.y+=(a?.004:.022)*r();o.r+=(a?.01:.03)*r();this.fl=1;this.fn=1;this.kick=1;this.sq=1;this.shock=1;this.cyc=0;this.ej=0;this.fs=Math.random()*9}
 // a stream of rounds is not one blow but a push that shakes, and the turning barrels wring the grip to one side
 buzz(ads){const a=ads?.45:1,r=()=>Math.random()-.5,S=this.sp,o=this.of;S.back.v+=(.30+.45*Math.random())*(ads?.7:1);S.pit.v+=(.25+1.1*r())*a;S.yaw.v+=1.2*r()*a;S.rol.v+=2.6*r()*a;S.cp.v+=.07+.70*r();S.cr.v+=1.5*r();S.cy.v+=.9*r();o.y+=.010*r()*a;o.p+=.006*r()*a;this.fi=.11;this.sq=1;this.fl=1;this.fn=1;this.kick=1;this.shock=.6;this.fs=Math.random()*9}
 // o: {dt,t,P,cam,ads,low,fast,rl(0..1 or -1),empty,snd,amb,mip,tprobe,asp,tan}
 update(o){const{dt,P,cam,snd,t}=o,S=this.sp,W=this.W,K=this.K,a=o.ads,ae=a*a*(3-2*a),hp=1-ae,osc=H.osc,r=this.share(o);this.ads=ae;
  if(this.want!=this.w){this.sw=Math.min(1,this.sw+dt/.24);{const q=(this.sw-(this.s0||0))/Math.max(.05,1-(this.s0||0));W.up.x=(this.x0||0)+(1-(this.x0||0))*q*q}if(this.sw>=1){this.w=this.want;this.pick();snd.play('cloth',.30);if(this.w==1)snd.play('mg_neu',.16);W.ar.v-=[.9,1.3,.5][this.w];W.ay.v+=.35;W.lx.v+=.10}}else this.sw=Math.max(0,this.sw-dt/.30);
  const sg=this.w==1?1:0,rv=this.w==2,C=CARRY[this.w],SY=rv?.0385:sg?.084:.066,EYE=rv?.30:sg?.085:.0600,mY=sg?.024:0,mZ=rv?-.215:sg?-.65:-.615;
  if(this.want==this.w)osc(W.up,this.hide?1.3:0,C.up[0],C.up[1],dt);
  osc(S.back,0,C.bk[0],C.bk[1],dt);osc(S.pit,0,C.pt[0],C.pt[1],dt);osc(S.yaw,0,C.yw[0],C.yw[1],dt);osc(S.rol,0,C.yw[0]*.85,C.yw[1]*.85,dt);osc(S.cp,0,13.8,.54,dt);osc(S.cr,0,15.5,.42,dt);osc(S.cy,0,15.5,.48,dt);this.shock*=Math.exp(-dt*7);this.kick*=Math.exp(-dt*9);this.sq*=Math.exp(-dt*(this.fi>0?0:rv?9:7));this.fi=Math.max(0,this.fi-dt);
  // --- what the body does, measured on the camera it wears: turning, starting, stopping, every footfall. The weapon has weight and stays behind
  {const q=cam.quaternion,B=this.bd??={q:q.clone(),p:cam.position.clone(),w:V(),v:V()};if(dt>2e-4){const d=B.q.clone().invert().multiply(q),k=(d.w<0?-2:2)/dt,om=V(d.x*k,d.y*k,d.z*k);om.x-=S.cp.v*(1-.45*a);om.y-=S.cy.v*.6*(1-.45*a);om.z-=S.cr.v*.42*(1-.45*a);om.clampLength(0,8);const v=cam.position.clone().sub(B.p).divideScalar(dt).clampLength(0,6),iq=q.clone().invert();v.lerpVectors(B.v,v,1-Math.exp(-dt*45));om.lerpVectors(B.w,om,1-Math.exp(-dt*60));const dv=v.clone().sub(B.v).applyQuaternion(iq),dw=om.clone().sub(B.w),g=C.g;
   W.ay.v+=-g[0]*dw.y+g[3]*dv.x;W.ap.v+=-g[0]*dw.x-g[3]*dv.y;W.ar.v+=-g[0]*.5*dw.z+g[3]*1.2*dv.x;W.lx.v-=g[2]*dv.x;W.ly.v-=g[2]*dv.y;W.lz.v-=g[2]*dv.z;B.q.copy(q);B.p.copy(cam.position);B.w.copy(om);B.v.copy(v);this.om=om}
   const om=this.om||V(),T2=(x,l)=>l*Math.tanh(x/l),g=C.g;osc(W.ay,T2(-om.y*g[1],.16),C.a[0],C.a[1],dt);osc(W.ap,T2(-om.x*g[1],.12),C.a[0],C.a[1],dt);osc(W.ar,T2(om.y*g[1]*.7,.12),C.a[0]*.8,C.a[1],dt);for(const n of['lx','ly','lz'])osc(W[n],0,C.l[0],C.l[1],dt)}
  const T3=(x,l)=>l*Math.tanh(x/l),ay=T3(W.ay.x,.20),ap=T3(W.ap.x,.16),ar=T3(W.ar.x,.18),lx=T3(W.lx.x,.05),ly=T3(W.ly.x,.055),lz=T3(W.lz.x,.05);
  // --- steps: no two alike
  const v=Math.hypot(P.vx,P.vz),st=Math.floor(P.ph+.12);if(st!=this.st){this.st=st;this.gA=.65+.7*Math.random();this.gB=Math.random()-.5;if(v>.4&&dt>2e-4){const k=Math.min(1.6,v/2)*(.7+.6*Math.random());W.ly.v-=C.st*k;W.ap.v-=C.st*2.6*k;W.ar.v+=C.st*2.2*k*(st&1?1:-1)}}
  osc(W.g1,this.gA||1,7,1,dt);osc(W.g2,this.gB||0,6,1,dt);const g1=W.g1.x,g2=W.g2.x,rn=o.fast&&(this.w==1||r<0||r>.90),run=osc(W.rp,rn?1:0,rn?C.ru[0]:29,rn?C.ru[1]:.82,dt),rot=osc(W.rr,rn?1:0,rn?C.ru[0]*.78:25,rn?C.ru[1]*.92:.80,dt),bob=P.ph*Math.PI,A=P.amp*(1-.86*ae),AR=A*Math.max(0,Math.min(1.2,run)),AW=A-.6*AR;
  // --- breath, holding muscles
  const bf=P.bf??t*.27%1,ef=P.ef??.1,br=((bf<.42?.5-.5*Math.cos(bf/.42*Math.PI):.5+.5*Math.cos((bf-.42)/.58*Math.PI))-.5)*2,n=(f,s)=>Math.sin(t*f+s)*.6+Math.sin(t*f*2.17+s*2.3)*.4,tr=s=>Math.sin(t*46+s)*.4+Math.sin(t*58.7+s*2.1)*.35+Math.sin(t*71.3+s*3.7)*.25;
  // --- raising to the eye: up first, then out to it, a small correction when it arrives
  if(a>.80&&this.oa<=.80){W.ep.v+=C.set*(.7+.6*Math.random());W.ey.v+=C.set*(Math.random()-.5)*1.3;W.el.v+=.035}if(a<.35&&this.oa>=.35)W.el.v-=.13;this.oa=a;osc(W.ep,0,15,.5,dt);osc(W.ey,0,13,.5,dt);osc(W.el,0,14,.55,dt);
  const px=ss(0,.93,a),py=ss(0,.80,a),pz=ss(.10,1,a),pr=ss(0,.86,a),arc=4*pr*(1-pr);
  // --- slow leftovers of the shots, torque of the motor
  {const f=this.of,k=Math.exp(-dt*(sg?2.2:3.4));osc(W.op,f.p,15,1,dt);osc(W.oy,f.y,13,1,dt);osc(W.or,f.r,12,1,dt);f.p*=k;f.y*=k;f.r*=k;osc(W.fa,0,11,.72,dt);const ds=((o.spin||0)-this.ow)/Math.max(dt,1e-3);this.ow=o.spin||0;const on=this.fi>0?1:0;osc(W.psh,on,13,.8,dt);osc(W.tr,-.055*on-.020*Math.max(-1,Math.min(3,ds)),9,.6,dt);osc(W.ty,on*(.012+.022*n(3.1,2)),7,.7,dt)}
  // --- six barrels on one shaft, .024 above the grip line
  this.mt=sg&&r>=0?this.gb.turn(r):0;this.rot=(this.rot+((o.spin||0)+this.mt)*dt*24)%6.28319;if(sg)this.P.rotor.m.matrix.makeRotationZ(this.rot).setPosition(.024*Math.sin(this.rot),.024*(1-Math.cos(this.rot)),0);
  // --- things that happen at a moment of the reload push back on the weapon: [r, x y z, pitch yaw roll]
  if(r>=0){const q=this.or??-1;for(const e of C.ev)if(q<e[0]&&r>=e[0]&&r-q<.3){W.lx.v+=e[1];W.ly.v+=e[2];W.lz.v+=e[3];W.ap.v+=e[4];W.ay.v+=e[5];W.ar.v+=e[6]}}this.or=r;
  {const g=r>=0?H.trk(C.rl,r):null;for(let i=0;i<6;i++)osc(W.rl[i],g?g[i]:0,i<3?24:21,.80,dt)}const L=W.rl;
  // --- hand-worked bolt: it sticks, comes free, slams back, strips a round, locks
  let mo=0,an=0,sl=0;if(!sg&&this.cyc>=0){this.cyc+=dt*1.28;const c=this.cyc-.24;mo=ss(0,.17,c)*(1-ss(.86,1.06,c));
   const cl=x=>Math.max(0,Math.min(1,x));an=Math.pow(cl((c-.175)/.11),1.8)*(1-Math.pow(cl((c-.70)/.09),1.7));sl=c<.50?Math.pow(cl((c-.29)/.125),1.6)-(c>.415?.05*Math.sin(3.1416*ss(.415,.475,c)):0):H.trk([[.50,1,1],[.525,.97],[.575,.50],[.625,.34],[.68,0,1]],c)[0];
   const ev=(k,at,f)=>{if(c>at&&!(this.ej&k)){this.ej|=k;f()}},q=hp*.75+.25;ev(1,.19,()=>{snd.play('bolt1',.55);W.ar.v-=.9*q;W.ay.v+=.15*q});ev(256,.262,()=>snd.play('bolt2',.6));ev(2,.31,()=>{W.lz.v+=.10*q});ev(32,.415,()=>{W.lz.v+=.42*q;W.ap.v+=.55*q;W.ay.v-=.35*q});ev(4,.40,()=>o.eject());ev(512,.515,()=>snd.play('bolt3',.62));ev(8,.53,()=>{W.lz.v-=.20*q});ev(64,.68,()=>{W.lz.v-=.22*q;W.ap.v-=.30*q});ev(16,.725,()=>snd.play('bolt4',.55));ev(128,.785,()=>{W.ar.v+=1.1*q;W.ly.v-=.07*q});if(c>1.08)this.cyc=-1}
  // the same bolt while an empty rifle is loaded: opened first, left open, closed over the first round of the full magazine. c in seconds
  this.bk=null;if(!this.w&&this.bs>=0){const c=this.bs,cl=x=>Math.max(0,Math.min(1,x)),q0=this.bo??-1;an=Math.pow(cl((c-.21)/.10),1.8)*(1-Math.pow(cl((c-2.99)/.085),1.7));sl=c<1?Math.pow(cl((c-.315)/.13),1.6)-(c>.445?.05*Math.sin(3.1416*ss(.445,.505,c)):0):H.trk([[2.835,1,1],[2.862,.97],[2.905,.52],[2.945,.33],[2.985,0,1]],c)[0];
   mo=ss(.01,.20,c)*(1-ss(.49,.70,c))+ss(2.60,2.80,c)*(1-ss(3.10,3.32,c));this.bk=c<.20?c-.03:c<.49?.5:c<.70?.86+(c-.49)*.95:c<2.60?null:c<2.80?c-2.63:c<3.10?.5:c<3.32?.86+(c-3.10)*.91:null;
   const ev=(at,f)=>{if(q0<at&&c>=at&&c-q0<.4)f()};ev(.22,()=>{snd.play('bolt1',.55);W.ar.v-=.9;W.ay.v+=.15});ev(.335,()=>{snd.play('bolt2',.6);W.lz.v+=.10});ev(.445,()=>{W.lz.v+=.42;W.ap.v+=.55;W.ay.v-=.35});ev(2.845,()=>{snd.play('bolt3',.62);W.lz.v-=.20});ev(2.985,()=>{W.lz.v-=.22;W.ap.v-=.30});ev(3.01,()=>snd.play('bolt4',.55));ev(3.07,()=>{W.ar.v+=1.1;W.ly.v-=.07})}this.bo=this.bs;
  this.busy=this.cyc>=0||this.sw>.25||this.want!=this.w;this.mo=mo;const cy=osc(W.cy,!this.w&&(this.busy||this.bs>=0)?mo:0,17,.75,dt),B=this.P.bolt.m,al=an*1.05;B.matrix.makeRotationZ(al);B.matrix.setPosition(0,0,sl*.088);
  // --- cylinder, hammer, trigger
  let ej=0;if(rv){this.ca+=(this.ct-this.ca)*(1-Math.exp(-dt*34));this.hm*=Math.exp(-dt*(this.hm>.5?60:16));let es=0;if(r>=0){const q=(a,b)=>Math.max(0,Math.min(1,(r-a)/(b-a))),x=q(RV.o0,RV.o1),y=q(RV.c0,RV.c1);ej=r<.5?Math.pow(x,1.6)-(r>RV.o1?.045*Math.exp(-(r-RV.o1)*55)*Math.abs(Math.sin((r-RV.o1)*120)):0):1-y*y*(3-2*y);es=r<RV.s1?Math.pow(q(RV.s0,RV.s1),1.7):1-ss(RV.s2,RV.s3,r)}
   const A2=ej*OA,p=this.cyl(A2),op=ej>.004,cy=this.P.cyl.m;cy.matrix.makeRotationZ(this.ca+A2).setPosition(p);this.star.matrix.copy(cy.matrix).elements[14]+=es*.0165;this.arm.matrix.makeRotationZ(A2).setPosition(p);this.rod.matrix.copy(this.arm.matrix).elements[14]+=es*.0165;this.arm.visible=this.rod.visible=op;this.P.rev.m.geometry.setDrawRange(0,op?this.nv:Infinity);cy.geometry.setDrawRange(0,r>=RV.s0&&r<RV.in?this.nb:this.nb+this.ns);this.es=es;this.hol.visible=r>=RV.s0&&r<RV.in;this.hol.matrix.copy(cy.matrix);this.P.ham.m.matrix.makeRotationX(.62*Math.max(0,this.hm>.5?0:this.hm*1.6)).setPosition(0,.0080,.0165);this.P.rtr.m.matrix.makeTranslation(0,0,.0055*this.sq)}else this.P.trig.m.matrix.makeTranslation(0,0,.004*this.sq);
  this.u.uHands.value=1-Math.max(mo*.6,r>=0?ss(.03,.12,r)*(1-ss(.90,.98,r)):0,rv?Math.max(0,Math.min(1,run)):0);this.zoom=H.smo(this.zoom,this.zt,9,dt);const z=this.zoom;
  // --- where it is held
  const up=W.up.x,sw=hp*.0036+ae*.0013*(P.crouch?.5:1)*(1+P.amp*2.2),tm=(hp*.00045+ae*.00016)*(1+1.6*ef)*(r>=0?1.8:1),be=(hp*.0022+ae*.0007)*(.6+2.0*ef),s1=Math.sin(bob),c2=Math.cos(bob*2+.9),fa=W.fa.x,lk=1-.90*ae,ak=1-.80*ae,RP=C.run,h0=C.hold;
  const pos=V((h0[0])*(1-px),h0[1]*(1-py)-SY*py,h0[2]*(1-pz)-(.077+EYE)*pz);
  pos.x+=RP[0]*run+L[0].x+lx*lk-ay*.10*hp-cy*.030*hp+s1*.0052*AW*g1+g2*.004*A+C.sw[0]*Math.sin(bob+.3)*AR*g1+(o.hang||0)*.085-arc*C.arc[0]+n(.41,7)*.0016*hp;
  pos.y+=RP[1]*run+L[1].x+ly*lk+ap*.05*hp+cy*(.034*hp-.004)+Math.abs(Math.cos(bob))*.0036*AW*g1+C.sw[1]*Math.cos(bob*2+.5)*AR*g1+br*be*1.1*hp+fa*.10*(1-.8*ae)+W.el.x*(1-.75*ae)-up*C.dn[0]+(o.hang||0)*.035-arc*C.arc[1]+S.pit.x*.018*hp;
  pos.z+=RP[2]*run+L[2].x+lz*lk+S.back.x*(1-.42*ae)+fa*.10*hp+W.psh.x*.012*(1-.6*ae)+C.sw[2]*Math.sin(bob-.2)*AR*g1+up*.03-arc*C.arc[2];
  const xr=.035*(1-pr)+RP[3]*rot+L[3].x+cy*.05*hp-up*C.dn[1],yr=.070*(1-pr)+RP[4]*rot+L[4].x-cy*.018*hp+up*C.dn[2],zr=-.10*(1-pr)+RP[5]*rot+L[5].x+cy*(.30*hp+.030*ae)+up*.25-arc*.05, // the way it is carried
   ex=S.pit.x*(1-.35*ae)+fa*.35*hp+W.op.x+ap*ak+W.ep.x*(hp+.6*ae)+n(.9,1)*sw+tr(1)*tm+br*be+c2*.0055*AW*g1+C.sw[3]*Math.sin(bob+1.1)*AR*g1,ey=-S.yaw.x+W.oy.x+ay*ak+W.ey.x*(hp+.6*ae)+W.ty.x*(1-.5*ae)+n(.73,4)*sw+tr(5)*tm*.8+Math.sin(bob-.5)*.0105*AW*g1+g2*.008*A+C.sw[4]*Math.sin(bob-.4)*AR*g1,ez=-S.rol.x*(1-.55*ae)+W.or.x+ar*(1-.85*ae)+W.tr.x*(1-.5*ae)+Math.sin(bob+.6)*.013*AW*g1+n(.57,9)*sw*1.5+C.sw[5]*Math.sin(bob+.2)*AR*g1; // and what moves it
  // turn about the shoulder end of the stock on the hip, about the eyepiece when aimed
  const rx=xr+ex,ry=yr+ey,rz=zr+ez,pv=V(0,rv?-.05:0,rv?.12:.20).lerp(V(0,SY,EYE+(rv?.077:.03)),pr),E=new T.Euler(rx,ry,rz,'YXZ'),q=new T.Quaternion().setFromEuler(E),M=this.root.matrix;M.compose(pos.clone().add(pv).sub(pv.clone().applyQuaternion(q)),q,V(1,1,1));this.root.matrixWorldNeedsUpdate=true;
  // the wearer glances down at the work, and up again before it is done
  {const w=this.w,g=r>=0&&w!=1&&this.want==w?ss(.05,.22,r)*(1-ss(.74,.92,r)):0,d=rv?H.trk(LOOK,Math.max(0,r)):null;this.nod.set(osc(W.np,g*(rv?d[0]:-.062),6.5,.85,dt),osc(W.ny,g*(rv?d[1]:.045),5.5,.85,dt),osc(W.nr,g*(rv?.012:.018),5,.85,dt))}
  this.pose(o,M,{sg,rv,r,mo,al,sl,ej,run,bob,g1,A:AR,dt});this.root.updateMatrixWorld(true);
  // --- own projection: calmer than the wide body camera
  const tn=this.tn0||.66,f=.012,F=6,u=this.u;u.uVP.value.set(1/(tn*o.asp),0,0,0,0,1/tn,0,0,0,0,-(F+f)/(F-f),-2*F*f/(F-f),0,0,-1,0);this.tn=tn;
  u.uCam.value.copy(cam.matrixWorld);u.uAmb.value=o.amb*(o.out?2.3:1.15);u.uSun.value=o.out?1:0;u.uLa.value=P.light?1:0;u.uPMip.value=o.mip;if(o.tprobe)u.tProbe.value=o.tprobe;
  const mz=V(0,mY,mZ).applyMatrix4(M);u.uMz.value.copy(mz);this.fwd.set(0,0,-1).transformDirection(M).transformDirection(cam.matrixWorld);
  // the world camera is wider than the weapon's: put the muzzle where it is seen
  { // the lamp is clamped to the weapon and looks where it looks, minus the way it is carried and half of the kick, or every shot would throw the spot on the ceiling
   const p=(rv?V(-.0185,-.0095,-.2085):sg?V(-.0365,-.0290,-.4995):V(-.0365,-.0155,-.5215)).applyMatrix4(M),k=o.tan/tn;this.torch.set(p.x*k,p.y*k,p.z).applyMatrix4(cam.matrixWorld);const h=1-ae;this.tdir.set(0,0,-1).applyEuler(new T.Euler(ex-.5*S.pit.x*(1-.35*ae)+.075*h-.13*rot+L[3].x*(rv?.48:.30)+cy*.02*h-up*.35,ey+.010*h+RP[4]*rot*.22+L[4].x*.3+up*.15,0,'YXZ')).transformDirection(cam.matrixWorld)}
  const w=o.tan/tn,vz=mz.z;this.muzzle.set(mz.x*w,mz.y*w,vz).applyMatrix4(cam.matrixWorld);{const p=(rv?V(-.034,-.02,-.02):V(sg?.036:.03,sg?-.004:.012,sg?-.13:-.01)).applyMatrix4(M);this.port=V(p.x*w,p.y*w,p.z).applyMatrix4(cam.matrixWorld)}
  // --- flash: one full picture, then gone within 36 ms
  if(this.fn)this.fn=0;else this.fl=Math.max(0,this.fl-dt/.036);const on=this.fl>0;const eq=this.G.uEq?.value??1;u.uFlash.value=on?(sg?2.2:rv?3:4.5)*this.fl*eq:0;this.fm.forEach((m,i)=>{m.visible=on;if(!on)return;m.material.uniforms.s.value=this.fs+i*3.1+this.fl;m.material.uniforms.a.value=(i?2.8:4.2)*this.fl*(sg?.85:1)*eq;if(!i){m.position.set(0,mY,mZ-.045);m.scale.setScalar((.30+.09*Math.sin(this.fs*5))*(sg?.44:rv?.42:.66));m.rotation.set(0,0,this.fs)}else{const an=i==1?0:i==2?Math.PI:Math.PI/2,l=(sg?.20:rv?.32:.72)*(i==3?.15:.23)*(.8+.4*Math.abs(Math.sin(this.fs*3+i)));m.scale.set(l,l*.7,1);m.rotation.set(0,0,an);m.position.set(Math.cos(an)*l*.5,Math.sin(an)*l*.5+mY,mZ+(sg||rv?-.002:.033))}m.updateMatrixWorld(true)});
  // --- scope camera looks along the bore
  const e=V(0,SY,EYE).applyMatrix4(M),dx=V(0,0,-1).transformDirection(M);this.lu.uEye.value.set(dx.x-e.x/Math.abs(e.z),dx.y-e.y/Math.abs(e.z)).multiplyScalar(3.4);this.lu.uOn.value=this.w?0:ss(.55,.92,ae);this.lu.uMag.value=z;
  this.see=this.lu.uOn.value>.002;if(this.see){const app=.0202/Math.abs(e.z)/tn*o.tan;this.cam.fov=2*Math.atan(app/z)*180/Math.PI;this.cam.updateProjectionMatrix();this.cam.position.copy(cam.position);const up=V(0,1,0).transformDirection(M).transformDirection(cam.matrixWorld);this.cam.up.copy(up);this.cam.lookAt(cam.position.clone().add(this.fwd));this.cam.updateMatrixWorld(true)}
 }
 // the arms: every hand where it has work to do, the elbow stays with the body and lets the forearm swing
 pose(o,M,c){const{sg,rv,r,al,sl,ej,run,bob,g1,A,dt}=c,K=this.K,w=this.w,D=this.A[['left','left2','duo'][w]],R=this.A.right,W=this.W,Q=this.Q??={i:new T.Matrix4,a:new T.Matrix4,b:new T.Matrix4,one:V(1,1,1),r:new T.Quaternion,g:H.copy(R.n0),v:H.copy(R.n0),s:H.copy(R.n0),e:[]},I=Q.i.copy(M).invert(),qi=Q.r.setFromRotationMatrix(I),cl=x=>Math.max(0,Math.min(1,x));
  const loc=p=>({p:p.p.clone().applyMatrix4(I),q:qi.clone().multiply(p.q),L:p.L}),frm=(m,p)=>m.compose(p.p,p.q,Q.one),held=(p,g,m)=>m.multiplyMatrices(frm(Q.a,p),frm(Q.b,g).invert());
  // --- left
  let L=D.n0;const ld=sg&&r>=0?this.gb.lead(r):null;if(ld)L=H.mix(D.o,ld,ld,0);else if(r>=0){L=H.reach(D.o,[K.kl,K.km,K.kr][w].map(k=>k[1].cam?[k[0],loc(k[1]),k[2],k[3]]:k),r)}else if(rv&&run>.002){const s=H.copy(K.run),u=cl(run),x=Math.sin(bob-.25)*A*g1,y=Math.cos(bob*2+.4)*A;s.p.x+=.030*x+.004*y;s.p.y+=.050*x-.008*y;s.p.z+=.085*x;s.q.premultiply(new T.Quaternion().setFromEuler(new T.Euler(.40*x,.12*x,.10*x)));L=H.mix(D.o,D.n0,loc(s),u*u*(3-2*u),cl(u*1.6))}
  const no=this.off(dt,o.snd);if(no>.002&&r<0){const f=K.frei[w],n=D.n0,u=no;L=H.mix(D.o,n,n,0);H.reach(D.o,[[0,n,1],[.30,f[0]],[1,loc(f[1])]],u)}
  if(r<0&&this.lr>0&&this.lr<.95){D.fd=1;H.mix(D.last,this.lp,this.lp,0)}this.lr=r;if(D.fd>0&&r<0){D.fd-=dt/.16;if(L===D.n0)L=H.mix(D.o,D.n0,D.n0,0);H.mix(L,L,D.last,ss(0,1,D.fd))}else D.fd=0;this.lp=L;
  // --- what the left hand carries
  if(!w){const m=this.P.mag.m;m.visible=!(r>.400&&r<.492);r>.178&&r<.70?held(L,K.mag,m.matrix):m.matrix.identity();if(r>=.396&&this.mr<.396&&r<.5)o.drop?.(0,this.out(V(0,-.075,-.108).applyMatrix4(m.matrix).applyMatrix4(M),o));this.mr=r}else if(sg)this.gb.step({r,dt,L,M,I,qi,belt:o.belt,mag:o.mag,fire:this.fi});
  this.P.mag.m.visible&&=!w;if(!sg)this.P.mbox.m.visible=this.P.belt.m.visible=false;
  {const m=this.ld,f=this.lf;m.geometry.setDrawRange(0,r<RV.in?Infinity:this.nr);if(rv&&r>.45&&r<RV.free){m.visible=true;held(L,K.load,m.matrix).multiply(Q.a.makeTranslation(K.rod.x,K.rod.y,-.0258));f.s=1}
   else if(rv&&f.s==1&&r>=RV.free&&r<RV.c0){f.s=2;this.loose(f,M,m.matrix);f.v.copy(V(-.16,-.05,.38).transformDirection(M).multiplyScalar(.42));f.w.set(-3.2,1.1,2.4)}else if(f.s==1)f.s=0;
   if(f.s==2)this.fall(f,m,I,o,1);m.visible=f.s>0&&rv}
  // --- ten cases: they ride out on the star, come free when the rod stops, and fall as bodies of their own. Rounds not yet fired go with them
  if(rv){const on=r>=RV.s0&&r<.5;if(on&&this.cst!=1){this.cst=1;const n=o.n||0;for(const c of this.cs){c.s=1;c.at=.90+.10*Math.random();c.wt=Math.random()<.12?.10+.08*Math.random():.028*Math.random();c.m.geometry=c.i<n?this.gl:this.gs}}else if(r<RV.s0)this.cst=0}
  for(const c of this.cs){const m=c.m;if(!rv)c.s=0;if(c.s==1){const e=this.es,q=this.cb[c.i];if(this.cst==1&&(e>=c.at||r>RV.s1)&&(c.wt-=dt)<=0){c.s=2;this.loose(c,M,m.matrix);const u=.55+.5*Math.random(),h=()=>Math.random()-.5;c.v.copy(V(h()*.22,h()*.22,1).transformDirection(M).multiplyScalar(u));c.w.set(h()*16,h()*10,h()*16)}else if(r<0||r>.5)c.s=0;else m.matrix.copy(this.P.cyl.m.matrix).multiply(Q.a.makeTranslation(q[0],q[1],-.0350+e*.0165))}
   if(c.s==2)this.fall(c,m,I,o,2);m.visible=c.s>0}
  // --- right: index off the trigger while running, loading, changing; the bolt hand travels with the ball
  const G=Q.g,ix=cl(H.osc(W.ix,o.fast||r>=0||this.want!=w||this.sw>.6?0:1,this.sq>.7?60:22,1,dt)),z=this.sq;for(let i=0;i<3;i++)G.L[3+i].slerpQuaternions(K.reg[i],K.trg[i],ix).multiply(Q.r2?.slerpQuaternions(Q.id,K.sqz[i],z)??(Q.id=new T.Quaternion,Q.r2=new T.Quaternion));
  if(rv){const u=r>=0?ss(.020,.088,r)*(1-ss(.125,.200,r)):0;for(let i=0;i<3;i++)G.L[i].slerpQuaternions(K.th0[i],K.lat[i],u)}
  let H1=G;if(!w&&(this.cyc>=0||this.bk!=null)){const k=this.bk??this.cyc-.24,B=Q.v,t=.38*al,cx=.0568,cy0=-.031,x=BALL.x*Math.cos(al)-BALL.y*Math.sin(al)-BALL.x,y=BALL.x*Math.sin(al)+BALL.y*Math.cos(al)-BALL.y;H.mix(B,K.bolt,K.bolt,0);const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),t),b=V(cx,cy0,.034);B.p.sub(b).applyQuaternion(q).add(b);B.q.premultiply(q);B.p.x+=x;B.p.y+=y;B.p.z+=sl*.088;
   if(k<=.17||k>=.86){const v=H.mix(H.copy(G),G,B,.5);v.p.x+=.026;v.p.y+=k<.5?.004:-.006;v.p.z+=.012;H1=k<=.17?H.reach(Q.s,[[-.03,G,1],[.075,v],[.17,B,1,1]],Math.max(-.03,k)):H.reach(Q.s,[[.86,B,1],[.955,v],[1.06,G,1]],k)}else H1=B}
  // --- elbows
  const E=Q.e[w]??=(()=>{const h=CARRY[w].hold,q=new T.Quaternion().setFromEuler(new T.Euler(.035,.070,-.10,'YXZ')),v=V(0,rv?-.05:0,rv?.12:.20),m=new T.Matrix4().compose(V(...h).add(v).sub(v.clone().applyQuaternion(q)),q,V(1,1,1)),f=a=>({e:a.n0.e.clone().applyMatrix4(m),w:a.W.clone().applyQuaternion(a.n0.q).add(a.n0.p).applyMatrix4(m)});return[f(D),f(R)]})();
  const el=(a,p,n,k,at)=>{const w1=a.W.clone().applyQuaternion(p.q).add(p.p).applyMatrix4(M),e=w1.sub(n.w).multiplyScalar(.45).add(n.e);if(k>0)e.lerp(at,k);return e.applyMatrix4(I).lerp(a.n0.e,.22*(1-k))},lk=r>=0?ss(.03,.13,r)*(1-ss(.84,.97,r)):0;
  D.sh.set(-.20,-.19,.14).applyMatrix4(I);R.sh.set(.20,-.19,.14).applyMatrix4(I);D.has=R.has=1; // the shoulders: where the upper arms go
  D.solve(L,el(D,L,E[0],Math.max(lk,rv?cl(run):0),sg&&r>=0?this.gb.elbow(r,V()):lk>0?V(-.27,-.43,-.03):V(-.25,-.40,.03)));const re=el(R,H1,E[1],0);if(c.mo>0&&!w)re.lerp(V(0,0,sl*.088).add(K.bolt.e),c.mo*.85);R.solve(H1,re)}
 // out of the hand: from now on it lives in front of the camera, not on the weapon
 loose(c,M,m){c.m4??=new T.Matrix4;c.sc??=V();c.m4.multiplyMatrices(M,m).decompose(c.p,c.q,c.sc);c.t=0}
 // the weapon is drawn with a longer lens than the world: the place in the world where a thing looks the same
 out(p,o){const k=this.tn/o.tan;return p.set(p.x,p.y,p.z*k).applyMatrix4(o.cam.matrixWorld)}
 fall(c,m,I,o,kind){const dt=o.dt,g=this.gv??=V();g.set(0,-9.81,0).applyQuaternion((this.gq??=new T.Quaternion).copy(o.cam.quaternion).invert());c.t+=dt;c.v.addScaledVector(g,dt);c.p.addScaledVector(c.v,dt);const l=c.w.length();if(l>1e-4){this.gw??=new T.Quaternion;this.ga??=V();c.q.premultiply(this.gw.setFromAxisAngle(this.ga.copy(c.w).multiplyScalar(1/l),l*dt))}
  if(c.p.z>-.03||c.p.y<c.p.z*this.tn*1.12-.02||c.t>.9){c.s=0;const v=c.v.clone();v.z*=this.tn/o.tan;o.drop?.(kind,this.out(c.p.clone().setZ(Math.min(c.p.z,-.08)),o),v.applyQuaternion(o.cam.quaternion));return}
  m.matrix.compose(c.p,c.q,c.sc).premultiply(I)}
 view(gl,scn){if(!this.see)return;const v=gl.getRenderTarget();gl.setRenderTarget(this.rt);gl.clear();gl.render(scn,this.cam);gl.setRenderTarget(v)}
}
