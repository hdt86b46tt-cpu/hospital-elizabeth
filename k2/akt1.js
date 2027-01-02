// First half: out of the hut, through the jungle with everything from the tanks behind, the lot and the car.
import{T,V,U,PO,IN,S,Q,cl,ss,mix,sm,wrap,cam,say,sub,goal,hint,kino,snd,bed,pl,dur,dull,over,strahl,M,walk}from'./basis.js';
import{G,denk,sag,save,ziel,nutz,weg,blick,geh,fahrtCam,schau,szene,frei,treffer,start as neu,nogun}from'./main.js';
import{dschungel,WL}from'./dschungel.js';import{Zombie,ladeZ,schuss}from'./zombie.js';import{auto,Fahrt,stumm}from'./auto.js';import{sunCol}from'./waffe.js';import{Fig,loadFig}from'./figur.js';
const{P,R}=G;let W,Z=[],car,F,bod,gu,D={};const X=V;
export async function bau(scn,ready){const[w,res,ich]=await Promise.all([dschungel(scn,{ready:x=>ready(x*.9)}),ladeZ(),loadFig('f_gast2')]);W=G.W=w;
 Z=Array.from({length:Q>1?4:Q?5:7},(_,i)=>new Zombie(res[i%res.length],scn,{W,i,weg:(...a)=>W.netz.weg(...a),biss:treffer}));
 car=auto();scn.add(car.g);F=new Fahrt(car,{vmax:15,ac:4.2});bod=W.box(0,0,.86,2.15,0,-20,0,'metall');
 gu=new Fig(ich);scn.add(gu.root);gu.root.visible=false;
 scn.zz=()=>Z;W.lampe.intensity=0;W.lampe2.intensity=0;ready(1)}
const staub=(p,k,n)=>{if(!p||p.distanceTo(cam.position)>60)return;W.puff(p,{n:k=='holz'?6:8,v:1.4,up:1.6,c:k=='holz'?[.16,.11,.06]:k=='metall'?[2,1.4,.6]:[.09,.07,.05],s:.05,l:.6,d:n});snd.play('impact',.35,{pos:p.toArray(),rate:k=='metall'?1.6:.9})};
const lichtAn=()=>{W.licht(1);PO.evT=.62;PO.ray=.7;G.amb=.55;G.sunK=1;sunCol(W.sun.l.color,0)};
export function start(ck){W.luke.rotation.x=0;W.schloss.visible=false;W.riegel.visible=false;W.key.visible=false;W.deck.off=0;W.hut.dr.rotation.y=1.75;W.hut.col.off=1;W.ltorc.off=0;W.ltor.forEach(m=>m.position.x=-9+m.s*.395);W.nest.forEach(n=>n.on=1);
 for(const z of Z){z.reset();z.aus()}
 F.set(W.auto.x,W.auto.z,-1.27,W.auto.y);car.licht(0);car.tuer.rotation.y=0;fwPark();car.g.position.copy(W.auto);car.g.position.y=W.h(W.auto.x,W.auto.z,99);car.g.rotation.set(0,-1.27,0);bod.x=W.auto.x;bod.z=W.auto.z;bod.c=Math.cos(-1.27);bod.s=Math.sin(-1.27);bod.y1=car.g.position.y+1.3;bod.y0=-20;bod.off=0;gu.root.visible=false;for(let i=0;i<4;i++)strahl(i);nogun(0);
 D.t=0;D.jagd=0;D.off=0;D.faehrt=0;D.sah=0;D.lot=0;D.rest=Q?6:10;D.nach=12;P.fast=0;G.schuss=schuss_;G.tick.push(tick);lichtAn();
 nutz({p:()=>car.g.localToWorld(V(-.95,.8,.1)),r:1.7,c:-.2,t:'Einsteigen',wenn:()=>!D.off,f:()=>szene(einsteigen())});
 nutz({p:V(W.stamm.x,W.stamm.y,W.stamm.z),r:2.1,c:.4,t:'Über den Stamm klettern',f:()=>szene(stamm())});
 if(ck=='auto'){P.pos.set(33.4,0,-211.5);P.pos.y=W.h(33.4,-211.5,99);P.yaw=0;D.jagd=1;D.lot=1;ziel('Erreiche dein Auto');Z.forEach((z,i)=>z.an(14+i*3.1,-178-(i%3)*3,Math.PI))}
 else{P.pos.set(0,0,-3.6);P.pos.y=W.h(0,-3.6,99);P.yaw=-.05;ziel('');D.wart=4.5;save('dschungel');say('Tageslicht. Ich war die ganze Nacht da drin.',3600)}}
