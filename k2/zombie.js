// What got out of the tanks. They walk, run, climb and reach for you on their own two feet; near ones think every picture, far ones less often, but none ever jumps to another place.
import{T,V,Q,cl,mix,ss,sm,wrap,snd,pl,cam}from'./basis.js';import{Fig,loadFig}from'./figur.js';
// pale wet skin, black veins, blood round the mouth and down the front
const FR=`{float i=dot(diffuseColor.rgb,vec3(.3,.55,.15)),h=smoothstep(.30,.50,diffuseColor.r/max(diffuseColor.r+diffuseColor.g+diffuseColor.b,.001)-.02);vec3 p=k2P;
float v=abs(k2n(p.xy*21.+p.z*13.)-.5),ve=smoothstep(.05,.008,v)*smoothstep(.35,.6,k2n(p.xy*5.+3.));vec3 c=mix(diffuseColor.rgb,i*vec3(.66,.74,.66),.78);c=mix(c,vec3(.02,.012,.022),ve*.75);
float b=smoothstep(.12,.03,length((p-vec3(0.,1.52,.09))*vec3(1.,.55,.8))+.05*(k2n(p.xy*40.)-.5));b=max(b,smoothstep(.56,.66,k2n(p.xy*6.+ZS)+.22*smoothstep(.4,.0,abs(p.y-1.25))*step(0.,p.z)-.08));b=max(b,smoothstep(.13,.02,abs(abs(p.x)-.41)+abs(p.y-.88)*.6)*.8);
c=mix(c,vec3(.050,.005,.004)*(.6+k2n(p.xy*60.)),b*.9);diffuseColor.rgb=c;}`;
export const ARTEN=['patient','f_gast1','f_gast3','f_doktor','f_gast4'];
export const ladeZ=(n=Q?2:4)=>Promise.all(ARTEN.slice(0,n).map(loadFig));
const schrei=(z,g=1)=>{const n=Math.random();snd.play(n<.55?'growl':'shriek',g*(n<.55?.9:.5),{pos:[z.p.x,z.p.y+1.5,z.p.z],rate:z.ton*(n<.55?1:.85),wet:.25})};
export class Zombie{
 // o: {W, weg, biss(d,from), i}
 constructor(res,scn,o){Object.assign(this,o);this.f=new Fig(res,{ro:.6,x:{key:'zo'+o.i%5,frag:FR.replace('ZS',(o.i*3.7%10).toFixed(2))}});this.scn=scn;scn.add(this.f.root);this.p=this.f.pos;this.ton=.72+.5*((o.i*.37)%1);this.eil=.86+.28*((o.i*.61)%1);this.f.idle='tWart';this.f.gait='z1';const s=.97+.07*((o.i*.43)%1);this.f.root.scale.setScalar(s);this.reset();this.aus()}
 reset(){this.hp=100;this.tot=0;this.f.dead=-1;this.f.hand.L=this.f.hand.R=null;this.v=0;this.stun=0;this.biss_=0;this.path=null;this.pt=0;this.kl=null;this.sch=1+Math.random()*5;this.los=0;this.lt=0;this.seit=0;this.acc=0;this.zf=null;this.f.hit.x=this.f.hit.v=0}
 an(x,z,yaw=0,y=99){this.off=0;this.p.set(x,this.W.h(x,z,y),z);this.f.yaw=yaw;this.f.root.visible=true;return this}
 aus(){this.off=1;this.f.root.visible=false}
 treffTest(o,d,max){if(this.off||this.tot&&this.f.dead>.8)return null;const e=V(),c=(n,r,y=0)=>{const p=this.f.wp(n,0,y,0),t=(p.x-o.x)*d.x+(p.y-o.y)*d.y+(p.z-o.z)*d.z;if(t<.1||t>max)return null;return e.copy(o).addScaledVector(d,t).distanceTo(p)<r?t:null};if(Math.hypot(this.p.x-o.x,this.p.z-o.z)>max+1)return null;const h=c('head',.165,.1);if(h!=null)return{t:h,k:2};for(const[n,r,y]of[['chest',.26,.1],['spine',.24,0],['hips',.23,0],['thighL',.15,-.15],['thighR',.15,-.15],['shinL',.12,-.1],['shinR',.12,-.1]]){const t=c(n,r,y);if(t!=null)return{t,k:1}}return null}
 getroffen(k,dm=34){if(this.tot)return 0;this.hp-=k==2?dm*3.2:dm;const H=this.f.hit;H.v+=k==2?9:5;H.w+=(Math.random()-.5)*7;this.stun=Math.max(this.stun,k==2?.9:.28);snd.play('flesh',.8,{pos:this.p.toArray(),rate:.8});if(this.hp<=0){this.stirb();return 1}if(Math.random()<.5)schrei(this,.8);return 0}
 stirb(){this.tot=1;this.f.dead=0;this.kl=null;this.f.hand.L=this.f.hand.R=null;this.biss_=0;snd.play('fall',.7,{pos:this.p.toArray()})}
 // over a wall, out of a shaft, through a window: a path of points with heights, hands on the edge
 klettere(pts,d,kante){this.kl={pts,d,t:0,kante}}
 step(dt,t,ziel,andere){const f=this.f;if(this.off)return;const D=this.D=Math.hypot(this.p.x-cam.position.x,this.p.z-cam.position.z);f.lod(D);
  // out of sight of the camera: everything goes on, only the skin is not moved for every picture
  const fx=-Math.sin(cam.rotation.y),fz=-Math.cos(cam.rotation.y),vor=(this.p.x-cam.position.x)*fx+(this.p.z-cam.position.z)*fz;f.mesh.visible=vor>-2.2&&D<(this.sicht||95);this.acc+=dt;const zeig=f.mesh.visible&&(D<22||(this.fr=(this.fr|0)+1)%(D<45?2:3)==0)||this.acc>.25&&D<14;
  if(this.tot){if(zeig&&f.dead<3.2){f.update(this.acc);this.acc=0}return}
  if(this.kl){const k=this.kl;k.t+=dt;const u=cl(k.t/k.d),n=k.pts.length-1,i=Math.min(n-1,u*n|0),a=k.pts[i],b=k.pts[i+1],q=ss(0,1,u*n-i);this.p.set(mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2],q));const yw=Math.atan2(k.pts[n][0]-k.pts[0][0],k.pts[n][2]-k.pts[0][2]);if(Math.hypot(k.pts[n][0]-k.pts[0][0],k.pts[n][2]-k.pts[0][2])>.05)f.yaw+=wrap(yw-f.yaw)*Math.min(1,dt*8);if(k.kante){const R=V(-Math.cos(f.yaw),0,Math.sin(f.yaw));const on=u<.7;f.hand.L=on?{p:k.kante.clone().addScaledVector(R,-.24)}:null;f.hand.R=on?{p:k.kante.clone().addScaledVector(R,.24)}:null}f.sp=.9;f.lean=.35;f.update(dt);this.acc=0;if(u>=1){this.kl=null;f.hand.L=f.hand.R=null;f.lean=0;this.path=null}return}
  this.stun-=dt;this.biss_-=dt;const z=ziel?.pos||ziel?.p||ziel,dx=z?z.x-this.p.x:0,dz=z?z.z-this.p.z:0,d=z?Math.hypot(dx,dz):99,hoch=z?Math.abs(z.y-this.p.y)<1.3:0;
  if(z&&(this.lt-=dt)<0){this.lt=.3+Math.random()*.2;const a=V(this.p.x,this.p.y+1.3,this.p.z),q=V(dx,z.y-this.p.y,dz).normalize();this.los=d<60&&this.W.ray(a,q,Math.max(.1,d-.4)).t>=d-.6}
  let sp=0;if(z&&this.stun<=0&&d>.75){let gx=z.x,gz=z.z;if(!this.los||this.stur){this.pt-=dt;if(!this.path||this.pt<0){this.pt=1+Math.random()*.8+(d>40?1.5:0);this.path=this.weg(this.p.x,this.p.z,z.x,z.z);this.pi=1}const w=this.path;if(w?.length){while(this.pi<w.length-1&&Math.hypot(w[this.pi][0]-this.p.x,w[this.pi][1]-this.p.z)<.8)this.pi++;const q=w[Math.min(this.pi,w.length-1)];gx=q[0];gz=q[1]}}else this.path=null;
   // a little to the side of each other, so they come as a crowd and not as a row
   let ax=gx-this.p.x,az=gz-this.p.z;const l=Math.hypot(ax,az)||1,sw=.25*Math.sin(t*.9+this.i*2.1)*cl(d/8);ax=ax/l-az/l*sw;az=az/l+ax*sw;this.dir=Math.atan2(ax,az);const nah=d<2.2&&hoch;sp=(nah?4.6:d>55?5.6:d>32?4.7:(this.tempo||3.75))*this.eil}
  if(z&&d<1.25&&hoch&&this.biss_<-.55&&this.stun<=0&&this.los!==0){this.biss_=.55;this.zu=0;schrei(this,1.1)}if(this.biss_>0){sp*=.35;if(!this.zu&&this.biss_<.27){this.zu=1;if(d<1.5)this.biss(this.kraft||13,this.p,this)}}
  this.v=sm(this.v,sp,sp>this.v?3:6,dt);const dy=wrap((d<3&&z?Math.atan2(dx,dz):this.dir??f.yaw)-f.yaw);f.yaw+=cl(dy,-dt*4.6,dt*4.6);
  if(this.v>.05){const a=this.dir??f.yaw,ox=this.p.x,oz=this.p.z;this.p.x+=Math.sin(a)*this.v*dt;this.p.z+=Math.cos(a)*this.v*dt;if(D<60||!this.path)this.hitO=this.W.push(this.p,.3,this.p.y);else this.hitO=null;if(andere)for(const o of andere){if(o==this||o.off||o.tot||o.kl)continue;const x=this.p.x-o.p.x,zz=this.p.z-o.p.z,l=x*x+zz*zz;if(l<.5&&l>1e-4){const q=Math.sqrt(l),k=(.71-q)*.5/q;this.p.x+=x*k;this.p.z+=zz*k}}const mv=Math.hypot(this.p.x-ox,this.p.z-oz)/Math.max(dt,1e-4);f.sp=sm(f.sp,mv,9,dt);this.fest=mv<this.v*.3?(this.fest||0)+dt:0;if(this.fest>.25)this.pt=Math.min(this.pt,0),this.los=this.fest>1.2?0:this.los}else f.sp=sm(f.sp,0,8,dt);
  const g=this.W.h(this.p.x,this.p.z,this.p.y+.5);this.p.y=g<this.p.y-.5?Math.max(g,this.p.y-7*dt):sm(this.p.y,g,12,dt);const n=Math.floor(f.ph*2);if(n!=this.n0&&this.v>.7&&D<22){this.n0=n;const k=this.W.fl?.k||this.W.kind(this.p.x,this.p.z);snd.play({holz:'step_wood',bruecke:'step_wood',kies:'step_rubble',beton:'step_hard',asphalt:'step_hard',wasser:'step_wet',matsch:'step_wet'}[k]||'step_leaf',.34,{pos:this.p.toArray(),rate:.62+Math.random()*.15,wet:.1})}
  if((this.sch-=dt)<0&&D<45){this.sch=3.5+Math.random()*7;schrei(this)}
  if(!zeig)return;const A=this.acc;this.acc=0;const o=f.o,w=Math.sin(t*2.1+this.i*1.7),r=ss(1.9,3,f.sp),b=cl(this.biss_/.55);o.spine=[.16+.16*r+.25*b,0,.05*w];o.neck=[-.10,0,.14*Math.sin(t*1.3+this.i)];o.head=[-.12*r,0,.16*Math.sin(t*.9+this.i*2)];if(f.b.jaw)o.jaw=[.20+.14*w+.35*b,0,0];
  // arms reach out when it is close
  const nah=cl((3.4-d)/1.6)*(hoch?1:0);if(nah>.02&&z){const F=V(Math.sin(f.yaw),0,Math.cos(f.yaw)),R=V(-F.z,0,F.x);for(const[s,k]of[['L',-1],['R',1]]){const p=V(this.p.x,this.p.y+1.28+.10*Math.sin(t*5+k+this.i)+.12*b,this.p.z).addScaledVector(F,.42+.16*b+.05*Math.sin(t*6.3+k*2)).addScaledVector(R,k*(.19-.05*b));f.hand[s]={p,w:nah*.9}}}else f.hand.L=f.hand.R=null;
  f.look=z&&d<9?cam.position:null;f.update(A,D<14?{h:(x,zz)=>this.W.h(x,zz,this.p.y+.5)}:{})}
 frei(){this.scn.remove(this.f.root);this.f.free()}}
// the ray of a shot through a crowd
export function schuss(Z,s,W,puff,{dm=34}={}){const r=W.ray(s.o,s.d,140);let b=null;for(const z of Z){const h=z.treffTest(s.o,s.d,r.t);if(h&&(!b||h.t<b.t))b={...h,z}}if(!b)return{t:r.t,k:r.k,n:r.n};const p=s.o.clone().addScaledVector(s.d,b.t);puff?.(p,{n:9,v:1.2,up:.9,c:[.12,.010,.008],s:.06,l:.55});b.tot=b.z.getroffen(b.k,dm);return b}
