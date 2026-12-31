// World shader: path-traced directional lightmap + box-projected probe reflections + one shadowed flashlight with bounce.
// One haze for the whole site: thin everywhere, lying low, slightly uneven, and very slowly thicker towards the deep wood behind the fence.
// hzD: how much thicker at depth z, averaged along the ray from its antiderivative, so there is no border anywhere.
export const MIST=`float hzA(float z){float k=(z-64.)*.090;return k>30.?k:log(1.+exp(k));}
float hzD(float a,float b){float d=b-a;if(abs(d)<.5){a=.5*(a+b)-.25;d=.5;}return (hzA(a+d)-hzA(a))/(d*.090);}
float hzH(float y0,float dy,float k){float a=clamp(dy*k,-6.,6.);return exp(-max(y0+.6,0.)*k)*(abs(a)<.01?1.-.5*a:(1.-exp(-a))/a);}
vec3 hzC(vec3 v){return uFog*(1.40+.20*clamp(v.y,-.4,1.));}
float hzT(vec3 p){vec3 r=p-cameraPosition;float d=length(r),w=hzD(cameraPosition.z,p.z),n=1.+.26*sin(p.x*.13+1.7*sin(p.z*.083))+.20*sin(p.z*.19-p.x*.071+2.*sin(p.x*.047));
 float t=hzH(cameraPosition.y,r.y,.075)*(.0040+.0450*w)+hzH(cameraPosition.y,r.y,.42)*(.0036+.0720*w)*n;return exp(-d*d/(d+6.)*t);}
vec3 air(vec3 c,vec3 p){return mix(hzC(normalize(p-cameraPosition+vec3(0.,1e-5,0.))),c,hzT(p));}
// the sky seen through it: the way through the low layer gets long towards the horizon
vec3 bank(vec3 c,vec3 v){return air(c,cameraPosition+v*(34./(max(v.y,0.)+.085)));}
vec3 mist(vec3 c,vec3 p){return uFk<=0.?c:air(c,p);}`;
// One low sun behind the right wing of the building. Its shadow map (himmel.js) holds every tree, twig and wall: the whole site on the left, sharp and close around the wearer on the right.
// uSunN: middle and scale of the close map, w is the time. sunF looks only at the wide one.
export const SUNV=`uniform highp sampler2DShadow tSun;uniform mat4 uSunM;uniform vec3 uSunC,uSunD;uniform vec4 uSunN;
float sunF(vec3 p){vec3 q=(uSunM*vec4(p,1.)).xyz;if(q.x<=.002||q.y<=.002||q.x>=.998||q.y>=.998||q.z>=1.)return .45;return textureLod(tSun,vec3(q.x*.5,q.y,q.z-.0006),0.);}
float sun1(vec3 p){vec3 q=(uSunM*vec4(p,1.)).xyz;vec2 n=(q.xy-uSunN.xy)*uSunN.z;if(uSunN.z>0.&&max(abs(n.x),abs(n.y))<.49)return textureLod(tSun,vec3(n.x*.5+.75,n.y+.5,q.z-.0004),0.);return sunF(p);}
`;
// The sun is a disc half a degree wide: an edge blurs by 9 mm for every metre to what throws it, so ferns draw sharp lines and crowns only round spots.
export const SUN=SUNV+`uniform highp sampler2D tSunB;
float sunS(vec3 p){vec3 q=(uSunM*vec4(p,1.)).xyz;if(q.x<=.002||q.y<=.002||q.x>=.998||q.y>=.998||q.z>=1.)return .45;
 float d=clamp((q.z-textureLod(tSunB,q.xy,0.).r)*210.,0.,24.),r=clamp(d*.0047,.005,.10);q.xy+=vec2(sin(uSunN.w*.9+p.x*.35+p.z*.2),cos(uSunN.w*.7+p.z*.4))*min(d,14.)*vec2(.000025,.00003);
 vec2 n=(q.xy-uSunN.xy)*uSunN.z,k=r/vec2(164.,68.);if(uSunN.z>0.&&r<.05&&max(abs(n.x),abs(n.y))<.488){q.xy=vec2(n.x*.5+.75,n.y+.5);k*=uSunN.z;q.z-=.00012+r*.010;}else{q.x*=.5;q.z-=.0004+r*.010;k*=max(1.,.05/r);}
 float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 e=vec2(cos(a),sin(a))*.86,f=vec2(-e.y,e.x);
 float s=textureLod(tSun,vec3(q.xy+e*k,q.z),0.)+textureLod(tSun,vec3(q.xy-e*k,q.z),0.)+textureLod(tSun,vec3(q.xy+f*k,q.z),0.)+textureLod(tSun,vec3(q.xy-f*k,q.z),0.);if(s<.004||s>3.996)return s*.25;
 e=(e+f)*.36;f=vec2(-e.y,e.x);s+=textureLod(tSun,vec3(q.xy+e*k,q.z),0.)+textureLod(tSun,vec3(q.xy-e*k,q.z),0.)+textureLod(tSun,vec3(q.xy+f*k,q.z),0.)+textureLod(tSun,vec3(q.xy-f*k,q.z),0.);return s*.125;}
`;
// Weapon light: the lens throws a soft hot core, a broad corona and a weak wide flood, cooler in the middle than at the rim. p = tangent of the angle off the axis, across and up.
export const BEAM=`vec3 beam(vec2 p){float r=dot(p,p),q=dot(p,p+vec2(.015,-.02)),f=max(1.-r/1.40,0.);float I=.90*exp(-q*(1.+.12*(p.x*p.x-3.*p.y*p.y)*p.x*inversesqrt(r*r*r+1e-10))/.0110)+.27*exp(-r/.088)*(1.+.07*sin(p.x*11.+1.3)*sin(p.y*9.+.4)+.045*cos(sqrt(r)*41.)*exp(-r*7.))+.115*f*f*f*(1.+.10*sin(p.x*4.-p.y*3.+.5));return I*mix(vec3(.965,1.,1.035),vec3(1.05,1.,.90),smoothstep(.004,.22,r));}
`;
export const VERT=`
in vec2 auv;
#if defined(LM)
in vec2 auv1; centroid out vec2 vL;
#elif !defined(GLS)
in vec4 acol; centroid out vec3 vC;
#ifdef LAMV
in vec4 alam;
#endif
centroid out vec3 vLa;
#endif
out vec3 vP; centroid out vec3 vN; out vec2 vU; out vec4 vS; out vec3 vF;
uniform mat4 uFlM; uniform vec4 uLp[NL]; uniform vec3 uLc[NL];
void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vU=auv;
#if defined(LM)
 vL=auv1;
#elif !defined(GLS)
 vC=acol.rgb*acol.rgb*acol.rgb*4.;
#ifdef LAMV
 vLa=alam.rgb*alam.rgb*6.;
#else
 vLa=vec3(0.);
#endif
#endif
 // every surface follows the flicker of the lamp that lights it most
 vec3 a=vec3(0.); float b=0.; for(int i=0;i<NL;i++){ vec3 d=uLp[i].xyz-vP; float k=1./(dot(d,d)+.05); k*=k; a+=k*uLp[i].w*uLc[i]; b+=k; } vF=a/b;
 vS=uFlM*w; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const FRAG=`
