// Feedback for a hit: a short puff and a few drops that vanish in the air. Nothing sticks to walls, floors or bodies, dead ones cost nothing extra.
import * as T from './three.module.min.js';
import {BEAM,MIST,SUNV} from './shaders.js';
import {Wunden} from './wunde.js';
const MP=48,R=Math.random,v0=new T.Vector3,v1=new T.Vector3;
const NZ=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
const TORCH=`uniform vec3 uFlP,uFlD,uFlC,uFlR;${BEAM}vec3 torch(vec3 p,out vec3 L){L=uFlP-p;float d=length(L);L/=max(d,1e-4);float ca=-dot(L,uFlD);if(ca<.3||uFlC.r<=0.)return vec3(0.);return uFlC*beam(vec2(-dot(L,uFlR),-dot(L,cross(uFlR,uFlD)))/ca)/(d*d+.12+.45*exp(-d*1.6));}`;
const AV=`in vec4 ip,iv,iw;out vec2 u;out vec4 c;flat out vec4 k,ba;flat out vec3 Lv,sc;uniform float H,uEx;uniform vec3 uAmbC,uBoP,uBoC;${TORCH}
void main(){u=position.xy;k=vec4(iv.w,iw.y,0.,iw.z);ba=vec4(1.,0.,0.,0.);Lv=vec3(0.,0.,1.);sc=vec3(0.);if(iw.x<=0.){gl_Position=vec4(2.,2.,2.,1.);c=vec4(0.);return;}
 vec4 v=viewMatrix*vec4(ip.xyz,1.);vec3 vd=mat3(viewMatrix)*iv.xyz,d=vd*.0042;float z=max(-v.z,.05),px=2.*z/max(projectionMatrix[1][1]*H,1.),al=iw.x,l=length(vd.xy);vec2 e=l>1e-5?vd.xy/l:vec2(1.,0.),pe=vec2(-e.y,e.x);ba.xy=e;
 if(iv.w<.5){float w=max(ip.w,px*.8);al*=min(1.,ip.w/w*1.25);l=length(d.xy);v.xyz+=d*u.x+vec3(e*w*u.x+pe*w*u.y,0.);k.z=l/w;}
 else{v.xy+=(e*u.x*1.5+pe*u.y*.85)*ip.w;al*=smoothstep(.12,.5,z);}
 gl_Position=projectionMatrix*v;vec3 L,E=torch(ip.xyz,L);Lv=normalize(mat3(viewMatrix)*L);float q=iv.w>.5&&iv.w<1.5?.20:.30;vec3 B=uBoP-ip.xyz;E=E*q+uBoC*.16/(dot(B,B)+.4);E=uAmbC*.9+E/(1.+max(E.r,E.g)*uEx*1.1);sc=E*.34;c=vec4((q>.25?vec3(.088,.0044,.0030):vec3(.090,.0080,.0062))*E,al);}`;
const AF=`precision highp float;in vec2 u;in vec4 c;flat in vec4 k,ba;flat in vec3 Lv,sc;out vec4 o;${NZ}
void main(){float a,th=.5;vec2 n=vec2(0.);
 if(k.x>.5&&k.x<1.5){float r=length(u);if(r>1.)discard;vec2 q=u*vec2(1.3,2.2)+k.y*40.;float f=vn(q)*.36+vn(q*2.6)*.28+vn(q*7.1)*.20+vn(q*19.)*.16;a=smoothstep(1.,.0,r+(f-.5)*1.7)*smoothstep(.25,.72,f)*1.35*c.a;if(a<.01)discard;o=vec4(c.rgb*(.7+.6*f)*a,a);return;}
 float x=abs(u.x),w=mix(1.,.45+.55*vn(vec2(u.x*2.5+k.y*30.,k.y*70.)),min(k.z*.4,1.))*sqrt(max(1.-x*x*x,0.));if(w<.02)discard;a=smoothstep(w,w*.6,abs(u.y));n=vec2(u.x*x*x,clamp(u.y/w,-1.,1.));th=w;
 a*=c.a;if(a<.01)discard;float nz=sqrt(max(1.-dot(n,n),.04));vec3 N=normalize(vec3(ba.xy*n.x+vec2(-ba.y,ba.x)*n.y,nz)),h=normalize(Lv+vec3(0.,0.,1.0001));float nh=max(dot(N,h),0.),df=.35+.65*max(dot(N,Lv),0.);
 // light goes through where it is thin, the belly is dark, one hard glint on the wet skin
 o=vec4((c.rgb*mix(1.35,.55,th*nz)*df+sc*pow(nh,420.)*.30)*a,a);}`;

