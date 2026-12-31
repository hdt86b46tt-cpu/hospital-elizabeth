// The people of level minus one: researchers in hoods and masks, guards in black plate, and those behind the bars, who are posed by hand.
import * as T from './three.module.min.js';
import{Crawler,Guard}from'./monster.js';
const V=(...a)=>new T.Vector3(...a),Q=new T.Quaternion,E=new T.Euler,M1=new T.Matrix4,sm=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
// rounded blocks (superellipsoids), each hanging on one bone
function shells(R,list,lod){const id=Object.fromEntries(R.m.b.map((b,i)=>[b.n,i])),src=R.gs[Math.min(lod,R.gs.length-1)],a=src.attributes,n0=a.position.count,P=[],N=[],U=[],J=[],K=[],I=[...src.index.array];
 for(const[bone,c,r,e=.5,k=12,to,cut,seg=[16,10]]of list){const b=id[bone],q=new T.Quaternion;if(to){const u=V(...R.m.b[id[to]].h).sub(V(...R.m.b[b].h)).normalize();q.setFromUnitVectors(V(0,-1,0),u)}const[su,sv]=seg,o=n0+P.length/3,p=(x,m)=>Math.sign(x)*Math.abs(x)**m;
  for(let j=0;j<=sv;j++)for(let i=0;i<=su;i++){const u=i/su*2*Math.PI,v=(j/sv-.5)*Math.PI,cu=Math.cos(u),s_=Math.sin(u),cv=Math.cos(v),sv_=Math.sin(v),x=V(p(cv,e)*p(cu,e)*r[0],p(sv_,e)*r[1],p(cv,e)*p(s_,e)*r[2]),n=V(p(cv,2-e)*p(cu,2-e)/r[0],p(sv_,2-e)/r[1],p(cv,2-e)*p(s_,2-e)/r[2]).normalize();if(k==11){const f=.0055*Math.sin(x.x*47+x.y*31+x.z*13)+.0045*Math.sin(x.y*83-x.x*29+x.z*41)+.003*Math.sin(x.z*97+x.y*53);x.addScaledVector(n,f)}x.applyQuaternion(q);n.applyQuaternion(q);P.push(x.x+c[0],x.y+c[1],x.z+c[2]);N.push(n.x,n.y,n.z);U.push(i/su,j/sv);J.push(b);K.push(k)}
  for(let j=0;j<sv;j++)for(let i=0;i<su;i++){const A=o+j*(su+1)+i,B=A+1,C=A+su+1,D=C+1;if(cut){const z=[A,B,C,D].map(v=>{const w=(v-n0)*3;return cut(P[w],P[w+1],P[w+2])});if(z.some(Boolean))continue}I.push(A,C,B,B,C,D)}}
 const g=new T.BufferGeometry,m=P.length/3,cat=(x,y,C,s)=>{const w=new C((n0+m)*s);w.set(x.array.subarray(0,n0*s));w.set(y,n0*s);return new T.BufferAttribute(w,s)},W=new Float32Array(m*4),j4=new Uint8Array(m*4);for(let i=0;i<m;i++){W[i*4]=1;j4[i*4]=J[i]}
 g.setAttribute('position',cat(a.position,P,Float32Array,3));g.setAttribute('normal',cat(a.normal,N,Float32Array,3));g.setAttribute('auv',cat(a.auv,U,Float32Array,2));g.setAttribute('aw',cat(a.aw,W,Float32Array,4));g.setAttribute('aj',cat(a.aj,j4,Uint8Array,4));g.setAttribute('ak',cat(a.ak,K,Uint8Array,1));g.setAttribute('ar',g.attributes.position);g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));return g}
