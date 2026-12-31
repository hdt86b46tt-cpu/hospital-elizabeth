// The outside of the hospital: broken plaster with real thickness, windows with rooms behind them, gutters, canopy, letters, ivy.
// Geometry, its light and the damage map come from tools/fassade_geo.py in one file; the shader hangs on the marks in FRAG, so all light on it is the light of the world material.
import {KL} from './lade.js';
import * as T from './three.module.min.js';import{VERT,FRAG,MIST}from'./shaders.js';import{SEE}from'./world.js';
const OLD=new Set(['fass','sockel','alu','wglass','cable','plank','linen','sign']);
// the plain facade of the bake stays out of the picture and out of the memory
export function strip(D){D.batches=D.batches.filter(b=>b.room!='X'||!OLD.has(b.mat));if(!D.batches.some(b=>b.mat=='fass'))delete D.mats.fass}
const VT=VERT.replace('void main(){','in vec4 aex;centroid out vec4 vX;out float vK;void main(){vX=aex;vK=acol.a*255.;');
const DECL=`
centroid in vec4 vX;in float vK;uniform mediump sampler2DArray tFA,tFN;uniform sampler2D tM,tS;uniform vec4 uMk;vec2 gU1,gU2;
vec3 fa(vec2 p,float s,float l){return textureGrad(tFA,vec3(p*s,l),gU1*s,gU2*s).rgb;}
vec3 fr(vec2 p,float s,float l){return textureGrad(tFA,vec3(vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)*s+.37,l),vec2(.8*gU1.x-.6*gU1.y,.6*gU1.x+.8*gU1.y)*s,vec2(.8*gU2.x-.6*gU2.y,.6*gU2.x+.8*gU2.y)*s).rgb;}
vec3 fn(vec2 p,float s,float l){return textureGrad(tFN,vec3(p*s,l),gU1*s,gU2*s).xyz;}
vec4 mk(sampler2D t,vec2 p){return textureGrad(t,p*uMk.xy+uMk.zw,gU1*uMk.xy,gU2*uMk.xy);}
float S1(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
const float D1=.007,D2=.017,DT=.024;
float dep(float s,float b){return D1*S1(0.,.005,s)+D2*S1(0.,.013,s-b);}
void surf(inout vec3 alb,inout float ro,inout float met,inout vec2 nxy,inout float ao){
 gU1=dFdx(vU);gU2=dFdy(vU);vec2 p=vU;float dist=length(vP-cameraPosition),px=max(length(gU1),length(gU2));int K=int(vK+.5);vec3 nm=vec3(.5,.5,.9);
#ifdef WALL
 // direction of the eye along the wall
 vec3 Q1=dFdx(vP),Q2=dFdy(vP);float dt=gU1.x*gU2.y-gU1.y*gU2.x;dt=abs(dt)<1e-14?1e-14:dt;vec3 Ts=(Q1*gU2.y-Q2*gU1.y)/dt,Bs=(Q2*gU1.x-Q1*gU2.x)/dt,Vw=normalize(cameraPosition-vP),Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;vec3 Vt=vec3(dot(Vw,Ts),dot(Vw,Bs),max(dot(Vw,Ng),.22));
 float n1=(vn(p*41.)-.5)*.011+(vn(p*127.)-.5)*.005,n2=vn(p*1.45+3.),n3=vn(p*8.7),bk=mix(-.035,.17,S1(.2,.8,n2))+(n3-.5)*.055+(vn(p*27.)-.5)*.02;
 vec4 m=mk(tM,p);float s=(m.r-.5)*.5+n1+vX.x*.12;
 float near=1.-S1(6.,10.,dist),k0=1.-clamp(vX.y,0.,1.);vec2 q=p;
 if(near>0.&&s>-.05&&k0>.05){vec2 dv=-Vt.xy/Vt.z*DT*k0*near;float a=0.,pd=0.,pa=0.;for(int i=0;i<7;i++){float h=dep((mk(tM,p+dv*a).r-.5)*.5+n1+vX.x*.12,bk)/DT;if(h<=a){float u=(pd-pa)/max(pd-pa+a-h,1e-4);a=mix(pa,a,clamp(u,0.,1.));break;}pd=h;pa=a;a+=1./7.;}q=p+dv*min(a,1.);m=mk(tM,q);s=(m.r-.5)*.5+n1+vX.x*.12;}
 float e=max(.0035,px*.7),sx=(mk(tM,q+vec2(e,0.)).r-m.r)*.5/e+(vn((q+vec2(.004,0.))*41.)-vn(q*41.))*1.4,sy=(mk(tM,q+vec2(0.,e)).r-m.r)*.5/e+(vn((q+vec2(0.,.004))*41.)-vn(q*41.))*1.4;
 float b=s-bk,fw=max(px*.6,.0009),off=S1(-fw,fw+.002,s),deep=S1(-fw,fw+.003,b)*off;
 float t1=clamp(s/.005,0.,1.),t2=clamp(b/.013,0.,1.),sl=(D1*6.*t1*(1.-t1)/.005+D2*6.*t2*(1.-t2)/.013)*near;vec2 rim=vec2(sx,sy)*sl;
 vec4 w=mk(tS,q);float lo=vn(p*.53),mi=vn(p*2.9),fi=vn(p*vec2(19.,7.)),z=q.y;
 // coat of paint, weather in it
 float g1=S1(.35,.65,lo+(mi-.5)*.4),wa=clamp(m.b*(.55+.9*fi),0.,1.);vec3 A=mix(fa(q,.55,0.),fr(q,.37,0.),g1),W=mix(fa(q,.47,1.),fr(q,.61,1.),1.-g1);nm=fn(q,.55,0.);nm.xy=mix(vec2(.5),nm.xy,.42)+(fn(q,1.9,2.).xy-.5)*.55*near;vec3 nw=fn(q,.47,1.);
 float kw=S1(.30,.78,m.b*1.1+w.g*.5+(mi-.5)*.5+(lo-.5)*.55+.27);A=mix(A,W*1.18,kw);nm=mix(nm,nw,kw);A*=(.80+.26*lo+.12*(mi-.5))*(.80+.20*S1(-.2,2.6,z));
 if(z<.5)A=mix(A*vec3(.50,.51,.49),fa(q,.5,4.)*.85,.45);
 // spray paint sits on the coat and goes with it
 {float sp=w.b,fl=S1(.18,.34,sp)*(1.-S1(.56,.66,sp)),ol=S1(.54,.68,sp);A=mix(A,mix(vec3(.16,.19,.24),vec3(.24,.075,.06),step(100.,q.x))*(.7+.8*lum(A)/.35),fl*(.42+.40*S1(.3,.7,mi)));A=mix(A,vec3(.024,.024,.028),ol*(.70+.28*fi));}
 float rr=.90;
 // cracks
 if(px<.02){float c=abs((m.g-.5)*.08+(vn(q*57.)-.5)*.0035),cw=.0007+.0028*S1(.35,.85,vn(q*3.1+5.));float ln=(1.-S1(cw,cw+max(px*.8,.0010),c))*min(1.,cw*2.6/max(px,.0004))*step(abs(m.g-.5),.47);A*=1.-.80*ln*(1.-off);ao*=1.-.35*ln*(1.-off);}
 // first coat of mortar, then the wall itself: bricks between slabs of concrete
 if(off>.002){vec3 U2=mix(fa(q,.5,2.),fr(q,.71,2.),g1),nu=fn(q,.5,2.);float slab=S1(.03,.0,abs(mod(z-3.92+.02*(mi-.5),3.84)-.0)-.0)+S1(3.40,3.44,mod(z-.08+.02*(mi-.5),3.84));slab=clamp(slab,0.,1.);
  if(deep>.002){vec3 Br=fa(q,.87,3.),nb=fn(q,.87,3.);float rd=S1(.02,.09,Br.r-Br.b);Br*=.70+.75*vn(q*vec2(2.1,5.5)+7.);vec3 Co=fa(q,.5,4.)*(.8+.4*mi);Br=mix(Br,Co,slab);nb=mix(nb,fn(q,.5,4.),slab);U2=mix(U2,Br,deep);nu=mix(nu,nb,deep);}
  float le=S1(.0,.010,s)*(1.-S1(.012,.055,s));U2=mix(U2,U2*1.22+.012,le*(1.-deep)*.7);A=mix(A,U2,off);nm=mix(nm,nu,off);rr=.95;
  // light sits on the broken edge, dark under it
  float up=clamp(-sy*.75,-1.,1.);ao*=1.-near*off*(.62*exp(-max(s,0.)/.011)*(.45+.55*up)*step(0.,.9-t1+up)+.40*deep*exp(-max(b,0.)/.016)*(.45+.55*up));A=mix(A,vec3(.40,.375,.32)*(.75+.5*fi),clamp(4.*t1*(1.-t1),0.,1.)*.55*near);}
 else ao*=1.-.10*near*exp(-max(-s,0.)/.012);
 // what water, iron and green leave behind
 A*=mix(vec3(1.),vec3(.34,.33,.31),S1(.06,.95,wa)*(1.-.35*off));A=mix(A,vec3(.155,.066,.026)*(.6+.9*fi),clamp(w.r*(.55+.7*vn(q*vec2(73.,9.))),0.,.85));
 float gr=S1(.16,.75,w.g*(.45+.95*vn(q*31.)*.6+.95*vn(q*9.)*.4));A=mix(A,fa(q,.8,7.)*(1.1+.5*mi),gr*.82);
 // splashes of earth from the ground
 {float h=z+.16+(vn(vec2(p.x*2.3,1.))-.5)*.30,sp=S1(.62,.0,h)*S1(.30,.62,vn(q*46.)*.5+vn(q*13.)*.5+S1(.34,-.05,h)*.55);A=mix(A,vec3(.062,.050,.036)*(.7+.6*fi),sp*.85);ao*=.55+.45*S1(-.05,.22,z+.16);}
 alb=A;ro=mix(rr,.72,wa*.5);nxy=(nm.xy*2.-1.)*(1.-.5*gr)*1.25+rim/sqrt(1.+dot(rim,rim))+(vec2(vn(p*1.3),vn(p*1.3+19.))-.5)*.07+(vec2(vn(p*5.1),vn(p*5.1+7.))-.5)*.035;
#else
 vec4 x=vX;float a=vn(p*3.3),c=vn(p*17.),f=vn(p*61.),v2=vn(vP.xz*2.1+vP.y);vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;
 if(K==1){ // concrete
  vec3 A=mix(fa(p,.5,4.),fr(p,.36,4.),S1(.4,.6,a));nm=fn(p,.5,4.);if(Ng.y>.7){A=mix(fa(p,.5,2.),fr(p,.71,2.),S1(.35,.65,a))*1.1;nm=fn(p,.5,2.);}float pn=S1(.6,.75,x.w)*S1(.50,.62,vn(p*1.9)*.6+c*.4);A=mix(A,fa(p,.6,0.)*.62,pn*.8);float br=S1(.40,.60,x.x+(c-.5)*.35+(f-.5)*.2);vec3 ag=fa(p,1.05,2.)*1.12;A=mix(A,ag,br);nm=mix(nm,fn(p,1.05,2.),br);nxy=(nm.xy*2.-1.)*(1.+br*.9)+(vec2(f,vn(p*61.+9.))-.5)*.5*br;
  bool lie=abs(Ng.y)>.7;float st=vn(lie?vP.xz*2.7:vec2((vP.x+vP.z)*21.,vP.y*1.3)),we=clamp(x.z*(.35+.95*st)*(1.-.4*br),0.,1.);A*=mix(vec3(1.),vec3(.36,.35,.33),S1(.10,.95,we));A*=.80+.38*v2;
  float mo=S1(.42,.72,x.y*.75+max(Ng.y,0.)*.22*x.y+(c-.5)*.42+(a-.5)*.5);A=mix(A,fa(p,1.3,7.)*(1.0+.7*f),mo*.92);A=mix(A,vec3(.13,.058,.026),S1(.80,.95,vn(lie?vP.xz*3.1+7.:vec2((vP.x+vP.z)*9.,vP.y*.8)))*we*.7);ro=mix(.90,.97,mo);alb=A;if(Ng.y<-.7){alb*=.92;ao*=.95;}
 }else if(K==2){ // metal
  vec3 t=fa(p,1.35,5.);float r0=clamp((t.r-t.b)*7.,0.,1.),r=S1(.34,.62,x.x*.95+(r0-.5)*.55+(c-.5)*.15);vec3 bs=x.y<.17?vec3(.235,.24,.235):x.y<.42?vec3(.055,.055,.052):x.y<.58?vec3(.040,.058,.088):x.y<.76?vec3(.40,.385,.33):x.y<.93?vec3(.035,.045,.042):vec3(.022);
  float dl=lum(t);vec3 rs=mix(vec3(.052,.030,.020),vec3(.118,.062,.034),S1(.2,.8,f*.6+a*.4))*(.6+.8*c);alb=mix(bs*(.72+.55*c),rs,r);alb=mix(alb,vec3(.10,.085,.062),x.z*.45*S1(.25,.8,a*.5+f*.5));met=x.y<.17?.55*(1.-r):0.;ro=mix(x.y>.76&&x.y<.93?.12:.48,.93,max(r,x.z*.35));nm=fn(p,1.35,5.);nxy=(nm.xy*2.-1.)*(.35+.9*r);
 }else if(K==3){ // wood under old paint
  vec3 t=fa(p,.95,6.);float l=lum(t),pt=S1(.17,.30,l);vec3 ba=mix(vec3(.105,.085,.062),vec3(.200,.178,.145),vn(p*vec2(5.,170.)))*(.7+.6*a);alb=mix(t,ba,max(1.-pt,S1(.25,.80,x.x+(vn(p*vec2(9.,45.))-.5)*.7)));alb*=1.-x.y*.55*S1(.3,.8,c*.5+a*.5);ro=.86;nxy=(fn(p,.95,6.).xy*2.-1.)*1.1;
 }else if(K==4){ // slats of the roller blind
  alb=vec3(.31,.285,.225)*(.75+.35*c)*(1.-.62*x.z*x.z);alb*=1.-.55*S1(.4,.9,x.x+(vn(vec2(p.x*13.,p.y*1.2))-.5));ro=.62;nxy=vec2(0.);
 }else{alb=x.rgb*x.rgb*(.62+.75*mix(c,f,.5));ro=x.a;nxy=(vec2(f,vn(p*61.+9.))-.5)*.25;}
#endif
}
`;
const HOOK=` float fao=1.;surf(alb,ro,met,nxy,fao);`,AMB=` E*=fao;`;
const patch=(f,m,t)=>{if(f.split(m).length!=2)console.error('fassade: mark missing '+m);return f.replace(m,()=>t+m)};
const FR=patch(patch(patch(FRAG,'/*@decl*/',DECL),'/*@surf*/',HOOK),'/*@amb*/',AMB);
// Glass and the room behind it. The room is a box that is only worked out for the ray of this pixel; torch and daylight reach into it.
const FGL=`
precision highp float;precision highp samplerCube;in vec3 vP;centroid in vec3 vN;centroid in vec3 vC;in vec2 vU;centroid in vec4 vX;in float vK;out vec4 o;uniform samplerCube tProbe;uniform float uPk,uPMip,uFk,uProbeOn;uniform vec3 uFog,uNight,uFlP,uFlD,uFlC;
${MIST}
float h1(float x){return fract(sin(x*91.17)*4375.85);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float S1(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
void main(){if(!gl_FrontFacing&&vX.x<.5)discard; // the painted room is only for eyes outside: from indoors it stood in the real window as a black board
 vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;vec3 V=normalize(cameraPosition-vP),T=normalize(cross(vec3(0.,1.,0.),Ng)),d=vec3(dot(-V,T),-V.y,max(dot(V,Ng),.02));vec2 p=vU;float id=vX.z,cu=vX.w;
 vec3 Ew=mix(vC,vec3(dot(vC,vec3(.3,.55,.15))),.6)*uNight;
 vec3 b0=vec3(-.55-2.6*step(.55,h1(id+.1)),-.86,0.),b1=vec3(2.05+2.6*step(.6,h1(id+.2)),2.12,2.6+2.6*h1(id+.3)),sd=vec3(d.x<0.?-1.:1.,d.y<0.?-1.:1.,1.),dd=sd*max(abs(d),vec3(1e-4)),t3=vec3(((d.x<0.?b0.x:b1.x)-p.x)/dd.x,((d.y<0.?b0.y:b1.y)-p.y)/dd.y,b1.z/dd.z);float t=min(t3.x,min(t3.y,t3.z));vec3 q=vec3(p,0.)+dd*t,n=t==t3.x?vec3(-sd.x,0.,0.):t==t3.y?vec3(0.,-sd.y,0.):vec3(0.,0.,-1.);
 vec2 w=t==t3.x?q.zy:t==t3.y?q.xz:q.xy;float g=vn(w*2.3+id*40.)*.6+vn(w*9.+id*7.)*.4;
 vec3 wl=mix(vec3(.30,.31,.25),h1(id+.5)<.5?vec3(.22,.28,.24):vec3(.33,.28,.20),h1(id+.6)),A=t==t3.y?(d.y<0.?vec3(.075,.062,.048)*(.5+g):vec3(.33,.32,.29)*(.6+.6*g)):mix(wl*.62,wl,S1(.52,.55,w.y))*(1.-.75*S1(.55,.75,g));
 if(t==t3.z){float dx=q.x-(.1+1.2*h1(id+.7));if(abs(dx)<.45&&q.y<1.25)A=vec3(.020);if(abs(abs(dx)-.49)<.04&&q.y<1.29)A=vec3(.20,.19,.16);}
 vec3 L=vec3(clamp(q.x,.1,1.4),clamp(q.y,.1,1.55),0.)-q;float l2=dot(L,L);L/=sqrt(l2+1e-4);float ff=max(dot(n,L),0.)*max(-L.z,0.)*2.3/(3.14159*l2+1.6);vec3 c=A*(Ew*(ff*.75+.012));
 {vec3 wq=vP+T*(q.x-p.x)+vec3(0.,q.y-p.y,0.)-Ng*q.z,Lf=uFlP-wq;float dl=length(Lf);Lf/=dl;float an=acos(clamp(dot(-Lf,uFlD),-1.,1.)),I=exp(-an*an/.0072)+exp(-an*an/.075)*.20;vec3 wn=T*n.x+vec3(0.,n.y,0.)-Ng*n.z;c+=uFlC*I/(dl*dl+.2)*A/3.14159*max(dot(wn,Lf),0.);}
 // what is left of the curtains
 if(cu>.22){float tc=.13/dd.z;vec2 k=p+dd.xy*tc;float e=vn(vec2(k.y*3.,id*30.))*.22+vn(vec2(k.y*17.,id*9.))*.03,wL=(cu<.50||cu>.72?.34+.35*h1(id+.8):-1.)+e,wR=cu>.42?1.16-.35*h1(id+.9)-e:9.;if(cu>.90){wL=1.1;wR=1.1;}
  float bo=.10+1.1*h1(id+.25)*step(.6,h1(id+.35))+.18*vn(vec2(k.x*7.,id*5.))+.05*vn(vec2(k.x*41.,id)),on=max(S1(.0,.012,wL-k.x),S1(.0,.012,k.x-wR))*S1(.0,.015,k.y-bo)*step(k.y,1.66)*(1.-S1(.62,.66,vn(k*4.3+id*13.)*.7+vn(k*15.)*.3));
  float fo=sin(k.x*47.+3.*vn(k*vec2(3.,.7)+id*3.))*.5+.5;vec3 cl=mix(vec3(.36,.34,.28),h1(id+.45)<.35?vec3(.20,.24,.20):vec3(.31,.25,.18),.6)*(.45+.65*fo)*(.55+.6*vn(k*vec2(9.,1.3)));vec3 wq=vP-V*tc,Lf=uFlP-wq;float dl=length(Lf),an=acos(clamp(dot(-Lf/dl,uFlD),-1.,1.));c=mix(c,cl*(Ew*.34+uFlC*(exp(-an*an/.0072)+exp(-an*an/.075)*.2)/(dl*dl+.2)/3.14159*max(dot(Ng,Lf/dl),0.)),on);}
 // the opening itself shades what is near its edge
 if(vX.x>.5){vec3 N=normalize(Ng+T*(vn(p*3.1+id*50.)-.5)*.020+vec3(0.,(vn(p*2.3+id*20.)-.5)*.026,0.)+T*(vX.y-.5)*.02);vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),F=.045+.955*pow(1.-nv,5.);F=2.*F/(1.+F);vec3 rf=uProbeOn>.5?min(textureLod(tProbe,R,1.).rgb,vec3(14.))*uPk:vec3(.0);
  float dm=clamp(.10+.42*S1(.40,.82,vn(p*3.7+id*9.)*.5+vn(p*13.)*.3+vn(vec2(p.x*37.,p.y*2.))*.35)+.32*S1(.30,.0,mod(p.y,1.155))*vn(p*vec2(23.,9.)),0.,.85);c=mix(c*.82,vec3(.150,.138,.112)*(.8+.4*vn(p*60.))*Ew*1.1,dm);c+=rf*F*(1.-dm*.75);
  vec3 Lf=uFlP-vP;float dl=length(Lf),an=acos(clamp(dot(-Lf/dl,uFlD),-1.,1.));an*=an;c+=uFlC*(pow(max(dot(R,Lf/dl),0.),1800.)*6.*(exp(-an/.0072)+exp(-an/.075)*.2)+dm*.02*exp(-an/.02))/(dl*dl+.2);}
 o=vec4(mist(min(c,vec3(40.)),vP),1.);if(!(o.r>=0.))o=vec4(0.,0.,0.,1.);}`;
