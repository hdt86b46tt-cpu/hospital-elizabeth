// Forest at dusk: trees and bushes (baum.js), ground and undergrowth (boden.js), light of the sky (himmel.js), haze between the trunks.
import * as T from './three.module.min.js';import{MIST,SUN,SUNV}from'./shaders.js';import{skyVol}from'./himmel.js';import{pathD,pathX,pathE,hill,river,xleft,FZ,SNAG,WATER}from'./world.js';
import{SEE,WALLCLIP}from'./world.js';import{dschungel}from'./dschungel.js';import{boden}from'./boden.js';import{baum,plant}from'./baum.js';
// ---- wind that travels in waves, and what a body leaves behind when it goes through: leaves are pushed aside, dragged along and flutter back
export const WAKE=9;
const WIND=`uniform float time;uniform vec4 uWk[${WAKE}],uBod;float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float wnz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
float gust(vec2 p){return smoothstep(.25,.85,wnz(p*.16-vec2(.9,.35)*time*.62)*.72+wnz(p*.55-vec2(1.,.2)*time*1.1)*.28);}
vec2 wake(vec2 p,float r){vec2 d=p-uBod.xy;if(dot(d,d)>49.)return vec2(0.);float l=length(d)+1e-3;vec2 o=d/l*exp(-l*l/(r*r*.55))*r*.62+uBod.zw*exp(-l*l/(r*r))*.10;for(int i=0;i<${WAKE};i++){vec2 e=p-uWk[i].xy;o+=uWk[i].zw*exp(-dot(e,e)/(r*r));}return o;}`;
const LIT=`uniform vec3 uNight,uFlP,uFlD,uFlC,uFog,uBoP,uBoC;vec3 fl(vec3 p,vec3 a){vec3 bq=uBoP-p;vec3 bl=uBoC*a*.20/(dot(bq,bq)+.45);vec3 L=uFlP-p;float d=length(L);float an=acos(clamp(dot(-L/d,uFlD),-1.,1.));return bl+uFlC*a*.24*(exp(-an*an/.0072)+exp(-an*an/.075)*.2+smoothstep(.62,.5,an)*.03)/(d*d+.12);}
const float uFk=1.;${MIST}${SUN}
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
// what the sky sends to this place (himmel.js), and a little that comes back up from the ground
uniform highp sampler3D tSv;vec4 gSv=vec4(0.,.2,0.,.2);
vec3 skyE(vec3 p,vec3 n){if(p.z<-.2){float k=mix(.13,.62,clamp(p.y/11.,0.,1.));gSv=vec4(0.,k*.55,0.,k);}else gSv=textureLod(tSv,vec3((p.x+19.)/54.,(p.y+2.)/24.,p.z/75.),0.);return uNight*max(gSv.w+dot(gSv.xyz,n),.10*gSv.w)+(uNight*.5+uSunC*.22)*gSv.w*vec3(.090,.082,.044)*(1.2-n.y);}
// a leaf: sun on this side, sun through it from behind (paler and yellower, never brighter than the lit side), and the sky as a dull sheen on its skin
vec3 leafsun(vec3 p,vec3 n,vec3 a,float tr){vec3 D=normalize(p-cameraPosition);float nv=1.-max(dot(n,-D),0.);vec3 sh=uNight*(gSv.w+gSv.y)*(.012+.075*nv*nv*nv);float s=sunS(p+uSunD*.07);if(s<=0.)return sh;float nl=dot(n,uSunD),f=max(nl,0.),b=max(dot(D,uSunD),0.);b*=b*b;float g=dot(a,vec3(.3,.55,.15));a=mix(vec3(g)*vec3(1.05,1.,.85),a,.78);
 return sh+uSunC*s*(a*(.10+.78*f)+vec3(.017)*f+mix(vec3(g),a,.75)*vec3(1.15,1.,.58)*tr*(.08+.50*max(-nl,0.)+.45*b)+.03*pow(max(dot(reflect(D,n),uSunD),0.),12.));}
vec3 haze(vec3 c,vec3 p){return mist(c,p);}`;
export async function forest(D,G,scn,{half,gl,sky}){
 const m={},TX={};
 const tx=async(n,s)=>{const i=await createImageBitmap(await(await fetch(`for/${n}.webp`)).blob(),{kl:1,imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',...(half&&s?{resizeWidth:s,resizeHeight:s,resizeQuality:'high'}:{})});const t=new T.Texture(i);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=n=='imp'?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return TX[n]=t};
 G.uWk={value:Array.from({length:WAKE},()=>new T.Vector4(0,-99,0,0))};G.uBod={value:new T.Vector4(0,-99,0,0)};G.uFt={value:0};
 const U=(o)=>{const u={time:G.time};for(const k of['uFlP','uFlD','uFlC','uFog','uBoP','uBoC','tSun','tSunB','tSv','uSunN','uSunM','uSunC','uSunD','uWk','uBod','uFt'])u[k]=G[k];u.uNight=G.uDay;return Object.assign(u,o)};
 const CUT={twig:1,grass:1,dsch:1},mats={};const mkm=(t,dp)=>new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,alphaToCoverage:!dp&&!!CUT[t],uniforms:U({t:{value:TX[t]}}),defines:{...(dp?{DP:1}:{}),...(CUT[t]?{CUT:1}:{}),...(/twig|bark|trunk/.test(t)?{TREE:1}:{}),...(t=='twig'?{TWIG:1}:{}),...(/grass|fern|nett|shru|dsch/.test(t)?{LOW:1}:{})},
  vertexShader:`in vec2 auv;in float ao;out vec2 u;out vec3 wp;centroid out vec3 wn;centroid out float a;uniform float uFt;${WIND}void main(){u=auv;a=ao;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wn=normalize(mat3(instanceMatrix)*normal);
#ifdef TREE
float h=max(position.y,0.);w.xz+=vec2(sin(time*.7+w.x*.3),cos(time*.55+w.z*.3))*h*h*.00055;
#ifdef TWIG
float g=gust(w.xz),lf=fract(sin(dot(position.xz,vec2(12.98,78.2)))*43.7);w.xz+=vec2(.055,.02)*g*(.4+min(h,6.)*.12)+vec2(sin(time*5.3+w.x*5.+w.y*3.),cos(time*4.7+w.z*5.))*.010*(.35+g);w.y+=sin(time*6.1+w.x*7.+w.z*6.)*.008*(.3+g);
float ph=smoothstep(2.7,1.5,w.y-uFt)*smoothstep(-.3,.2,w.y-uFt);if(ph>0.){vec2 k=wake(w.xz,.85)*ph;w.xz+=k;w.y-=dot(k,k)*.55;}
#endif
#endif
#ifdef LOW
float hh=max(w.y-(instanceMatrix*vec4(0.,0.,0.,1.)).y,0.),g=gust(w.xz);w.xz+=(vec2(.30,.11)*g+vec2(sin(time*2.6+w.x*3.),cos(time*2.2+w.z*3.))*(.03+.07*g))*hh;vec2 k=wake(w.xz,.75)*min(hh*2.2,1.);w.xz+=k;w.y-=min(dot(k,k)*1.1,hh*.75);
#endif
wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:dp?`precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;void main(){if(texture(t,u).a<.42)discard;o=vec4(1.);}`:`precision highp float;in vec2 u;in vec3 wp;centroid in vec3 wn;centroid in float a;out vec4 o;uniform sampler2D t;${LIT}void main(){vec4 c=texture(t,u);float al=1.,cd=length(wp-cameraPosition);
#if defined(CUT)||defined(LOW)
 ${WALLCLIP} // nothing grows through the walls
#endif

#ifdef CUT
al=clamp((c.a-.42)/max(fwidth(c.a),1e-3)+.5,0.,1.);if(al<.06)discard;
#endif
#if defined(CUT)||defined(LOW)
al*=smoothstep(.30,.80,cd);if(al<.06+.02*ign())discard;
#endif
float gy=dot(c.rgb,vec3(.3,.55,.15));
#ifdef LOW
c.rgb=mix(vec3(gy),c.rgb,wp.z<-.2?.62:.82)*vec3(.60,.66,.50);
#else
#ifdef TWIG
c.rgb=mix(vec3(gy),c.rgb,.88)*vec3(.82,.88,.80);
#endif
#endif
vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;float A=mix(a*a,a,.35);
#if defined(TWIG)||defined(LOW)
vec3 L=skyE(wp,n)*A;vec3 k=c.rgb*L+leafsun(wp,n,c.rgb,.9)*(.35+.65*a);
#else
vec3 L=skyE(wp,n)*max(A,.35);vec3 k=c.rgb*L+uSunC*sunS(wp+n*.04)*c.rgb*max(dot(n,uSunD),0.)*1.15;
#endif
o=vec4(haze(k+fl(wp,c.rgb),wp),al);}`});const mat=t=>{if(mats[t])return mats[t];const q=mats[t]=mkm(t,0);q.dp=mkm(t,1);return q};
 const geo={};
 const grp=new T.Group,low=new T.Group;scn.add(grp,low);
 // everything planted stands still for good. Only what lies outside the view is skipped, nothing is ever exchanged for something else.
 const lots=[],lot=(k,ms,g,r,hy,zone='v')=>{if(!ms.length)return;const n=ms.length,src=new Float32Array(n*16),sp=new Float32Array(n*4);ms.forEach((m,i)=>{m.toArray(src,i*16);const e=m.elements,s=Math.hypot(e[4],e[5],e[6]);sp.set([e[12]+e[4]*hy,e[13]+e[5]*hy,e[14]+e[6]*hy,r*s],i*4)});
  // what stands upright is narrow: how far it reaches sideways, limbs at their longest and the lean of the trunk included
  const wd=new Float32Array(n);{let q=0;for(const[b]of geo[k]){const a=b.attributes.position;for(let i=0;i<a.count;i++)q=Math.max(q,Math.hypot(a.getX(i),a.getZ(i)))}ms.forEach((m,i)=>{const e=m.elements,s=Math.hypot(e[4],e[5],e[6]);wd[i]=r>3&&e[5]>.97*s?Math.min(r*s,Math.hypot(e[0],e[1],e[2])*q*1.5+.8):r*s})}
  const im=new T.InstancedBufferAttribute(new Float32Array(n*16),16);im.setUsage(T.DynamicDrawUsage);const L=geo[k].map(([a,b])=>{const i=new T.InstancedMesh(a,b,1);i.instanceMatrix=im;i.frustumCulled=false;i.count=0;i.layers.set(1);g.add(i);return i});lots.push({n,src,sp,wd,im,L,g,zone})};
 // ---- trees
 const tr=D.trees.map(([x,y,z,s,a,k])=>({x,y:z,z:-y,s,a,k,d:pathD(x,y)})),TL=[];await baum({G,U,tx,TX,half,WIND,LIT,geo,m});
 plant({tr,m,grp,half,lot:(k,ms,...q)=>{for(const M of ms){const e=M.elements;TL.push([e[12],e[13],e[14],Math.hypot(e[4],e[5],e[6]),k])}lot(k,ms,...q)}});G.tSv.value=skyVol(TL,geo,G.uSunD.value);const bill=new T.Group;scn.add(bill);
 // ---- undergrowth
 let sd=77;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,S=new T.Vector3,P=new T.Vector3;
 { // hazel, dead brush and seedlings: thick on the slope, here and there along the way
  const ks=['bu_a','bu_d','bu_b','bu_c','bu_e'],ls=ks.map(()=>[]),f=half?.6:1,put=(i,x,y,s,t)=>{const e=.3,nx=hill(x-e,y)-hill(x+e,y),nz=hill(x,y+e)-hill(x,y-e);Q.setFromUnitVectors(S.set(0,1,0),P.set(nx*t,2*e,nz*t).normalize()).multiply(new T.Quaternion().setFromAxisAngle(S.set(0,1,0),r()*6.3));M.compose(P.set(x,hill(x,y)-.05,-y),Q,S.set(s,s*(.85+r()*.3),s));ls[i].push(M.clone())};
  for(let c=0;c<230*f;c++){const y=-.8-r()*56,x=xleft(y)+1-r()*11;put(r()*5|0,x,y,.65+r()*.75,.5)}
  for(let c=0,t=0;c<95*f&&t<900;t++){const y=-4-r()*48,x=(r()<.72?pathX(y):pathE(y))+(r()<.5?-1:1)*(2.4+7.5*r()**1.3);if(Math.abs(x-24)<4&&y<-22||pathD(x,y)<2.2||river(x,y)>-5.2)continue;c++;put(r()<.55?(r()<.5?1:3):r()<.75?4:r()<.5?0:2,x,y,.5+r()*.6,.3)}
  for(let c=0;c<105*f;c++){const y=8.5-r()*24,x=xleft(y)-1.2-r()*9.5;if(y>-.6&&x>-6.8)continue;put(r()*5|0,x,y,.7+r()*.8,.4)} // the crest beside the porch
  // the far bank is a bare heap otherwise: seedlings and young spruces break its outline
  for(let c=0;c<95*f;c++){const x=31.2+r()*12,y=-3-r()*17;put(r()*5|0,x,y,.8+r()*1.0,.4)}
  {const kk=['sps_l','spy_l'].filter(k=>m[k]),l2=kk.map(()=>[]);for(let c=0;c<34*f;c++){const x=31.5+r()*11,y=-3-r()*17,s=.45+r()*r()*1.1;M.compose(P.set(x,hill(x,y)-.08,-y),Q.setFromEuler(E.set((r()-.5)*.08,r()*6.3,(r()-.5)*.08)),S.set(s*(.85+r()*.3),s,s*(.85+r()*.3)));l2[c%kk.length].push(M.clone())}kk.forEach((k,i)=>lot(k,l2[i],low,Math.max(.6,m[k].h*.6),m[k].h*.5))}
  ks.forEach((k,i)=>lot(k,ls[i],low,Math.max(.6,m[k].h*.9),m[k].h*.5))}
 const mead=await boden(D,G,scn,{half,gl,U,LIT,WIND,tr,geo,m,lot,low,sky});G.tHg.value=mead.tH;
 // ---- the fence: runs across the woods behind the start, up the slope on one side and down to the water on the other
 let snag=null;{const pts=[];for(let x=-14;x<30;x+=2.35){if(river(x,FZ)>-4.3)break;pts.push([x,FZ])}
  let sd=31;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,cyl=(ra,rb,h,ku=.5,kv=.55,n=9)=>{const g=new T.CylinderGeometry(ra,rb,h,n,5);g.translate(0,h/2,0);const p=g.attributes.position,uv=g.attributes.uv,ao=new Float32Array(p.count);for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.10*Math.sin(a*3+y*5)+.05*Math.sin(a*7+y*13);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);uv.setXY(i,uv.getX(i)*ku,uv.getY(i)*h*kv);ao[i]=y>h-.01?1.25:.62+.45*Math.min(1,y/.5)}g.computeVertexNormals();g.setAttribute('auv',uv);g.setAttribute('ao',new T.BufferAttribute(ao,1));return g};
  geo.post=[[cyl(.048,.056,1.62,.36,.95,14),mat('trunkc')]];geo.rail=[[cyl(.030,.036,1,.26,1.7,14),mat('trunkc')]];m.post=m.rail={h:1};const top=pts.map(([x,y])=>({x,z:-y,y:hill(x,y)-.22,lx:(r()-.5)*.07,lz:(r()-.5)*.07,a:r()*6}));
  lot('post',top.map(p=>new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromEuler(new T.Euler(p.lx,p.a,p.lz)),new T.Vector3(1,.95+r()*.12,1))),grp,1.2,.8);
  const at=(p,h)=>new T.Vector3(p.x-p.lz*h,p.y+h,p.z+p.lx*h),ra=[],wp=[],wu=[],wi=[];let s=0;for(let i=0;i+1<top.length;i++){const a=top[i],b=top[i+1],L=Math.hypot(b.x-a.x,b.z-a.z);for(const h of[1.42,.80]){const A=at(a,h+(r()-.5)*.05),B=at(b,h+(r()-.5)*.05),v=B.clone().sub(A),l=v.length();if(h<1&&r()<.12)B.y=hill(b.x,-b.z)+.05,v.copy(B).sub(A);ra.push(new T.Matrix4().compose(A.addScaledVector(v,-.03),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),new T.Vector3(1,l*1.06,1)))}
   const o=wp.length/3;for(const[p,h,u]of[[a,.24,s],[b,.24,s+L],[b,1.36,s+L],[a,1.36,s]]){const v=at(p,h);wp.push(v.x,v.y,v.z);wu.push(u,h)}wi.push(o,o+1,o+2,o,o+2,o+3);s+=L}
  lot('rail',ra,grp,1.5,.5);
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(wp),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(wu),2));g.setIndex(wi);const w=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U({}),vertexShader:`out vec2 u;out vec3 wp;void main(){u=uv;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`precision highp float;in vec2 u;in vec3 wp;out vec4 o;${LIT}float ln(float x,float p,float w){float f=fwidth(x)*.75,d=abs(fract(x/p+.5)-.5)*p;return smoothstep(w+f,max(w-f,0.),d)*min(1.,w/max(f,1e-5)*1.2);}void main(){float s=.006*sin(u.x*2.7)*sin(u.y*9.);float a=max(ln(u.x+s,.15,.0014),ln(u.y+.02+.012*sin(u.x*1.34),u.y>.8?.16:.12,.0017));if(a<.01)discard;vec3 c=mix(vec3(.085,.083,.078),vec3(.075,.042,.026),.5+.5*sin(u.x*1.7)*sin(u.y*5.+u.x));o=vec4(haze(c*uNight*.75+fl(wp,c*2.),wp),a);}`}));w.layers.set(1);w.renderOrder=4;w.frustumCulled=false;grp.add(w);
  // notice boards
  const c=document.createElement('canvas');c.width=768;c.height=512;const x=c.getContext('2d');x.fillStyle='#d9d4c0';x.fillRect(0,0,768,512);x.strokeStyle='#23422c';x.lineWidth=16;x.strokeRect(22,22,724,468);x.fillStyle='#23422c';x.fillRect(22,22,724,104);x.fillStyle='#d9d4c0';x.textAlign='center';x.font='600 58px "Barlow Semi Condensed","Arial Narrow",sans-serif';x.fillText('Forstamt',384,94);x.fillStyle='#1c1c19';x.font='600 74px "Barlow Semi Condensed","Arial Narrow",sans-serif';x.fillText('Nicht betretbarer',384,222);x.fillText('Waldbereich',384,302);x.font='500 44px "Barlow Semi Condensed","Arial Narrow",sans-serif';x.fillText('Betreten verboten.',384,388);x.fillText('Bitte auf dem Weg bleiben.',384,444);
  for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.6?'70,62,40':'40,58,36'},${.03+r()*r()*.24})`;const w=.6+7*r()**4;x.beginPath();x.ellipse(r()*768,r()<.5?r()*512:512-90*r()*r(),w,w*(1+r()*(r()<.12?16:1.2)),(r()-.5)*.1,0,7);x.fill()}
  const st=new T.CanvasTexture(c);st.colorSpace=T.SRGBColorSpace;st.anisotropy=4;const sm=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:U({t:{value:st}}),vertexShader:`out vec2 u;out vec3 wp;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`precision highp float;in vec2 u;in vec3 wp;out vec4 o;uniform sampler2D t;${LIT}void main(){vec3 c=gl_FrontFacing?texture(t,u).rgb*.72:vec3(.12,.11,.10);o=vec4(haze(c*uNight*.62+fl(wp,c),wp),1.);}`});
  for(const X of[-6,1.5,8]){const p=top.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a),v=at(p,1.12),b=new T.Mesh(new T.PlaneGeometry(.60,.40),sm);b.position.set(v.x,v.y,v.z-.075);b.rotation.set(0,Math.PI,(r()-.5)*.09,'YXZ');b.layers.set(1);grp.add(b)}
  // barrier tape: along the fence, across the way to the house, over the front door
  {const P3=[],UV=[],FR=[],IX=[],H=.075,seg=(A,B,sag,tw,fr=[0,0])=>{const l=A.distanceTo(B),n=Math.max(6,Math.min(16,Math.ceil(l*5))),d=B.clone().sub(A).normalize(),up=Math.abs(d.y)>.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0),sd=new T.Vector3().crossVectors(d,up).normalize(),o=P3.length/3,u0=r()*9;up.crossVectors(sd,d);
    for(let i=0;i<=n;i++){const t=i/n,h=4*t*(1-t),c=A.clone().lerp(B,t);c.y-=sag*h;const a=tw*Math.sin(t*3.14+tw*3),w=up.clone().multiplyScalar(Math.cos(a)*H/2).addScaledVector(sd,Math.sin(a)*H/2),f=Math.max(h,fr[0]*(1-t),fr[1]*t);for(const k of[-1,1]){P3.push(c.x+w.x*k,c.y+w.y*k,c.z+w.z*k);UV.push(u0+l*t,k*.5+.5);FR.push(f*Math.min(1,l*.35))}if(i<n){const q=o+i*2;IX.push(q,q+2,q+1,q+1,q+2,q+3)}}},W=(x,y,z)=>new T.Vector3(x,y,z),Z=.07;
   for(let i=0;i+1<top.length;i++){const a=top[i],b=top[i+1],A=at(a,1.04+r()*.14),B=at(b,1.04+r()*.14);for(const s of[-1,1]){if(s<0&&i%2)continue;const p=A.clone(),q=B.clone();p.z+=Z*s;q.z+=Z*s;if(s<0){p.y-=.38;q.y-=.22}seg(p,q,.05+r()*.10,(r()-.5)*1.6)}if(r()<.45){const p=A.clone();p.z+=Z;seg(p,W(p.x+(r()-.5)*.12,p.y-.45-r()*.35,p.z+.05),0,1.2,[0,1.6])}}
   const st=[-8.2,-5.0,-2.0,1.1,4.1,7.1,10.2].map((x,i)=>({x,z:10.6+Math.sin(i*2.1)*.5,y:hill(x,-(10.6+Math.sin(i*2.1)*.5))-.18,lx:(r()-.5)*.16,lz:(r()-.5)*.16}));lot('rail',st.map(p=>new T.Matrix4().compose(W(p.x,p.y,p.z),new T.Quaternion().setFromEuler(new T.Euler(p.lx,p.x,p.lz)),W(1,1.32,1))),grp,1.2,.5);
   for(let i=0;i<6;i++){const A=at(st[i],1.16),B=at(st[i+1],1.12);A.z+=.04;B.z+=.04;if(i==2){const g=(p,x,z)=>{const e=W(x,hill(x,-z)+.03,z);seg(p,e,.12,2.1,[0,.3])};g(A,st[2].x+.75,st[2].z+.9);g(B,st[3].x-.5,st[3].z+1.1);continue}seg(A,B,.10+r()*.08,(r()-.5)*2)}
   seg(W(.28,.75,.25),W(2.32,1.72,.25),.03,.25);seg(W(.28,1.70,.27),W(2.32,.68,.27),.05,-.3);seg(W(.28,1.22,.26),W(2.32,1.26,.26),.09,.5);
   const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P3),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));g.setAttribute('f',new T.BufferAttribute(new Float32Array(FR),1));g.setIndex(IX);
   const cv=document.createElement('canvas');cv.width=1024;cv.height=64;const q=cv.getContext('2d');q.fillStyle='#d8d5cc';q.fillRect(0,0,1024,64);q.fillStyle='#b01512';for(let i=-1;i<9;i++){q.beginPath();q.moveTo(i*128,64);q.lineTo(i*128+64,64);q.lineTo(i*128+104,0);q.lineTo(i*128+40,0);q.fill()}q.fillStyle='#d8d5cc';q.fillRect(330,6,364,52);q.fillStyle='#1a1614';q.textAlign='center';q.font='700 44px "Barlow Semi Condensed","Arial Narrow",sans-serif';q.fillText('SPERRGEBIET',512,48);for(let i=0;i<500;i++){q.fillStyle=`rgba(50,44,30,${r()*.16})`;q.fillRect(r()*1024,r()*64,2+r()*26,1+r()*3)}
   const tt=new T.CanvasTexture(cv);tt.colorSpace=T.SRGBColorSpace;tt.wrapS=T.RepeatWrapping;tt.anisotropy=4;const b=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:U({t:{value:tt}}),vertexShader:`in float f;out vec2 u;out vec3 wp;uniform float time;void main(){u=uv;vec3 p=position;float a=time*1.7+p.x*2.3;p.z+=f*(.035*sin(a)+.02*sin(a*2.7+uv.x*5.));p.y+=f*.012*sin(a*1.9+uv.x*3.);wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`precision highp float;in vec2 u;in vec3 wp;out vec4 o;uniform sampler2D t;${LIT}void main(){vec2 q=vec2(u.x/1.2,u.y);if(!gl_FrontFacing)q.x=-q.x;vec3 c=texture(t,q).rgb*.62;o=vec4(haze(c*uNight*.62+fl(wp,c),wp),1.);}`}));b.layers.set(1);b.frustumCulled=false;grp.add(b)}
  // the dead tree with the broken branch
  geo.snag=[[cyl(.10,.25,7.5),mat('trunkc')]];geo.stub=[[cyl(.012,.045,1),mat('trunkc')]];m.snag={h:7.5};m.stub={h:1};const[sx,sy]=SNAG,gy=hill(sx,sy)-.15,hy=gy+2.72,V=(x,y,z)=>new T.Vector3(x,y,z),lim=(p,d,l,w=1)=>new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(w,l,w));
  lot('snag',[lim(V(sx,gy,-sy),V(.03,1,.02),1)],grp,4,3.7);lot('stub',[lim(V(sx,hy-.06,-sy-.10),V(.02,.13,-1),.86,.95),lim(V(sx,gy+3.7,-sy),V(.8,.5,.3),1.3),lim(V(sx,gy+4.4,-sy),V(-.9,.35,-.2),1.7),lim(V(sx,hy+.36,-sy-.05),V(-.75,.12,-.32),1.0,.8),lim(V(sx,hy+.36,-sy-.05),V(.75,.12,-.32),1.0,.8),lim(V(sx,gy+5.2,-sy),V(.4,.5,-.8),1.2),lim(V(sx,gy+1.7,-sy),V(-.7,.25,.6),.8),lim(V(sx,gy+6.1,-sy),V(-.3,.7,.6),1.1)],grp,1.2,.5);snag=V(sx,hy,-sy-.42)}
 // ---- behind the fence it is grown shut; thin veils of ground mist drift over the whole wood
 {const hedge=(ks,n,s0,s1,z0,z1,g=grp)=>{const lists=ks.map(()=>[]);for(let c=0,t=0;c<n&&t<n*6;t++){const x=-13+r()*27,y=-(z0+(z1-z0)*r()**1.3);if(river(x,y)>-5||Math.abs(x-SNAG[0]-.2)<1.25&&y>-54.2)continue;const i=c++%ks.length,s=s0+(s1-s0)*r();E.set((r()-.5)*.22,r()*6.3,(r()-.5)*.22);M.compose(P.set(x,hill(x,y)-.06,y*-1),Q.setFromEuler(E),S.set(s*(.9+r()*.35),s*(.8+r()*.45),s*(.9+r()*.35)));lists[i].push(M.clone())}ks.forEach((k,i)=>lot(k,lists[i],g,Math.max(.6,m[k].h*1.1),m[k].h*.5))};
  hedge(['bush_0','bush_1','bush_2','bush_3'],half?150:210,.8,1.5,51.3,57.5);hedge(['netd_0','netd_1'],half?130:190,1.0,1.9,51.1,55.5);hedge(['fern_1','fern_2'],half?90:140,1.0,1.9,51.2,56);hedge(['sps_l','spy_l'],13,.35,.62,52.2,57);
  const N=18,q=new T.InstancedBufferGeometry;q.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));q.setIndex([0,1,2,0,2,3]);const a=new Float32Array(N*4);for(let i=0;i<N;i++){const z=9+63*Math.sqrt((i+.5)/N),x=-9+(river(20,-z)<-6?34:19)*((i*.618)%1);a.set([x,hill(x,-z)+.45+r()*.6,z,5.5+r()*4],i*4)}q.setAttribute('ip',new T.InstancedBufferAttribute(a,4));q.instanceCount=N;
  const w=new T.Mesh(q,new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U({}),vertexShader:`in vec4 ip;out vec2 u;out float k,d;uniform float time;void main(){u=position.xy;k=fract(ip.w*17.3+ip.x);vec3 w=ip.xyz+vec3(sin(time*.05+k*6.3)*2.6,sin(time*.09+k*9.)*.15,0.);vec4 v=viewMatrix*vec4(w,1.);v.xy+=position.xy*vec2(ip.w,ip.w*.16);d=-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:`precision highp float;in vec2 u;in float k,d;out vec4 o;uniform float time;${LIT}float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 q=u*vec2(2.4,1.1)+k*40.;q.x+=time*.045;float f=n(q)*.55+n(q*2.1+time*.03)*.3+n(q*4.7)*.15;float r=length(u*vec2(1.,1.05));float a=smoothstep(1.,.25,r)*smoothstep(.22,.72,f+.28*(1.-r))*.07*smoothstep(4.,16.,d);if(a<.003)discard;o=vec4(uFog*(1.36+.10*f),a);}`}));w.frustumCulled=false;w.layers.set(1);w.renderOrder=3;grp.add(w)}
 await dschungel({TX,m,geo,mat,lot,half,grp:low});
 // ---- the river: dark, fast, too wide to jump
 const riv=(()=>{const C=[];for(let y=-74;y<-30;y+=1)C.push([15,y,0,1]);for(let i=0;i<=18;i++){const a=Math.PI-i/18*Math.PI/2;C.push([27+12*Math.cos(a),-30+12*Math.sin(a),Math.sin(a),-Math.cos(a)])}for(let x=28;x<74;x+=1)C.push([x,-18,1,0]);
  const n=43,p=[],d=[],f=[],ix=[];let s=0;C.forEach(([x,y,tx,ty],i)=>{if(i)s+=Math.hypot(x-C[i-1][0],y-C[i-1][1]);for(let j=0;j<n;j++){const w=(j/(n-1)-.5)*17,X=x+ty*w,Y=y-tx*w;p.push(X,WATER,-Y);d.push(WATER-hill(X,Y),s,w);f.push(tx,-ty);if(i&&j){const o=i*n+j;ix.push(o,o-1,o-n,o-1,o-n-1,o-n)}}});
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('q',new T.BufferAttribute(new Float32Array(d),3));g.setAttribute('f',new T.BufferAttribute(new Float32Array(f),2));g.setIndex(ix);
  const w=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U({sk:{value:sky},uRp:G.uRp={value:Array.from({length:6},()=>new T.Vector4)}}),vertexShader:`in vec3 q;in vec2 f;out vec3 k,wp;out vec2 fl_;void main(){k=q;fl_=f;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;in vec3 k,wp;in vec2 fl_;out vec4 o;uniform sampler2D sk;uniform float time;uniform vec4 uRp[6];${LIT}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float H(vec2 p){return n(p*vec2(.9,1.7))*.20+n(p*vec2(2.7,5.3)+7.)*.20+n(p*vec2(7.1,12.)+3.)*.13;}
// duckweed and small leaves: loose clusters that drift with the water
float pads(vec2 p,float s,float c){vec2 q=p*s,i=floor(q),f=fract(q)-.5;float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float r=h(i+g+s);if(r>c)continue;vec2 d=f-g-(vec2(h(i+g+3.1),h(i+g+8.7))-.5)*.7;float a=r*37.;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;m=max(m,smoothstep(.42,.34,length(d*vec2(1.,1.7))));}return m;}
void main(){if(k.x<.0)discard;float dist=length(cameraPosition-wp),sp=smoothstep(.1,.9,k.x);vec2 p=vec2(k.y-time*.34,k.z+.35*sin(k.y*.4)),p2=vec2(k.y-time*.16+9.,k.z);float e=.05;float a=H(p)+.6*H(p2*1.3),gx=(H(p+vec2(e,0))+.6*H((p2+vec2(e,0))*1.3)-a)/e,gy=(H(p+vec2(0,e))+.6*H((p2+vec2(0,e))*1.3)-a)/e;
 float am=(.018+.050*sp)/(1.+dist*.05);vec2 s=vec2(fl_.y,-fl_.x),g=(fl_*gx+s*gy)*am;
 // rings around legs
 float fo=0.;for(int i=0;i<6;i++){vec4 R=uRp[i];if(R.w<=0.)continue;vec2 d=wp.xz-R.xy;float l=length(d)+1e-3,f=R.z*1.15,w=exp(-(l-f)*(l-f)*6.76)*R.w*exp(-R.z*.8)/(1.+l*.5);g+=d/l*cos((l-f)*17.)*w*.34;fo+=w*smoothstep(.6,1.,n(wp.xz*17.+R.xy))*smoothstep(.5,.0,R.z);}
 vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-wp),R=reflect(-V,N);R.y=abs(R.y);
 float nv=max(dot(N,V),0.),F=.025+.975*pow(1.-nv,5.);vec2 u=vec2(atan(R.z,R.x)/6.2831853+.5,asin(clamp(R.y,-1.,1.))/3.14159265+.5);vec3 c=textureLod(sk,u,2.).rgb;c=c*c*4.*uNight;
 // the trees on the banks stand in the reflection
 float ax=abs(atan(R.z,R.x)),tl=.24+.26*n(vec2(ax*7.,1.))+.20*n(vec2(ax*31.,4.))+.07*n(vec2(ax*110.,R.y*30.));float tr=smoothstep(tl-.13,tl+.15,R.y);c=mix(uNight*mix(vec3(.018,.021,.012),vec3(.038,.044,.023),n(vec2(ax*60.,R.y*24.))),c*1.15,tr);
 float bd=n(wp.xz*1.7)*.6+n(wp.xz*5.3)*.4;vec3 bed=mix(vec3(.048,.042,.022),vec3(.022,.034,.012),bd),deep=vec3(.014,.015,.009);float ab=exp(-k.x*(2.6/max(nv,.25)));vec3 b=uNight*mix(deep,bed*.8,ab)*.8;
 vec3 w=mix(b,c,clamp(F*1.25,0.,1.));
 vec2 q=wp.xz+fl_*-time*.05;float cl=n(q*.33)*.55+n(q*1.05+4.)*.45,cv=smoothstep(.64,.92,cl+.24*exp(-k.x*3.));float pd=max(pads(q,11.,cv*.85),max(pads(q+7.,5.5,cv*.34),pads(q+3.,23.,cv*.95)*step(dist,14.)));pd*=smoothstep(.02,.07,k.x);
 vec3 pc=mix(vec3(.026,.036,.012),vec3(.066,.068,.026),n(q*9.))*(.7+.6*n(q*31.));w=mix(w,uNight*pc*.85+c*.05,pd*.92);w+=uNight*vec3(.42)*fo;
 vec3 L=uFlP-wp;float d=length(L);L/=d;float an=acos(clamp(dot(-L,uFlD),-1.,1.)),I=exp(-an*an/.0072)+exp(-an*an/.075)*.2;w+=uFlC*I/(d*d+.12)*(pow(max(dot(N,normalize(L+V)),0.),240.)*3.+.012+pd*pc*.3);
 float al=smoothstep(.0,.05,k.x)*mix(.50,1.,smoothstep(.02,.40,k.x));al=mix(al,1.,clamp(F*1.2,0.,1.)*smoothstep(.0,.05,k.x));al=max(al,pd);o=vec4(haze(w,wp),al);}`}));w.layers.set(1);w.renderOrder=5;w.frustumCulled=false;scn.add(w);return w})();
 const F=new T.Frustum,PM=new T.Matrix4;return{geo,TX,kind:m=>{const t=m.uniforms?.t?.value;return Object.keys(TX).find(k=>TX[k]==t)},grp,low,bill,lots,riv,snag,mead,cullAll(){for(const l of lots){l.im.array.set(l.src);l.L.forEach(o=>{o.count=l.n;o.visible=true});l.im.needsUpdate=true}},show(v){grp.visible=low.visible=bill.visible=riv.visible=mead.g.visible=v},
  // pick what the given camera can see
  cull(cam,far=1e9,p,lowk=1){if(!grp.visible)return;if(!p){F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));p=F.planes.slice(0,4).map(q=>[q.normal.x,q.normal.y,q.normal.z,q.constant])}const c=cam.position;if(SEE.v==1)mead.cull(c,p,far);mead.g.visible=riv.visible=SEE.v==1;for(const l of lots){const z=l.zone,on=z=='v'?SEE.v==1||SEE.v&&l.g!==low:z=='b'?SEE.h||SEE.y:SEE[z];if(!on){l.L.forEach(o=>{o.count=0;o.visible=false});continue}const s=l.sp,a=l.im.array,fr=l.g===low?Math.min(far,34*lowk):far;let n=0;for(let i=0;i<l.n;i++){const j=i*4,x=s[j],y=s[j+1],z=s[j+2],r=s[j+3];let ok=(x-c.x)**2+(z-c.z)**2<fr*fr&&(SEE.v==1||z<-.2||z<15&&r>3.5);for(let k=0;ok&&k<4;k++){const q=p[k];if(q[0]*x+q[1]*y+q[2]*z+q[3]<-Math.min(r,l.wd[i]+Math.abs(q[1])*r))ok=false}if(ok&&p.inn&&p.inn.every(q=>q[0]*x+q[1]*y+q[2]*z+q[3]>r))ok=false;if(ok){const o=i*16,d=n*16;for(let k=0;k<16;k++)a[d+k]=l.src[o+k];if(fr<99){const e=(x-c.x)**2+(z-c.z)**2,v=.74+.18*((i*.618)%1);if(e>fr*fr*v*v){const g=Math.max(.02,(1-Math.sqrt(e)/fr)/(1-v));for(let k=0;k<12;k++)if(k%4<3)a[d+k]*=g}}n++}}l.L.forEach(o=>{o.count=n;o.visible=n>0});if(n)l.im.needsUpdate=true}}}}