const two=l=>l.flatMap(q=>q[0].endsWith('L')?[q,[q[0].slice(0,-1)+'R',[-q[1][0],q[1][1],q[1][2]],q[2],q[3],q[4],q[5]&&q[5].slice(0,-1)+'R',q[6],q[7]]]:[q]);
const HOOD=[['head',[0,1.590,-.012],[.128,.178,.158],.86,11,0,(x,y,z)=>z>.080&&y<1.675&&Math.abs(x)<.100||y<1.46,[34,26]],['head',[0,1.655,-.075],[.088,.105,.115],.9,11,0,0,[20,14]],['chest',[0,1.455,-.014],[.128,.085,.128],.85,11,0,0,[30,12]],['chest',[0,1.385,-.016],[.198,.075,.138],.75,11,0,(x,y,z)=>y<1.33,[30,10]],['chest',[0,1.19,-.165],[.115,.17,.055],.45,14],['chest',[.05,1.33,-.20],[.03,.05,.03],.8,12]];
const ARMOR=two([['head',[0,1.605,.0],[.158,.170,.178],.72,12,0,(x,y,z)=>z>.10&&y<1.665&&y>1.55&&Math.abs(x)<.13,[28,20]],['head',[0,1.605,.045],[.138,.070,.128],.6,13],['head',[0,1.495,.055],[.122,.075,.115],.5],['head',[0,1.765,-.01],[.035,.028,.13],.5],
 ['chest',[0,1.445,-.005],[.215,.085,.175],.5],['chest',[.105,1.285,.085],[.115,.135,.105],.36],['chest',[-.105,1.285,.085],[.115,.135,.105],.36],['chest',[0,1.265,-.09],[.235,.205,.125],.4],['chest',[0,1.24,-.235],[.165,.185,.070],.35],['chest',[.09,1.45,-.25],[.022,.16,.022],.8],
 ['spine',[0,1.095,.065],[.190,.048,.115],.4],['spine',[0,1.015,.065],[.180,.045,.112],.4],['spine',[0,1.055,-.07],[.200,.095,.105],.4],['hips',[0,.945,.01],[.222,.052,.170],.45],['hips',[0,.845,.095],[.085,.095,.055],.45],['hips',[.17,.87,.10],[.05,.07,.045],.35,14],['hips',[-.17,.87,.10],[.05,.07,.045],.35],
 ['uarmL',[.248,1.325,-.025],[.118,.088,.128],.62],['uarmL',[.262,1.235,-.030],[.100,.085,.108],.5,12,'farmL'],['farmL',[.345,.985,.010],[.072,.118,.074],.45,12,'handL'],['farmL',[.300,1.085,-.040],[.062,.058,.062],.7],['handL',[.402,.835,.062],[.040,.058,.052],.5,12,'fingL'],
 ['thighL',[.118,.745,.012],[.118,.165,.128],.45,12,'shinL'],['shinL',[.148,.490,.050],[.074,.080,.070],.6],['shinL',[.160,.290,-.018],[.084,.165,.102],.42,12,'footL'],['footL',[.182,.055,.020],[.078,.080,.165],.4]]);
