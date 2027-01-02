// Nights at Lukas' house: a day to gather, build and mend, then they come, each time more of them and worse ones.
import{T,V,U,PO,IN,S,Q,cl,ss,mix,sm,wrap,cam,say,sub,snd,pl,over,strahl,gong}from'./basis.js';
import{G,denk,sag,save,ziel,nutz,weg,blick,szene,frei,treffer,nogun,ende}from'./main.js';
import{Zombie,schuss}from'./zombie.js';import{Wache}from'./wache.js';import{axt}from'./nachbar.js';import{NEU}from'./hof.js';
const{P,R}=G,ANZ=[0,6,9,13,17,22];export const NAECHTE=5;
export function nacht(W,H,scn,zr,lr){
 const D={z:[],ph:'',t:0},Z=D.z=Array.from({length:Q>1?6:Q?8:11},(_,i)=>{const gr=i%5==4,sn=i%5==2,z=new Zombie(zr[i%zr.length],scn,{W,i,weg:(...a)=>H.netz.weg(...a),biss:treffer,sicht:80,hpm:gr?260:100,mauer:gr?26:9,kraft:gr?24:12,tempo:sn?5.1:gr?2.7:3.6,durchs});z.gr=gr;z.sn=sn;if(gr)z.f.root.scale.setScalar(1.22);return z});
 // through an open window: hands on the sill, over, down
 function durchs(z,s){if(z.kl)return;const q=s.n,inn=(z.p.x-s.p.x)*q.x+(z.p.z-s.p.z)*q.z>0?-1:1,y0=z.p.y,y1=H.y0+s.lo+.30,a=V(s.p.x,0,s.p.z),l=cl(Math.abs(q.z)>.5?z.p.x-s.p.x:z.p.z-s.p.z,-.4,.4);if(Math.abs(q.z)>.5)a.x+=l;else a.z+=l;const o=k=>[a.x+q.x*k*inn,0,a.z+q.z*k*inn],e=o(.85),ye=W.h(e[0],e[2],H.F+.3);const A=o(-.55),B=o(-.1),C=o(.15);A[1]=y0;B[1]=y1-.35;C[1]=y1-.35;e[1]=ye;z.klettere([A,B,C,e],1.7,V(a.x,y1+.06,a.z))}
 // Lukas: same hands and the same short rifle as the guards, but on this side
 const Lu=D.lu=new Wache(lr,scn,{W,i:0,neu_:1,fx:{ro:.7},weg:()=>null,treffer(){}});Lu.f.idle='tWart';Lu.cd=0;const PL=[[-3.7,-20.3],[3.7,-20.3],[-4.9,-23.5],[4.6,-23.5],[2.6,-26.9]];
 const luStep=(dt,t)=>{const f=Lu.f,D_=Math.hypot(Lu.p.x-P.pos.x,Lu.p.z-P.pos.z);f.lod(D_);let zi=null,b=40;if(D.ph=='nacht')for(const z of Z)if(!z.off&&!z.tot){const d=Math.hypot(z.p.x-Lu.p.x,z.p.z-Lu.p.z);if(d<b){b=d;zi=z}}
  // goes to the window that looks at them
  if((Lu.w-=dt)<0){Lu.w=2.5;if(zi){let m=1e9;for(const q of PL){const x=H.X+q[0],z=H.Z+q[1],k=Math.hypot(zi.p.x-x,zi.p.z-z);if(k<m){m=k;Lu.ort=[x,z]}}}else Lu.ort=D.ph=='tag'?[H.X+1.2,H.Z-22.9]:[H.X-3.7,H.Z-20.3]}
  const q=Lu.ort||[Lu.p.x,Lu.p.z];let dx=q[0]-Lu.p.x,dz=q[1]-Lu.p.z,l=Math.hypot(dx,dz);if(l>.3){if((Lu.pw-=dt)<0||!Lu.path){Lu.pw=1;Lu.path=H.netz.weg(Lu.p.x,Lu.p.z,q[0],q[1]);Lu.pi=1}const w=Lu.path;if(w?.length){while(Lu.pi<w.length-1&&Math.hypot(w[Lu.pi][0]-Lu.p.x,w[Lu.pi][1]-Lu.p.z)<.5)Lu.pi++;const g=w[Math.min(Lu.pi,w.length-1)];dx=g[0]-Lu.p.x;dz=g[1]-Lu.p.z;l=Math.hypot(dx,dz)||1}const v=2.3;Lu.p.x+=dx/l*v*dt;Lu.p.z+=dz/l*v*dt;W.ich=1;W.push(Lu.p,.28,Lu.p.y);W.ich=0;f.sp=sm(f.sp,v,8,dt);f.yaw+=wrap(Math.atan2(dx,dz)-f.yaw)*Math.min(1,dt*7)}else{f.sp=sm(f.sp,0,8,dt);const g=zi?zi.p:D_<5?P.pos:null,y=g?Math.atan2(g.x-Lu.p.x,g.z-Lu.p.z):0;f.yaw+=wrap(y-f.yaw)*Math.min(1,dt*5)}
  Lu.p.y=sm(Lu.p.y,W.h(Lu.p.x,Lu.p.z,Lu.p.y+.5),12,dt);f.look=zi?zi.f.wp('head'):cam.position;const im=V(Lu.p.x,Lu.p.y+1.45,Lu.p.z);let fr=0;if(zi){const d=zi.f.wp('chest',0,.1,0).sub(im),m=d.length();d.normalize();fr=offen(()=>W.ray(im,d,m)).t>=m-.6}Lu.aim=sm(Lu.aim,fr?1:0,5,dt);Lu.fl=Math.max(0,Lu.fl-dt);Lu.blitz.intensity=Lu.fl>0?22:0;
  if(fr&&Lu.aim>.85&&(Lu.cd-=dt)<0){Lu.cd=1.5+Math.random()*1.3;Lu.fl=.05;const m=Lu.g.localToWorld(Lu.g.mz.clone());Lu.blitz.position.copy(m);snd.play('rifle',.9,{pos:m.toArray(),rate:1.1,wet:.35});if(Math.random()<.62-b*.010){zi.getroffen(Math.random()<.16?2:1,30);W.puff(zi.f.wp('chest',0,.1,0),{n:6,v:1.2,up:.8,c:[.12,.01,.008],s:.06,l:.5})}}
  Lu.waffe({pos:zi?{x:zi.p.x,y:zi.p.y,z:zi.p.z}:{x:Lu.p.x+Math.sin(f.yaw)*6,y:Lu.p.y-.6,z:Lu.p.z+Math.cos(f.yaw)*6},ey:1.5},dt);f.o.jaw=[Lu.sp_>0?.05+.14*Math.abs(Math.sin(t*11)):0,0,0];Lu.sp_-=dt;f.update(dt,{h:(x,z)=>W.h(x,z,Lu.p.y+.5)})};
 const ruft=(n,tx)=>{Lu.sp_=2.5;sag(n,{pos:[Lu.p.x,Lu.p.y+1.6,Lu.p.z],ref:5,rate:.94,g:1.5,t:tx})};
 // bullets find the gaps between boards
 const offen=f=>{const c=H.slots.map(s=>s.col).filter(c=>!c.off);for(const k of c)k.off=1;const r=f();for(const k of c)k.off=0;return r};
 const DM=()=>[34,48,64,85][H.b.dm|0];
 D.schuss=s=>{const b=offen(()=>schuss(Z,s,W,W.puff,{dm:DM()}));if(!b.z){const p=s.o.clone().addScaledVector(s.d,b.t);if(p.distanceTo(cam.position)<60){W.puff(p,{n:7,v:1.4,up:1.5,c:[.10,.08,.05],s:.05,l:.5,d:b.n});snd.play('impact',.35,{pos:p.toArray()})}}else if(b.tot)tief(b.z)};
 const tief=()=>{};
 // the axe, when nothing is left in the drum
 const AX=D.ax=axt();AX.visible=false;scn.add(AX);let hb=0;D.hieb=()=>{if(hb>0)return;hb=.6;snd.play('cloth',.9,{rate:1.5});D.hz=0};
 const axStep=dt=>{const A=G.wf.arms,zeig=G.wf.leer&&G.mode=='frei',ham=H.arbeitet>=0;if(hb>0){hb-=dt;if(hb<.33&&!D.hz){D.hz=1;const d=P.dir();let b=null,m=2.1;for(const z of Z){if(z.off||z.tot)continue;const x=z.p.x-P.pos.x,y=z.p.z-P.pos.z,l=Math.hypot(x,y);if(l<m&&(x*d.x+y*d.z)/l>.6){m=l;b=z}}if(b){b.getroffen(1,[42,62,90][H.b.ax|0]);W.puff(b.f.wp('chest',0,.15,0),{n:9,v:1.4,up:.9,c:[.12,.01,.008],s:.06,l:.5});P.sh=.25}}}
  if(zeig||ham){if(!D.ng){D.ng=1;nogun(1);document.body.classList.toggle('axt',zeig)}const u=ham?H.arbeitet:hb>0?1-hb/.6:0,sw=ham?(u<.6?ss(0,.6,u):1-ss(.6,.78,u)):hb>0?(u<.4?ss(0,.4,u):1-ss(.4,.58,u)*1.35+ss(.7,1,u)*.35):0,q=cam.quaternion,at=V(.24-.12*sw,-.27+.26*sw,-.46+.10*sw).applyQuaternion(q).add(cam.position),e=new T.Euler(-.55+1.25*sw,.25,-.12,'XYZ');AX.visible=true;AX.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(e));AX.position.copy(at);AX.scale.setScalar(ham?.62:.85);const d=V(.18,-.5,.55).applyQuaternion(q).normalize();A.set('R',at,d,V(-1,-.1,0).applyQuaternion(q),'stange',at.clone().addScaledVector(d,.33));if(ham&&H.job){const p=H.job.p.clone();p.y=cam.position.y-.28;const r=V(-.12,-.24,-.5).applyQuaternion(q).add(cam.position);A.set('L',r,V(-.35,-.5,.6).applyQuaternion(q).normalize(),V(0,0,-1).applyQuaternion(q),'flach',r.clone().add(V(-.1,-.25,.25).applyQuaternion(q)))}else A.off('L')}
  else if(D.ng){D.ng=0;nogun(0);AX.visible=false;A.off()}};
 // ---------- day and night
 const zeile=()=>{H.zeile=D.ph=='nacht'?`Nacht ${H.b.w}   noch ${Math.max(0,D.rest+Z.filter(z=>!z.off&&!z.tot).length)}`:D.ph=='tag'?`Nacht ${H.b.w+1} in ${Math.floor(Math.max(0,D.t)/60)}:${String(Math.floor(Math.max(0,D.t)%60)).padStart(2,'0')}`:'';H.hud()};
 const fr=()=>G.mode=='frei'&&(D.ph=='tag'||D.ph=='nacht');
 const akt=()=>{H.aktionen(nutz,fr);H.sammeln(nutz,fr);nutz({p:H.bett,r:1.8,c:.2,t:'Ausruhen, bis es dunkel wird',wenn:()=>D.ph=='tag'&&D.t>6&&G.mode=='frei',f:()=>szene(schlaf())})};
 function*schlaf(){snd.play('cloth',.7);yield*over(.9,u=>PO.fade=u);P.hp=100;D.t=3;himmel(1);yield .5;yield*over(.9,u=>PO.fade=1-u);frei()}
 const himmel=(k)=>{const t=D.ph=='nacht'?4:mix(.75,3.3,ss(.25,1,k));if(Math.abs(t-(D.hi??-9))>.1||D.hi==null){D.hi=t;W.zeit(t);H.nacht(W.nacht)}};
 D.tag=(s)=>{D.ph='tag';D.lang=D.t=s;D.hi=null;himmel(0);ziel('');for(const d of H.ding)G.akt=G.akt.filter(a=>a.ding!=d);};
 const los=()=>{D.ph='nacht';H.b.w++;D.rest=ANZ[H.b.w]??22+(H.b.w-5)*4;D.nach=3;D.seite=Math.random()*6.28;D.hi=null;himmel(1);ruft('fr3','Da kommen sie!');snd.play('alarm',.0);pl('heul',.9,{wet:.5});ziel('Halte das Haus');zeile()};
 const neuZ=()=>{const w=H.b.w,c=Z.filter(z=>(z.off||z.tot&&z.f.dead>2.5)&&(!z.gr||w>2)&&(!z.sn||w>1));if(!c.length)return 0;const z=c[Math.random()*c.length|0];const sp=w<2?.5:w<4?1.4:3.14,a=D.seite+(Math.random()-.5)*2*sp,x=Math.sin(a)*42,y=Math.cos(a)*30;z.reset();z.hp=z.hpm*(1+.10*Math.max(0,w-2));z.an(H.X+cl(x,-46,46),H.Z+cl(y-22,-52,2),Math.atan2(-x,-y));return 1};
 const morgen=()=>{H.b.lv_=0;if(H.b.w>=NAECHTE&&!H.b.fin){H.b.fin=1;szene(schluss());return}for(const a of H.ding)0;neuTag(95);ruft('fr4','Das waren noch nicht alle. Die kommen wieder.')};
 const neuTag=s=>{D.tag(s);H.streu(H.b.w);G.akt=[];akt();P.hp=Math.min(100,P.hp+35);H.b.mu=0;sich();zeile()};
 const sich=()=>{H.b.mun=G.wf.vor;H.sichern();save('basis')};D.sich=sich;
 function*schluss(){D.ph='aus';yield 1;yield*over(1.6,u=>PO.fade=u);D.hi=null;D.ph='tag';D.t=D.lang=130;himmel(0);P.pos.set(H.X,H.F,H.Z-20.2);P.yaw=Math.PI;P.pitch=.06;G.calm=1;G.ten=0;yield*over(2.2,u=>PO.fade=1-u);say('Fünf Nächte. Und die Sonne kommt trotzdem jedes Mal wieder.',4200);yield 4.6;say('Irgendwo da draußen sitzt jemand, der das alles angefangen hat.',4200);yield 4.8;yield*over(1.6,u=>PO.fade=u);sich();const k=yield*frage();if(k){location.hash='';try{sessionStorage.removeItem('k2go')}catch{}location.reload();yield 99}PO.fade=0;frei();neuTag(110)}
 function*frage(){let r=null;import('./basis.js').then(b=>b.card({s:'KAPITEL 2',b:'DU HAST ÜBERLEBT',i:`${NAECHTE} Nächte, und das Haus steht noch.`,k:['Weiter aushalten','Hauptmenü']})).then(n=>r=n);yield()=>r!=null;return r}
 H.bruch=(s)=>{if(!s.za){if(Math.random()<.7&&(D.br||0)<G.t){D.br=G.t+20;ruft('fr5','Die brechen durch!')}}};H.munition=()=>{G.wf.vor=Math.max(G.wf.vor,0)+(H.b.mun-(D.m0??H.b.mun));D.m0=H.b.mun;G.wf.cap[2]=H.b.tro?7:5;G.wf.hud()};H.sagt=k=>k=='arm'&&denk('arm',['Dafür hab ich nicht genug.','Ich brauch mehr Zeug. Holz liegt draußen genug rum.','So wird das nichts. Erst Material holen.'],3);H.pause=n=>{if(n){G.mode='szene'}else frei()};
 // ck: night or day where one was. ank: just came in through the gate
 D.start=()=>{H.P=P;for(const z of Z){z.reset();z.aus()}H.laden(S.b||NEU());H.b.sh??=0;G.wf.vor=H.b.mun;D.m0=H.b.mun;G.wf.cap[2]=H.b.tro?7:5;G.wf.hud();H.an(1);D.ng=0;AX.visible=false;Lu.an(H.X+1.2,H.Z-22.9,0);Lu.w=0;Lu.cd=2;Lu.g.visible=true;Lu.pw=0;H.streu(H.b.w);akt();G.schuss=D.schuss;G.hieb=D.hieb};
 D.ankunft=function*(){D.ph='tag';D.hi=3.6;D.lang=D.t=75;ruft('fr1','Ich hab es im Radio gehört. Komm rein, schnell!');yield 3.4;ruft('fr2','Die Fenster müssen zu. Nimm alles, was du findest.');ziel('Mach das Haus dicht');yield 4;denk('an',['Überall Löcher. Hier kommt jeder rein.'],99)};
 D.aus=()=>{H.an(0);for(const z of Z)z.aus();Lu.aus();Lu.g.visible=false;AX.visible=false};
 D.step=(dt,t)=>{H.step(dt,t,P);luStep(dt,t);axStep(dt);if(G.tot)return;
  if(D.ph=='tag'){if(G.mode=='frei')D.t-=dt;if(!D.erste)himmel(1-D.t/D.lang);if(D.t<=0){D.erste=0;los()}else if(D.t<20)denk('dunkel',['Es wird dunkel. Gleich.','Die Vögel sind still geworden.','Nicht mehr lange.'],60)}
  else if(D.ph=='nacht'){if((D.nach-=dt)<0&&D.rest>0){D.nach=Math.max(.8,3.4-H.b.w*.4)*(.6+Math.random()*.8);if(neuZ())D.rest--}for(const z of Z){if(!z.off&&!z.tot&&H.b.da&&!z.stich&&Math.abs(z.p.z-(H.Z-7.9))<.6&&Math.abs(z.p.x-H.X)<15.5){z.stich=1;z.getroffen(1,38)}if(z.off||z.tot)z.stich=0}if(D.rest<=0&&!Z.some(z=>!z.off&&!z.tot)){D.ph='ruhe';D.t=4}}
  else if(D.ph=='ruhe'&&(D.t-=dt)<0)morgen();
  if((D.zt=(D.zt||0)-dt)<0){D.zt=.3;zeile()}
  const L=Z.filter(z=>!z.off&&!z.tot),n=Math.min(99,...L.map(z=>Math.hypot(z.p.x-P.pos.x,z.p.z-P.pos.z)));G.ten=sm(G.ten,D.ph!='nacht'?.05:n<6?1:.6,1,dt);G.calm=sm(G.calm,D.ph=='tag'?.45:0,.5,dt);P.angst=G.ten;if(n<3.5)denk('bnah',['Runter von mir!','Zurück!','Nicht hier rein. Nicht hier rein!'],14);if(G.wf.leer)denk('leer',['Leer. Dann eben so.','Keine Kugel mehr. Axt.'],30)};
 for(const z of Z){const st=z.step.bind(z);z.step=st}D.zs=(dt,t)=>{for(const z of Z)z.step(dt,t,nahZiel(z),Z)};
 // they want whoever is closest
 const nahZiel=z=>{const a=Math.hypot(z.p.x-P.pos.x,z.p.z-P.pos.z);return P};
 return D}
