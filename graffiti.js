// Paint on the walls, laid over years by many hands: big pieces low on the free walls, names and doodles beside and across them. Every place is drawn from a fixed row of numbers, so the walls look the same each time.
import * as T from './three.module.min.js';
// The paint does not lie on the wall as a picture: it colours the wall that is already drawn, twice the product of the two. So joints, cracks, bumps, dirt and every lamp stay those of the wall.
export const paint=(t,c)=>new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{t:{value:t},k:{value:new T.Vector4(...c)}},
 vertexShader:'in vec2 auv;out vec2 u;out vec3 p;void main(){u=auv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`precision highp float;in vec2 u;in vec3 p;out vec4 o;uniform sampler2D t;uniform vec4 k;float h(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
 void main(){vec4 c=texture(t,u);if(c.a<.01)discard;float a=c.a*k.a*(.74+.36*n(p*7.));a*=mix(1.,smoothstep(.10,.42,n(p*85.)),.12);vec3 r=clamp(c.rgb*k.rgb/.34,.045,1.9);o=vec4(mix(vec3(1.),r,min(a,1.))*.5,1.);}`});
export function graffiti(W,D,J,B){
 for(const[n,f,c]of[['gfa','graffi_a',[1.,1.,1.,.97]],['gfk','graffi_b',[1.,1.,1.,.92]]])D.mats[n]={c:[.5,.5,.5],m:1,file:f,decal:c};
 let sd=77;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
 let lift=0;
 // ax: the axis the wall stands across, c its place, s the side it is seen from, a..b its run, z0..z1 usable height
 const wall=(r,ax,c,s,a,b,z0,z1,big,small,o={})=>{const off=o.off||.011,holes=[],fl=r=='X'?0:D.rm[r][4];
  for(const q of D.ops){if(q.ax==ax&&Math.min(Math.abs(q.at[0]-c),Math.abs(q.at[1]-c))<.45&&(r=='X'||Math.abs((q.z||0)-fl)<3||!q.z))holes.push([q.r[0]-.12,q.r[1]+.12,0,(q.z||0)+q.h+.1])}
  const side=ax=='x'?(s>0?'W':'E'):(s>0?'S':'N');for(const w of D.wi)if(w[0]==(o.wi||r)&&(w[1]==side||r=='X'))holes.push([w[2]-.1,w[3]+.1,w[4]-.1,w[5]+.12]);
  for(const d of D.dyn)if(d.kind!='prop'&&d.hinge&&Math.abs((ax=='x'?d.c[0]:d.c[1])-c)<.4){const u=ax=='x'?d.c[1]:d.c[0];holes.push([u-.7,u+.7,0,2.3])}
  for(const h of o.holes||[])holes.push(h);
  const bigs=[],put=(m,uv,u,z,w,h,rot)=>{lift=(lift+1)%9;const e=c+s*(off+lift*.0009),C=Math.cos(rot),S=Math.sin(rot),dir=ax=='x'?s:-s,ps=[],nr=[],P=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const[i,j]of P){const x=(i*w*C-j*h*S)/2,y=(i*w*S+j*h*C)/2,q=u+x*dir;ax=='x'?ps.push(e,fl+z+y,-q):ps.push(q,fl+z+y,-e);ax=='x'?nr.push(s,0,0):nr.push(0,0,-s)}W.quad(r,m,ps,nr,[uv[0],1-uv[3],uv[2],1-uv[3],uv[2],1-uv[1],uv[0],1-uv[1]])};
  const free=(u,z,w,h,g=0)=>u-w/2>a&&u+w/2<b&&z-h/2>z0-.05&&z+h/2<z1&&!holes.some(q=>u+w/2>q[0]-g&&u-w/2<q[1]+g&&z+h/2>q[2]&&z-h/2<q[3]);
  // [name, width in metres, place along the wall, height of its lower edge] ; no place given: the first free one
  for(const[n,w,at,lo]of big){const q=B[n],h=w/q[4];for(let i=0;i<60;i++){const u=at!=null&&!i?at:a+w/2+R()*(b-a-w),z=(lo??(z0+.15+R()*Math.min(.5,Math.max(0,z1-z0-h-.2))))+h/2;if(!free(u,z,w*.9,h*.8)||bigs.some(q=>Math.abs(q[0]-u)<(q[1]+w)*.55))continue;bigs.push([u,w]);put('gfa',q,u,z,w,h,(R()-.5)*.03);break}}
  const S_=bigs.map(q=>[q[0],1.2,q[1],2]);for(const n of small){const q=J[n],k=(o.k||1)*(.75+R()*.65),w=q[4]*k,h=q[5]*k;for(let t=0;t<14;t++){const u=a+w/2+R()*(b-a-w),z=Math.min(z1-h/2-.02,Math.max(z0+h/2,.55+R()**.8*1.5+(o.up||0)*R()));if(!free(u,z,w,h))continue;const hit=S_.some(p=>Math.abs(p[0]-u)<(p[2]+w)*.44&&Math.abs(p[1]-z)<(p[3]+h)*.42);if(hit&&t<11)continue;S_.push([u,z,w,h]);put('gfk',q,u,z,w,h,(R()-.5)*.22);break}}};
 // k: which wall of the room, 0 west 1 east 2 south 3 north
 const rm=(r,k,big,small,o)=>{const q=D.rm[r],[ax,c,s,a,b]=[['x',q[0],1,q[1],q[3]],['x',q[2],-1,q[1],q[3]],['y',q[1],1,q[0],q[2]],['y',q[3],-1,q[0],q[2]]][k];wall(r,ax,c,s,(o?.a??a)+.1,(o?.b??b)-.1,o?.z0??.15,Math.min(q[5]-.1,o?.z1||2.7),big,small,o)};
 // big ones only where a wall was too empty for somebody, the small stuff of years in between
 rm('B',1,[['reko',.95,null,.95]],['187','herz2']);rm('B',3,[],['smiley2','fuck','06/21']);rm('B',0,[],['lol','krakel1']);
 rm('C',0,[['miro',1.05,7.7,1.2]],['Tom war hier','1312','pfeil2']);rm('C',1,[['tom3',1.35,null,1.2]],['Keno','187','krone2']);rm('R',0,[],['Sner','06/21']);rm('G',0,[],['yo','Daz']);rm('O',1,[],['Neko','test']);
 rm('U',2,[['zim2',1.1,null,1.1]],['haha']);rm('U',3,[],['2006','stern','krakel4','Mone']);
 rm('A',1,[['zimba',3.4,30,.45]],['mus','1312','wtf'],{z1:3.6,a:24,b:44});rm('A',0,[['krom',3.9,34,.35]],['4ever','SOK','maenner','187'],{z1:4,a:24,b:44});
 rm('Q',1,[['wand',7.6,41.5,-.01]],['Tase','crew'],{z1:4.6,a:26,b:52,z0:-.1});rm('Q',0,[['rome',2.6,30,.6]],['krone','1312','Skope'],{a:26,b:36});rm('Q',2,[],['hahaha','Kets','wuerfel']);
 rm('K',0,[['zonk',2.5,15.6,.55]],['no way','R.I.P.'],{a:9,b:24});rm('K',1,[],['Tox','187','krakel5','Oi!'],{a:2,b:24});rm('H',2,[['tase',1.6,21.6,.95]],['nice']);rm('H',3,[],['Tom3er','bruh']);rm('M',1,[],['pfeil','schaedel2']);rm('M',2,[],['2fast','Zonk'])}