export function outfits(R){return R.kit??={1:[1,2].map(l=>shells(R,HOOD,l)),2:[1,2].map(l=>shells(R,ARMOR,l))}}
// the mouth follows the loudness of the voice (vol), or moves by itself while he talks; now and then he blinks
export const mund=e=>{let bl=1+Math.random()*4;e.jaw=0;const s=e.t;return(dt,t)=>{const m=e.talk>0?Math.max(0,.012+.09*Math.abs(Math.sin(t*8.7+s))*(.55+.45*Math.sin(t*3.3+s*3))):(e.mouth||0),v=e.vol!=null&&e.talk>0;e.jaw=sm(e.jaw,v?.012+.105*e.vol*(.8+.2*Math.sin(t*7+s)):m,v?26:18,dt);if((bl-=dt>1?0:dt)<-.11)bl=1.8+Math.random()*4;e.u.uBl.value=bl<0&&!(e.u.uInf.value>.5)?1:0}};
// kit 1: researcher, 2: guard, 3: one of our own
export function person(R,kit,scale=1,dok){const w=kit==2&&R.wache,d=kit==1&&dok;if(w)R=w;if(d){R=d;kit=3}const c=new Guard(R,scale);c.kind='npc';c.free=1;c.u.uKit.value=kit;c.u.uVar.value.z=0;if(w){c.ab=.09;c.br=1.45}else if(d){const m=mund(c);c.mund=(dt,t)=>{if(c.talk>0)c.talk-=dt;m(dt,t)};c.dok=1}else if(kit<3){const g=outfits(R)[kit];c.lod=i=>{c.mesh.geometry=g[i>1?1:0]};c.lod(0)}c.nogun=1;const up=c.update.bind(c);c.update=(dt,t)=>{if(w&&c.gt)c.gt.sw=.135;up(dt,t);if(c.nogun)c.B[c.R.m.b.length-1].makeScale(0,0,0)};return c}
// ---------- poses: local rotations in degrees around the axes of the standing body. y: height of the hips
export const POSE={
 stand:{y:.92,spine:[4,0,0],chest:[8,0,0],uarmL:[4,0,10],uarmR:[4,0,-10],farmL:[-14,0,0],farmR:[-14,0,0]},
 wall:{y:.90,z:0,spine:[12,0,3],chest:[14,0,0],uarmL:[-10,0,14],uarmR:[8,0,-10],farmL:[-20,0,0],farmR:[-12,0,0],thighL:[-6,0,0],shinL:[10,0,0]},
 sit:{y:.13,z:-.05,spine:[20,0,0],chest:[24,0,0],thighL:[-118,0,4],thighR:[-112,0,-6],shinL:[128,0,0],shinR:[120,0,0],footL:[-8,0,0],footR:[-8,0,0],uarmL:[-62,0,-16],uarmR:[-58,0,18],farmL:[-34,0,-22],farmR:[-40,0,24]},
 chair:{y:.53,z:0,spine:[-6,0,0],chest:[10,0,0],thighL:[-86,0,6],thighR:[-86,0,-6],shinL:[84,0,0],shinR:[80,0,0],uarmL:[-22,0,8],uarmR:[-22,0,-8],farmL:[-58,0,-6],farmR:[-58,0,6]},
 kneel:{y:.44,z:0,spine:[14,0,0],chest:[26,0,0],thighL:[-52,0,6],thighR:[-58,0,-6],shinL:[138,0,0],shinR:[142,0,0],footL:[44,0,0],footR:[44,0,0],uarmL:[-30,0,4],uarmR:[-30,0,-4],farmL:[-84,0,-22],farmR:[-84,0,22]},
 // the patient of the scan stands and lies on his own measures
 stehen:{y:.92,spine:[4,0,0],chest:[8,0,0],uarmL:[4,0,-2],uarmR:[4,0,2],farmL:[-14,0,0],farmR:[-14,0,0]},
 lehnen:{y:.915,z:0,spine:[12,0,3],chest:[14,0,0],uarmL:[-10,0,4],uarmR:[8,0,0],farmL:[-20,0,0],farmR:[-12,0,0],thighL:[-6,0,0],shinL:[10,0,0]},
 liegen:{y:1.053,r:[-90,0,0],uarmL:[17,0,-8],uarmR:[17,0,8],farmL:[4,0,0],farmR:[4,0,0]},
 lie:{y:.96,r:[-90,0,0],spine:[0,0,0],uarmL:[0,0,-6],uarmR:[0,0,6],farmL:[-6,0,0],farmR:[-6,0,0]},
 bars:{y:.90,spine:[8,0,0],chest:[4,0,0],thighL:[-8,0,2],shinL:[14,0,0],uarmL:[-70,0,4],uarmR:[-84,0,-4],farmL:[-42,0,-8],farmR:[-34,0,8]},
 float:{y:.92,spine:[10,0,0],chest:[12,0,0],thighL:[-26,0,5],thighR:[-14,0,-5],shinL:[42,0,0],shinR:[30,0,0],footL:[30,0,0],footR:[34,0,0],uarmL:[-8,0,9],uarmR:[4,0,-11],farmL:[-26,0,-14],farmR:[-18,0,10]},
 float2:{y:.92,spine:[26,0,4],chest:[24,0,0],thighL:[-74,0,4],thighR:[-62,0,-4],shinL:[98,0,0],shinR:[88,0,0],footL:[30,0,0],footR:[24,0,0],uarmL:[-34,0,-4],uarmR:[-28,0,6],farmL:[-104,0,-14],farmR:[-110,0,10]},
 float3:{y:.92,spine:[-10,0,-4],chest:[-12,0,0],thighL:[6,0,6],thighR:[-10,0,-8],shinL:[20,0,0],shinR:[34,0,0],footL:[36,0,0],footR:[36,0,0],uarmL:[4,0,19],uarmR:[-6,0,-14],farmL:[-22,0,-16],farmR:[-26,0,12]}};
