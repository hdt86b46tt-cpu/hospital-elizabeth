// Blood: droplets and mist in the air (one instanced draw), stains on wall, floor and ceiling (one instanced draw, ring buffer), wounds on the body (uniforms of the monster shader).
import * as T from './three.module.min.js';
import {BEAM,MIST,SUNV} from './shaders.js';
import {Wunden} from './wunde.js';
export const S=512,COLS=4,ROWS=2;
const NP=22,NB=40,ND=110,NS=NB+ND,NU=0,NA=NS+NU+NP,MP=200,R=Math.random,cl=(x,a,b)=>x<a?a:x>b?b:x;
// ---- eight spatter plates, stamped once at the start: R coverage, G thickness. blobs: the heavy drops, from which runs start
export function bake(){let s=77123;const rnd=()=>{s=s*1664525+1013904223>>>0;return s/4294967296},W=S*COLS,out=new Uint8Array(W*S*ROWS*2),blobs=[],F=new Float32Array(S*S),C=S/2;let B;
 const drop=(x,y,r,ratio=1,a=0,tail=0,k=0)=>{const A=r*ratio,L=A+tail,m=L+3+k,x0=Math.max(1,x-m|0),x1=Math.min(S-2,x+m|0),y0=Math.max(1,y-m|0),y1=Math.min(S-2,y+m|0),c=Math.cos(a),q=Math.sin(a),n1=3+(rnd()*3|0),n2=5+(rnd()*4|0),p1=rnd()*6.3,p2=rnd()*6.3,w=r>4?.03+.05*rnd():.02;
  if(Math.hypot(x-C,y-C)+L>C-5)return;if(r>6.5)B.push([(x-C)/C,(y-C)/C,r/C]);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const dx=i+.5-x,dy=j+.5-y,u=dx*c+dy*q,v=dy*c-dx*q,k0=Math.hypot(u/A,v/r),k1=Math.hypot(u/(A*A),v/(r*r)),an=Math.atan2(v,u);let d=k1<1e-6?-r:k0*(k0-1)/k1-r*w*(Math.sin(an*n1+p1)+.4*Math.sin(an*n2+p2));
   if(tail>0&&u>0&&u<L){const e=Math.abs(v)-r*.55*Math.pow(1-u/L,1.4);d=Math.min(d,e)}
   const o=j*S+i,f=F[o];if(k>0){const h=cl(.5+.5*(f-d)/k,0,1);F[o]=f+(d-f)*h-k*h*(1-h)}else if(d<f)F[o]=d;
   }};
 const tile=(k,f)=>{F.fill(99);B=[];f();B.sort((a,b)=>b[2]-a[2]);blobs[k]=B.slice(0,14);const ox=k%COLS*S,oy=(k/COLS|0)*S;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const o=j*S+i,p=((oy+j)*W+ox+i)*2;out[p]=cl(.5-F[o]/2.2,0,1)*255;const t=Math.min(1,Math.max(0,-F[o])/19);out[p+1]=(.20*Math.min(1,Math.max(0,.4-F[o]))+.80*(1-(1-t)*(1-t)))*255}};
 // thrown straight at the surface: a torn middle, streaks that point away from it, finer and thinner outwards
 const radial=(core,n,big,spread,len)=>()=>{const lob=[];for(let i=0;i<5;i++)lob.push([rnd()*6.28,.3+rnd()*.7]);const dens=a=>{let d=.38;for(const[b,w]of lob)d+=w*Math.pow(Math.max(0,Math.cos(a-b)),5);return d};
  for(let i=0;i<core;i++){const a=rnd()*6.28,q=Math.pow(rnd(),.8)*big*2.7*Math.min(1.3,dens(a)),f=q/(big*2.7);drop(C+Math.cos(a)*q,C+Math.sin(a)*q,big*(.14+(.62-.34*f)*rnd()*rnd()+.10),1+rnd()*(.6+1.2*f),a+(rnd()-.5)*.4,rnd()<.62?big*(.5+2.1*rnd()):0,big*.24)}
  // the ring of fine satellites thrown out of the middle
  for(let i=0;i<n*.7;i++){const a=rnd()*6.28,q=big*(1.2+2.4*rnd()*(.5+dens(a)*.6)),r=.6+.9*rnd()+2.6*Math.pow(rnd(),5);drop(C+Math.cos(a)*q,C+Math.sin(a)*q,r,1.1+rnd()*1.6,a+(rnd()-.5)*.25,rnd()<.4?r*(1+3*rnd()):0)}
  for(let i=0;i<n;i++){const a=rnd()*6.28;if(rnd()>dens(a)*.8)continue;const q=big*1.1+Math.pow(rnd(),1.55)*spread,f=q/C,r=(.75+1.3*rnd()+7.5*Math.pow(rnd(),7))*(1.15-.5*f),ra=1+f*len*rnd()*2.2;drop(C+Math.cos(a)*q,C+Math.sin(a)*q,r,ra,a+(rnd()-.5)*.22,rnd()<.45&&r>1.2?r*ra*(.5+rnd()*2):0)}};
 // glancing: everything runs out towards +x
 const glance=(n,big)=>()=>{for(let i=0;i<9;i++){const x=C-150+rnd()*rnd()*120,y=C+(rnd()-.5)*46;drop(x,y,big*(.2+.6*rnd()),1.6+rnd()*1.8,(y-C)*.004+(rnd()-.5)*.12,big*(1+3.5*rnd()),big*.3)}
  for(let i=0;i<n;i++){const u=Math.pow(rnd(),1.25),x=C-170+u*400,y=C+(rnd()+rnd()-1)*(28+u*150),r=(.75+1.2*rnd()+6*Math.pow(rnd(),7))*(1.15-.45*u);drop(x,y,r,1.7+rnd()*2.6,Math.atan2(y-C,x-C+260)+(rnd()-.5)*.08,rnd()<.6?r*(2+rnd()*7):0)}};
 tile(0,radial(22,640,33,215,.9));tile(1,radial(15,560,25,225,1.2));tile(2,radial(26,720,42,200,1));
 tile(3,()=>{const dir=rnd()*6.28;for(let i=0;i<900;i++){const a=rnd()*6.28,q=Math.pow(rnd(),.75)*(150+95*rnd()*(1+.4*Math.cos(a-dir))/1.4),r=.7+.6*rnd()+3.4*Math.pow(rnd(),9);drop(C+Math.cos(a)*q,C+Math.sin(a)*q,r,1+rnd()*.7*q/C,a,0)}});
 tile(4,glance(330,17));tile(5,glance(230,12));
 tile(6,()=>{radial(18,480,31,220,1.8)();for(let i=0;i<20;i++){const a=rnd()*6.28,q=40+rnd()*70;drop(C+Math.cos(a)*q,C+Math.sin(a)*q,3+4*rnd(),1.5+rnd()*2,a,14+rnd()*50)}});
 tile(7,()=>{for(let i=0;i<210;i++){const a=rnd()*6.28,q=Math.pow(rnd(),.65)*225,r=.8+1.5*rnd()+8*Math.pow(rnd(),6);drop(C+Math.cos(a)*q,C+Math.sin(a)*q,r,1+rnd()*.8*q/C,a+(rnd()-.5)*.3,rnd()<.25?r*(1+rnd()*2):0)}});
 return{data:out,blobs,W,H:S*ROWS}}
