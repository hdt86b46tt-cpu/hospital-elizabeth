// The hall: three hundred and thirty six glass cylinders on three floors. Everything is instanced; near ones carry bolts, rods and a body of flesh, far ones a simple shell and a shadow in the fluid.
import * as T from './three.module.min.js';
import{cast}from'./leute.js';
const V=(...a)=>new T.Vector3(...a);export const R0=.62,Y0=.95,Y1=3.55;
export const TANKS=[];for(const a of[153.6,171.8])for(let i=0;i<7;i++)for(const[j,d]of[[0,3.3],[1,5.4],[2,9.9],[3,12.0]])for(const s of[1,-1])for(let t=0;t<3;t++)TANKS.push({x:a+2.2*i,z:-(18.8+s*d),y:t*4.9,r:Math.random()*6.28,face:j%2?(s>0?0:Math.PI):(s>0?Math.PI:0)});
{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;TANKS.forEach((q,i)=>{q.s=r();q.n=i+1;const u=r();q.st=u<.09?1:u<.15?2:0;q.b=r()*3|0;q.sc=.92+r()*.16;q.yaw=q.face+(r()-.5)*1.5})}
const LIT=`uniform vec3 uFlP,uFlD,uFlC,uBoP,uBoC;uniform float time;
vec3 torch(vec3 p,vec3 N,vec3 v,vec3 alb,float ro,float mt){vec3 L=uFlP-p;float d=length(L);L/=d;float a=acos(clamp(dot(-L,uFlD),-1.,1.)),I=(exp(-a*a/.0072)+exp(-a*a/.075)*.20+smoothstep(.62,.50,a)*.030+smoothstep(1.25,.45,a)*.022)/(d*d+mix(.55,.12,smoothstep(1.5,9.,d)))*mix(.28,.95,smoothstep(1.5,9.,d));
 vec3 H=normalize(L+v);float nl=max(dot(N,L),0.),nh=max(dot(N,H),0.),r2=ro*ro*ro*ro,q=nh*nh*(r2-1.)+1.;vec3 F=mix(vec3(.04),alb,mt);vec3 c=uFlC*I*nl*(alb*(1.-mt*.8)/3.1416+F*min(r2/(3.1416*q*q),20.)*.25/max(ro,.2));vec3 B=uBoP-p;float b=dot(B,B);return c+uBoC*alb/3.1416*.5/(b+.45);}`;