precision highp float; precision highp samplerCube; precision highp sampler2DShadow;
in vec3 vP; centroid in vec3 vN; in vec2 vU; in vec4 vS; out vec4 o;
#ifdef LM
centroid in vec2 vL; uniform sampler2D tLight,tDir,tGrime,tLamp;
#else
centroid in vec3 vC; centroid in vec3 vLa;
#endif
in vec3 vF; uniform float uPk,uShut,uFk; uniform vec3 uPc; uniform vec3 uFog;
${MIST}
#ifdef EMI
uniform vec3 uEm;
#endif
#ifdef DECAL
uniform vec4 uDec;
#endif
uniform sampler2D tA,tN; uniform vec3 uTint; uniform float uM,uRough,uMetal,uNk; uniform float uProbeOn;
#if defined(UNDER)||defined(GROUND)
uniform sampler2D tA2,tN2; uniform float uM2; uniform vec3 uTint2; uniform float uPeel;
#endif
#ifndef OUT
precision highp sampler2DArray; uniform sampler2DArray tDt; uniform vec4 uDt; // tiling detail: layer, 1/size, normal, gloss
#endif
uniform samplerCube tProbe; uniform vec3 uBoxA,uBoxB,uPPos; uniform float uPMip,uDirtK;
uniform vec3 uFlP,uFlD,uFlC,uBoP,uBoN,uBoC,uFlR,uBqP,uBqN,uBqC,uBoA; uniform vec4 uBoS; uniform mat4 uFlN; uniform sampler2DShadow tShadow; uniform float uHand; uniform vec3 uNight;
const float PI=3.14159265;
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
vec3 brdf(vec3 N,vec3 V,vec3 Ld,vec3 alb,vec3 F0,float a){vec3 Hh=normalize(V+Ld);float nl=max(dot(N,Ld),0.),nv=max(dot(N,V),.02),nh=max(dot(N,Hh),0.),vh=max(dot(V,Hh),0.);float a2=a*a,d=nh*nh*(a2-1.)+1.;float D=a2/(PI*d*d+1e-6);float k=a*.5;float G=1./((nv*(1.-k)+k)*(nl*(1.-k)+k)*4.);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float f9=2.*vh*vh*sqrt(a)-.5,x=1.-nl,y=1.-nv;x*=x*x*x*x;y*=y*y*y*y; // rough plaster throws light back to where it came from
 return (alb/PI*(1.-F)*(1.+f9*x)*(1.+f9*y)+min(D*G,40.)*F)*nl;}
${BEAM}
vec3 floodb(vec3 N,vec3 dif){vec3 L=uBqP-vP;float d=dot(L,L)+1e-4;L*=inversesqrt(d);return uBqC*dif/PI*(max(-dot(uBqN,L),0.)*(1.-uBoS.w)+uBoS.w)/(d+uBoS.y)*max(dot(N,L),0.);}
// The lamp is a disc of 14 mm radius. Depth in the map is linear in 1/distance, so the step between blocker and receiver gives the width of the half shadow directly: sharp at the contact, soft further out.
float shadow(vec3 q,vec2 g,float b){float r=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),P=0.,s=0.;vec2 d=vec2(cos(r),sin(r));const mat2 R=mat2(-.73737,.67549,-.67549,-.73737);
 for(int i=0;i<4;i++){float e=(float(i)+.55)*.0026;vec2 o=d*e;P=max(P,e*(1.-textureLod(tShadow,vec3(q.xy+o,q.z+dot(g,o)-b-e*10.),0.)));d=R*d;}
 P=max(P*1.12,.00078);for(int i=0;i<6;i++){float e=sqrt((float(i)+.5)/6.)*P;vec2 o=d*e;s+=textureLod(tShadow,vec3(q.xy+o,q.z+dot(g,o)-b-e*4.5),0.);d=R*d;}return s/6.;}
// light thrown back by a lit patch of wall or floor, as a small area lamp; glossy floors show it as a stretched smear
vec3 back(vec3 P,vec3 M,vec3 C,float sz,float bk,vec3 N,vec3 V,vec3 dif,vec3 F0,float a){ // the wide flood needs no highlight, see floodb
 vec3 L=P-vP;float d=dot(L,L)+1e-4;L*=inversesqrt(d);return C*(max(-dot(M,L),0.)*(1.-bk)+bk)/(d+sz)*brdf(N,V,L,dif,F0,min(sqrt(a*a+.30*sz/(d+sz)),1.));}