const fwPark=()=>{F.v=0;F.roll=F.nick=F.neig=0;F.gas=0;for(const r of car.rad)r.dr.rotation.y=0};
// ---------- every picture of this half
function tick(dt,t){
 const at=P.pos;
 // sound of the forest
 const o=1;bed('urwald',.62*o*(D.innen??1),{t:.5});bed('zikade',.10*o,{t:.8});const bx=cl(at.x,-50,44);bed('bach',-.0+.85,{pos:[bx,WL,-112+4.2*Math.sin(bx*.085+.6)]});if(o&&(D.vg=(D.vg??4)-dt)<0){D.vg=5+Math.random()*9;const a=Math.random()*6.28;pl(['specht','heul','ast2'][Math.random()*3|0],.16,{pos:[at.x+Math.cos(a)*22,at.y+7,at.z+Math.sin(a)*22],ref:6,wet:.3,rate:.9+Math.random()*.3})}
 if(G.mode=='tot'||D.faehrt){horde(dt,t);return}
 // hut: darker inside
 if(G.mode!='szene'){const inn=Math.abs(at.x)<1.95&&Math.abs(at.z)<2.55?1:0;PO.evT=mix(.62,1.5,inn);G.wf.inSun=inn?0:1;D.innen=sm(D.innen??1,inn?.55:1,3,dt)}
 W.br.step(at.x,at.z,W.fl?.k=='bruecke'&&Math.abs(at.x-W.br.x)<1,dt);if(G.mode!='frei'){horde(dt,t);return}
 W.h(at.x,at.z,at.y);if(W.fl?.k=='bruecke'){if((D.kn=(D.kn||0)-dt*Math.hypot(P.vx,P.vz))<0){D.kn=1.1+Math.random();snd.play('creak',.35,{rate:1.5+Math.random()*.5,wet:.1})}}
 const kd=W.fl?'':W.kind(at.x,at.z);P.dick=kd=='wasser'?.55:kd=='matsch'?.25:0;if(kd=='wasser'&&Math.hypot(P.vx,P.vz)>.6&&(D.rg=(D.rg||0)-dt)<0){D.rg=.28;W.ring(at.x,at.z,.6)}
 // under the trunk one ducks, in the thicket one can crouch
 let bu=0;for(const b of W.near(at.x,at.z,W.soft))if(Math.hypot(b.x-at.x,b.z-at.z)<b.r+.35)bu=1;const v=Math.hypot(P.vx,P.vz),du=Math.hypot(at.x-W.duck.x,at.z-W.duck.z)<W.duck.r+1;P.duck=du||bu&&v<.9||IN.key.has('KeyC')?1:0;P.versteckt=0;
 for(const n of W.nest)if(n.on&&Math.hypot(n.p.x-at.x,n.p.z-at.z)<7&&v>1.5){n.on=0;W.voegel(n.p)}
 if(at.z<-206&&!D.lot){D.lot=1;if(S.ck!='auto')save('auto');ziel('Erreiche dein Auto')}
 if(D.lot&&!D.sah&&at.distanceTo(W.auto)<17){D.sah=1;sag('i4')}
 if(!D.jagd&&(D.wart-=dt)<0){D.jagd=1;R.run(ankunft())}
 horde(dt,t);const L=lebt(),nah=Math.min(99,...L.map(z=>Math.hypot(z.p.x-at.x,z.p.z-at.z))),se=L.some(z=>z.los);G.ten=sm(G.ten,!D.jagd?.15:nah<14?1:se?.85:nah<40?.65:.45,1.2,dt);G.calm=sm(G.calm,D.jagd?0:.5,.5,dt);P.angst=G.ten;
 if(D.jagd){if(nah<4)denk('nah',['Nicht umdrehen. Laufen.','Weg! Weg von mir!','Ich kann die atmen hören.'],11);else if(nah>45&&P.ef<.5)denk('weit',['Kurz Luft holen. Nur kurz.','Die hören nicht auf. Die werden nie müde.','Sind sie weg? Nein. Da hinten knackt es.'],16);else if(P.ef>.9)denk('luft',['Meine Lunge brennt.','Seitenstechen. Egal. Weiter.','Komm schon, Beine.'],15)}
 if(P.zu){P.zu=0;denk('dicht',['Hier ist alles zugewachsen. Da komm ich nicht durch.','Zu dicht. Außen rum.'],12)}else if(P.dn>1.4)denk('blatt',['Dieses Grünzeug hält mich auf.','Ich seh nichts mehr vor lauter Blättern.'],25)
 if(W.fl?.k=='bruecke')denk('br',['Bitte halt. Bitte halt einfach.'],99)}
