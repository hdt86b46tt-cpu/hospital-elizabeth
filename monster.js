import * as T from './three.module.min.js';import{step as gehe,da}from'./moves.js';
import {MIST,SUN} from './shaders.js';
import {Quad,Biped} from './move.js';
import {WOUND} from './wunde.js';import {TOUCH} from './lade.js';
// one table of noise in place of four hashes per lookup, for the chips of phones and tablets
const NOISE=(()=>{if(!TOUCH)return null;const d=new Uint8Array(65536);for(let i=0;i<65536;i++)d[i]=Math.random()*256;const t=new T.DataTexture(d,256,256,T.RedFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
// ART: 0 the wearer, 1 scanned people and nothing else (no holes: covered pixels are skipped by the chip), 2 everybody else
export const art=n=>TOUCH?{ART:n,LQ:1}:{ART:n};
// Crawler: real crawl mocap on a sculpted body, skinned on the GPU. Skin is lit with wrapped, per-channel falloff (light bleeding through flesh), thin parts transmit.
const NB=24;
const HEAD=`in vec4 aw; in vec4 aj; uniform mat4 uB[${NB}]; mat4 sk(){ return uB[int(aj.x+.5)]*aw.x+uB[int(aj.y+.5)]*aw.y+uB[int(aj.z+.5)]*aw.z+uB[int(aj.w+.5)]*aw.w; }`;
const HANG=`const vec3 HC=vec3(0.,1.61,0.); uniform vec4 uGd,uHd; uniform vec4 uTh[4]; uniform float uFlr;
// loose cloth (15 on all fours, 17 upright) and hair (16) follow gravity: free length x (where down is now - where down was when they were draped), then the thighs push the cloth out and the floor stops it
vec3 hang(vec3 p,float k,vec3 a,vec2 u,vec3 n){ if(k>27.5&&k<28.5){p.y=max(p.y,uFlr+.004+.004*fract(a.x*37.));return p;} if(k<14.5||k>19.5)return p; if(k>15.5&&k<16.5){ vec3 d=uHd.xyz*a.x*.75; d.x+=sin(uHd.w*2.3+u.x*1.7)*a.x*.03; float i=dot(d,n); d-=n*min(i,0.); return p+d+n*length(d)*.05; } // never into the skull
 float h=u.x; p+=uGd.xyz*h; float w=length(uGd.xyz)+.12; p+=vec3(sin(uGd.w*3.1+a.z*9.+a.y*5.),0.,sin(uGd.w*2.6+a.x*11.+a.y*6.))*h*.045*min(w,1.);
 if(a.y<1.04)for(int i=0;i<2;i++){ vec3 A=uTh[i*2].xyz,b=uTh[i*2+1].xyz-A; float t=clamp(dot(p-A,b)/dot(b,b),0.,1.12); vec3 c=A+b*t,d=p-c; float r=length(d),R=mix(uTh[i*2].w,uTh[i*2+1].w,t),m=max(.030-abs(r-R),0.)/.030; p=c+d/max(r,1e-4)*(max(r,R)+m*m*.0075); }
 p.y=max(p.y,uFlr+.006+.010*fract(a.x*37.)); return p; }
`;
const VS=HEAD+HANG+`in vec2 auv; in float ak; in vec3 ar; out vec3 vP; out vec3 vN; out vec2 vU; out vec4 vS; out vec3 vR; out vec3 vD; out float vT; out float vH; flat out float vK; out vec3 m0; out vec3 m1; out vec3 m2; uniform mat4 uFlM; uniform float uSelf,uBl; uniform vec4 uVar,uMu[7]; out float vM;
void main(){ mat4 m=sk(); mat3 r=mat3(modelMatrix)*mat3(m); m0=cross(r[1],r[2]); m1=cross(r[2],r[0]); m2=cross(r[0],r[1]); float q=1./max(length(m0),1e-6); m0*=q; m1*=q; m2*=q; // cofactors: normals stay right on drawn-out limbs
 vec3 pq=position; if(ak<1.5)pq+=normal*(fract(uVar.w*7.31)-.5)*.007; if(uSelf>.5&&uSelf<1.5&&ak>4.5&&ak<5.5){ vec3 sg=vec3(sign(pq.x),1.,1.),A=vec3(0.2970,1.0900,-0.0300)*sg,B=vec3(0.3850,0.8750,0.0450)*sg,ab=B-A; float t=dot(pq-A,ab)/dot(ab,ab); vec3 c=A+ab*t,e=pq-c; float r=length(e); pq=c+e/max(r,1e-4)*(mix(.042,.031,clamp(t,0.,1.))+min(r,.12)*.16); vT=t; } else vT=0.; vec3 nm=normal; vM=0.; if(uMu[0].w>0.&&(ak<1.5||ak>14.5&&ak<15.5||ak>16.5))for(int i=0;i<7;i++){ vec3 d=(pq-uMu[i].xyz)/max(uMu[i].w,1e-4); float w=1.-smoothstep(0.,1.,length(d)); if(w<=0.)continue; pq+=(nm*.55+d*.75)*uMu[i].w*.62*w; nm=normalize(nm+d*2.4*w*(1.-w)*2.+vec3(1e-4,2e-4,0.)); vM=max(vM,w); } vec4 bp=m*vec4(pq,1.); bp.xyz=hang(bp.xyz,ak,ar,auv,normalize(mat3(m)*(position-HC))); vec4 w=modelMatrix*bp; vP=w.xyz; vN=mat3(m0,m1,m2)*nm; vU=auv; vK=ak; vR=position; vD=ar; vH=w.y-modelMatrix[3].y; vS=uFlM*modelMatrix*vec4(hang((m*vec4(position,1.)).xyz,ak,ar,auv,normalize(mat3(m)*(position-HC))),1.); vec4 e=viewMatrix*w; gl_Position=projectionMatrix*e;
 if(ak>14.5&&ak<19.5||ak>.5&&ak<1.5){ e.z+=ak<1.5?.006:ak>15.5&&ak<16.5?.003:.013; vec4 q2=projectionMatrix*e; if(e.z<-.05)gl_Position.z=q2.z/q2.w*gl_Position.w; }
 if(ak>15.5&&ak<16.5&&fract(sin(floor(auv.x)*12.99+uVar.w*3.7)*437.5)<uVar.y*.38-ar.y*.03)gl_Position=vec4(2.,2.,2.,1.); if(ak>30.5&&uBl<.5)gl_Position=vec4(2.,2.,2.,1.); }`; // shadow lookup without the girth offset: the depth pass does not know it
// kinds: 0 skin 1 ward trousers 2 teeth 3 eyes 4 gums 5 coat 6 trousers 7 gloves, boots 8 mask 9 pistol 10 hair. uVar: pallor, dirt, blood, seed. uWet: soaked cloth (the one on the tree)
const FS=`precision highp float; precision highp samplerCube; precision highp sampler2DShadow;
#if ART==0
#define SELF uSelf
#define EIGEN (vK>26.5)
#elif ART==1
#define SELF 0.
#define EIGEN true
#else
#define SELF 0.
#define EIGEN false
#endif
#ifdef LQ
uniform sampler2D tNz;
#define SHN 4
#else
#define SHN 6
#endif
in vec3 vP; in vec3 vN; in vec2 vU; in vec4 vS; in vec3 vR; in vec3 vD; in float vT; in float vH; flat in float vK; in vec3 m0; in vec3 m1; in vec3 m2; out vec4 o;
uniform sampler2D tA,tN,tM,tD,tC; uniform samplerCube tProbe; uniform sampler2DShadow tShadow; uniform float uPMip,uAmb,uSelf,uWet,uKit,uHum; uniform vec4 uVar; in float vM; uniform vec3 uTi,uCo,uTr,uKl[3],uKc[3]; uniform vec3 uFlP,uFlD,uFlC,uBoP,uBoN,uBoC,uFog;uniform float uFk,uBite,uBl; uniform vec4 uWd[12];
${MIST}${SUN}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}

#ifdef LQ
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(tNz,(i+f+.5)/256.,0.).r;}
#else
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
#endif

float n3(vec3 p){return vn(p.xy+p.z*.73)*.5+vn(p.zy*1.07+p.x*.61+7.3)*.5;}
float fb3(vec3 p){return n3(p)*.5+n3(p*2.17+3.1)*.3+n3(p*5.3+9.7)*.2;}
float met_=0.,cap_=24.,cov=1.;
${WOUND}float D(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d+1e-6);}
// tiling scan on all three sides, returned as a slope in body space; b carries hollows or thread brightness
vec3 tri(sampler2D t,vec3 p,vec3 n,out float b){vec3 a=max(abs(n)-.22,0.);a/=a.x+a.y+a.z+1e-4;vec3 x=texture(t,p.zy).rgb,y=texture(t,p.xz).rgb,z=texture(t,p.xy).rgb;b=dot(a,vec3(x.b,y.b,z.b))*2.-1.;x=x*2.-1.;y=y*2.-1.;z=z*2.-1.;return a.x*vec3(0.,x.y,x.x)+a.y*vec3(y.x,0.,y.y)+a.z*vec3(z.x,z.y,0.);}
vec3 tilt(vec3 n,vec3 g,float k){return normalize(n-(g-n*dot(g,n))*k);}
float fh(vec3 p){float a=n3(p*vec3(8.,2.8,8.)),b=n3(p*vec3(21.,11.,21.)+3.);a=1.-abs(a*2.-1.);b=1.-abs(b*2.-1.);return a*a*.012+b*b*.0042;}
vec3 fold(vec3 p,out float h){const vec2 e=vec2(.004,0.);h=fh(p);return vec3(fh(p+e.xyy)-h,fh(p+e.yxy)-h,fh(p+e.yyx)-h)/.004;}
vec3 lit(vec3 N,vec3 G,vec3 V,vec3 L,vec3 alb,float ro,float th,float skin,float sh){
 float nl=dot(N,L),ng=dot(G,L),nv=max(dot(N,V),.04); vec3 H=normalize(L+V+1e-5); float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.); float F=mix(.028,.45,met_)+.972*(1.-met_)*pow(1.-vh,5.);
 vec3 wr=vec3(.25,.10,.06)*skin; vec3 sN=vec3(mix(nl,ng,.50*skin),mix(nl,ng,.20*skin),mix(nl,ng,.08*skin)); vec3 df=clamp((sN+wr)/((1.+wr)*(1.+wr)),0.,1.);
 vec3 s3=mix(vec3(sh),vec3(pow(sh+1e-5,.76),sh,sh*(.85+.15*sh)),skin); // blood glows in the edge of a shadow
 float a=max(ro*ro,.0025),k=a*.5; float gg=.25/((nv*(1.-k)+k)*(max(nl,0.)*(1.-k)+k)); float sp=(D(nh,a)*mix(1.,.70,skin)+D(nh,max(a*.30,.0025))*.30*skin)*gg*F*max(nl,0.);
 vec3 tr=vec3(.55,.095,.040)*th*pow(max(dot(V,-normalize(L+N*.35)),0.),3.)*.8*skin; return alb/3.14159*df*s3+alb*tr*(.25+.35*sh)+min(sp,cap_)*sh; }
uniform float uInf;
void main(){ vec3 G=normalize(vN+vec3(0.,1e-6,0.)); if(!gl_FrontFacing)G=-G; vec3 V=normalize(cameraPosition-vP),N=G,alb; mat3 Q=mat3(m0,m1,m2); vec3 on=normalize(G*Q+vec3(0.,1e-6,0.)); float met=0.; float ro=.5,th=0.,ao=1.,skin=1.,em=0.,tb=0.; if(SELF>1.5){if(!gl_FrontFacing)discard;}else if(SELF>.5&&(vK>7.5&&vK<8.5||vK>5.5&&vK<6.5||vK<5.5&&(abs(vR.x)<.25||vT>1.04)||vK>6.5&&vK<7.5&&(vR.y<.3||abs(vR.x)<.25)))discard;
 float sd=uVar.w;
 if(EIGEN){ // figures with an atlas of their own: 27 guard in armour, 28 patient. tM: hollow, roughness, metal (28: skin)
  vec3 m=texture(tM,vU).rgb,n=texture(tN,vU).xyz*2.-1.,p1=dFdx(vP),p2=dFdy(vP); alb=texture(tA,vU).rgb; ro=m.g; ao=.30+.70*m.r; skin=0.;
  vec2 a=dFdx(vU),b=dFdy(vU); vec3 k1=cross(p2,G),k2=cross(G,p1),x=k1*a.x+k2*b.x,y=k1*a.y+k2*b.y; float q=max(dot(x,x),dot(y,y)); if(q>1e-30){q=inversesqrt(q); N=normalize(G*max(n.z,.2)+(x*n.x+y*n.y)*q);}
  if(vK>28.5){ // people scanned from photographs: 29 the whole man (tM.r: skin), 30 inside of the mouth, 31 lids
   
   if(vK>29.5&&vK<30.5){ N=G; float d=abs(vU.y-.5)*2.; alb=mix(vec3(.030,.006,.006),vec3(.16,.045,.042),smoothstep(.5,1.,d)); ao=.12+.5*smoothstep(.45,1.,d); ro=.45; if(vU.y>.62&&vU.y<.98){float t=vn(vec2(vU.x*9.,1.));alb=mix(alb,vec3(.15,.05,.048),.5);} }
   else { float s=vK>30.5?1.:smoothstep(.25,.75,m.r),hol; ao=1.; vec3 o1=normalize(N*Q),ds=tri(tD,vR*9.,o1,hol); skin=s; th=.10*s; cap_=s>.5?24.:.03;
    if(s<.5&&vR.y>.93&&vR.y<1.50&&uCo.r+uCo.g+uCo.b>0.) alb=uCo*(.45+6.*dot(alb,vec3(.3,.5,.2)));
    if(s>.5)o1=tilt(o1,ds,.10); else o1=tilt(o1,-tri(tC,vR*4.,o1,tb),.45); N=normalize(Q*o1); alb*=mix(.88+.20*tb,.70,s); ro=mix(max(ro,vR.y<.13?.62:.88),clamp(ro,.50,.66)-.05*hol,s); if(vK>30.5)alb*=.86;
    if(uInf>0.){ float r=abs(fb3(vR*34.+uVar.w)-.5),ve=smoothstep(.055,.006,r)*smoothstep(.40,.58,fb3(vR*7.+3.)+.12*uInf),g=dot(alb,vec3(.3,.55,.15)); vec3 c=mix(alb,g*vec3(.70,.74,.66),uInf*.85); c=mix(c,vec3(.020,.008,.016),ve*uInf*.85);
     float op=smoothstep(.60,.70,fb3(vR*11.+uVar.w*2.)+.22*vM+.05*uInf)*uInf; c=mix(c,vec3(.085,.010,.009)*(.5+fb3(vR*70.)),op); alb=mix(alb,c,s); ro=mix(ro,.24,op*s);
     float mo=smoothstep(.085,.03,length((vR-vec3(0.,1.535,.085))*vec3(1.,.62,.8))+.05*(fb3(vR*40.)-.5))*uInf; alb=mix(alb,vec3(.050,.004,.004),mo*.92); ro=mix(ro,.20,mo);
     float b=(1.-s)*smoothstep(.50,.60,fb3(vR*5.+uVar.w)+.16*smoothstep(.45,.0,abs(vR.y-1.28))-.10)*uInf; alb=mix(alb,vec3(.040,.005,.005),b*.88); ro=mix(ro,.42,b); } } }
  else if(vK<27.5){ met=m.b*.6; ro=mix(ro,max(ro,.60),smoothstep(.18,.34,ro)); ao*=ao; float du=fb3(vR*vec3(19.,13.,19.)+sd); alb*=.85+.3*vn(vR.xy*260.+vR.z*90.); alb=mix(alb,vec3(.040,.036,.030),smoothstep(.52,.78,du)*.22*smoothstep(.16,.34,ro)); ro=mix(ro,.92,smoothstep(.55,.8,du)*.25*smoothstep(.16,.34,ro)); }
  else { float s=m.b,hol,g; skin=s; th=.10*s; cap_=s>.5?24.:.03; vec3 o1=normalize(N*Q),ds=tri(tD,vR*7.,o1,hol); if(s>.5)o1=tilt(o1,ds,.18); else o1=tilt(o1,-tri(tC,vR*4.,o1,tb),.75); N=normalize(Q*o1); float da=dot(alb,vec3(.3,.55,.15));
   vec3 c1=mix(alb,vec3(da)*vec3(1.04,1.02,.90),.25+.40*uInf)*.86*(1.+uTi),c2=alb*.46*(.86+.4*tb); float di=smoothstep(.50,.78,fb3(vR*vec3(6.,4.,6.)+sd)+.22*smoothstep(1.0,.55,vR.y)); c2=mix(c2,vec3(.050,.042,.030),di*.55);
   g=abs(fb3(vR*30.+sd)-.5); float ve=smoothstep(.026,.004,g)*smoothstep(.46,.64,fb3(vR*7.+3.)+.12*uInf); c1=mix(c1,c1*vec3(.40,.32,.46),ve*(.18+.62*uInf)); if(vM>0.){ c1=mix(c1,c1*vec3(1.35,.55,.50),smoothstep(.04,.75,vM)*.7); }
   alb=mix(c2,c1,s); ro=mix(max(ro,.80),clamp(ro-.06*hol,.34,.75),s); if(da<.02&&s<.5){ro=.58;cap_=1.2;} } }
 else if(vK>25.5){ // blued steel, worn bright on the edges, and the dark wood of the grip
  vec3 t=texture(tA,vU).rgb; skin=0.; ao=mix(t.r,t.g,.5); ao=mix(ao*ao,ao,.45); float w=smoothstep(.35,.9,t.b*(.55+.9*vn(vR.xy*240.))); if(vR.y<.022&&vR.x<.03){ met=0.; ro=.5; alb=vec3(.085,.040,.020)*(.6+.8*vn(vec2(vR.x*60.,vR.y*700.))); } else { met=1.; ro=mix(.30,.42,w); alb=mix(vec3(.20,.215,.24),vec3(.52,.51,.49),w); } }
 else if(vK>19.5){ // people in their own clothes: 20 skin, 21 cloth, 22 hair, 23 eye, 24 shoe, 25 teeth
  vec3 m=texture(tM,vU).rgb; alb=texture(tA,vU).rgb; ro=m.g; skin=0.; float hol;
  if(vK<20.5){ skin=1.; th=.10; vec3 ds=tri(tD,vR*7.,on,hol); on=tilt(on,ds,.16); N=normalize(Q*on); ro=.56-.08*hol; alb=pow(alb,vec3(1.12))*.60;
   if(uInf>0.){ // the infection: colour goes, veins come up black, then it breaks open
    float r=abs(fb3(vR*34.+uVar.w)-.5),ve=smoothstep(.055,.006,r)*smoothstep(.40,.58,fb3(vR*7.+3.)+.12*uInf),g=dot(alb,vec3(.3,.55,.15)); alb=mix(alb,g*vec3(.70,.74,.66),uInf*.85); alb=mix(alb,vec3(.020,.008,.016),ve*uInf*.85);
    float op=smoothstep(.60,.70,fb3(vR*11.+uVar.w*2.)+.22*vM+.05*uInf)*uInf; alb=mix(alb,vec3(.085,.010,.009)*(.5+fb3(vR*70.)),op); ro=mix(ro,.24,op);
    float mo=smoothstep(.085,.03,length((vR-vec3(.005,1.525,.095))*vec3(1.,.62,.8))+.05*(fb3(vR*40.)-.5))*uInf; alb=mix(alb,vec3(.050,.004,.004),mo*.92); ro=mix(ro,.20,mo); } }
  else if(vK<21.5||vK>23.5&&vK<24.5){ vec3 n=texture(tN,vU).xyz*2.-1.,p1=dFdx(vP),p2=dFdy(vP); vec2 a=dFdx(vU*vec2(2.,1.)),b=dFdy(vU*vec2(2.,1.)); vec3 k1=cross(p2,G),k2=cross(G,p1),x=k1*a.x+k2*b.x,y=k1*a.y+k2*b.y; float q=max(dot(x,x),dot(y,y)); if(q>1e-30){q=inversesqrt(q); N=normalize(G+(x*n.x+y*n.y)*q*1.2);} if(vK<21.5){ on=normalize(N*Q); on=tilt(on,-tri(tC,vR*4.,on,tb),.6); N=normalize(Q*on); if(uKit>3.5&&uCo.r+uCo.g+uCo.b>0.&&vR.y>.90)alb=uCo*(.35+8.*dot(alb,vec3(.3,.5,.2))); alb*=.86+.4*tb; ro=.9;
    if(uInf>0.){ float b=smoothstep(.50,.60,fb3(vR*5.+uVar.w)+.16*smoothstep(.45,.0,abs(vR.y-1.28))-.10)*uInf; alb=mix(alb,vec3(.040,.005,.005),b*.88); ro=mix(ro,.42,b); float op=smoothstep(.30,.42,vM+.25*(fb3(vR*24.)-.5))*uInf; alb=mix(alb,vec3(.11,.030,.024)*(.5+fb3(vR*60.)),op); ro=mix(ro,.26,op); skin=op; } } }
  else if(vK<22.5){ cov=clamp((m.r-.42)/max(fwidth(m.r),.12)+.5,0.,1.); if(cov<.08)discard; ro=.80; cap_=.35; N=normalize(G+(vec3(vn(vU*vec2(900.,60.)),vn(vU*vec2(60.,900.)+7.),.5)-.5)*.25); }
  else if(vK<23.5){ if(m.r<.5)discard; ro=.09; alb*=.62; alb=mix(alb,vec3(.42,.40,.30)*smoothstep(-.2,.9,dot(alb,vec3(.8))+.45),uInf*.9); cap_=2.; ao=.7; }
  else { ro=.25; alb*=.55*smoothstep(.09,.135,vR.z); skin=.4; } }
 else if(vK<.5){ if(uKit<.5&&uHum<=0.&&!gl_FrontFacing&&vR.y>1.468&&vR.y<1.556&&vR.z>.095&&abs(vR.x)<.042)discard; vec3 n=texture(tN,vU).xyz*2.-1.; float nl=length(n); n=normalize(vec3(n.x,n.z,-n.y)+vec3(0.,1e-5,0.)); float hol; vec3 ds=tri(tD,vD*8.33,n,hol); n=tilt(n,ds,.34); N=normalize(Q*n); alb=texture(tA,vU).rgb; vec3 m=texture(tM,vU).rgb; ro=m.r; th=m.g; ao=m.b;
  float lu=dot(alb,vec3(.3,.6,.1)); alb=mix(alb,vec3(lu)*vec3(1.05,1.02,.90),uVar.x*.20); alb*=mix(.78,1.10,fract(uVar.w*2.7)); alb*=1.+hol*vec3(.16,.24,.26); ro=clamp(ro-hol*.10+(1.-min(nl,1.))*.25,.08,1.);
  // no two alike: own dirt, own blood
  float d1=fb3(vR*vec3(6.,5.,6.)+sd),d2=fb3(vR*vec3(17.,9.,17.)-sd); float di=smoothstep(.72-.12*uVar.y,.96-.12*uVar.y,d1+(d2-.5)*.55-hol*.10)*.70; di*=smoothstep(.012,.05,lu); alb=mix(alb,vec3(.046,.037,.028)*(.7+.6*d2),di*.72); ro=mix(ro,.80,di*.7);
  float bz=smoothstep(.72-.05*uVar.z,.78-.05*uVar.z,fb3(vR*vec3(15.,6.,15.)+sd*1.7+4.)+(vn(vR.xy*140.)-.5)*.16+(d2-.5)*.20)*smoothstep(1.62,1.45,vR.y)*step(.25,uVar.z)*smoothstep(.012,.05,lu); alb=mix(alb,mix(vec3(.030,.0042,.0034),vec3(.016,.0062,.0044),smoothstep(.35,.65,d2)),bz*.88); ro=mix(ro,.30+.30*d2,bz); th*=1.-max(di,bz); }
 else if(vK>15.5&&vK<16.5){ // wet black hair: grooves along the strand, the light runs across it as a band
  vec3 X=dFdx(vP),Z=dFdy(vP); float ux=dFdx(vU.x),uy=dFdy(vU.x); vec3 T=X*uy-Z*ux; T/=max(length(T),1e-7); vec3 S=cross(G,T); float b0=floor(vU.x),n=vD.y<.5?11.:vD.y<1.5?8.:5.,wv=(vn(vec2(vU.y*3.+b0*5.,b0))-.5)*.10*vU.y,sx=clamp((fract(vU.x)-.02)/.96+wv,0.,.999)*n,k=floor(sx),c=fract(sx)-.5,r0=h21(vec2(k,b0*3.7)),r1=h21(vec2(k+31.,b0*1.3));
  // single strands: every one has its own length, width and tone, they part towards the tip
  float px=max(fwidth(vU.x)*n,.001),wd=mix(vD.y<.5?.62:.50,.17,smoothstep(.10,.85,vU.y))*(.75+.5*r1),L=.62+.38*r0; wd*=smoothstep(L,L-.22,vU.y); c+=(r1-.5)*.3*vU.y;
  float cv=clamp((wd-abs(c))/px+.5,0.,1.),av=clamp(wd*2.,0.,1.); cov=mix(cv,av,smoothstep(.30,.85,px)); if(cov<.04)discard;
  float rd=clamp(c/max(wd,.05),-1.,1.),fw=clamp(1.3-px,0.,1.); N=normalize(G+S*(rd*.75*fw+(r0-.5)*.7)+T*((r1-.5)*.35+(vn(vec2(vU.y*7.,b0+k))-.5)*.25));
  alb=mix(vec3(.0125,.0085,.0065),vec3(.036,.022,.014),r0*r0)*(.75+.5*h21(vec2(b0,3.))); ro=.34+.22*r1; ao=mix(.35,1.,smoothstep(.0,.35,vU.y))*(vD.y<.5?.6:1.); skin=0.; }
 else if(vK>14.5){ // hospital gown: blue cotton washed thin, frayed where it was torn
  float top=smoothstep(1.02,1.10,vD.y),an=atan(vD.x,vD.z+.0001)*.19; float th=vn(vec2((top>.5?vD.z*1.6+vD.x:an)*430.,vD.y*26.)),e=vU.y;
  float cut=(1.-top)*(.030+.085*pow(vn(vec2(an*21.+sd,1.)),2.5)*2.+.022*vn(vec2(an*75.,sd)))*smoothstep(.62,.50,vD.y)+.0045+.006*vn(vD.xy*55.+vD.zy*31.); cut+=(th-.45)*.012;
  float ho=vn(vec2(an*30.,vD.y*24.)+sd)*.62+vn(vec2(an*105.,vD.y*85.))*.38; ho+=.10*smoothstep(.75,.5,vD.y)-.05*top; if(e<cut||ho>.885+(th-.5)*.05)discard;
  float f,a=fb3(vD*vec3(6.,5.,6.)+sd),c=fb3(vD*vec3(15.,11.,15.)-sd); on=tilt(on,fold(vD*1.25,f),.62); on=tilt(on,-tri(tC,vD*3.7,on,tb),.85); N=normalize(Q*on);
  alb=mix(vec3(.088,.114,.150),vec3(.112,.130,.150),a)*mix(vec3(1.),mix(vec3(1.18,1.10,.90),vec3(.78,.84,.84),step(.5,fract(sd*1.9))),fract(sd*3.3)*.8); float lo=smoothstep(.95,.50,vD.y); // clean blue at the shoulders, brown water at the hem
  float st=smoothstep(.40,.74,a*.55+c*.35+.40*lo-.06+.12*uVar.y); alb=mix(alb,vec3(.056,.047,.034),st*.82); alb*=.72+.56*fb3(vD*vec3(31.,23.,31.)+sd); float r1=smoothstep(.44,.49,a)*smoothstep(.54,.49,a); alb=mix(alb,vec3(.085,.080,.062),r1*.40);
  float ch=smoothstep(1.02,1.22,vD.y)*smoothstep(-.02,.08,vD.z); float bl=smoothstep(.66-.05*uVar.z,.70-.05*uVar.z,fb3(vD*vec3(9.,5.,9.)+9.+sd)+(c-.5)*.42+(vn(vD.xy*130.+vD.z*90.)-.5)*.12+tb*.05+.12*ch-.03),old=smoothstep(.35,.62,c); alb=mix(alb,mix(vec3(.034,.0048,.0038),vec3(.022,.0088,.0060),old),bl*.90);
  float ed=smoothstep(.0,.010,min(e-cut,(.885-ho)*.09)),se=smoothstep(.0024,.0008,abs(e-.021))*(1.-step(vD.y,.56)); alb*=(1.+.55*tb)*(.72+.28*smoothstep(0.,.012,f))*mix(.55,1.,ed)*(1.-.35*se); alb=mix(alb,alb*1.25+.012,(1.-ed)*th*.8);
  ro=.86-.45*bl*(1.-old)-.20*st*lo; skin=.12; th*=0.; ao=(gl_FrontFacing?1.:.55)*(.62+.38*smoothstep(0.,.010,f)); }
 else if(vK>10.5){ // what the people of level minus one wear over it: 11 coated hood, 12 black armour plate, 13 visor, 14 yellow plastic
  float d=vn(vR.xy*120.)*.5+vn(vR.zy*310.)*.5,e=vn(vR.xy*17.+vR.z*9.+sd);
  if(vK<11.5){float f;on=tilt(on,fold(vR*1.4,f),.55);N=normalize(Q*on);alb=mix(vec3(.215,.225,.205),vec3(.120,.118,.098),smoothstep(.25,.8,e*.6+.5*vn(vR.xy*6.+vR.z*5.)))*(.85+.25*d);ro=.42;ao=.6+.4*smoothstep(0.,.011,f);}
  else if(vK<12.5){alb=vec3(.017,.018,.020)*(.75+.6*d);float sc=smoothstep(.72,.80,vn(vR.xy*vec2(260.,34.))*.55+vn(vR.zy*vec2(38.,300.))*.45);alb=mix(alb,vec3(.13,.13,.125),sc*.55);alb=mix(alb,vec3(.055,.048,.038),smoothstep(.55,.85,e)*.35);ro=.30+.30*e+.1*d;met=.3;}
  else if(vK<13.5){alb=vec3(.004,.005,.006);ro=.06;}
  else{alb=vec3(.27,.155,.012)*(.7+.4*d)*mix(1.,.45,smoothstep(.5,.8,e));ro=.42;}
  skin=0.; }
 else if(vK>9.5)discard; // the strings of hair broke into dots on the picture: they are bald
 else if(vK<1.5){ // ward trousers: thin washed-out cotton, hem in rags, soaked in what they crawled through
  float hem=.605+.050*vn(vec2(vU.x*9.+vR.z*40.,1.+sd))+.022*vn(vec2(vR.z*190.+vR.x*90.,3.)); float top=.952+.006*vn(vec2(vU.x*8.,7.)); float ho=vn(vec2(vR.x*14.+vR.z*17.,vU.y*24.)+sd)*.6+vn(vec2(vR.x*60.+vR.z*70.,vU.y*80.))*.4-.06; if(vU.y<hem||vU.y>top||ho>.845)discard;
  float f,a=fb3(vD*vec3(6.,5.,6.)+sd),c=fb3(vD*vec3(15.,11.,15.)-sd); on=tilt(on,fold(vD,f),.85); on=tilt(on,-tri(tC,vD*3.7,on,tb),.9); N=normalize(Q*on); alb=mix(vec3(.090,.128,.185),vec3(.110,.135,.165),a);
  float st=smoothstep(.40,.72,a*.6+c*.4+.30*smoothstep(.80,.50,vU.y)); alb=mix(alb,vec3(.060,.049,.034),st*.88); float r1=smoothstep(.40,.47,a)*smoothstep(.54,.47,a); alb=mix(alb,vec3(.095,.078,.045),r1*.45); // tide marks
  float bl=smoothstep(.66-.06*uVar.z,.71-.06*uVar.z,fb3(vR*vec3(8.,5.,8.)+9.+sd)+(c-.5)*.28+tb*.03); alb=mix(alb,mix(vec3(.026,.0042,.0034),vec3(.018,.0078,.0055),smoothstep(.35,.6,c)),bl*.90);
  float se=abs(abs(vU.x)-2.); alb*=1.-.45*smoothstep(.0022,.0006,se)-.35*smoothstep(.0016,.0004,abs(vU.y-.926)); alb*=(1.+.55*tb)*(.62+.38*smoothstep(0.,.012,f))*mix(.45,1.,smoothstep(0.,.018,min(min(vU.y-hem,top-vU.y),(.845-ho)*.09))); ro=.88-.42*bl*smoothstep(.5,.3,c)-.22*st*smoothstep(.75,.5,vU.y); skin=.10; ao=.55+.45*smoothstep(0.,.010,f); }
 else if(vK<2.5){ // teeth: brown at the neck, worn at the edge
  float d=vn(vR.xz*900.)*.5+vn(vR.xy*260.)*.5; float rt=smoothstep(.0035,.0105,abs(vR.y-1.5232)); alb=mix(vec3(.225,.165,.080),vec3(.070,.036,.017),clamp(smoothstep(.25,.75,d)*.7+rt*.6,0.,1.)); float bk=smoothstep(.121,.108,vR.z); alb=mix(alb,vec3(.075,.012,.010),bk); alb=mix(alb,vec3(.045,.006,.005),smoothstep(.55,.72,vn(vR.xy*vec2(500.,220.)))*.8); ro=.14+.2*d; ao=.45; th=.2; skin=.6; }
 else if(vK>3.5&&vK<4.5){ float d=vn(vR.xz*420.)*.6+vn(vR.xy*1300.)*.4; alb=mix(vec3(.115,.016,.015),vec3(.032,.006,.007),smoothstep(.3,.7,d)); alb*=mix(.25,1.,smoothstep(.07,.13,vR.z)); N=normalize(G+(vec3(d,vn(vR.zx*900.),vn(vR.yx*900.))-.5)*.5); ro=.12; ao=.45; th=.3; }
 else if(vK>4.5&&vK<6.5){ // coat and trousers of the orderlies
  bool ct=vK<5.5; float f,a=fb3(vR*vec3(5.,4.,5.)+sd),c=fb3(vR*vec3(14.,9.,14.)-sd),n2; on=tilt(on,fold(vR+vec3(sd*.1),f),ct?.80:.65); on=tilt(on,-tri(tC,vR*3.7,on,tb),ct?.85:1.); N=normalize(Q*on);
  alb=ct?mix(vec3(.225,.212,.178),vec3(.150,.132,.095),smoothstep(.35,.68,a)):mix(vec3(.060,.064,.062),vec3(.040,.036,.030),a); if(uWet>0.)alb=ct?mix(vec3(.058,.066,.058),vec3(.040,.042,.034),a):vec3(.030,.034,.042)*(.8+.5*c);
  float hem=smoothstep(.80,.45,vR.y); alb=mix(alb,vec3(.050,.041,.030),hem*(ct?.85:.65)*smoothstep(.25,.62,a*.6+c*.4+hem*.25)); float r1=smoothstep(.42,.49,a)*smoothstep(.55,.49,a); alb=mix(alb,vec3(.105,.085,.050)*(uWet>0.?.4:1.),r1*.40*float(ct)); float arm=smoothstep(.24,.36,abs(vR.x)); ro=.90;
  if(ct){ float fr=smoothstep(-.02,.07,vR.z); n2=fb3(vR*vec3(8.,6.,8.)+3.+sd); float sp=exp(-pow(length((vR.xy-vec2(.02,1.10))/vec2(.17,.25)),2.))*fr; float dr=smoothstep(.45,.8,vn(vec2(vR.x*70.,vR.y*3.)))*smoothstep(1.1,.9,vR.y)*smoothstep(.55,.85,vR.y)*fr*.45; float bv=n2*.80+sp*.46+arm*smoothstep(1.15,.90,vR.y)*.30+dr+uVar.z*.08-.27+uWet*.12+(c-.5)*.22+(vn(vR.xy*95.)-.5)*.07; float b=smoothstep(.50,.555,bv),old=smoothstep(.35,.62,c);
   vec3 bc=mix(vec3(.026,.0040,.0032),vec3(.019,.0080,.0055),old); alb=mix(alb,bc,b*.95); alb=mix(alb,vec3(.085,.046,.030)*(uWet>0.?.45:1.),smoothstep(.43,.50,bv)*(1.-b)*.5); ro=mix(ro,.40,b*(1.-old)*(1.-uWet));
   float pl=smoothstep(.0035,.0012,abs(vR.x-.012))*fr*step(vR.y,1.4); alb*=1.-.6*pl; vec2 bt=vec2(vR.x+.012,mod(vR.y,.115)-.057); float bd=smoothstep(.0085,.0070,length(bt))*fr*step(.95,vR.y)*step(vR.y,1.38); alb=mix(alb,vec3(.11,.095,.068),bd); ro=mix(ro,.45,bd);
   float pk=max(abs(abs(vR.x)-.115)-.062,abs(vR.y-.90)-.080),ed=smoothstep(.0028,.0008,abs(pk))*fr; alb*=1.-.45*ed; } // patch pockets
  alb*=(1.+.55*tb)*(.66+.34*smoothstep(0.,.011,f)); skin=.10; ao=.60+.40*smoothstep(0.,.011,f); if(uWet>0.){float rn=smoothstep(.50,.78,vn(vec2(vR.x*58.+vR.z*41.,vR.y*2.3)));alb*=.80-.30*rn;ro=.60+.20*c-.14*rn;skin=0.;} }
 else if(vK>6.5&&vK<7.5){ float d=vn(vR.xy*160.)*.5+vn(vR.zy*420.)*.5,hol; on=tilt(on,tri(tD,vR*6.,on,hol),.55); N=normalize(Q*on); alb=mix(vec3(.018,.0165,.015),vec3(.046,.040,.033),d)*(1.+hol*.5); float b=smoothstep(.45,.6,vn(vR.xy*45.)*.6+vn(vR.zy*110.)*.4)*step(.5,vR.y); alb=mix(alb,vec3(.034,.005,.004),b*.85); ro=mix(.46+.25*d-hol*.12,.24,b); float mu=smoothstep(.13,.04,vR.y)*smoothstep(.3,.6,fb3(vR*25.)); alb=mix(alb,vec3(.060,.048,.034),mu*.8); ro=mix(ro,.85,mu); skin=.0; }
 else if(vK>7.5){ alb=texture(tA,vU).rgb; vec3 m=texture(tM,vU).rgb; ro=clamp(m.g,.12,.95); ao=mix(1.,m.r,.8); skin=0.; if(vK<8.5){ alb=mix(alb,vec3(dot(alb,vec3(.3,.6,.1))),.45)*.62*(.7+.5*fb3(vR*vec3(30.,18.,30.))); float b=smoothstep(.55,.66,vn(vR.xy*30.+sd)*.6+vn(vR.zy*90.)*.4); b*=.35+.65*vn(vR.xy*260.); alb=mix(alb,vec3(.020,.0042,.0034),b*.80); ro=mix(ro*.85,.30,b); } else { met=m.b; } }
 else { // dead eye: wet cornea over a clouded iris that lies deeper than the surface
  vec3 q0=on,v0=normalize(V*Q); float fr=q0.z; vec3 rf=refract(-v0,q0,.745); float t=(.80-q0.z)/min(rf.z,-.15); vec2 ip=q0.xy+rf.xy*max(t,0.); float ra=length(ip),ir=smoothstep(.60,.55,ra)*step(.72,fr),an=atan(ip.y,ip.x+1e-4);
  float ve=1.-abs(vn(vec2(an*9.,length(q0.xy)*5.)+sd)*2.-1.); alb=mix(vec3(.105,.058,.044),vec3(.090,.016,.012),.35+.65*pow(ve,4.))*(.85+.3*vn(q0.xy*9.)); vec3 I0=mix(vec3(.115,.125,.105),vec3(.205,.215,.185),vn(vec2(an*22.,ra*4.)))*smoothstep(.16,.24,ra); I0*=1.-.7*smoothstep(.44,.56,ra); I0*=vec3(.16,.13,.12); alb=mix(alb,I0,ir);
  alb*=mix(.30,1.,smoothstep(.62,.05,q0.y))*mix(.5,1.,smoothstep(-.80,-.35,q0.y)); ro=.10; cap_=.10; em=pow(max(dot(normalize(uFlP-vP),V),0.),300.)*smoothstep(.34,.14,ra)*.6; skin=.35; ao=.75; N=normalize(G+(vec3(vn(vR.xy*2100.),vn(vR.yz*2100.),.5)-.5)*.05); }
 if(ART!=1&&uKit>.5&&vK>4.5&&vK<7.5){float g=.92+.16*tb+.22*vn(vR.xy*240.),w=fb3(vR*vec3(6.,4.,6.)+sd);if(uKit<1.5){alb=vK<6.5?mix(vec3(.225,.235,.215),vec3(.135,.135,.110),w)*g:(vR.y<.3?vec3(.27,.28,.26):vec3(.045,.12,.15))*g;ro=vK<6.5?.52:.38;}else if(uKit<2.5){alb=vec3(.020,.021,.024)*g;ro=.72;}else{vec3 q=(vK<5.5?(uCo.b>0.?uCo:vec3(.042,.047,.038)):vK<6.5?(uTr.b>0.?uTr:vec3(.055,.052,.042)):vec3(.024))*g;alb=mix(q,alb,smoothstep(.10,.03,alb.g)*.7);ro=.8;}skin=0.;}
 if(ART!=1&&uKit>.5&&uKit<2.5&&vK>7.5&&vK<9.5){alb=vK>8.5?mix(vec3(.45,.28,.02),vec3(.02),smoothstep(.015,.022,vR.y)):vec3(dot(texture(tA,vU).rgb,vec3(.3,.6,.1)))*.55;met=0.;ro=max(ro,.3);}
 if(ART!=1&&uHum>0.&&vK<.5){float u=dot(alb,vec3(.35,.5,.15));alb=mix(alb,vec3(.36,.225,.165)*(.45+u*2.6),uHum*.85);}
 if(ART!=1&&vK<.5){alb*=1.+uTi;if(vM>0.){float ve=pow(1.-abs(n3(vR*46.+sd)*2.-1.),5.),w=smoothstep(.04,.75,vM);alb=mix(alb,alb*vec3(1.35,.52,.46)+vec3(.012,.001,.002),w*.75);alb=mix(alb,vec3(.040,.006,.020),ve*w*.75);ro=mix(ro,.24,w*.7);th=mix(th,.5,w*.6);}}
 if(SELF>1.5){ // the wearer (koerper.js): field trousers, laced boots, jacket. tN: slope and shade of the modelled cloth above, thread / worn or hollow / rubber below. uVar.xy: how far the knees are bent
  vec3 q=vR; float sx=sign(q.x),fl=smoothstep(.25,1.5,sx>0.?uVar.x:uVar.y),kn=smoothstep(.19,.02,abs(q.y-.50)),an=atan(q.x-sx*.145,q.z+.015); bool tr=vK>5.5&&vK<6.5,bt=vK>6.5; const vec2 e=vec2(.004,0.);
  vec3 a0=texture(tN,vec2(vU.x,vU.y*.6666667+.3333333)).xyz,mk=texture(tN,vec2(vU.x*.5,vU.y*.3333333)).xyz; vec2 sl=(a0.xy-.50196)*3.; ao=a0.z*a0.z*(3.-2.*a0.z); ao=.12+.88*ao; float st=smoothstep(.25,.7,mk.r)*(1.-smoothstep(.4,.6,mk.b)),wn=smoothstep(.56,.80,mk.g),hw=smoothstep(.46,.26,mk.g);
  {vec3 p1=dFdx(vP),p2=dFdy(vP);vec2 a=dFdx(vU),b=dFdy(vU);vec3 k1=cross(p2,G),k2=cross(G,p1),t=k1*a.x+k2*b.x,u=k1*a.y+k2*b.y;float m=max(dot(t,t),dot(u,u));if(m>1e-30){m=inversesqrt(m);N=normalize(G+(t*sl.x+u*sl.y)*m);}} vec3 on2=normalize(N*Q+vec3(0.,1e-6,0.));
  // creases that come and go with the knee: hollow behind it, pulled over the cap
  #define CR(p) (pow(1.-abs(vn(vec2(atan((p).x-sx*.145,(p).z+.015)*1.5+3.,(p).y*(20.+9.*kn)+3.*n3((p)*vec3(9.,5.,9.))))*2.-1.),2.)*(.0012+.0085*kn*fl)*smoothstep(.25,.7,n3((p)*vec3(13.,9.,13.)+5.)))
  float g=.72+.30*vn(q.xy*300.),d1=fb3(q*vec3(7.,5.,7.)+3.),d2=fb3(q*vec3(24.,17.,24.));
  if(!bt){ if(tr){float h0=CR(q);on2=tilt(on2,vec3(CR(q+e.xyy)-h0,CR(q+e.yxy)-h0,CR(q+e.yyx)-h0)/.004,.85);} on2=tilt(on2,-tri(tC,q*5.2,on2,tb),.75); g+=.55*tb; }
  else { float hl; on2=tilt(on2,tri(tD,q*7.,on2,hl),.38*(1.-st)); g+=.35*hl; }
  N=normalize(Q*on2);
  if(tr){ alb=mix(vec3(.070,.067,.053),vec3(.043,.041,.033),d1)*g; alb=mix(alb,vec3(.075,.072,.058),st*.55); alb=mix(alb,alb*1.7+.006,wn*(.25+.5*d2));
   float mu=smoothstep(.35,.75,d1*.5+d2*.35+.55*smoothstep(.60,.18,q.y)-.10+.22*smoothstep(.10,.03,length(vec2(q.y-.485,(abs(an)-.1)*.05)))*step(0.,q.z)+hw*.10); alb=mix(alb,vec3(.070,.054,.036)*(.6+.7*d2),mu*.70); ro=.90-.06*mu; }
  else if(!bt){ alb=mix(vec3(.034,.036,.032),vec3(.022,.024,.022),d1)*g; alb=mix(alb,vec3(.060,.060,.054),st*.6); alb=mix(alb,alb*1.8+.005,wn*(.2+.6*d2)); alb=mix(alb,vec3(.056,.047,.035),smoothstep(.50,.85,d2+.25*d1+hw*.25)*.45);
   float sn=smoothstep(.0085,.0070,length(vec2(q.x-.004,mod(q.y-.905+.039,.078)-.039)))*step(.89,q.y)*step(q.y,1.33)*step(0.,q.z); alb=mix(alb,vec3(.030),sn); ro=mix(.90,.42,sn); }
  else { float ru=smoothstep(.7,.9,mk.b),to=smoothstep(.08,.15,q.z)*smoothstep(.10,.03,q.y); alb=vec3(.036,.025,.0175)*(.55+.8*d2)*g; ro=.40+.22*d2; alb=mix(alb,vec3(.075,.058,.043),clamp(wn*.55*(.4+d2)+to*smoothstep(.35,.75,d2)*.55,0.,1.)); ro=mix(ro,.72,to*.5);
   alb=mix(alb,vec3(.018,.0175,.017)*(.8+.5*d2),ru); ro=mix(ro,.86,ru); alb=mix(alb,vec3(.062,.056,.044)*(.6+.8*vn(q.xy*900.)),st); ro=mix(ro,.9,st);
   float mu=smoothstep(.13,.02,q.y+.06*(d2-.5)-hw*.05)*(.45+.55*d1); alb=mix(alb,vec3(.075,.060,.042)*(.7+.5*d2),mu*.85); ro=mix(ro,.92,mu); }
  skin=0.; if(abs(uBite)>0.)bitten(q,clamp(abs(uBite),1.,3.),sign(uBite),alb,ro,N,G);}
 else if(SELF>.5&&vK<7.5){float wv=.8+.5*tb+.15*vn(vR.xy*300.);alb=vK<5.5?mix(vec3(.030,.034,.040),vec3(.05,.047,.040),vn(vR.xy*vec2(22.,14.)))*wv:vec3(.022)*(.7+.6*vn(vR.xy*300.));ro=vK<5.5?.95:.86;N=normalize(mix(N,G,.6));skin=0.;} met_=met; float cd=length(cameraPosition-vP),far=smoothstep(5.,26.,cd); {vec3 a=dFdx(N),b=dFdy(N);ro=clamp(sqrt(sqrt(ro*ro*ro*ro+min((dot(a,a)+dot(b,b))*.35,.30))),.07,1.);} vec3 c=vec3(0.); if(met>0.) alb*=1.-met*.8;
 float nv=max(dot(N,V),0.),go=mix(1.,.30+.70*smoothstep(-.05,.60,vH),clamp(.5-.5*N.y,0.,1.)); // the floor takes the light from below
 vec3 E=textureLod(tProbe,N,uPMip-1.4).rgb*uAmb; c+=(1.-.45*far)*alb*mix(E,textureLod(tProbe,G,uPMip-.8).rgb*uAmb,.4*skin)*mix(vec3(ao),vec3(pow(ao,.7),ao,ao),skin)*go; float ho=clamp(1.+1.4*dot(reflect(-V,N),G),0.,1.); c+=textureLod(tProbe,reflect(-V,N),sqrt(ro)*(uPMip-1.)).rgb*uAmb*(.028+.5*(1.-ro)*pow(1.-nv,5.))*(1.-.85*far)*ao*ao*go*ho;
 {float k=dot(G,uSunD);if(uSunC.r>.001&&vP.z>.2&&k>-.45){float s=sunS(vP+G*.03)*smoothstep(-.02,.12,k+.35*skin);c+=uSunC*2.5*lit(N,G,V,uSunD,alb,max(ro,.16),th,skin,s)*mix(ao,1.,.4);}}
 if(uFlC.r>0.){ vec3 L=uFlP-vP; float d=length(L); L/=d; float an=acos(clamp(dot(-L,uFlD),-1.,1.)); float I=(exp(-an*an/.0072)+exp(-an*an/.075)*.20+smoothstep(.62,.50,an)*.030+smoothstep(1.25,.45,an)*.022);
  float s=0.; float ra=6.2831*h21(gl_FragCoord.xy); mat2 R=mat2(cos(ra),sin(ra),-sin(ra),cos(ra)); vec3 q=vS.xyz/vS.w; q.z-=.0011; for(int i=0;i<SHN;i++){float t=float(i)*2.4;s+=texture(tShadow,vec3(q.xy+R*vec2(cos(t),sin(t))*sqrt((float(i)+.5)/float(SHN))*.0022,q.z));} s/=float(SHN); if(SELF>1.5)s=mix(1.,s,.6);else if(SELF>.5){s=1.;I=.006;}
  float nr=smoothstep(1.5,9.,d); vec3 fl=uFlC*I/(d*d+mix(.55,.12,nr))*mix(.28,.95,nr)*lit(N,G,V,L,alb,ro,th,skin,s)*mix(ao,1.,.30); c+=fl;
  if(ART!=1&&vK>2.5&&vK<3.5) c+=vec3(1.,.93,.72)*em*uFlC*I/(d*d+.4)*smoothstep(2.5,8.,d)*.6;
  vec3 Lb=uBoP-vP; float db=dot(Lb,Lb); Lb/=sqrt(db+1e-5); c+=uBoC*(SELF>1.5?2.4:1.)*alb/3.14159*(.3+.7*max(dot(N,Lb),0.))*max(dot(uBoN,-Lb)*.8+.2,0.)/(db+.45)*ao*go; }
 for(int i=0;i<3;i++)if(uKc[i].r+uKc[i].b>0.){vec3 L=uKl[i]-vP;float d=length(L);L/=d;c+=uKc[i]*lit(N,G,V,L,alb,max(ro,.2),th,skin,1.)*mix(ao,1.,.3)/(d*d+.15);}
 c=min(c,vec3(200.)); vec3 mp_=vP;{float cz=cameraPosition.z;if(vP.z<0.&&cz>.05)mp_=mix(cameraPosition,vP,cz/(cz-vP.z));} o=vec4(vP.z<0.&&cameraPosition.z<=.05?c:mix(c,mist(c,mp_),.62),cov); /* a body stays a dark shape in the haze */ }`;
const DV=HEAD+HANG+`in float ak;in vec3 ar;in vec2 auv;out vec3 q;void main(){q=vec3(ak);mat4 m=sk();vec3 p=hang((m*vec4(position,1.)).xyz,ak,ar,auv,normalize(mat3(m)*(position-HC)));gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);if(ak>30.5||ak>9.5&&ak<10.5||ak>15.5&&ak<16.5&&ar.y>1.5)gl_Position=vec4(2.,2.,2.,1.);}`,DF=`precision highp float;out vec4 o;void main(){o=vec4(1.);}`;
// close-up scans shared by all of them, and the small differences between one and the next
let det=null,nth=0;const tile=async(f,half)=>{const i=await createImageBitmap(await(await fetch('mon/'+f)).blob(),{colorSpaceConversion:'none',...(half?{resizeWidth:512,resizeHeight:512,resizeQuality:'high'}:{})}),t=new T.Texture(i);t.flipY=false;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
const vary=()=>{const k=++nth,r=n=>{const x=Math.sin(k*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)};return new T.Vector4(r(1),r(2),r(3),r(4)*20)};
export async function loadCrawler(G,{half,url='mon/crawler'}){
 const m=await(await fetch(url+'.json')).json(),b=await(await fetch(url+'.bin')).arrayBuffer(),A=(k,C)=>new C(b,m.a[k][0],m.a[k][1]);const g=new T.BufferGeometry(),at=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(a,s));
 at('position',A('p',Float32Array),3);at('normal',A('n',Float32Array),3);at('auv',A('u',Float32Array),2);at('aw',A('w',Float32Array),4);at('aj',A('j',Uint8Array),4);at('ak',A('k',Uint8Array),1);if(m.a.ar)at('ar',A('ar',Float32Array),3);else g.setAttribute('ar',g.attributes.position);g.setIndex(new T.BufferAttribute(A('i',Uint32Array),1));
 const gs=[g];for(const k of['i1','i2'])if(m.a[k]){const q=new T.BufferGeometry;for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(new T.BufferAttribute(A(k,Uint32Array),1));gs.push(q)}
 let gm=null;if(m.a.im){gm=new T.BufferGeometry;for(const n in g.attributes)gm.setAttribute(n,g.attributes[n]);gm.setIndex(new T.BufferAttribute(A('im',Uint32Array),1))}
 const tx=async(n,s)=>{let i=await createImageBitmap(await(await fetch(`${url}_${n}.jpg`)).blob(),{kl:n!='a',imageOrientation:'flipY',colorSpaceConversion:'none',...(half?{resizeWidth:1024,resizeHeight:url.includes('guard')?512:1024,resizeQuality:'high'}:{})});const t=new T.Texture(i);t.flipY=false;t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
 det??=Promise.all([tile('skin.jpg',half),tile('cloth.jpg',half)]);const[a,n,r,[d,c]]=await Promise.all([tx('a',1),url.includes('guard')?null:tx('n'),tx('m'),det]),clips={};for(const k in m.clips)clips[k]={...m.clips[k],q:A(k+'_q',Float32Array),r:A(k+'_r',Float32Array)};return{m,g,gs,gm,tex:{a,n,r,d,c},clips,G,half}}
// a man scanned from a photograph, on bones of his own length: jaw and mouth, lids. The jaw sits just before the pistol
export async function loadMan(G,name,guard){const u='mon/f_'+name,m=await(await fetch(u+'.json')).json(),b=await(await fetch(u+'.bin')).arrayBuffer(),A=(k,C)=>new C(b,m.a[k][0],m.a[k][1]),g=new T.BufferGeometry,at=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(a,s));at('position',A('p',Float32Array),3);at('normal',A('n',Float32Array),3);at('auv',A('u',Float32Array),2);at('aw',A('w',Float32Array),4);at('aj',A('j',Uint8Array),4);at('ak',A('k',Uint8Array),1);g.setAttribute('ar',g.attributes.position);
const LO=['i','i1','i2'].map(q=>{const o=new T.BufferGeometry;for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);o.setIndex(new T.BufferAttribute(A(q,Uint32Array),1));return o}),half=guard.half;
 const tx=async(n,s)=>{const i=await createImageBitmap(await(await fetch(`${u}_${n}.jpg`)).blob(),{imageOrientation:'flipY',colorSpaceConversion:'none',...(half?{resizeWidth:n=='a'?1024:512,resizeHeight:n=='a'?1024:512,resizeQuality:'high'}:{})}),t=new T.Texture(i);t.flipY=false;t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t},[a,n,r]=await Promise.all([tx('a',1),tx('n'),tx('m')]),k=guard.m.b.length-1,clips={};
 for(const c in guard.clips){const o=guard.clips[c],q=new Float32Array(o.f*(k+1)*4),R=Float32Array.from(o.r);for(let i=1;i<R.length;i+=3)R[i]*=m.ry;for(let i=0;i<o.f;i++){q.set(o.q.subarray(i*k*4,(i+1)*k*4),i*(k+1)*4);q[(i*(k+1)+k)*4+3]=1}clips[c]={...o,q,r:R}}return{m:{...guard.m,b:m.b,nv:m.nv,nt:m.nt,gd:null},g:LO[0],gs:half?[LO[1],LO[1],LO[2]]:LO,gm:null,man:1,ry:m.ry,tex:{a,n,r,d:guard.tex.d,c:guard.tex.c},clips,G,guard}}
// his gun is the revolver the player will carry later: same metal, hung on the gun bone of the guards (barrel along x)
const revGeo=R=>{if(R.pis)return R.pis;const p=[],n=[],u=[],I=[];let o=0;for(const[k,y,z]of[['rev',0,0],['cyl',-.003,0],['ham',.008,.0165],['rtr',0,0]]){const g=R.rv.P[k].m.geometry,a=g.attributes,N=a.position.count;for(let i=0;i<N;i++){const X=a.position.getX(i),Y=a.position.getY(i)+y,Z=a.position.getZ(i)+z;p.push(.035-Z*.92,Y*.92+.066,X*.92);n.push(-a.normal.getZ(i),a.normal.getY(i),a.normal.getX(i));u.push(a.auv.getX(i),a.auv.getY(i))}const ix=g.index;for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+o);o+=N}
 const g=R.pis=new T.BufferGeometry,at=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));at('position',new Float32Array(p),3);g.setAttribute('ar',g.attributes.position);at('normal',new Float32Array(n),3);at('auv',new Float32Array(u),2);const w=new Float32Array(o*4),j=new Uint8Array(o*4);for(let i=0;i<o;i++)w[i*4]=1;at('aw',w,4);at('aj',j,4);at('ak',new Uint8Array(o).fill(26),1);g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));return g};