const NZ=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
// torch on a point, without shadow
const TORCH=`uniform vec3 uFlP,uFlD,uFlC,uFlR;${BEAM}vec3 torch(vec3 p,out vec3 L){L=uFlP-p;float d=length(L);L/=max(d,1e-4);float ca=-dot(L,uFlD);if(ca<.3||uFlC.r<=0.)return vec3(0.);return uFlC*beam(vec2(-dot(L,uFlR),-dot(L,cross(uFlR,uFlD)))/ca)/(d*d+.12+.45*exp(-d*1.6));}`;
// kinds: 0 plate from the atlas, 1 single drop with tail, 3 small pool
const DV=`in vec4 ia,ib,ic,id,ie;out vec2 u,q;out vec3 wp;flat out vec3 N,U,V;flat out vec4 k,cr;flat out float hl;out vec2 rel;out float fd;uniform float uT;uniform vec2 uHead;
void main(){float t=uT-ic.w;if(ib.w<0.||t<0.){gl_Position=vec4(2.,2.,2.,1.);u=q=rel=vec2(0.);wp=N=U=V=vec3(0.);k=cr=vec4(0.);fd=hl=0.;return;}
 hl=length(ib.xyz);float hw=length(ic.xyz);U=ib.xyz/max(hl,1e-5);V=ic.xyz/max(hw,1e-5);N=cross(U,V);u=position.xy;q=u*vec2(hl,hw);vec3 o=ib.xyz*u.x+ic.xyz*u.y;wp=ia.xyz+o;
 rel=abs(N.y)>.7?o.xz:abs(N.x)>.7?o.zy:o.xy;cr=id;k=vec4(ib.w,ia.w,t,hw);fd=1.;float i=float(gl_InstanceID);if(i>=${NS}.)fd=1.;else if(i>=${NB}.){float a=mod(uHead.y-i+${NB}.+${ND}.,${ND}.)/${ND}.;fd=smoothstep(1.,.92,a);}else{float a=mod(uHead.x-i+${NB}.,${NB}.)/${NB}.;fd=smoothstep(1.,.92,a);}fd*=ie.y;
 vec4 v=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*v;v.z+=min(N.y>.5&&ia.z>-.15?.07:.0015-.0022*v.z,-.3*v.z);vec4 v2=projectionMatrix*v;gl_Position.z=v2.z/v2.w*gl_Position.w;k.x=ib.w+ie.x*.01;}`;