const lebt=()=>Z.filter(z=>!z.off&&!z.tot);
function horde(dt,t){for(const z of Z)z.step(dt,t,P,Z);
 // whoever is down is followed by another one out of the shaft, as long as there are any
 if(D.jagd&&!D.lot&&D.rest>0&&G.mode!='tot'&&(D.nach-=dt)<0){D.nach=5;const z=Z.find(z=>z.off||z.tot&&z.f.dead>3&&z.D>35);if(z){D.rest--;raus(z)}}}
// out of the lid in the floor of the hut, hands on the rim, and through the open door
const raus=(z,d=1.5)=>{z.reset();z.an(0,1.05,Math.PI,-9);z.off=0;z.f.root.visible=true;const x=(Math.random()-.5)*.3;z.klettere([[x,-2.3,1.12],[x,-1.0,1.06],[x*1.5,.10,.55],[x*2,.10,-.5]],d,V(0,.14,.36))};
function*ankunft(){const L=[0,.1,1],LU=W.luke;for(const k of[1,.9,1.2]){pl('hau',1.2*k,{pos:L,rate:.7+.1*k,ref:8,wet:.3});snd.play('rattle',.6,{pos:L,rate:.5});LU.rotation.x=.05;yield .12;LU.rotation.x=0;yield .75}
 sag('i7',{t:'Die sind immer noch hinter mir.'});yield .7;pl('bumm',1.4,{pos:L,ref:14,wet:.3});W.deck.off=1;yield*over(.35,u=>LU.rotation.x=1.95*ss(0,1,u));snd.play('shriek',.9,{pos:L,rate:.7,wet:.5});ziel('Lauf! Zum Auto');for(let i=0;i<Z.length;i++){raus(Z[i],1.25);yield .95}}
// ---------- the player's shot
function schuss_(s){const b=schuss(Z,s,W,W.puff);if(!b.z)staub(s.o.clone().addScaledVector(s.d,b.t),b.k,b.n);else if(b.tot&&Math.random()<.5)denk('treff',['Liegen bleiben. Bitte bleib liegen.','Einer weniger. Und hinten kommen drei neue.','Kopf. Immer auf den Kopf.'],9);W.voegel(V(s.o.x+s.d.x*14,s.o.y+5,s.o.z+s.d.z*14),6)}
// over the fallen trunk: hands on the bark, one leg, the other, down
function*stamm(){const s=W.stamm,A=G.wf.arms,z0=P.pos.z,seite=z0>s.z?1:-1,x=cl(P.pos.x,s.x-2.6,s.x+2.6),y0=P.pos.y;yield*geh(x,s.z+seite*.95,.35);yield*blick(X(x,s.y+.35,s.z-seite*1.5),.25);snd.play('cloth',.8);const y1=W.h(x,s.z-seite*1.1,99);let l=0;
 yield*over(1.35,(u,dt)=>{P.pos.z=mix(s.z+seite*.95,s.z-seite*1.1,ss(.2,.95,u));const h=ss(.05,.45,u)*(1-ss(.62,1,u));P.pos.y=mix(y0,y1,ss(.5,1,u))+(s.y-y0-.12)*h;P.ey=1.55-.55*Math.sin(3.14*u);P.fx.r=.09*Math.sin(3.14*u);if(u<.62)for(const k of['L','R']){const q=X(x+(k=='L'?-.2:.2),s.y+.02,s.z+seite*.12);A.set(k,q,X(k=='L'?-.2:.2,-.05,seite).normalize(),X(0,-1,0),'flach',q.clone().add(X(k=='L'?-.15:.15,.12,seite*.36)))}else A.off();if(u>.95&&!l){l=1;snd.play('step_leaf',.8,{rate:.8});P.fx.y-=.07}});P.crouch=.4;frei()}