const TEAL='vec3(.035,.62,.56)';
// where on the axis the lamps in floor and lid are felt
const GLOW=`float glow(float y){return .34+.66*(exp(-max(y-${Y0},0.)*1.25)+exp(-max(${Y1}-y,0.)*1.05))*.9;}`;
function frame(near){const P=[],N=[],C=[],A=[],I=[];const add=(g,m,col,ro,mt=0,em=0)=>{if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,o=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i)*127,n.getY(i)*127,n.getZ(i)*127,0);C.push(...col.map(v=>v*255),255);A.push(ro*255,mt*255,em*255,255)}const x=g.index?g.index.array:[...Array(p.count).keys()];for(const i of x)I.push(o+i)},Tm=(x,y,z,ry=0)=>new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);
 const Y=[.50,.31,.03],K=[.022,.023,.025],S=[.20,.20,.195],O=[.52,.14,.012],sg=near?28:10,cyl=(a,b,h,y,c,ro,mt,open)=>add(new T.CylinderGeometry(a,b,h,sg,1,!!open),Tm(0,y+h/2,0),c,ro,mt);
 add(new T.BoxGeometry(1.52,.20,1.52),Tm(0,.10,0),Y,.55);cyl(.72,.74,.58,.20,K,.45,.3);cyl(.79,.79,.15,.80,K,.38,.5);cyl(.79,.79,.17,3.55,K,.38,.5);cyl(.50,.72,.26,3.72,K,.42,.4);cyl(.12,.12,.5,3.98,S,.4,.8);
 {const g=new T.CircleGeometry(.60,sg);g.rotateX(-Math.PI/2);add(g,Tm(0,.956,0),[.2,1,.92],.4,0,1);const h=new T.CircleGeometry(.60,sg);h.rotateX(Math.PI/2);add(h,Tm(0,3.544,0),[.2,1,.92],.4,0,.8)}
 const hose=(pts,r,c)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),near?18:6,r,near?7:4),null,c,.5);
 hose([[.38,3.86,.10],[.80,4.10,.24],[1.02,3.2,.30],[.96,1.7,.26],[1.0,.7,.34],[.72,.42,.28]],.034,O);if(near)hose([[-.30,3.86,.26],[-.62,4.16,.56],[-.86,3.1,.62],[-.80,1.9,.66],[-.84,.8,.60],[-.55,.50,.50]],.026,O);if(near)hose([[-.36,3.84,-.20],[-.80,4.05,-.44],[-.98,2.8,-.50],[-.92,1.2,-.50],[-.62,.40,-.40]],.040,K);
 add(new T.BoxGeometry(.46,.32,.10),Tm(0,.52,.76),K,.5);add(new T.PlaneGeometry(.38,.22),Tm(0,.53,.812),[1,1,1],.3,0,.5);
 if(near){for(let i=0;i<12;i++){const a=i/12*6.283;for(const y of[.88,3.63])add(new T.CylinderGeometry(.026,.026,.03,6),new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.PI/2,0,0)).premultiply(new T.Matrix4().makeRotationY(a)).setPosition(Math.sin(a)*.80,y,Math.cos(a)*.80),S,.35,.9)}
  add(new T.TorusGeometry(.645,.022,6,30),new T.Matrix4().makeRotationX(Math.PI/2).setPosition(0,2.25,0),K,.4,.5);for(const a of[.9,2.5,3.9,5.5])add(new T.CylinderGeometry(.016,.016,2.6,7),Tm(Math.sin(a)*.70,2.25,Math.cos(a)*.70),S,.35,.9);
  for(const x of[-.62,.62])for(const z of[-.62,.62])add(new T.BoxGeometry(.18,.26,.18),Tm(x,.13,z),K,.5);for(const q of[0,1,2])add(new T.CylinderGeometry(.018,.018,.02,10),new T.Matrix4().makeRotationX(Math.PI/2).setPosition(-.12+q*.12,.33,.755),q?S:[.5,.03,.02],.4,.3)}
 const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true));g.setAttribute('col',new T.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('aux',new T.BufferAttribute(new Uint8Array(A),4,true));g.setIndex(I);return g}