const DF=`precision highp float;precision highp samplerCube;precision highp sampler2DShadow;in vec2 u,q;in vec3 wp;flat in vec3 N,U,V;flat in vec4 k,cr;flat in float hl;in vec2 rel;in float fd;out vec4 o;
uniform sampler2D tB;uniform samplerCube tProbe;uniform sampler2DShadow tShadow;uniform mat4 uFlM;uniform vec3 uBoP,uBoC,uAmbC,uFog;uniform float uPk,uPMip,uFk,uJt;uniform vec3 uBa,uBx,uBp;${NZ}${TORCH}${MIST}${SUNV}
void main(){if(rel.x<cr.x||rel.x>cr.y||rel.y<cr.z||rel.y>cr.w)discard;
 bool wall=abs(N.y)<.5,soil=N.y>.5&&wp.z>-.15;float kd=floor(k.x+.001),sd=k.y,t=k.z,hw=k.w,cov=0.,h=0.,px=max(length(fwidth(q))*.7,1e-6);vec2 g=vec2(0.);float dry=90.;
 if(kd<.5){float ti=floor(fract(k.x)*100.+.5),a=ti>3.5&&ti<5.5?0.:sd*6.2832,c=cos(a),s=sin(a);vec2 w=u;if(ti>3.5&&ti<5.5&&fract(sd*7.)>.5)w.y=-w.y;w=mat2(c,s,-s,c)*w;if(max(abs(w.x),abs(w.y))>.985)discard;
  vec2 cell=vec2(mod(ti,4.),floor(ti/4.)),z=vec2(.25,.5);vec2 tc=(cell+w*.5+.5)*z;vec2 sz=vec2(2048.,1024.);float mg=length(fwidth(tc)*sz)*.7;vec2 gx=dFdx(tc),gy=dFdy(tc),r=textureGrad(tB,tc,gx,gy).rg;vec2 d=vec2(textureGrad(tB,tc+vec2(1.5/sz.x,0.),gx,gy).g,textureGrad(tB,tc+vec2(0.,1.5/sz.y),gx,gy).g)-r.g;
  cov=clamp((r.x-mix(.36,.5,smoothstep(.5,1.6,mg)))/clamp(mg*.8,.16,1.)+.5,0.,1.);h=r.y;d=d*mat2(c,s,-s,c);if(ti>3.5&&ti<5.5&&fract(sd*7.)>.5)d.y=-d.y;float rm=smoothstep(.10,.20,r.y)*(1.-smoothstep(.20,.42,r.y));g=d*mix(1.2,.6,r.y);float n1=vn(q*43.+sd*40.);
  h=r.y*(.55+.8*n1)+.20*rm;g+=(n1-.5)*.5*smoothstep(.25,.8,r.y);cov*=smoothstep(0.,.05,t);dry=170.;}
 else if(kd<1.5){vec2 p=q/hw;float L=max(length(vec2(hl,0.))/hw,1.),x=p.x/L,wb=1.+.10*(vn(p*2.3+sd*50.)-.5);float b=L<1.25?0.:.32,e=(x+b)/(1.-b);float wi=.92*sqrt(max(1.-e*e,0.));if(L>1.25)wi=max(wi,.42*pow(max(1.-(x+b)/(1.+b),0.),1.5)*step(-b,x));float w=(wi*wb-abs(p.y))*hw;if(L>2.2){float s2=length((p-vec2(L*.93,0.))*vec2(.6,1.));w=max(w,(.16-s2)*hw);}else if(hw>.006){float rl=length(p);w-=hw*(.03+.30*pow(vn(p/max(rl,.01)*3.4+sd*60.),2.))*smoothstep(.4,1.,rl);}
  cov=clamp(.5+w/px,0.,1.);h=1.-pow(1.-clamp(w/(hw*.55),0.,1.),2.);h*=min(1.,.35+hw*60.);g=-vec2(e*step(e,.0)*.5+max(e,0.)*.5,p.y)*(wall?.5:.32)*step(0.,w);dry=80.+hw*9000.;}
 else{vec2 p=q/hw;float gr=.60*(1.-exp(-t*4.)),r=length(p);vec2 di=p/max(r,1e-4);
  float lo=vn(mat2(.8,.6,-.6,.8)*wp.xz*9.),fi=vn(di*1.5+sd*37.),n1=vn(wp.xz*41.),w=(gr-r*(1.26-.50*fi-.16*lo)-.10*(lo-.5)-.03*(n1-.5))*hw*.85;w=min(w,(1.-r)*hw);cov=clamp(.5+w/px,0.,1.);float m=clamp(w/.005,0.,1.);h=.34+.30*smoothstep(0.,.004,w)+.36*smoothstep(.003,.05,w);
  g=-di*(1.-m)*(1.-m)*.40*step(0.,w)+vec2(n1-.5,lo-.5)*.05;dry=600.;}
 cov*=fd;if(cov<.012)discard;
 // thin film lets the wall through and turns brown first, thick blood stays dark, wet and smooth
 float thk=clamp(h,0.,1.),wet=exp(-t/(dry*(.4+1.2*thk)));vec3 a=mix(mix(vec3(.205,.0125,.0075),vec3(.098,.0050,.0036),smoothstep(.04,.40,thk)),vec3(.026,.0017,.0014),smoothstep(.32,.95,thk));if(kd>2.5&&kd<3.5)a*=mix(.8,.36,smoothstep(.45,1.,thk));a=mix(a*vec3(.62,.80,.80)+vec3(0.,.0014,.0008),a,wet);float al=cov*mix(.62,.985,smoothstep(.0,.40,thk));if(kd>2.5&&kd<3.5)al=cov*mix(.40,.985,smoothstep(.34,.72,h));if(soil){float lf=vn(wp.xz*47.)*.6+vn(wp.xz*131.)*.4;al*=mix(.5,1.,smoothstep(.25,.62,lf+.25*thk));wet*=.35;a*=.8;}
 vec3 n=normalize(N-(U*g.x+V*g.y)*mix(.55,1.,wet)),vv=normalize(cameraPosition-wp);if(dot(N,vv)<0.)discard;n=normalize(n+vv*max(0.,.02-dot(n,vv)));bool pl=kd>2.5&&kd<3.5;float ro=mix(.50,.13,wet*smoothstep(.05,.3,thk)),nv=max(dot(n,vv),.02);
 vec3 L,F=torch(wp,L),c=uAmbC*a*.9;
 {vec3 rr=reflect(-vv,n);if(uBx.x<900.){vec3 iv=1./(abs(rr)+1e-4)*sign(rr+1e-6),m1=(uBa-wp)*iv,m2=(uBx-wp)*iv,m=max(m1,m2);rr=wp+rr*max(min(min(m.x,m.y),m.z),0.)-uBp;}vec3 pb=textureLod(tProbe,rr,(pl?.52:sqrt(ro))*(uPMip-1.)).rgb*uPk;c+=pb*((pl?.014:.018)+(pl?.42:.55)*(1.-ro)*pow(1.-nv,5.))*wet;}
 if(F.g>.0004){vec4 z=uFlM*vec4(wp+N*.01,1.);float sh=1.;if(z.w>0.){vec3 y=z.xyz/z.w;y.z-=.0012;sh=texture(tShadow,y);}
  float nl=max(dot(n,L),0.);vec3 H=normalize(L+vv+N*1e-4);float nh=max(dot(n,H),0.),sp=mix(pow(nh,24.)*.004,pow(nh,900.)*(pl?.20:.50)+pow(nh,140.)*.004,smoothstep(.5,.13,ro));c+=F*sh*nl*(a/3.1416+sp);}
 {vec3 B=uBoP-wp;float b=dot(B,B);c+=uBoC*a*.22/(b+.45);}
 if(uSunC.r>.001&&wp.z>.2){float s=max(dot(n,uSunD),0.);if(s>0.)c+=uSunC*2.5*a/3.1416*s*sunF(wp+N*.03);}
 c=mist(min(c,vec3(40.)),wp);o=vec4(c*al,al);}`;
