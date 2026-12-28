// The forest floor: a map of relief, wetness, path and grass, real relief around the camera, single blades, litter, stones, ferns and shrubs with true cut-outs.
import {KL} from './lade.js';
import * as T from './three.module.min.js';import{SUNV,VERT}from'./shaders.js';import{pathD,pathX,pathE,hill,river,xleft,WATER,WALLCLIP}from'./world.js';
const X0=-19,Y0=-74,SX=54,SY=74,ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
// height of the relief above the smooth slope. It is only there close to the camera and dies away before the coarse ground takes over.
const REL=`uniform sampler2D tH,tBo;vec2 gmu(vec2 b){return vec2((b.x-(${X0}.))/${SX}.,(-b.y-(${Y0}.))/${SY}.);}float rlf(vec2 b){float f=1.-smoothstep(4.,5.8,max(abs(b.x-cameraPosition.x),abs(b.y-cameraPosition.z)));return f<=0.?0.:(textureLod(tBo,gmu(b),0.).r-.5)*.25*f;}`;
export async function boden(D,G,scn,{half,gl,U,LIT,WIND,tr,geo,m,lot,low,sky}){
 // ---- files: one block of meshes, one sheet with all leaves (and the mud below it)
 const[B,img]=await Promise.all([fetch('for/boden.bin').then(r=>r.arrayBuffer()),fetch('for/boden.webp').then(r=>r.blob())]),jl=new Uint32Array(B,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,jl))),B0=4+jl;
 const cut=async(x,y,w,h,n,c)=>{const i=await createImageBitmap(img,x,y,w,h,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',...(n<w?{resizeWidth:n,resizeHeight:n*h/w,resizeQuality:'high'}:{})}),t=new T.Texture(i);t.flipY=false;t.colorSpace=c?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
 const[atl,mA,mN]=await Promise.all([cut(0,0,2048,2048,KL?1024:half?1536:2048,1),cut(0,2048,1024,1024,KL?256:half?512:1024,1),cut(1024,2048,1024,1024,KL?256:half?512:1024,0)]);
 // ---- height and water of the slope, once on the processor
 const w=half?324:432,h=half?444:592,d=new Float32Array(w*h*4),nz=(x,y)=>Math.sin(x*1.7+Math.sin(y*1.1)*1.3)*.5+Math.sin(y*2.3+x*.7+1.)*.5;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=X0+(i+.5)/w*SX,y=Y0+(j+.5)/h*SY,z=hill(x,y),q=pathD(x,y),o=(j*w+i)*4,dp=WATER-z;let g=ss(.70,1.9,q+.26*nz(x*2,y*2));if(y>-.5)g=0;if(y>-3.7&&(x>-1.6&&x<4.2||x>22.2&&x<26.4))g=0;const sl=Math.hypot(hill(x+.3,y)-hill(x-.3,y),hill(x,y+.3)-hill(x,y-.3))/.6;g*=1-.75*ss(.7,1.5,sl);g*=1-ss(.16,.42,dp);d[o]=z;d[o+1]=g;d[o+2]=dp;d[o+3]=Math.min(1,.5+.5*nz(x*.31+4,y*.27))}
 const hd=new Uint16Array(d.length);for(let i=0;i<d.length;i++)hd[i]=T.DataUtils.toHalfFloat(d[i]);const tH=new T.DataTexture(hd,w,h,T.RGBAFormat,T.HalfFloatType);tH.minFilter=tH.magFilter=T.LinearFilter;tH.needsUpdate=true;
 // ---- the map, drawn once by the graphics chip. r relief, g wetness, b path, a grass
 const RT=new T.WebGLRenderTarget(864,1184,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),tB=RT.texture;tB.anisotropy=4;
 {const s=new T.Scene,c=new T.Camera,N=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
  const a=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{tH:{value:tH}},vertexShader:`out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D tH;${N}
void main(){vec2 p=vec2(${X0}.+u.x*${SX}.,${Y0}.+u.y*${SY}.),pz=vec2(p.x,-p.y);vec4 m=textureLod(tH,u,0.);float y=p.y,a=1.3+2.6*sin((y+3.)*.105)*clamp((-y-3.)/9.,0.,1.),b=24.3-1.5*sin(y*.13)*clamp(-y/9.,0.,1.),s=abs(p.x-a)<abs(p.x-b)?p.x-a:p.x-b,pd=abs(s),sd=s>0.?1.:0.;
 float n1=vn(p*1.3),n2=vn(p*5.),n5=vn(p*11.),n3=vn(p*.55+9.),e=pd+(n1-.5)*.70+(n2-.5)*.34+(n5-.5)*.14,out_=smoothstep(-2.6,-4.6,y);
 float path=smoothstep(1.22,.70,e);path=max(path,smoothstep(-6.,-3.2,y+(n1-.5)*2.)*smoothstep(4.6,2.6,abs(p.x-1.5)+(n1-.5)*1.6+(n2-.5)*.6));
 // two worn tracks that wander, a crown between them
 float wob=(vn(vec2(y*.45,3.+sd*14.))-.5)*.20,rk=(pd-.50-wob)/(.13+.06*vn(vec2(y*.8,41.+sd*9.))),rut=exp(-rk*rk)*(.25+1.0*vn(vec2(y*.55,7.+sd*22.)))*path*out_,mid=exp(-s*s/.05)*path*out_;
 // hollows trodden into it
 float ft=0.;{vec2 q=p*2.1,i=floor(q);for(int k=0;k<9;k++){vec2 g=i+vec2(float(k%3)-1.,float(k/3)-1.);float r=h21(g+.7);if(r>.55)continue;vec2 c=g+.5+(vec2(h21(g+3.1),h21(g+8.3))-.5)*.8,v=(q-c)/2.1;float t=(r-.27)*2.6;v=mat2(cos(t),sin(t),-sin(t),cos(t))*v;ft=max(ft,smoothstep(1.,.45,length(v*vec2(1./.060,1./.145))));}}
 float clod=(vn(p*4.3)-.5)*.55+(vn(p*9.7)-.5)*.45,hump=(vn(p*.8+5.)-.5)*.9+(vn(p*2.1)-.5)*.45+(vn(p*5.3)-.5)*.20;
 float hh=path*(-.072*rut+.022*mid+.030*clod-.022*ft)+(1.-path)*(.085*hump+.024);
 // water stands where the track is deepest
 float lp=vn(vec2(y*.62+4.,1.+sd*4.))*.75+vn(vec2(y*.17+9.,3.+sd*5.))*.25,lv=-.036-.010*(1.-lp);hh+=path*rut*(vn(p*3.1+7.)-.5)*.040;float pu=smoothstep(lv+.004,lv-.006,hh)*smoothstep(.52,.62,lp+(n2-.5)*.12)*out_;hh=mix(hh,min(hh,lv),pu);hh=mix(hh,lv,pu);
 float wet=path*(.22+.40*rut+.45*(n3-.4)+.25*ft)+(1.-path)*(.28*n3-.55*hump);wet=max(wet,.99*pu);wet=mix(wet,max(wet,.70),smoothstep(-.40+.16*(n1-.5),-.05,m.b));
 hh*=smoothstep(-.5,-1.8,y);
 float cl=vn(pz*.55)*.6+vn(pz*1.9)*.4,bare=smoothstep(.55,.70,vn(pz*.21+31.)*.55+vn(pz*.83+2.)*.45),gr=m.g*(.70+.80*cl)*(1.-.80*bare)*1.12;gr=max(gr,mid*smoothstep(.40,.72,vn(pz*1.1+13.)*.7+n2*.3)*.62*smoothstep(-4.,-7.,y));gr*=1.-.9*clamp(rut*1.6,0.,1.)*path;gr*=mix(1.,smoothstep(-.62,-1.9,y+(n1-.5)*1.3+(n2-.5)*.5),.92*step(-3.,y));gr*=1.-pu;
 o=vec4(hh*4.+.5,clamp(wet,0.,1.),path,clamp(gr,0.,1.));}`}));a.frustumCulled=false;s.add(a);
  // roots, needles and bare earth around every trunk
  const L=tr.filter(t=>t.x>X0-2&&t.x<X0+SX+2&&t.z<-Y0+2),q=new T.InstancedBufferGeometry;q.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));q.setIndex([0,1,2,0,2,3]);const ip=new Float32Array(L.length*4);L.forEach((t,i)=>ip.set([t.x,-t.z,(t.k<3?1.9:1.1)*(.7+.3*t.s),t.a],i*4));q.setAttribute('ip',new T.InstancedBufferAttribute(ip,4));q.instanceCount=L.length;
  const k=new T.Mesh(q,new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,vertexShader:`in vec4 ip;out vec3 q;out float a;void main(){q=vec3(position.xy*ip.z,ip.z);a=ip.w;vec2 p=ip.xy+q.xy;gl_Position=vec4((p.x-(${X0}.))/${SX}.*2.-1.,(p.y-(${Y0}.))/${SY}.*2.-1.,0.,1.);}`,fragmentShader:`precision highp float;in vec3 q;in float a;out vec4 o;${N}void main(){float r=length(q.xy)+1e-4,t=atan(q.y,q.x),R=q.z,f=smoothstep(R,R*.25,r),h=0.;for(int i=0;i<7;i++){float fi=float(i),z=h21(vec2(fi,a*17.)),c=(fi+z*.8)/7.*6.2832-3.1416+(vn(vec2(r*2.6+z*9.,fi*3.+a))-.5)*1.1,dd=abs(mod(t-c+9.4248,6.2832)-3.1416)*r;h+=exp(-dd*dd/(.0011+.0016*z))*smoothstep(R*(.45+.5*z),R*.12,r)*(.5+.5*z);}
 o=vec4(min(h,1.)*.036*4.*smoothstep(R,R*.6,r)*step(1.3,R)+f*.10,-.10*f,0.,-f*f*(.35+.5*vn(q.xy*3.+a*9.)));}`}));k.frustumCulled=false;k.renderOrder=2;s.add(k);
  const o=gl.getRenderTarget(),ac=gl.autoClear;gl.setRenderTarget(RT);gl.autoClear=false;gl.clear();gl.render(s,c);gl.setRenderTarget(o);gl.autoClear=ac;a.geometry.dispose();q.dispose();a.material.dispose();k.material.dispose()}
 const V={tH:{value:tH},tBo:{value:tB}},g=new T.Group;scn.add(g);
 // ---- the ground itself: the coarse mesh gives way to a fine one with relief around the camera
 const uGt={value:new T.Vector4(1e9,1e9,1e9,1e9)};let near=null;
 {const L=[];scn.traverse(o=>{if(o.userData.mat=='waldb'&&o.material?.uniforms)L.push(o)});const w=108,h=148,a=new Float32Array(w*h*4),v=new T.Vector3;
  for(const o of L){Object.assign(o.material.uniforms,V,{uGt,tM:{value:mA},tMn:{value:mN}});const p=o.geometry.attributes.position,c=o.geometry.attributes.acol;o.updateMatrixWorld(true);
   // the ground beside the house has wider cells than the wood in front of it: its first row slips under the wood, else the sky shows in the cracks
   {const ix=o.geometry.index.array,sx=o.scale.x,at=(i,k)=>p.array[i*4+k]/65535*sx+o.position.getComponent(k),done=new Set;for(let t=0;t<ix.length;t+=3){const q=[ix[t],ix[t+1],ix[t+2]];if(!q.some(i=>at(i,2)<.2&&at(i,2)>-1.5))continue;for(const i of q)if(at(i,2)>.2&&at(i,2)<.4)done.add(i)}for(const i of done){p.array[i*4+2]+=Math.round(.22/sx*65535);p.array[i*4+1]-=Math.round(.05/sx*65535)}}
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const x=(v.x-X0)/SX*w-.5,y=(-v.z-Y0)/SY*h-.5,i0=Math.floor(x),j0=Math.floor(y);for(let k=0;k<4;k++){const X=i0+(k&1),Y=j0+(k>>1);if(X<0||Y<0||X>=w||Y>=h)continue;const q=(1-Math.abs(x-X))*(1-Math.abs(y-Y))+1e-4,e=(Y*w+X)*4;a[e]+=c.getX(i)*q;a[e+1]+=c.getY(i)*q;a[e+2]+=c.getZ(i)*q;a[e+3]+=q}}}
  for(let i=0;i<w*h;i++)if(a[i*4+3]>0){const q=a[i*4+3];for(let k=0;k<3;k++)a[i*4+k]/=q;a[i*4+3]=1}for(let n=0;n<8;n++){const b=a.slice();for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4;if(b[o+3])continue;let c=0,s=[0,0,0];for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=i+x,Y=j+y;if(X<0||Y<0||X>=w||Y>=h)continue;const e=(Y*w+X)*4;if(b[e+3]){c++;for(let k=0;k<3;k++)s[k]+=b[e+k]}}if(c){for(let k=0;k<3;k++)a[o+k]=s[k]/c;a[o+3]=1}}}
  const u=new Uint8Array(w*h*4);for(let i=0;i<u.length;i++)u[i]=Math.min(255,a[i]*255+.5);const tI=new T.DataTexture(u,w,h);tI.minFilter=tI.magFilter=T.LinearFilter;tI.needsUpdate=true;
  const A='vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vU=auv;',E='viewMatrix*w; }',C='in vec4 acol;',src=L[0]?.material;
  if(src&&[A,E,C].every(q=>VERT.split(q).length==2)){const n=20,S=3,p=new Float32Array((n+1)**2*3),ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){p.set([i/n*S,0,j/n*S],(j*(n+1)+i)*3);if(i&&j){const o=j*(n+1)+i;ix.push(o-n-2,o-1,o,o-n-2,o,o-n-1)}}
   src.uniforms.tI={value:tI};const q=new T.InstancedBufferGeometry;q.setAttribute('position',new T.BufferAttribute(p,3));q.setIndex(ix);const of=new T.InstancedBufferAttribute(new Float32Array(50),2);of.setUsage(T.DynamicDrawUsage);q.setAttribute('of',of);q.instanceCount=0;
   // lighting is looked up on the smooth slope, only the drawn position carries the relief: no shadow of the coarse mesh can fall into a rut
   const M=new T.Mesh(q,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:src.uniforms,defines:{...src.defines,GT:1},fragmentShader:src.fragmentShader,vertexShader:VERT.replace(C,`vec4 acol;in vec2 of;uniform sampler2D tI;uniform vec4 uGt;${REL}`).replace(A,`vec2 gb=position.xz+of;gb=vec2(clamp(gb.x,uGt.x-.3,uGt.z+.3),max(gb.y,.36));vec2 gq=gmu(gb);vec4 w=vec4(gb.x,textureLod(tH,gq,0.).r,gb.y,1.);vP=w.xyz;{vec2 e=vec2(.25/${SX}.,.25/${SY}.);vN=normalize(vec3(textureLod(tH,gq-vec2(e.x,0.),0.).r-textureLod(tH,gq+vec2(e.x,0.),0.).r,.5,textureLod(tH,gq+vec2(0.,e.y),0.).r-textureLod(tH,gq-vec2(0.,e.y),0.).r));}vU=vec2(gb.x,-gb.y);acol=textureLod(tI,gq,0.);float gd=min(min(gb.x-uGt.x,uGt.z-gb.x),uGt.w-gb.y),gr=rlf(gb)+(gd<-.2?.04:-.03*step(gd,.31));`).replace(E,'viewMatrix*(w+vec4(0.,gr,0.,0.)); }')}));M.frustumCulled=false;M.layers.set(1);g.add(M);near={G:q,of,M}}}
 // ---- blades
 const rings=[];let sd=1234;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const reg=(M,G_,S,rad,N,of,bl,in_)=>{M.frustumCulled=false;M.layers.set(1);g.add(M);rings.push({M,G:G_,S,rad,N,of,ix:G_.index.count,bl,in_})},inst=(G_,S,rad)=>{const N=Math.ceil(rad/S)*2+1,of=new T.InstancedBufferAttribute(new Float32Array(N*N*2),2);of.setUsage(T.DynamicDrawUsage);G_.setAttribute('of',of);G_.instanceCount=0;return[N,of]};
 const LOWF=`precision highp float;centroid in vec3 wp,vn,c;centroid in vec2 sh;out vec4 o;${LIT}void main(){vec3 n=normalize(vn),D=normalize(wp-cameraPosition);`;
 // blades stand in tufts: roots close together, tips leaning away from the middle. Clover: three heart shaped leaves on a stalk.
 const ring=(S,n,rad,in_,wd,seg,kl)=>{const V_=kl?15:seg*2+1,p=new Float32Array(n*V_*4),q=new Float32Array(n*V_*4),z=new Float32Array(n*V_*3),ix=[];let tx=0,tz=0,tl=0,ts=1,t1=0,t2=0;const wr=v=>(v%S+S)%S;for(let b=0;b<n;b++){if(tl--<=0){tx=r()*S;tz=r()*S;tl=kl?3+r()*9|0:6+r()*r()*38|0;ts=.55+r()*.75;t1=r();t2=r()}const ra=(kl?.17:.075)*Math.sqrt(r())*(.6+ts*.6),an=r()*6.2832,so=!kl&&r()<.20,cx=so?r()*S:wr(tx+Math.cos(an)*ra),cz=so?r()*S:wr(tz+Math.sin(an)*ra),aa=(an+(r()-.5)*1.5)/6.2832,R=[r(),so?r():Math.min(1,ra/.09*.8+r()*.3),r()*.999,(aa%1+1)%1],Z=[so?r():t1,so?r():t2,r()];
   for(let v=0;v<V_;v++)z.set(Z,(b*V_+v)*3);
   if(kl){const h=r();for(let l=0;l<3;l++)for(let v=0;v<5;v++){const o=(b*V_+l*5+v)*4;p.set([cx,l,cz,v],o);q.set([R[0],h,R[2],R[3]],o)}for(let l=0;l<3;l++){const o=b*V_+l*5;ix.push(o,o+1,o+2,o,o+2,o+3,o,o+3,o+4)}continue}
   for(let v=0;v<V_;v++){const o=(b*V_+v)*4,t=v==V_-1?1:(v>>1)/seg,s=v==V_-1?0:v&1?1:-1;p.set([cx,s*wd,cz,t],o);q.set(R,o)}const o=b*V_;for(let k=0;k<seg-1;k++)ix.push(o+k*2,o+k*2+1,o+k*2+3,o+k*2,o+k*2+3,o+k*2+2);ix.push(o+V_-3,o+V_-2,o+V_-1)}
  const G_=new T.InstancedBufferGeometry();G_.setAttribute('pp',new T.BufferAttribute(p,4));G_.setAttribute('position',new T.BufferAttribute(z,3));G_.setAttribute('rr',new T.BufferAttribute(q,4));G_.setIndex(n*V_>65535?new T.BufferAttribute(new Uint32Array(ix),1):new T.BufferAttribute(new Uint16Array(ix),1));const[N,of]=inst(G_,S,rad);
  reg(new T.Mesh(G_,new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,defines:kl?{KL:1}:{},uniforms:U({...V,rg:{value:new T.Vector4(rad,in_,S,0)}}),vertexShader:`precision highp sampler2DShadow;in vec4 pp,rr;in vec2 of;centroid out vec3 wp,vn;centroid out vec3 c;centroid out vec2 sh;uniform vec4 rg;${WIND}${SUNV}${REL}
void main(){vec2 b=pp.xz+of,mu=gmu(b);vec4 m=textureLod(tH,mu,0.),q4=textureLod(tBo,mu,0.);float D=distance(b,cameraPosition.xz);
 float gd=q4.a,big=m.a,fd=smoothstep(rg.x,rg.x*.72,D+rr.y*rg.x*.15)*smoothstep(rg.y*.8,rg.y*1.15+.001,D+rr.z*rg.y*.2+.0001),gy=m.r+rlf(b);
 // every tuft is somebody else in the next tile
 float t1=fract(position.x+wh(of*1.7+.5)),t2=fract(position.y+wh(of*2.3+7.5)),cl=wnz(b*.55)*.6+wnz(b*1.9)*.4;
#ifdef KL
 // carpets of clover where the grass is thin
 float keep=smoothstep(.44,.58,wnz(b*.42+11.)*.65+wnz(b*1.7+5.)*.35+(rr.x-.5)*.10)*smoothstep(.04,.30,gd)*smoothstep(1.,.5,gd)*step(m.b,.02)*fd;
 float h=(.018+.050*rr.y)*keep,R=(.009+.013*rr.z)*(.4+.6*keep)*step(.02,keep),a=rr.w*6.2832+pp.y*2.0944;vec2 f=vec2(cos(a),sin(a)),s=vec2(-f.y,f.x);vec2 k=wake(b,.40);float g=gust(b);
 vec2 q=pp.w<.5?vec2(.06,0.):pp.w<1.5?vec2(.85,-.80):pp.w<2.5?vec2(1.55,-.34):pp.w<3.5?vec2(1.55,.34):vec2(.85,.80);float up=.10+.60*rr.x*rr.x-.25*t1;vec3 w=vec3(b.x,gy+h,b.y);w.xz+=(f*q.x+s*q.y)*R+(vec2(.93,.36)*g*.25+k*.8)*h;w.y+=q.x*R*up+(abs(q.y)*.35)*R-min(length(k),1.)*h*.6;
 wp=w;vn=normalize(vec3(-f.x*up,1.,-f.y*up)+vec3(s.x,0.,s.y)*sign(q.y)*-.30);float pale=pp.w>1.4&&pp.w<3.6?1.:.6;c=mix(vec3(.022,.036,.015),vec3(.042,.058,.022),rr.x);c=mix(c,vec3(.075,.058,.026),smoothstep(.80,.95,t1)*.8);c*=mix(.7,1.1,pale)*(.75+.5*cl);sh=vec2(sun1(w+vec3(0.,.02,0.)),.75);
#else
 float t=pp.w,keep=smoothstep(rr.x*.9,rr.x*.9+.12,gd)*step(.02,gd)*fd,shore=smoothstep(-.22,.02,m.b);
 // how much of it has died back: whole patches, whole tufts, single blades
 float pn=wnz(b*.15+3.)*.6+wnz(b*.61+8.)*.4,dd=smoothstep(.22,.86,pn*.62+t1*.40+.06-shore*.15),dead=smoothstep(rr.x-.12,rr.x+.12,dd*.96+.02),st=step(.982,rr.z);dead=max(dead,st);
 float tus=smoothstep(.50,.88,t2)*(.35+.65*big);float H=(.070+.19*cl+tus*(.14+.34*cl))*(.55+.65*position.z)*mix(.40,1.,smoothstep(.08,.85,gd))*mix(1.,.42,q4.b)+shore*(.08+.30*rr.z*cl);H*=1.+st*1.1;H*=keep;
 float a=rr.w*6.2832;vec2 f=vec2(cos(a),sin(a)),s=vec2(-f.y,f.x);float cv=.14+.90*rr.y*(.5+.5*rr.x)+dead*.35*position.z;
 // beaten down by rain and its own weight, whole patches the same way
 float la=wnz(b*.13+40.)*12.57,lf=smoothstep(.46,.72,wnz(b*.47+17.)*.72+t2*.28)*(.45+.55*dead)*(1.-.7*shore);
 float g=gust(b);vec2 wd=(vec2(.93,.36)*(.06+.50*g)+vec2(sin(time*3.1+b.x*2.3+rr.x*5.),cos(time*2.7+b.y*2.1+rr.z*5.))*(.04+.10*g))*(1.-.6*lf);vec2 k=wake(b,.44)*1.9;float kl=min(length(k),1.35);k*=kl/max(length(k),1e-3);
 vec2 bd=f*cv+vec2(cos(la),sin(la))*lf*(1.0+1.3*rr.x)+wd+k*1.4;float L=t*H,q=length(bd)*t;vec3 w=vec3(b.x,gy-.012,b.y);float y=L*(1.-.30*min(q*q,1.6))/(1.+.35*q*q);w.y+=y*(1.-.42*min(kl,1.))*(1.-.45*lf);w.xz+=bd*L*t*.70*(1.-.25*lf);
 float wi=pp.y*(.60+.75*rr.x)*(1.-t*t*.8)*(1.+D*.055)*(1.-.35*st)*(1.-.22*dead)*step(.001,keep);w.xz+=s*wi;wp=w;vn=normalize(vec3(-bd.x*.55*t+s.x*sign(pp.y)*.35,1.,-bd.y*.55*t+s.y*sign(pp.y)*.35)+vec3(f.x,0.,f.y)*.35);
 vec3 gn=mix(vec3(.050,.056,.021),vec3(.031,.045,.017),smoothstep(.3,.8,big*.55+t2*.45)),dc=mix(vec3(.082,.058,.033),vec3(.190,.152,.090),smoothstep(.15,1.,fract(rr.z*7.3+t1)*.75+position.z*.25)),hi=mix(gn,dc,dead);hi=mix(hi,vec3(.030,.044,.017),shore*.45);
 vec3 lo=mix(vec3(.022,.018,.011),hi*.40,.45);float far=smoothstep(6.,20.,D);c=mix(lo,hi,mix(t*(.35+.65*t),.60,far*.7))*(.70+.40*cl+.25*t1);c*=1.+.22*g*t*t;sh=vec2(sun1(w+vec3(0.,.05,0.)),mix(.26+.74*t,.8,far));
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(keep<.002)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:LOWF+`float nv=max(dot(n,-D),0.),b=pow(max(dot(D,uSunD),0.),4.);vec3 k=c*skyE(wp,n)*1.05*sh.y;k+=uSunC*sh.x*sh.y*(c*(.35+.75*max(dot(n,uSunD),0.))+c*vec3(1.15,1.05,.55)*(.15+.8*b)+vec3(.020)*pow(max(dot(reflect(D,n),uSunD),0.),18.));k+=uNight*(gSv.w+gSv.y)*pow(1.-nv,3.)*.035*sh.y;o=vec4(haze(k+fl(wp,c*1.3),wp),1.);o.rgb=min(o.rgb,vec3(1.6)*max(uNight.g,.35)+uSunC*.30);if(!(o.g>=0.))o.rgb=c*.2;}`})),G_,S,rad,N,of,kl?27:seg*6-3,in_)};
 ring(3,half?3500:6000,half?8.5:13,0,.0036,3);ring(6,half?2500:4200,half?26:38,half?6.6:10,.0056,2);ring(3,half?760:1300,half?6:9,0,0,0,1);
 // ---- what lies about: leaves, pebbles, twigs, cones. Each tile holds the same set, but every piece is turned, sized and dropped anew by where it lies.
 {const S=3,rad=half?6.2:8.5,P=[],Nn=[],Q=[],I=[];const add=(v,n,ix,t,k)=>{for(let c=0;c<k;c++){const o=P.length/3,x=r()*S,z=r()*S,h=r()*.98;for(let i=0;i<v.length/3;i++){P.push(v[i*3],v[i*3+1],v[i*3+2]);Nn.push(n[i*3],n[i*3+1],n[i*3+2]);Q.push(x,z,h,t)}for(const i of ix)I.push(o+i)}};
  const f=half?.72:1,mk=G_=>[G_.attributes.position.array,G_.attributes.normal.array,G_.index.array];
  {const v=[0,0,0,.30,.10,-.27,.68,.07,-.22,1,0,0,.68,.07,.22,.30,.10,.27],n=[0,1,0,-.1,.9,.35,.1,.9,.3,.2,.95,0,.1,.9,-.3,-.1,.9,-.35];add(v,n,[0,2,1,0,3,2,0,4,3,0,5,4],0,130*f|0)}
  for(let s=0;s<4;s++){const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position,V_=[],M=new Map,ix=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*50)).join();if(!M.has(k)){M.set(k,V_.length/3);const j=.72+r()*.45;V_.push(p.getX(i)*j,p.getY(i)*j*.62,p.getZ(i)*j*.85)}ix.push(M.get(k))}const q=new T.BufferGeometry;q.setAttribute('position',new T.BufferAttribute(new Float32Array(V_),3));q.setIndex(ix);q.computeVertexNormals();add(q.attributes.position.array,q.attributes.normal.array,ix,1,24*f|0)}
  for(let s=0;s<5;s++){const v=[],n=[],ix=[];let x=0,y=0,z=0,a=0;for(let i=0;i<4;i++){const R=.011*(1-i*.24)+.0015;for(let k=0;k<3;k++){const t=k*2.094+.5;v.push(x-Math.sin(a)*Math.cos(t)*R,y+Math.sin(t)*R,z+Math.cos(a)*Math.cos(t)*R);n.push(-Math.sin(a)*Math.cos(t),Math.sin(t),Math.cos(a)*Math.cos(t));if(i){const o=i*3+k,p=i*3+(k+1)%3;ix.push(o-3,p-3,p,o-3,p,o)}}a+=(r()-.5)*1.1;const L=.22+r()*.16;x+=Math.cos(a)*L;z+=Math.sin(a)*L;y+=(r()-.42)*.05}add(v,n,ix,2,7*f+.5|0)}
  {const v=[],n=[],ix=[],K=7;for(let i=0;i<8;i++){const t=i/7,R=(i==0||i==7?.05:.21*Math.sin(Math.PI*(.12+t*.80))*(i&1?1.12:.80));for(let k=0;k<K;k++){const a=(k+i*.5)/K*6.2832;v.push(t*1.,Math.sin(a)*R,Math.cos(a)*R);n.push(i&1?-.5:.5,Math.sin(a),Math.cos(a));if(i){const o=i*K+k,p=i*K+(k+1)%K;ix.push(o-K,p-K,p,o-K,p,o)}}}add(v,n,ix,3,5*f|0)}
  const G_=new T.InstancedBufferGeometry;G_.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));G_.setAttribute('normal',new T.BufferAttribute(new Float32Array(Nn),3));G_.setAttribute('qq',new T.BufferAttribute(new Float32Array(Q),4));G_.setIndex(P.length/3>65535?new T.BufferAttribute(new Uint32Array(I),1):new T.BufferAttribute(new Uint16Array(I),1));const[N,of]=inst(G_,S,rad);
  reg(new T.Mesh(G_,new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:U({...V,rg:{value:new T.Vector4(rad,0,S,0)}}),vertexShader:`precision highp sampler2DShadow;in vec4 qq;in vec2 of;centroid out vec3 wp,vn;centroid out vec3 c;centroid out vec2 sh;uniform vec4 rg;${WIND}${SUNV}${REL}
void main(){float ty=qq.w,r1=wh(of*1.3+qq.zz*91.),r2=wh(of.yx*.7+qq.zx*37.+3.),r3=wh(qq.zy*53.+of*2.9+9.);vec2 b=fract((qq.xy+vec2(r2,r3)*3.)/3.)*3.+of,mu=gmu(b);vec4 m=textureLod(tH,mu,0.),q4=textureLod(tBo,mu,0.);float D=distance(b,cameraPosition.xz),fd=smoothstep(rg.x,rg.x*.70,D+r1*rg.x*.12),pt=q4.b,gd=q4.a,wt=q4.g,dr=wnz(b*.7+21.)*.6+wnz(b*2.3)*.4,shr=smoothstep(-.34,-.10,m.b)*smoothstep(.10,.0,m.b);
 float pr=ty<.5?.18+.95*smoothstep(.42,.68,dr)*(1.-.5*pt):ty<1.5?max(.92*smoothstep(.2,.8,pt),max(shr,.07)):ty<2.5?.22+.65*(1.-gd)*(1.-.75*pt):.75*(1.-gd)*(1.-pt)*smoothstep(.40,.60,dr);
 float on=step(r1,pr)*step(m.b,.03)*step(.4,b.y),s=ty<.5?.032+.052*r2:ty<1.5?.0045+.011*r2+.030*pow(r3,7.)+shr*.03*r2*r3:ty<2.5?.22+.62*r2*r2:.075+.035*r2;s*=smoothstep(0.,.5,fd)*on;
 float a=r3*47.,ca=cos(a),sa=sin(a);vec3 p=position,n=normal;
 if(ty<.5){float cu=(r1-.3)*1.5;p.y+=p.x*p.x*cu-.1*cu;p.z*=.75+.6*r2;float tl=(r3-.5)*1.1;p.y+=p.z*tl;n=normalize(n+vec3(-2.*p.x*cu,0.,-tl));p.y=max(p.y,-.08)+.13;}else if(ty<1.5){p.y=p.y*(.7+.5*r2)+.16;}else if(ty<2.5)p.y+=.012;else p.y+=.15;
 p.xz=vec2(p.x*ca-p.z*sa,p.x*sa+p.z*ca);n.xz=vec2(n.x*ca-n.z*sa,n.x*sa+n.z*ca);
 vec3 w=vec3(b.x,m.r+rlf(b),b.y)+p*s;{vec2 e=vec2(.12,0.);vec2 sl=vec2(textureLod(tH,gmu(b+e.xy),0.).r-m.r,textureLod(tH,gmu(b+e.yx),0.).r-m.r)/.12;w.y+=dot(p.xz*s,sl);}
 if(ty<.5){vec2 k=wake(b,.35);float g=gust(b);w.xz+=k*.12;w.y+=length(k)*.03+max(p.y,0.)*s*g*.35*sin(time*9.+r1*40.)*step(.6,r2);}
 wp=w;vn=n;float lt=smoothstep(-.35,.75,ty<1.5&&ty>.5?p.y:ty<.5?.55+p.y*2.:.5+n.y*.5);
 c=ty<.5?mix(mix(vec3(.034,.022,.014),vec3(.112,.062,.030),r2*r2),vec3(.125,.094,.040),step(.86,r1/max(pr,.01))*.8)*(.62+1.3*min(abs(position.z)*2.2,.42)):ty<1.5?mix(vec3(.046,.042,.036),vec3(.112,.104,.092),r1/max(pr,.01)*r1/max(pr,.01)):ty<2.5?mix(vec3(.052,.040,.030),vec3(.110,.096,.078),r1/max(pr,.01)):mix(vec3(.040,.024,.014),vec3(.115,.070,.038),fract(position.x*3.5));
 c*=mix(1.,.55,smoothstep(.45,.8,wt))*(.75+.5*r3);sh=vec2(sun1(w+vec3(0.,.03,0.)),mix(.22,1.,lt)*mix(1.,.62,gd));
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(s<1e-5)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:LOWF+`if(dot(n,D)>.2)n=-n;vec3 k=c*skyE(wp,n)*sh.y;k+=uSunC*sh.x*mix(sh.y,1.,.4)*(c*1.05*max(dot(n,uSunD),0.)+c*.10+vec3(.030)*pow(max(dot(reflect(D,n),uSunD),0.),22.));k+=uNight*gSv.w*vec3(.030,.034,.040)*pow(1.-max(dot(n,-D),0.),4.)*sh.y;o=vec4(haze(k+fl(wp,c*1.2),wp),1.);if(!(o.g>=0.))o.rgb=c*.2;}`})),G_,S,rad,N,of,3,0)}
 // ---- plants with cut-out leaves. Every frond has its own fate: green, half gone, or brown and bent to the ground.
 const PM={},pmat=(n,sp,solid)=>PM[n]??=(()=>{const mk=dp=>new T.ShaderMaterial({glslVersion:T.GLSL3,side:solid?T.FrontSide:T.DoubleSide,alphaToCoverage:!dp&&!solid,defines:{...(dp?{DP:1}:{}),...(solid?{SOLID:1}:{})},uniforms:U({t:{value:atl},...V,sp:{value:new T.Vector4(...sp)}}),
   vertexShader:`in vec2 auv;in vec4 pk;out vec2 u;out vec3 wp;centroid out vec3 wn;centroid out vec4 k;uniform vec4 sp;${WIND}${REL}
void main(){u=auv;vec3 ip=instanceMatrix[3].xyz,p=position;float i1=wh(ip.xz*7.3),i2=wh(ip.zx*5.1+3.),pr=fract(pk.y+i1*7.31),q=fract(pr*13.7),th=sp.x+(i2-.5)*sp.y,dead=smoothstep(th+.07,th-.07,pr);
#ifdef DP
float R=0.;
#else
float R=rlf(ip.xz);
#endif
#ifndef SOLID
if(sp.z>0.){p*=mix(1.,.62+.55*q,sp.z);p.y*=mix(1.,.16+.45*q,dead*sp.z);p.xz*=1.+.10*dead*sp.z;p.y-=pk.z*pk.z*(.05+.16*dead)*q*sp.z;p.y=max(p.y,.012);}
#endif
vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);w.y+=R;wn=normalize(mat3(instanceMatrix)*normal);k=vec4(pk.x,dead,q,1.);
#ifndef SOLID
float hh=max(w.y-ip.y-R,0.),g=gust(w.xz);w.xz+=(vec2(.24,.09)*g+vec2(sin(time*2.6+w.x*3.+pr*6.),cos(time*2.2+w.z*3.+pr*5.))*(.022+.06*g))*hh*sp.w;w.y+=sin(time*5.7+pr*40.)*pk.z*.006*(.2+g)*sp.w;vec2 e=wake(w.xz,.75)*min(hh*2.2,1.);w.xz+=e;w.y-=min(dot(e,e)*1.1,hh*.75);
#else
k.w=w.y-textureLod(tH,gmu(w.xz),0.).r-R;
#endif
wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:dp?`precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;void main(){if(texture(t,u).a<.4)discard;o=vec4(1.);}`:`precision highp float;in vec2 u;in vec3 wp;centroid in vec3 wn;centroid in vec4 k;out vec4 o;uniform sampler2D t;uniform vec4 sp;${LIT}void main(){vec4 c=texture(t,u);float al=1.,cd=length(wp-cameraPosition);
#ifndef SOLID
${WALLCLIP} // dry fronds do not reach through the walls
al=clamp((c.a-.36)/max(fwidth(c.a),1e-3)+.5,0.,1.);if(al<.06)discard;al*=smoothstep(.30,.80,cd);if(al<.06+.02*ign())discard;
#endif
float gy=dot(c.rgb,vec3(.3,.55,.15));vec3 n=normalize(wn),V=normalize(cameraPosition-wp),L,l;
#ifdef SOLID
c.rgb=mix(vec3(gy),c.rgb,.62)*vec3(.60,.59,.56);float gd=smoothstep(.0,.07,k.w);c.rgb=mix(vec3(.034,.027,.018),c.rgb,.35+.65*gd);float A=k.x*(.30+.70*gd);
L=c.rgb*skyE(wp,n)*A*.62;l=L+uSunC*sunS(wp+n*.03)*(c.rgb*max(dot(n,uSunD),0.)*1.1+vec3(.02)*pow(max(dot(n,normalize(V+uSunD)),0.),30.));
#else
if(!gl_FrontFacing)n=-n;c.rgb=mix(mix(vec3(gy),c.rgb,.66)*vec3(.44,.43,.33),gy*vec3(1.00,.66,.38),k.y)*(.70+.55*k.z);float A=mix(k.x*k.x,k.x,.4),b=pow(max(dot(-V,uSunD),0.),4.),s=sunS(wp);
L=c.rgb*skyE(wp,n)*A*.55+uNight*gSv.w*vec3(.012,.013,.015)*pow(1.-max(dot(n,V),0.),4.)*A;l=L+uSunC*s*(.30+.70*k.x)*(c.rgb*(.26+.74*max(dot(n,uSunD),0.))+c.rgb*vec3(1.05,.98,.50)*(.20+1.2*b)*(1.-.45*k.y)+vec3(.022)*pow(max(dot(n,normalize(V+uSunD)),0.),26.)*(1.-.7*k.y));
#endif
o=vec4(haze(l+fl(wp,c.rgb),wp),al);if(!(o.g>=0.))o.rgb=c.rgb*.2;}`});const a=mk(0);a.dp=mk(1);return a})();
 // dead share, spread between plants, collapse, sway
 const SP={fern:[.50,1.0,1,1],bush:[.42,.7,0,.8],nett:[.35,.6,0,1],netd:[1.5,0,0,.7],weed:[.38,.7,.8,.5],rock:[0,0,0,0],dry_:[0,0,0,0]};
 for(const k in J){const p=J[k],q=new T.BufferGeometry,A=(o,C,n,i,z)=>new T.BufferAttribute(new C(B,B0+o,n),i,z);q.setAttribute('position',A(p.p,Float32Array,p.n*3,3));q.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int16Array(B,B0+p.nr,p.n*4),4),3,0,true));q.setAttribute('auv',A(p.uv,Uint16Array,p.n*2,2,true));q.setAttribute('pk',A(p.k,Uint8Array,p.n*4,4,true));q.setIndex(A(p.ix,Uint16Array,p.i,1));const n=k.slice(0,4);geo[k]=[[q,pmat(n,SP[n],n=='rock'||n=='dry_')]];m[k]={h:p.h,r:p.r}}
 // ---- planting: in groups, never in rows
 let s2=77;const R=()=>(s2=(s2*16807)%2147483647)/2147483647,M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,S=new T.Vector3,P=new T.Vector3,Y=new T.Vector3(0,1,0),H=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(H(i,j)*(1-u)+H(i+1,j)*u)*(1-v)+(H(i,j+1)*(1-u)+H(i+1,j+1)*u)*v};
 const LS={},RT_=new Set,put=(k,x,y,s,tilt=.22,dy=-.02,sy=1)=>{if(/^(fern|bush|net)/.test(k)){const c=/^b/.test(k)?.34:/^f/.test(k)?.20:.11,i=Math.round(x/c),j=Math.round(y/c);if(RT_.has(c+','+i+','+j))return;RT_.add(c+','+i+','+j)}const e=.3,nx=hill(x-e,y)-hill(x+e,y),nz=hill(x,y+e)-hill(x,y-e);Q.setFromUnitVectors(Y,P.set(nx*.7,2*e,nz*.7).normalize()).multiply(new T.Quaternion().setFromEuler(E.set((R()-.5)*tilt,R()*6.3,(R()-.5)*tilt)));M.compose(P.set(x,hill(x,y)+dy,-y),Q,S.set(s*(.88+R()*.24),s*sy*(.82+R()*.36),s*(.88+R()*.24)));(LS[k]??=[]).push(M.clone())};
 const pick=(...a)=>a[R()*a.length|0],F=half?.7:1,ok=(x,y,w0)=>pathD(x,y)>w0&&river(x,y)<-4.6&&(y<-3.4||x<-2||x>5.2)&&y<-.9;
 const sow=(n,w0,w1,f,fit)=>{for(let c=0,t=0;t<n*14&&c<n;t++){const y=-1.2-R()*48,e=R()<.74?pathX(y):pathE(y),x=e+(R()<.5?-1:1)*(w0+(w1-w0)*R()**1.45);if(!ok(x,y,w0*.9)||fit&&vn(x*fit+n,y*fit)<.56)continue;c++;f(x,y)}};
 // stones first, then clumps that lean against stones, trunks and the fence and run into each other: tall in the middle, low and creeping at the rim
 const AN=[],FN=['fern_1','fern_2'],FS=['fern_0','fern_3'],BU=['bush_0','bush_1','bush_2','bush_3'],LO=['weed_0','weed_1','weed_2','dry__0','dry__1','dry__2'];
 sow(130*F|0,1.0,8,(x,y)=>{const s=.07+.34*R()**3;put(pick('rock_0','rock_2','rock_3','rock_4','rock_1'),x,y,s,.9,-s*(.10+R()*.14),.75);if(s>.15)AN.push([x,y,s*.6,.45+R()*.5])});
 for(const t of tr)if(t.d>1.5&&t.d<9.5&&R()<.75)AN.push([t.x,-t.z,.16,.5+R()*.6]);
 for(let i=0,n=200*F|0;i<n;i++){const y=-1.6-R()*47,x=(R()<.74?pathX(y):pathE(y))+(R()<.5?-1:1)*(1.7+7*R()**1.35);if(ok(x,y,1.5)&&vn(x*.33+5,y*.33)>.40)AN.push([x,y,0,.6+R()*.9])}
 {let left=1180*F|0;for(let i=AN.length-1;i>0;i--){const j=R()*(i+1)|0;[AN[i],AN[j]]=[AN[j],AN[i]]}
  // on this side of the fence, too: dense at the posts, a gap where the path runs into it
  for(let x=-13.5;x<12;x+=.60+R()*.45)AN.unshift([x,-49.85+R()*.4,0,.55+R()*.4,1]);
  for(const[x0,y0,r0,rad,fence]of AN){if(left<=0)break;const kind=vn(x0*.21+9,y0*.21),n=3+rad*rad*(fence?9:8.5)|0,a0=R()*6.3;
   for(let i=0;i<n&&left>0;i++){const f=Math.sqrt((i+.35)/n),a=a0+i*2.4+R()*.5,q=r0+f*rad,x=x0+Math.cos(a)*q,y=y0+Math.sin(a)*q*(fence?.6:1),mid=1-f,pd=pathD(x,y);
    if(!ok(x,y,.95)||y<-50.2&&fence)continue;left--;const g=Math.min(1,.35+(pd-.95)*.65); // everything gets lower towards the path
    if(mid>.52&&i<2&&pd>1.7&&R()<(fence?.4:.55))put(pick(...BU),x,y,(.50+R()*.55)*g,.3,-.06);
    else if(mid>.30)fence?put(pick('netd_0','netd_1','nett_0','fern_1','fern_2'),x,y,(.75+R()*.7)*g,.4,-.03):kind<.46?put(pick(...FN),x,y,(.75+R()*1.05)*g,.3,-.03):kind<.60?(put(R()<.75?pick('netd_0','netd_1'):'nett_0',x,y,(.65+R()*.65)*g,.45),put(R()<.5?'netd_1':'nett_0',x+(R()-.5)*.4,y+(R()-.5)*.4,(.5+R()*.55)*g,.45),left--):put(pick('fern_0','fern_1','fern_3','fern_2'),x,y,(.7+R()*.8)*g,.35,-.03);
    else if(R()<.58)put(pick(...FS),x,y,(.45+R()*.6)*Math.max(.6,g),.35);
    else put(pick(...LO),x,y,.55+R()*.9,.25,-.006)}}}
 // single seedlings and dead fronds in between
 sow(70*F|0,.95,6,(x,y)=>put(pick('weed_0','weed_1','weed_2'),x,y,.7+R()*.8,.2,-.005));
 sow(60*F|0,.9,9,(x,y)=>put(pick('dry__0','dry__1','dry__2'),x,y,.45+R()*R()*1.5,.25,-.01));
 // stones the current has laid bare along the bank
 for(let c=0,t=0;c<90*F&&t<3000;t++){const x=2+R()*30,y=-14-R()*46,z=WATER-hill(x,y);if(river(x,y)>0||z<-.32||z>.30)continue;c++;const s=.08+.42*R()**2.4;put(pick('rock_0','rock_2','rock_3','rock_4','rock_1'),x,y,s,.7,-s*(.10+R()*.16),.7)}
 // the slope is overgrown, too
 for(let c=0,gx=0,gy=0,gn=0;c<400*F;c++){if(gn--<=0){gn=3+R()*7|0;gy=-1.5-R()*56;gx=xleft(gy)+.8-R()*10}const y=Math.min(-1.2,gy+(R()-.5)*1.9),x=gx+(R()-.5)*1.9,q=R();if(x>xleft(y)+1)continue;if(q<.52){if(vn(x*.4,y*.4)>.42)put(pick('fern_1','fern_2','fern_0','fern_3'),x,y,.7+R()*1.2,.3,-.04)}else if(q<.68)put(pick('bush_0','bush_1','bush_2','bush_3'),x,y,.5+R()*.7,.3,-.06);else if(q<.80)for(let i=0;i<4;i++)put(pick('netd_0','netd_1'),x+(R()-.5)*.8,y+(R()-.5)*.8,.6+R()*.6,.4,-.04);else if(q<.92)put(pick('dry__0','dry__1','dry__2'),x,y,.7+R()*1.3,.3,-.02);else put(pick('rock_0','rock_2','rock_3','rock_4'),x,y,.2+R()*.5,.8,-.08)}
 // most of all the steep bit beside the porch, which would be bare earth
 for(let c=0;c<300*F;c++){const y=7.5-R()*23,x=xleft(y)+.5-R()*R()*10.5,q=R()*(y>-.6?.72:1);if(y>-.6&&x>-6.2)continue;if(q<.50)put(pick('fern_1','fern_2','fern_0','fern_3'),x,y,.8+R()*1.3,.35,-.04);else if(q<.72)put(pick('bush_0','bush_1','bush_2','bush_3'),x,y,.7+R()*.9,.35,-.08);else if(q<.88)for(let i=0;i<4;i++)put(pick('netd_0','netd_1'),x+(R()-.5)*.7,y+(R()-.5)*.7,.7+R()*.7,.4,-.04);else put(pick('dry__0','dry__1','dry__2'),x,y,.8+R()*1.3,.4,-.02)}
 // and so is the foot of many trees near the way
 for(const t of tr){if(t.d>11||t.d<1.2||R()<.35)continue;for(let i=0,n=1+(R()*2|0);i<n;i++){const a=R()*6.3,q=.32+R()*.5,x=t.x+Math.cos(a)*q,y=-t.z-Math.sin(a)*q,k=R();if(!ok(x,y,1))continue;k<.45?put(pick('fern_0','fern_3','fern_1'),x,y,.5+R()*.6,.4):k<.72?put(pick('dry__0','dry__1','dry__2'),x,y,.5+R()*.7,.4,-.01):k<.88?put(pick('weed_0','weed_1'),x,y,.8+R()*.6,.3,-.005):put(pick('rock_0','rock_2','rock_4'),x,y,.10+R()*.2,.8,-.03)}}
 for(const k in LS)lot(k,LS[k],low,Math.max(.25,Math.hypot(m[k].r,m[k].h*.5)*1.15),m[k].h*.5);
 return{g,tH,k:1,rings,near,cull(c,p,far=1e9){
  if(near){ // the fine ground ends where the height map ends
   const S=3,cx=Math.floor(c.x/S),cz=Math.floor(c.z/S),x0=(cx-2)*S,z0=(cz-2)*S;let n=0;if(c.z>-5&&far>99){for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const x=(cx+i)*S,z=(cz+j)*S,mx=x+S/2,mz=z+S/2;if(z+S<.4)continue;const y=hill(mx,-mz);let ok=1;for(let k=0;ok&&k<4;k++){const q=p[k];if(q[0]*mx+q[1]*y+q[2]*mz+q[3]<-S*.72-.8)ok=0}if(!ok)continue;near.of.array[n*2]=x;near.of.array[n*2+1]=z;n++}uGt.value.set(Math.max(x0,X0+.4)+.3,Math.max(z0+.3,.36),Math.min(x0+S*5,X0+SX-.4)-.3,z0+S*5-.3)}else uGt.value.setScalar(1e9);near.G.instanceCount=n;near.M.visible=n>0;near.of.needsUpdate=true}
  for(const R of rings){const S=R.S,cx=Math.floor(c.x/S),cz=Math.floor(c.z/S),m=R.N>>1;let n=0;if(c.z>-28)for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){const x=(cx+i)*S,z=(cz+j)*S,mx=x+S/2,mz=z+S/2;if(z+S<.4||z>74||x>35||x+S<-19)continue;const l=Math.hypot(mx-c.x,mz-c.z);if(l-S*.72>Math.min(R.rad,far)||l+S*.72<R.in_*.8)continue;const y=hill(mx,-mz);let ok=1;for(let k=0;ok&&k<4;k++){const q=p[k];if(q[0]*mx+q[1]*(y+.2)+q[2]*mz+q[3]<-S*.72-.8)ok=0}if(!ok||p.inn&&p.inn.every(q=>q[0]*mx+q[1]*(y+.2)+q[2]*mz+q[3]>S*.72+.8))continue;R.of.array[n*2]=x;R.of.array[n*2+1]=z;n++}R.G.instanceCount=n;R.M.visible=n>0;R.of.needsUpdate=true;R.G.setDrawRange(0,Math.floor(R.ix/R.bl*(R.bl==3?1:this.k))*R.bl)}}}}