export function halle({O:Q,G,ROOMG,PROBE,crawlRes,L,touch,view}){
 const n=TANKS.length,NEAR=touch?9:12,BODY=touch?20:30,H=ROOMG.Z,U={uFlP:G.uFlP,uFlD:G.uFlD,uFlC:G.uFlC,uBoP:G.uBoP,uBoC:G.uBoC,time:G.time,uPw:{value:1},uPk:PROBE.Z.k,tProbe:PROBE.Z.t};
 const inst=`in vec4 aP;in vec4 aS;`; // aP: place and turn, aS: seed, state, size, number
 const place=`mat2 rt=mat2(cos(aP.w),-sin(aP.w),sin(aP.w),cos(aP.w));vec3 q=position*aS.z;q.xz=rt*q.xz;`;
 const fm=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:inst+`in vec4 col;in vec4 aux;out vec3 p,N,l,c;out vec3 a;out vec4 s;void main(){${place}p=q+aP.xyz;N=normal;N.xz=rt*N.xz;l=position;c=col.rgb;a=aux.xyz;s=aS;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;in vec3 p,N,l,c;in vec3 a;in vec4 s;out vec4 o;uniform float uPw,uPk;uniform samplerCube tProbe;${LIT}${GLOW}
  float sg(vec2 u,int d){int m=d==0?119:d==1?36:d==2?93:d==3?109:d==4?46:d==5?107:d==6?123:d==7?37:d==8?127:111;float r=0.;vec2 q=abs(u-.5);
   #define B(k,v) if(((m>>k)&1)==1)r=max(r,v);
   float h0=step(abs(u.y-.92),.05)*step(q.x,.34),h1=step(abs(u.y-.5),.05)*step(q.x,.34),h2=step(abs(u.y-.08),.05)*step(q.x,.34),lt=step(abs(u.x-.12),.08),rtt=step(abs(u.x-.88),.08),up=step(.5,u.y)*step(u.y,.97),dn=step(.03,u.y)*step(u.y,.5);
   B(0,h0)B(1,lt*up)B(2,rtt*up)B(3,h1)B(4,lt*dn)B(5,rtt*dn)B(6,h2) return r;}
  void main(){vec3 n=normalize(N),v=normalize(cameraPosition-p);float on=(s.y>1.5?.05+.10*step(.86,fract(sin(floor(time*9.+s.x*50.))*43.7)):1.)*uPw;vec3 E=vec3(0.);
   if(a.z>.3){if(a.z<.7){vec2 u=vec2((l.x+.19)/.38,(l.y-.42)/.22);float num=0.;int k=int(s.w+.5);vec2 g=(u-vec2(.08,.42))/vec2(.15,.46);if(g.x>0.&&g.x<3.45&&g.y>0.&&g.y<1.){int i=int(g.x/1.15);float f=mod(g.x,1.15);int d=i==0?k/100:i==1?(k/10)%10:k%10;if(f<1.)num=sg(vec2(f,g.y),d);}
      float t=u.x*9.-time*1.3-s.x*20.,w=fract(t),y=.20+.13*(exp(-(w-.4)*(w-.4)*400.)-.4*exp(-(w-.55)*(w-.55)*400.))*(s.y>.5?0.:1.);float ln=smoothstep(.035,.0,abs(u.y-y))*step(u.x,.62);vec3 k3=s.y>1.5?vec3(1.,.12,.05):s.y>.5?vec3(.9,.7,.2):vec3(.25,1.,.75);o=vec4((vec3(.004,.012,.011)+k3*(num*.55+ln*.5+step(.75,u.x)*step(.25,fract(u.y*7.))*step(u.y,.12+.7*fract(s.x*9.+.03*sin(time*3.+s.x*9.)))*.18))*max(uPw,.02),1.);return;}
    o=vec4(${TEAL}*(.20+.30*smoothstep(.62,.1,length(l.xz)))*on,1.);return;}
   float ax=max(length(l.xz),.05);vec3 ra=normalize(p-vec3(p.x-0.,p.y,p.z)+1e-5);
   // light of the own cylinder and of all the others
   vec2 cx=l.xz;float up=smoothstep(3.5,3.75,l.y),dn=smoothstep(.98,.80,l.y);vec3 rin=vec3(-l.x,0.,-l.z)/ax;float side=clamp(.5-.5*dot(n,vec3(0.,1.,0.))*(up*2.-1.),0.,1.);
   float near=exp(-abs(l.y-(l.y>2.25?3.55:.95))*2.2);vec3 amb=textureLod(tProbe,n,4.).rgb*uPk;
   E=amb*1.15+${TEAL}*on*(.20*near*side+.10*smoothstep(.62,.9,ax)*(1.-up)*(1.-dn));vec3 rf=textureLod(tProbe,reflect(-v,n),1.+a.x*4.).rgb*uPk;
   float w=fract(sin(dot(floor(l*vec3(90.,60.,90.)),vec3(12.98,78.2,37.7))+s.x*9.)*43758.5);vec3 alb=c*(.82+.3*w);alb*=mix(.45,1.,smoothstep(0.,.35,l.y));
   o=vec4(alb*E*(1.-a.y*.6)+rf*mix(vec3(.04),alb*1.6+.02,a.y)*(1.-a.x*.6)*(.5+.5*pow(1.-max(dot(n,v),0.),3.))+torch(p,n,v,alb,a.x,a.y),1.);}`});
 const bm=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,side:T.DoubleSide,vertexShader:inst+`in float ak;out vec3 p,N,l,b;flat out float K;out vec4 s;uniform float time;void main(){float t=time*.32+aS.x*40.,w=aP.w+aS.x*3.+.22*sin(t);mat2 rt=mat2(cos(w),-sin(w),sin(w),cos(w));vec3 q=position*(.92+.12*aS.x);b=position;q.x+=.05*sin(t*1.3)*q.y;q.z+=.035*sin(t*.9+2.)*q.y;q.xz=rt*q.xz;q*=aS.z;q.y+=(1.28+.05*sin(t*1.7))*aS.z;l=q/aS.z;p=q+aP.xyz;N=normal;N.xz=rt*N.xz;K=ak;s=aS;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;in vec3 p,N,l,b;flat in float K;in vec4 s;out vec4 o;uniform float uPw;${LIT}${GLOW}
  float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float vn(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 v=cameraPosition-p;float d=length(v);v/=d;float on=(s.y>1.5?.06:1.)*uPw,m=vn(b*9.+s.x*30.),e=vn(b*vec3(38.,22.,38.));
   vec3 alb=K<.5?mix(vec3(.30,.27,.22),vec3(.15,.13,.12),smoothstep(.35,.75,m*.65+e*.35)):K<1.5?vec3(.16,.19,.18)*(.7+.5*e):K<2.5?vec3(.35,.30,.2):vec3(.10,.03,.03);
   float top=max(n.y,0.),bot=max(-n.y,0.),rim=pow(1.-max(dot(n,v),0.),3.);vec3 E=${TEAL}*on*(glow(l.y)*(.10+.80*top*exp(-max(3.55-l.y,0.)*.55)+.95*bot*exp(-max(l.y-.95,0.)*.6))+.45*rim);vec3 c=alb*E*2.1+torch(p,n,v,alb,.35,0.)*1.15;
   // the fluid between flesh and glass
   vec2 D=v.xz,q=l.xz;float A=dot(D,D)+1e-5,B=dot(q,D),C=dot(q,q)-.384,t=(-B+sqrt(max(B*B-A*C,0.)))/A;t=clamp(t,0.,1.3);float k=exp(-t*.95);o=vec4(c*k+${TEAL}*on*glow(l.y)*.055*(1.-k),1.);}`});
 const gm=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,transparent:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:inst+`in float aF;out vec3 p,N,l;out vec4 s;out float F;void main(){${place}p=q+aP.xyz;N=normal;N.xz=rt*N.xz;l=position;l.xz=rt*l.xz;s=aS;F=aF;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;in vec3 p,N,l;in vec4 s;in float F;out vec4 o;uniform float uPw,uPk;uniform samplerCube tProbe;${LIT}${GLOW}
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 n=normalize(N),v=normalize(cameraPosition-p);float on=(s.y>1.5?.05+.10*step(.86,fract(sin(floor(time*9.+s.x*50.))*43.7)):1.)*uPw,nv=max(dot(n,v),0.);vec2 D=v.xz;float ch=2.*.62*max(dot(n.xz,D),0.)/max(dot(D,D),.12);ch=min(ch,1.9);
   float an=atan(l.z,l.x),mur=n2(l.xz*2.6+vec2(l.y*1.3-time*.05,l.y*.7)+s.x*9.)*.6+n2(l.zx*6.+vec2(l.y*3.1-time*.11,-l.y*2.))*.4,al=1.-exp(-ch*(.16+.22*mur)*(s.z>1.1?.35:1.));vec3 T=s.x>.93?vec3(.30,.42,.10):${TEAL};
   vec3 c=T*on*glow(l.y)*.125*(1.-exp(-ch*1.1))*(.55+.9*mur)*(s.z>1.1?.5:1.);
   // bubbles that climb along the wall
   float bb=0.;for(int k=0;k<3;k++){float f=float(k);vec2 u=vec2(an/6.28318*(32.+f*18.),l.y*(7.+f*4.)-time*(1.1+f*.7)+s.x*30.);vec2 i=floor(u),w=fract(u)-.5;i.x=mod(i.x,32.+f*18.);float r=h(i+f*17.);if(r>.86){w-=vec2(h(i+3.)-.5,h(i+5.)-.5)*.6;w.x*=1.5;float q=length(w);bb+=smoothstep(.13,.09,q)*(.35+smoothstep(.05,.12,q));}}c+=T*on*bb*.16*nv;al=min(1.,al+bb*.25);
   if(F>0.&&s.y<.5){vec3 r=normalize(cross(vec3(0.,1.,0.),v));float x=dot(l.xz,r.xz)+.05*sin(l.y*3.+s.x*20.),y=l.y-1.3,w=y<.75?.13:y<1.45?.19:.10,b=smoothstep(w+.05,w-.03,abs(x))*smoothstep(-.05,.1,y)*smoothstep(1.85,1.75,y);c*=1.-.72*b*F;al=mix(al,1.,b*F*.7);}
   float fr=.03+.97*pow(1.-nv,5.);vec3 R=textureLod(tProbe,reflect(-v,n),.6).rgb*uPk;c+=R*fr*.8;al=min(1.,al+fr*.7);c+=torch(p,n,v,vec3(.01),.16,0.)*.3;o=vec4(c,al);}`});
 const mk=(g,m,cap,ro)=>{const P=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage),S=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage),q=g.isInstancedBufferGeometry?g:Object.assign(new T.InstancedBufferGeometry,{index:g.index,attributes:{...g.attributes}});q.setAttribute('aP',P);q.setAttribute('aS',S);q.instanceCount=0;const o=new T.Mesh(q,m);o.frustumCulled=false;o.renderOrder=ro;o.layers.set(1);H.add(o);return{o,g:q,P,S,n:0}};
 const near=mk(frame(1),fm,66,0),far=mk(frame(0),fm,n+1,0),bodies=[];
 for(const lod of[1,2])for(const p of['float','float2','float3']){const c=cast(crawlRes,p,lod,p=='float2'?.2:.5),g=new T.InstancedBufferGeometry;let y=-9;for(let i=1;i<c.p.length;i+=3)y=Math.max(y,c.p[i]);const mid=y-1.02;for(let i=1;i<c.p.length;i+=3)c.p[i]-=mid-.92+.02;g.setAttribute('position',new T.BufferAttribute(c.p,3));g.setAttribute('normal',new T.BufferAttribute(c.n,4,true));g.setAttribute('ak',new T.BufferAttribute(c.k,1));g.setIndex(new T.BufferAttribute(c.i,1));bodies.push(mk(g,bm,n,1))}
 const cg=new T.CylinderGeometry(R0,R0,Y1-Y0,touch?22:32,1,true);cg.translate(0,(Y0+Y1)/2,0);const gl=mk(cg,gm,n+1,5),aF=new T.InstancedBufferAttribute(new Float32Array(n+1),1).setUsage(T.DynamicDrawUsage);gl.g.setAttribute('aF',aF);
 const all=[...TANKS],push=(k,t,sc)=>{const i=k.n++*4;k.P.array[i]=t.x;k.P.array[i+1]=t.y;k.P.array[i+2]=t.z;k.P.array[i+3]=t.yaw;k.S.array[i]=t.s;k.S.array[i+1]=t.st;k.S.array[i+2]=sc;k.S.array[i+3]=t.n},big={x:188.3,z:-18.8,y:0,yaw:-Math.PI/2,s:.31,st:0,n:414,big:1};all.push(big);
 const O={U,big,on:1,cull(cam){if(!H.visible)return;U.uPw.value=.0015+.9985*Q.pw;const p=cam.position,sets=[near,far,gl,...bodies];for(const s of sets)s.n=0;for(const t of all){t.d=Math.hypot(t.x-p.x,t.y+2-p.y,t.z-p.z);t.v=view.hit('Z',t.x,t.y+2.2,t.z,t.big?3.2:2.55)}
  const v=all.filter(t=>t.v).sort((a,b)=>a.d-b.d);for(const t of v){const sc=t.big?1.2:1;push(t.d<NEAR&&near.n<64||t.big&&t.d<30?near:far,t,sc);aF.array[gl.n]=t.big||t.d<BODY-3?0:Math.min(1,(t.d-BODY+3)/3);push(gl,t,sc);if(!t.big&&!t.st&&t.d<BODY)push(bodies[(t.d<(touch?5:7)?0:3)+t.b],t,1)}
  for(const s of sets){s.g.instanceCount=s.n;s.o.visible=s.n>0;if(s.n)for(const a of[s.P,s.S]){a.clearUpdateRanges();a.addUpdateRange(0,s.n*4);a.needsUpdate=true}}aF.needsUpdate=true}};
 return O}