const R_=Math.PI/180;
export class Still extends Crawler{
 constructor(R,s,pose,rest=.3){super(R,s);this.kind='still';this.to=POSE[pose];this.rest=rest;const nb=R.m.b.length;this.Lq=Array.from({length:nb},()=>new T.Quaternion);this.root=V(0,this.to.y,this.to.z||0);this.rq=new T.Quaternion;this.k=1;this.nz=Math.random()*50;this.aim=1;this.thr=0;this.rx=0}
 go(p){this.to=POSE[p]}
 // drawn out along one bone: l lengthwise, t across
 stretch(n,to,l,t){const b=this.id[n],h=this.R.m.b[b].h,d=V();if(to){const e=this.R.m.b[this.id[to]].h;d.set(e[0]-h[0],e[1]-h[1],e[2]-h[2]).normalize()}else d.set(0,1,0);const k=l-t,a=[d.x,d.y,d.z],M=this.S[b]??=new T.Matrix4;M.set(t+k*a[0]*a[0],k*a[0]*a[1],k*a[0]*a[2],0,k*a[1]*a[0],t+k*a[1]*a[1],k*a[1]*a[2],0,k*a[2]*a[0],k*a[2]*a[1],t+k*a[2]*a[2],0,0,0,0,1);this.BI[b].copy(M).multiply(M1.makeTranslation(-h[0],-h[1],-h[2]))}
 // m 0: still a man in outline. 1: what the serum makes of him
 morph(m){if(this.mm==m)return;this.mm=m;const u=(l,t)=>[1+(l-1)*m,1+(t-1)*m];for(const s of'LR'){this.stretch('uarm'+s,'farm'+s,...u(1.34,.88));this.stretch('farm'+s,'hand'+s,...u(1.42,.86));this.stretch('hand'+s,'fing'+s,...u(1.45,1));this.stretch('fing'+s,0,...u(1.5,.95));this.stretch('shin'+s,'foot'+s,...u(1.12,.92))}this.stretch('neck','head',...u(1.7,.88));this.stretch('chest',0,...u(1.10,1.06));this.u.uHum.value=1-m}
 update(dt,time){const B=this.R.m.b,nb=B.length,P=this.to,g=Math.min(1,dt*4.5),th=this.thr,a=this.nz,w=(f,s)=>Math.sin(time*f+s+a)*.6+Math.sin(time*f*2.3+s*2.1+a)*.4;this.near=sm(this.near,this.rx>0?1:0,8,dt);
  if(this.rx>0&&this.look){ // all of them at once: a short jerk, then nothing moves any more
   const e=V().setFromMatrixPosition(M1.multiplyMatrices(this.mesh.matrixWorld,this.W[this.id.head]));e.subVectors(this.look,e);let y=Math.atan2(e.x,e.z)-this.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));this.hy=sm(this.hy,Math.max(-1.45,Math.min(1.45,y)),13,dt);this.hpt=sm(this.hpt,Math.max(-.6,Math.min(.6,Math.atan2(e.y,Math.hypot(e.x,e.z)))),13,dt);this.hr=sm(this.hr||0,.22*(a%2>1?1:-1),7,dt);this.vy=this.vr=0;this.jaw=sm(this.jaw,this.jt,9,dt)}else{const l=this.look;this.look=null;this.head(dt*(.35+this.rest),time);this.look=l}
  for(let b=0;b<nb;b++){const n=B[b].n,p=P[n]||[0,0,0];let x=p[0],y=p[1],z=p[2];const k=this.rest*(this.rx>0?.15:1);if(n=='chest'){x+=2.2*Math.sin(time*1.7+a)+k*4*w(.8,1)+th*14*w(17,2);y+=k*5*w(.6,3)+th*10*w(13,4)+this.hy*9}if(n=='spine'){x+=k*3*w(.5,7)-th*16*Math.max(0,w(9,5));y+=th*8*w(11,1)}
   if(/arm|hand|thigh|shin/.test(n)){x+=k*4*w(.9,b)+th*16*w(15,b*1.7);z+=k*2*w(.7,b*2)+th*9*w(12,b)}if(/fing/.test(n))x+=(k*18+th*40)*w(3.1+th*9,b)+(P.grip||0);if(n=='jaw'){this.Lq[b].setFromEuler(E.set(Math.min(this.jaw,.95),0,0));continue}
   if(b==0){if(P.r){x+=P.r[0];y+=P.r[1]}x+=th*4*w(14,9)}Q.setFromEuler(E.set(x*R_,y*R_,z*R_,'XYZ'));dt>1?this.Lq[b].copy(Q):this.Lq[b].slerp(Q,g+(th>0?.4:0))}
  this.root.lerp(V1.set(0,P.y+.004*Math.sin(time*1.7+a)+(this.fl?.05*Math.sin(time*.7+a):0),P.z||0),dt>1?1:g);this.mot?.(dt,time);{const r=this.hr||0,p=this.hpt;this.hr=r+(this.tl?.[1]||0);this.hpt=p+(this.tl?.[0]||0);this.fk(0,this.aim?1:0);this.hr=r;this.hpt=p}
  this.mesh.position.copy(this.pos);this.mesh.rotation.set(0,this.yaw,0);this.mesh.updateMatrixWorld(true);this.arms?.(this,dt);this.skin();for(const g of this.grf||[])g(time)}
 // what the serum has made of this one. st: length and girth per bone, cut: gone, tw: bent, lump: growths [x,y,z,r] on the body at rest, ti: colour of the skin, tl: how the head hangs, gr: what has grown where it does not belong
 mutate(m){for(const n in m.st||{}){const[a,b,to]=m.st[n];this.stretch(n,to||NEXT[n.replace(/[LR]$/,'')]?.replace('*',n.slice(-1)),a,b)}
  for(const n of m.cut||[])this.stretch(n,0,.03,.03);
  if(m.tw){const p=this.to={...this.to};for(const n in m.tw)p[n]=(p[n]||[0,0,0]).map((v,i)=>v+m.tw[n][i])}
  (m.lump||[]).forEach((v,i)=>this.u.uMu.value[i].set(...v));if(m.ti)this.u.uTi.value.set(...m.ti);if(m.tl)this.tl=m.tl.map(v=>v*R_);if(m.rib)this.rib=m.rib;this.grf=(m.gr||[]).map(g=>graft(this,g));return this}
}
const NEXT={uarm:'farm*',farm:'hand*',hand:'fing*',thigh:'shin*',shin:'foot*',neck:'head'};
// a second head, an arm too many: the same flesh once more, only the part of it, hung on another bone
function graft(e,{part,root,on,at,rot,s=1,tw=0}){const R=e.R,key=part.join(),set=new Set(part.map(n=>e.id[n])),C=R.cutg??={};
 if(!C[key]){const g=R.gs[Math.min(1,R.gs.length-1)],a=g.attributes,ix=g.index.array,I=[],ok=i=>{const k=a.ak.array[i];if(k>.5&&k<1.5||k>14.5&&k<15.5||k>16.5)return 0;let w=0,t=0;for(let q=0;q<4;q++){const v=a.aw.array[i*4+q];t+=v;if(set.has(a.aj.array[i*4+q]))w+=v}return w>t*.45};for(let i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))I.push(ix[i],ix[i+1],ix[i+2]);const q=C[key]=new T.BufferGeometry;for(const n in a)q.setAttribute(n,a[n]);q.setIndex(new T.BufferAttribute(new Uint32Array(I),1))}
 const B=e.B.map(()=>new T.Matrix4),o0=e.mesh.material,m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:o0.vertexShader,fragmentShader:o0.fragmentShader,defines:{...o0.defines},uniforms:{...e.u,uB:{value:B},uMu:{value:e.u.uMu.value.map(()=>new T.Vector4(0,0,0,0))}},side:T.DoubleSide,alphaToCoverage:o0.alphaToCoverage});const o=new T.Mesh(C[key],m);o.frustumCulled=false;o.layers.set(1);e.mesh.add(o);(e.kids??=[]).push(o);
 const L=new T.Matrix4,q=new T.Quaternion,sc=V(s,s,s),p=V(...at),X=new T.Matrix4,I=new T.Matrix4,ir=e.id[root],io=e.id[on],nb=R.m.b.length;
 return t=>{const w=tw*(Math.sin(t*1.3+e.nz)+.5*Math.sin(t*3.7+e.nz*2)+(e.thr||0)*3*Math.sin(t*17));q.setFromEuler(E.set((rot[0]+w)*R_,(rot[1]+w*.6)*R_,rot[2]*R_));L.compose(p,q,sc);X.multiplyMatrices(e.W[io],L);I.copy(e.W[ir]).invert();const Y=M1.multiplyMatrices(X,I);for(let b=0;b<nb;b++)set.has(b)?B[b].multiplyMatrices(Y,e.B[b]):B[b].multiplyMatrices(X,e.BI[ir])}}