#ifdef OUT
${SUN}
uniform sampler2D tHg;
float hgt(vec2 p){return textureLod(tHg,vec2((p.x+19.)/54.,(-p.y+74.)/74.),0.).r;}
#endif
#ifdef GROUND
uniform sampler2D tA3,tBo,tM,tMn;uniform vec4 uGt,uBld;
#endif
/*@decl*/
void main(){
#ifdef EMI
 o=vec4(uEm*vF,1.); return;
#endif
 vec3 Ng=normalize(vN); if(!gl_FrontFacing)Ng=-Ng; vec3 V=normalize(cameraPosition-vP); 
 vec2 uv=vU/uM;
 vec2 tilt=vec2(0.);
#ifdef DEAL
 // square tiles are dealt out of the sheet at random, turned and mirrored, each one laid a hair out of level
 vec2 tc=floor(uv*DEAL),tf=uv*DEAL-tc; float tr=h21(tc+3.7),tq=h21(tc+91.3); vec2 sg=vec2(fract(tr*8.)>.5?1.:-1.,fract(tr*(DEAL>4.?16.:8.))>.5?1.:-1.),gx=dFdx(uv)*sg,gy=dFdy(uv)*sg; tf=(tf-.5)*sg+.5; bool sw=tr>.5; if(sw){tf=tf.yx;gx=gx.yx;gy=gy.yx;}
 uv=(floor(vec2(tq,fract(tq*97.))*DEAL)+tf)/DEAL; vec4 al=textureGrad(tA,uv,gx,gy); vec3 nm=textureLod(tN,uv,.25*log2(dot(gx,gx)*dot(gy,gy)+1e-20)+10.).xyz; vec2 nxy=nm.xy*2.-1.; if(sw)nxy=nxy.yx; nxy*=sg; tilt=(vec2(h21(tc+17.),h21(tc+53.))-.5)*.035; al.rgb*=.95+.10*fract(tq*31.);
#else
 vec4 al=texture(tA,uv); vec3 nm=texture(tN,uv).xyz; vec2 nxy=nm.xy*2.-1.;
#endif
 vec3 alb=al.rgb*uTint; float ro=nm.z,met=uMetal;
#ifdef MR
 met=smoothstep(.485,.53,nm.z); ro=(nm.z-met*.5)*2.;
#endif
#ifdef PERF
 { vec2 g=vU/.0125; g.x+=.5*floor(mod(g.y,2.)); vec2 f=fract(g)-.5; float w=fwidth(vU.x)/.0125+fwidth(vU.y)/.0125; float hl=smoothstep(.30,.26,length(f)); if(w<.55){ if(hl>.5)discard; } else alb*=.72; }
#endif
 float alpha=1.,steep=0.,pud=0.;
#ifdef DECAL
 alpha=al.r; alb=uDec.rgb*(.75+.5*vn(vU*60.)); ro=uDec.a; if(alpha<.02)discard;
#endif
#ifdef GROUND
 {
#ifndef GT
   // near the camera the fine ground of boden.js takes over
   if(all(greaterThan(vP.xz,uGt.xy))&&all(lessThan(vP.xz,uGt.zw)))discard;
#endif
   // the map: r relief, g wetness, b path, a grass. Slopes of the relief tilt the surface, also where the mesh is coarse
   vec2 gu=vec2((vP.x+19.)/54.,(74.-vP.z)/74.);vec4 gm=texture(tBo,gu);gm.gba=clamp(gm.gba,0.,1.);
   // the map is coarse: its water line is bent by finer noise, else the puddles show the texels
   float wg=clamp(texture(tBo,gu+(vec2(vn(vP.xz*7.),vn(vP.zx*7.+5.))-.5)*vec2(.0052,.0038)+(vec2(vn(vP.xz*23.),vn(vP.zx*23.+5.))-.5)*vec2(.0017,.0012)).g,0.,1.);
   Ng=normalize(Ng+vec3(gm.r-texture(tBo,gu+vec2(.0625/54.,0.)).r,0.,texture(tBo,gu+vec2(0.,.0625/74.)).r-gm.r)*4.);
   float b1=vn(vP.xz*.43),b2=vn(vP.xz*1.9),b3=vn(vP.xz*6.3);
   // litter, laid twice, turned and larger, so no tile shows
   vec2 uB=mat2(.80,.60,-.60,.80)*vU/(uM*1.37)+.37;vec3 aB=texture(tA,uB).rgb*uTint,nB=texture(tN,uB).xyz;float g1=smoothstep(.40,.60,b1+(nB.z-nm.z)*.45);alb=mix(alb,aB,g1);nm=mix(nm,nB,g1);
   // needles and brown leaves in drifts, most where no grass stands
   vec2 uC=mat2(.35,.94,-.94,.35)*vU/1.9;vec3 a3=texture(tA3,uC).rgb*vec3(.37,.38,.36);float h3=clamp(lum(a3)*9.,0.,1.),dr=smoothstep(.38,.62,b2*.35+vn(vP.xz*.31+7.)*.45+(.45-gm.a)*.55+(h3-nm.z)*.30);alb=mix(alb,a3,dr);float hL=mix(nm.z,h3,dr);
   {float mo=smoothstep(.50,.72,vn(vP.xz*.8+20.)*.7+b3*.3);alb=mix(alb,vec3(.026,.032,.013)*(.5+6.*lum(alb)),mo*.50*(1.-dr*.7));}
   // rotting blades between the living ones
   alb=mix(alb,vec3(.040,.035,.019)*(.45+.6*b3+5.*lum(alb)),gm.a*.62);alb*=(.42+.40*b1)*(.55+.95*hL);
   // path: gravel pressed into mud, mud in the tracks and hollows. What stands higher wins at the edge.
   vec2 u2=vU/uM2;vec3 a2=texture(tA2,u2).rgb*uTint2,n2=texture(tN2,u2).xyz;{vec2 uD=mat2(.28,.96,-.96,.28)*vU/(uM2*1.31)+.21;vec3 aD=texture(tA2,uD).rgb*uTint2,nD=texture(tN2,uD).xyz;float g2=smoothstep(.40,.60,vn(vP.xz*.62+13.)+(nD.z-n2.z)*.4);a2=mix(a2,aD,g2);n2=mix(n2,nD,g2);}
   vec2 uE=mat2(.72,-.69,.69,.72)*vU/1.45;vec3 aM=texture(tM,uE).rgb*vec3(.44,.43,.42),nM=texture(tMn,uE).xyz;
   float mk=smoothstep(.34,.66,gm.g*.95+(b2-.5)*.45+(nM.z-n2.z)*.55);{float q=lum(a2);a2*=mix(1.,.105/max(q,.105),.55);}a2=mix(mix(vec3(lum(a2)),a2,.72)*vec3(.92,.85,.75)*(.62+.40*b1),aM*.85,mk*.86);n2=mix(n2,nM,mk);
   float pm=smoothstep(.36,.64,gm.b+(n2.z-hL)*1.7*gm.b*(1.-gm.b)*2.+(b3-.5)*.5*gm.b*(1.-gm.b)*4.);alb=mix(alb,a2,pm);nxy=mix((nm.xy*2.-1.)*1.25,(n2.xy*2.-1.)*1.15,pm);float hh=mix(hL,n2.z,pm);
   // litter blown onto the path
   float lf=smoothstep(.56,.76,h3*.60+(b2-.5)*.75+(vn(vP.xz*.37+3.)-.5)*.55+.10+.25*(1.-gm.b))*pm*.88*(1.-.6*mk);alb=mix(alb,a3*1.05,lf);
   ro=.86;float mu=smoothstep(-.42,-.66,vP.y+.12*(b2-.5));alb=mix(alb,aM*.75,mu);
   // wet: dark and shiny first in the gaps, then standing water that mirrors the sky
   float wl=smoothstep(.30,.80,max(gm.g,wg)+(.5-hh)*.45);wl=max(wl,mu);alb*=mix(1.,.56,wl);ro=mix(ro,mix(.34,.62,mu),wl);nxy*=1.-.35*wl;
   pud=smoothstep(.72,.90,wg+(.42-hh)*.34)*(1.-mu);alb=mix(alb,vec3(.017,.015,.010),pud*.92);ro=mix(ro,.05,pud);nxy*=1.-pud;Ng=normalize(mix(Ng,vec3(0.,1.,0.),pud*.96));
   {vec2 bq=vP.xz-uBld.xy;if(uBld.z>0.&&dot(bq,bq)<3.){float bl=length(bq*vec2(1.,1.3))/uBld.z+(vn(vP.xz*4.7)-.5)*.80+(vn(vP.xz*15.)-.5)*.40+(hh-.5)*.35,bs=smoothstep(1.,.66,bl);bs=max(bs,smoothstep(.79,.85,vn(vP.xz*12.+3.))*smoothstep(2.3,1.1,bl));alb=mix(alb,vec3(.021,.0034,.0027),bs*.92);ro=mix(ro,mix(.46,.13,smoothstep(.62,.25,bl)),bs);nxy*=1.-.55*bs;}}
   float st=smoothstep(.10,.38,1.-normalize(vN).y+.16*(vn(vP.xz*1.1+vP.y)-.5)),e1=vn(vec2(vP.x+vP.z,vP.y)*3.1),e2=vn(vec2(vP.x-vP.z,vP.y*2.)*11.); alb=mix(alb,mix(vec3(.026,.019,.012),vec3(.062,.046,.031),e1*.6+e2*.5)*(.55+.9*alb.g/max(lum(alb),.02)*.6)*(.60+.75*h3),st*(.20+.62*smoothstep(.50,.72,b1*.45+e1*.35+e2*.28))*(1.-mu)); alb=mix(alb,vec3(.030,.040,.014)*(.45+5.5*lum(alb)),st*.55*smoothstep(.52,.70,b2*.5+vn(vP.xz*.6+41.)*.5)); steep=st*.7;
   {float fd=length(vP-cameraPosition),fg=max(smoothstep(7.,26.,fd)*max(gm.a*(1.-pm),smoothstep(28.,32.,vP.x)),smoothstep(3.,14.,fd)*st*(.50+.50*smoothstep(.38,.62,b1*.6+e1*.4)))*(1.-mu);alb=mix(alb,mix(vec3(.026,.032,.012),vec3(.070,.056,.030),b1*.5+b2*.5)*(.45+.45*b3+.35*hL),fg*.85);} }
#endif
#ifndef OUT
 ro+=uRough; vec2 ax=dFdx(vU),ay=dFdy(vU); float L0=.25*log2(dot(ax,ax)*dot(ay,ay)+1e-20)+10.; vec4 g1=textureLod(tDt,vec3(vU/2.7,7.),L0-1.43),g2=textureLod(tDt,vec3(vU/.83+.31,7.),L0+.27); float cl=g1.r-.5,cs=g2.r-.5,lay=uDt.x; // two sizes of the same grunge never line up
#ifdef LM
 vec3 gr=texture(tGrime,vL).rgb; float dirt=gr.r*uDirtK,damp=gr.b,vert=step(abs(Ng.y),.5);
 #ifdef UNDER
 { vec3 u6=vec3(vU/1.6,6.); vec4 fk=vec4(.5,.5,0.,0.); float am=min(gr.g*uPeel,1.)*1.12-1.05,tb=0.; if(am>-1.04){fk=textureLod(tDt,u6,L0-.68);tb=textureLod(tDt,u6,max(L0,0.)+2.3).b;}
#ifdef TILE
   vec2 tc=floor(vU/uM*vec2(33.,11.)); float th=h21(tc*9.7+.5); fk=vec4(.5,.5,mix(th,g1.r,.45),0.); am*=.9; tb=fk.b; tilt=(vec2(h21(tc+17.),h21(tc+53.))-.5)*.05; alb*=.90+.17*th;
#endif
   // e grows with the damage; every flake of old paint has its own breaking point
   float e=am+fk.b,w=.035+.25*min(fwidth(vU.x)+fwidth(vU.y),.5),m=smoothstep(-w,w,e),mb=smoothstep(-.10,.10,am+tb),lf=(1.-m)*smoothstep(-.42,-.03,e)*smoothstep(-1.03,-.86,am);
   vec3 a2=vec3(.3),n2=vec3(.5,.5,.8); if(m>0.){vec2 u2=vU/uM2,p1=ax/uM2,p2=ay/uM2;a2=textureGrad(tA2,u2,p1,p2).rgb*uTint2;n2=textureGrad(tN2,u2,p1,p2).xyz;}
   vec2 g=vec2(dFdx(e),dFdy(e)),du=vec2(dFdx(vU.x),dFdy(vU.x)),dv=vec2(dFdx(vU.y),dFdy(vU.y)); float det=du.x*dv.y-du.y*dv.x; vec2 gu=vec2(g.x*dv.y-g.y*dv.x,-g.x*du.y+g.y*du.x)/(abs(det)<1e-12?1e-12:det); gu/=max(length(gu),1.);
   nxy+=(fk.rg*2.-1.)*lf*1.5; alb*=1.-.62*fk.a*lf; alb=mix(alb,alb*1.10+.012,(1.-m)*mb); ro+=.10*lf;
   alb=mix(alb,a2*(1.-.42*(1.-mb)),m); ro=mix(ro,n2.z,m); nxy=mix(nxy,n2.xy*2.-1.,m)-gu*4.*m*(1.-m)*.55; if(m>.5)lay=1.; tilt*=1.-m;
#ifndef TILE
   // beds and trolleys have been pushed along here for forty years
   float fh=vP.y-uBoxA.y,h1=(fh-.93)/.13,h2=(fh-.50)/.16,sb=vert*(exp(-h1*h1)+.75*exp(-h2*h2)+.10)*smoothstep(-.25,.30,cl+cs*.4)*(1.-m); float sc=min(g1.a*1.2+g2.a*.6,1.)*sb; alb=mix(alb,alb*vec3(.40,.38,.36),sc*.85); ro=mix(ro,.62,sc*.6);
#endif
 }
 #endif
#else
 float dirt=(.16+.42*smoothstep(.52,.95,g1.r+cs*.25))*uDirtK,damp=0.,vert=step(abs(Ng.y),.5);
#endif
 // fine detail within arm's reach
#ifdef DT
 float Ld=L0+log2(uDt.y); if(Ld<5.){ vec4 d=mix(textureLod(tDt,vec3(vU*uDt.y,lay),Ld),vec4(.5),smoothstep(4.,5.,Ld)); nxy+=(d.rg*2.-1.)*uDt.z; ro+=(d.b-.5)*uDt.w; alb*=.5+d.a; }
#endif
 #ifdef FLOOR
 { // wax: worn through where people walked, streaky from the last mopping; dust lies where nobody goes
   float wear=0.;
#ifdef LM
   wear=gr.g;
#endif
   ro+=.16*wear+cl*.16+cs*.08; alb*=1.-.10*wear*(.5+g2.r); float du=smoothstep(.22,.80,dirt+cl*.42+cs*.30); alb=mix(alb,vec3(.225,.200,.158)*(.86+.28*g2.r),du*.42); ro=mix(ro,.90,du*.82); nxy*=1.-.45*du;
   // water: a dark damp margin, then a skin that hides the ground and lies dead level
   float t=damp+cl*.26+cs*.07,wt=smoothstep(.50,.60,t),po=smoothstep(.63,.665,t+nxy.x*.05); alb*=1.-.38*wt; alb=mix(alb,alb*vec3(.74,.71,.64),po); ro=mix(ro,mix(max(ro*.72,.22),.055,po),wt); nxy=mix(nxy,(g2.rg-.5)*.012,po*.93); tilt*=1.-po; }
 #else
 { // grey film, runs, tide marks with a rim, mould where it never dries (metal keeps only the film)
   damp*=1.-.85*step(.5,uMetal);
   float dk=clamp(dirt*(.62+.95*g2.r+.5*cl),0.,1.); alb=mix(alb,alb*vec3(.47,.435,.375)+vec3(.012,.011,.009),dk*.85); ro=mix(ro,.90,dk*.7);
   float t=damp+cl*.20+cs*.10,st=smoothstep(.26,.36,t),st2=smoothstep(.47,.54,t),r1=(t-.31)/.022,r2=(t-.505)/.018; float run=vert*smoothstep(.30,.75,g1.g)*smoothstep(.10,.45,damp+.35*dirt);
   alb*=mix(vec3(1.),vec3(.82,.755,.64),clamp(st*.55+st2*.35+.75*exp(-r1*r1)+.6*exp(-r2*r2),0.,1.35)); alb*=1.-run*vec3(.38,.46,.56); ro=mix(ro,.86,.5*st);
   float mo=smoothstep(.0,.42,max(g1.b*.8,g2.b)*.80+(damp-1.02)*1.35+cs*.2)*step(.02,damp); alb=mix(alb,vec3(.026,.030,.023)*(.6+1.*g2.r),mo*.74); ro=mix(ro,.96,mo); }
 #ifndef LM
 {float up=smoothstep(.55,.92,Ng.y)*uDirtK;alb=mix(alb,vec3(.20,.185,.16),up*(.16+.40*g1.r));ro=mix(ro,.88,up*(.35+.45*g1.r));}
 #endif
 #endif

#ifdef MIRROR
 {vec2 mq=vec2(vP.x+vP.z,vP.y);float a=vn(mq*2.6+4.)*.48+vn(mq*8.3)*.30+vn(mq*31.)*.22,run=vn(vec2(mq.x*43.+vn(mq*6.),mq.y*1.6))*.6+vn(vec2(mq.x*110.,mq.y*3.1))*.4,dk=smoothstep(.545,.60,a),des=smoothstep(.59,.66,a);
  alb=mix(vec3(.84,.86,.84),vec3(.034,.028,.021),smoothstep(0.,.5,dk));ro=mix(.045+.13*smoothstep(.55,.88,run)+.03*a,.72,des);met=1.-.85*smoothstep(.5,1.,dk);alb*=1.-.30*smoothstep(.62,.86,run)-.25*clamp(dirt,0.,1.);nxy=mix((vec2(vn(mq*3.),vn(mq*3.+7.))-.5)*.006,nxy,des);} // the silver has gone blind in blotches, the rest still shows the room
#endif
 nxy+=tilt; ro=clamp(ro,.045,1.);
#else
/*@surf*/
 float dirt=0.,damp=0.;
#ifdef LM
 vec3 gr=texture(tGrime,vL).rgb; dirt=gr.r; damp=gr.b;
 #ifdef UNDER
 { vec2 u2=vU/uM2; vec3 a2=texture(tA2,u2).rgb*uTint2; vec3 n2=texture(tN2,u2).xyz;
   float hf=vn(vU*21.)*.45+vn(vU*63.)*.3+vn(vU*7.)*.45; 
#ifdef TILE
   vec2 tc=(floor(vU/uM*vec2(33.,11.))+.5)/vec2(33.,11.)*uM; hf=h21(tc*9.7)*.55+vn(tc*2.3)*.75;
#endif
   float e=gr.g*1.25*uPeel+(hf-.6)*.55-.42; float w=max(fwidth(e),.004); float m=smoothstep(-w,w,e);
   // broken paint edge: thin lit/shadowed lip from the mask gradient
   vec2 g=vec2(dFdx(e),dFdy(e)); vec2 du=vec2(dFdx(vU.x),dFdy(vU.x)),dv=vec2(dFdx(vU.y),dFdy(vU.y)); float det=du.x*dv.y-du.y*dv.x; 
   vec2 gu=vec2(g.x*dv.y-g.y*dv.x,-g.x*du.y+g.y*du.x)/(abs(det)<1e-12?1e-12:det); gu/=max(length(gu),1.);
   float lip=smoothstep(.075,.0,abs(e+.02))*smoothstep(.02,.002,w);
   alb=mix(alb,a2,m); ro=mix(ro,n2.z,m); nxy=mix(nxy,n2.xy*2.-1.,m); nxy+=-gu*lip*.55; alb*=1.-.22*smoothstep(.09,0.,e)*m; alb=mix(alb,alb*1.12,smoothstep(-.09,0.,e)*(1.-m)); }
 #endif
#endif
 #ifndef LM
 dirt=.25+.5*smoothstep(.45,.8,vn(vP.xz*9.+vP.y*7.)*.6+vn(vP.zy*23.)*.4); if(Ng.y>.6)dirt+=.25;
 #endif
 dirt*=uDirtK;
 float dn=vn(vU*47.)*.5+vn(vU*131.)*.5; float dk=clamp(dirt*(.55+.9*dn),0.,1.);
 float al0=lum(alb); alb=mix(alb,alb*vec3(.50,.45,.38)+vec3(.018,.015,.011),dk*.8); ro=mix(ro,.93,dk*.75);
 #ifdef FLOOR
 { float du=smoothstep(.25,.95,dirt+dn*.25); alb=mix(alb,vec3(.30,.27,.225),du*.42); 
   float wt=smoothstep(.42,.62,damp+(dn-.5)*.15); alb*=mix(1.,.52,wt); ro=mix(ro,mix(.35,.07,smoothstep(.6,.9,damp)),wt); nxy*=1.-wt*.75; }
 #else
 alb=mix(alb,alb*vec3(.70,.58,.40),damp*.75);
 #endif
 ro=clamp(ro+uRough,.045,1.);
#endif
#ifdef BLND
 // scanned stumps and trunks sink into litter and moss instead of ending in a cut edge
 {float h=vP.y-hgt(vP.xz),q=vn(vP.xz*17.)*.6+vn(vP.xz*43.)*.4;if(h<.015+.055*q)discard;float k=1.-smoothstep(.02,.20,h+(q-.5)*.14);alb=mix(alb,mix(vec3(.040,.034,.022),vec3(.034,.046,.016),smoothstep(.4,.6,vn(vP.xz*5.))),k*.85);ro=mix(ro,.9,k);}
#endif
 // cotangent frame from uv derivatives
 vec3 dp1=dFdx(vP),dp2=dFdy(vP); vec2 d1=dFdx(vU),d2=dFdy(vU); vec3 p1=cross(dp2,Ng),p2=cross(Ng,dp1); vec3 T=p1*d1.x+p2*d2.x,B=p1*d1.y+p2*d2.y; float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));
 nxy*=uNk; vec3 N=normalize(T*im*nxy.x+B*im*nxy.y+Ng*sqrt(max(1.-dot(nxy,nxy),.05)));
 if(dot(N,V)<0.) N=normalize(N-V*dot(N,V)*1.02);
