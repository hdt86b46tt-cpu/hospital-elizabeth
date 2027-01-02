// The story behind the walls: papers, the notebook with the number, the window at the back of the works, the keypad in the lift, and the places from which a lost run goes on.
import * as T from './three.module.min.js';import{Pane,Bar}from'./fenster.js';import{hof}from'./world.js';import{panel}from'./lift.js';import{geheim}from'./geheim.js';
const V=(...a)=>new T.Vector3(...a),$=s=>document.querySelector(s),ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
// papers: kind, text. Short, and only what somebody would really have written down
export const PAPERS={
 heft:['hand1',c=>`Station leer. Alle sind gegangen, ich nicht.\n\nWer hustet, ist nach drei Wochen kein Mensch mehr. Aber er ist noch da drin. Ich hab es gesehen.\n\nPapa erkennt mich noch. Manchmal.\n\nUnten geht es weiter. Fahrstuhl, minus eins:\n<b>${c}</b>\n\nMeine Karte ist weg. Die zweite hat Kessler, der schraubt hinten in der Halle am Aggregat. Im Anzug riechen sie ihn nicht.`],
 akte414:['akte',()=>`PATIENTENAKTE 414\nELSNER, Walter, 71 Jahre\nAngehörige: Sohn, Oberarzt im Haus\n\nWoche 1   Husten, Fieber\nWoche 2   spricht nicht mehr\nWoche 3   Haut, Hände, Gebiss: siehe Fotos\n\nBehandlung abgebrochen.\n<i>Nein. Verlegt. Nach unten. J. E.</i>`],
 serum:['akte',()=>`SERUM, REIHE 1 BIS 9\n\n1 bis 5   tot\n6         tot nach zwei Tagen\n7, 8      wächst weiter, spricht nicht\n9         spricht. Drei Worte, dann nichts mehr\n\nProband 7 war Pfleger, Station 4.\nProband 11 war Dr. Winter.\n<i>Hanna hat gekündigt. Sie ist jetzt in Reihe C.</i>`],
 halle:['hand2',()=>`Wer krank wird, kommt in die Halle.\nAuch wir.\n\nDas haben alle unterschrieben.\nIch auch.`],
 papa:['hand1',()=>`Papa,\n\nwenn du das liest, hat es funktioniert.\nDein Radio steht hier, und das Bild von Mama.\n\nDer Schlüssel ist für mein Zimmer oben. Hinten im schmalen Flur, hinter der Mauer. Da sucht keiner.\n\nIch komm jeden Abend.\n\nJonas`]};
