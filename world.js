// Level facts shared by movement, shots, sound and physics: floor heights, solids with real top and bottom, doors.
export const RADIUS=.24,GZ=-.16,FZ=-50.4,SNAG=[2.6,-53.4]; // FZ: the fence runs across the woods behind the start, SNAG: the dead tree behind it
const ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
export const pathX=y=>1.3+2.6*Math.sin((y+3)*.105)*Math.max(0,Math.min(1,(-y-3)/9)),pathE=y=>24.3-1.5*Math.sin(y*.13)*Math.max(0,Math.min(1,-y/9));
export const pathD=(x,y)=>Math.min(Math.abs(x-pathX(y)),Math.abs(x-pathE(y)));
// signed distance to the middle of the river, negative on the side of the hospital
export const river=(x,y)=>{const h=Math.hypot(x-27,y+30);return(x<27?(y>-30?12-h:x-15):(y>-30?-18-y:Math.min(x-15,-18-y)))+.6*Math.sin(y*.31)+.5*Math.sin(x*.27+1.3)};
// the ground of the courtyard and the yard behind it, the same sum as in tools/fassade_geo.py
export const yh=(x,y)=>{const e=y>33?Math.min(x-.1,25.5-x,y-33.3):Math.min(x-9.7,16.8-x),k=ss(0,1.3,e);return-.02+k*(.13*Math.sin(x*1.1+y*.6)*Math.sin(y*.83-x*.35+1)+.05*Math.sin(x*3.1+y*1.7)+.03*Math.sin(y*4.3-x*2.2))};
// leaves stop at the walls
export const WALLCLIP=`if(wp.z<-.12&&wp.y<7.&&((wp.z>-25.5&&((wp.x>-6.&&wp.x<9.70)||(wp.x>16.80&&wp.x<33.)))||(wp.z<-33.&&wp.z>-48.&&((wp.x>-27.&&wp.x<.10)||(wp.x>25.50&&wp.x<51.)))||(wp.z<-28.&&wp.z>-33.3&&wp.x>0.&&wp.x<25.6)||(wp.z<-28.&&wp.z>-34.75&&wp.x>7.8&&wp.x<15.4)||(wp.z<-25.42&&wp.z>-28.3&&wp.x>5.4&&wp.x<20.2)))discard;`;
export const hof=(x,z)=>{const y=-z;return x>9.6&&x<16.9&&y>-.1&&y<25.42?'h':x>.05&&x<25.55&&y>33.25&&y<47.02?'y':''};
// which part of the open air can be seen at all: v the woods, h the courtyard, y the yard behind
export const SEE={v:1,h:1,y:1,at:''};export function see(room,x,z){const X=room=='X',k=X?hof(x,z):'';SEE.at=k;SEE.v=X?k?.5:1:'WNOHUVST'.includes(room)?.5:1;SEE.h=X?k=='h':'WNOHUCRKM'.includes(room);SEE.y=X?k=='y':'AQVSTK'.includes(room)&&-z>26}
export const xleft=y=>{const a=ss(-14,-3,y),b=ss(0,3,y);return(pathX(y)-5)*(1-a)-3.9*a-3.1*b},WATER=-.62;
export function hill(x,y){const r=Math.abs(river(x,y)),s=xleft(y)-x,f=1-ss(3,13,y),cr=Math.sin(x*1.3+y*.7)*.5+Math.sin(y*1.1-x*.4+2)*.5;return hill0(x,y,ss(4,10,r))-1.55*(1-ss(1.5,8,r))+f*(7.5*ss(0,9.5,s)+.55*ss(1,4,s)*cr)+3.1*ss(31.5,49,x)*ss(5,16,r)*ss(-17,-5,y)*f}
function hill0(x,y,kr){const k=ss(1.4,9,pathD(x,y))*ss(-2,-9,y)*kr,n=Math.sin(x*.21+y*.13)*.5+Math.sin(x*.09-y*.17+1.7)*.8+.35*Math.sin(x*.53+1.1)*Math.sin(y*.47);return GZ+k*(.35+.55*n)+.025*Math.sin(x*2.1+Math.sin(y*1.7))*Math.sin(y*1.9)*ss(0,-2,y)+.004}
export class Level{
 constructor(D){this.D=D;
  // solids: x0,z0,x1,z1,y0,y1,wall
  this.cols=D.col.map(([a,b,c,d,e,f,w])=>[Math.min(a,c),-Math.max(b,d),Math.max(a,c),-Math.min(b,d),e??0,f??1,w|0]).filter(c=>c[2]-c[0]>.001);
  this.hash=new Map;this.cols.forEach((c,i)=>{for(let x=Math.floor((c[0]-.3)/2);x<=Math.floor((c[2]+.3)/2);x++)for(let z=Math.floor((c[1]-.3)/2);z<=Math.floor((c[3]+.3)/2);z++){const k=x*4096+z;(this.hash.get(k)||this.hash.set(k,[]).get(k)).push(c)}});
  this.fl=D.floors.map(([a,b,c,d,e,f])=>[a,b,c,d,e,f]);this.rm=D.rm;this.doors=[]}
 cell(x,z){return this.hash.get(Math.floor(x/2)*4096+Math.floor(z/2))||[]}
 floorAt(x,z){const y=-z;let h=-9;for(const f of this.fl)if(x>=f[0]&&x<=f[2]&&y>=f[1]&&y<=f[3]){const v=f[4]==f[5]?f[4]:f[4]+(f[5]-f[4])*(y-f[1])/(f[3]-f[1]);if(v>h)h=v}if(h<-.1&&y<-.3)return hill(x,y);return h<-5?hof(x,z)?yh(x,y):0:h}
 inside(x,z){const y=-z;if(y<-.3)return 0;for(const f of this.fl)if(x>=f[0]&&x<=f[2]&&y>=f[1]&&y<=f[3])return 1;return this.yards&&(hof(x-.3,z)||hof(x+.3,z))?1:0}
 roomAt(x,z){const y=-z;if(y<-.15)return'X';for(const k in this.rm){const r=this.rm[k];if(x>r[0]-.12&&x<r[2]+.12&&y>r[1]-.12&&y<r[3]+.12)return k}return'X'}
 ceil(x,z){const k=this.roomAt(x,z);if(k=='X')return 90;const r=this.rm[k];return r[4]+r[5]}
 // circle against solids that overlap the body height, then against door leaves
 collide(p,fy,rad=RADIUS,push=0,dt=.016){for(let it=0;it<3;it++){for(const[a,b,c,d,y0,y1]of this.cell(p.x,p.z)){if(y0>fy+1.6||y1<fy+.33)continue;const x=Math.max(a,Math.min(p.x,c)),z=Math.max(b,Math.min(p.z,d)),dx=p.x-x,dz=p.z-z,q=dx*dx+dz*dz;if(q>=rad*rad)continue;if(q>1e-9){const l=Math.sqrt(q),k=(rad-l)/l;p.x+=dx*k;p.z+=dz*k}else{const e=[p.x-a,c-p.x,p.z-b,d-p.z],i=e.indexOf(Math.min(...e));if(i==0)p.x=a-rad;if(i==1)p.x=c+rad;if(i==2)p.z=b-rad;if(i==3)p.z=d+rad}}
   for(const D of this.doors)D.touch(p,fy,rad,push,dt)}}
 // a round thing of radius r at height y, pushed out of everything solid that reaches that high. Returns 0 when it still sticks in something
 frei(q,y,r,n=4){for(let it=0;it<n;it++){let hit=0;for(const[a,b,c,d,y0,y1]of this.cell(q.x,q.z)){if(y0>y+r||y1<y-r)continue;const x=Math.max(a,Math.min(q.x,c)),z=Math.max(b,Math.min(q.z,d)),dx=q.x-x,dz=q.z-z,k=dx*dx+dz*dz;if(k>=r*r-1e-7)continue;hit=1;if(k>1e-9){const l=Math.sqrt(k),m=(r-l)/l;q.x+=dx*m;q.z+=dz*m}else{const e=[q.x-a,c-q.x,q.z-b,d-q.z],i=e.indexOf(Math.min(...e));if(i==0)q.x=a-r;if(i==1)q.x=c+r;if(i==2)q.z=b-r;if(i==3)q.z=d+r}}if(!hit)return 1}return 0}
 // the lens hangs on a chest that sways. It goes from the middle of the body towards where the chest carries it, in small steps, and stops at whatever is solid
 auge(P,c,r=.16){const tx=c.x-P.x,tz=c.z-P.z,l=Math.hypot(tx,tz),n=Math.max(1,Math.ceil(l/.05)),q={x:P.x,z:P.z};this.frei(q,c.y,r);for(let i=0;i<n;i++){const a=q.x,b=q.z;q.x+=tx/n;q.z+=tz/n;for(const D of this.doors)D.touch(q,P.fy,r,0,0);if(!this.frei(q,c.y,r)){q.x=a;q.z=b;break}}c.x=q.x;c.z=q.z;const f=this.floorAt(q.x,q.z);if(f>P.fy-.6&&c.y<f+r)c.y=f+r;const h=this.ceil(q.x,q.z);if(c.y>h-r&&P.fy<h-.5)c.y=h-r}
 // the body, from where it stood before this step to where it wants to be: never through a wall and never into one. Doors give way, walls do not
 fest(P,ox,oz){const fy=P.fy,dx=P.x-ox,dz=P.z-oz;if(dx*dx+dz*dz>.64)return;const hi=([,,,,y0,y1])=>y0<=fy+1.6&&y1>=fy+.33,q={x:P.x,z:P.z};
  for(const b of this.cell(ox,oz)){if(!hi(b)||ox>b[0]&&ox<b[2]&&oz>b[1]&&oz<b[3])continue;let u=0,v=1;for(const[o,d,a,c]of[[ox,dx,b[0],b[2]],[oz,dz,b[1],b[3]]]){if(Math.abs(d)<1e-9){if(o<=a||o>=c){u=2;break}continue}let s=(a-o)/d,t=(c-o)/d;if(s>t)[s,t]=[t,s];u=Math.max(u,s);v=Math.min(v,t)}if(u<v){P.x=ox;P.z=oz;return 1}}
  for(let it=0;it<4;it++){let hit=0;for(const b of this.cell(q.x,q.z)){if(!hi(b))continue;const x=Math.max(b[0],Math.min(q.x,b[2])),z=Math.max(b[1],Math.min(q.z,b[3])),ex=q.x-x,ez=q.z-z,k=ex*ex+ez*ez,r=.215;if(k>=r*r)continue;hit=1;if(k<1e-9){P.x=ox;P.z=oz;return 1}const l=Math.sqrt(k),m=(r-l)/l;q.x+=ex*m;q.z+=ez*m}if(!hit)break;if(it==3){P.x=ox;P.z=oz;return 1}}
  P.x=q.x;P.z=q.z}
 // exact slab test against every solid, floor and ceiling by marching the single-valued height
 ray(o,d,max=40,los){let t=max,n=[0,1,0],k='';const D=[d.x,d.y,d.z],O=[o.x,o.y,o.z];let ex=O[0]+D[0]*max,ez=O[2]+D[2]*max;const X0=Math.min(O[0],ex),X1=Math.max(O[0],ex),Z0=Math.min(O[2],ez),Z1=Math.max(O[2],ez);
  for(const c of this.cols){if(c[0]>X1||c[2]<X0||c[1]>Z1||c[3]<Z0)continue;let lo=0,hi=t,ax=-1,ok=1;for(let i=0;i<3;i++){const mn=i==0?c[0]:i==1?c[4]:c[1],mx=i==0?c[2]:i==1?c[5]:c[3];if(Math.abs(D[i])<1e-7){if(O[i]<mn||O[i]>mx){ok=0;break}continue}let a=(mn-O[i])/D[i],b=(mx-O[i])/D[i];if(a>b){const q=a;a=b;b=q}if(a>lo){lo=a;ax=i}if(b<hi)hi=b;if(lo>hi){ok=0;break}}if(ok&&ax>=0&&lo<t){t=lo;n=[0,0,0];n[ax]=-Math.sign(D[ax]);k=c[6]?'wall':'prop'}}
  for(const L of this.doors){const q=L.hit(o,d,t);if(q&&!(los&&L.glass)){t=q.t;n=q.n;k='door';this.hitDoor=L}}
  if(los){ // only stairs can hide something between two points at head height
   for(let s=.4;s<t;s+=.4+s*.01){const x=O[0]+D[0]*s,z=O[2]+D[2]*s;if(O[1]+D[1]*s<this.floorAt(x,z)-.02){t=s;k='floor';break}}return{t,n,k}}
  let p=0;for(let s=.12;s<Math.min(t,120);p=s,s+=.12+s*.01){const f=u=>{const x=O[0]+D[0]*u,z=O[2]+D[2]*u,y=O[1]+D[1]*u;return y<this.floorAt(x,z)?1:y>this.ceil(x,z)?2:0},h=f(s);if(h){let a=p,b=s;for(let i=0;i<12;i++){const m=(a+b)/2;f(m)?b=m:a=m}if(b<t){t=b;n=[0,h==1?1:-1,0];k=h==1?'floor':'ceil'}break}}
  return{t,n,k}}
}
// One door leaf on real hinges: mass, friction, a weak closer, bounce at the stop, pushed by whoever walks into it.
export class Door{
 constructor(d,D,snd){Object.assign(this,{d,snd,x:d.hinge[0],z:-d.hinge[1],w:d.w,h:d.h2,y:d.c[2]-d.h[2],glass:false,om:0,lock:d.lock||null});
  let o=null;for(const q of D.ops){const zz=q.z||0,h=d.hinge,[a,b]=q.r,[p0,p1]=q.at,[along,across]=q.ax=='x'?[h[1],h[0]]:[h[0],h[1]];if(Math.abs(zz-this.y)<.5&&along>a-.1&&along<b+.1&&across>p0-.1&&across<p1+.1)o=[q,(a+b)/2-along]}
  this.op=o?.[0];this.c0=o?(o[0].ax=='x'?(o[1]>0?Math.PI/2:-Math.PI/2):(o[1]>0?0:Math.PI)):d.yaw;const w=a=>Math.atan2(Math.sin(a),Math.cos(a));this.a=w(d.yaw-this.c0);this.a0=this.a;this.lim=1.75;this.n=d.n}
 get yaw(){return this.c0+this.a}
 ends(){const y=this.yaw;return[this.x+Math.cos(y)*this.w,this.z-Math.sin(y)*this.w]}
 near(p){const[ex,ez]=this.ends(),dx=ex-this.x,dz=ez-this.z,t=Math.max(0,Math.min(1,((p.x-this.x)*dx+(p.z-this.z)*dz)/(this.w*this.w)));return[this.x+dx*t,this.z+dz*t,t]}
 touch(p,fy,rad,push,dt){if(Math.abs(fy-this.y)>1.2||Math.hypot(p.x-this.x,p.z-this.z)>this.w+rad+.05)return;const[cx,cz,t]=this.near(p);let dx=p.x-cx,dz=p.z-cz,l=Math.hypot(dx,dz),r=rad+.025;if(l>=r)return;if(l<1e-4){dx=1;dz=0;l=1e-4}const nx=dx/l,nz=dz/l,pen=r-l,y=this.yaw,side=nx*-Math.sin(y)+nz*-Math.cos(y);
  if(push&&!this.lock&&!this.slam&&t>.12){ // the leaf gives way
   const da=-Math.sign(side)*pen/(this.w*t)*1.02,lim=this.lim;const na=Math.max(-lim,Math.min(lim,this.a+da));const got=(na-this.a)/da;this.a=na;this.om=this.om*.5+da/Math.max(dt,.008)*.35;if(!this.sq||this.sq<=0){this.sq=1.6+Math.random();if(Math.abs(this.om)>.4)this.snd.play('creak',.16,{pos:[cx,fy+1,cz],rate:1+Math.random()*.5})}if(got>.98)return}
  p.x+=nx*pen;p.z+=nz*pen}
 step(dt){this.sq=(this.sq||0)-dt;if(this.lock&&!this.slam){this.om=0;if(this.jar){this.jar*=Math.exp(-dt*9);this.a=Math.sin(performance.now()*.05)*this.jar*.02}else if(this.lock!='shut')this.a=0;return}
  if(this.slam){this.om+=-Math.sign(this.a)*dt*(7+6*Math.min(1,this.slam*2));this.slam+=dt;const s=Math.sign(this.a);this.a+=this.om*dt;if(Math.sign(this.a)!=s||Math.abs(this.a)<.01){this.a=0;this.om=0;this.slam=0;this.lock='shut';this.onshut?.()}return}
  this.om*=Math.exp(-dt*1.9);this.om-=Math.sign(this.om)*Math.min(Math.abs(this.om),dt*.18);this.a+=this.om*dt;if(Math.abs(this.a)>this.lim){this.a=Math.sign(this.a)*this.lim;if(Math.abs(this.om)>.8)this.snd.play('knock',Math.min(.6,Math.abs(this.om)*.2),{pos:[this.x,this.y+1,this.z]});this.om*=-.28}}
 // t along the ray to the leaf plane
 hit(o,d,max){const y=this.yaw,nx=-Math.sin(y),nz=-Math.cos(y),k=d.x*nx+d.z*nz;if(Math.abs(k)<1e-5)return null;const t=((this.x-o.x)*nx+(this.z-o.z)*nz)/k;if(t<.02||t>max)return null;const x=o.x+d.x*t-this.x,z=o.z+d.z*t-this.z,u=x*Math.cos(y)-z*Math.sin(y),v=o.y+d.y*t-this.y;return u>0&&u<this.w&&v>0&&v<this.h?{t,n:[-Math.sign(k)*nx,0,-Math.sign(k)*nz],u}:null}
 shot(o,d,u){const y=this.yaw,nx=-Math.sin(y),nz=-Math.cos(y);if(!this.lock)this.om+=(d.x*nx+d.z*nz)*u*1.1}
}
// A lift door: the leaf runs sideways into the wall. Same questions as for a hinged one, `a` says how far it is open.
export class Slide extends Door{
 constructor(d,D,snd){const ay=/^Z/.test(d.n)||d.ax=='y';d.hinge=ay?[d.c[0],d.c[1]-d.w/2]:[d.c[0]-d.w/2,d.c[1]];super(d,D,snd);this.ay=ay;this.z0=this.z;this.x0=this.x;this.dir=/0$/.test(d.n)?-1:1;this.a=this.a0=0;this.t=0;this.lock=null;this.sl=1}
 get yaw(){return this.ay?Math.PI/2:0}
 touch(p,fy,rad,push,dt){if(this.a<.85)super.touch(p,fy,rad,0,dt)}
 step(dt){const v=this.t>this.a?.95:-.80;if(v<0&&this.block?.()){return}const a=this.a;this.a=v>0?Math.min(this.t,a+v*dt*(.25+Math.sin(Math.min(1,a+.08)*3)*.9)):Math.max(this.t,a+v*dt*(.25+Math.sin(Math.min(1,a+.05)*3)*.9));if(this.a<.005&&!this.t)this.a=0;if(this.ay)this.z=this.z0-this.dir*this.a*this.w;else this.x=this.x0+this.dir*this.a*this.w;if(a>0&&!this.a&&this.dir<0)this.snd.play('knock',.5,{pos:[this.x0,this.y+1,this.z],rate:.55})}
 shot(){}
}