#ifndef OUT
 // what is finer than a pixel turns from sparkle into gloss
 {vec3 q=dFdx(N),k=dFdy(N);float a2=ro*ro;ro=sqrt(sqrt(min(a2*a2+min((dot(q,q)+dot(k,k))*.45,.20),1.)));}
#endif
 // baked irradiance: daylight and lamps are separate layers, so dusk can fall and tubes can die
 vec3 E,El; float dirk=1.;
#ifdef LM
 { E=texture(tLight,vL).rgb; El=texture(tLamp,vL).rgb; vec3 r=texture(tDir,vL).rgb*3.; vec3 ref=abs(Ng.y)>.9?vec3(1,0,0):vec3(0,1,0); vec3 t=normalize(cross(ref,Ng)),b=cross(Ng,t); vec3 n=vec3(dot(N,t),dot(N,b),dot(N,Ng));
   vec3 w=max(vec3(dot(n,vec3(-.408248,-.707107,.57735)),dot(n,vec3(-.408248,.707107,.57735)),dot(n,vec3(.816497,0.,.57735))),0.); w*=w; dirk=dot(w,r)/max(dot(w,vec3(1.)),1e-3); }
#else
 E=vC; El=vLa; if(uProbeOn>.5){ float a=lum(textureLod(tProbe,N,uPMip-1.2).rgb),b=lum(textureLod(tProbe,Ng,uPMip-1.2).rgb); dirk=clamp((a+.002)/(b+.002),.55,1.7); }
