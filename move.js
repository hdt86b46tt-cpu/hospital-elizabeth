// How the creatures carry their weight. Every hand, knee and foot that touches the floor is nailed to a place in the world until it is lifted again;
// the trunk hangs between those places on springs, and the joints are solved last. Used by monster.js, steering helpers by game.js.
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q0=()=>new T.Quaternion,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},sm=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt)),mix=(a,b,t)=>a+(b-a)*t,fr=x=>x-Math.floor(x),hy=Math.hypot;
export const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const wob=(t,s)=>Math.sin(t*1.13+s)*.5+Math.sin(t*2.37+s*2.1)*.3+Math.sin(t*.51+s*3.7)*.6;
// damped spring on o[k], its speed lives in o[k+'_']
export const spr=(o,k,g,w,z,dt)=>{let x=o[k]||0,v=o[k+'_']||0;const n=Math.max(1,Math.ceil(dt*w*6)),h=dt/n;for(let i=0;i<n;i++){v+=((g-x)*w*w-2*z*w*v)*h;x+=v*h}o[k]=x;o[k+'_']=v;return x};
// what a hand really lands on: single treads on the stairs, low rubble, the forest floor
export function ground(L,x,z){const y=-z;let h=-9,s=null;for(const f of L.fl)if(x>=f[0]&&x<=f[2]&&y>=f[1]&&y<=f[3]){const v=f[4]==f[5]?f[4]:f[4]+(f[5]-f[4])*(y-f[1])/(f[3]-f[1]);if(v>h){h=v;s=f}}
 if(!s||h<-.1&&y<-.3)h=L.floorAt(x,z);else if(s[4]!=s[5]){const n=11,i=cl(Math.floor((y-s[1])/(s[3]-s[1])*n),0,n-1);h=s[5]>s[4]?s[4]+(i+1)*.16:s[5]+(n-i)*.16}
 for(const c of L.cell(x,z))if(x>c[0]&&x<c[2]&&z>c[1]&&z<c[3]&&c[4]<h+.12&&c[5]>h&&c[5]<h+.32)h=c[5];return h}
// ---- steering: a body has to be turned and stopped, it does not simply point somewhere else
export function turnTo(e,a,turn,dt,acc=16){if(dt<=0)return;const s=Math.sign(a),m=Math.abs(a),g=s*Math.min(turn,Math.sqrt(2*acc*.45*m),m*7),w=e.w||0,d=cl(g-w,-acc*dt,acc*dt);e.w=w+d;e.yaw+=cl(e.w*dt,-Math.max(m,.002),Math.max(m,.002))}
export function pace(e,sp,dt,up=5.5,dn=9){const w=sp>(e.v||0)?up:dn,n=Math.max(1,Math.ceil(dt*60)),h=dt/n;let v=e.v||0,a=e.va||0;for(let i=0;i<n;i++){a+=((sp-v)*w*w-2*w*a)*h;v+=a*h}e.v=v;e.va=a}
// heading that leads past trunks and posts before the shoulder touches them
export function around(L,e,a,dist,rad,dt){if((e.fe=(e.fe||0)-dt)<0){e.fe=.09+Math.random()*.05;let b=0,bc=1e9;const fy=e.pos.y;for(const o of[0,.3,-.3,.62,-.62,.98,-.98,1.4,-1.4]){const y=e.yaw+a+o,sx=Math.sin(y),sz=Math.cos(y);let c=Math.abs(o)+Math.abs(o-(e.fo||0))*.35+(o*(e.gt?.sd||1)<0?.05:0);for(let s=.35;s<=dist;s+=.27){const x=e.pos.x+sx*s,z=e.pos.z+sz*s;let hit=0;for(const[p,q,r,t,y0,y1]of L.cell(x,z)){if(y0>fy+1.4||y1<fy+.33)continue;const dx=x-Math.max(p,Math.min(x,r)),dz=z-Math.max(q,Math.min(z,t));if(dx*dx+dz*dz<rad*rad){hit=1;break}}if(hit){c+=4*(1.15-s/dist);break}}if(c<bc){bc=c;b=o}}e.fg=b}
 e.fo=sm(e.fo||0,e.fg||0,7,dt);return a+e.fo}
// nobody walks through anybody: long bodies are kept apart as capsules, pushed softly
export function spread(F,dt){for(const e of F)e.px=e.pz=0;for(let i=0;i<F.length;i++){const a=F[i];if(a.dead>=0||a.dt>=0||a.off||!a.act)continue;for(let j=i+1;j<F.length;j++){const b=F[j];if(b.dead>=0||b.dt>=0||b.off||!b.act||Math.abs(a.pos.x-b.pos.x)>2.2||Math.abs(a.pos.z-b.pos.z)>2.2||Math.abs(a.pos.y-b.pos.y)>1.5)continue;const la=a.kind=='crawler'?.5:.05,lb=b.kind=='crawler'?.5:.05,ax=Math.sin(a.yaw)*la,az=Math.cos(a.yaw)*la,bx=Math.sin(b.yaw)*lb,bz=Math.cos(b.yaw)*lb;let m=9,mx=0,mz=0,ka=0,kb=0;for(const s of[-.45,.25,1])for(const t of[-.45,.25,1]){const x=a.pos.x+ax*s-b.pos.x-bx*t,z=a.pos.z+az*s-b.pos.z-bz*t,d=hy(x,z);if(d<m){m=d;mx=x;mz=z;ka=s;kb=t}}const r=a.kind=='tall'||b.kind=='tall'?.72:.62;if(m>=r)continue;if(m<.02){mx=.02;mz=.01;m=.022}const p=(r-m)/m*3.2;for(const[e,s]of[[a,1],[b,-1]])if(!e.bp){e.px+=mx*p*s;e.pz+=mz*p*s}}}
 for(const e of F){const l=hy(e.px,e.pz),k=l>.7?.7/l:1;e.qx=sm(e.qx||0,e.px*k,9,dt);e.qz=sm(e.qz||0,e.pz*k,9,dt);if(!e.bp&&(e.qx||e.qz)){e.pos.x+=e.qx*dt;e.pos.z+=e.qz*dt}}}
// the head end of a crawling body does not enter the wall either
export function nose(L,e,dt){const f=.40,x=Math.sin(e.yaw),z=Math.cos(e.yaw),p={x:e.pos.x+x*f,z:e.pos.z+z*f},a=p.x,b=p.z;L.collide(p,e.pos.y,.17,1,dt);const dx=p.x-a,dz=p.z-b;if(!dx&&!dz)return;const k=1-Math.exp(-dt*14);e.pos.x+=dx*k;e.pos.z+=dz*k;e.w=(e.w||0)+(dx*z-dz*x)*dt*60}

