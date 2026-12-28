// What fills the sets of the opening: guests at every table, a street with neighbours, a road that leads out of the town. Only loaded while the film is being made.
import * as T from './three.module.min.js';
import{alive}from'./film.js';
const V=(...a)=>new T.Vector3(...a),R=Math.random;
export function kulisse({K,G,car,beer,flatC,lathe,wood,Y}){
 const{mat,model,box,canvas}=K,tick=[];const pic=(w,h,f)=>{const t=canvas(w,h,f);t.flipY=true;return t};
 const B=K.S.bar,S=K.S.strasse,A=K.S.auto;
 // ---------- the bar
 {const s=B,flame=mat({c:[0,0,0],e:[14,6.5,1.8]}),wax=flatC([.75,.68,.52],.6,{e:[.10,.05,.015]}),wo=mat({t:'dark_wooden_planks',k:.55,tri:2,c:[.75,.62,.52]});
  const kerze=(x,y,z)=>{s.add(lathe([[0,0],[.034,0],[.036,.05],[.034,.05],[.031,.012],[0,.012]],mat({c:[.25,.02,.01],ro:.1,al:.4,e:[.25,.03,.01],two:1}),16),null,[x,y,z]);s.add(lathe([[0,0],[.018,0],[.018,.03],[0,.03]],wax,14),null,[x,y+.012,z]);s.add(lathe([[0,0],[.0045,.006],[.003,.018],[0,.026]],flame,8),null,[x,y+.045,z])};
  s.tische=[];
  const tisch=(x,z,L,o={})=>{const t=s.add(model('round_wooden_table_01'),null,[x,0,z]);t.scale.set(.80,.76,.80);t.rotation.y=R()*6;const gr=[];
   L.forEach(([k,a,idle,talk,sc=1],i)=>{const r=.96,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,h=s.add(model('painted_wooden_chair_01',{c:[.036,.021,.013]}),null,[x+Math.sin(a)*r*1.07,0,z+Math.cos(a)*r*1.07]);h.rotation.y=a+Math.PI;if(!k)return;
    const e=s.actor(k,sc,'bar',[px,0,pz],a+Math.PI);e.lod(0);alive(e,idle||'sHor',talk||'sRed',1);e.tisch=Y;e.hands={L:[.19,Y+.035,.41,1],R:[-.17,Y+.035,.42,1]};e.gast=1;farbe(e);gr.push(e);
    const g=s.add(beer(.35+R()*.6),null,[x+Math.sin(a+.32)*.27,Y,z+Math.cos(a+.32)*.27]);(s.gg??=[]).push(g);e.glas=g});
   kerze(x,Y,z);const q=s.add(model('carved_wooden_plate'),null,[x+.12,Y,z-.10]);q.scale.setScalar(.7);if(gr.length)s.tische.push({l:gr,n:R()*2,w:0});return gr};
  const P=Math.PI;
  const FARB=[[.055,.012,.014],[.022,.040,.026],[.10,.092,.075],[.018,.020,.026],[.075,.048,.020],[.035,.020,.045],[.05,.055,.062],[.016,.030,.048]];let fi=0;const ge={};const farbe=e=>{const n=ge[e.who]=(ge[e.who]||0)+1;if(n>1)e.u.uCo.value.set(...FARB[fi++%8])}; // the second of a kind wears another shirt
  tisch(-4.15,-1.35,[['g1',.5,'sHor'],['g4',2.5,'sBein'],['g3',4.6,'sHor']]);
  tisch(3.35,.05,[['g2',4.4,'sHor','sRed',.97],['wirt',.2,'sBein'],['g1',1.9,'sHor','sRed',.98]]);
  tisch(-4.6,1.75,[['g2',1.3,'sBein'],['g3',3.6,'sHor','sRed',1.01],[0,5.4]]);
  tisch(2.9,2.95,[['g4',3.3,'sHor'],['g3',5.0,'sBein'],[0,1.2]]);
  tisch(-1.5,3.9,[['g1',.6,'sHor'],[0,2.6],['g2',4.6,'sHor']]);
  // standing: two at the darts, one at the bar next to the first
  const st=(k,x,z,yaw,idle,talk)=>{const e=s.actor(k,1,'steh',[x,0,z],yaw);e.lod(0);alive(e,idle,talk||'tRed');e.gast=1;farbe(e);return e};
  const d1=st('g4',-5.35,-.55,-1.9,'tWart2'),d2=st('g1',-4.9,.25,-2.5,'tTrink');d1.eyes=[-6.4,1.7,-1.3];s.tische.push({l:[d1,d2],n:3,w:0});
  const g2=s.actor('g3',1,'stool',[1.62,0,-1.42],P);g2.lod(0);alive(g2,'sHor','sRed',1);g2.hands={L:[.2,1.14,.42,1],R:[-.17,1.14,.42,1]};g2.eyes=[1.35,1.55,-2.75];g2.gast=1;farbe(g2);s.tische.push({l:[g2,s.wirt],n:2.5,w:0});
  alive(s.wirt,'tWart2','tWart');s.wirt.nurHor=0;
  // the room itself
  const of=s.add(model('scandinavian_masonry_heater'),null,[-5.75,0,-2.75]);of.rotation.y=.8;
  const vi=s.add(model('vintage_cabinet_01'),null,[3.9,0,-3.1]);vi.scale.setScalar(.95);for(const x of[-.5,.1,.55])s.add(model('jug_01'),null,[3.9+x,2.15,-3.05]);
  for(const[x,z,k]of[[4.5,1.4,1.5],[-6.0,3.2,1.7],[-2.55,-3.1,1.35]]){const p=s.add(model('potted_plant_02'),null,[x,0,z]);p.scale.setScalar(k)}
  s.add(model('wine_barrel_01'),null,[-2.15,0,-2.35]);s.add(model('vintage_radio_transceiver'),null,[-1.55,1.12,-3.32]);s.add(model('wine_barrel_01'),null,[-6.0,0,-1.1]);kerze(-6.0,.85,-1.1);
  const taf=pic(512,720,(g,w,h)=>{g.fillStyle='#14171a';g.fillRect(0,0,w,h);g.fillStyle='#e9e6da';g.textAlign='center';g.font='italic 700 62px Georgia,serif';g.fillText('Heute',w/2,96);g.font='italic 38px Georgia,serif';['Schnitzel mit Pommes  9,80','Currywurst  6,50','Erbsensuppe  5,20','','Pils 0,5  3,40','Weizen  3,60','Apfelwein  2,20'].forEach((t,i)=>g.fillText(t,w/2,186+i*66))});
  const tb=s.add(model('standing_chalkboard_01'),null,[-2.95,0,-2.6]);tb.rotation.y=.35;const tp=new T.Mesh(new T.PlaneGeometry(.70,1.0),mat({a:taf,ro:.9}));tp.position.set(.01,.90,.235);tp.rotation.x=-.21;tb.add(tp);
  s.add(new T.PlaneGeometry(1.15,1.62),mat({a:taf,ro:.9,c:[.9,.9,.9]}),[-6.42,1.95,1.7],[0,P/2,0]);s.add(box(.05,1.74,1.27),wo,[-6.46,1.95,1.7]);
  // television with the late match
  const tv=s.add(model('Television_01'),null,[3.0,2.05,-3.2]);tv.rotation.y=-.35;s.tv=s.lay(new T.Mesh(new T.PlaneGeometry(.40,.31),mat({c:[0,0,0],et:1,e:[1.5,1.7,1.6],a:pic(256,192,(g,w,h)=>{g.fillStyle='#2f7a35';g.fillRect(0,0,w,h);for(let i=0;i<6;i+=2){g.fillStyle='#37883d';g.fillRect(i*43,0,43,h)}g.strokeStyle='#cfe8d0';g.lineWidth=2;g.beginPath();g.moveTo(130,0);g.lineTo(118,h);g.moveTo(170,96);g.arc(125,96,45,0,7);g.stroke();for(let i=0;i<13;i++){g.fillStyle=i%2?'#e8e8f0':'#c22d2d';g.fillRect(20+(i*71)%220,24+(i*47)%150,5,12)}g.fillStyle='#111b';g.fillRect(8,8,98,20);g.fillStyle='#fff';g.font='700 14px Arial';g.fillText('SGE 1:1 KSV',13,23)})})));tv.add(s.tv);s.tv.position.set(-.045,.235,.218);
  // the wall full of little pictures and signs
  const bild=(x,y,z,w,h,ry,n)=>{const im=pic(256,Math.round(256*h/w),(g,W,H)=>{const q=['#8a7a58','#6d6a52','#73604a','#5d6a70'][n%4],r=g.createLinearGradient(0,0,0,H);r.addColorStop(0,'#cbbd98');r.addColorStop(1,q);g.fillStyle=r;g.fillRect(0,0,W,H);if(n%3==0){g.fillStyle='#4a4334';g.beginPath();g.moveTo(0,H*.7);for(let i=0;i<9;i++)g.lineTo(i*W/8,H*(.45+.18*Math.sin(i*1.9+n)));g.lineTo(W,H);g.lineTo(0,H);g.fill()}else if(n%3==1){for(let i=0;i<7;i++){g.fillStyle='#3a342b';g.fillRect(W*(.08+i*.125),H*(.42+.05*Math.sin(i*2+n)),W*.09,H*.5);g.fillStyle='#b99c7c';g.beginPath();g.arc(W*(.125+i*.125),H*(.38+.05*Math.sin(i*2+n)),W*.035,0,7);g.fill()}}else{g.fillStyle='#8f1d1a';g.fillRect(0,0,W,H);g.fillStyle='#f0dca8';g.textAlign='center';g.font=`700 ${W*.19}px Georgia,serif`;g.fillText(['Pils','Bock','Export'][n%3],W/2,H*.5);g.font=`${W*.09}px Georgia,serif`;g.fillText('seit 1784',W/2,H*.7)}});const g=new T.Group;g.add(new T.Mesh(box(w+.07,h+.07,.03,.01),wo));const p=new T.Mesh(new T.PlaneGeometry(w,h),mat({a:im,ro:.5,c:[.7,.7,.7]}));p.position.z=.017;g.add(p);g.position.set(x,y,z);g.rotation.y=ry;s.scn.add(g)};
  [[-6.42,2.1,-.2,.5,.36],[-6.42,1.65,-.1,.3,.4],[-6.42,2.2,.55,.34,.44],[-6.42,1.62,.62,.42,.3],[-6.42,2.05,3.0,.55,.4],[-6.42,1.7,3.9,.4,.5]].forEach((q,i)=>bild(...q,P/2,i));
  [[-4.6,2.05,-3.54,.5,.62],[-3.9,2.2,-3.54,.42,.32],[-3.9,1.75,-3.54,.40,.30],[-5.2,2.3,-3.54,.34,.42]].forEach((q,i)=>bild(...q,0,i+1));
  [[4.94,2.1,1.55,.5,.38],[4.94,1.65,1.75,.34,.44],[4.94,2.15,2.3,.4,.5],[4.94,1.62,2.55,.44,.32],[4.94,2.0,3.3,.6,.45],[4.94,2.1,-1.7,.5,.62],[4.94,2.0,-2.4,.36,.46]].forEach((q,i)=>bild(...q,-P/2,i+2));
  // curtains, wall lamps, the tap, glasses on the bar
  const cu=mat({c:[.20,.035,.03],ro:.95,two:1});for(const z of[-1.12,.72]){const g=new T.PlaneGeometry(.55,1.7,24,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.045*Math.sin(p.getX(i)*42));g.computeVertexNormals();s.add(g,cu,[4.86,1.85,z],[0,-P/2,0])}s.add(box(.05,.05,2.6),wo,[4.88,2.74,-.2]);
  const sh=mat({c:[.5,.36,.2],ro:.8,e:[2.6,1.35,.5],two:1});for(const[x,z,ry]of[[-6.36,1.15,1],[-6.36,3.45,1],[4.9,2.0,-1],[4.9,-2.05,-1],[-3.3,-3.5,0],[-5.0,-3.5,0]])s.add(lathe([[.05,.12],[.095,-.06]],sh,20),null,[x+(ry>0?.08:ry<0?-.08:0),2.45,z+(ry?0:.08)]);
  const br=mat({c:[.75,.52,.22],ro:.22,m:1});{const g=new T.Group;for(const[a,p,r]of[[box(.05,.34,.05,.015),[-.16,.17,0]],[box(.05,.34,.05,.015),[.16,.17,0]],[box(.44,.07,.09,.03),[0,.36,0]]]){const m=new T.Mesh(a,br);m.position.set(...p);g.add(m)}for(const x of[-.13,0,.13]){const m=new T.Mesh(box(.022,.10,.022,.006),flatC([.02,.02,.02],.3));m.position.set(x,.44,.02);m.rotation.x=.3;g.add(m);const n=new T.Mesh(new T.CylinderGeometry(.009,.009,.09,8),br);n.position.set(x,.30,.055);g.add(n)}g.position.set(.75,1.11,-2.12);g.rotation.y=P;s.scn.add(g)}
  for(let i=0;i<7;i++)s.add(beer(i<3?.85:.02),null,[.15+i*.105,1.112,-2.18+(i%2)*.09]);s.add(beer(.6),null,[-.42,1.112,-1.84]);g2.glas=s.add(beer(.7),null,[1.42,1.112,-1.86]);(s.gg??=[]).push(g2.glas);for(const x of[-1.1,2.05])kerze(x,1.112,-1.9);s.add(model('wooden_bowl_01'),null,[2.25,1.11,-1.95]);
  const so=s.add(model('Sofa_01'),null,[.9,0,4.75]);so.rotation.y=P;
  for(const x of[-4.15,3.35])s.add(model('hanging_industrial_lamp',{1:mat({c:[.2,.2,.2],e:[6,3.7,1.7],ro:.2})}),null,[x,3.32,x<0?-1.35:.05]);
  s.lamps.push({p:[-4.15,1.95,-1.35],c:[1,.66,.36],k:2.6,r:5},{p:[3.35,1.95,.05],c:[1,.66,.36],k:2.4,r:5},{p:[-4.6,2.1,1.9],c:[1,.62,.34],k:2.2,r:5},{p:[3.6,2.2,2.6],c:[1,.62,.34],k:2.0,r:5},{p:[-5.6,2.3,-2.6],c:[1,.55,.28],k:1.6,r:4});
  // who speaks at the other tables: never two at once, they look at each other, now and then somebody drinks
  s.roll=(dt,t)=>{for(const q of s.tische){q.n-=dt;if(q.n<0){const o=q.l.filter(e=>e!=q.s),e=q.s=o[R()*o.length|0]||q.l[0];if(e!=s.wirt||!s.stumm){e.talk=1.8+R()*3.6;q.n=e.talk+.4+R()*1.6;for(const f of q.l)if(f!=e&&(f!=s.wirt||!s.stumm))f.eyes=e;const z=o.length>1?o.find(f=>f!=e):q.l[0];if(z&&(e!=s.wirt||!s.stumm))e.eyes=z;}else q.n=1}for(const e of q.l)if(e.glas&&!(e.talk>0)&&!e.sip&&R()<dt*.07)e.trink(e.glas)}for(const f of tick)f(dt,t)};
 }
 // ---------- the street
 {const s=S,wn=c=>mat({c:[.01,.01,.01],ro:.05,e:c}),fr=mat({t:'dark_wooden_planks',k:.8,tri:1,c:[.5,.42,.36]}),dach=mat({t:'brick_wall_006',k:.9,tri:1,c:[.28,.20,.17]});
  const haus=(x,z,w,h,d,ry,c,n)=>{const g=new T.Group,pu=mat({t:'plastered_wall_04',k:.3,tri:1,c}),m=new T.Mesh(box(w,h,d),pu);m.position.y=h/2;g.add(m);const r=new T.CylinderGeometry(.01,d*.62,h*.42,4,1);r.rotateY(P4);const q=new T.Mesh(r,dach);q.scale.set(w/d*1.12,1,1.14);q.position.y=h+h*.21;g.add(q);let i=n;for(let y=1.5;y<h-.6;y+=2.6)for(let u=-w/2+1.2;u<w/2-.6;u+=2.1){i++;const an=(i*7)%5<2,e=an?[[.42,.21,.075],[.30,.21,.12],[.09,.12,.19]][i%3]:[.004,.005,.008],k=new T.Mesh(box(1.0,1.25,.06),wn(e));k.position.set(u,y+.2,d/2+.01);g.add(k);for(const a of[-.52,0,.52]){const b=new T.Mesh(box(.055,1.32,.08),fr);b.position.set(u+a,y+.2,d/2+.04);g.add(b)}for(const a of[-.65,.65]){const b=new T.Mesh(box(1.2,.07,.12),fr);b.position.set(u,y+.2+a,d/2+.04);g.add(b)}}g.position.set(x,0,z);g.rotation.y=ry;s.scn.add(g)},P4=Math.PI/4;
  haus(-15,13,11,6,8,Math.PI,[.42,.38,.32],1);haus(-2,14.5,10,7.4,8,Math.PI,[.34,.36,.38],4);haus(11,13.5,12,5.6,8,Math.PI,[.46,.36,.28],2);haus(-25,1,10,7,9,Math.PI/2,[.38,.35,.30],3);haus(25,2,11,6.4,9,-Math.PI/2,[.36,.34,.33],6);
  for(const x of[-9,-13])s.add(box(1.1,1.2,.05),wn(x<-10?[.3,.17,.06]:[.01,.01,.012]),[x,1.75,-3.84]);
  for(const[x,z,ry,c]of[[-9.2,-1.7,-Math.PI/2,[.10,.10,.105]],[8.3,-1.75,-Math.PI/2,[.11,.018,.014]],[-8.5,8.6,Math.PI/2,[.06,.075,.05]],[3.4,8.7,Math.PI/2,[.13,.125,.11]]]){const q=car();q.traverse(m=>{const u=m.material?.uniforms;if(!u)return;if(u.uE.value.r>5)u.uE.value.set(.05,.05,.05);if(u.uE.value.r>.5)u.uE.value.set(.02,.001,.001);if(Math.abs(u.uC.value.z-.050)<.001&&Math.abs(u.uC.value.y-.036)<.001)u.uC.value.set(...c)});q.position.set(x,0,z);q.rotation.y=ry;s.scn.add(q)}
  s.add(model('covered_car'),null,[9.5,0,8.8]).rotation.y=Math.PI/2;
  const la=(x,z)=>{s.add(model('street_lamp_01',{1:mat({c:[.3,.3,.3],e:[9,6,3],al:.8}),2:mat({e:[30,19,8]})}),null,[x,.02,z])};la(-7.4,-2.4);la(13,-2.4);la(-12,10);la(1,10);la(13.5,10);
  for(const x of[-4.6,-.35,1.8])s.add(model('planter_box_01'),null,[x,.065,-3.45]);s.add(model('painted_wooden_bench'),null,[-6.1,.065,-3.4]);s.add(model('trashbag'),null,[5.0,.065,-3.35]);s.add(model('trashbag'),null,[5.45,.065,-3.2]).rotation.y=2;
  for(const[x,z]of[[-19,9],[-8.5,11.5],[6,11.8],[18,8],[-6.5,12]])s.add(model('shrub_02'),null,[x,0,z]).rotation.y=x;
  s.add(new T.PlaneGeometry(140,50),mat({c:[0,0,0],et:1,e:[1,1,1],two:1,a:pic(64,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#05070d');q.addColorStop(.7,'#0c111c');q.addColorStop(1,'#241f22');g.fillStyle=q;g.fillRect(0,0,w,h)})}),[0,18,34],[0,0,0]);for(const x of[-40,40])s.add(new T.PlaneGeometry(90,50),mat({c:[0,0,0],e:[.004,.006,.011],two:1}),[x,18,10],[0,Math.PI/2,0]);
  const e1=s.actor('g4',1,'steh',[4.0,.065,-2.75],-1.2),e2=s.actor('g2',.97,'steh',[3.35,.065,-3.2],.9);for(const e of[e1,e2]){e.lod(0);e.u.uCo.value.set(...(e==e1?[.03,.034,.04]:[.09,.02,.02]));alive(e,e==e1?'tWart':'tWart2','tRed')}e1.eyes=e2;e2.eyes=e1;let n=1;s.lamps.push({p:[-7.4,3.6,-1.6],c:[1,.68,.36],k:12,r:14},{p:[1,3.6,10],c:[1,.68,.36],k:12,r:14},{p:[-12,3.6,10],c:[1,.68,.36],k:12,r:14},{p:[13,3.6,-1.6],c:[1,.68,.36],k:10,r:14});
  s.roll=dt=>{if((n-=dt)<0){const e=R()<.5?e1:e2;e.talk=2+R()*3;n=e.talk+1}};
 }
 // ---------- the road: first the last houses, then only forest
 {const s=A;for(const m of[s.tr,s.co]){m.count=0;m.visible=false}const tw=mat({ro:.95,two:1,c:[.5,.55,.42],a:wood.TX.twig}),bk={};const inst=[];
  const put=(geo,m,n)=>{const i=new T.InstancedMesh(geo,m,n);i.frustumCulled=false;s.scn.add(i);return i};
  const ks=Object.keys(wood.geo).filter(k=>wood.geo[k].some(([g,m])=>wood.kind(m)=='twig'));
  const hoch=ks.map(k=>{let h=0;for(const[g]of wood.geo[k]){const p=g.attributes.position;for(let i=0;i<p.count;i++)h=Math.max(h,p.getY(i))}return[k,h]}).filter(q=>q[1]>6).map(q=>q[0]);let sd=11;const rn=()=>(sd=sd*16807%2147483647)/2147483647;const N=26;
  hoch.slice(0,5).forEach((k,ki)=>{const L=wood.geo[k].map(([g,m])=>{const c=new T.BufferGeometry;c.setAttribute('position',g.attributes.position);c.setAttribute('normal',g.attributes.normal);c.setAttribute('uv',g.attributes.auv);c.setIndex(g.index);const t=wood.kind(m);return put(c,t=='twig'?tw:(bk[t]??=mat({ro:.95,c:[.55,.5,.44],a:wood.TX[t]})),N)});inst.push({L,p:Array.from({length:N},(_,i)=>[(i%2?1:-1)*(5.4+rn()*rn()*15),rn()*130,.8+rn()*.5,rn()*6.3])})});
  // houses and lamps of the town
  const orte=new T.Group;s.scn.add(orte);const lamp=[];const hs=(d,side,i)=>{const g=new T.Group,w=9+i%3,h=5+(i*13%4)*.7,pu=mat({t:'plastered_wall_04',k:.3,tri:1,c:[[.42,.38,.32],[.34,.36,.38],[.46,.36,.28]][i%3]}),m=new T.Mesh(box(7,h,w),pu);m.position.y=h/2;g.add(m);const r=new T.Mesh(new T.CylinderGeometry(.01,5,2.6,4,1).rotateY(Math.PI/4),mat({t:'brick_wall_006',k:.9,tri:1,c:[.28,.2,.17]}));r.scale.set(1,1,w/7);r.position.y=h+1.3;g.add(r);for(let y=1.4;y<h-.8;y+=2.5)for(let z=-w/2+1.2;z<w/2-.5;z+=2.2){const an=(i*5+Math.round(z*3+y))%3==0;const k=new T.Mesh(box(.08,1.2,1),mat({c:[.01,.01,.01],ro:.06,e:an?[.8,.4,.14]:[.004,.005,.008]}));k.position.set(-side*3.52,y+.2,z);g.add(k)}g.userData=[side*(9.5+i%2*1.5),d];orte.add(g)};
  for(let i=0;i<14;i++)hs(18+i*13.5,i%2?1:-1,i);for(let i=0;i<8;i++){const g=new T.Group;const q=model('street_lamp_01',{1:mat({c:[.3,.3,.3],e:[9,6,3],al:.8}),2:mat({e:[30,19,8]})});g.add(q);g.userData=[(i%2?1:-1)*4.6,10+i*26];orte.add(g);lamp.push(g)}
  const schild=(d,t,c='#e8c31c',f='#111')=>{const g=new T.Group,p=new T.Mesh(box(2.0,.95,.05),flatC([.3,.3,.3],.5));p.position.y=2.1;g.add(p);const q=new T.Mesh(new T.PlaneGeometry(1.94,.89),mat({ro:.35,a:pic(512,236,(k,w,h)=>{k.fillStyle=c;k.fillRect(0,0,w,h);k.strokeStyle=f;k.lineWidth=9;k.strokeRect(10,10,w-20,h-20);k.fillStyle=f;k.textAlign='center';t.forEach((z,i)=>{k.font=`700 ${i?46:74}px Arial`;k.fillText(z,w/2,t.length>1?105+i*78:142)})})}));q.position.set(0,2.1,.03);g.add(q);for(const x of[-.8,.8]){const o=new T.Mesh(new T.CylinderGeometry(.035,.035,2.6,10),flatC([.35,.35,.35],.4,{m:.6}));o.position.set(x,1.3,-.04);g.add(o)}g.userData=[4.5,d];orte.add(g)};schild(205,['Obermoor','6 km']);schild(320,['Tannhof','4 km']);
  s.orte=orte.children.slice();
  s.lamps.push({p:[0,-9,0],c:[1,.68,.36],k:9,r:13});const li=s.lamps[s.lamps.length-1];
  s.add(new T.PlaneGeometry(700,110),mat({c:[0,0,0],et:1,e:[.10,.10,.11],two:1,a:pic(512,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#070b16');q.addColorStop(.6,'#101a2c');q.addColorStop(.86,'#1c2a3e');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.fillStyle=`rgba(210,220,255,${R()*.7})`;g.fillRect(R()*w,R()*h*.7,1,1)}})}),[0,38,-118]);
  s.grd.material.uniforms.uC.value.set(.20,.24,.12);
  const r0=s.roll,M=new T.Matrix4,q=new T.Quaternion,U=V(0,1,0);s.weg=0;s.roll=(dt,t)=>{r0(dt,t);s.weg+=dt*17;const x=s.weg,bend=z=>.00028*z*z*Math.sin(t*.16);
   for(const I of inst){I.p.forEach(([a,b,k,y],i)=>{const n=Math.floor((x-b)/130)+1,at=b+n*130,z=8-(at-x)+0,da=at>(s.wald??170);q.setFromAxisAngle(U,y);M.compose(V(a+bend(z),da?0:-60,z),q,V(k,k,k));for(const m of I.L)m.setMatrixAt(i,M)});for(const m of I.L)m.instanceMatrix.needsUpdate=true}
   let bz=1e9;li.p[1]=-9;for(const g of s.orte){const[a,d]=g.userData,z=4-(d-x);g.visible=z<12&&z>-120;g.position.set(a+bend(z),0,z);if(lamp.includes(g)&&g.visible&&Math.abs(z+3)<bz){bz=Math.abs(z+3);li.p=[a*.75,4,z]}}K.light(s)};
 }
}