const HD=['neck','head','jaw'],ARM=s=>['uarm','farm','hand','fing'].map(n=>n+s);
// twelve cells, twelve failures of the same serum. No two alike, none much larger than a man
export const MUT=[
 // 1: both hands gone, the arms end in swollen clubs
 {s:.95,cut:['handL','fingL','handR','fingR'],st:{farmL:[.78,1.25],farmR:[1.05,.8]},lump:[[.40,.86,.04,.13],[-.40,.86,.04,.10],[.02,1.33,-.13,.15],[.09,1.62,.03,.075]],ti:[.1,-.25,-.25],tl:[14,24]},
 // 2: skull blown up on one side, neck too thin for it
 {s:.90,st:{head:[1.22,1.34],jaw:[1.1,1.25],neck:[1.5,.62],handR:[.6,.7],fingR:[.45,.6]},lump:[[.085,1.67,-.02,.12],[-.05,1.72,-.05,.09],[-.06,1.60,.09,.05]],ti:[-.1,-.15,.05],tl:[22,-34]},
 // 3: one arm down to the shin, the other a stump at the elbow
 {s:1.10,cut:['farmR','handR','fingR'],st:{uarmL:[1.5,.8],farmL:[1.75,.72],handL:[1.7,.8],fingL:[2.1,.7],uarmR:[.8,1.15]},lump:[[-.29,1.10,-.03,.12],[.13,1.36,-.08,.14],[-.05,1.2,.10,.08]],tl:[8,30],tw:{chest:[6,0,-14]}},
 // 4: a second head out of the shoulder
 {s:1.0,st:{uarmL:[1.2,.85],farmL:[1.3,.8],handL:[1.2,1],fingL:[1.6,.8]},cut:['handR','fingR'],lump:[[.13,1.40,-.03,.13],[-.40,.86,.04,.10],[0,1.36,-.13,.13]],gr:[{part:HD,root:'neck',on:'chest',at:[.115,.17,-.01],rot:[28,38,-46],s:.80,tw:7}],tl:[6,24],ti:[.08,-.1,-.1]},
 // 5: shrunken head on a body that went on growing
 {s:1.08,st:{head:[.76,.74],jaw:[.8,.8],neck:[1.9,.7],handL:[1.5,1.5],fingL:[1.3,1.5],handR:[.5,.8],fingR:[.3,.7]},rib:[.22,.30],lump:[[0,1.32,-.14,.18],[.17,1.38,-.04,.10],[-.12,1.12,.10,.10]],ti:[-.2,-.1,-.1],tl:[26,-14]},
 // 6: hands on backwards, fingers like twigs, the back open into a hump
 {s:.92,st:{fingL:[2.6,.55],fingR:[2.3,.5],handL:[1.2,.7],handR:[1.2,.7]},tw:{handL:[-95,0,30],handR:[-80,0,-40],fingL:[-50,0,0],fingR:[-60,0,0],chest:[16,0,0]},lump:[[.05,1.36,-.14,.20],[-.08,1.22,-.14,.13],[.05,1.66,-.08,.07]],tl:[-10,-38]},
 // 7: at the bars. One stump, one hand far too large
 {s:1.06,cut:['handL','fingL'],st:{handR:[1.7,1.75],fingR:[1.9,1.6],farmR:[1.3,1.2],farmL:[.8,.9],neck:[1.8,.8]},lump:[[.40,.86,.04,.095],[-.35,.98,.0,.11],[.06,1.61,.10,.07],[-.13,1.37,-.05,.13]],tl:[0,32],ti:[.05,-.2,-.2]},
 // 8: a third arm from the ribs, it does not obey
 {s:.98,cut:['fingR'],st:{handR:[.7,.8],head:[1.05,.88]},gr:[{part:ARM('L'),root:'uarmL',on:'chest',at:[.10,-.02,.05],rot:[-50,10,38],s:.74,tw:12},{part:ARM('R'),root:'uarmR',on:'spine',at:[-.10,.04,.04],rot:[-20,-30,-60],s:.45,tw:18}],lump:[[.13,1.18,.03,.11],[-.12,1.10,.03,.10],[-.07,1.65,.05,.06]],tl:[18,20]},
 // 9: neck like a hose, no lower face left to close
 {s:1.12,st:{neck:[3.1,.60],jaw:[1.75,1.05],head:[1.05,.86],uarmR:[.7,.8],farmR:[.55,.8],handR:[.6,.7],fingR:[.5,.6],farmL:[1.5,.75]},lump:[[.03,1.37,-.09,.14],[-.17,1.36,-.03,.10]],tl:[20,42],ti:[-.15,-.2,-.05]},
 // 10: everything has slipped to one side
 {s:.88,st:{uarmL:[1.35,1.5],farmL:[1.25,1.7],handL:[1.3,1.6],fingL:[1.2,1.5],uarmR:[.75,.62],farmR:[.62,.6]},cut:['handR','fingR'],lump:[[.20,1.33,-.04,.17],[.34,1.02,-.03,.12],[.05,1.33,-.13,.15],[.07,1.60,.08,.07],[-.40,.86,.04,.07]],tw:{spine:[0,0,-14],chest:[6,0,-10]},tl:[8,-30],ti:[.12,-.28,-.28]},
 // 11: at the bars. Fingers fallen off, two faces that breathe in turn
 {s:1.02,cut:['fingL','fingR'],st:{handL:[.85,1.1],handR:[.75,.9],neck:[1.5,.9]},gr:[{part:['head','jaw'],root:'head',on:'head',at:[-.085,-.015,.012],rot:[10,-62,16],s:.86,tw:5}],lump:[[.42,.79,.07,.075],[-.42,.79,.07,.065],[.0,1.38,-.12,.15],[.12,1.2,.08,.08]],tl:[2,16],ti:[.05,-.12,-.12]},
 // 12: stood like a man for the longest time. The face has grown shut
 {s:1.04,cut:['handL','fingL'],st:{farmL:[.9,.8],farmR:[1.5,.8],handR:[1.5,.9],fingR:[2.3,.65],head:[1.16,.92],thighR:[1,.8]},lump:[[.025,1.63,.10,.085],[-.035,1.58,.11,.07],[.40,.86,.04,.10],[-.06,1.70,.03,.07],[.10,1.36,-.10,.14]],tl:[14,-26],ti:[-.05,-.2,-.15]}];
