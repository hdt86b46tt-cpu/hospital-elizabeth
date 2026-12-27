// The back window of the works: one big old pane in a steel frame. It cracks where the bar lands, falls out in the pieces of that crack, and what is left in the frame stays there.
import * as T from './three.module.min.js';import{Arm}from'./hand.js';import{yh}from'./world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
const NS=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
// the pane lies in the plane x = X, from y Y0 to Y1 (along the wall) and Z0 to Z1 (up)
export class Pane{
 constructor(G,probe,grp,snd,{X,Y0,Y1,Z0,Z1}){Object.assign(this,{X,Y0,Y1,Z0,Z1,grp,snd,st:0});const u=this.u={uFlP:G.uFlP,uFlD:G.uFlD,uFlC:G.uFlC,uNight:G.uNight,tProbe:probe.t,uPk:probe.k,uCr:{value:0}};
  this.mat=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:`in vec3 g;out vec3 p,n;out vec3 q;void main(){p=position;n=normal;q=g;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:`precision highp float;precision highp samplerCube;in vec3 p,n,q;out vec4 o;uniform vec3 uFlP,uFlD,uFlC,uNight;uniform samplerCube tProbe;uniform float uPk,uCr;${NS}
void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);if(dot(N,V)<0.)N=-N;float e=q.z;
 // years of grease and dust, thicker at the bottom and in the corners, wiped once by a sleeve
 vec2 g=q.xy;float d=.16+.34*vn(g*3.1)*vn(g*11.)+.16*vn(vec2(g.x*41.,g.y*2.3))+.34*smoothstep(.45,.0,g.y)+.10*vn(g*70.);d*=mix(1.,.35,smoothstep(.34,.12,length((g-vec2(.62,1.02))*vec2(1.,1.5))+.10*vn(g*9.)));d=clamp(d,0.,.85);
 N=normalize(N+vec3(0.,(vn(g*2.7)-.5)*.02,(vn(g*2.3+7.)-.5)*.02));float F=.045+.955*pow(1.-max(dot(N,V),0.),5.);
 vec3 L=uFlP-p;float l=length(L);L/=l;float a=acos(clamp(dot(-L,uFlD),-1.,1.)),I=(exp(-a*a/.0072)+exp(-a*a/.075)*.2)/(l*l+.12);vec3 R=reflect(-V,N);
 vec3 dust=vec3(.30,.285,.24)*(uNight*.10+uFlC*I*.10);vec3 c=dust*d+textureLod(tProbe,R,1.5).rgb*uPk*F+uFlC*I*pow(max(dot(R,L),0.),900.)*5.;float al=d*.62+F*.5;
 float w=fwidth(e);
 if(e>1.5){c=vec3(.10,.17,.145)*(uNight*.30+uFlC*I*.22)+uFlC*I*pow(max(dot(N,normalize(L+V)),0.),40.)*.8;al=.45;}
 // the crack: a hair of broken surface, bright where it happens to face the lamp, nearly gone elsewhere
 else if(e<.25&&uCr>.5){float k=clamp((.0011+w-e)/max(w,1e-5),0.,1.)*min(1.,.0016/max(w,1e-5)+.25),gl=.25+.9*vn(g*23.)*vn(g*7.+3.)+pow(vn(g*90.),4.);c=mix(c,vec3(.50,.55,.53)*(uNight*.45+uFlC*I*.30)*gl,k);al=mix(al,.75,k*gl);}
 o=vec4(min(c,vec3(30.)),clamp(al,0.,1.));}`});
  this.mesh=new T.Mesh(new T.BufferGeometry,this.mat);this.mesh.frustumCulled=false;this.mesh.layers.set(1);this.mesh.renderOrder=9;this.mesh.wc=[X,(Z0+Z1)/2,-(Y0+Y1)/2,3,1];this.mesh.bb=[X-2.6,-.1,-Y1-1.5,X+2.6,Z1,-Y0+1.5];grp.add(this.mesh);this.reset()}
 reset(){this.st=0;this.S=null;this.whole()}
 // pieces: {P:[[y,z]..] outline, c centre, o offset, q turn, v, w, fix}
 build(){this.u.uCr.value=this.st?1:0;const S=this.S,th=.0025,p=[],n=[],g=[],ix=[],X=this.X,w=V(),m=V();for(const s of S){if(s.gone)continue;const k=s.P.length,add=(y,z,x,nx,ny,nz,e)=>{w.set(x,z-s.c[1],-(y-s.c[0]));m.set(nx,nz,-ny);if(s.q){w.applyQuaternion(s.q);m.applyQuaternion(s.q)}p.push(X+s.o.x+w.x,s.c[1]+s.o.y+w.y,-s.c[0]+s.o.z+w.z);n.push(m.x,m.y,m.z);g.push(y-this.Y0,z-this.Z0,e)};
   // the face as a fan: e runs from the rim (0) to the middle, in metres, so the crack can be drawn as a line of its own width
   let b=p.length/3;let my=0,mz=0;for(const q of s.P){my+=q[0]/k;mz+=q[1]/k}for(let i=0;i<k;i++){const a=s.P[i],c=s.P[(i+1)%k],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,h=this.st?Math.abs((c[0]-a[0])*(mz-a[1])-(c[1]-a[1])*(my-a[0]))/l:.4;add(a[0],a[1],0,1,0,0,0);add(c[0],c[1],0,1,0,0,0);add(my,mz,0,1,0,0,Math.min(h,.4));ix.push(b,b+1,b+2);b+=3}
   if(this.st)for(let i=0;i<k;i++){const a=s.P[i],c=s.P[(i+1)%k],dy=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dy,dz)||1;b=p.length/3;for(const[q,x]of[[a,-th],[c,-th],[c,th],[a,th]])add(q[0],q[1],x,0,dz/l,-dy/l,2);ix.push(b,b+1,b+2,b,b+2,b+3)}}
  const G=this.mesh.geometry;if(!G.attributes.position||G.attributes.position.count*3!=p.length){G.dispose();const H=this.mesh.geometry=new T.BufferGeometry;H.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));H.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));H.setAttribute('g',new T.BufferAttribute(new Float32Array(g),3));H.setIndex(ix)}else{G.attributes.position.array.set(p);G.attributes.normal.array.set(n);G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true}}
 whole(){const{Y0,Y1,Z0,Z1}=this;this.S=[{P:[[Y0,Z0],[Y1,Z0],[Y1,Z1],[Y0,Z1]],c:[(Y0+Y1)/2,(Z0+Z1)/2],o:V()}];this.build()}
 // rays from the point of impact, crossed by rings: the way a blunt blow breaks flat glass
 crack(y,z){const{Y0,Y1,Z0,Z1}=this,R=Math.random,cl=(P,ax,v,s)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[ax]-v)*s,db=(b[ax]-v)*s;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o},ar=P=>{let a=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];a+=P[i][0]*q[1]-q[0]*P[i][1]}return Math.abs(a/2)},rect=(P,a,b,c,d)=>cl(cl(cl(cl(P,0,a,1),0,b,-1),1,c,1),1,d,-1);
  y=Math.max(Y0+.25,Math.min(Y1-.25,y));z=Math.max(Z0+.35,Math.min(Z1-.35,z));this.hit=[y,z];const N=15,A=[],rr=[0,.045,.10,.19,.33,.55,.9,2.6],K=[];for(let i=0;i<N;i++)A.push((i+.75*(R()-.5))/N*6.2832);
  for(let i=0;i<=N;i++)K.push(rr.map((r,j)=>{const a=A[i%N]+(j>2?.10*(R()-.5):0),q=r*(j&&j<7?.8+.4*R():1);return[y+Math.cos(a)*q,z+Math.sin(a)*q]}));K[N]=K[0];this.S=[];
  const put=(P,fix)=>{const a=ar(P);if(a<2e-5)return;let cy=0,cz=0;for(const q of P){cy+=q[0];cz+=q[1]}cy/=P.length;cz/=P.length;this.S.push({P,c:[cy,cz],a,fix,o:V((R()-.5)*.0016,0,0),q:new T.Quaternion().setFromEuler(new T.Euler(0,(R()-.5)*.012,(R()-.5)*.012))})};
  for(let i=0;i<N;i++)for(let j=0;j<7;j++){const P=j?[K[i][j],K[i+1][j],K[i+1][j+1],K[i][j+1]]:[K[i][0],K[i][1],K[i+1][1]];
   // the edge is held by putty: teeth stay in the frame, most of them low ones break off when somebody climbs over
   const d=.02+.13*R()*R(),b=.012+.05*R()*R(),I=rect(P,Y0+d,Y1-d,Z0+b,Z1-d);if(I.length>2)put(I,0);if(d<.028)continue;for(const q of[rect(P,Y0,Y0+d,Z0,Z1),rect(P,Y1-d,Y1,Z0,Z1),rect(P,Y0+d,Y1-d,Z0,Z0+b),rect(P,Y0+d,Y1-d,Z1-d,Z1)])if(q.length>2)put(q,1)}
  this.st=1;this.build();this.snd.play('gknack',.9,{pos:[this.X,z,-y],wet:.5})}
 // every piece gets the push of the blow, falling off with the distance, then it is on its own
 shatter(dir=-1){const R=Math.random,[y,z]=this.hit;for(const s of this.S){if(s.fix)continue;const r=Math.hypot(s.c[0]-y,s.c[1]-z),k=Math.exp(-r*2.1);s.d=r*.05+R()*.05*(1+r*3);s.v=V(dir*(3.4*k+.35)*(.6+.8*R()),(1.1*k)*(R()-.2)+(s.c[1]-z)*.6*k,-(s.c[0]-y)*1.6*k+(R()-.5)*.5);s.w=V((R()-.5)*7,(R()-.5)*7,(R()-.5)*10*(.3+k));s.q??=new T.Quaternion}
  this.st=2;this.t=0;this.snd.play('gbruch',1,{pos:[this.X,z,-y],wet:.7})}
 step(dt){if(this.st!=2||dt<.001)return;this.t+=dt;let live=0;const dq=new T.Quaternion,fl=(x,yy)=>x<25.52?yh(x,yy)+.006:.006;for(const s of this.S){if(s.fix||s.still)continue;live=1;if((s.d-=dt)>0)continue;s.v.y-=9.81*dt;const dr=Math.exp(-dt*.25);s.v.x*=dr;s.v.z*=dr;s.o.addScaledVector(s.v,dt);const l=s.w.length();if(l>1e-3){dq.setFromAxisAngle(s.w.clone().divideScalar(l),l*dt);s.q.premultiply(dq)}
   const X=this.X+s.o.x,Y=s.c[1]+s.o.y,yy=s.c[0]-s.o.z,f=fl(X,yy),rad=Math.sqrt(s.a)*.35;if(Y<f+rad*.5&&s.v.y<0){if(s.v.y<-1.2&&!s.b){s.b=1;s.v.y*=-.16;s.v.x*=.5;s.v.z*=.5;s.w.multiplyScalar(.6);if(Math.random()<.2)this.snd.play('gkratz',.12,{pos:[X,Y,-yy],rate:.9+Math.random()*.5,wet:.5})}
     else{ // it tips over and stays
      const n=V(1,0,0).applyQuaternion(s.q),up=V(0,n.y<0?-1:1,0);const q=new T.Quaternion().setFromUnitVectors(n,up.lerp(n,.04).normalize());s.q.premultiply(new T.Quaternion().slerp(q,Math.min(1,dt*16)));s.o.y=Math.max(s.o.y,f+.003-s.c[1]);s.v.multiplyScalar(Math.exp(-dt*9));s.v.y=0;s.w.set(0,0,0);if((s.r=(s.r||0)+dt)>.5){s.still=1;s.o.y=f+.002+Math.random()*.003-s.c[1]}}}}
  if(live)this.build();else this.st=3}
}
// frame and sill of the window, baked into the works' own meshes
export function frame(W){const X=25.63,Y0=36.4,Y1=38,Z0=.95,Z1=2.6,m='friffel';for(const z of[Z0+.025,Z1-.025])W.box('Q',m,[X,37.2,z],[.035,.80,.025]);for(const y of[Y0+.025,Y1-.025])W.box('Q',m,[X,y,1.775],[.035,.025,.825]);W.box('Q','fboden',[25.76,37.2,.925],[.10,.86,.025]);
 for(const[y,z]of[[36.55,Z1-.05],[37.85,Z1-.05],[36.45,1.4],[37.95,1.4],[36.45,2.1],[37.95,2.1]])W.cyl('Q','metal',[X+.034,y,z],[X+.046,y,z],.012,8)}
// ---------- the crowbar in a gloved fist, swung in front of the camera
export class Bar{
 constructor(rifle,scn,W,G,tex){const q=W.J.crowbar_01,l=q.l[0],b=W.bytes,O=W.off,g=new T.BufferGeometry,p=new Uint16Array(b,O+l.p,l.n*4),ps=new Float32Array(l.n*3);for(let i=0;i<l.n;i++)for(let c=0;c<3;c++)ps[i*3+c]=p[i*4+c]/65535*q.o[3]+q.o[c];
  g.setAttribute('position',new T.BufferAttribute(ps,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b.slice(O+l.nr,O+l.nr+l.n*4)),4,true));g.setAttribute('auv',new T.BufferAttribute(new Float32Array(b.slice(O+l.uv,O+l.uv+l.n*8)),2));g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(O+l.x,O+l.x+l.i*2)),1));this.geo=g;
  this.mat=near=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{t:{value:tex[0]},r:{value:tex[1]},uVP:rifle.u.uVP,uCam:rifle.u.uCam,uAmbC:G.uAmbC,uFlP:G.uFlP,uFlD:G.uFlD,uFlC:G.uFlC,uBoP:G.uBoP,uBoC:G.uBoC},vertexShader:`in vec2 auv;out vec3 p,n;out vec2 u;uniform mat4 uVP,uCam;void main(){vec4 w=modelMatrix*vec4(position,1.);${near?'p=(uCam*w).xyz;n=mat3(uCam)*(mat3(modelMatrix)*normal);':'p=w.xyz;n=mat3(modelMatrix)*normal;'}u=auv;gl_Position=${near?'uVP*w;gl_Position.z=gl_Position.z*.06-gl_Position.w*.94;':'projectionMatrix*viewMatrix*w;'}}`,
   fragmentShader:`precision highp float;in vec3 p,n;in vec2 u;out vec4 o;uniform sampler2D t,r;uniform vec3 uFlP,uFlD,uFlC,uBoP,uBoC,uAmbC;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p),L=uFlP-p,c=texture(t,u).rgb;float ro=.35+.5*texture(r,u).z,d=length(L);L/=d;float a=acos(clamp(dot(-L,uFlD),-1.,1.)),I=max(exp(-a*a/.0072)+exp(-a*a/.075)*.2,.02);vec3 H=normalize(L+V);float s=pow(max(dot(N,H),0.),mix(160.,10.,ro))*mix(2.5,.15,ro);vec3 B=uBoP-p;o=vec4(min(uFlC*I/(d*d+.15)*(c/3.14+(c*.5+.03)*s)*max(dot(N,L),0.)+uAmbC*c*(.62+.38*N.y)+uAmbC*pow(1.-max(dot(N,V),0.),4.)*.10+uBoC*c*.28/(dot(B,B)+.45),vec3(40.)),1.);}`});
  this.root=new T.Group;this.root.matrixAutoUpdate=false;this.m=new T.Mesh(g,this.mat(1));this.m.frustumCulled=false;this.m.layers.set(2);this.m.renderOrder=-4;
  // the same glove as on the weapon, with bones of its own
  const h=rifle.gloveR,am=new T.Mesh(h.g,h.m);am.frustumCulled=false;am.layers.set(2);am.renderOrder=-4;this.root.add(this.m,am);const A=this.A=new Arm(am,false);this.fist=A.place([.10,-.30,.95],[-1,.05,.10],[.004,-.185,.0],[-.010,.030,-.045],{ix:[1.0,1.2,.8],md:[1.05,1.25,.85],rg:[1.1,1.3,.85],pk:[1.15,1.3,.85],th:[[.35,.05,.35],.55,.45]});A.solve(this.fist,V(.06,-.30,.30));this.root.visible=false;scn.add(this.root);this.t=-1}
 lay(grp,x,y,z,ax){const m=new T.Mesh(this.geo,this.mat(0));m.layers.set(1);m.position.set(x,z,-y);m.rotation.set(...ax);m.updateMatrix();m.wc=[x,z,-y,.35,1];grp.add(m);return m}
 swing(hit){this.t=0;this.hit=hit;this.root.visible=true}
 // out from below, back over the shoulder, through the glass, and away again
 step(dt,cam){if(this.t<0)return 0;this.t+=dt;const t=this.t,K=[[0,.30,-.62,-.30,-.5,.3,-.5],[.30,.27,-.02,-.36,.55,.25,-.75],[.50,.30,.03,-.30,.95,.35,-.95],[.62,.13,-.07,-.50,-.52,-.10,.18],[.68,.10,-.10,-.55,-.70,-.16,.28],[.86,.16,-.12,-.46,-.30,.02,-.05],[1.22,.34,-.68,-.30,-.4,.3,-.4]];let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],u=ss(0,1,(t-a[0])/(b[0]-a[0])),w=i==2?u*u*(2-u):u,v=j=>a[j]+(b[j]-a[j])*w;
  if(this.hit&&t>.645){const f=this.hit;this.hit=null;f()}if(t>K[6][0]){this.t=-1;this.root.visible=false;return 0}
  const M=new T.Matrix4().compose(V(v(1),v(2),v(3)),new T.Quaternion().setFromEuler(new T.Euler(v(4),v(5),v(6),'YXZ')),V(1,1,1));this.root.matrix.copy(M);this.A.solve(this.fist,V(.40,-.52,.10).applyMatrix4(M.invert()));this.root.matrixWorldNeedsUpdate=true;return 1}
}