#endif
 E=mix(E,vec3(lum(E)),.35)*uNight*dirk;
#ifndef OUT
 E*=2.4;
#endif
 El*=vF*dirk;
 if(vP.z<-.02&&vP.y<3.&&vP.x>-5.2&&vP.x<9.5) E*=1.-.94*uShut*exp(vP.z*.16)*smoothstep(2.4,.8,abs(vP.x-1.3)-.6);
 E*=1.-.45*steep;
#ifdef OUT
 // light thrown back by the sunlit ground, and the soil under grass lies in its shade
 E+=(uSunC*.050+uNight*.02)*vec3(1.05,1.,.62)*min(lum(E),.35)/max(lum(uNight),.02)*(1.15-.85*N.y);
#ifdef GROUND
 float gsh=textureLod(tHg,vec2((vP.x+19.)/54.,(74.-vP.z)/74.),0.).g;gsh=1.-.42*gsh;E*=gsh;
#endif
#endif
 E+=El;
 float rc=1.;
#ifndef OUT
 // what the torch throws back into the room reaches corners and the foot of a wall less
 {vec3 k=exp(-max(min(vP-uBoxA,uBoxB-vP),0.)*vec3(3.4,2.6,3.4));float w=1.-abs(Ng.y);rc=(1.-.46*k.y*w)*(1.-.34*k.x*w*(1.-abs(Ng.x)))*(1.-.34*k.z*w*(1.-abs(Ng.z)));}
#endif
/*@amb*/
 vec3 F0=mix(vec3(.04),alb,met); vec3 dif=alb*(1.-met); vec3 c=dif*E;
 if(uProbeOn>.5){
  vec3 R=reflect(-V,N); vec3 ta=(uBoxA-vP)/R,tb=(uBoxB-vP)/R; vec3 tm=max(ta,tb); float t=min(tm.x,min(tm.y,tm.z)); vec3 Rb=vP+R*max(t,0.)-uPPos;
  float lo=sqrt(ro)*(uPMip-1.);
#ifdef MIRROR
  lo=ro*4.-.2;
#endif
  vec3 sp=min(textureLod(tProbe,Rb,lo).rgb,vec3(14.))*uPk*uPc;
#ifdef OUT
  sp=min(mix(sp,vec3(lum(sp)),pud*.8)*max(.22,pud*1.2),uFog*1.2);
#endif
#ifdef MIRROR
  { // what the lamp throws off the glass onto the wall behind, and in front of it whoever wears the camera
   vec3 Hm=vP+R*max(t,0.),mL=uFlP-2.*dot(uFlP-vP,Ng)*Ng,l=Hm-mL;float d=length(l);l/=d;float an=acos(clamp(dot(l,reflect(uFlD,Ng)),-1.,1.)),I=exp(-an*an/.0072)+exp(-an*an/.075)*.2+exp(-an*an/.5)*.02;
   vec3 pa=clamp(sp/(textureLod(tProbe,Rb,uPMip-2.).rgb*uPk+2e-4),0.,2.5),cw=abs(l);sp+=uFlC*I/(d*d+.12)*.085*pa*max(cw.x,max(cw.y,cw.z));
   vec2 q=cameraPosition.xz-vP.xz,r2=R.xz;float s2=dot(q,r2)/max(dot(r2,r2),1e-4),yy=vP.y+R.y*s2-cameraPosition.y,w=abs(q.x*r2.y-q.y*r2.x)/max(length(r2),1e-3);
   float hd=length(vec2(w,(yy-.16)*.80))-.098,bo=max(w-mix(.17,.245,smoothstep(-.95,-.25,yy))*smoothstep(.06,-.14,yy)-.05*step(yy,.04),yy-.05);float me=smoothstep(.018,-.018,min(hd,bo))*step(0.,s2);sp=mix(sp,sp*.05+uFlC*.00012*(.6+.8*vn(vec2(w*40.,yy*30.))),me); }
#endif
  float nv=max(dot(N,V),0.);
  vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.); 
  float pr=lum(textureLod(tProbe,Ng,uPMip-.6).rgb)*uPk+1e-4; float so=clamp(lum(E)/pr*1.6,.0,1.); so=mix(so,1.,(1.-ro)*.25);
#ifdef MIRROR
  so=1.;
#endif
  c+=sp*F*so*(1.-ro*.35);
 }
 #ifdef OUT
 {float k=max(dot(Ng,uSunD),0.);if(uSunC.r>.001&&k>0.){vec3 sb=3.14159*brdf(N,V,uSunD,dif,F0,max(ro*ro,.03));
#ifdef GROUND
 sb=min(sb,vec3(mix(.10,.27,smoothstep(.1,.8,ro))))*gsh; // wet mud glints, it never burns out
#endif
 c+=uSunC*sunS(vP+Ng*.02)*smoothstep(0.,.12,k)*sb;}}
 #endif
 // flashlight
 if(uFlC.r+uBoC.r>0.){
  {vec3 nx=dFdx(N),ny=dFdy(N);ro=sqrt(sqrt(ro*ro*ro*ro+min(.5*(dot(nx,nx)+dot(ny,ny)),.20)));} float ra=max(ro*ro,.010);
  vec3 L=uFlP-vP; float d=length(L); L/=d; float ca=-dot(L,uFlD);
  if(ca>.55&&uFlC.r>0.){ vec3 I=beam(vec2(-dot(L,uFlR),-dot(L,cross(uFlR,uFlD)))/ca); I=max(I-.0006,0.); float sh=0.; if(I.g>0.&&vS.w>0.){ vec3 q=vS.xyz/vS.w;
   // depth of the receiving plane under every tap, so the offset can stay a few millimetres and shadows stay attached
   vec3 G=cross(dp1,dp2); vec4 pl=uFlN*vec4(G,-dot(G,vP)); vec2 g=clamp(-pl.xy/(abs(pl.z)<1e-12?1e-12:pl.z),-6.,6.);
   sh=shadow(q,g,.0602*(.004+.0018*d)/(vS.w*vS.w)+(abs(g.x)+abs(g.y))*.00075); }
   c+=uFlC*I/(d*d+.12+.45*exp(-d*1.6))*sh*brdf(N,V,L,dif,F0,ra); }
  float oc=(1.-.55*clamp(dirt,0.,1.))*mix(1.,rc,.75);
  c+=(back(uBoP,uBoN,uBoC,uBoS.x,uBoS.z,N,V,dif,F0,ra)+floodb(N,dif))*oc;
  {vec3 Lb=uBoP-vP;float db=dot(Lb,Lb);c+=uBoA*(dif+F0*.5)*(.72+.28*dot(N,Lb)*inversesqrt(db+.05))*oc*oc*rc/(1.+db*.035);}
 }
 c=min(c,vec3(40.));