// ---------- into the car: handle, door, seat, legs, door, key, engine, lights
function*einsteigen(){D.off=1;nogun(1);const A=G.wf.arms,L=(x,y,z)=>car.g.localToWorld(X(x,y,z)),yw=car.g.rotation.y;bod.off=1;const p=L(-1.62,0,.12);p.y=W.h(p.x,p.z,99);
 {const a=P.pos.clone(),b=L(-1.75,0,1.0),um=(car.g.worldToLocal(a.clone()).x>0);if(um){const q=[a,L(car.g.worldToLocal(a.clone()).z>0?1.3:1.3,0,car.g.worldToLocal(a.clone()).z>0?2.9:-2.9),L(-1.5,0,car.g.worldToLocal(a.clone()).z>0?2.9:-2.9),p],c=new T.CatmullRomCurve3(q);yield*over(1.7,(u,dt)=>{const w=c.getPoint(ss(0,1,u));P.pos.set(w.x,W.h(w.x,w.z,99),w.z);const v=c.getTangent(Math.min(.98,u));P.yaw=P.yaw+wrap(Math.atan2(-v.x,-v.z)-P.yaw)*Math.min(1,dt*7);P.amp=1;P.ph+=dt*2.7;P.fast=1})}else yield*geh(p.x,p.z,.55)}
 const gr=()=>car.tuer.localToWorld(X(-.03,.21,.80));yield*blick(gr,.3);const hd=(q)=>A.set('L',q,L(-1,-.35,.3).sub(L(0,0,0)).normalize(),L(1,0,0).sub(L(0,0,0)).normalize(),'halb',q.clone().add(L(-.33,-.16,.1).sub(L(0,0,0))));
 yield*over(.35,u=>hd(cam.position.clone().add(L(-.1,-.45,.2).sub(L(0,0,0))).lerp(gr(),ss(0,1,u))));snd.play('click',.7);snd.play('door',0);pl('holzk',.0);snd.play('creak',.35,{rate:1.8});yield*over(.55,u=>{car.tuer.rotation.y=-1.12*ss(0,1,u);if(u<.6)hd(gr());else A.off()});
 // in: hips, then the legs, then the door
 G.cam=1;P.crouch=0;const sitz=()=>({p:L(-.36,1.115,-.02),q:new T.Quaternion().setFromEuler(new T.Euler(0,yw,0,'YXZ'))}),mitte=()=>({p:L(-.92,1.02,.02),q:new T.Quaternion().setFromEuler(new T.Euler(-.35,yw-.9,.12,'YXZ'))});snd.play('cloth',.9);yield*fahrtCam(mitte,.55);yield*fahrtCam(()=>{const s=sitz();s.q=new T.Quaternion().setFromEuler(new T.Euler(-.75,yw+.35,-.04,'YXZ'));return s},.5);snd.play('cloth',.7,{rate:.8});yield .12;yield*fahrtCam(()=>{const s=sitz();s.q=new T.Quaternion().setFromEuler(new T.Euler(-.15,yw+.7,0,'YXZ'));return s},.3);
 const ig=()=>car.tuer.localToWorld(X(.08,.05,.62));yield*over(.38,u=>{car.tuer.rotation.y=-1.12*(1-ss(0,1,u*u));const q=ig();A.set('L',q,L(.2,-.3,1).sub(L(0,0,0)).normalize(),L(-1,0,0).sub(L(0,0,0)).normalize(),'halb',q.clone().add(L(.12,-.12,.3).sub(L(0,0,0))))});A.off();snd.play('autotuer',1);pl('zuknall',.6,{rate:1.2});dullIn(.45);
 yield*fahrtCam(()=>{const s=sitz();s.q=new T.Quaternion().setFromEuler(new T.Euler(-.52,yw-.28,0,'YXZ'));return s},.35);const zu=()=>L(-.16,.80,-.56);yield*over(.4,u=>{const q=L(-.1,.55,.1).lerp(zu(),ss(0,1,u));A.set('R',q,L(.2,-.3,1).sub(L(0,0,0)).normalize(),L(-.6,-.6,0).sub(L(0,0,0)).normalize(),'spitz',q.clone().add(L(.10,-.12,.32).sub(L(0,0,0))))});pl('schluessel',.6);sag('i8');yield .55;pl('anlasser',.9,{len:1.0});yield*over(.95,()=>{cam.position.y+=(Math.random()-.5)*.003});yield .35;pl('anlasser',1);yield 1.05;bed('a_leer',.4,{rate:1.35,t:.1});yield .35;car.licht(1);snd.play('click',.6);A.off();
 yield*fahrtCam(sitz,.4);D.faehrt=1;R.run(abfahrt())}