const V1=V();
// a pose cast into plain triangles, for the many behind glass
export function cast(R,pose,lod,morph=.6){const c=new Still(R,1,pose,0);c.morph(morph);c.aim=1;c.hpt=.45;c.hr=.2;c.head=()=>{};c.update(9,1);c.mesh.material.dispose();const s=R.gs[Math.min(lod,R.gs.length-1)],a=s.attributes,map=new Map,P=[],N=[],K=[],I=[],M=new T.Matrix4,v=V(),n=V(),t=V(),e=V();
 for(const i of s.index.array){const k=a.ak.array[i];let j=map.get(i);if(j==null){map.set(i,j=P.length/3);v.set(0,0,0);n.set(0,0,0);for(let q=0;q<4;q++){const w=a.aw.array[i*4+q];if(!w)continue;M.copy(c.B[a.aj.array[i*4+q]]);t.fromBufferAttribute(a.position,i).applyMatrix4(M);v.addScaledVector(t,w);e.fromBufferAttribute(a.normal,i).transformDirection(M);n.addScaledVector(e,w)}n.normalize();P.push(v.x,v.y,v.z);N.push(n.x*127,n.y*127,n.z*127,0);K.push(k)}I.push(j)}
 const J=[];for(let i=0;i<I.length;i+=3)if(K[I[i]]<9.5)J.push(I[i],I[i+1],I[i+2]);return{p:new Float32Array(P),n:new Int8Array(N),k:new Uint8Array(K),i:P.length/3<65536?new Uint16Array(J):new Uint32Array(J)}}

// both hands in the machine in front of him, as long as nobody disturbs him
export function busy(c){let k=0;c.arms=(e,dt)=>{k=sm(k,e.st=='work'&&e.dead<0?1:0,5,dt);if(k<.01)return;const t=e.t*2.2;for(const s of'LR'){const g=s=='L'?1:-1,a=V(g*.13+.03*Math.sin(t*.7+g),.90+.05*Math.sin(t*(g>0?.4:1.9)),.44+.05*Math.sin(t*1.9+g));e.reach(['uarm'+s,'farm'+s,'hand'+s,'fing'+s],a,V(g*.9,-.8,-.2),k,V(-g*.3,-.3,1).normalize(),0)}};return c}
