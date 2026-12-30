// Over the wall beside the gate. It takes two: one holds his hands, the other climbs. Who is alone in there does not get out this way.
import{Hand}from'./haende.js';
const X=10.72,TOP=2.62,FR=.42,BK=-.12,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const q=cl((x-a)/(b-a));return q*q*(3-2*q)},mix=(a,b,t)=>a+(b-a)*t;
// keys [t, values..]: soft between them
const spur=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],u=ss(a[0],b[0],t);return a.slice(1).map((v,j)=>mix(v,b[j+1],u))};
export async function mauer({F,T,V,P,L,scn,cam,snd,obj,ppl,statue,alive,at,line,until,wait,beat,fade,rifle,tick,untick,weg,leute,walker}){
 const[n,tk,fl]=ppl,g=L.floorAt(X,1),hd=F.hd??=new Hand(rifle,cam,scn);let N=null,Fl=null,Ta=null;const IDL={nico:['tWart2','tRed'],tarek:['tWart','tRed'],flo:['tHor','tRed']};
 // from the one who walks to the one who climbs: same place, same turn, same way of standing
 const fig=(e,k)=>{const s=statue(k,e.mesh.scale.x,'steh',{rest:.2});alive(s,...IDL[k]);s.still=1;s.yaw=e.yaw;s.pos.copy(e.pos);s.eyes=e.eyes;s.update(2,0);const i=ppl.indexOf(e);weg(e);ppl=ppl.filter(q=>q!=e);ppl.splice(i,0,s);leute(ppl);return s};
 const pos=(e,p,o={})=>{e.nomo=1;e.set(p);e.hands=o.hands||{}},frei=e=>{e.nomo=0;e.set('steh');e.hands={}};
 const da=(e,x,z,d=.45)=>Math.hypot(e.pos.x-x,e.pos.z-z)<d,geh=(e,w,run=1.5)=>{e.way=w;e.run=run;e.lead=0;e.fol=0;e.face=null};
 const dreh=(e,y,dt,k=6)=>{e.yaw+=Math.atan2(Math.sin(y-e.yaw),Math.cos(y-e.yaw))*(1-Math.exp(-dt*k))};
 const KORB={L:[.055,.60,.33],R:[-.055,.60,.33]},HOCH={L:[.06,1.12,.27],R:[-.06,1.12,.27]};
 // where the hands of the one below are, in the world
 const korb=()=>N.pos.y+((N.ht?.L?.y??.6)+.02)*N.mesh.scale.x;
 beat();F.lock=1;F.turn={yaw:Math.atan2(P.x-12.9,P.z-.6),p:.02,k:3};snd.play('rattle',.8,{pos:[13.2,1.2,.4],rate:.8});snd.play('clank',.5,{pos:[13.2,1.2,.4],rate:.7});await wait(.5);obj('');
 F.turn={yaw:Math.atan2(P.x-n.pos.x,P.z-n.pos.z),p:.0,k:3};await line('nico','Auch zu. Dann eben drüber. Räuberleiter.');
 geh(n,[[11.6,1.7],[X,.95]]);geh(tk,[[9.95,2.75]]);geh(fl,[[X+.15,2.3]]);F.turn={yaw:Math.atan2(P.x-X,P.z-.3),p:.12,k:2.2};
 await line('tarek','Da rüber? Da kommt doch keiner alleine hoch.',{at:n});
 await until(()=>da(n,X,.95),()=>at(n,X,.95,0));N=fig(n,'nico');let ziel=0;const nf=dt=>{dreh(N,ziel,dt);N.pos.x+=(X-N.pos.x)*(1-Math.exp(-dt*6));N.pos.z+=(.70-N.pos.z)*(1-Math.exp(-dt*6));N.pos.y=g};tick(nf);
 // he makes room for the picture: the wearer stands to the side of it
 const hin=(x,z,k=2.6)=>{const f=dt=>{const a=1-Math.exp(-dt*k);P.x+=(x-P.x)*a;P.z+=(z-P.z)*a};tick(f);return()=>untick(f)};let los=hin(12.35,3.0);F.turn={yaw:Math.atan2(12.35-X,3.0-.55),p:.10,k:2.6};
 await line('nico','Deswegen ja zusammen. Flo, du zuerst.',{at:fl});pos(N,'leiter',{hands:KORB});snd.play('cloth',.4,{pos:[X,g+1,.7]});
 await until(()=>da(fl,X+.15,2.3),()=>at(fl,X+.15,2.3,Math.PI));geh(fl,[[X,1.42]],1.2);await until(()=>da(fl,X,1.42,.38),()=>at(fl,X,1.42,Math.PI));Fl=fig(fl,'flo');Fl.eyes=[X,g+1.5,.6];
 // up, belly on the crest, a leg over, sits, and down on the other side
 const auf=(e,then,o={})=>{let t=0,s1=0,s2=0,s3=0,fy=0;const x0=e.pos.x,z0=e.pos.z;const f=dt=>{t+=dt;dreh(e,t>4.05&&!o.nur?Math.PI:Math.PI,dt,8);const s=e.mesh.scale.x;
   if(t<.95){pos(e,t<.35?'steh':'tritt',{hands:{L:[.17,1.34,.50],R:[-.17,1.34,.50]}});e.pos.x=mix(x0,X,ss(0,.6,t));e.pos.z=mix(z0,1.13,ss(0,.6,t));e.pos.y=g}
   else if(t<2.35){if(!s1){s1=1;snd.play('cloth',.6,{pos:[X,g+1,1]});snd.play('exh1',.5,{pos:[X,g+1.4,.8],rate:.8})}pos(e,t<1.2?'tritt':'steig',{hands:t<1.35?{L:[.17,1.34,.50],R:[-.17,1.34,.50]}:{L:[.19,(TOP-e.pos.y)/s+.03,.55],R:[-.19,(TOP-e.pos.y)/s+.03,.55]}});pos(N,t<1.05?'leiter':'heben',{hands:t<1.05?KORB:HOCH});const k=ss(.95,1.35,t);fy=Math.max(fy,mix(g,korb(),k));e.pos.y=fy;e.pos.z=mix(1.13,.98,ss(1,2,t))}
   else if(t<3.35){if(!s2){s2=1;snd.play('gkratz',.45,{pos:[X,TOP,.4]});snd.play('cloth',.7,{pos:[X,TOP,.4]})}const k=ss(2.35,3.25,t),y1=TOP-.72*s;pos(e,t<2.8?'steig':'bauch',{hands:{L:[.20,(TOP-e.pos.y)/s+.03,.40-.15*k],R:[-.20,(TOP-e.pos.y)/s+.03,.40-.15*k]}});e.pos.y=mix(fy,y1,k);e.pos.z=mix(.98,.42,k);if(t>2.6)pos(N,'heben',{hands:t<2.9?{L:[.08,1.34,.25],R:[-.08,1.34,.25]}:{}})}
   else if(t<4.1||o.sitz&&!o.sitz()){const k=ss(3.35,4.0,t);if(t>3.8)frei(N);pos(e,'reiter',{hands:{L:[.10,.62,.34],R:[-.10,.62,.34]}});e.pos.y=mix(TOP-.72*s,TOP-.40*s,k);e.pos.z=mix(.42,.15,k);e.yaw=mix(Math.PI,Math.PI/2,k);if(o.sitz&&t>4.1)t=4.1}
   else{const u=t-4.1;if(u<.55){pos(e,'bauch',{hands:{}});e.yaw=mix(Math.PI/2,0,ss(0,.5,u));e.pos.z=mix(.15,-.30,ss(0,.55,u));e.pos.y=mix(TOP-.40*s,TOP-.85*s,ss(0,.55,u))}else{if(!s3){s3=1;pos(e,'fallen');fy=e.pos.y;snd.play('cloth',.5,{pos:[X,1.5,-.5]})}const y=fy-4.9*(u-.55)**2,b=L.floorAt(X,-.7);e.pos.z=mix(-.30,-.75,ss(.55,1,u));if(y>b)e.pos.y=y;else{e.pos.y=b;if(s3<2){s3=2;pos(e,'hocke');snd.play('step_leaf',1,{pos:[X,.1,-.8],rate:.8});snd.play('cloth',.6,{pos:[X,.5,-.8]})}if(u>1.6){untick(f);then?.()}}}}};tick(f);return{t:()=>t}};
 let oben=0,unten=0,weiter=0;const a1=auf(Fl,()=>{unten=1},{sitz:()=>weiter});await until(()=>a1.t()>=4.05);oben=1;Fl.eyes=[X+1,1.5,-12];
 await line('flo','Okay, bin oben. Der ganze Hof ist zugewachsen.',{at:[X+1,1.5,-12]});weiter=1;await until(()=>unten);los();
 // he waits in the greenery until the others are there
 const Fz=[10.05,-4.5];{const e=Fl;frei(e);const f=dt=>{e.pos.x+=(Fz[0]+.0-e.pos.x)*(1-Math.exp(-dt*1.6));e.pos.z+=(Fz[1]-e.pos.z)*(1-Math.exp(-dt*1.6));e.pos.y=L.floorAt(e.pos.x,e.pos.z);dreh(e,.35,dt,3)};tick(f);e.eyes=[X,TOP+.3,0]}
 // ---------- now the wearer himself
 beat();ziel=0;pos(N,'leiter',{hands:KORB});F.turn=null;F.lock=0;N.eyes=F.me=null;obj('Zu Nico, auf die Räuberleiter',V(X,0,1.2));await line('nico','Jetzt du. Fuß in meine Hände, ich drück dich hoch.');
 await until(()=>Math.hypot(P.x-X,P.z-1.35)<.95,()=>{P.x=X;P.z=1.5;P.yaw=0});obj('');beat();F.lock=1;F.turn=null;
 const s0={x:P.x,z:P.z,y:P.yaw,p:P.pitch},K={t:0},wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),yw=wr(s0.y),
  //      t    z     y     pitch  roll yaw   (y: feet above the ground outside)
  W=[[0,s0.z,0,s0.p,0],[.75,1.36,0,-.98,0],[1.25,1.34,.02,-1.06,.04],[1.7,1.30,.12,-.92,.05],[2.45,1.27,.08,-.58,.05],[3.2,1.02,1.02,.12,.02],[3.6,1.00,1.04,.20,.0],[4.05,.96,1.12,.12,-.03],[4.95,.52,1.72,-.30,-.06],[5.6,.22,1.98,-.34,.05],[6.3,.12,2.02,-.13,.02],[8.1,.08,2.02,-.30,0],[8.7,-.22,1.78,-.55,-.03]];
 let ev=0;const E=(i,t0,f)=>{if(K.t>=t0&&ev<=i){ev=i+1;f()}},el=(s,d=.30)=>V(P.x+(s=='L'?-.34:.34),cam.position.y-d,cam.position.z+.12);
 F.move=dt=>{const t=K.t;if(t<8.7){const[z,y,p,r]=spur(W,t);P.x=mix(s0.x,X,ss(0,.7,t));P.z=z;P.fy=g+y;P.yaw=P.by=P.ly=mix(yw,.0+.22*ss(6,7,t)*(1-ss(7.6,8.4,t)),ss(0,.7,t));P.pitch=P.bp=P.lp=p+.012*Math.sin(t*9)*(t>2.6&&t<5?1:0);P.roll=r}
   else{const u=t-8.7,b=L.floorAt(X,-1),y0=g+1.78,y=y0-4.9*u*u;P.x=X;P.z=mix(-.22,-1.05,ss(0,.6,u));if(y>b&&!K.l){P.fy=y;P.pitch=P.bp=P.lp=-.55}else{if(!K.l){K.l=t;P.land=1.2;snd.play('step_leaf',1,{rate:.7});snd.play('cloth',.8,{rate:.8});snd.play('exh0',.6,{rate:1.1})}P.fy=b;const q=t-K.l;P.pitch=P.bp=P.lp=-.55-.20*Math.sin(Math.PI*cl(q/.5))+.45*ss(.35,1.1,q);P.roll=0}}
   P.vx=P.vz=0;P.amp=0;
   // the hands: his shoulders, then the crest of the wall, then flat on top of it
   for(const s of['L','R']){const m=s=='L'?-1:1,sh=V(N.pos.x+m*.17,N.pos.y+1.30*N.mesh.scale.x-(t<2.4?.10:0),N.pos.z+.06),k=V(X+m*.23,TOP+.012,FR-.03),a=s=='L'?.55:.70,b=a+.45,c1=s=='L'?2.75:2.95,c2=c1+.32;if(t<a){hd.off(s);continue}if(t>8.15+(m>0?.1:0)){hd.off(s);continue}
     if(t<c2){const e=V(P.x+m*.30,cam.position.y-.75,cam.position.z+.05),q=e.clone().lerp(sh,ss(a,b,t)),u=ss(c1,c2,t),z=q.lerp(k,u);z.y+=.16*Math.sin(Math.PI*u);hd.set(s,z,V(m*.25,-.35-.5*u,1).normalize(),V(-m*.15*(1-u),-1+.35*u,-.25-.65*u).normalize(),u>.5?'kante':'halb',null)}
     else{const u=ss(4.1,5.0,t),z=k.clone();z.z-=.13*u;z.x+=m*.05*u;hd.set(s,z,V(m*.35,mix(-.75,.75,u),mix(1,.75,u)).normalize(),V(0,mix(-.62,-1,u),mix(-.78,-.10,u)).normalize(),u>.5?'flach':'kante',null)}}
   };
 F.auge=c=>{const t=K.t;c.position.set(P.x,P.fy+1.46-.30*(K.l?Math.sin(Math.PI*cl((t-K.l)/.75)):0),P.z);c.rotation.set(P.pitch,P.yaw+.012*Math.sin(t*2.1),P.roll||0);hd.step()};
 const kf=dt=>{K.t+=dt;const t=K.t;F.move();E(0,.9,()=>{snd.play('cloth',.5);snd.play('step_leaf',.3)});E(1,2.5,()=>{pos(N,'heben',{hands:HOCH});snd.play('exh2',.7,{rate:.8,pos:[X,1.3,.7]});snd.play('cloth',.8)});E(2,3.1,()=>{F.hof=1;snd.play('gkratz',.5,{rate:.9})});E(3,4.0,()=>{snd.play('exh1',.8,{rate:.85});snd.play('cloth',.8,{rate:.8});snd.play('gkratz',.5,{rate:.7})});E(4,4.6,()=>frei(N));E(5,5.4,()=>snd.play('cloth',.6));E(6,8.2,()=>{snd.play('cloth',.7);snd.play('gkratz',.4,{rate:1.1})})};tick(kf);
 await wait(1.2);await line('nico','Eins, zwei, drei!',{gap:0});await until(()=>K.l&&K.t>K.l+1.15);
 // ---------- in the yard. The last one is pulled up by the one who sits on top
 hd.off();F.move=F.auge=null;P.roll=0;untick(kf);P.fy=null;{const u={t:0,x:P.x,z:P.z,y:P.yaw,p:P.pitch,yw:-2.98,pt:.40},f=dt=>{u.t+=dt;const k=ss(0,1.5,u.t);P.x=mix(u.x,10.2,k);P.z=mix(u.z,-2.65,k);P.fy=L.floorAt(P.x,P.z);P.vx=P.vz=0;const a=1-Math.exp(-dt*3);P.yaw+=(u.yw-P.yaw)*a;P.pitch+=(u.pt-P.pitch)*a;P.by=P.ly=P.yaw;P.bp=P.lp=P.pitch};F.turn=null;F.move=()=>{f(0)};tick(f);los=()=>untick(f);F.blick=(y,p)=>{u.yw=y;u.pt=p}}
 Ta=fig(tk,'tarek');Ta.pos.set(X-.12,TOP-.40*Ta.mesh.scale.x,.15);Ta.yaw=-Math.PI/2;pos(Ta,'reiter',{hands:{L:[.10,.62,.34],R:[-.10,.62,.34]}});Ta.update(2,0);Ta.eyes=[X-.55,.6,1.0];
 pos(N,'steig');N.pos.y=g;N.mesh.visible=true;untick(nf);await wait(.55);snd.play('step_leaf',.3,{pos:[X,.1,1.4]});pos(Ta,'ziehen',{hands:{R:[-.10,.52,.32],L:[.50,-.02,.24]}});const l7=line('tarek','Gib mir die Hand, Nico. Ich zieh dich hoch.',{gap:0});l7.catch(()=>{});await wait(1.5);
 // he comes over the crest: hands, head, chest, and lets himself down
 let t=0,h=0,fz=0;const X2=X-.55,s=N.mesh.scale.x;N.pos.set(X2,g,.98);N.yaw=Math.PI;const nz=dt=>{t+=dt;dreh(N,Math.PI,dt,9);if(t<1.5){const k=ss(0,1.5,t);pos(N,k<.55?'steig':'bauch',{hands:{L:[.20,(TOP-N.pos.y)/s+.03,.42],R:[-.20,(TOP-N.pos.y)/s+.03,.42]}});N.pos.y=mix(g+.55,TOP-.72*s,k);N.pos.z=mix(.98,.42,k);if(!h){h=1;snd.play('gkratz',.6,{pos:[X2,TOP,.3]});snd.play('exh2',.6,{pos:[X2,TOP,.4],rate:.8})}}
   else if(t<2.35){const k=ss(1.5,2.3,t);pos(N,'bauch',{hands:{}});N.pos.y=mix(TOP-.72*s,TOP-.80*s,k);N.pos.z=mix(.42,-.30,k)}else{if(h<2){h=2;pos(N,'fallen')}const u=t-2.35,y=TOP-.80*s-4.9*u*u,b=L.floorAt(X2,-.8);N.pos.z=mix(-.30,-.85,ss(0,.55,u));if(y>b)N.pos.y=y;else{N.pos.y=b;if(h<3){h=3;pos(N,'hocke');snd.play('step_leaf',1,{pos:[X2,.1,-.8],rate:.8});snd.play('cloth',.6,{pos:[X2,.5,-.8]})}if(u>1.15){frei(N);untick(nz);fz|=2}}}};tick(nz);
 await until(()=>t>1.6);let tt=0,q=0;pos(Ta,'reiter',{hands:{}});const X3=X+.10,s3=Ta.mesh.scale.x,tf=dt=>{tt+=dt;if(tt<.7)return;const u=tt-.7;if(u<.6){pos(Ta,'bauch');Ta.yaw=mix(-Math.PI/2,0,ss(0,.55,u));Ta.pos.x+=(X3-Ta.pos.x)*(1-Math.exp(-dt*5));Ta.pos.z=mix(.15,-.30,ss(0,.6,u));Ta.pos.y=mix(TOP-.40*s3,TOP-.85*s3,ss(0,.6,u));return}if(!q){q=1;pos(Ta,'fallen')}const v=u-.6,y=TOP-.85*s3-4.9*v*v,b=L.floorAt(X3,-.8);Ta.pos.z=mix(-.30,-.85,ss(0,.55,v));if(y>b)Ta.pos.y=y;else{Ta.pos.y=b;if(q<2){q=2;pos(Ta,'hocke');snd.play('step_leaf',1,{pos:[X3,.1,-.8],rate:.85});snd.play('cloth',.6,{pos:[X3,.5,-.8]})}if(v>1.15){frei(Ta);untick(tf);fz|=1}}};tick(tf);
 await l7;await until(()=>fz==3);F.blick(-3.02,.30);for(const e of[N,Ta])e.eyes=[P.x,1.4,P.z];
 await line('ich','Von hier drinnen kommt da alleine keiner mehr raus.');F.blick(-3.05,.04);const zu=dt=>{for(const e of[N,Ta,Fl])dreh(e,Math.atan2(P.x-e.pos.x,P.z-e.pos.z),dt,2.2)};tick(zu);
 await line('nico','Muss ja auch keiner. Wir sind zu viert.',{hold:.3});F.blick(.06,.02);
 await line('flo','Leute, da hinten ist ein Fenster offen.');untick(zu);los();await fade(1,.8);
 // on they go as those who walk
 for(const e of[N,Ta,Fl])weg(e);ppl=[walker('nico',1),walker('tarek',.98),walker('flo',.96)];ppl[0].nogun=0;leute(ppl);ppl[1].fol=1.9;ppl[1].side=.55;ppl[2].fol=3.1;ppl[2].side=-.5;F.hof=0;F.move=null;F.turn=null}
