// Trees and bushes. tools/wald.py grows a few plants limb by limb; here every single one is turned, bent, thinned out, aged and lit on its own.
import * as T from './three.module.min.js';import{pathX,pathE,hill,river,xleft,FZ,WALLCLIP}from'./world.js';
const fr=v=>v-Math.floor(v),hs=(x,y,k)=>fr(Math.sin(x*12.9898+y*78.233+k*37.719)*43758.5453);
export async function baum({G,U,tx,TX,half,WIND,LIT,geo,m}){
 const B=await(await fetch('for/trees.bin')).arrayBuffer(),jl=new Uint32Array(B,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,jl))),o=4+jl;
 await Promise.all([tx('twig',2048),tx('bark',1024),tx('trunka',768),tx('trunkb2',768),tx('trunkc',768)]);TX.trunkb=TX.trunkb2;for(const k of['bark','trunka','trunkb','trunkc'])TX[k].anisotropy=8;
 const VS=`in vec2 auv;in vec4 bd,kd;out vec2 u;out vec3 wp;centroid out vec3 wn;centroid out vec4 a;centroid out vec4 tv;uniform float uFt;uniform vec4 sp;${WIND}
float h1(float n){return fract(sin(n)*43758.5453);}
void main(){mat4 I=instanceMatrix;vec2 pt=vec2(I[0].w,I[1].w);I[0].w=I[1].w=I[2].w=0.;float sd=h1(dot(I[3].xz,vec2(12.9898,78.233)))*97.+1.,K=floor(kd.x*8.+.5),sc=length(I[1].xyz),ya=bd.y*32.,L=bd.z*8.,t=bd.w,hide=0.,ct=1e3;
 vec3 q=position,n=normal;vec4 h=fract(sin(vec4(1.,2.3,3.7,5.1)*(sd+bd.x*61.7))*43758.5453);bool lb=K>.5&&K<2.5||K>3.5&&sp.w>.5;
 if(sp.w>.5)ct=sp.x*mix(.40,1.05,h1(sd+3.)); // dead ones have lost their top
 if(lb){float R=(h.x-.5)*.85,c=cos(R),s=sin(R);mat2 Q=mat2(c,s,-s,c);q.xz=Q*q.xz;n.xz=Q*n.xz;vec2 d=(mat3(I)*vec3(q.x,0.,q.z)).xz;float r=length(d);d/=max(r,1e-4);
  float l=mix(.72,1.12,h.y)*(1.+.24*dot(d,sin(sd*vec2(3.1,5.7)))),up=ya*sc;
  // nothing hangs into the face of someone on the path: limbs on that side stay short
  float re=L*l*sc*max(dot(d,vec2(cos(pt.y),sin(pt.y))),0.);if(pt.x>0.)l*=mix(1.,min(1.,max(pt.x-.95,.15)/max(re,.01)),smoothstep(3.4,2.5,up));
  q.xz*=l;q.y=ya+(q.y-ya)*mix(1.,l,.6)+(h.z-.45)*.30*t*L*l;
  float cb=sp.y+sp.z*(h1(sd+7.)*1.15+.35*(h.w-.5));if(K<1.5&&ya<cb||K>1.5&&K<2.5&&ya>cb+1.2||h1(sd*1.3+bd.x*91.)<.03+.26*pow(h1(sd+11.),2.)*step(K,1.5)||l<.30||ya>ct)hide=1.;}
 else if(K<.5&&q.y>ct){float b=floor(atan(q.z,q.x)*2.2);q.y=ct+(.10+.55*h1(sd+b*1.7))*step(.003,length(q.xz)-.012);}
 // trunks are never straight
 float yb=lb?ya:max(q.y,0.),ys=yb*sc;vec4 w=modelMatrix*I*vec4(q,1.);float am=min(sp.x*.004,.075);
 w.xz+=(vec2(sin(yb*.42+sd),cos(yb*.36+sd*1.7))-vec2(sin(sd),cos(sd*1.7)))*am*smoothstep(0.,3.,yb)+sin(sd*vec2(1.9,4.3))*ys*ys*.0011;
 // wind: the trunk swings slowly, limbs nod, shoots shiver, every tree in its own time
 float g=gust(w.xz);
#ifdef BUSH
 float hh=max(q.y,0.)*sc;w.xz+=(vec2(.20,.08)*g+vec2(sin(time*1.9+sd+bd.x*6.),cos(time*1.6+sd*1.3+bd.x*9.))*(.012+.045*g))*hh;vec2 wk=wake(w.xz,.75)*min(hh*2.2,1.);w.xz+=wk;w.y-=min(dot(wk,wk)*1.1,hh*.6);
#else
 float gt=gust(I[3].xz);w.xz+=(vec2(.93,.36)*(.0004+.0011*gt)+vec2(sin(time*(.62+.3*h1(sd+1.))+sd),cos(time*(.51+.25*h1(sd+2.))+sd*2.1))*(.00025+.0005*gt))*ys*ys*step(sp.w,.5);
 float ar=t*t*min(L,3.)*step(.5,K);w.y+=sin(time*(1.1+.8*h.x)+h.y*6.28)*ar*(.010+.038*g);w.xz+=(vec2(.93,.36)*g*.05+vec2(sin(time*(1.3+h.z)+h.w*6.28),cos(time*(1.1+h.x)+h.z*6.28))*(.006+.022*g))*ar;
#endif
#ifdef LEAF
 w.xyz+=vec3(sin(time*5.1+kd.y*41.+w.x*3.),sin(time*6.3+kd.y*57.),cos(time*4.6+kd.y*33.+w.z*3.))*kd.w*(.0025+.0085*g);
#ifndef BUSH
 float ph=smoothstep(2.7,1.5,w.y-uFt)*smoothstep(-.3,.2,w.y-uFt);if(ph>0.){vec2 k=wake(w.xz,.85)*ph*step(.5,K);w.xz+=k;w.y-=dot(k,k)*.55;}
#endif
#endif
 u=auv;wn=normalize(mat3(I)*n);a=vec4(kd.z,h1(sd+17.),h.w,kd.y);tv=vec4(max(q.y,0.)*sc,t,K,h1(sd+23.));wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;if(hide>.5)gl_Position=vec4(2.,2.,2.,1.);}`;
 // needles keep their share of the picture however small they get
 const CUT=`vec2 e=u*2048.;float ld=.5*log2(max(max(dot(dFdx(e),dFdx(e)),dot(dFdy(e),dFdy(e))),1.)),ca=c.a*(1.+min(ld,5.)*.03),al=clamp((ca-.48)/max(fwidth(ca),.02)+.5,0.,1.);al=mix(al,smoothstep(.10,.62,c.a),smoothstep(.6,2.4,ld)*.92);`;
 const DP=`precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;void main(){
#ifdef LEAF
if(texture(t,u).a<.40)discard;
#endif
o=vec4(1.);}`;
 const FS=`precision highp float;in vec2 u;in vec3 wp;centroid in vec3 wn;centroid in vec4 a;centroid in vec4 tv;out vec4 o;uniform sampler2D t;uniform vec4 tn,sp;uniform vec2 sk;${LIT}
float hb(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+1.),f.x),f.y);}
void main(){vec3 n=normalize(wn),D=normalize(wp-cameraPosition);float cd=length(wp-cameraPosition);${WALLCLIP}
#ifdef LEAF
 vec4 c=texture(t,u);${CUT}al*=smoothstep(.30,.80,cd);if(al<.06+.02*ign())discard;
 float l=dot(c.rgb,vec3(.3,.55,.15)),gr=smoothstep(-.10,.16,(c.g-c.r)/max(l,.004));
 vec3 k=mix(vec3(l),c.rgb,.86);vec3 nd=k*tn.rgb*mix(vec3(.86,.95,1.12),vec3(1.16,1.02,.80),a.y);nd*=.74+.52*fract(a.z*7.3+a.w*3.1);
 float dry=clamp(smoothstep(.80,1.,fract(a.z*3.7+a.y))*.75+smoothstep(.88,1.,tv.w)*.6-tv.y*.25,0.,1.);nd=mix(nd,l*vec3(1.55,1.02,.52),dry);
 k=mix(mix(vec3(l),c.rgb,.7)*vec3(1.05,1.,.92),nd,gr);
 k*=mix(.72,1.16,smoothstep(.02,.13,l));float A=.14+.86*(a.x*a.x*.45+a.x*.55),f=max(dot(n,uSunD),0.),b=pow(max(dot(D,uSunD),0.),5.),s=sunS(wp+n*.03);
 vec3 L=(skyE(wp,n)+uNight*gSv.w*vec3(.30,.34,.16)*gr*(1.-.6*abs(n.y)))*A*1.3;vec3 r=k*L+uNight*(gSv.w+gSv.y)*vec3(.0070,.0080,.0082)*A*(.35+.65*n.y);
 r+=uSunC*s*(k*(.16+.84*f)*(.40+.60*a.x)+k*vec3(1.25,1.15,.45)*gr*tn.a*(.10+1.5*b)+vec3(.010)*pow(max(dot(reflect(D,n),uSunD),0.),6.));
 o=vec4(haze(r+fl(wp,k),wp),al);
#else
 vec2 uv=u*32.;vec4 c=texture(t,uv);vec3 k=c.rgb;
 // relief from the height of the bark
 float rl=smoothstep(8.,2.5,cd)*(1.-.6*sk.y);if(rl>0.){vec3 px=dFdx(wp),py=dFdy(wp);float hx=texture(t,uv+dFdx(uv)).a-c.a,hy=texture(t,uv+dFdy(uv)).a-c.a;vec3 r1=cross(py,n),r2=cross(n,px);float de=dot(px,r1);n=normalize(abs(de)*n-sign(de)*(hx*r1+hy*r2)*.030*rl+n*1e-9);}
 vec2 u2=uv*vec2(3.7,3.1)+.37,gx=dFdx(u2),gy=dFdy(u2);float r2=smoothstep(3.2,.9,cd)*(1.-.7*sk.y);if(r2>0.){float d0=textureGrad(t,u2,gx,gy).a,hx=textureGrad(t,u2+gx,gx,gy).a-d0,hy=textureGrad(t,u2+gy,gx,gy).a-d0;vec3 px=dFdx(wp),py=dFdy(wp),r1=cross(py,n),rb=cross(n,px);float de=dot(px,r1);n=normalize(abs(de)*n-sign(de)*(hx*r1+hy*rb)*.0065*r2+n*1e-9);k*=mix(1.,.62+.62*d0,r2*(1.-sk.y));}
 float y=tv.x,q1=vb(vec2(uv.x*7.,uv.y*4.)+a.y*50.),q2=vb(uv*vec2(23.,17.)+9.),tk=step(tv.z,.5);k*=mix(.42,1.16,smoothstep(.08,.72,c.a))*tn.rgb*mix(.74,1.16,a.y);k*=.80+.40*vb(vec2(uv.x*2.3+a.y*31.,uv.y*.55));
 // old pines are fox red up in the light, birches black and cracked at the foot
 k=mix(k,k*vec3(1.75,1.10,.62)*1.15,sk.x*smoothstep(4.5,10.,y+2.*q1));k=mix(k,vec3(.040,.034,.028)*(.5+1.2*c.a),sk.y*tk*smoothstep(1.9,.3,y+1.9*q1+.6*q2-.9)*(.65+.35*q2));
 // green film and moss: at the foot, on the side the sun never reaches, first in the cracks
 float sh=dot(normalize(wn.xz+1e-4),-normalize(uSunD.xz)),mo=tk*smoothstep(.52,.80,exp(-y*1.15)*.62+.30*sh*exp(-y*.22)+.42*q1+.22*q2-.26*c.a+(a.y-.5)*.22);k=mix(k,k*vec3(.80,.98,.62),clamp(.5*sh+.35,0.,1.)*.6*tn.a);k=mix(k,mix(vec3(.022,.034,.007),vec3(.058,.076,.016),q2*.7+.3*c.a),mo*.88);
 // lichen, higher up and on dead limbs; a run of resin here and there
 float li=smoothstep(.70,.86,vb(uv*vec2(9.,8.)+31.)*.62+q2*.42+.10*(1.-tk))*smoothstep(.3,1.4,y);k=mix(k,vec3(.155,.170,.125)*(.7+.6*q2),li*.55);float rs=tk*tn.a*smoothstep(.80,.96,vb(vec2(uv.x*15.+a.y*9.+1.1*q1+.35*q2,uv.y*.7)))*smoothstep(.5,.8,q1)*(.35+.65*q2);k=mix(k,vec3(.19,.16,.105),rs*.5);
 // earth and needles have been thrown up against the foot
 float ea=tk*smoothstep(.34,.0,y-.16*q1);k=mix(k,vec3(.034,.025,.015)*(.6+.9*q2),ea*.85);
 float A=mix(1.,a.x,.6)*mix(.45,1.,smoothstep(-.05,.55,y));if(!gl_FrontFacing)n=-n;
 vec3 L=skyE(wp,n)*A*1.05;o=vec4(haze(k*L+uSunC*sunS(wp+n*.05)*(k*max(dot(n,uSunD),0.)*1.12+vec3(.20)*rs*pow(max(dot(reflect(D,n),uSunD),0.),30.))+fl(wp,k),wp),1.);
#endif
}`;
 // tint, light through the leaf | height, lowest green limb, how far it can move up, dead
 const SP={spa:[[.64,.77,.98,.20],[18.5,6.7,4.6,0]],spb:[[.68,.80,.95,.22],[13.5,3.0,3.8,0]],spy:[[.72,.84,.90,.26],[7.6,.35,1.6,0]],sps:[[.74,.86,.86,.28],[4.4,.2,.5,0]],pin:[[.80,.92,1.0,.20],[16.5,9.6,2.0,0]],bir:[[.74,.80,.95,.38],[11.5,2.9,2.4,0]],ded:[[1,1,1,0],[13,0,0,1]],bu_a:[[.62,.72,.90,.32],[1.7,0,0,0]],bu_b:[[.70,.74,.85,.32],[1.3,0,0,0]],bu_c:[[.68,.80,.90,.14],[1.5,0,0,0]],bu_d:[[.76,.84,.86,.16],[.8,0,0,0]],bu_e:[[.9,.9,.9,0],[1.2,0,0,0]]};
 const WD={bark:[.56,.62,.70,1],trunka:[.74,.76,.78,.7],trunkb:[.92,.94,.95,.35],trunkc:[.95,1,1.04,.25]},M={};
 const mat=(k,p)=>{const s=SP[k],bu=k.startsWith('bu'),id=k+p.f;if(M[id])return M[id];const mk=d=>new T.ShaderMaterial({glslVersion:T.GLSL3,side:p.f?T.DoubleSide:T.FrontSide,alphaToCoverage:!!p.f&&!d,uniforms:U({t:{value:TX[p.tex]},tn:{value:new T.Vector4(...(p.f?s[0]:WD[p.tex]))},sp:{value:new T.Vector4(...s[1])},sk:{value:new T.Vector2(+(p.tex=='trunka'),+(p.tex=='trunkb'))}}),defines:{...(p.f?{LEAF:1}:{}),...(bu?{BUSH:1}:{})},vertexShader:VS,fragmentShader:d?DP:FS});const a=M[id]=mk(0);a.dp=mk(1);return a};
 const A=(C,p,n,k,q)=>new T.BufferAttribute(new C(B,o+p,n*k),k,q);
 for(const k in J){m[k]={h:J[k].h};geo[k]=J[k].parts.map(p=>{const g=new T.BufferGeometry;g.setAttribute('position',A(Float32Array,p.p,p.n,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(B,o+p.nr,p.n*4),4),3,0,true));g.setAttribute('auv',A(Uint16Array,p.uv,p.n,2,true));g.setAttribute('bd',A(Uint8Array,p.b,p.n,4,true));g.setAttribute('kd',A(Uint8Array,p.k,p.n,4,true));g.setIndex(A(p.w==2?Uint16Array:Uint32Array,p.ix,p.i,1));return[g,mat(k.startsWith('bu')?k:k.slice(0,3),p)]})}
}
// which kind grows where: old spruces and pines, thickets of young ones, birches where it is damp, a few that the beetle has killed
const MIX=[['spa',.80,'pin',1],['spa',.42,'spb',.84,'pin',1],['pin',.38,'spb',.62,'spa',.74,'ded',.92,'bir',1],['spy',.62,'spb',.80,'bir',1],['spy',.60,'spb',.78,'bir',1],['sps',.52,'spy',.80,'bir',.94,'ded',1]];
export function plant({tr,lot,m,grp,half}){const L={},E=new T.Euler,Q=new T.Quaternion,md=half?4.4:6;
 for(const t of tr){const y=-t.z,h=k=>hs(t.x,y,k),X=MIX[t.k],v=h(1)*(river(t.x,y)>-9?1.12:1);let sp=X[X.length-2];for(let i=1;i<X.length;i+=2)if(v<X[i]){sp=X[i-1];break}
  const s=t.s*(.80+.42*h(2)),le=(h(3)<.10?.11:.03)*(sp=='ded'?1.6:sp=='bir'?1.5:1)*h(4),la=h(5)*6.3,px=[pathX(y),pathE(y)].reduce((a,b)=>Math.abs(a-t.x)<Math.abs(b-t.x)?a:b);
  E.set(Math.cos(la)*le,t.a,Math.sin(la)*le,'XZY');const M=new T.Matrix4().compose(new T.Vector3(t.x,t.y,t.z),Q.setFromEuler(E),new T.Vector3(s*(.92+.18*h(6)),s,s*(.92+.18*h(7))));M.elements[3]=t.d;M.elements[7]=px>t.x?0:Math.PI;(L[sp+(t.d<md?'_m':t.d<15?'_l':'_x')]??=[]).push(M)}
 for(const k in L)lot(k,L[k],grp,m[k].h*.64,m[k].h*.5)}