// ---- shared by all bodies
const M=new T.Matrix4,A=V(),B=V(),C=V(),QA=q0(),QB=q0(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const arc=(a,b,w)=>a.applyQuaternion(q0().slerp(QA.setFromUnitVectors(a,b),w));
const qypr=(y,r,p,o=q0())=>o.setFromAxisAngle(Y,y).multiply(QA.setFromAxisAngle(Z,r)).multiply(QA.setFromAxisAngle(X,p));
class Body{
 constructor(e){this.e=e;this.sc=1;this.v=V();this.ac=V();this.w=0;this.o=null;this.mv=0;this.ph=Math.random();this.s0=Math.random()*50;this.tm=0;this.sd=Math.random()<.5?1:-1;this.hv={};for(const n of['hips','spine','chest','neck','head'])this.hv[n]={x:0,y:0,z:0};this.k={x:0,y:0,z:0};
  this.sz=.92+Math.random()*.17;this.wd=.92+Math.random()*.2;this.ir=.05+Math.random()*.07;this.lp=Math.random()<.62?.25+Math.random()*.6:.08;this.bf=Math.random();this.g=0;
  const R=e.R.m.b,h=n=>V(...R[e.id[n]].h);this.d={};for(const[a,b]of[['thighL','shinL'],['shinL','footL'],['thighR','shinR'],['shinR','footR'],['uarmL','farmL'],['farmL','handL'],['uarmR','farmR'],['farmR','handR'],['handL','fingL'],['handR','fingR']])this.d[a]=h(b).sub(h(a));this.dn={};for(const n in this.d)this.dn[n]=this.d[n].clone().normalize()}
 len(n){return A.copy(this.d[n]).applyMatrix4(this.e.S[this.e.id[n]]||M.identity()).length()}
 gy(x,z){const L=this.e.L;return L?ground(L,x,z):this.e.pos.y}
 // the speed of the body is read from where it really went: a wall, a push or a blow all count
 track(dt){const e=this.e,p=e.pos,o=this.o;if(!o||hy(p.x-o.x,p.z-o.z)>.45||Math.abs(p.y-o.y)>1.2){this.o=p.clone();this.yo=e.yaw;this.v.set(0,0,0);this.ac.set(0,0,0);this.w=0;return this.plant()}
  if(dt<.002)return;const k=1-Math.exp(-dt*20),vx=(p.x-o.x)/dt,vz=(p.z-o.z)/dt,ox=this.v.x,oz=this.v.z;this.v.x+=(vx-ox)*k;this.v.z+=(vz-oz)*k;const j=1-Math.exp(-dt*9);this.ac.x+=((this.v.x-ox)/dt-this.ac.x)*j;this.ac.z+=((this.v.z-oz)/dt-this.ac.z)*j;this.w+=(wrapA(e.yaw-this.yo)/dt-this.w)*(1-Math.exp(-dt*12));o.copy(p);this.yo=e.yaw;this.tm+=dt}
 // world <-> body
 loc(w,o=V()){const e=this.e,x=w.x-e.pos.x,z=w.z-e.pos.z,c=Math.cos(e.yaw),s=Math.sin(e.yaw),k=1/this.sc;return o.set((x*c-z*s)*k,(w.y-e.pos.y)*k,(x*s+z*c)*k)}
 wor(x,z,yaw=this.e.yaw,px=this.e.pos.x,pz=this.e.pos.z,o=V()){const c=Math.cos(yaw)*this.sc,s=Math.sin(yaw)*this.sc;return o.set(px+x*c+z*s,0,pz-x*s+z*c)}
 plant(){for(const l of this.l){this.place(l);l.st=1;l.t=1;l.ag=9;l.ld=1;l.al=0;l.fr=0}this.mv=0;for(const k in this.k)this.k[k]=0}
 place(l){const e=this.e,n=this.neutral(l);this.wor(n.x,n.z,e.yaw,e.pos.x,e.pos.z,l.p);l.p.y=this.gy(l.p.x,l.p.z);l.y=e.yaw+n.y;l.p1.copy(l.p);l.p0.copy(l.p);l.y0=l.y1=l.y}
 // one step of all contacts. fq: cycles per second, du: share of the cycle on the floor
 steps(dt,sp,fq){const e=this.e,br=this.upr&&!this.tall&&this.af<-.4,mv=sp>(br?.35:this.mv?.05:.10)?1:0,L=this.l;let air=0;for(const l of L)if(!l.st)air++;if(mv&&!this.mv){let b=L[0],bd=-9;const fx=this.v.x/sp,fz=this.v.z/sp;for(const l of L){if(l.h===0)continue;const n=this.neutral(l),w=this.wor(n.x,n.z,e.yaw,e.pos.x,e.pos.z,B),d=(w.x-l.p.x)*fx+(w.z-l.p.z)*fz+(l.sx==this.sd?.05:0);if(d>bd){bd=d;b=l}}this.ph=b.td+this.duty(b)+(this.upr&&!this.tall?this.st0:.01)}this.mv=mv;
  if(mv)this.ph+=fq*dt*(1+this.ir*wob(this.tm*1.7,this.s0));this.fg=(this.fg??2)-dt;
  for(const l of L){const du=this.duty(l),q=fr(this.ph-l.td),n=this.neutral(l);l.q=q;l.du=du;l.ag+=dt;
   if(l.st==2)continue; // held free of the floor
   if(l.st==1){const w=this.wor(n.x,n.z,e.yaw,e.pos.x,e.pos.z,B),er=hy(w.x-l.p.x,w.z-l.p.z),ye=Math.abs(wrapA(e.yaw+n.y-l.y)),mate=L[l.m];let d=0;l.er=er;
    if(mv&&q>=du&&1-q>(1-du)*.45&&(!this.upr||mate.st||sp>1.7))d=cl((1-q)/fq,.17,this.tall?.95:this.upr?.55:.5);else if((er>l.far||ye>1.1)&&mate.st&&(!mv||mate.ag>.05))d=cl(.55*(1-du)/Math.max(fq,.5),.17,.34);else if(br&&mate.st&&air<1&&mate.ag>.04&&er>.26*this.sc&&(w.x-l.p.x)*this.v.x+(w.z-l.p.z)*this.v.z>0)d=.34;
    else if(!mv&&mate.st&&air<1&&(er>l.near||ye>.42))d=(.30+.12*Math.random())*(this.slo||1);
    else if(!mv&&!air&&this.fg<0&&l.h&&this.fid){this.fg=1.4+Math.random()*4.5;if(Math.random()<.6){d=.34+Math.random()*.2;l.fx=(Math.random()-.5)*.12;l.fz=(Math.random()-.35)*.14}}
    if(d&&!e.stiff){if(!mv&&this.upr)d=Math.max(.19,d/(1+Math.abs(this.w)*.45));l.st=0;l.t=0;l.dy=0;l.dur=d;l.p0.copy(l.p);l.y0=l.y;l.a0=l.al;air++;if(mv)l.fx=l.fz=0;l.jx=(Math.random()-.5)*l.jit;l.jz=(Math.random()-.5)*l.jit;this.lift?.(l);l.nw=1}}
   if(!l.st){l.t=Math.min(1,l.t+dt/l.dur);const t=l.t;if(t<.9||l.nw){const f0=l.nw,bx=l.p1.x,bz=l.p1.z,by=l.y1;l.nw=0;const T1=(1-t)*l.dur,ts=mv?du/fq*.5:0,k=Math.min(ts,sp>.01?l.trv/sp:0),yw=e.yaw+this.w*(this.upr&&!mv?T1+.14:Math.min(.25,T1+k*.5)),aT=this.upr&&!this.tall&&mv?Math.min(.4,T1+k*.25):0,aS=sp>.02?cl(1+(this.ac.x*this.v.x+this.ac.z*this.v.z)/(sp*sp)*aT*.7,.15,3):1,vx=this.v.x*aS,vz=this.v.z*aS,x=e.pos.x+(this.v.x+vx)*.5*T1,z=e.pos.z+(this.v.z+vz)*.5*T1;this.wor(n.x+l.jx+(l.fx||0),n.z+l.jz+(l.fz||0),yw,x,z,l.p1);l.p1.x+=vx*k;l.p1.z+=vz*k;if(e.L&&!e.hop){const s=l.p1;e.L.collide(s,e.pos.y,.075)}l.y1=yw+n.y;if(!f0){const k=1-Math.exp(-dt*11);l.p1.x=bx+(l.p1.x-bx)*k;l.p1.z=bz+(l.p1.z-bz)*k;l.y1=by+wrapA(l.y1-by)*(1-Math.exp(-dt*22))}l.p1.y=this.hold(l,l.p1)}
    const h=ss(0,.93,t),g=mix(l.p0.y,l.p1.y,h),x=mix(l.p0.x,l.p1.x,h),z=mix(l.p0.z,l.p1.z,h);let y=Math.max(g,t>.12&&t<.9?this.hold(l,B.set(x,0,z))+.012:-99);l.p.set(x,y+l.up*(l.lf??1)*Math.sin(Math.PI*Math.pow(t,.72)),z);l.dy=(l.dy||0)+wrapA(l.y1-l.y0-(l.dy||0));l.y=l.y0+l.dy*h;
    if(t>=1){l.st=1;l.p.copy(l.p1);l.y=l.y1;l.ag=0;l.fx=l.fz=0;this.land(l,sp)}}
   l.s1=l.st==1&&mv?(q>du&&l.ag*fq<.3?0:Math.min(1.1,q/du)):0;l.ld=l.st==1?ss(-.01,.09,l.ag)*(mv?1-ss(.84,1.02,l.s1):1)*(1-(l.hu||0)*.5):0}}
 hold(l,p){return this.gy(p.x,p.z)}
 // a blow: turns the trunk about the joint below it, pushes the whole body, knocks a carrying limb off the floor
 hit(n,d,f=1){const e=this.e,D=A.copy(d);{const c=Math.cos(e.yaw),s=Math.sin(e.yaw);D.set(d.x*c-d.z*s,d.y,d.x*s+d.z*c)}const j={head:['neck','head'],neck:['neck','chest'],chest:['chest','spine'],spine:['spine','chest'],hips:['hips','spine']}[n]||[/arm|hand/.test(n)?'chest':'hips'],lim=/arm|hand|thigh|shin|foot/.test(n),r=B.setFromMatrixPosition(e.W[e.id[n]]).sub(C.setFromMatrixPosition(e.W[0])).normalize();if(n=='head'||n=='neck')r.set(0,.8,.5);const q=C.crossVectors(r,D);j.forEach((b,i)=>{const h=this.hv[b],k=f*(b=='head'?11:b=='neck'?8:b=='hips'?3.5:5.5)*(i?.55:1)*(lim?.6:1);h.x_=(h.x_||0)+q.x*k;h.y_=(h.y_||0)+q.y*k+(Math.random()-.5)*k*.35;h.z_=(h.z_||0)+q.z*k});
  this.k.x_=(this.k.x_||0)+D.x*f*1.1;this.k.y_=(this.k.y_||0)-Math.abs(f)*.55;this.k.z_=(this.k.z_||0)+D.z*f*1.1;if(lim&&!(this.upr&&/arm|hand/.test(n))){const s=n.slice(-1),l=this.l.find(l=>l.s==s&&(/arm|hand/.test(n)?l.h:!l.h))||this.l.find(l=>l.s==s);l.hu=Math.min(1,(l.hu||0)+.45*f);l.kx=d.x*f*.16;l.kz=d.z*f*.16;if(l.st==1&&f>.5){l.st=0;l.t=0;l.dy=0;l.dur=.34;l.p0.copy(l.p);l.y0=l.y;l.a0=l.al;l.jx=l.jz=0;this.lift?.(l);l.nw=1}}}
 shake(dt){for(const n in this.hv){const h=this.hv[n],w=n=='head'?13:n=='neck'?12:10;for(const a of'xyz'){spr(h,a,0,w,.42,dt);const m=n=='head'?.6:.42;if(Math.abs(h[a])>m){h[a]=Math.sign(h[a])*m;h[a+'_']*=.3}}}for(const a of'xyz')spr(this.k,a,0,11,.55,dt)}
 rv(n,o=QB){const h=this.hv[n],a=hy(h.x,h.y,h.z);return a<1e-4?o.identity():o.setFromAxisAngle(C.set(h.x/a,h.y/a,h.z/a),a)}
 // orientation from a bone axis and the side it bends towards
 frame(a0,b0,a,b,o=q0()){const c0=B.crossVectors(a0,b0).normalize(),d0=C.crossVectors(c0,a0);M.makeBasis(a0,d0,c0);QA.setFromRotationMatrix(M).invert();const c1=B.crossVectors(a,b).normalize(),d1=C.crossVectors(c1,a);M.makeBasis(a,d1,c1);return o.setFromRotationMatrix(M).multiply(QA)}
 set(n,q,p){const W=this.e.W[this.e.id[n]];W.makeRotationFromQuaternion(q);W.setPosition(p)}
 // a limb bone points where the joints demand, but it may only roll about itself as fast as a joint can
 roll(n,q,d,dt,w=11){const o=(this.tq??={})[n]??={q:q0(),d:V()};if(!this.fresh){QA.setFromUnitVectors(o.d,d);QB.copy(o.q).premultiply(QA).invert().premultiply(q);const a=wrapA(2*Math.atan2(QB.x*d.x+QB.y*d.y+QB.z*d.z,QB.w)),m=w*dt;if(Math.abs(a)>m)q.premultiply(QA.setFromAxisAngle(d,Math.sign(a)*m-a))}o.q.copy(q);o.d.copy(d);return q}
 at(n,o=V()){return o.setFromMatrixPosition(this.e.W[this.e.id[n]])}
 knee(H,F,l1,l2,pole){const d=F.clone().sub(H),D=cl(d.length(),Math.abs(l1-l2)+.02,(l1+l2)*.9985);d.normalize();const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(0,0,1);p.normalize();return[H.clone().addScaledVector(d,l1*ca).addScaledVector(p,l1*Math.sqrt(1-ca*ca)),H.clone().addScaledVector(d,D)]}
 // a change of state leaves an offset that dies away instead of a jump
 soft(l,k,r,key,dt,w=13){const o='_'+k,q=l[o]??=[r,0,key];if(this.fresh){q[0]=r;q[1]=0;q[2]=key;return r}if(q[2]!==key){q[2]=key;q[1]=q[0]-r}q[1]*=Math.exp(-dt*w);return q[0]=r+q[1]}
 // where every joint is and how fast it moves, so that a fall can start from the movement it interrupts
 trail(dt){const e=this.e,n=e.W.length;if(dt<.002)return;this.j1??=new Float32Array(n*3);this.j0??=new Float32Array(n*3);const t=this.j0;this.j0=this.j1;this.j1=t;const m=e.mesh.matrixWorld;for(let i=0;i<n;i++)A.setFromMatrixPosition(e.W[i]).applyMatrix4(m).toArray(this.j1,i*3);this.jd=this.jn?dt:0;this.jn=1}
 vel(n,o=V()){const i=this.e.id[n];if(i==null||!this.jd)return o.set(this.v.x,0,this.v.z);const k=i*3,a=this.j1,b=this.j0;o.set(a[k]-b[k],a[k+1]-b[k+1],a[k+2]-b[k+2]).divideScalar(this.jd);const l=o.length();return l>5?o.multiplyScalar(5/l):o}
 breathe(dt,ef){this.ef=sm(this.ef??.2,ef,ef>(this.ef??0)?1.2:.25,dt);this.bf+=dt*(.24+.75*this.ef);const p=fr(this.bf);this.br=(p<.4?.5-.5*Math.cos(p/.4*Math.PI):.5+.5*Math.cos((p-.4)/.6*Math.PI))*(.45+.75*this.ef)}
}

// ---- on all fours. Slow it goes on hands and knees, the shins dragging behind; in a hurry the knees come up and it runs on hands and toes, low, elbows out.
const HJ=.030,HL=.098,KN=.046,FP=[[0,-.085,-.03],[.055,-.08,.19],[.05,-.055,.19],[0,0,.03],[.03,-.02,.09],[.08,-.075,.15]];
export class Quad extends Body{
 constructor(e){super(e);const mk=(s,h,o)=>({s,h,sx:s=='L'?1:-1,p:V(),p0:V(),p1:V(),q:0,ag:9,st:1,t:1,al:0,ld:1,md:0,an:V(),jit:.05,...o});this.l=[mk('L',1,{m:1}),mk('R',1,{m:0}),mk('L',0,{m:3}),mk('R',0,{m:2})];this.f=0;this.id=1;this.rr=0;this.fid=1;
  this.wk=this.l[Math.random()*4|0];this.wk.hu=this.lp*.55;this.tuck=[Math.random(),Math.random()];this.cr=.12+Math.random()*.25;this.fl=.35+Math.random()*.5;this.ln=(Math.random()-.5)*.10;this.p={};
  const a=this.dn.handL,n=V(-.9,-.41,-.15);n.addScaledVector(a,-n.dot(a)).normalize();this.ha={L:a.clone(),R:V(-a.x,a.y,a.z)};this.hn={L:n,R:V(-n.x,n.y,n.z)};this.fa={L:V(.24,0,.97).normalize(),R:V(-.24,0,.97).normalize()};this.lt=this.len('thighL');this.ls=this.len('shinL');this.lu=this.len('uarmL');this.lf=this.len('farmL');this.plant()}
 plant(){this.md=0;this.f=0;super.plant();for(const l of this.l)if(!l.h){l.bl=l.md=0;const e=this.e;l.an.copy(l.p);l.an.x-=Math.sin(e.yaw)*this.ls;l.an.z-=Math.cos(e.yaw)*this.ls;l.an.y=this.gy(l.an.x,l.an.z)}this.p={};this.fresh=1}
 duty(l){const f=this.f;return cl(mix(.70,.53,f)-(l.hu||0)*.10,.3,.8)}
 neutral(l){const f=this.f,s=l.sx*this.wd,i=this.id;if(l.h)return C.set(s*mix(.185,.265,f),l.sx*mix(.10,.30,f),mix(.50,.55,f)-i*.03);return l.md?C.set(s*.23,l.sx*.35,-.20):C.set(s*mix(.115,.15,i),0,-.01)}
 lift(l){l.up=l.h?mix(.085,.10,this.f)*(1-.55*(l.hu||0)):l.md?.10:.045*(1-.75*(l.hu||0));if(!l.h){const d=this.md;l.bl=0;if(d!=l.md){const e=this.e,i=e.id,w=e.mesh.matrixWorld;l.bl=1;l.hc=this.at('thigh'+l.s);l.kc=this.at('shin'+l.s);l.ac=this.at('foot'+l.s);l.qc=q0().setFromRotationMatrix(e.W[i['foot'+l.s]]);A.copy(l.ac).applyMatrix4(w);if(d){l.p0.set(A.x,this.gy(A.x,A.z),A.z);l.a0=.9}else{l.an.copy(A);A.copy(l.kc).applyMatrix4(w);l.p0.set(A.x,A.y-KN,A.z);l.up=.02}l.md=d}}}
 land(l,sp){const p=this.p,k=cl(.25+sp*.45,.25,1);if(l.h){p.cy_=(p.cy_||0)-.34*k;p.rc_=(p.rc_||0)+l.sx*1.1*k;this.e.tap=(this.e.tap||0)+1}else{p.ry_=(p.ry_||0)-.10*k;p.rh_=(p.rh_||0)+l.sx*.5*k}}
 // the fence: hands take the rail, knees and feet push off the wire
 hold(l,p){const g=this.gy(p.x,p.z),f=this.e.fz;if(!f)return g;const d=Math.abs(p.z-f);return d<.30?g+(l.h?1.21:d<.12?1.0:.62)*ss(.30,.10,d):g}
 update(dt,time){this.track(dt);const e=this.e,p=this.p,R=e.R,nb=R.m.b.length,I=e.id,sp=hy(this.v.x,this.v.z),c=Math.cos(e.yaw),s=Math.sin(e.yaw),af=this.ac.x*s+this.ac.z*c,al=this.ac.x*c-this.ac.z*s,bk=e.bk||0,L=this.l;
  if(sp>1.27)this.md=1;else if(sp<1.16||bk>.05)this.md=0;this.f=sm(this.f,this.md,5,dt);this.id=sm(this.id,sp>.08||bk>.05?0:1,sp>.08?6:1.5,dt);const rr=this.rr=spr(p,'re',e.sc>.16&&e.st!='far'&&!bk?1:0,7.5,.62,dt),f=this.f,i=this.id;
  const S=(f>.5?.46+.36*sp:.36+.33*sp)*this.sz*(1-.10*(this.wk.hu||0)),hu=this.wk.hu||0;L[0].td=0;L[1].td=.5+.05*hu*(this.wk.sx);L[3].td=mix(.16,.05,f);L[2].td=L[3].td+L[1].td;for(const l of L){l.far=l.h?.33:l.md?.40:.26;l.near=l.h?.11:.10;l.trv=l.h?.27:l.md?.27:.19}
  // hands off the floor: rearing up, or closed around a leg
  for(const l of[L[0],L[1]]){const w=rr>.35||bk>.30;if(w&&l.st!=2){l.st=2;l.fr=0;l.ld=0;l.p0.copy(l.p)}else if(!w&&l.st==2){l.st=0;l.t=0;l.dy=0;l.dur=.20+.07*(l.sx*this.sd>0);l.y0=l.y;l.a0=l.al;l.jx=l.jz=0;l.up=.03;l.nw=1;l.p0.copy(l.p)}}
  this.steps(dt,sp,sp/S);this.shake(dt);this.breathe(dt,sp>1.2?1:sp>.3?.55:e.look?.45:.12);
  // the floor under the front and under the rear carries the trunk
  let gF=0,gR=0,gl=0;for(const l of L){const y=l.st||l.nw?l.p.y:l.p1.y;if(l.h)gF+=.5*(l.st==2?e.pos.y:y);else gR+=.5*y;gl+=l.sx*(l.st==2?e.pos.y:y)*.5}const w0=this.fresh?1e3:11,ex=(k,g)=>p[k]=this.fresh?g:sm(p[k]??g,g,w0,dt);const hop=e.hop>.02;gF=ex('gF',gF);gR=ex('gR',gR);gl=ex('gl',gl);if(hop){const h=e.pos.y;gR=p.gR=mix(gR,h-.02,.5);gF=p.gF=mix(gF,h+.30*(e.fz-h>0?0:0)+e.hs*.42,.6)}
  const sl=cl(Math.atan2(gF-gR,.50),-.75,.75),rl=cl(gl/.36,-.35,.35);
  // loads and reach of the limbs in the body's own frame
  const z=L.map(l=>this.loc(l.p)),ha=z[0].z-z[1].z,hk=z[2].z-z[3].z;let W=.001,cx=0;for(let j=0;j<4;j++){W+=L[j].ld;cx+=L[j].ld*z[j].x}cx/=W;
  const lf=L[0].ld-L[1].ld,lh=L[2].ld-L[3].ld,tn=cl(this.w*Math.min(sp,1.8)*.055,-.16,.16),n1=wob(time*.7,this.s0),n2=wob(time*.53,this.s0+7),G=(k,g,w,z)=>this.fresh?(p[k+'_']=0,p[k]=g):spr(p,k,g,w,z,dt),lo=e.look?1:0;
  const near=e.near||0,st=lo&&i>.5?1:0;
  G('rx',cl(cx*.42,-.05,.05)+n1*.012*i+this.k.x,11,.75);G('rz',cl(-af*.012,-.05,.05)-.075*i*(1-bk)-.10*rr+n2*.014*i+this.k.z+cl(-(z[2].z+z[3].z)*-.12,-.05,.05)*(1-f),9,.8);
  G('rh',lh*.05+tn*.8+rl*.7,13,.6);G('rc',-lf*-.085*(1-.3*i)+tn+rl*.8+this.ln,12,.5);G('yh',cl(-hk*.40,-.2,.2)-cl(this.w*.05,-.14,.14),13,.75);G('yc',cl(-ha*.42,-.24,.24)+cl(this.w*.11,-.34,.34)+cl(e.hy||0,-1,1)*.20*(.35+.65*i)*(1-bk),11,.7);
  G('ph',mix(mix(1.30,1.47,f),1.18,i)-.32*rr-sl*.9+cl(-af*.02,-.10,.10),10,.7);G('pc',mix(mix(1.40,1.56,f),1.22-.10*st,i)-.70*rr-sl+cl(-af*.035,-.16,.20)+.02*n2*i,10,.58);G('cy',0,17,.38);
  const hh=mix(mix(.485,.452,f),.455,i)+.05*rr+this.k.y;G('ry',hh,13,.7);
  const qh=qypr(p.yh,p.rh,p.ph),qc=qypr(p.yc,p.rc,p.pc+p.cy*1.2-.012*this.br);qh.premultiply(this.rv('hips'));qc.premultiply(this.rv('chest'));
  // knees that carry decide how high the pelvis is
  const root=e.root??=V(),H={};root.set(p.rx,gR-e.pos.y+p.ry,p.rz);{let a=0,b=0,dd=0;for(const l of[L[2],L[3]]){const h=H[l.s]=A.set(...R.m.b[I['thigh'+l.s]].h).sub(B.set(...R.m.b[0].h)).applyQuaternion(qh).clone();if(l.md||!l.st||hop)continue;const k=z[l.sx>0?2:3],d=hy(root.x+h.x-k.x,root.z+h.z-k.z),y=k.y+KN+Math.sqrt(Math.max(.02,this.lt**2-d*d))-h.y,w=Math.max(.02,l.ld);a+=w;b+=w*(y-root.y);l.hy=y;dd+=l.sx*(y-root.y)*w}if(a>.02){const u=b/a*Math.min(1,a*1.6)*(1-bk)*(1-rr*.5);root.y+=u;p.ry+=u*(1-Math.exp(-dt*12));p.rh+=cl(dd/a/.19*.35,-.12,.12)*(1-Math.exp(-dt*10))}}
  // captured spine and shoulder motion rides on top, at the phase the hands really have
  const ru=R.clips.rush,P=e.pose.a??={q:Array.from({length:nb},q0),r:V()};e.sample(ru,this.ph+.36,P);R.mean??=(()=>{const m=Array.from({length:nb-1},()=>[0,0,0,0]),o={q:Array.from({length:nb},q0),r:V()};for(let j=0;j<24;j++){e.sample(ru,j/24,o);m.forEach((a,b)=>{const q=o.q[b],s=a[0]*q.x+a[1]*q.y+a[2]*q.z+a[3]*q.w<0?-1:1;a[0]+=q.x*s;a[1]+=q.y*s;a[2]+=q.z*s;a[3]+=q.w*s})}return m.map(a=>new T.Quaternion(...a).normalize().invert())})();
  const Lq=e.Lq??=Array.from({length:nb},q0),ov=(b,k)=>QB.identity().slerp(QA.copy(R.mean[b]).multiply(P.q[b]),k),mg=Math.min(1,sp/.4)*.55;for(let b=0;b<nb;b++)Lq[b].identity();Lq[0].copy(qh);const qs=qh.clone().slerp(qc,.5).premultiply(this.rv('spine'));Lq[I.spine].copy(qh).invert().multiply(qs).multiply(ov(I.spine,mg));Lq[I.chest].copy(qs).invert().multiply(qc).multiply(ov(I.chest,mg*.6));
  for(const l of[L[0],L[1]]){const k=l.sx,r=cl((z[k>0?0:1].z-.46)*1.1,-.28,.34);this['c'+l.s]=sm(this['c'+l.s]??0,l.ld,14,dt);const u=this['c'+l.s];Lq[I['clav'+l.s]].setFromAxisAngle(Y,k*(.30*u-.10+.05*this.br)).multiply(QA.setFromAxisAngle(Z,k*r*(1-.5*bk)))}
  Lq[nb-1].setFromEuler(new T.Euler(Math.min(e.jaw,.95),0,.08*Math.sin(time*1.7)*e.jaw));e.neckE=.34;e.fk(0,1);if(bk>.001)e.gnaw1(time);
  // legs
  for(const l of[L[2],L[3]]){const h=this.at('thigh'+l.s),K=z[l.sx>0?2:3],yl=l.y-e.yaw,fa=this.fa[l.s],dn=V(0,-1,0);let k,an,qf;
   if(!l.md){ // knee on the floor, shin and instep trail behind it
    const dx=K.x-h.x,dz=K.z-h.z,d=hy(dx,dz),r=Math.min(1,this.lt*.985/Math.max(d,1e-4));let y=h.y-Math.sqrt(Math.max(.0004,this.lt**2-(d*r)**2));if(!l.st)y=Math.max(y,Math.min(h.y-.1,K.y+KN));k=V(h.x+dx*r,y,h.z+dz*r);
    const w=this.loc(l.an),tk=this.tuck[l.sx>0?0:1];let ax=w.x-k.x,az=w.z-k.z,q=hy(ax,az)||1;ax/=q;az/=q;const kk=l.st?0:1-Math.exp(-dt*3);ax=mix(ax,l.sx*.10,kk);az=Math.min(-.25,mix(az,-1,kk));q=hy(ax,az);ax/=q;az/=q;
    qf=this.frame(fa,dn,V(ax*(.95-.75*tk),-.18-.75*tk,az*(.95-.75*tk)).normalize(),V(ax*tk,1-tk*.6,az*tk));let ya=.05;for(const f of FP)ya=Math.max(ya,-A.set(f[0]*l.sx,f[1],f[2]).applyQuaternion(qf).y);
    const dy=cl(this.gy(l.an.x,l.an.z)-e.pos.y+ya+(l.st?0:.02)-k.y,-.3,.3),ln=Math.sqrt(this.ls**2-dy*dy);an=V(k.x+ax*ln,k.y+dy,k.z+az*ln)}
   else{ // on the toes
    l.al=l.st?(this.mv?mix(.35,1.0,ss(.35,1,l.s1)):.45):mix(l.a0??.6,mix(1.15,.30,ss(.45,1,l.t)),ss(0,.4,l.t));const a=l.al-(l.sl=sm(l.sl||0,this.slope(l),14,dt)),sa=Math.sin(a),ca=Math.cos(a),lj=.178,hj=.075,fx=Math.sin(yl),fz=Math.cos(yl);an=V(K.x-fx*(lj*ca-hj*sa),K.y+hj*ca+lj*sa,K.z-fz*(lj*ca-hj*sa));[k,an]=this.knee(h,an,this.lt,this.ls,V(l.sx*(.62+.3*this.fl),.10,1));qf=this.frame(fa,dn,V(fx*ca,-sa,fz*ca),V(-fx*sa,-ca,-fz*sa))}
   if(l.bl&&!l.st){const w=ss(0,.85,l.t);const d1=an.clone().sub(k).normalize(),d0=l.ac.clone().sub(l.kc).normalize();k=arc(l.kc.clone().sub(l.hc).normalize(),k.clone().sub(h).normalize(),w).multiplyScalar(this.lt).add(h);an=arc(d0,d1,w).multiplyScalar(this.ls).add(k);qf=l.qc.clone().slerp(qf,w)}
   const F=k.clone().sub(h.clone().add(an).multiplyScalar(.5)).add(B.set(l.sx*.05,-.03,.12)),d1=k.clone().sub(h).normalize(),d2=an.clone().sub(k).normalize();const t='thigh'+l.s,u='shin'+l.s;this.set(t,this.roll(t,this.frame(this.dn[t],Z,d1,F),d1,dt),h);this.set(u,this.roll(u,this.frame(this.dn[u],Z,d2,F),d2,dt),k);this.set('foot'+l.s,qf,an);
   l.an.copy(an).applyAxisAngle(Y,e.yaw).add(e.pos)}
  // arms
  for(const l of[L[0],L[1]]){const S0=this.at('uarm'+l.s),k=l.sx,K=z[k>0?0:1];let yl=l.y-e.yaw,s1=l.s1,a;
   if(l.st==2){l.fr=sm(l.fr,1,9,dt);const g=V(k*(.25+.05*n1),.42+.10*rr+.03*n2+.06*(k==this.sd),.60+.05*wob(time,k)),o=this.loc(l.p0);K.copy(o.lerp(g,l.fr));a=mix(.35,.95+.25*wob(time*2,k*3),l.fr);yl=k*.05;l.y=e.yaw+yl;l.p.copy(K).applyAxisAngle(Y,e.yaw).add(e.pos)}
   else if(l.st)a=this.mv?.10+mix(0,.75,ss(.62,1,s1))-.10*(1-ss(0,.12,s1)):this.cr*.5;else a=mix(mix(l.a0??.5,1.12,ss(0,.45,l.t)),-.03,ss(.36,.98,l.t));const key=l.st==2?2:0;a=this.soft(l,'a',a,key,dt);l.al=a;if(l.kx||l.kz){K.x+=(l.kx*c-l.kz*s)*(1-(l.st?1:l.t));K.z+=(l.kx*s+l.kz*c)*(1-(l.st?1:l.t));if(l.st==1)l.kx=l.kz=0}
   const sg=l.st==1?this.slope(l):0,A1=a-sg,cu=this.soft(l,'c',l.st==1?-Math.max(0,A1)+this.cr*.35*(1-.6*l.ld)+.10*Math.max(0,wob(time*2.1,k*5+this.s0))*i:l.st==2?.55+.25*wob(time*3,k*2):mix(-(l.a0||0),.40*Math.sin(Math.PI*l.t),ss(0,.6,l.t)),key,dt),tp=this.soft(l,'t',l.st==2?0:Math.max(0,.128*Math.sin(cl(A1+cu,0,1.57))-(l.st?.012:.004)),key,dt),sa=Math.sin(A1),ca=Math.cos(A1),fx=Math.sin(yl),fz=Math.cos(yl),sk=l.st==1?-.010*Math.exp(-l.ag*9)*cl(sp,0,1):0,hj=HJ+.012*this.cr,wr=V(K.x-fx*(HL*ca-hj*sa),K.y+hj*ca+HL*sa+sk+tp,K.z-fz*(HL*ca-hj*sa)),fd=V(fx*ca,-sa,fz*ca),nd=V(-fx*sa,-ca,-fz*sa),qw=this.frame(this.ha[l.s],this.hn[l.s],fd,nd);
   const[el,w1]=this.knee(S0,wr,this.lu,this.lf,B.set(k*(.50+this.fl*.6+.4*f+(hop?.8:0)),-.10+.12*f,-.80));const E=el.clone().sub(S0.clone().add(w1).multiplyScalar(.5));E.add(B.set(k*.05,.03,-.09));const d1=el.clone().sub(S0).normalize(),d2=w1.clone().sub(el).normalize(),nz=V(0,0,-1);
   this.set('uarm'+l.s,this.roll('uarm'+l.s,this.frame(this.dn['uarm'+l.s],nz,d1,E),d1,dt),S0);const qe=this.frame(this.dn['farm'+l.s],nz,d2,E),qv=q0().setFromUnitVectors(C.copy(this.dn['farm'+l.s]).applyQuaternion(qw),d2).multiply(qw);qe.slerp(qv,.6);this.set('farm'+l.s,this.roll('farm'+l.s,qe,d2,dt),el);this.set('hand'+l.s,qw,w1);
   const ax=C.crossVectors(this.ha[l.s],this.hn[l.s]).normalize(),qf=qw.clone().multiply(QA.setFromAxisAngle(ax,cu));this.set('fing'+l.s,qf,w1.clone().add(B.copy(this.d['hand'+l.s]).applyQuaternion(qw)))}
  if(bk>.001)e.gnaw2(time);
  e.rib=[.022*this.br,.05*this.br];this.fresh=0}
 slope(l){const x=Math.sin(l.y)*.09,z=Math.cos(l.y)*.09,a=this.gy(l.p.x+x,l.p.z+z)-this.gy(l.p.x-x,l.p.z-z);return Math.abs(a)>.09?0:Math.atan2(a,.18)}
}

// ---- upright. The captured walk leads trunk and arms, at the phase the feet really have; the feet roll over heel and ball, the pelvis hangs between them and never higher than the legs reach.
export class Biped extends Body{
 constructor(e,tall){super(e);this.sc=e.mesh.scale.x||1;this.upr=1;const g=tall?{hj:.088,lj:.13,hb:.045,sw:.125,S0:1.55,S1:.48,near:.20,zo:-.10,slo:1.5,A0:.16,A1:.62,lu:.10,fa:V(.24,0,.97),fn:V(0,-1,0)}:{hj:.123,lj:.115,hb:.06,sw:.105,S0:.72,S1:.50,near:.13,zo:-.05,slo:1,A0:.28,A1:.72,lu:.03,fa:V(.24,.22,.945),fn:V(0,-.975,.22)};Object.assign(this,g);this.tall=tall;
  const mk=(s,m)=>({s,h:null,m,sx:s=='L'?1:-1,p:V(),p0:V(),p1:V(),q:0,s1:0,ag:9,st:1,t:1,al:0,ld:1,jit:tall?.05:.025,td:s=='L'?0:.5});this.l=[mk('L',1),mk('R',0)];this.p={};this.wv=0;this.st0=.15;this.ll=(this.len('thighL')+this.len('shinL'));this.l1=this.len('thighL');this.l2=this.len('shinL');this.tn=(Math.random()-.5)*.05;this.S0*=.95+Math.random()*.1;if(e.big){this.sw*=1.45;this.S0*=1.12;this.hv_=1}const a=this.fa.normalize();this.fF={L:a,R:V(-a.x,a.y,a.z)};this.ph=0;this.plant()}
 plant(){super.plant();this.p={};this.fresh=1}
 duty(l){return cl(.64-(this.sp1-1.5)*.09,.40,.64)-(this.tall?0:.14*this.rn)-(l.hu||0)*.08}
 neutral(l){return C.set(l.sx*this.sw*this.wd,l.sx*.10,this.zo*(this.wv||0))}
 lift(l){l.up=this.lift1*(1-.5*(l.hu||0))}
 land(l,sp){const p=this.p,k=cl(.3+sp*.3,.3,1.2);p.dy_=(p.dy_||0)-(this.tall?.34:.13)*k;p.rz_=(p.rz_||0)-l.sx*.12*k;this.e.tap=(this.e.tap||0)+1}
 // before the joints are built: where the contacts are, and what mass and blows do to the trunk. A: the sampled pose
 body(dt,A0){this.track(dt);const e=this.e,p=this.p,I=e.id,sp=hy(this.v.x,this.v.z),c=Math.cos(e.yaw),s=Math.sin(e.yaw),af=this.ac.x*s+this.ac.z*c;this.af=af;this.sp1=sp/this.sc;this.rn=this.tall?0:ss(this.hv_?1.6:2,this.hv_?2.2:2.7,this.sp1);this.wv=sm(this.wv,sp>.1?1:0,6,dt);const S=this.sc*(this.S0+this.S1*this.sp1)*cl(.42+sp*(this.tall?.75:1),.42,1);this.lift1=this.lu+(this.tall?.05:.03)*cl(sp-1,0,3);for(const l of this.l){l.trv=S*this.duty(l)*.5;l.far=l.trv*1.35+.12;l.near=this.near;l.hu=Math.max(0,(l.hu||0)-dt*.03)}
  this.steps(dt,sp,sp/S);this.shake(dt);this.breathe(dt,sp>2?1:sp>.3?.4:.15);const G=(k,g,w,z)=>this.fresh?(p[k+'_']=0,p[k]=g):spr(p,k,g,w,z,dt),[a,b]=this.l,q=A0.q,yl=cl((wrapA(a.y-e.yaw-.10)+wrapA(b.y-e.yaw+.10))*.5,-.7,.7),w0=this.tall?5.5:9;
  G('yh',yl*.62,w0,.8);G('px',cl(af*(this.tall?.030:.022),-.15,.17),w0,.6);G('rz',-cl(this.w*Math.min(sp,3)*(this.tall?.07:.05),-.17,.17)+this.tn,w0,.6);G('dy',0,this.tall?8:13,.45);if(!this.tall){G('hl',cl(this.w*.16,-.38,.38),7,.9);q[I.neck].premultiply(QA.setFromAxisAngle(Y,p.hl*.4));q[I.head].premultiply(QA.setFromAxisAngle(Y,p.hl*.6))} // the eyes go into the turn first
  
  q[I.hips].premultiply(qypr(p.yh,p.rz,p.px)).premultiply(this.rv('hips'));q[I.spine].premultiply(this.rv('spine')).premultiply(QA.setFromAxisAngle(Y,-p.yh*.5));q[I.chest].premultiply(this.rv('chest')).premultiply(QA.setFromAxisAngle(Y,-p.yh*.5)).multiply(QA.setFromAxisAngle(X,-.018*this.br));for(const n of['neck','head'])q[I[n]].premultiply(this.rv(n));e.rib=[.014*this.br,.035*this.br]}
 // after they are built: pelvis over the feet, then hip, knee and ankle
 legs(dt){const e=this.e,p=this.p,L=this.l,W=e.W,bk=e.bk||0,mv=this.mv,sp=this.sp1,mv0=(this.wv||0)*cl(sp/1.2,0,1),kv=cl(sp/1.2,.25,1.15),Z3=[];let g=0,cx=0,w=.001;
  for(const l of L){const z=this.loc(l.p),yl=l.y-e.yaw,A0=this.A0*kv,A1=this.A1*kv;let a;if(l.st)a=mv?l.s1<.16?mix(-A0,0,ss(0,.16,l.s1)):mix(0,A1,ss(.52,1.05,l.s1)):0;else a=mix(mix(l.a0||0,Math.max(l.a0||0,A1)*1.15,ss(0,.28,l.t)),-A0,ss(.25,.92,l.t));if(l.st&&!this.tall)a=Math.max(a,this.A1*1.15*ss(.24,.56,-z.z));a=l.al=this.soft(l,'a',a,l.st*2+mv,dt,15);const y=l.st||l.nw?l.p.y:l.p1.y;g+=.5*(y-e.pos.y)/this.sc;w+=l.ld;cx+=l.ld*z.x;
   const sl=l.sl=sm(l.sl||0,l.st?this.slope(l):0,12,dt),t=a-sl,sa=Math.sin(t),ca=Math.cos(t),x=a>0?-this.lj:this.hb,h=this.hj,o=-x+x*ca+h*sa,u=h*ca-x*sa,fx=Math.sin(yl),fz=Math.cos(yl);Z3.push([V(z.x+fx*o,z.y+u,z.z+fz*o),this.frame(this.fF[l.s],this.fn,V(fx*ca,-sa,fz*ca),V(-fx*sa,-ca,-fz*sa)),yl])}
  g=p.g=this.fresh?g:sm(p.g??g,g,8,dt);const lx=p.lx=this.fresh?0:sm(p.lx||0,cl(cx/w*.38,-.09,.09)*(1-bk),7,dt),rn=this.tall?cl((sp-1.8)/2,0,1):this.rn,du=this.duty(L[0]),bo=mv&&!bk?-rn*(this.tall?.075:0)*Math.cos(4*Math.PI*(this.ph-du*.5)):0;let ox=lx+this.k.x,oy=g+p.dy+bo+(this.tall?.09*(1-bk):.018*mv0)+this.k.y-.03*(L[0].hu*L[0].ld+L[1].hu*L[1].ld||0),oz=this.k.z,over=0;
  L.forEach((l,i)=>{if(!l.st)return;const h=this.at('thigh'+l.s),n=Z3[i][0],d=hy(h.x+ox-n.x,h.z+oz-n.z),k=mv?ss(0,.07,l.ag)*(1-ss(.92,1.06,l.s1)):1;over=Math.max(over,(h.y+oy-n.y-Math.sqrt(Math.max(.04,(this.ll*.988)**2-d*d)))*k)});
  p.ov=this.fresh?over:over>(p.ov||0)?sm(p.ov||0,over,this.tall?30:50,dt):sm(p.ov||0,over,this.tall?8:12,dt);oy-=p.ov;for(const m of W){m.elements[12]+=ox;m.elements[13]+=oy;m.elements[14]+=oz}
  L.forEach((l,i)=>{const[n,qf,yl]=Z3[i],h=this.at('thigh'+l.s),pl=V(l.sx*(.06+.5*bk)+Math.sin(yl*.6),.1*bk,1),[k,an]=this.knee(h,n,this.l1,this.l2,pl),nn=V().crossVectors(an.clone().sub(h),pl).normalize(),d1=k.clone().sub(h).normalize(),d2=an.clone().sub(k).normalize(),t='thigh'+l.s,u='shin'+l.s;
   this.set(t,this.roll(t,this.frame(this.dn[t],Z,d1,V().crossVectors(nn,d1)),d1,dt),h);this.set(u,this.roll(u,this.frame(this.dn[u],Z,d2,V().crossVectors(nn,d2)),d2,dt),k);this.set('foot'+l.s,qf,an)});this.fresh=0}
 slope(l){const x=Math.sin(l.y)*.10,z=Math.cos(l.y)*.10,a=this.gy(l.p.x+x,l.p.z+z)-this.gy(l.p.x-x,l.p.z-z);return Math.abs(a)>.10?0:Math.atan2(a,.20)}
}