const dullIn=k=>dull(k);
function*abfahrt(){const seg=[[W.auto.x,W.auto.z],[45,-230.2],[56,-233],[72,-236.6],[95,-242]],lg={h:(x,z)=>W.ground(x,z),lage(p){let b=1e9,o=null;for(let i=0;i<seg.length-1;i++){const[a,c]=seg[i],[e,f]=seg[i+1],x=e-a,z=f-c,t=cl(((p.x-a)*x+(p.z-c)*z)/(x*x+z*z)),qx=p.x-a-x*t,qz=p.z-c-z*t,d=Math.hypot(qx,qz);if(d<b){const l=Math.hypot(x,z);b=d;o={d:(qx*-z+qz*x)/l,yaw:Math.atan2(-x,-z),k:0,s:i,off:0,spur:0}}}return o},grenze(p){const o=lg.lage(p),m=6.5;let r=0;if(Math.abs(o.d)>m){const e=(Math.abs(o.d)-m)*Math.sign(o.d);p.x-=-Math.sin(o.yaw+1.5708)*-e*0;const nx=Math.cos(o.yaw),nz=-Math.sin(o.yaw);p.x-=nx*e;p.z-=nz*e;r=1}const b=W.push(p,1.0,W.auto.y);return b?2:r}};
 F.set(W.auto.x,W.auto.z,car.g.rotation.y,W.h(W.auto.x,W.auto.z,99));if(!lebt().length)Z.slice(0,3).forEach((z,i)=>{z.reset();z.an(31.6+i*1.2,-205-i,Math.PI)});
 kino(0);document.body.classList.add('fahr');ziel('Weg hier!');hint('');dull(0);const vs=chase(F,car);gu.root.visible=true;yield*vs.ein(.9);G.ten=1;yield dt=>{F.step(dt,lg,1);F.ton(1);vs.step(dt);for(const z of Z)if(!z.off&&!z.tot&&(z.ht=(z.ht||0)-dt)<0&&Math.hypot(z.p.x-F.pos.x,z.p.z-F.pos.z)<2.5){z.ht=.8+Math.random();pl('hau',.9,{rate:1+Math.random()*.3});cam.position.y+=.03;F.nick+=.01;z.biss_=.5;z.zu=1}P.pos.set(F.pos.x,F.pos.y,F.pos.z);P.vx=9;scheinwerfer(car,F);if(F.v>4&&Math.random()<dt*20)W.puff(car.g.localToWorld(X(Math.random()<.5?-.7:.7,.1,1.6)),{n:1,v:.8,up:1,c:[.22,.19,.15],s:.35,l:1,a:.3,gr:.6,ws:2});return F.pos.x>66};
 yield*over(.8,(u,dt)=>{F.step(dt,lg,0,[0,.8]);F.ton(1-u*.5);vs.step(dt);PO.fade=u});for(const z of Z)z.aus();stumm();D.faehrt=0;P.hp=Math.max(P.hp,70);save('fahrt');neu('fahrt')}
export const scheinwerfer=(c,F,k=1)=>{for(const s of[-1,1])strahl(s<0?0:1,c.g.localToWorld(X(s*.5,.63,-2.2)),c.g.localToWorld(X(s*.45,.34,-6)).sub(c.g.localToWorld(X(s*.5,.63,-2.2))).normalize(),62,.80,[1,.90,.70],5*k)};
// the camera behind the car: soft, looks into the bend, the finger can turn it
export const chase=(F,c,o={})=>{const back=o.back||5.6,up=o.up||2.0,q=X(),l=X();let ya=F.yaw,yo=0,po=0,ds=0;const z=()=>{const v=Math.abs(F.v),b=back+v*.045,a=ya+yo,p=X(F.pos.x+Math.sin(a)*b,F.y+up+po+v*.008,F.pos.z+Math.cos(a)*b);const g=G.W.h(p.x,p.z,F.y+3)+.6;if(p.y<g)p.y=g;const t=X(F.pos.x-Math.sin(F.yaw)*2.4,F.y+1.0,F.pos.z-Math.cos(F.yaw)*2.4);return{p,q:schau(p,t,-F.st*Math.min(1,v/14)*.10)}};return{z,*ein(d){ya=F.yaw;yield*fahrtCam(()=>z(),d)},step(dt){yo=cl(yo-IN.mx,-2.6,2.6);po=cl(po+IN.my*1.5,-1.0,1.6);if(!IN.mx)yo*=Math.exp(-dt*.9);if(!IN.my)po*=Math.exp(-dt*.7);ya+=wrap(F.yaw-ya)*(1-Math.exp(-dt*3.6));const s=z();q.copy(s.p);const n=Math.min(.012,Math.abs(F.v)*.00035),t=G.t;cam.position.set(q.x+n*Math.sin(t*23),q.y+n*Math.sin(t*31),q.z);cam.quaternion.copy(s.q);const f=74+cl(Math.abs(F.v)-8,0,24)*.42;if(Math.abs(cam.fov-f)>.05){cam.fov=sm(cam.fov,f,2,dt);cam.updateProjectionMatrix()}}}};