export function pistol(e,own){const R=e.R.guard,nb=e.R.m.b.length-1,B=e.B.map(()=>own||e.B[nb]),o0=e.mesh.material,m=new T.Mesh(revGeo(R),new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:o0.vertexShader,fragmentShader:o0.fragmentShader,defines:art(2),uniforms:{...e.u,uB:{value:B},tA:{value:R.rv.P.rev.u.tG.value}},side:T.DoubleSide}));m.frustumCulled=false;m.layers.set(1);if(!own){e.mesh.add(m);(e.kids??=[]).push(m)}return m}
// modelled legs of the player, on the bones of the guard
const Q=new T.Quaternion,Q2=new T.Quaternion,V1=new T.Vector3,V2=new T.Vector3,M1=new T.Matrix4,E1=new T.Euler,sm=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
export class Crawler{
 constructor(R,scale=1){this.R=R;const nb=R.m.b.length;this.B=Array.from({length:NB},()=>new T.Matrix4);this.W=Array.from({length:nb},()=>new T.Matrix4);this.id=Object.fromEntries(R.m.b.map((b,i)=>[b.n,i]));const G=R.G;
  this.u={uB:{value:this.B},tA:{value:R.tex.a},tN:{value:R.tex.n},tM:{value:R.tex.r},tProbe:{value:null},uPMip:{value:7},uAmb:{value:1},uSelf:{value:0},uBite:{value:0},uMth:{value:0},uWd:{value:Array.from({length:12},()=>new T.Vector4)},uWet:{value:0},uKit:{value:0},uHum:{value:0},uTi:{value:new T.Vector3},uInf:{value:0},uBl:{value:0},uCo:{value:new T.Vector3},uTr:{value:new T.Vector3},uMu:{value:Array.from({length:7},()=>new T.Vector4(0,0,0,0))},uVar:{value:vary()},uGd:{value:new T.Vector4},uHd:{value:new T.Vector4},uTh:{value:[0,1,2,3].map(()=>new T.Vector4(0,-9,0,.07))},uFlr:{value:-9},tD:{value:R.tex.d},tC:{value:R.tex.c},tNz:{value:NOISE}};const own=R.man||R.eigen;for(const k of['tSun','tSunB','uSunN','uSunM','uSunC','uSunD','uFog','uFk','uFlM','uFlP','uFlD','uFlC','uBoP','uBoN','uBoC','tShadow','uKl','uKc'])this.u[k]=G[k];
  this.mesh=new T.Mesh(R.g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,defines:art(own?1:2),uniforms:this.u,side:T.DoubleSide,alphaToCoverage:!own}));this.depth=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:DV,fragmentShader:DF,uniforms:{uB:{value:this.B},uGd:this.u.uGd,uHd:this.u.uHd,uTh:this.u.uTh,uFlr:this.u.uFlr},side:T.DoubleSide,colorWrite:false});this.mesh.frustumCulled=false;this.mesh.scale.setScalar(scale);
  this.S=R.m.b.map(()=>null);this.BI=R.m.b.map(b=>new T.Matrix4().makeTranslation(-b.h[0],-b.h[1],-b.h[2]));this.bk=0;this.bt=new T.Vector3;this.near=0;this.t=Math.random()*9;this.w={crawl:1,rush:0};this.ph=Math.random();this.hy=0;this.hpt=0;this.jaw=.12;this.jt=.12;this.tw=0;this.yaw=0;this.pos=new T.Vector3;this.sp=0;this.look=null;this.pose={}}
 // on phones and tablets the finest mesh is for the bite alone, and a body on the ground needs none of it
 lod(i){const R=this.R;if(R.half){if(this.rag&&!i)i=1;if(!i&&R.gm&&!this.bp){this.mesh.geometry=R.gm;return}}this.mesh.geometry=!i&&R.gm&&this.D>2.7&&!this.bp?R.gm:R.gs[Math.min(i,R.gs.length-1)]}
 // the shadow is drawn from the middle mesh
 flach(){const R=this.R,m=this.mesh,g=m.geometry;if(!R.half||g!==R.gs[0]&&g!==R.gm)return null;m.geometry=R.gs[1];return g}
 sample(c,ph,out){const f=((ph%1)+1)%1*c.f,i=f|0,j=(i+1)%c.f,t=f-i,nb=this.R.m.b.length-1;for(let b=0;b<nb;b++){const o=out.q[b];o.fromArray(c.q,(i*nb+b)*4);Q.fromArray(c.q,(j*nb+b)*4);o.slerp(Q,t)}out.r.fromArray(c.r,i*3).lerp(V1.fromArray(c.r,j*3),t);return out}
 // the contacts with the floor lead, the captured motion rides on top of them (move.js)
 update(dt,time){const g=this.gt??=new Quad(this);this.head(dt,time);g.update(dt,time);this.skin();this.mesh.position.copy(this.pos);this.mesh.rotation.set(0,this.yaw,0);this.mesh.updateMatrixWorld(true);this.sway(dt);g.trail(dt)}
 // The head never just tracks. It sweeps from one side to the other, stops, tips over as if listening, creaks a few degrees further. Close by it locks on.
 head(dt,time){let ty=0,tp=0;if(this.look){V2.copy(this.look).sub(V1.setFromMatrixPosition(M1.multiplyMatrices(this.mesh.matrixWorld,this.W[this.id.head])));const a=Math.atan2(V2.x,V2.z)-this.yaw;ty=Math.max(-1.1,Math.min(1.1,Math.atan2(Math.sin(a),Math.cos(a))));tp=Math.max(-.6,Math.min(.9,Math.atan2(V2.y,Math.hypot(V2.x,V2.z))))}
  const n=this.near;if((this.tw-=dt)<0){const r=Math.random();this.sd=-(this.sd||1);if(n>.6||r<.24){this.hm=1;this.tw=1.1+Math.random()*1.9;this.jy=0;this.jr=this.sd*(.22+Math.random()*.42)}
    else{this.hm=0;this.tw=1.5+Math.random()*2.2;this.jy=this.sd*(.55+Math.random()*.55);this.jr=-this.sd*(.10+Math.random()*.38)}this.rk=.25+Math.random()*.5;this.crk?.()}
  if((this.rk-=dt)<0){this.rk=.35+Math.random()*1.1;if(Math.random()<.5){this.jr+=Math.sign(this.jr||1)*.13;this.vr=(this.vr||0)+Math.sign(this.jr||1)*1.1}else this.vy=(this.vy||0)+this.sd*.7}
  const gy=Math.max(-1.3,Math.min(1.3,ty*(this.look?1:0)+(this.jy||0)*(1-.55*n))),gr=Math.max(-.85,Math.min(.85,this.jr||0)),w=this.hm?5.2:2.5,sp=(x,v,g,w)=>{let a=(g-this[x])*w*w-2*.86*w*(this[v]||0);this[v]=(this[v]||0)+Math.max(-26,Math.min(26,a))*dt;const m=this.hm?3.4:1.7;this[v]=Math.max(-m,Math.min(m,this[v]));this[x]+=this[v]*dt};this.hr??=0;const h=Math.min(dt,.05);if(h>0){sp('hy','vy',gy,w);sp('hr','vr',gr,w*.8)}
  this.hpt=sm(this.hpt,tp+Math.max(0,this.jaw-.15)*.4+(this.hm?0:.07*Math.sin(time*.9+this.t)),4,dt);this.jaw=sm(this.jaw,this.jt+.05*Math.sin(time*2.1)+.02*Math.sin(time*23)*this.jt,9,dt)}
 build(P,time){const R=this.R,nb=R.m.b.length,br=Math.sin(time*2.3+this.t),jit=(a,b)=>Math.sin(time*a+b)*Math.sin(time*a*.37+b*2.);this.Lq??=Array.from({length:nb},()=>new T.Quaternion);
  for(let b=0;b<nb;b++){const n=R.m.b[b].n,q=this.Lq[b];b<nb-1?q.copy(P.q[b]):q.identity();
   if(n=='chest')q.multiply(Q.setFromEuler(E1.set(.03*br,this.hy*.16,.02*jit(3.1,1)+this.hr*.12)));if(n=='jaw')q.setFromEuler(E1.set(Math.min(this.jaw,.95),0,.08*Math.sin(time*1.7)*this.jaw));if(n=='fingL'||n=='fingR')q.multiply(Q.setFromEuler(E1.set(.12*jit(9,n=='fingL'?0:4),0,0)))}
  this.root??=new T.Vector3;this.root.copy(P.r);this.fk(0,1)}
 // forward kinematics; a segment may be stretched along itself, that is what makes the tall ones
 fk(from=0,aim){const R=this.R,nb=R.m.b.length;for(let b=from;b<nb;b++){const J=R.m.b[b],n=J.n,h=J.h,W=this.W[b];if(b==0){W.makeRotationFromQuaternion(this.Lq[0]);W.setPosition(this.root)}else{const p=R.m.b[J.p].h;V1.set(h[0]-p[0],h[1]-p[1],h[2]-p[2]);if(this.S[J.p])V1.applyMatrix4(this.S[J.p]);M1.makeRotationFromQuaternion(this.Lq[b]).setPosition(V1);W.multiplyMatrices(this.W[J.p],M1)}
   if(n=='neck'||n=='head'){if(aim){const e=n=='neck'?(this.neckE??.18):1,k=1-this.bk;V1.setFromMatrixPosition(W);Q.setFromRotationMatrix(W);Q2.setFromEuler(E1.set(-this.hpt*(n=='head'?1:.8),this.hy*(n=='head'?1:.8),this.hr*(n=='head'?1:.35),'YXZ'));Q.slerp(Q2,e*.92*k);if(n=='neck'&&e<.5)Q.premultiply(Q2.setFromEuler(E1.set(0,this.hy*.42*k,this.hr*.25*k,'YXZ')));W.makeRotationFromQuaternion(Q);W.setPosition(V1);this.Lq[b].setFromRotationMatrix(this.W[J.p]).invert().multiply(Q)}}}}
 skin(){for(let b=0;b<this.R.m.b.length;b++)this.B[b].multiplyMatrices(this.W[b],this.BI[b]);if(this.rib){const c=this.id.chest,s=this.id.spine,[x,z]=this.rib;this.B[c].multiplyMatrices(this.W[c],M1.makeScale(1+x,1,1+z)).multiply(this.BI[c]);this.B[s].multiplyMatrices(this.W[s],M1.makeScale(1+x*.6,1,1-z*.5)).multiply(this.BI[s])}}
 // cloth and hair: one damped pendulum each, pulled by gravity and by the way the hips and the head are thrown about. World space in, body space out.
 sway(dt){const g=this.R.m.gd;if(!g)return;const o=this.sw??={h:{p:new T.Vector3,v:new T.Vector3,x:new T.Vector3,w:new T.Vector3,n:0},g:{p:new T.Vector3,v:new T.Vector3,x:new T.Vector3,w:new T.Vector3,n:0},t:Math.random()*9},q=Q.setFromAxisAngle(V1.set(0,1,0),this.mesh.rotation.y),iq=Q2.copy(q).invert(),d=Math.max(1e-3,Math.min(dt,.05));o.t+=d*(.6+Math.min(this.sp,3)*1.5);this.mesh.updateMatrixWorld(true);
  for(const[s,b,k,w,z,u,D]of[[o.g,this.id.hips,.055,7.2,.24,this.u.uGd.value,g],[o.h,this.id.head,.05,9.5,.26,this.u.uHd.value,[0,-1,0]]]){
   V1.setFromMatrixPosition(this.W[b]).applyMatrix4(this.mesh.matrixWorld);if(!s.n||V1.distanceToSquared(s.x)>1){s.x.copy(V1);s.v.set(0,0,0);s.w.set(0,0,0);s.p.set(0,0,0);s.n=1}const n=Math.max(1,Math.ceil(d/.017)),e=d/n;V2.copy(V1).sub(s.x).divideScalar(d);s.x.copy(V1);
   for(let i=0;i<3;i++){const c='xyz'[i],ac=Math.max(-22,Math.min(22,(V2[c]-s.v[c])/d));s.v[c]+=(V2[c]-s.v[c])*Math.min(1,d*14);for(let j=0;j<n;j++){s.w[c]+=((-ac*k-V2[c]*.035-s.p[c])*w*w-2*z*w*s.w[c])*e;s.p[c]+=s.w[c]*e}s.p[c]=Math.max(-.7,Math.min(.7,s.p[c]))}
   V2.set(s.p.x,s.p.y*.35-1,s.p.z).normalize().applyQuaternion(iq);V1.set(D[0],D[1],D[2]).transformDirection(this.W[b]);u.set(V2.x-V1.x,V2.y-V1.y,V2.z-V1.z,o.t)}
  const t=this.u.uTh.value;for(let i=0;i<2;i++){const s='LR'[i];V1.setFromMatrixPosition(this.W[this.id['thigh'+s]]);t[i*2].set(V1.x,V1.y,V1.z,.088);V1.setFromMatrixPosition(this.W[this.id['shin'+s]]);t[i*2+1].set(V1.x,V1.y,V1.z,.066)}this.u.uFlr.value=((this.fly??this.mesh.position.y)-this.mesh.position.y)/this.mesh.scale.x}
 // two bone reach in body space. n: upper, lower, end, tip
 reach(n,tg,pole,k,dir,curl=0){const I=n.map(x=>this.id[x]),p=I.map(i=>new T.Vector3().setFromMatrixPosition(this.W[i])),l1=p[0].distanceTo(p[1]),l2=p[1].distanceTo(p[2]),d=tg.clone().sub(p[0]),D=Math.min(d.length(),(l1+l2)*.998);d.normalize();const ca=Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))),po=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),el=p[0].clone().addScaledVector(d,l1*ca).addScaledVector(po,l1*Math.sqrt(1-ca*ca)),wr=p[0].clone().addScaledVector(d,D);
  let O=p[0].clone();const R=(i,a,b,c,e)=>{const q=new T.Quaternion().setFromRotationMatrix(this.W[i]),t=new T.Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(),e.clone().sub(c).normalize()).multiply(q);q.slerp(t,k);const v=b.clone().sub(a).applyQuaternion(new T.Quaternion().setFromRotationMatrix(this.W[i]).invert()).applyQuaternion(q);this.W[i].makeRotationFromQuaternion(q).setPosition(O);O=O.clone().add(v)};
  R(I[0],p[0],p[1],p[0],el);R(I[1],p[1],p[2],el,wr);if(I[3]!=null&&dir){R(I[2],p[2],p[3],wr,wr.clone().add(dir));const q=new T.Quaternion().setFromRotationMatrix(this.W[I[2]]);if(curl)q.multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,curl)));this.W[I[3]].makeRotationFromQuaternion(q).setPosition(O)}else{const q=new T.Quaternion().setFromRotationMatrix(this.W[I[2]]);this.W[I[2]].makeRotationFromQuaternion(q).setPosition(O)}}
 // Teeth in the shin: the spine curls until the mouth reaches this.bt (world), the head lies on its side so that the jaws close across the bone, both hands hold the calf.
 gnaw(time){this.gnaw1(time);this.gnaw2(time,1)}
 gnaw1(time){const k=this.bk;this.mesh.position.copy(this.pos);this.mesh.rotation.y=this.yaw;this.mesh.updateMatrixWorld(true);const inv=M1.copy(this.mesh.matrixWorld).invert().clone(),tg=this.bt.clone().applyMatrix4(inv),sh=this.shk||0,I=['spine','chest','neck'].map(n=>this.id[n]),hd=this.id.head,s=this.side||1;
  const hq=new T.Quaternion().setFromEuler(new T.Euler(.10,sh*.42,s*(1.15+sh*.25),'YXZ')),want=tg.clone().sub(new T.Vector3(0,.035,.118).multiplyScalar(this.hs||1).applyQuaternion(hq));const e=new T.Vector3,j=new T.Vector3,a=new T.Vector3,b=new T.Vector3,pq=new T.Quaternion,dq=new T.Quaternion,one=new T.Quaternion;
  this.root.y-=(this.drop??.02)*k;this.fk(0,0);
  const goal=e.setFromMatrixPosition(this.W[hd]).clone().lerp(want,k);for(let it=0;it<9;it++)for(let c=2;c>=0;c--){const i=I[c];e.setFromMatrixPosition(this.W[hd]);j.setFromMatrixPosition(this.W[i]);a.copy(e).sub(j).normalize();b.copy(goal).sub(j).normalize();dq.setFromUnitVectors(a,b);dq.slerp(one,c==2?.4:c==1?.45:.72);pq.setFromRotationMatrix(this.W[this.R.m.b[i].p]);this.Lq[i].premultiply(pq.clone().invert().multiply(dq).multiply(pq));this.fk(i,0)}
  {const W=this.W[hd],q=new T.Quaternion().setFromRotationMatrix(W);V1.setFromMatrixPosition(W);q.slerp(hq,k);W.makeRotationFromQuaternion(q).setPosition(V1);const jw=this.id.jaw,J=this.R.m.b[jw],p=this.R.m.b[J.p].h,g=(this.clamp||0);V1.set(J.h[0]-p[0],J.h[1]-p[1],J.h[2]-p[2]);if(this.S[J.p])V1.applyMatrix4(this.S[J.p]);M1.makeRotationFromEuler(E1.set(.80*(1-g)+.30*g+.05*Math.sin(time*31)*g,0,0,'XYZ')).setPosition(V1);this.W[jw].multiplyMatrices(W,M1)}this.btl=tg}
 gnaw2(time,legs){const k=this.bk,tg=this.btl,sh=this.shk||0;if(legs)this.ft.forEach((f,i)=>{const s='LR'[i],x=i?-1:1;f.y=Math.max(f.y,.07);this.reach(['thigh'+s,'shin'+s,'foot'+s],f,new T.Vector3(x*.55,.1,1),k)});
  for(const[c,sx,y]of[['L',1,.17],['R',-1,-.15]]){const t=tg.clone().add(new T.Vector3(sx*(.085+.02*sh),y,-.075)),n=['uarm'+c,'farm'+c,'hand'+c,'fing'+c];this.reach(n,t,new T.Vector3(sx*1.1,-.1,-.5),k,new T.Vector3(-sx*.25,-.1,1).normalize(),-sx*.9*k)}}
}

