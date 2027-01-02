// The stairs at the far end of the factory have the same hall at their foot. Nobody thought of that in time.
import * as T from './three.module.min.js';import{wrapA}from'./move.js';
const rnd=(a,b)=>a+Math.random()*(b-a),$=s=>document.querySelector(s);
export function hatz(c,o,O,A){const{quest,say,snd,P,game,L,cam,roomAt,door,touch,obj}=c,H={on:0,z:[]},S=(d,f)=>{const g=O.gen;setTimeout(()=>{if(O.gen==g&&!game.dead)f()},d*1e3)},TR=[25.5,1.2,-25.5];
 const jagt=(e,dt,t)=>{const dx=P.x-e.pos.x,dz=P.z-e.pos.z,D=Math.hypot(dx,dz);e.D=D;e.cd-=dt;e.lt+=dt;e.near=Math.max(0,Math.min(1,(5-D)/3));if(e.back>0||e.bp){game.grab(e,dt,t,D,dx,dz);return}if(e.lt<e.war){e.sp=e.v=0;return}e.look=new T.Vector3(P.x,P.fy+P.eye,P.z);e.jt=.35+.4*e.near;e.lo=1;if(game.dead){A.lauf(e,null,0,2,dt,t);return}if(A.kralle(e,D,dx,dz,dt))return;
  let go;if(e.pos.z>-.35)go=[dx,dz];else if(P.z>-.3){const x=24.3-e.pos.x,z=.5-e.pos.z;go=Math.abs(z)<5?[x*(Math.abs(z)<1.2?1:.6),z]:[24.3-e.pos.x,z]}else go=D<2.4?[dx,dz]:game.dirTo(game.PF,e.pos.x,e.pos.z)||[dx,dz];
  A.lauf(e,go,D<.95?0:(D>12?3.7:D>6?3.1:D>3?2.75:2.35)*e.sl,5.5,dt,t)};
 H.los=()=>{if(H.on)return;H.on=1;quest.hz=1;H.t=0;snd.play('slam',1,{pos:TR,rate:.7,wet:1.8});S(.9,()=>snd.play('slam',1.1,{pos:TR,rate:.62,wet:1.8}));S(1.0,()=>say('Was war das? Das kam von hinten.',2400));S(2.0,()=>snd.play('shriek',1,{pos:TR,rate:.8,wet:2}));S(2.5,()=>{snd.play('slam',1.3,{pos:TR,rate:.9,wet:1.6});snd.play('rattle',1,{pos:TR,rate:.6,wet:1.4});game.jolt=.35;
   const C=game.foe.filter(e=>e.kind=='crawler').sort((a,b)=>(b.off||b.dt>=0?1:0)-(a.off||a.dt>=0?1:0)||b.D-a.D).slice(0,touch?6:8);H.z=C;C.forEach((e,i)=>{/* the way from the stairs runs behind the wall and comes out at the back end of the corridor */const x=27+(i>>1)*.95,z=-24.25+(i%2?.5:-.5)+rnd(-.08,.08);game.neu(e,x,L.floorAt(x,z),z,-Math.PI/2);Object.assign(e,{ext:jagt,hp:4,sl:rnd(.94,1.1),lt:0,war:.1+i*.22,up:1,st:'come',lo:1,amb:0,L})})});S(3.4,()=>say('Die Treppe! Die sind über die Treppe gekommen!',3000));S(6.5,()=>{if(quest.lab==6)say(door.X0.lock?'Die Kette. Mach schon!':'Lauf!',2000)})};
 // cutting takes a moment: jaws on, press, press again, through
 H.kette=()=>{if(H.ke>0||!door.X0.lock)return;H.ke=.001;H.kn=0;snd.play('chain',.8,{pos:[24.3,1,0]});if(!H.on&&quest.lab==6)H.los()};
 H.place=()=>{for(const e of H.z){e.ext=null}Object.assign(H,{on:0,z:[],ke:0,wt:0,raus:0,en:0});quest.hz=0};
 H.update=(dt,t)=>{if(H.ke>0){if(Math.hypot(P.x-24.3,P.z)>2.3){H.ke=0;say('Nicht loslassen.',1400);return}const a=H.ke;H.ke+=dt;if(a<.45&&H.ke>=.45){snd.play('gkratz',.8,{pos:[24.3,1,0],rate:.7});game.jolt=.15}if(a<1.05&&H.ke>=1.05){snd.play('creak',.7,{pos:[24.3,1,0],rate:1.6});game.jolt=.2}if(H.ke>=1.5){H.ke=0;c.kette()}}
  if(quest.lab!=6||quest.luk!=3)return;const r=roomAt(P.x,P.z);H.wt+=dt;if(!H.on&&r=='K'&&-P.z<8.5&&-P.z>.6&&H.wt>15&&(quest.gz||H.wt>75))H.los();
  if(H.on&&P.z>1.5&&!H.raus){H.raus=1;say('In den Wald! Zum Auto!',2600)}
  if(quest.in&&P.z>1&&Math.hypot(P.x-24.3,P.z)>11.5&&!H.en&&!game.dead){H.en=1;c.ende()}};
 return H}