export class Blut{
 constructor(gm){const{G,scn,L,H}=gm;Object.assign(this,{gm,L});this.wu=new Wunden(this);
  const g=this.ag=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;
  this.aa=['ip','iv','iw'].map(k=>{const b=new T.InstancedBufferAttribute(new Float32Array(MP*4),4);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);return b});
  const m=this.am=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{...Object.fromEntries(['uFlP','uFlD','uFlC','uFlR','uBoP','uBoC','uAmbC','uEx'].map(n=>[n,G[n]])),H},vertexShader:AV,fragmentShader:AF}));m.frustumCulled=false;m.layers.set(1);m.renderOrder=13;scn.add(m);
  this.P=Array.from({length:MP},()=>({on:0}));this.pi=0;this.clear()}
 clear(){for(const p of this.P)p.on=0;this.ag.instanceCount=0;this.am.visible=false;this.wu.clear(this.gm.foe||[])}
 add(k,p,vx,vy,vz,s,life,a){Object.assign(this.P[this.pi++%MP],{on:1,k,x:p.x,y:p.y,z:p.z,vx,vy,vz,s,t:0,life,a,sd:R(),dr:k?6:.8,gs:k?s*(3+2*R()):0});this.am.visible=true}
 puff(p,d,n,sp,m,s){for(let i=0;i<n;i++){const v=sp*(.25+.75*R());this.add(0,p,(d.x+(R()-.5)*.7)*v,(d.y+(R()-.4)*.7)*v,(d.z+(R()-.5)*.7)*v,.0016+.0022*R(),.35+.25*R(),1)}for(let i=0;i<m;i++)this.add(1,p,d.x*2+(R()-.5),d.y*2+(R()-.3),d.z*2+(R()-.5),s,.28+.2*R(),.45)}
 hit(o,d,h,wp){if(wp==1&&(this.mg=(this.mg||0)+1)%3)return;v1.copy(o).addScaledVector(d,h.t+h.b.r*.5);this.puff(v1,d,wp==1?3:6,5,1,.045)}
 bite(p,d){this.puff(p,v0.copy(d).normalize(),4,1.6,0,0)}
 step(dt){this.wu.step(dt);if(!this.am.visible)return;let n=0;const[A,B,C]=this.aa.map(a=>a.array);
  for(const p of this.P){if(!p.on)continue;p.t+=dt;if(p.t>p.life){p.on=0;continue}const f=Math.exp(-p.dr*dt);p.vx*=f;p.vy=p.vy*f-(p.k?.6:9.8)*dt;p.vz*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const i=n++*4,k=p.t/p.life;
   A[i]=p.x;A[i+1]=p.y;A[i+2]=p.z;A[i+3]=p.s+p.gs*(1-Math.exp(-k*2.6));B[i]=p.vx;B[i+1]=p.vy;B[i+2]=p.vz;B[i+3]=p.k;C[i]=p.k?p.a*(1-k)*(1-k):p.a*(1-k*k);C[i+1]=p.sd;C[i+2]=k;C[i+3]=0}
  this.ag.instanceCount=n;if(n)for(const a of this.aa)a.needsUpdate=true;else this.am.visible=false}
}