// The back door hangs in a room of its own light: its outer side stands in the open and has ninety winters of dirt on it.
const DOOR=` if(Ng.z>.3)E*=.40;`,DIRT=` if(normalize(vN).z>.3){float q=vn(vec2(vP.x*31.,vP.y*2.1))*.5+vn(vP.xy*vec2(5.,2.3))*.5;alb=mix(alb,vec3(.085,.075,.058),clamp(.20+.75*smoothstep(.45,.8,q)+.55*smoothstep(.7,.0,vP.y),0.,.88));ro=mix(ro,.9,.6);}`;
export async function fassade({D,G,gl,mat,flat,bin,ROOMG,half,AN,eye,DY}){
 for(const d of D.dyn)if(/^X[01]$/.test(d.n||''))DY[d.id].traverse(o=>{const q=o.material;if(q?.fragmentShader!=FRAG)return;o.material=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:q.vertexShader,fragmentShader:patch(patch(FRAG,'/*@amb*/',DOOR),'/*@surf*/',DIRT),uniforms:{...q.uniforms},defines:{...q.defines},side:q.side})});
 const buf=await bin('fassade.bin',1),n=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o0=4+n,bmp=(b,kl)=>createImageBitmap(b,{kl,premultiplyAlpha:'none',colorSpaceConversion:'none'});
 const big=!half||!KL&&Math.max(screen.width,screen.height)*(devicePixelRatio||1)>2700;
 // eight scans in one array texture: one sampler for colour, one for surface
 const arr=async(u,S0,S,srgb)=>{const im=await bmp(await(await fetch(u)).blob()),cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'}),px=new Uint8Array(S*S*32);x.imageSmoothingQuality='high';for(let i=0;i<8;i++){x.drawImage(im,i%4*S0,(i>>2)*S0,S0,S0,0,0,S,S);px.set(x.getImageData(0,0,S,S).data,i*S*S*4)}im.close?.();const t=new T.DataArrayTexture(px,S,S,8);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=AN;t.needsUpdate=true;gl.initTexture(t);t.image.data=null;return t};
 const one=async([o,l],wrap)=>{const t=new T.Texture(await bmp(new Blob([new Uint8Array(buf,o0+o,l)],{type:'image/jpeg'}),1));t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=AN;t.needsUpdate=true;gl.initTexture(t);t.image.close?.();return t};
 const[tFA,tFN,tM,tS,B]=await Promise.all([arr('tex/fass_a.jpg',1024,big?1024:512,1),arr('tex/fass_n.jpg',512,512,0),one(H.m),one(H.s),mat('steel','V','X',false)]);
 const u0={...B.uniforms,tA:{value:flat(.5,.5,.5,1)},tN:{value:flat(.5,.5,.9)},uTint:{value:new T.Vector3(1,1,1)},uM:{value:1},uRough:{value:0},uMetal:{value:0},uNk:{value:1},uDirtK:{value:0},tFA:{value:tFA},tFN:{value:tFN},tM:{value:tM},tS:{value:tS}},M={};
 const mk=(k,g)=>{if(k=='erde')return mat('waldb','V','X',false);const r=k=='wall'?{L0:'L0',L5:'L5',U0:'U0',U5:'U5',HO:'HO',YA:'YA'}[g]||'ALL':'';return M[k+r]??=k=='glas'?new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VT,fragmentShader:FGL,uniforms:u0,defines:{NL:B.defines.NL},side:T.DoubleSide}):new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VT,fragmentShader:FR,uniforms:{...u0,uMk:{value:new T.Vector4(...H.reg[r||'ALL'])}},defines:{...B.defines,...(k=='wall'?{WALL:1}:{})},side:k=='wall'?T.FrontSide:T.DoubleSide})};
 for(const b of H.b){const g=new T.BufferGeometry(),A=(o,C,k,q)=>new T.BufferAttribute(new C(buf,o0+o,b.n*k),k,q),uq=new Uint16Array(buf,o0+b.uv,b.n*2),uv=new Float32Array(b.n*2);for(let i=0;i<uv.length;i++)uv[i]=b.u[i&1]+uq[i]/65535*b.u[2+(i&1)];
  g.setAttribute('position',A(b.p,Uint16Array,4,true));g.setAttribute('normal',A(b.nr,Int8Array,4,true));g.setAttribute('auv',new T.BufferAttribute(uv,2));g.setAttribute('acol',A(b.c,Uint8Array,4,true));if(b.k!='erde')g.setAttribute('aex',A(b.e,Uint8Array,4,true));else{const c=g.attributes.acol;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.70,c.getY(i)*.76,c.getZ(i)*.88)}g.setIndex(new T.BufferAttribute(new Uint16Array(buf,o0+b.ix,b.i),1));
  // the lowest edge of every pane goes on down behind the wall: where a sill has broken off, the sky stood in the gap
  if(b.k=='glas'&&Math.abs(b.o[1]-.85)<.02){const u=new Uint16Array(buf,o0+b.p,b.n*4),f=new Float32Array(b.n*3);for(let i=0;i<b.n;i++){f[i*3]=u[i*4]/65535;f[i*3+1]=u[i*4+1]<9?-.2/b.o[3]:u[i*4+1]/65535;f[i*3+2]=u[i*4+2]/65535}for(let i=0;i+2<b.n;i++)if(f[i*3+1]<0&&f[i*3+7]<0){for(const k of[0,2]){const d=Math.sign(Math.round((f[i*3+6+k]-f[i*3+k])*b.o[3]*9))*.25/b.o[3];f[i*3+k]-=d;f[i*3+6+k]+=d}i+=2}g.setAttribute('position',new T.BufferAttribute(f,3))}
  const q=new Uint16Array(buf,o0+b.p,b.n*4),hi=[0,0,0];for(let i=0;i<q.length;i+=4)for(let k=0;k<3;k++)if(q[i+k]>hi[k])hi[k]=q[i+k];g.boundingBox=new T.Box3(new T.Vector3,new T.Vector3(...hi.map(v=>v/65535)));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere);
  const m=new T.Mesh(g,await mk(b.k,b.g)),s=g.boundingSphere,S=b.o[3];m.position.set(b.o[0],b.o[1],b.o[2]);m.scale.setScalar(S);m.updateMatrix();m.matrixAutoUpdate=false;m.userData={k:'V',mat:'fassade_'+b.k,room:'X',i:b.i,g:b.g};m.wc=[b.o[0]+s.center.x*S,b.o[1]+s.center.y*S,b.o[2]+s.center.z*S,s.radius*S,0];
  // crumbs and weeds are only there for eyes that are close
  if(b.far){const x=m.wc[0],z=m.wc[2];Object.defineProperty(m,'gone',{get(){const c=eye().position;return c.z>30||c.z<-22&&Math.abs(c.x-x)<99}})}
  const zo={HO:'h',h:'h',hi:'h',eh:'h',YA:'y',y:'y',yD:'y',yi:'y',ey:'y'}[b.g];if(zo)Object.defineProperty(m,'gone',{get:()=>!SEE[zo]&&!(b.k=='wall'&&zo=='h'&&SEE.v==1&&eye().position.z>0)}); // from the front the yard walls show above the gate
  if(b.k=='glas')m.layers.set(1);ROOMG.X.add(m)}
 return{tFA,tM}}
