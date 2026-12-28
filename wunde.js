// Wounds on bodies: the shader part (holes, soaked cloth, runs, mouth, bite), how they spread, and what a wounded one leaves on the floor. Also the few drops that reach the one who shoots.
import * as T from './three.module.min.js';
// needs vP, vR, vK, h21, vn, n3. The marks are there at once and stay as they are
export const WOUND=`float bld_=0.;
vec3 bmp(vec3 N,float h){vec3 X=dFdx(vP),Y=dFdy(vP),r1=cross(Y,N),r2=cross(N,X);float d=dot(X,r1);vec3 g=(dFdx(h)*r1+dFdy(h)*r2)*sign(d);d=abs(d)+1e-12;g*=min(1.,.9*d/(length(g)+1e-12));return normalize(d*N-g);}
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