#ifdef OUT
 c=air(c,vP);
#else
 // seen from the wood: some daylight falls in through the doorway, and all the haze up to the front of the house lies over it, like over the wall beside it
 if(uFk>0.){float cz=cameraPosition.z,k=vP.z<0.&&cz>.05?cz/(cz-vP.z):1.;c+=dif*uFog*.13*smoothstep(0.,7.,cz)*exp(min(vP.z,0.)*.30);c=air(c,mix(cameraPosition,vP,min(k+(1.-k)*.07*smoothstep(2.,20.,cz),1.)));}
#endif
 o=vec4(c,alpha);
}`;
export const GLASSF=`
precision highp float; in vec3 vP; centroid in vec3 vN; in vec2 vU; out vec4 o; uniform vec3 uFlP,uFlD,uFlC; uniform vec3 uSkyC,uNight,uBoP,uBoN,uBoC;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
void main(){ vec2 gU=vec2(vP.x+vP.z,vP.y); mat2 gR=mat2(.80,.60,-.60,.80); vec2 g1=gR*gU*2.1+3.; float n=vn(g1)*.40+vn(gR*g1*3.1)*.25+vn(gR*gR*g1*13.)*.20+vn(g1*41.)*.15; float st=vn(vec2(gU.x*17.+n*.6,gU.y*.45))*.45+vn(vec2(gU.x*53.+3.,gU.y*1.2))*.33+vn(vec2(gU.x*131.,gU.y*3.7))*.22; st=smoothstep(.40,.82,st); float a=.07+.06*smoothstep(.25,.8,n)+.12*st*(.45+.55*n)+.09*smoothstep(.80,.93,vn(gU*71.)); // dust as a film, runs the rain has drawn, specks
 vec3 L=uFlP-vP; float d=length(L); float I=exp(-pow(acos(clamp(dot(-L/d,uFlD),-1.,1.)),2.)/.03); vec3 c=uSkyC*(.30+.2*n)+uFlC*I/(d*d*1.1+1.6)*.05; vec3 N=normalize(vN),V=normalize(cameraPosition-vP),R=reflect(-V,N),B=uBoP-vP; float db=dot(B,B); B*=inversesqrt(db+1e-5); float F=.05+.95*pow(1.-abs(dot(N,V)),5.),s=max(dot(R,L/d),0.); c=c*a+(uFlC*I*pow(s,1800.)*.7+uFlC*I*pow(s,60.)*n*.004)/(d*d+1.2)*F+uBoC*max(-dot(uBoN,B),0.)*pow(max(dot(R,B),0.),14.)*F*.8/(db+.6); o=vec4(c,a); }`;
// uS: the part of the source picture that is in use. Resolution changes by drawing into a corner of fixed targets, never by making new ones
export const FSV=`out vec2 u; uniform vec2 uS; void main(){u=(position.xy*.5+.5)*uS;gl_Position=vec4(position.xy,0.,1.);}`;
export const DOWN=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first;
vec3 s(vec2 d){vec3 c=min(max(texture(t,u+d*px).rgb,vec3(0.)),vec3(60.));if(!(c.r+c.g+c.b<200.))c=vec3(0.);return first>.5?c/(1.+max(c.r,max(c.g,c.b))*.05):c;}
void main(){ o=vec4(s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625,1.); }`;
export const UP=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D t,t2; uniform vec2 px; uniform float k;
void main(){ vec3 c=texture(t,u).rgb*4.; c+=(texture(t,u+vec2(1,0)*px).rgb+texture(t,u-vec2(1,0)*px).rgb+texture(t,u+vec2(0,1)*px).rgb+texture(t,u-vec2(0,1)*px).rgb)*2.; c+=texture(t,u+px).rgb+texture(t,u-px).rgb+texture(t,u+vec2(1,-1)*px).rgb+texture(t,u+vec2(-1,1)*px).rgb; o=vec4(mix(texture(t2,u).rgb,c/16.,k),1.); }`;
export const EXPO=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D t,prev; uniform float dt,snap,hi;
void main(){ float s=0.,w=0.,h=0.; for(int y=0;y<9;y++)for(int x=0;x<15;x++){vec2 p=(vec2(x,y)+.5)/vec2(15.,9.);vec2 q=(p-vec2(.5,.47))*vec2(1.2,1.4);p=.5+(p-.5)*.74;float g=exp(-dot(q,q)*3.2);float l=dot(max(texture(t,p).rgb,vec3(0.)),vec3(.3,.59,.11));if(!(l<1e5))l=.05;s+=log2(clamp(l,.010,3.))*g;w+=g;l=min(l,30.);h+=l*l*l*g;}
 // indoors the bright spot of the lamp must keep its texture: a highlight-weighted reading holds the exposure down
 float tg=s/w; if(hi>.5)tg=clamp(log2(max(h/w,1e-9))/3.-.42,tg,tg+3.4); float cur=texture(prev,vec2(.5)).r;if(!(abs(cur)<30.))cur=tg; float r=tg>cur?3.4+2.*min(tg-cur,2.):1.5; o=vec4(snap>.5?tg:mix(cur,tg,1.-exp(-dt*r)),0.,0.,1.); }`;
