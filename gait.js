// The wearer as a body: a mass on two legs, a chest that gives, breath, balance. The camera is bolted to that chest.
// Everything is integrated in slices of 1/240 s, so 30, 60 and 120 pictures a second move alike. g = P.ph+.12 counts footfalls: left foot down at even numbers, right at odd ones.
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const q=cl((x-a)/(b-a),0,1);return q*q*(3-2*q)},EYE=1.42,G=9.81,LIFT=.29,TOE=.08;
// f Hz, z damping (1 = no overshoot), t where it wants to be. kick() asks for the height of the swing it causes, not for a speed
class Spring{constructor(f,z){this.w=f*TAU;this.z=z;this.x=this.v=this.t=0;this.p=Math.exp(-z/Math.sqrt(1-z*z)*Math.acos(z))}step(h){this.v+=((this.t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}kick(a){this.v+=a*this.w/this.p}}
// balance is never a sine: white noise through a slow, critically damped body. s = typical size
class Drift{constructor(w,s){this.w=w;this.k=2*s/Math.sqrt(w);this.x=this.v=0}step(h,n){this.v+=(this.w*this.w*(this.k*n-this.x)-2*this.w*this.v)*h;this.x+=this.v*h}}
export class Wearer{
 constructor(L){this.L=L;this.seed(Math.random()*2**31);const S=(f,z)=>new Spring(f,z);
  // trunk: nod, lean, twist, and where the chest is over the hips
  this.c={pit:S(2.3,.46),rol:S(2.0,.50),yaw:S(2.6,.55),fw:S(1.7,.52),sd:S(1.3,.62),wx:S(3.1,.42),wz:S(3.1,.42),
   // the camera on its strap: short, hard and gone at once
   my:S(7.3,.36),mp:S(8.1,.32),mr:S(6.9,.36)};
  this.n={x:new Drift(1.7,.0042),z:new Drift(1.5,.0050),y:new Drift(1.3,.0030),p:new Drift(1.6,.0024),r:new Drift(1.4,.0021)};this.tr={p:S(8.6,.30),w:S(7.9,.30)};
  this.o={x:0,y:EYE,z:0,p:0,w:0,r:0};this.ev=[];this.reset()}
 seed(n){this.s=n>>>0||1}
 rnd(){let s=this.s;s^=s<<13;s^=s>>>17;s^=s<<5;this.s=s>>>0;return this.s/4294967296}
 gs(){return(this.rnd()+this.rnd()+this.rnd()-1.5)*2}
 reset(){Object.assign(this,{y:null,vy:0,sup:0,sf:0,vx:null,vz:0,ax:0,az:0,qx:0,qz:0,vs:0,run:0,A:0,byv:0,bpv:0,bs:null,fy:null,ld:0,kk:0,jk:0,bump:0,blk:0,vr:0,J:0,jt:0,cool:0,air:0,slow:0,st:null,sv:0,k0:{a:1,t:1,l:1,y:0},k:{a:1,l:1,y:0},ws:2,wd:.4,we:0,tw:0,feet:null,bv:0,bd:1,dep:1});for(const q of[this.c,this.n,this.tr])for(const k in q){const s=q[k];s.x=s.v=s.t=0}}
 // the tread under a point: collision knows stairs only as a ramp
 flight(x,z){const y=-z;for(const f of this.L.fl)if(f[4]!=f[5]&&x>=f[0]&&x<=f[2]&&y>=f[1]&&y<=f[3])return f;return null}
 foot(x,z){const h=this.L.floorAt(x,z),f=this.flight(x,z);if(!f)return h;const u=(f[4]<f[5]?-z-f[1]:f[3]+z)/(f[3]-f[1]),a=Math.min(f[4],f[5]),b=Math.max(f[4],f[5]);return h>b?h:a+(b-a)*(Math.min(10,Math.floor(u*11))+1)/12}
 // --- legs push with a limited force, and the force itself takes a moment to build. A shove from outside arrives over a few hundredths of a second
 move(P,dt,tx,tz,run){const n=Math.max(1,Math.ceil(dt*240-.01)),h=dt/n;if(P.fy==null){this.reset();this.vx=P.vx=0;P.vz=0}if(this.vx!=null){this.qx+=P.vx-this.vx;this.qz+=P.vz-this.vz;P.vx=this.vx;P.vz=this.vz}
  const f=this.J<3&&this.flight(P.x,P.z);if(f){const up=(f[4]<f[5]?-1:1)*Math.sign(tz||1)>0,k=up?(run?.66:.76):run?.72:.82;tx*=k;tz*=k}if(this.slow>0){const k=1-.45*Math.min(1,this.slow);tx*=k;tz*=k}
  for(let i=0;i<n;i++){const k=1-Math.exp(-h*26),gx=this.qx*k,gz=this.qz*k;this.qx-=gx;this.qz-=gz;P.vx+=gx;P.vz+=gz;
   const dx=tx-P.vx,dz=tz-P.vz,d=Math.hypot(dx,dz),v=Math.hypot(P.vx,P.vz),b=v>.05&&d>.01?ss(-.35,.45,-(dx*P.vx+dz*P.vz)/(d*v)):0,lim=(this.J==3?.7:mix(6.2*(1-.45*Math.min(1,v/4)),5.4+.85*v,b))*(1-.4*Math.min(1,P.dep||0)),a=Math.min(lim,d*8.5),e=1-Math.exp(-h*25);
   this.ax+=((d>1e-5?dx/d*a:0)-this.ax)*e;this.az+=((d>1e-5?dz/d*a:0)-this.az)*e;P.vx+=this.ax*h;P.vz+=this.az*h;P.x+=P.vx*h;P.z+=P.vz*h}
  this.slow-=dt/.55;this.vx=P.vx;this.vz=P.vz}
 // what stood in the way takes the speed out of the body, and a real bump goes through the chest
 wall(P,dt,ox,oz){const ux=(P.x-ox)/Math.max(dt,1e-4),uz=(P.z-oz)/Math.max(dt,1e-4);if(dt<.002)return Math.min(8,Math.hypot(ux,uz));const lx=P.vx-ux,lz=P.vz-uz,l=Math.hypot(lx,lz);this.bump-=dt;this.blk+=(Math.min(1,l/.5)-this.blk)*(1-Math.exp(-dt*16));if(l<8&&l>.02){const k=1-Math.exp(-dt*13);P.vx-=lx*k;P.vz-=lz*k;this.vx=P.vx;this.vz=P.vz;if(l>1.1){if(this.bump<=0)this.shove(P,-lx*.006,-lz*.006,l*.0045);this.bump=.6}}return Math.min(8,Math.hypot(ux,uz))}
 // a blow: x,z how far it throws the chest (m), p how far it nods (rad)
 shove(P,x,z,p=0,r=0){const c=this.c,cs=Math.cos(P.by),sn=Math.sin(P.by);c.wx.kick(x);c.wz.kick(z);c.pit.kick(-p);c.rol.kick(r-(x*cs-z*sn)*.7)}
 // the ground gives a knock: e 0..1
 thud(e){const c=this.c;this.vy-=.42*e;c.pit.kick(-.016*e);c.rol.kick(.011*e*this.gs());c.my.kick(-.0045*e);c.mp.kick(-.0050*e);c.mr.kick(.0035*e*this.gs())}
 jump(){if(this.J||this.cool>0||this.y==null)return false;this.J=1;this.jt=0;return true}
 // one footfall
 fall(P,v,cad){const c=this.c,r=this.run,L=this.L,o=P.z>.3?1:0,T=cl(1/Math.max(cad,.5),.2,.6),old=this.sup,m=Math.min(1.5,v/1.9);this.k0={a:1+.13*this.gs(),t:1+.035*this.gs()+(this.odd?.022:-.022),l:1+.16*this.gs(),y:this.gs()};
  let h=this.foot(P.x+P.vx*T*.42,P.z+P.vz*T*.42);if(Math.abs(h-P.fy)>.42)h=this.foot(P.x,P.z);this.sup=cl(h+o*.007*this.gs(),P.fy-.21,P.fy+.32);const drop=Math.max(0,old-this.sup),hard=(o?.6:1)*(1+.16*this.gs()+(this.odd?.07:-.07))*(1+5*drop)*(1-.72*this.ads),sg=this.odd?1:-1;
  c.my.kick(-mix(.0020*m,.0060,r)*hard);c.mp.kick(-mix(.0013*m,.0046,r)*hard);c.mr.kick(-sg*mix(.0008*m,.0028,r)*hard);if(o)c.rol.kick(.0035*this.gs()*m*(1-.7*this.ads));if(drop>.08){this.vy-=drop*.9;c.pit.kick(-.05*drop)}}
 breath(ef){const q=this.rnd();this.bd=(.82+.36*this.rnd())*(ef<.3&&q<.05?1.8:1)}
 // o: v measured speed, ads, ef effort, held/shake/tug/bs the bite, kick recoil, wp weapon, jolt, live
 // no time gone by (Safari counts whole milliseconds): the noise divides by the step, so nothing may be worked out
 step(P,dt,o){if(!(dt>0)){this.ev.length=0;return this.o}const n=Math.max(1,Math.ceil(dt*240-.01)),h=dt/n,c=this.c,N=this.n,ads=this.ads=o.ads,q=1-.72*ads,cs=Math.cos(P.by),sn=Math.sin(P.by);this.ev.length=0;
  if(this.y==null){this.sup=this.sf=this.foot(P.x,P.z);this.y=this.sup+P.eye;this.vy=0;this.bs=P.by;this.feet=P.by;this.st=Math.floor(P.ph+.12);this.fy=P.fy;this.ld=P.land;this.kk=o.kick;this.jk=o.jolt}
  if(Math.abs(P.fy-this.fy)>1){const d=P.fy-this.fy;this.y+=d;this.sup+=d;this.sf+=d}this.fy=P.fy;
  // things others did to the body since the last picture
  if(P.land-this.ld>.02)this.thud(P.land-this.ld);
  if(o.jolt-this.jk>.05){const e=o.jolt-this.jk,s=Math.sign(P.roll)||(this.rnd()<.5?-1:1);c.pit.kick(.030*e);c.rol.kick(s*.042*e);c.yaw.kick(-s*.020*e);c.mp.kick(.006*e);c.mr.kick(s*.005*e);this.vy-=.25*e;c.wx.kick((sn*.022+s*cs*.012)*e);c.wz.kick((cs*.022-s*sn*.012)*e)}this.jk=o.jolt;
  if(P.roll){c.rol.kick(P.roll*.14);P.roll=0}
  if(o.kick-this.kk>.15){const e=[1,.16,.34][o.wp]*(1-.5*ads);c.fw.kick(-.011*e);c.yaw.kick(-.010*e*(.7+.6*this.rnd()));c.pit.kick(.007*e);c.rol.kick(-.006*e*(.4+this.rnd()))}this.kk=o.kick;
  const free=1-this.blk,al=-(this.ax*sn+this.az*cs)*free,as=(this.ax*cs-this.az*sn)*free,H=o.held,stair=this.flight(P.x,P.z),grounded=this.J<3;
  c.pit.t=(al>0?-al*.0034:al*.0040)*q-.014*this.run*q-(this.J==1?.045:0)-Math.abs(o.shake)*.020*H;c.rol.t=cl(-as*.0052,-.042,.042)*q+(o.shake*.050+o.bs*.05)*H;c.yaw.t=o.shake*.018*H;
  c.fw.t=cl(-al*.0026,-.02,.02)*q-.10*H;c.wx.t=o.tug.x*.25*H;c.wz.t=o.tug.z*.25*H;
  const sw=1-Math.min(1,this.A*1.6),stand=grounded&&o.v<.25,here=stand?this.foot(P.x,P.z):0,rise=stair?.623*o.v*(P.vz*(stair[4]<stair[5]?-1:1)>0?1:-1):0;
  for(let i=0;i<n;i++){
   // the look: second order, as quick as before (about 28 ms behind a steady turn), without the jerk at both ends
   {const w=66+30*ads,z=1.84*w;this.byv+=((P.yaw-P.by)*w*w-z*this.byv)*h;P.by+=this.byv*h;this.bpv+=((P.pitch-P.bp)*w*w-z*this.bpv)*h;P.bp+=this.bpv*h}
   // cadence: long strides walking, quick ones running, two or three treads on stairs. Whoever stops still sets the other foot down
   this.vs+=(o.v-this.vs)*(1-Math.exp(-h*14));const v=this.vs;this.run+=((v>(this.run>.5?2.15:2.5)?1:0)-this.run)*(1-Math.exp(-h*5.5));
   let cad=mix(Math.max(1.0*ss(.06,.32,v),v/(.50+.244*v)),2.42+.078*v,this.run)*this.k0.t;if(stair&&v>.3)cad=v/(.28*(v>2.1?3:v>1?2:1));
   this.A+=(Math.min(1,v/1.35)-this.A)*(1-Math.exp(-h*(v<.4?5:7)));let g=P.ph+.12,fr=g-Math.floor(g);const close=v<.35&&this.A>.10&&fr>.05;if(close)cad=Math.max(cad,1.75);if(!grounded)cad=0;
   P.ph+=cad*h;g=P.ph+.12;const st=Math.floor(g);fr=g-st;if(st!=this.st){this.st=st;this.odd=st&1;this.sv=close?.42:v;this.fall(P,v,cad)}
   {const e=1-Math.exp(-h*8),k=this.k,z=this.k0;k.a+=(z.a-k.a)*e;k.l+=(z.l-k.l)*e;k.y+=(z.y-k.y)*e}
   if(stand&&this.A<.25){this.sup+=(here-this.sup)*(1-Math.exp(-h*9))}
   // --- height: the body rides on a leg that pushes, and it falls no faster than it can
   this.cool-=h;const eye=P.eye-.12*H,soft=this.J==4;this.sf+=(this.sup-this.sf)*(1-Math.exp(-h*(soft?60:17)));let tgt=this.sf+eye+.05*(P.fy-this.sf),w=soft?9.2:stair?12.5:10.6,z=soft?.56:.80;this.jt+=h;
   if(this.J==1){tgt-=v>2.2?.07:.105;w=17;z=.9;if(this.jt>(v>2.2?.11:.19)){this.J=2;this.jt=0}}
   if(this.J==2){const top=this.sup+eye+TOE,V=Math.sqrt(2*G*LIFT*(1-.4*o.slow)),r=top-this.y;if(r<=.002||this.jt>.35){this.J=3;this.jt=0;this.vy=V;this.ev.push(['off',v])}else this.vy+=(V*Math.abs(V)-this.vy*Math.abs(this.vy))/(2*r)*h*ss(0,.03,this.jt+.012)}
   else if(this.J==3){this.vy-=G*h;const f=this.foot(P.x,P.z);if(this.vy<0&&this.y<=f+eye+.05){const V=-this.vy;this.J=4;this.jt=0;this.sup=this.sf=f;this.slow=1;this.cool=.62;this.vy*=.86;c.pit.kick(-.0125*V);c.rol.kick(.007*this.gs());c.yaw.kick(.005*this.gs());c.my.kick(-.0030*V);c.mp.kick(-.0036*V);c.mr.kick(.003*this.gs());this.qx-=P.vx*.22;this.qz-=P.vz*.22;this.ev.push(['land',V])}}
   else{this.vr+=(rise-this.vr)*(1-Math.exp(-h*7));this.vy+=cl((tgt-this.y)*w*w-2*z*w*(this.vy-.90*this.vr),-8.4,soft?26:17)*h;if(soft&&this.jt>.6)this.J=0}
   this.y+=this.vy*h;if(this.J!=3&&this.y<this.sup+eye-.34){this.y=this.sup+eye-.34;this.vy=Math.max(0,this.vy)}this.air=this.J==3?Math.max(0,this.y-eye-.05-this.foot(P.x,P.z)):this.air*Math.exp(-h*40);
   // --- standing: weight goes from leg to leg at no fixed time, small corrections in between; a big turn on the spot needs a step
   if((this.ws-=h)<0){this.ws=2.6+6.5*this.rnd()*this.rnd()+1.5*this.rnd();this.wd=cl(-Math.sign(this.wd||1)*(.25+.85*this.rnd()),-1,1)}
   this.we+=(this.wd*sw*q-this.we)*(1-Math.exp(-h*2.3));c.sd.t=.0135*this.we+cl(-as*.0020,-.012,.012)*q;c.sd.step(h);
   if(stand){const d=P.by-this.feet;if(Math.abs(d)>.80&&this.tw<=0){this.tw=.24+.10*this.rnd();this.feet+=Math.sign(d)*.62;c.sd.kick(-Math.sign(d)*.009*q);this.vy-=.055*q;c.mp.kick(-.0012*q);this.ev.push(['tap',.30])}}else this.feet=P.by;
   // chest, strap, balance, tremor
   for(const k of KEYS)c[k].step(h);const u=1/Math.sqrt(h);for(const k in N)N[k].step(h,this.gs()*u);this.tr.p.t=this.gs()*u*TR;this.tr.w.t=this.gs()*u*TR;this.tr.p.step(h);this.tr.w.step(h);
   // breath: in with the ribs, out by itself, and at rest a pause before the next
   const e=o.ef,I=.40+.05*e,b=P.bf%1,lung=b<I?ss(0,1,b/I):.5+.5*Math.cos(Math.PI*Math.pow(Math.min(1,(b-I)/((1-I)*(.80+.18*e))),.74));this.bv+=(lung*this.bd-this.bv)*(1-Math.exp(-h*16));
   this.dep+=((this.J==3?0:1)-this.dep)*(1-Math.exp(-h*(this.J==3?16:7)));this.tw-=h;this.bs+=(this.feet-this.bs)*(1-Math.exp(-h*(stand?9:5)))}
  // --- where in the stride. Walking the body is lowest just after the heel lands and highest over the straight leg; running it is lowest over the bent leg and highest between the feet
  const cb=Math.cos(P.by),sb=Math.sin(P.by),g=P.ph+.12,s=g-Math.floor(g),v=this.vs,r=this.run,A=this.A*this.dep*q*this.k.a,m=cl(v/1.9,.45,1.3),C=(x,p)=>Math.cos(x*TAU*(s-p)),lat=-Math.sin(Math.PI*(g-.05)),bal=1-.62*ads,ef=o.ef,br=(this.bv-.46)*(1-.62*ads)*(1-.35*this.A),deep=.0024+.0125*ef,k=this.k;
  const hy=mix(-.0195*Math.pow(m,1.25)*(C(1,.09)+.20*C(2,.03)),-(.041+.002*(v-3.9))*(C(1,.28)+.13*C(2,.30)),r)*(stair?.55:1);
  const x=lat*mix(.0185-.003*(m-.6),.0115,r)*A*k.l+c.sd.x+N.x.x*bal*(.45+.55*sw),f=(mix(.0095*Math.sin(TAU*(s+.02)),-.0135*Math.sin(TAU*(s-.17)),r)*A)+c.fw.x+N.z.x*bal*(.45+.55*sw)+br*(.0022+.006*ef);
  // the camera sits in front of the spine: a quick turn carries it round, then the feet catch up
  const ox=-(Math.sin(P.by)-Math.sin(this.bs))*.055*q,oz=-(Math.cos(P.by)-Math.cos(this.bs))*.055*q,O=this.o;
  O.x=cb*x-sb*f+c.wx.x+ox;O.z=-sb*x-cb*f+c.wz.x+oz;O.y=this.y+hy*A+c.my.x+br*deep-c.sd.x*c.sd.x*9;
  const tre=(1+3.2*ef)*(1-.7*ads);
  O.p=c.pit.x+c.mp.x+(mix(-.0062*C(1,.13)-.0016*C(2,.05),-.0100*C(1,.24)-.0024*C(2,.10),r)*A)+br*(.0040+.0155*ef)+N.p.x*bal+this.tr.p.x*tre;
  O.w=c.yaw.x+(Math.cos(Math.PI*(g-.08))*mix(.0095,.0135,r)+k.y*.0030)*A+N.y.x*bal+this.tr.w.x*tre;
  O.r=c.rol.x+c.mr.x+(Math.sin(Math.PI*(g-.17))*mix(.0088,.0150,r)*k.l+k.y*.0022)*A-c.sd.x*.42+N.r.x*bal;P.air=this.air;return O}
}
const KEYS=['pit','rol','yaw','fw','wx','wz','my','mp','mr'],TR=.000045;