// in the air: 0 drop drawn out along its way, 1 mist, 2 sheet that bursts out of the wound and tears into strands, 3 thread that necks and breaks into beads
const AV=`in vec4 ip,iv,iw;out vec2 u;out vec4 c;flat out vec4 k,ba;flat out vec3 Lv,sc;uniform float H,uEx;uniform vec3 uAmbC,uBoP,uBoC;${TORCH}
void main(){u=position.xy;k=vec4(iv.w,iw.y,0.,iw.z);ba=vec4(1.,0.,0.,0.);Lv=vec3(0.,0.,1.);sc=vec3(0.);if(iw.x<=0.){gl_Position=vec4(2.,2.,2.,1.);c=vec4(0.);return;}
 vec4 v=viewMatrix*vec4(ip.xyz,1.);vec3 vd=mat3(viewMatrix)*iv.xyz,d=vd*.0042;float z=max(-v.z,.05),px=2.*z/max(projectionMatrix[1][1]*H,1.),al=iw.x,l=length(vd.xy);vec2 e=l>1e-5?vd.xy/l:vec2(1.,0.),pe=vec2(-e.y,e.x);ba.xy=e;
 if(iv.w<.5){float w=max(ip.w,px*.8);al*=min(1.,ip.w/w*1.25);l=length(d.xy);v.xyz+=d*u.x+vec3(e*w*u.x+pe*w*u.y,0.);k.z=l/w;}
 else if(iv.w<1.5){v.xy+=(e*u.x*1.5+pe*u.y*.85)*ip.w;al*=smoothstep(.12,.5,z);}
 else if(iv.w<2.5){vec3 dn=normalize(d+1e-6);bool ax=abs(dn.z)>.72;if(ax){v.xyz+=dn*ip.w*.4;v.xy+=u*ip.w*.5;}else{v.xy+=e*(u.x*.5+.42)*ip.w*length(dn.xy)+pe*u.y*ip.w*.52;v.z+=dn.z*(u.x*.5+.42)*ip.w;}k.z=ax?1.:0.;al*=smoothstep(.10,.4,z);}
 else{float w=max(ip.w,px*.7);al*=min(1.,ip.w/w*1.2);vec3 h=normalize(vd+1e-6)*iw.w*(.3+.7*min(1.,iw.z*2.2));v.xyz+=h*u.x+vec3(e*w*u.x+pe*w*3.*u.y,0.);k.z=length(h.xy)/w+1.;al*=smoothstep(.05,.2,z);}
 gl_Position=projectionMatrix*v;vec3 L,E=torch(ip.xyz,L);Lv=normalize(mat3(viewMatrix)*L);float q=iv.w>.5&&iv.w<1.5?.20:.30;vec3 B=uBoP-ip.xyz;E=E*q+uBoC*.16/(dot(B,B)+.4);E=uAmbC*.9+E/(1.+max(E.r,E.g)*uEx*1.1);sc=E*.34;c=vec4((q>.25?vec3(.088,.0044,.0030):vec3(.090,.0080,.0062))*E,al);}`;
const AF=`precision highp float;in vec2 u;in vec4 c;flat in vec4 k,ba;flat in vec3 Lv,sc;out vec4 o;${NZ}
void main(){float a,th=.5;vec2 n=vec2(0.);
 if(k.x>.5&&k.x<1.5){float r=length(u);if(r>1.)discard;vec2 q=u*vec2(1.3,2.2)+k.y*40.;float f=vn(q)*.36+vn(q*2.6)*.28+vn(q*7.1)*.20+vn(q*19.)*.16;a=smoothstep(1.,.0,r+(f-.5)*1.7)*smoothstep(.25,.72,f)*1.35*c.a;if(a<.01)discard;o=vec4(c.rgb*(.7+.6*f)*a,a);return;}
 if(k.x<.5){float x=abs(u.x),w=mix(1.,.45+.55*vn(vec2(u.x*2.5+k.y*30.,k.y*70.)),min(k.z*.4,1.))*sqrt(max(1.-x*x*x,0.));if(w<.02)discard;a=smoothstep(w,w*.6,abs(u.y));n=vec2(u.x*x*x,clamp(u.y/w,-1.,1.));th=w;}
 else if(k.x<2.5){float s,ag=k.w;vec2 di;if(k.z>.5){s=length(u);di=u/max(s,1e-3);}else{s=u.x*.5+.5;di=normalize(vec2(s*1.1+.02,u.y));s=length(vec2(s,u.y*.55));}
  float wa=(vn(vec2(s*4.,k.y*50.))-.5)*.5*s;di=mat2(cos(wa),sin(wa),-sin(wa),cos(wa))*di;vec2 q=di*3.6+k.y*60.;float re=.42+.78*vn(di*1.6+k.y*17.),st=mix(vn(q)*.45+vn(q*2.7)*.35+vn(q*6.1)*.20,vn(q*2.3)*.40+vn(q*5.3)*.45+vn(q*11.)*.15,smoothstep(.15,.6,s)),bd=vn(vec2(dot(q,vec2(3.,2.)),s*13.-ag*5.+k.y*9.));
  float w=st+(bd-.5)*(.45+.75*ag)*smoothstep(.1,.6,s)-mix(.30,.70,smoothstep(.0,.8,s/re))-.55*ag*ag-.18*ag*(1.-smoothstep(.0,.55,s))-.6*smoothstep(re*.85,re*1.05,s);float fw=max(fwidth(w),.004);a=clamp(w/fw+.5,0.,1.);if(a<=0.)discard;vec2 pe=vec2(-di.y,di.x);n=pe*clamp((vn(q*2.3-pe*.22)-vn(q*2.3+pe*.22))*2.4,-.9,.9);th=smoothstep(0.,.22,w);n+=(vec2(vn(u*17.+k.y*30.),vn(u*17.+k.y*70.))-.5)*.8;n=vec2(dot(n,ba.xy),dot(n,vec2(-ba.y,ba.x)));a*=mix(.75,1.,th);}
 else{float X=u.x*k.z,Y=u.y*3.,x=u.x*u.x,s=k.y;Y-=((vn(vec2(X*.13+s*40.,s*9.))-.5)*2.4+(vn(vec2(X*.45+s*80.,s*3.))-.5)*.7)*min(k.z*.08,1.);float cx=X/4.2+s*7.,i=floor(cx),f=(fract(cx)-.5)*4.2,r=(.38+.72*h21(vec2(i,s*90.)))*sqrt(max(1.-x*x,0.)),b=sqrt(max(r*r-f*f*.42,0.)),nk=mix(.52,-.15,smoothstep(.12,.7,k.w*(.55+.9*h21(vec2(i+.5,s*31.)))))*(1.-x),w=max(b,nk);if(w<.03)discard;
  float fy=max(fwidth(Y),1e-4);a=clamp((w-abs(Y))/fy+.5,0.,1.);n=vec2(b>nk?f/max(r,.1)*.5:0.,clamp(Y/w,-1.,1.));th=w;}
 a*=c.a;if(a<.01)discard;float nz=sqrt(max(1.-dot(n,n),.04));vec3 N=normalize(vec3(ba.xy*n.x+vec2(-ba.y,ba.x)*n.y,nz)),h=normalize(Lv+vec3(0.,0.,1.0001));float nh=max(dot(N,h),0.),df=.35+.65*max(dot(N,Lv),0.);
 // light goes through where it is thin, the belly is dark, one hard glint on the wet skin
 o=vec4((c.rgb*mix(1.35,.55,th*nz)*df+sc*pow(nh,420.)*.30)*a,a);}`;