// Half resolution: shafts of sun in the haze (r) and the dark where things touch the ground (g). b keeps the distance for the blur.
export const VOL=`precision highp float;precision highp sampler2DShadow;in vec2 u;out vec4 o;uniform highp sampler2D tD;uniform mat4 iP,cW;uniform vec2 px,pj;uniform vec3 cp;uniform float time;uniform sampler2D tC,te;uniform vec4 uHz;uniform vec3 uLgP,uFlP,uFlD;${SUNV}
vec3 vp(vec2 q){vec2 n=vec2(textureSize(tD,0));q=(floor(q*n)+.5)/n;vec4 v=iP*vec4(q*2.-1.,textureLod(tD,q,0.).r*2.-1.,1.);return v.xyz/v.w;}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(a) fract(sin(dot(i+a,vec3(127.1,311.7,74.7)))*43758.5453)
return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
// Haze indoors, barely there: soft lanes below the high windows of the great hall, a glow round a burning tube, a breath of the beam near the lens.
float win(float x,float h,float w){return smoothstep(-w,w,h-abs(x));}
float haze(vec3 w,vec3 D,float d,float j){float I=0.;
 if(uHz.y>0.){float st=min(d,44.)/float(VN);for(int i=0;i<VN;i++){vec3 q=cp+D*(float(i)+j)*st;if(q.x>-.2||q.x<-26.2||q.z>-16.||q.z<-66.||q.y>10.5)continue;
   float a=(q.x+26.2)/.86;vec3 h=q+vec3(-.86,.48,.17)*a;float s=.20+.075*a,v=win(mod(-h.z-16.5,6.)-3.,1.3,s)*win(h.y-5.7,2.7,s)*step(-64.5,h.z)*step(h.z,-16.5)*exp(-a*.075);
   a=(q.z+66.)/.88;h=q+vec3(.10,.46,-.88)*a;s=.20+.075*a;v+=win(abs(abs(h.x+13.1)-6.45)-2.75,1.3,s)*win(h.y-5.7,2.7,s)*exp(-a*.075);
   I+=v*(.55+.9*n3(q*.45+vec3(time*.03,0.,time*.02)))*st;}I*=uHz.y;}
 if(uHz.w>0.){vec3 r=uLgP-cp;float b=dot(r,D),h=sqrt(max(dot(r,r)-b*b,0.)+.12);I+=uHz.w*(atan((d-b)/h)+atan(b/h))/h;}
 if(uHz.z>0.)for(int i=0;i<4;i++){float t=.30*pow(10.,(float(i)+j)*.25);if(t>d)break;vec3 q=cp+D*t,l=q-uFlP;float r=dot(l,l),x=2.-2.*dot(l,uFlD)*inversesqrt(r+1e-5);I+=uHz.z*(exp(-x/.013)+.25*exp(-x/.09))/(r+.05)*t*.576*(.4+1.2*n3(q*3.+vec3(0.,time*.15,time*.1)));}
 return I>=0.&&I<50.?I:0.;}
void main(){vec3 p=vp(u);float d=length(p);vec3 w=(cW*vec4(p,1.)).xyz,D=(w-cp)/d;ivec2 bq=ivec2(gl_FragCoord.xy);int bx=bq.x^bq.y;/* ordered 4 x 4: the filter afterwards spans exactly one tile, so no pattern can stay on the screen */float j=(float(((bx&1)<<3)|((bq.y&1)<<2)|(bx&2)|((bq.y&2)>>1))+.5)/16.;
 float ao=1.;if(d>.30&&d<24.){vec3 n=cross(dFdx(p),dFdy(p));float nl=length(n);n=nl>1e-9?n/nl:-p/d;if(dot(n,p)>0.)n=-n;float s=0.,R=.42;for(int i=0;i<AN;i++){float f=(float(i)+j)/float(AN),a=f*15.1+j*6.28;vec2 q=u+vec2(cos(a),sin(a))*pj*R*(.06+f)/d;vec3 e=vp(q)-p;float l=dot(e,e);s+=max(dot(e,n)-.012-d*.0025,0.)/(l+.004)*(1.-smoothstep(0.,R*R*2.2,l));}ao=max(1.-s*1.15/float(AN),.35);ao=mix(ao,1.,smoothstep(9.,24.,d));if(!(ao>=.30&&ao<=1.01))ao=1.;}
 float I=0.;if(uSunC.r>.001){float L=min(d,34.),st=L/float(VN),c=dot(D,uSunD),g=.66;float ph=.10+(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.26;for(int i=0;i<VN;i++){float t=(float(i)+j)*st;vec3 q=cp+D*t;float m=n3(q*.42+vec3(time*.05,0.,time*.03));m=.25+2.2*m*m;I+=(uHz.x>.5?step(-.1,q.z):1.)*sunF(q)*m*exp(-max(q.y,0.)*.075)*exp(-t*.022)*st;}I*=.0028*ph;if(!(I>=0.&&I<50.))I=0.;}
 // light that comes straight from the lamp is not dimmed by corners, only what is thrown back
 if(uHz.x>.5){float e=dot(textureLod(tC,u,0.).rgb,vec3(.3,.59,.11))*exp2(-texelFetch(te,ivec2(0),0).r-2.7);ao=mix(ao,1.,.88*e/(e+.10));}
 if(uHz.x>1.5)I=haze(w,D,d,j);
 o=vec4(I,ao,min(d,60.),1.);}`;
export const VBL=`precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec4 c=textureLod(t,u,0.);vec2 s=vec2(0.);float w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec3 e=textureLod(t,u+vec2(x,y)*px,0.).rgb;float k=exp(-float(x*x+y*y)*.22-abs(e.b-c.b)*3./(1.+c.b*.3));s.x+=e.r*k;w+=k;}s.x/=w;float a=c.g*.05,q=.05;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec3 e=textureLod(t,u+(vec2(x,y)-.5)*px,0.).rgb;float k=exp(-abs(e.b-c.b)*5./(1.+c.b*.12));a+=e.g*k;q+=k;}o=vec4(s.x,a/max(q,1e-4),c.b,1.);}`;
// Copy with depth: the middle picture leaves the shared multisampled target
export const COPY=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform highp sampler2D tD; void main(){o=textureLod(t,u,0.);gl_FragDepth=textureLod(tD,u,0.).r;}`;
// The lens. LT: half the angle from corner to corner, LK: extra bend, TC: tangent at the corner of the wide picture (reached at 95 % of the picture circle)
export const LENS={t:59*Math.PI/180,k:-.17,rs:1,s:.40};LENS.th=r=>LENS.t*r*(1+LENS.k*r*r)/(1+LENS.k);LENS.tc=Math.tan(LENS.th(LENS.rs));LENS.f0=LENS.t/(1+LENS.k)/LENS.tc;
// t: wide picture, tf: the middle LENS.s of it with the same number of pixels, so the centre is as sharp as the display
export const POST=`precision highp float; in vec2 u; out vec4 o;
uniform sampler2D t,tf,tb,te,td,tv; uniform highp sampler2D tD,tE; uniform vec2 res,resF,uW,uF,ext; uniform float time,asp,ev,bk,iS,grain,jolt,wet,flt; uniform vec4 vel; uniform vec4 uLb[4]; uniform vec3 uSunC,uFog;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p,float s){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,s)),h(vec3(i+vec2(1,0),s)),f.x),mix(h(vec3(i+vec2(0,1),s)),h(vec3(i+1.,s)),f.x),f.y);}
// water on the glass sits far inside the focal plane: it can only be a soft bend and a soft veil, never an outline
vec4 drops(vec2 p){ vec4 o=vec4(0.); if(wet<.12)return o; float a=smoothstep(.12,.8,wet); for(int k=0;k<2;k++){ float s=k==0?1.7:3.4; vec2 q=p*s+float(k)*17.3; float cx=floor(q.x); q.y+=(k==0?time*.05:time*.016)*(.35+.9*h(vec3(cx,3.,float(k)))); vec2 i=floor(q); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); float r=h(vec3(c,float(k)+2.)); if(r>.5*a+.08)continue; vec2 d=q-c-.5-(vec2(h(vec3(c,5.)),h(vec3(c,9.)))-.5)*.7; d.x*=1.15; d.y*=.72+.3*r; float R=.20+.26*h(vec3(c,7.)),g=exp(-dot(d,d)/(R*R)*1.6)*a; o.xy-=d*g*(k==0?.17:.11); o.z=max(o.z,g); } } return o; }
// output -> flat source picture. The angle grows almost evenly with the distance from the centre, like in a real wide angle camera
vec2 lens(vec2 p,float r){ r=max(r,1e-3); return p*tan(min(LT*r*(1.+LK*r*r)/(1.+LK),1.47))/(r*TC); }
vec4 S(vec2 b){ float m=max(abs(b.x),abs(b.y))*iS; if(m<.74)return textureLod(tf,(b*iS*.5+.5)*uF,0.); vec2 q=clamp(b*.5+.5,vec2(0.),1.-1./res)*uW; vec4 w=textureLod(t,q,0.); return m<.985?mix(textureLod(tf,(b*iS*.5+.5)*uF,0.),w,smoothstep(.74,.985,m)):w; }
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
// the source has fewer pixels than the screen in the middle of the lens: a smooth cubic instead of straight steps between the samples, or its grid shows
vec4 Sc(vec2 b,float e){ if(iS<10.)return S(b); vec2 px=res,p=clamp(b*.5+.5,vec2(0.),1.-1./res)*px,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f; const float B=.20,C=.40;
 vec2 w0=(-B*(f3-3.*f2+3.*f-1.)-6.*C*(f3-2.*f2+f))/6.,w3=(B*f3+6.*C*(f3-f2))/6.,w2=((12.-9.*B-6.*C)*(1.-f)*(1.-f)*(1.-f)+(-18.+12.*B+6.*C)*(1.-f)*(1.-f)+6.-2.*B)/6.,w1=1.-w0-w2-w3,w12=w1+w2,t0=(c-1.)/px*uW,t1=(c+w2/w12)/px*uW,t3=(c+2.)/px*uW; vec2 hi=(1.-.5/px)*uW; t3=min(t3,hi);t1=min(t1,hi);t0=max(t0,vec2(0.));
 vec4 a=textureLod(t,vec2(t1.x,t0.y),0.),d=textureLod(t,vec2(t0.x,t1.y),0.),m=textureLod(t,t1,0.),g=textureLod(t,vec2(t3.x,t1.y),0.),h=textureLod(t,vec2(t1.x,t3.y),0.); vec4 k=vec4(w12.x*w0.y/(1.+lu(a.rgb)*e),w0.x*w12.y/(1.+lu(d.rgb)*e),w3.x*w12.y/(1.+lu(g.rgb)*e),w12.x*w3.y/(1.+lu(h.rgb)*e)); float k5=w12.x*w12.y/(1.+lu(m.rgb)*e);
 vec4 r=(a*k.x+d*k.y+m*k5+g*k.z+h*k.w)/(k.x+k.y+k.z+k.w+k5); vec3 lo=min(m.rgb,min(min(a.rgb,h.rgb),min(d.rgb,g.rgb))),up=max(m.rgb,max(max(a.rgb,h.rgb),max(d.rgb,g.rgb))); return vec4(clamp(r.rgb,lo,up),m.a); }