// Armed orderly. Legs come from a walk capture, the arms from a two-handed shooting stance, the fall from a stunt capture.
export class Guard extends Crawler{
 constructor(R,s){super(R,s);this.aim=0;this.dead=-1;this.kick=0;this.flash=0;this.muzzle=new T.Vector3;this.fwd=new T.Vector3;this.gun=new T.Matrix4;this.flinch=0}
 update(dt,time){this.mund?.(dt,time);const R=this.R,nb=R.m.b.length,K=R.clips,mk=()=>({q:Array.from({length:nb},()=>new T.Quaternion),r:new T.Vector3}),A=this.pose.a??=mk(),B=this.pose.b??=mk(),D=this.pose.c??=mk(),gt=this.L&&!this.self&&this.dead<0?this.gt??=new Biped(this,0):0;
  this.wk=sm(this.wk||0,Math.min(1,this.sp/.6),6,dt);if(gt)this.ph=gt.ph+.10;else this.ph+=this.sp*dt/(K.walk.speed*K.walk.f/K.walk.fps);this.t+=dt;this.sample(K.walk,this.sp>.05||this.wk>.05?this.ph:this.ph,A);this.sample(K.aim,.5+.5*Math.sin(this.t*.35)*.9,B);this.aim=sm(this.aim,this.want?1:.0,4.5,dt);this.kick*=Math.exp(-dt*13);this.flinch*=Math.exp(-dt*6);const fl=gt?.5*(this.fln=sm(this.fln||0,this.flinch,24,dt)):this.flinch;
  const up=new Set(['clavL','clavR','uarmL','uarmR','farmL','farmR','handL','handR','fingL','fingR']);let pt=0;if(this.look){const d=V2.copy(this.look).sub(this.pos);pt=Math.atan2(d.y-1.42,Math.hypot(d.x,d.z))}
  if(this.mv&&!this.inf){const m=this.mv,g=this.pose.g??=mk(),ta=this.talk>0;m.play(ta?this.cl[1]:this.cl[0],ta?.45:1);m.step(dt);this.gait(g,gt);for(let b=0;b<21;b++){const n=R.m.b[b].n,arm=up.has(n);A.q[b].copy(m.q[b]).slerp(g.q[b],this.wk*(ta&&arm&&n.endsWith('R')?.35:1));if(arm)A.q[b].slerp(B.q[b],this.aim)}A.r.copy(m.r).lerp(g.r,this.wk);A.r.x*=.4;A.r.z=0}
  else for(let b=0;b<nb-1;b++){const n=R.m.b[b].n;if(up.has(n)){if(this.free){A.q[b].slerp(Q.identity(),(1-this.wk)*.8);A.q[b].slerp(B.q[b],this.aim)}else A.q[b].slerp(B.q[b],.35+.65*this.aim)}else if(n!='spine'&&n!='chest'&&n!='neck'&&n!='head')A.q[b].slerp(B.q[b],1-this.wk);else A.q[b].slerp(B.q[b],.75)}A.r.lerp(B.r,1-this.wk);A.r.x*=.4;A.r.z=0;
  if(gt&&!(this.mv&&!this.inf)&&this.wk>.01&&da('g5')){const g=this.gait(this.pose.g??=mk(),gt),w=this.wk;for(let b=0;b<21;b++){const n=R.m.b[b].n,arm=up.has(n);A.q[b].slerp(g.q[b],w*(arm&&!this.free?.65:1));if(this.aim>.01&&b&&(arm||b<5))A.q[b].slerp(B.q[b],this.aim*(arm?1:.6))}A.r.lerp(g.r,w);A.r.x*=1-w}
  if(gt&&this.free&&!this.mv)A.r.y+=.022*(1-this.wk)*(1-this.aim); // stands on straight legs, the shooting stance is lower
  if(this.dead>=0){this.dead+=dt;const p=Math.min(this.dead*K.die.fps*1.25/(K.die.f-1),.999);this.sampleOnce(K.die,p,D);const k=Math.min(1,this.dead/.28);for(let b=0;b<nb-1;b++)A.q[b].slerp(D.q[b],k);A.r.lerp(D.r,k)}
  if(gt)gt.body(dt,A);const al=this.dead<0;for(let b=0;b<nb-1;b++){const J=R.m.b[b],h=J.h,q=Q2.copy(A.q[b]);if(al){if(J.n=='chest')q.premultiply(Q.setFromEuler(E1.set(-pt*this.aim*.8+Math.sin(time*1.6+this.t)*.012-fl*.5-this.kick*.05,fl*.6,0)));if(J.n=='uarmR'||J.n=='uarmL')q.premultiply(Q.setFromEuler(E1.set(-this.kick*.16+(1-this.aim)*(this.free?0:.42)-(this.inf?(this.cw=(this.cw||0)+((this.D<3.4&&!this.rag?1:.25)-(this.cw||0))*.06)*(J.n=='uarmL'?1.25:.95)*(1-.45*this.wk)*Math.min(1,this.age/2.4):0),0,0)));if(this.ab&&(J.n=='uarmL'||J.n=='uarmR'))q.premultiply(Q.setFromEuler(E1.set(0,0,(J.n=='uarmL'?1:-1)*this.ab*(1-this.aim))));if(J.n=='head')q.premultiply(Q.setFromEuler(E1.set(-pt*.3,0,Math.sin(time*.7+this.t)*.05)))}if(J.n=='jaw')q.setFromEuler(E1.set(Math.min(this.jaw,.95),0,0));if(J.n=='fingR'||J.n=='fingL')q.multiply(Q.setFromEuler(E1.set(-.2,0,J.n=='fingR'?.75:-.75)));
   const W=this.W[b];if(b==0){W.makeRotationFromQuaternion(q);W.setPosition(A.r)}else{const p=R.m.b[J.p].h;M1.makeRotationFromQuaternion(q).setPosition(h[0]-p[0],h[1]-p[1],h[2]-p[2]);W.multiplyMatrices(this.W[J.p],M1)}this.B[b].copy(W).multiply(this.BI[b])}
  if(gt){gt.legs(dt);this.skin()}if(this.arms){this.arms(this,dt);for(const s of'LR')for(const n of['uarm','farm','hand','fing']){const b=this.id[n+s];this.B[b].copy(this.W[b]).multiply(this.BI[b])}}
  // two-handed pistol grip: the captured body stays, both arms are solved onto the line to the target
  const ads=this.ads||0,g=new T.Vector3(0,Math.sin(pt-(this.low||0))+this.kick*.10,Math.cos(pt-(this.low||0))).normalize(),k=al?T.MathUtils.smoothstep(this.aim,0,1):0,w=(n)=>this.W[this.id[n]],H=n=>V2.fromArray(R.m.b[this.id[n]].h).clone(),pos=n=>new T.Vector3().setFromMatrixPosition(w(n));
  if(gt)g.applyAxisAngle(V1.set(0,1,0),-Math.max(-.22,Math.min(.22,gt.w*.09))+.010*Math.sin(time*.83+this.t)).add(V1.set(0,.012*gt.br-.006,0)).normalize();
  if(k>.001){const sR=pos('uarmR'),sL=pos('uarmL'),mid=sR.clone().add(sL).multiplyScalar(.5);const grip=mid.clone().addScaledVector(g,.47-this.kick*.05);grip.y+=.055+this.kick*.03;if(this.self&&this.eyeP){ // held low and close, the way a chest camera sees it
    grip.copy(this.eyeP).addScaledVector(g,.31-this.kick*.05);grip.y-=.135-this.kick*.02;grip.x-=.055}
   if(ads>.001){ // sight on the line of view: the gun frame is placed first, the arms follow
    g.lerp(this.eyeD,ads);g.y+=this.kick*.045*ads;g.normalize();const s0=new T.Vector3().crossVectors(g,new T.Vector3(0,1,0)).normalize(),u0=new T.Vector3().crossVectors(s0,g),q=this.eyeP.clone().addScaledVector(this.eyeD,.36-this.kick*.045).addScaledVector(g,-.012).addScaledVector(u0,-.020-this.sightY-this.kick*-.012).addScaledVector(s0,.018);grip.lerp(q,ads)}
   for(const s of['R','L']){const sg=s=='R'?-1:1,S=s=='R'?sR:sL,hu=H('uarm'+s),hf=H('farm'+s),hh=H('hand'+s),hg=H('fing'+s),l1=hf.distanceTo(hu),l2=hh.distanceTo(hf),lh=hg.distanceTo(hh);
    const hd=g.clone().add(new T.Vector3(s=='R'?.10:-.42,s=='R'?0:-.10,0)).normalize(),tg=grip.clone().addScaledVector(hd,-lh);if(s=='L'){tg.x+=.030;tg.y-=.042}
    const d=tg.clone().sub(S);let D=Math.min(d.length(),(l1+l2)*.995);d.normalize();const ca=(l1*l1+D*D-l2*l2)/(2*l1*D),px=this.self?1.25:.55,pole=new T.Vector3(sg*px,-1,0).addScaledVector(d,-new T.Vector3(sg*px,-1,0).dot(d)).normalize(),el=S.clone().addScaledVector(d,l1*ca).addScaledVector(pole,l1*Math.sqrt(Math.max(0,1-ca*ca))),wr=S.clone().addScaledVector(d,D);
    let P=S;for(const[n,from,to,dir]of[['uarm'+s,hu,hf,el.clone().sub(S)],['farm'+s,hf,hh,wr.clone().sub(el)],['hand'+s,hh,hg,hd]]){const q0=new T.Quaternion().setFromRotationMatrix(w(n)),q1=new T.Quaternion().setFromUnitVectors(to.clone().sub(from).normalize(),dir.clone().normalize());q0.slerp(q1,k);w(n).makeRotationFromQuaternion(q0).setPosition(P);P=P.clone().add(to.clone().sub(from).applyQuaternion(q0));if(n[0]=='h'){const qf=q0.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-sg*1.15)));w('fing'+s).makeRotationFromQuaternion(qf).setPosition(P)}}
    for(const n of['uarm','farm','hand','fing']){const b=this.id[n+s],h=R.m.b[b].h;this.B[b].copy(this.W[b]).multiply(this.BI[b])}}}
  const o=pos('fingR'),f=this.fwd.copy(o).sub(pos('handR')).normalize().lerp(g,k).normalize(),sd=new T.Vector3().crossVectors(f,new T.Vector3(0,1,0)).normalize(),uu=new T.Vector3().crossVectors(sd,f);o.addScaledVector(f,.012).addScaledVector(uu,.020).addScaledVector(sd,-.018);
  this.B[nb-1].makeBasis(f,uu,sd).setPosition(o);
  this.mesh.position.copy(this.pos);this.mesh.rotation.y=this.yaw;this.mesh.updateMatrixWorld(true);gt&&gt.trail(dt);this.muzzle.copy(o).addScaledVector(f,.19).addScaledVector(uu,.05).applyMatrix4(this.mesh.matrixWorld);this.fwd.transformDirection(this.mesh.matrixWorld)}
 // everybody has a walk of his own, and running is another movement than walking fast
 gait(g,gt){const n=this.n|0,w=this.inf?'z1':this.gang??=this.big?n%2?'g9':'g8':['g5','g6','g7'][n%3];const ph=gt?gt.ph:this.ph,r=gt&&!this.inf&&da('r1')?gt.rn*(this.big?.7:.9):0;gehe(w,ph,g);if(r>.01){const h=this.pose.h??={q:g.q.map(()=>new T.Quaternion),r:new T.Vector3};gehe('r1',ph,h);for(let b=0;b<21;b++)g.q[b].slerp(h.q[b],r);g.r.lerp(h.r,r)}return g}
 sampleOnce(c,p,out){const f=p*(c.f-1),i=f|0,j=Math.min(i+1,c.f-1),t=f-i,nb=this.R.m.b.length-1;for(let b=0;b<nb;b++){out.q[b].fromArray(c.q,(i*nb+b)*4);Q.fromArray(c.q,(j*nb+b)*4);out.q[b].slerp(Q,t)}out.r.fromArray(c.r,i*3).lerp(V1.fromArray(c.r,j*3),t)}
}
