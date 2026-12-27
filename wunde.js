// Wounds on bodies: the shader part (holes, soaked cloth, runs, mouth, bite), how they spread, and what a wounded one leaves on the floor. Also the few drops that reach the one who shoots.
import * as T from './three.module.min.js';
// needs vP, vR, vK, h21, vn, n3. The marks are there at once and stay as they are
export const WOUND=`uniform float uMth;float bld_=0.;
vec3 bmp(vec3 N,float h){vec3 X=dFdx(vP),Y=dFdy(vP),r1=cross(Y,N),r2=cross(N,X);float d=dot(X,r1);vec3 g=(dFdx(h)*r1+dFdy(h)*r2)*sign(d);d=abs(d)+1e-12;g*=min(1.,.9*d/(length(g)+1e-12));return normalize(d*N-g);}
void wounds(mat3 Q,vec3 G,inout vec3 a,inout float ro,inout vec3 N){
 bool hr=vK>15.5&&vK<16.5,cl=!hr&&(vK>14.5||vK>.5&&vK<1.5||vK>4.5&&vK<6.5||vK>10.5&&vK<11.5),fc0=vK>1.5&&vK<4.5;vec3 gn=normalize(G*Q+vec3(0.,1e-6,0.)),dn=normalize(vec3(0.,-1.,0.)*Q+vec3(0.,1e-6,0.));
 float n0=n3(vR*9.+2.),n1=n3(vR*27.+4.),n2=n3(vR*83.),n4=n3(vR*260.),px=max(length(fwidth(vR))*.7,1e-5),lu=dot(a,vec3(.3,.6,.1));
 // cloth drinks along its threads, on skin the edge is a wet line
 float ed=cl?(n0-.5)*.70+(n1-.5)*.62+(n2-.5)*.26+(vn(vec2(vR.x*130.+vR.z*90.,vR.y*620.))+vn(vec2(vR.x*620.+vR.z*350.,vR.y*130.))-1.)*.10:(n0-.5)*.5+(n1-.5)*.9+(n2-.5)*.5;
 float S=-9.,T=0.,F=0.,H=0.,hl=0.,rm=0.,fl=0.;
 for(int i=0;i<3;i++){vec4 w=uWd[i*2],e=uWd[i*2+1];if(w.w<=0.)break;vec3 q=vR-w.xyz;float s=dot(q,e.xyz);if(s<-.17||s>e.w+.17)continue;
  float fe=dot(gn,e.xyz),fc=abs(fe),sr=s/max(e.w,.01)+(n1-.5)*.3;bool ex=fe>0.;float in_=cl||hr?smoothstep(-.40,.16,fc):smoothstep(-.20,.15,fc);in_*=ex?smoothstep(.10,.45,sr):smoothstep(.90,.55,sr);in_*=smoothstep(.16,.07,max(-s,s-e.w)+(n1-.5)*.06);if(in_<=0.)continue;
  vec3 r=q-e.xyz*s;float l0=length(r),R=w.w*mix(1.,1.45,smoothstep(-.25,.25,fe)),sd=float(i)*7.3+fract(w.y*91.)*9.;if(l0>R*1.7+.03)continue;
  vec3 u=r/max(l0,1e-5);float lo=vn(u.xy*2.1+u.zz*1.7+sd),rh=(ex?.0108*(.45+1.25*lo)+w.w*.06:.0040+.0012*lo)*(cl?1.2:1.),y0=l0+(n4-.5)*(ex?.0045:.0014),hf=smoothstep(.0,.35,fc);
  if(vK>14.5&&vK<15.5&&fc>.1&&y0<rh)discard; // torn right through, the skin below shows
  if(!hr){hl=max(hl,smoothstep(rh+px,rh*.35,y0)*hf);rm=max(rm,smoothstep(rh*(ex?2.1:2.3),rh,y0)*hf);if(ex)fl=max(fl,smoothstep(rh*1.15,rh*.9,y0)*hf);}
  S=max(S,1.-l0/(hr?R*1.5:R)+ed-(1.-in_)*2.);
  if(!cl&&!hr){vec3 X=normalize(cross(e.xyz,vec3(.31,.83,.46))),Y=cross(X,e.xyz);float st=vn(vec2(dot(r,X)*210.,dot(r,Y)*17.)+sd);F=max(F,smoothstep(0.,.35,1.-l0/(R*.95)+ed*.8+(st-.5)*.7)*(.40+.45*st)*in_);T=max(T,smoothstep(1.,.55,l0/(rh*2.2+.004)+(n1-.5)*.9)*in_);}
 }
 float gl=.0;
 if(cl||hr){float b=smoothstep(0.,.09+px*9.,S),k=smoothstep(.04,.62,S),w0=smoothstep(-.17,.0,S)*(1.-b);
  if(hr){a=mix(a,vec3(.0190,.0016,.0013)*(.6+.8*n2),b*.9);ro=mix(ro,.26,b);gl=b;}
  else{a=mix(a,a*vec3(.86,.62,.58),w0*.75);vec3 c1=a*vec3(.24,.012,.010)+vec3(.012,.0006,.0004),c2=a*vec3(.045,.003,.0026)+vec3(.0085,.0007,.0006);vec3 c=mix(c1,c2,k)*(1.-.30*smoothstep(0.,.03,S)*smoothstep(.13,.05,S));a=mix(a,c,b*.97);ro=mix(ro,mix(.74,.42,k)+(n2-.5)*.18,b);N=normalize(mix(N,G,.12*k*b));gl=b*k*.6;
   a=mix(a,vec3(.010,.0011,.0010),max(rm*.65,hl));H-=hl*.003;bld_=b;}}
 else if(vK<.5||fc0&&(vK<2.5||vK>3.5)){
  if(uMth>0.){vec3 p=vR-vec3(0.,1.512,.118);p-=dn*max(dot(p,dn),0.)*(.45+.25*uMth);float st=vn(vec2(vR.x*240.,vR.y*30.)),l=length(p*vec3(1.,1.25,.70))/(.026+.034*uMth)+(n1-.5)*.75+(n2-.5)*.45+(st-.5)*.45;float c=min(uMth*2.,1.);F=max(F,smoothstep(1.12,.80,l)*(.55+.4*st)*c);T=max(T,smoothstep(.80,.50,l)*(.55+.45*n2)*c*(fc0?.55:1.));}
  float dk=smoothstep(.004,.03,lu);a=mix(a,a*vec3(.50,.060,.045)+vec3(.0065,.0002,.0001)*dk,F);ro=mix(ro,.34+.2*n2,F*.8);
  a=mix(a,vec3(.080,.014,.011),rm*(1.-T*.6)*.85);a=mix(a,mix(vec3(.092,.0052,.0040),vec3(.026,.0019,.0015),smoothstep(.35,.95,T)),T*.95);ro=mix(ro,.17+.10*n2,T);
  vec3 fs=mix(vec3(.115,.0095,.0075),vec3(.030,.0025,.0020),n4);a=mix(a,fs,fl*.9);a=mix(a,vec3(.0035,.0006,.0005),hl*(fl>0.?.80+.2*n2:1.));H+=rm*(1.-hl)*.0011-hl*.0035+fl*(n4-.5)*.0016;ro=mix(ro,.20,fl);gl=max(T,fl);bld_=max(max(F*.7,T),max(rm,hl));}
 else{float b=smoothstep(0.,.05,S)*(.35+.65*n2);a=mix(a,vec3(.024,.0020,.0016),b*.9);a=mix(a,vec3(.004,.0008,.0007),hl);ro=mix(ro,.22,b);gl=b;bld_=b;} // gloves, mask, plates
 if(hr)bld_=gl;N=bmp(N,H+gl*n1*.0010);cap_=mix(cap_,.04+.08*gl,smoothstep(.0,.3,bld_));}
// teeth went through the trousers. m: 1 fresh .. 3 soaked down into the boot
void bitten(vec3 q,float m,float sg,inout vec3 a,inout float ro,inout vec3 N,vec3 G){if(q.x*sg<0.)return;vec3 c=q-vec3(sg*.155,.30,-.005);float n0=n3(q*13.+1.),n1=n3(q*37.),n2=n3(q*110.),g=m-1.,an=abs(atan(c.x,c.z+.02))/(.85+.75*g),v=c.y>0.?c.y/(.040+.028*m):-c.y/(.055+.095*g+.02);
 float S=1.-length(vec2(an,v))+(n0-.5)*.75+(n1-.5)*.5+(n2-.5)*.22+(vn(vec2(q.x*70.,q.y*600.))+vn(vec2(q.x*600.+q.z*300.,q.y*50.))-1.)*.14;if(S<-.2)return;float b=smoothstep(0.,.07,S),k=smoothstep(.04,.6,S),w0=smoothstep(-.18,0.,S)*(1.-b);
 a*=mix(vec3(1.),vec3(.70,.55,.52),w0*.7);a=mix(a,mix(a*vec3(.55,.05,.04)+vec3(.024,.0014,.0010),vec3(.0165,.0014,.0011),k),b*.97);ro=mix(ro,mix(.55,.24,k)+(n2-.5)*.12,b);N=normalize(mix(N,G,.25*k));
 vec2 e=vec2(c.x/.027,c.y/.019);float ra=length(e),sgm=fract(atan(e.y,e.x+1e-5)*1.75+.3)-.5,d=length(vec2((ra-1.)*.021,sgm*.0125)),t=smoothstep(.0052,.0030,d+(n2-.5)*.004)*step(0.,c.z);a=mix(a,mix(vec3(.060,.0050,.0040),vec3(.0045,.0006,.0005),smoothstep(.0042,.0022,d)),t);ro=mix(ro,.18,t);N=bmp(N,k*n1*.0012-t*.003);cap_=mix(cap_,.04+.14*k,b);}
`;
// drops on glove and weapon: little beads in the space of the part, so they stay where they fell
export const BEADS=`uniform vec2 uSpl;vec3 bh3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float beads(vec3 p,float n){float o=0.,px=max(length(fwidth(p)),1e-6);for(int i=0;i<2;i++){float s=i==0?92.:210.;vec3 g=p*s+float(i)*7.7,c=floor(g),h=bh3(c+41.),k=bh3(c+97.);if(h.x>n*(i==0?.10:.20))continue;float r=.07+.24*k.x*k.x*k.x;o=max(o,clamp(.5+(r-length(g-c-.5-(k-.5)*.42))/(px*s),0.,1.));}return o;}`;
export const SPL={value:new T.Vector2},LB=Array.from({length:4},()=>new T.Vector4);
const R=Math.random;
export class Wunden{
 constructor(b){this.b=b;this.ln=0;this.wp=[0,0,0]}
 clear(foe){this.wp.fill(0);SPL.value.set(0,0);for(const l of LB)l.w=0;for(const e of foe){e.u.uMth.value=0}}
 // hit in head or chest: it comes out through nose and mouth
 add(e,n){const h=n=='head'||n=='neck'?.55:n=='chest'?.26:0,m=e.u.uMth;if(m&&m.value<h)m.value=h}
 // shot from close by: a few fine drops come back
 back(D,k){if(D>1.5)return;const a=(1.6-D)*k,g=this.b.gm;SPL.value.x=Math.min(1,SPL.value.x+.16*a);this.wp[g.wp]=Math.min(1,this.wp[g.wp]+.24*a);let n=R()<a*.9?1+(R()<a*.4):0;while(n-->0){const l=LB[this.ln++%4],an=R()*6.283,q=.42+.45*R();l.set(Math.cos(an)*q*1.5,Math.sin(an)*q,.020+.030*R()*R(),.50+.35*R())}}
 bite(){const e=this.b.gm.biter;if(e?.u.uMth)e.u.uMth.value=Math.min(1,e.u.uMth.value+.24)}
 step(dt){const gm=this.b.gm;for(const l of LB)if(l.w>0){l.w=l.w*Math.exp(-dt*.42)-dt*.03;l.y-=dt*.004;if(l.w<.02)l.w=0}SPL.value.y=this.wp[gm.wp]||0;
  {const u=gm.legs?.u.uBite;if(u?.value){const s=Math.sign(u.value),a=Math.abs(u.value);if(a<3)u.value=s*Math.min(3,a+dt*(gm.biter?.22:.11)*(1.15-a/3))}}
 }
}