// haze and contact shadow come from a smaller picture: take the neighbours that lie at the same distance, so nothing glows around a branch
vec4 air(vec2 b,vec2 q0){ ivec2 n=textureSize(tv,0); if(n.x<3)return texelFetch(tv,ivec2(0),0); float z=max(abs(b.x),abs(b.y))*iS<.95?textureLod(tE,(b*iS*.5+.5)*uF,0.).r:textureLod(tD,clamp(b*.5+.5,0.,1.)*uW,0.).r; float d=min(20./(400.-399.95*z)*length(vec3(b*ext,1.)),60.);
 vec2 g=clamp(q0,0.,1.)*vec2(n)-.5,i=floor(g),f=g-i; vec4 s=vec4(0.); float w=0.; for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec4 e=texelFetch(tv,clamp(ivec2(i)+ivec2(x,y),ivec2(0),n-1),0); float k=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)*(exp(-abs(e.b-d)*26./(.3+d))+.002)+1e-5; s+=e*k; w+=k; } return s/w; }
// camera curve: a little crosstalk between the channels keeps leaves from going neon, long shoulder, clean black
vec3 tone(vec3 x){ x*=.92; x=vec3(dot(x,vec3(.90,.075,.025)),dot(x,vec3(.055,.90,.045)),dot(x,vec3(.040,.115,.845))); x*=mix(.78,1.10,smoothstep(.02,.75,lu(x))); return clamp((x*(2.43*x+.05))/(x*(2.36*x+.62)+.12),0.,1.); }
void main(){ vec2 p=u*2.-1.; float r=length(p*vec2(asp,1.))/sqrt(asp*asp+1.); vec2 b=mix(lens(p,r),p,flt),bx=dFdx(b),by=dFdy(b);
 vec4 dr=drops(p*vec2(asp,1.)*.5); b+=dr.xy*vec2(1./asp,1.)*1.2; float ex=exp2(-textureLod(te,vec2(.5),0.).r+ev);
 // how far the picture turns while the shutter is open, right for every angle: short, so only a real jerk smears
 vec4 c0=Sc(b,ex); float gn=1.-min(c0.a,1.); vec2 X=b*ext; vec2 mv=(vec2(vel.x*(1.+X.x*X.x)+vel.y*X.x*X.y,vel.y*(1.+X.y*X.y)+vel.x*X.x*X.y)+vel.z*vec2(X.y,-X.x))/ext; mv*=1.-gn; mv+=b*jolt*.010;
 float dt=bx.x*by.y-bx.y*by.x; vec2 mo=abs(dt)>1e-12?vec2(mv.x*by.y-mv.y*by.x,mv.y*bx.x-mv.x*bx.y)/dt:vec2(0.); float ml=length(mo); vec3 c=c0.rgb;
 if(ml>1.4){ int N=int(clamp(ceil(ml*.8),3.,float(BN))); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5,w=0.; c=vec3(0.); for(int i=0;i<BN;i++){ if(i>=N)break; vec4 m=S(b+mv*((float(i)+.5+j)/float(N)-.5)); float k=gn>.5?1.:clamp(m.a,.02,1.); c+=m.rgb*k; w+=k; } c/=w; }
 // sharpening that stops at the brightest and darkest neighbour: detail without outlines
 else { float mm=smoothstep(.74,.985,max(abs(b.x),abs(b.y))*iS); vec2 tx=mix(2./(resF*iS),2./res,mm); vec2 dx=vec2(max(abs(bx.x),tx.x*.8),0.),dy=vec2(0.,max(abs(by.y),tx.y*.8)); vec4 L=vec4(lu(S(b+dx).rgb),lu(S(b-dx).rgb),lu(S(b+dy).rgb),lu(S(b-dy).rgb))*ex; L/=1.+L; float e=lu(c)*ex; float q=e/(1.+e),mn=min(min(L.x,L.y),min(L.z,L.w)),mx=max(max(L.x,L.y),max(L.z,L.w));
  float lb=max(-.1875,min(max(-min(mn,q)/(4.*mx+1e-4),(1.-max(mx,q))/(4.*mn-4.-1e-4)),0.))*mix(.30,.55,mm)*(1.-dr.z); float q2=clamp((lb*(L.x+L.y+L.z+L.w)+q)/(4.*lb+1.),0.,.995); c*=clamp(q2/(1.-q2)/max(e,1e-5),.4,2.2); }
 vec2 q0=b*.5+.5; if(dr.z>.01){ vec2 e=1./vec2(textureSize(td,0)); vec3 z=textureLod(td,q0+e*vec2(.7,.3),0.).rgb+textureLod(td,q0+e*vec2(-.3,.7),0.).rgb+textureLod(td,q0+e*vec2(-.7,-.3),0.).rgb+textureLod(td,q0+e*vec2(.3,-.7),0.).rgb; c=mix(c,z*.25,min(dr.z*.8,.8)); }
 {vec4 v=air(b,q0);c=c*mix(v.g,1.,gn)+uSunC*v.r*.62*(1.-gn);}
 // cheap wide glass: red and blue part a little towards the rim, never in the middle and never on the weapon
 {float ca=smoothstep(.42,1.,r)*.0024*(1.-gn);if(ca>.0002&&ml<=1.4){vec2 k=b*ca;vec4 cr=S(b+k),cb=S(b-k);c.r*=clamp((cr.r+1e-4)/(c0.r+1e-4),.6,1.7);c.b*=clamp((cb.b+1e-4)/(c0.b+1e-4),.6,1.7);}}
 vec3 E=c*ex*.97,bl=textureLod(tb,q0,0.).rgb*ex; E+=vec3(.052,.041,.034)*bl/(1.+.22*lu(bl))+vec3(.060,.013,.003)*bl*smoothstep(.8,5.,lu(bl))/(1.+.10*lu(bl)); // halation: a hot spot bleeds a trace of red into the film.
 // the glow of the glass has a limit: a flash in a dark room does not turn everything white

 // a fine drop of blood on the glass: far out of focus, only a soft reddish shade
 for(int i=0;i<4;i++)if(uLb[i].w>0.){vec2 d=p*vec2(asp,1.)-uLb[i].xy;float q=length(d)/uLb[i].z;float w=smoothstep(1.35,.30,q)*uLb[i].w;E=E*mix(vec3(1.),vec3(.52,.15,.12),w)+bl*vec3(.060,.005,.004)*w;}
 // a trace of falloff towards the rim, the picture fills the whole screen
 E*=1.-.24*r*r*(.35+.65*r);
 vec3 col=tone(E); float l=lu(col); {float g=clamp((col.g-max(col.r,col.b))/(col.g+1e-3),0.,1.)*.62; vec3 d=col*vec3(1.,1.-.30*g,1.)+vec3(.16*g*l,0.,0.); col=d*l/max(lu(d),1e-4);} // leaves lean to olive, as a small sensor sees them
 {float hi=max(col.r,max(col.g,col.b)),sa=(hi-min(col.r,min(col.g,col.b)))/(hi+1e-3); col=max(mix(vec3(l),col,1.+.24*(1.-sa)*smoothstep(.0,.05,l)),0.);} // pale colours gain most, blood and skin hardly
 col*=mix(vec3(.930,1.,1.060),vec3(1.028,1.002,.955),smoothstep(.02,.42,l)); col=pow(max(col*.9985+.0005,0.),vec3(1./2.2));
 // sensor noise: only there when the gain is up, fine as the pixels of the sensor
 float g=grain*clamp((log2(ex)-.6)*.05,.02,.22); float s=floor(time*30.); vec2 f=floor(gl_FragCoord.xy/bk); float ly=h(vec3(f,s))+h(vec3(f+37.,s+5.))-1.; vec3 cn=vec3(n2(f*.6,s+1.),n2(f*.6,s+2.),n2(f*.6,s+3.))-.5;
 col+=(ly*.040+cn*.026)*g*(1.1-l)+(h(vec3(gl_FragCoord.xy,s+3.))-.5)/255.;
 o=vec4(col,1.); }`;