export function plot(c){const{quest,say,obj,items,door,snd,P,game,G,D,L,cam,W,ROOMG,PROBE,rifle,scn,tex}=c,o={spots:[],hold:0};
 const pane=o.pane=new Pane(G,PROBE.Q,ROOMG.Q,snd,{X:25.63,Y0:36.45,Y1:37.95,Z0:1.0,Z1:2.55}),bar=o.bar=new Bar(rifle,scn,W,G,tex),lay=bar.lay(ROOMG.M,28.62,20.18,.802,[Math.PI/2,0,1.2]);o.lay=lay;
 const PQ=V(25.63,1.75,-37.2),PM={x:26.45,z:-37.2},YD={x:24.55,z:-37.1},TK=V(31.25,0,-35.15),KV=V(0,-50,0);o.spots.push(['P',PQ,2.1],['K',KV,2.3]);
 const paneCol=[25.55,-38,25.72,-36.4,.95,2.6,0];const solid=on=>{const has=L.extra===paneCol;if(on&&!has){L.extra=paneCol;L.cols.push(paneCol);for(let x=12;x<=12;x++)for(let z=-20;z<=-18;z++){const k=x*4096+z;(L.hash.get(k)||L.hash.set(k,[]).get(k)).push(paneCol)}}if(!on&&has){L.extra=null;L.cols=L.cols.filter(q=>q!==paneCol);for(const[k,v]of L.hash)if(v.includes(paneCol))L.hash.set(k,v.filter(q=>q!==paneCol))}};
 // ---- a sheet of paper held in front of the lens
 const sh=$('#blatt');o.read=k=>{const[cl,f]=PAPERS[k];sh.className='on '+cl;sh.firstElementChild.innerHTML=f(quest.code);snd.play('cloth',.6,{rate:1.3,wet:.1});o.hold=1;o.open=performance.now();if(document.pointerLockElement)document.exitPointerLock()};
 const shut=()=>{if(!sh.classList.contains('on')||performance.now()-o.open<350)return;sh.className='';o.hold=0;snd.play('cloth',.4,{rate:1.5,wet:.1});const f=o.after;o.after=null;f?.()};sh.addEventListener('pointerdown',e=>{e.preventDefault();shut()});o.shut=shut;
 // ---- the panel in the lift (lift.js). on: 1 open, 0 shut, 2 no card, 3 card but no number
 const lay2=$('#lp'),LP=o.lp=panel({G,scn,snd,cam,P,L,quest,roomAt:c.roomAt,say,game,on:k=>{if(k<2){o.held=k;lay2.className=k?'on':'';document.body.classList.toggle('still',!!k);if(k&&document.pointerLockElement)document.exitPointerLock();return}
  if(k==2){if(!quest.karte&&!quest.lp){quest.lp=1;setTimeout(()=>say('Karte scannen. Klar. So eine trägt nur jemand, der hier noch arbeitet.',4600),500)}else if(!quest.karte)say('Ohne Karte lässt der mich nicht runter.',2600)}
  if(k==3){quest.lp=1;say('Jetzt will er noch einen Code. Den hat hier bestimmt einer aufgeschrieben.',4200)}o.goal()}});o.spots.push(...LP.spots);
 lay2.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();LP.tap(e.clientX,e.clientY)});for(const k of['touchstart','touchmove','touchend'])lay2.addEventListener(k,e=>e.preventDefault(),{passive:false});
 addEventListener('keydown',e=>{if(o.held){if(/^[0-9]$/.test(e.key))LP.press(e.key);else if(e.key=='Backspace')LP.press('C');else if(e.key=='-')LP.press('-1');else if(e.key=='Escape'||e.key=='e')LP.close();e.stopImmediatePropagation()}else if(sh.classList.contains('on')&&!e.repeat){shut();e.stopImmediatePropagation()}},true);
 o.eye=dt=>{LP.eye(dt);o.lab?.eye?.(dt)};
 // the card on the floor beside the one who wore it
 const kc=new T.Mesh(new T.BoxGeometry(.0856,.0014,.054),(()=>{const m=LP.cardMat();return m})());{const g=kc.geometry,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.0856+.5,.5-p.getZ(i)/.054)}kc.layers.set(1);kc.visible=false;scn.add(kc);
 const karte=()=>{const e=game.tech;if(!e)return;const on=e.dead>1.1&&!quest.karte&&!e.off;if(on&&!kc.visible){const w=e.W[e.id.chest],q=new T.Vector3().setFromMatrixPosition(w).applyMatrix4(e.mesh.matrixWorld),d=Math.hypot(P.x-q.x,P.z-q.z)||1;q.x+=(P.x-q.x)/d*.42;q.z+=(P.z-q.z)/d*.42;const f=L.floorAt(q.x,q.z);kc.position.set(q.x,f+.006,q.z);kc.rotation.y=Math.random()*6;KV.set(q.x,f+.05,q.z);obj('Zugangskarte nehmen',KV)}kc.visible=on;if(!on)KV.y=-50};
 o.funk=()=>{if(quest.fk)return;quest.fk=1;snd.play('r1',.85,{wet:.05});say('Funk: „Trupp eins hier. Wir sitzen fest. Ebene minus eins. Holt uns hier raus.“',9000);const g=quest.gen;setTimeout(()=>{if(!game.dead&&quest.gen==g)o.goal()},9500)};
 // ---- what can be used
 o.name=n=>{const f=quest.lf;if(n=='P')return pane.st==2||bar.t>=0||o.cl||quest.lab>5?'':pane.st?(pane.st==1?'Noch mal zuschlagen':P.x>25.6?'Durchs Fenster klettern':''):P.x<25.6?'':quest.bar?'Scheibe einschlagen':'Fenster untersuchen';
  if(n[0]=='p'&&n.length==2){const i=+n[1];return f.st==1&&f.at==i&&!o.held&&LP.here()==i?'Knöpfe drücken':''}if(n=='K')return kc.visible?'Zugangskarte nehmen':'';return o.geh?.name(n)??o.lab?.name(n)??null};
 o.act=n=>{
  if(n.spot=='P'){if(pane.st==3){if(!quest.karte||!quest.heft){say(quest.heft?'Noch nicht. Ohne Kesslers Karte bringt mir der Fahrstuhl nichts. Er muss hier in der Halle sein.':'Noch nicht. Erst den Code, vorne in der Werkstatt.',4200);return 1}o.cl={t:0,a:[P.x,P.z],b:[YD.x,YD.z],w:P.yaw};snd.play('cloth',.8,{rate:.8});return 1}
   if(!quest.bar){snd.play('knock',.5,{pos:PQ.toArray(),rate:1.4});say('Zu. Der Rahmen ist fest gerostet und das Glas ist dick. Mit der Faust wird das nichts.');obj('Etwas zum Einschlagen suchen, vielleicht in der Werkstatt',V(28.6,0,-20));return 1}
   const y=V(0,0,-1).applyQuaternion(cam.quaternion),k=(PQ.x-cam.position.x)/Math.min(-.2,y.x),hy=-(cam.position.z+y.z*k),hz=cam.position.y+y.y*k;
   snd.play('cloth',.7);bar.swing(()=>{game.jolt=.6;P.land=Math.max(P.land,.3);game.noise={x:P.x,z:P.z,t:performance.now()/1000,r:16};if(!pane.st){pane.crack(hy,hz);say('Fast. Noch einer.',2200)}else{pane.shatter(-1);solid(0);o.save('fenster');setTimeout(()=>o.goal(),700)}});return 1}
  if(n.spot?.[0]=='p'&&n.spot.length==2){LP.open();return 1}
  if(n.spot=='K'){quest.karte=1;kc.visible=false;snd.play('casing',.4,{rate:1.3});snd.play('cloth',.5);say('Zugangskarte. R. Kessler, Haustechnik. Die braucht er nicht mehr.',4200);o.goal();return 1}
  if(o.geh?.act(n)){if(n.spot=='H1')o.lab.alarm();return 1}
  if(o.lab?.act(n))return 1;
  if(n.name=='Brecheisen'){quest.bar=1;n.ok=1;lay.visible=false;lay.gone=1;snd.play('clank',.6,{rate:1.5});say('Brecheisen. Das macht jede Scheibe auf.');o.goal();return 1}
  if(n.doc){n.ok=n.doc=='heft'?1:0;o.after=n.after?.bind(n);o.read(n.doc);return 1}};
 // the way over the courtyard, as far as it is known
 o.add=null;o.route=()=>{const h=hof(P.x,P.z),r=c.roomAt(P.x,P.z);return'CRBGWPFONASUVJT'.includes(r)&&r!='X'?V(9.6,0,-10):h=='h'?V(17,0,-21.15):quest.heft?PQ:V(27.35,0,-14.6)};
 const add=o.add=(name,x,y,z,e)=>{const i={name,p:[x,y,z],v:V(x,z,-y),text:'',...e};items.push(i);return i};
 add('Brecheisen',28.62,20.18,.82);
 add('Notizbuch',27.35,14.62,.82,{doc:'heft',after(){quest.heft=1;const d=door.H;if(d&&!quest.zu){quest.zu=1;d.slam=1e-3;d.om=0;d.a=d.a||.3;d.onshut=()=>{snd.play('slam',1,{pos:[22.9,1.2,-19.6],wet:1});[.6,1.5,2.1,4].forEach(s=>setTimeout(()=>{if(game.dead)return;snd.play('knock',.8,{pos:[22.9,1,-19.6],rate:.6,wet:1});d.jar=1},s*1e3));snd.play('growl',.6,{pos:[21.5,1,-19.6],rate:.7,wet:.8})}}
  {const e=game.tech;if(e&&!quest.karte&&!'KMQT'.includes(c.roomAt(kc.visible?KV.x:e.pos.x,kc.visible?KV.z:e.pos.z))){if(kc.visible){KV.set(23.7,.05,-19.6);kc.position.set(23.7,.006,-19.6)}else if(e.dead<0){e.pos.set(TK.x,0,TK.z);e.st='work'}}} // nothing that is needed stays behind the shut door
  setTimeout(()=>{say(`${quest.code}. Der Code für minus eins. Und vorne schlägt gerade die Tür zu, durch die ich gekommen bin.`,5600);o.goal()},500)}});
 {const i=items.find(i=>i.name=='Krankenakte');if(i)i.doc='akte414'}
 // ---- climbing: hands on the sill, knee up, over, and down on the other side
 o.move=dt=>{if(o.lab?.move(dt))return 1;const m=o.cl;if(!m)return 0;m.t+=dt;const t=m.t,u=ss(0,.55,t),k=ss(.75,1.75,t),e=1.75;P.x=(m.a[0]+(PM.x-.35-m.a[0])*u)*(1-k)+m.b[0]*k;P.z=(m.a[1]+(PM.z-m.a[1])*u)*(1-k)+m.b[1]*k;P.fy=.62*ss(.45,1.0,t)*(1-ss(1.35,1.85,t));P.vx=P.vz=0;P.roll+=((.16*Math.sin(Math.PI*k))-P.roll)*Math.min(1,dt*9);const a=Math.PI/2,d=Math.atan2(Math.sin(a-P.yaw),Math.cos(a-P.yaw));P.yaw+=d*Math.min(1,dt*5);P.pitch+=(-.32*Math.sin(Math.PI*k)-P.pitch)*Math.min(1,dt*5);
  if(t>.5&&!m.s){m.s=1;snd.play('gkratz',.5);snd.play('cloth',.8)}if(t>1.72&&!m.l){m.l=1;P.land=1;game.jolt=.3;snd.play('step_leaf',1,{rate:.7});snd.play('gkratz',.4,{rate:.8})}if(t>2.0){o.cl=null;P.fy=null;P.roll=0;o.save('hof2');if(quest.heft)obj('Zurück ins Hauptgebäude, durch den hinteren Hof',V(0,0,-40.6))}return 1};
 // ---- places to go on from
 const Q=['in','key','cut','q','far','pow','fuse','dark','t0','saw','hint','arm','tk','ts','up','sh','day','heft','bar','code','known','zu','lab','cp','lp','karte','fk','gk','gz','aus','luk'];
 o.save=n=>{if(quest.cp==n)return;quest.cp=n;o.ck={n,q:Object.fromEntries(Q.map(k=>[k,quest[k]])),P:[P.x,P.z,P.yaw],own:[...game.own],wp:game.wp,it:items.map(i=>i.ok),lk:L.doors.map(d=>[d.lock,d.a]),pane:pane.st>=2,f:o.lab?.save?.()}};
 o.load=()=>{const k=o.ck;if(!k)return 0;Object.assign(quest,k.q);items.forEach((i,j)=>{i.ok=k.it[j];if(i.ok&&i.dyn!=null&&c.DY[i.dyn])c.DY[i.dyn].gone=1});L.doors.forEach((d,j)=>{if(!d.sl){d.lock=k.lk[j][0];d.a=k.lk[j][1]}});game.own=[...k.own];if(k.wp!=game.wp)game.swap(k.wp);for(const w of[0,1])if(k.own.includes(w)){c.rack[w].gone=1;c.rack[w].visible=false}if(quest.key)door.key.gone=1;if(quest.sh){game.outShut=1;G.uShut.value=1}if(quest.bar){lay.visible=false;lay.gone=1}if(k.pane){pane.crack(37.2,1.75);pane.S=pane.S.filter(s=>s.fix);pane.build();pane.st=3;solid(0)}[P.x,P.z,P.yaw]=k.P;P.by=P.ly=P.yaw;P.fy=null;P.light=true;c.lamp(true);if(quest.karte&&game.tech){game.tech.off=1;game.tech.pos.y=-50}o.lab?.load?.(k.f);say({hof:'Weiter im Hof.',fenster:'Weiter am Fenster.',hof2:'Weiter hinter der Fabrik.',lift:'Weiter am Fahrstuhl.',labor:'Weiter auf Ebene minus eins.',versuch:'Weiter auf Ebene minus eins. Leise.',archiv:'Weiter im Archiv. Leise.',werk:'Weiter in der Werkstatt.',halle:'Weiter in der Halle.',leiter:'Weiter bei Tank 414.',flucht:'Weiter in der Halle. Lauf!'}[k.n]||'',2200);o.goal();return 1};
 // what is to be done next, worked out from what is already done
 const KE=()=>kc.visible?['Zugangskarte nehmen',KV]:['Kessler finden, er hat die Zugangskarte',TK],next=()=>{const q=quest;if(q.zu&&'KMQT'.includes(c.roomAt(P.x,P.z)))return!q.karte?KE():pane.st<2?['Hinteres Fenster in der Halle einschlagen',PQ]:['Durchs Fenster nach draußen',PQ];if(!q.pow)return q.key?['Strom einschalten: Stromkasten im großen Saal',null]:['Finde den Schlüsselbund',null];
  if(!q.lp&&!q.heft&&!q.karte)return['Zum Fahrstuhl, Ebene minus eins',V(1.3,0,-23.9)];if(!q.karte)return q.heft||kc.visible?KE():['Zugangskarte besorgen, im Gebäude hinter dem Hof',o.route()];
  if(!q.heft)return['Code für minus eins suchen, in der Werkstatt',V(27.35,0,-14.6)];if(pane.st<2)return['Hinteres Fenster in der Halle einschlagen',PQ];return['Zum Fahrstuhl, Code '+q.code,V(1.3,0,-23.9)]};
 o.goal=()=>{if(o.lab?.goal?.())return;const[a,b]=next();o.gt_=a;obj(a,b)};
 o.reset=()=>{Object.assign(quest,{lp:0,karte:0,fk:0,gk:0,gz:0,heft:0,bar:0,zu:0,known:0,lab:0,cp:null,code:String(1000+Math.floor(Math.random()*9000))});o.cl=null;o.hold=0;bar.t=-1;bar.root.visible=false;lay.visible=true;lay.gone=0;pane.reset();solid(1);sh.className='';LP.close();LP.k=0;kc.visible=false;o.lab?.reset()};
 o.fresh=()=>{o.ck=null};
 o.update=(dt,t)=>{pane.step(dt);const h=hof(P.x,P.z),r=c.roomAt(P.x,P.z);game.hide=bar.step(dt,cam)||!!o.held;LP.step(dt);karte();if(quest.in&&h=='h'&&!quest.hv){quest.hv=1;if(!quest.heft||!quest.karte){o.save('hof');say('Das war mal ein Garten.',3600);setTimeout(()=>{if(!game.dead&&hof(P.x,P.z)=='h')say('Da drüben sind wir rübergeklettert. Alleine komm ich da nicht mehr hoch.',4600)},4400)}}
  if(quest.in&&!quest.heft&&!quest.fb&&r=='H'){quest.fb=1;setTimeout(()=>say('Das hier war nie ein Krankenhaus. Eine Fabrik, direkt daneben.',4600),900)}
  if((o.gt=(o.gt||0)-dt)<0){o.gt=.7;if(r!='X'&&/^Zurück ins/.test(obj.t))o.goal();else if(quest.pow&&o.gt_&&obj.t==o.gt_&&/Hof/.test(o.gt_)&&!quest.lab)o.goal()}
  o.geh.update();o.lab?.update(dt,t)};
 o.geh=geheim(c,o,PAPERS);o.lab=c.lab?.(c,o)||null;game.lab=o.lab;return o}