const v0=new T.Vector3,v1=new T.Vector3,v2=new T.Vector3,v3=new T.Vector3,v4=new T.Vector3,v5=new T.Vector3,v6=new T.Vector3,v7=new T.Vector3,B0=new T.Box3,m0=new T.Matrix4,m1=new T.Matrix4,m3=new T.Matrix3;
export class Blut{
 constructor(gm){const{G,scn,L,PROBE,H}=gm;Object.assign(this,{gm,L,PROBE});this.wu=new Wunden(this);this.t=0;this.hd=0;this.budget=0;const A=bake();this.blobs=A.blobs;const tx=this.tx=new T.DataTexture(A.data,A.W,A.H,T.RGFormat);tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.generateMipmaps=true;tx.anisotropy=4;tx.needsUpdate=true;
  const quad=(n,names)=>{const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;const a=names.map(k=>{const b=new T.InstancedBufferAttribute(new Float32Array(n*4),4);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);return b});return[g,a]},pick=(...k)=>Object.fromEntries(k.map(n=>[n,G[n]])),mesh=(g,u,vs,fs,o)=>{const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:u,vertexShader:vs,fragmentShader:fs}));m.frustumCulled=false;m.layers.set(1);m.renderOrder=o;scn.add(m);return m};
  [this.dg,this.da]=quad(NA,['ia','ib','ic','id','ie']);[this.ag,this.aa]=quad(MP,['ip','iv','iw']);
  this.u={...pick('uFlP','uFlD','uFlC','uFlR','uFlM','tShadow','uBoP','uBoC','uAmbC','uFog','uFk','tSun','uSunM','uSunN','uSunC','uSunD'),tB:{value:tx},tProbe:{value:null},uPk:{value:1},uBa:{value:new T.Vector3},uBx:{value:new T.Vector3(999,0,0)},uBp:{value:new T.Vector3},uPMip:{value:gm.touch?7:8},uT:{value:0},uHead:{value:new T.Vector2},uJt:{value:0}};
  this.dm=mesh(this.dg,this.u,DV,DF,3);this.am=mesh(this.ag,{...pick('uFlP','uFlD','uFlC','uFlR','uBoP','uBoC','uAmbC','uEx'),H},AV,AF,13);
  // particle state: position, radius, speed, kind, age, life, drag, alpha, seed, sticks, plane (n, d), source
  this.P=Array.from({length:MP},()=>({on:0,x:0,y:0,z:0,s:0,vx:0,vy:0,vz:0,k:0,t:0,life:1,dr:1,a:1,sd:0,st:0,gs:0,pn:0,nx:0,ny:0,nz:0,pd:0,sx:0,sy:0,sz:0,fy:0,l:0}));this.pi=0;this.live=0;this.ext=[0,0,0,0];this.clear()}
 clear(){this.hd=this.hb=this.hu=0;this.t=0;for(const a of this.da)a.array.fill(0);for(let i=0;i<NA;i++)this.da[1].array[i*4+3]=-1;this.da.forEach(a=>a.needsUpdate=true);this.dg.instanceCount=0;for(const p of this.P)p.on=0;this.ag.instanceCount=0;this.dm.visible=this.am.visible=false;for(const e of this.gm.foe||[]){e.wn=0;e.sl=null;e.bl=0;
for(const w of e.u.uWd.value)w.set(0,0,0,0)}this.wu.clear(this.gm.foe||[])}
 // order in the draw: big stains, single drops, puddles, pools under bodies. Pools come last, so they swallow what they reach
 // ---- where does a stain have ground under it
 solid(x,y,z){for(const c of this.L.cell(x,z))if(c[6]&&x>c[0]&&x<c[2]&&z>c[1]&&z<c[3]&&y>c[4]&&y<c[5])return 1;return 0}
 sup(x,y,z,nx,ny,nz){const L=this.L;if(ny>.5)return Math.abs(L.floorAt(x,z)-y)<(z>-.15?.05:.012)&&!this.solid(x,y+.05,z);if(ny<-.5)return Math.abs(L.ceil(x,z)-y)<.02&&!this.solid(x,y-.05,z);return this.solid(x-nx*.02,y,z-nz*.02)&&!this.solid(x+nx*.02,y,z+nz*.02)&&y>L.floorAt(x+nx*.06,z+nz*.06)&&y<L.ceil(x+nx*.06,z+nz*.06)}
 // how far the surface goes on in its two directions: exact enough to cut the stain at a corner or a door frame
 extent(p,n,r){const E=this.ext,ny=n.y,ax=Math.abs(n.x)>.7,fl=Math.abs(ny)>.7,sl=fl&&ny<.9999?1/ny:0,at=(a,b)=>fl?this.sup(p.x+a,p.y-(n.x*a+n.z*b)*sl,p.z+b,n.x,ny,n.z):ax?this.sup(p.x,p.y+b,p.z+a,n.x,ny,n.z):this.sup(p.x+a,p.y+b,p.z,n.x,ny,n.z);if(!at(0,0))return 0;
  const run=(sa,sb,oa,ob,m)=>{const st=Math.max(.05,m/7);let g=0;for(let s=st;;s+=st){const q=Math.min(s,m);if(!at(oa+sa*q,ob+sb*q)){let a=g,b=q;for(let i=0;i<5;i++){const c=(a+b)/2;at(oa+sa*c,ob+sb*c)?a=c:b=c}return a}g=q;if(q>=m)return m}};
  const a0=run(-1,0,0,0,r),a1=run(1,0,0,0,r),b0=run(0,-1,0,0,r),b1=run(0,1,0,0,r);E[0]=-a0;E[1]=a1;E[2]=-b0;E[3]=b1;
  for(let i=0;i<2;i++)for(let j=2;j<4;j++){const a=E[i]*.98,b=E[j]*.98;if(at(a,b))continue;const la=run(Math.sign(a),0,0,b,Math.abs(a)),lb=run(0,Math.sign(b),a,0,Math.abs(b)),wa=(E[1]-E[0])*(Math.abs(b)-lb),wb=(E[3]-E[2])*(Math.abs(a)-la);if(wa<=wb)E[j]=Math.sign(b)*lb;else E[i]=Math.sign(a)*la}
  return 1}
 // write one stain. d: direction in the plane, hl along it, hw across, kind+tile, wait: seconds until it shows
 put(p,n,d,hl,hw,kind,tile=0,wait=0,a=1,slot=-1){if(n.y>.9&&p.z>-.15){const L=this.L,h=L.floorAt(p.x,p.z);p.y=h;n=this.nT.set(L.floorAt(p.x-.12,p.z)-L.floorAt(p.x+.12,p.z),.24,L.floorAt(p.x,p.z-.12)-L.floorAt(p.x,p.z+.12)).normalize()}if(!this.extent(p,n,Math.hypot(hl,hw)*(kind==1?.9:1)))return 0;const E=this.ext;if(kind==1&&Math.min(-E[0],E[1],-E[2],E[3])<hw)return 0;
  const ring=slot<0,j=!ring?0:kind==1?NB+this.hd++%ND:this.hb++%NB,i=(ring?j:NS+slot)*4,[A,B,C,D,F]=this.da,o=.0016+.0011*(ring?j%5/5:0);v0.copy(d).addScaledVector(n,-d.dot(n));if(v0.lengthSq()<1e-6)v0.set(n.y,n.z,n.x).cross(n);v0.normalize();v1.crossVectors(n,v0);
  A.array[i]=p.x+n.x*o;A.array[i+1]=p.y+n.y*o;A.array[i+2]=p.z+n.z*o;A.array[i+3]=R();B.array[i]=v0.x*hl;B.array[i+1]=v0.y*hl;B.array[i+2]=v0.z*hl;B.array[i+3]=kind;C.array[i]=v1.x*hw;C.array[i+1]=v1.y*hw;C.array[i+2]=v1.z*hw;C.array[i+3]=this.t+wait;for(let q=0;q<4;q++)D.array[i+q]=E[q];F.array[i]=tile;F.array[i+1]=a;
  this.u.uHead.value.set((this.hb-1+NB)%NB,(this.hd-1+ND)%ND);this.dg.instanceCount=NA;this.dirty=1;this.dm.visible=true;return A.array[i+3]+1}
 // first wall, floor or ceiling; it flies past furniture, a door stops it for good
 look(o,d,max){let s=0;v2.copy(o);for(let i=0;i<3;i++){const w=this.L.ray(v2,d,max-s);s+=w.t;if(w.t>=max-(s-w.t)-1e-3||w.k=='door')return null;if(w.k!='prop'){w.t=s;return w}s+=.03;v2.copy(o).addScaledVector(d,s)}return null}
 // the main stain of a shot: stretched the more it glances, a few heavy drops of it run down
 plate(p,n,d,t,k,wait){const ci=Math.max(.26,-(d.x*n.x+d.y*n.y+d.z*n.z)),ra=1/ci,far=t>2.1,gl=ra>1.75,ti=far?(R()<.35?3:R()<.5?7:1):gl?(R()<.6?4:5):k>1.15?(R()<.55?2:R()<.5?0:6):R()<.42?1:R()<.8?0:7;let hw=cl((.21+.115*t)*Math.sqrt(k)*(.85+.35*R()),.10,.62);const hl=gl?hw*Math.min(ra,2.6)*.8:hw*ra;v3.copy(d);return this.put(p,n,v3,hl,hw,0,ti,wait)}
 add(k,p,vx,vy,vz,s,life,a){const q=this.P[this.pi++%MP];q.on=1;q.k=k;q.x=q.sx=p.x;q.y=q.sy=p.y;q.z=q.sz=p.z;q.vx=vx;q.vy=vy;q.vz=vz;q.s=s;q.t=0;q.life=life;q.a=a;q.sd=R();q.st=0;q.pn=0;q.gs=0;q.l=0;q.g2=0;q.dr=k==2?.01:k==1?6:.55+.0011/s;this.am.visible=true;return q}
 // n droplets round a direction; big ones are few, keep their speed and leave a mark
 spray(p,d,n,sp,cone,stick,w,fy,big){v0.set(d.y,d.z,d.x).cross(d).normalize();v1.crossVectors(d,v0);const ax=v0.x,ay=v0.y,az=v0.z,bx=v1.x,by=v1.y,bz=v1.z;for(let i=0;i<n;i++){const a=R()*6.283,c=cone*Math.pow(R(),.75),x=Math.cos(a)*c,y=Math.sin(a)*c,g=Math.pow(R(),4),s=(.0011+.0017*R()+.0046*g*g+.0016*g)*(big||1),v=sp*(.18+.82*R())*(1.1-.5*c),q=this.add(0,p,(d.x+ax*x+bx*y)*v,(d.y+ay*x+by*y)*v+.35*R(),(d.z+az*x+bz*y)*v,s,1.6,1);q.st=R()<stick?1:0;q.fy=fy;if(w){q.pn=1;q.nx=w.n[0];q.ny=w.n[1];q.nz=w.n[2];q.pd=(p.x+d.x*w.t)*q.nx+(p.y+d.y*w.t)*q.ny+(p.z+d.z*w.t)*q.nz}}}
 // threads of blood: long, thin, they stretch, neck and fall apart into drops
 lig(p,d,n,sp,cone,l,w,fy,big=1){v0.set(d.y,d.z,d.x).cross(d).normalize();v1.crossVectors(d,v0);const ax=v0.x,ay=v0.y,az=v0.z,bx=v1.x,by=v1.y,bz=v1.z;for(let i=0;i<n;i++){const a=R()*6.283,c=cone*(.15+.85*Math.sqrt(R())),x=Math.cos(a)*c,y=Math.sin(a)*c,v=sp*(.35+.65*R()),q=this.add(3,p,(d.x+ax*x+bx*y)*v,(d.y+ay*x+by*y)*v+.25*R(),(d.z+az*x+bz*y)*v,(.0021+.0028*R()*R())*big,.20+.24*R(),1);q.l=l*(.45+.85*R());q.st=1;q.fy=fy;if(w){q.pn=1;q.nx=w.n[0];q.ny=w.n[1];q.nz=w.n[2];q.pd=(p.x+d.x*w.t)*q.nx+(p.y+d.y*w.t)*q.ny+(p.z+d.z*w.t)*q.nz}}}
 jet(p,d,n,l,cone){for(let i=0;i<n;i++){const q=this.add(2,p,d.x+(R()-.5)*cone,d.y+(R()-.5)*cone,d.z+(R()-.5)*cone,.05,.24+.14*R(),1);q.gs=l*(.65+.6*R())}}
 mist(p,d,n,sp,s,a){for(let i=0;i<n;i++){const v=sp*(.25+R()),q=this.add(1,p,d.x*v+(R()-.5)*1.1,d.y*v+(R()-.3)*.8,d.z*v+(R()-.5)*1.1,s*(.6+.6*R()),.32+.42*R(),a);q.gs=s*(3.2+3*R())}}
 // a round goes through a body. h: result of Game.trace, wp: 0 rifle 1 minigun 2 pistol
 hit(o,d,h,wp){const b=h.b,e=h.e,hx=b.p.x-o.x,hy=b.p.y-o.y,hz=b.p.z-o.z,q=hx*hx+hy*hy+hz*hz-h.t*h.t,ch=Math.sqrt(Math.max(b.r*b.r-q,b.r*b.r*.12)),head=b.n=='head'||b.n=='neck',k=(wp==2?1.15:wp==1?.75:1.6)*(head?1.4:b.m<.8?.75:1),every=wp!=1||(this.mg=(this.mg||0)+1)%3==0;
  const p=this.pA.copy(o).addScaledVector(d,h.t-ch),x=this.pB.copy(o).addScaledVector(d,h.t+ch*.9),fy=this.L.floorAt(x.x,x.z);this.wu.back(p.distanceTo(this.gm.cam.position),k);this.wound(e,b,p,d,ch*1.9,(wp==2?.030:wp==1?.032:.048)*(head?1.15:1));
  // everything leaves on the far side, the way the round goes
  const n=this.dd.copy(d);n.x+=(R()-.5)*.16;n.y+=(R()-.5)*.16;n.z+=(R()-.5)*.16;n.normalize();if(!every)return;const sk=Math.sqrt(k),w=this.look(x,n,wp==0?4.4:3.1);this.jet(x,n,wp==0?2:1,.55*sk,.40);this.lig(x,n,wp==1?2:Math.round(5*k),wp==0?7.5:5.5,.42,.085*sk,w,fy);this.mist(x,n,wp==1?1:2,4.2,.040*sk,.50);this.spray(x,n,Math.round((wp==1?7:17)*k),wp==0?11:8,.42,.22,w,fy,1.2);
  if(w){v3.copy(x).addScaledVector(n,w.t);this.pC.copy(v3);this.nn.set(w.n[0],w.n[1],w.n[2]);this.plate(this.pC,this.nn,n,w.t,k*(w.t>2.1?.7:.85),w.t/11)}}
 // a bite tears: a little of it, downwards
 bite(p,d,n){this.wu.bite();this.dd.copy(d).normalize();this.spray(p,this.dd,n,1.9,.8,.3,null,this.L.floorAt(p.x,p.z))}
 // the pool under a body has its own slot, shots never push it out
 get pb(){return NS}
 pool(c,e){const i=this.gm.foe.indexOf(e);if(i<0||i>=NP)return;const y=this.L.floorAt(c.x,c.z);this.pC.set(c.x,y,c.z);this.dd.set(R()-.5,0,R()-.5);const r=(e.kind=='tall'?.75:.44+.16*R())*(c.z>-.15?.7:1);this.put(this.pC,UP,this.dd,r,r,3,0,0,1,NU+i)}
 // entry and exit are one line through the body, kept in the space of the resting mesh, so the marks move with the skin
 wound(e,b,p,d,ch,r){const u=e.u?.uWd;if(!u)return;const i=(e.wn=(e.wn||0)+1)-1,a=u.value[i%3*2],c=u.value[i%3*2+1];e.mesh.updateMatrixWorld(true);m0.multiplyMatrices(e.mesh.matrixWorld,e.B[e.id[b.n]]);if(Math.abs(m0.determinant())<1e-9)return;m0.invert();v0.copy(p).applyMatrix4(m0);v1.copy(p).add(d).applyMatrix4(m0).sub(v0).normalize();a.set(v0.x,v0.y,v0.z,r*(1.1+.4*R()));c.set(v1.x,v1.y,v1.z,ch);this.wu.add(e,b.n)}
 step(dt){this.t+=dt;const gm=this.gm,L=this.L;this.u.uT.value=this.t;const rk=gm.roomAt(gm.cam.position.x,gm.cam.position.z),q=this.PROBE[rk];this.u.uJt.value='CRFVUPNJW'.includes(rk||'-')?1:0;if(q?.p){this.u.uBa.value.copy(q.a);this.u.uBx.value.copy(q.b);if(rk=='X')this.u.uBx.value.x=999;this.u.uBp.value.copy(q.p);this.u.tProbe.value=q.t.value;this.u.uPk.value=q.k.value}
  this.wu.step(dt);
  // droplets
  if(this.am.visible){let n=0,rays=3;const A=this.aa[0].array,B=this.aa[1].array,C=this.aa[2].array;for(const p of this.P){if(!p.on)continue;p.t+=dt;if(p.t>p.life){p.on=0;if(p.k==3)this.part(p);continue}const dr=p.k==0||p.k==3,f=Math.exp(-p.dr*dt);p.vx*=f;p.vy=p.vy*f-(dr?9.8:.6)*dt;p.vz*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    if(p.k==2){p.x=p.sx;p.y=p.sy-1.6*p.t*p.t;p.z=p.sz}if(dr){let land=0;if(p.pn&&p.x*p.nx+p.y*p.ny+p.z*p.nz<p.pd)land=1;else if(p.vy<0&&p.y<p.fy+.5&&p.y<L.floorAt(p.x,p.z)+.004)land=2;if(land){if(p.st){if(rays-->0){p.on=0;this.land(p)}}else p.on=0;continue}}
    const i=n++*4,k=p.t/p.life;A[i]=p.x;A[i+1]=p.y;A[i+2]=p.z;A[i+3]=!dr?p.s+p.gs*(1-Math.exp(-k*(p.k==2?4.5:2.6))):p.s;B[i]=p.vx;B[i+1]=p.vy;B[i+2]=p.vz;B[i+3]=p.k;C[i+2]=k;C[i]=p.k==2?p.a*(1-k**9):p.k==1?p.a*(1-k)*(1-k)*Math.min(1,.4+k*6):p.a;C[i+1]=p.sd;C[i+3]=p.l}
   this.ag.instanceCount=this.live=n;if(n)for(const a of this.aa)a.needsUpdate=true;else this.am.visible=false}
  if(this.dirty){this.dirty=0;for(const a of this.da)a.needsUpdate=true}}
 // the way from the wound is checked once, so nothing gets behind a corner; the shape follows the angle of impact
 // a thread that has run its time is three drops
 part(p){const s=Math.hypot(p.vx,p.vy,p.vz)||1;for(let i=-1;i<2;i+=2){const o=p.l*.6*i/s,f=1+.10*i;v3.set(p.x+p.vx*o,p.y+p.vy*o,p.z+p.vz*o);const q=this.add(0,v3,p.vx*f,p.vy*f,p.vz*f,p.s*(.9+.7*R()),1.4,1);q.sx=p.sx;q.sy=p.sy;q.sz=p.sz;q.st=i||R()<.5?1:0;q.fy=p.fy;q.pn=p.pn;q.nx=p.nx;q.ny=p.ny;q.nz=p.nz;q.pd=p.pd}}
 roomAt2(x,z){return z<-.15&&!/[ST]/.test(this.gm.roomAt(x,z)||'S')}
 land(p){this.pC.set(p.sx,p.sy,p.sz);this.dd.set(p.x-p.sx,p.y-p.sy,p.z-p.sz);const l=this.dd.length();if(l<.05)return;this.dd.divideScalar(l);const w=this.look(this.pC,this.dd,l+.12);if(!w)return;const n=this.nn.set(w.n[0],w.n[1],w.n[2]);this.pC.addScaledVector(this.dd,w.t);
  const v=this.vv.set(p.vx,p.vy,p.vz),s=v.length()||1;v.divideScalar(s);const ci=cl(-v.dot(n),.24,1),r=p.s*(1.5+.16*Math.min(s,9))*(.8+.5*R()),ra=1/ci;this.put(this.pC,n,v,r*ra*(ra>1.25?1.35:1),r,1)}
}
Object.assign(Blut.prototype,{pA:new T.Vector3,pB:new T.Vector3,pC:new T.Vector3,dd:new T.Vector3,nn:new T.Vector3,vv:new T.Vector3,nT:new T.Vector3});
const UP=new T.Vector3(0,1,0);
