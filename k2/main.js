// Chapter two, "Die Flucht": from Elsner's shaft through the jungle to the car, home, and out again over the fence.
import{T,V,U,PO,IN,S,Q,DBG,Qs,TOUCH,cl,ss,mix,sm,wrap,$,cam,cv,gl,draw,size,resizeStep,adapt,say,sub,goal,hint,kino,card,snd,sound,bed,pl,dur,TX,ear,dull,Music,gong,save as sichern,wipe,Reg,over,walk,endInput,lampen,strahl}from'./basis.js';
import{Spieler,box,merge}from'./welt.js';import{waffe,setS,sunCol}from'./waffe.js';import{worteLaden}from'./basis.js';
const rep=x=>{$('#stat').textContent='Lade Kapitel 2';$('#pro').textContent=Math.round(x*100)+' %';$('#bar i').style.width=x*100+'%'};
export const G={ph:'',mode:'frei',W:null,P:new Spieler,R:new Reg,akt:[],t:0,mu:new Music,an:0,wf:null,ziel:'',ten:0,calm:0,cam:null,nogun:0,hz:0,tick:[]};
const{P,R}=G,scn=G.scn=new T.Scene;let snap=JSON.stringify(S);
// a line of the player or somebody else, spoken and written
export const sag=(n,o={})=>{pl(n,o.g??1.15,o);sub(TX[n]||o.t||'',Math.max(1700,dur(n)*1000+350))};
// thoughts: short, never the same twice in a row, never two at once, and with long silence between
const DK={};let dkt=-9;export const denk=(k,l,pause=14)=>{const q=DK[k]??={t:-99,o:[]};if(G.tot||G.t<q.t+pause||G.t<dkt+5)return 0;let f=l.filter(x=>!q.o.includes(x));if(!f.length){if(pause>=99)return 0;q.o=q.o.slice(-1);f=l.filter(x=>!q.o.includes(x));if(!f.length)f=l}const x=f[Math.random()*f.length|0];q.o.push(x);q.t=G.t;dkt=G.t;say(x,Math.max(2200,x.length*75));return 1};
export const save=ck=>{S.hp=Math.max(55,Math.round(P.hp));if(G.wf){S.am=G.wf.am[2];S.am2=G.wf.am[0];S.wp=G.wf.w}sichern(ck);snap=JSON.stringify(S)};
export const ziel=t=>{G.ziel=t;goal(t)};
// something to use: shows its words when it is near and in view
export const nutz=o=>{G.akt.push(o);return o},weg=o=>{G.akt=G.akt.filter(a=>a!=o)};
// turns head and body to a point within d seconds, the feet stand still
export function*blick(p,d=.8,o={}){const y0=P.yaw,p0=P.pitch,z=typeof p=='function'?p:()=>p;yield*over(d,(u,dt)=>{const q=z(),e=V(P.pos.x,P.pos.y+P.ey,P.pos.z),k=ss(0,1,u);P.yaw=y0+wrap(Math.atan2(-(q.x-e.x),-(q.z-e.z))-y0)*k;P.pitch=mix(p0,Math.atan2(q.y-e.y,Math.hypot(q.x-e.x,q.z-e.z)),k)})}
// walks to a place by itself
export function*geh(x,z,d=.8){const a=P.pos.x,b=P.pos.z;yield*over(d,(u,dt)=>{const k=ss(0,1,u);P.pos.x=mix(a,x,k);P.pos.z=mix(b,z,k);P.pos.y=sm(P.pos.y,G.W.h(P.pos.x,P.pos.z,P.pos.y+.3),14,dt);P.amp=.5*Math.sin(u*3.14);P.ph+=dt*1.6})}
// free camera from where it is to a moving place: f() -> {p,q}
export function*fahrtCam(f,d){const p0=cam.position.clone(),q0=cam.quaternion.clone();yield*over(d,u=>{const z=f(),k=ss(0,1,u);cam.position.lerpVectors(p0,z.p,k);cam.quaternion.slerpQuaternions(q0,z.q,k)})}
const lk=new T.Matrix4;export const schau=(p,z,r=0)=>{lk.lookAt(p,z,V(0,1,0));const q=new T.Quaternion().setFromRotationMatrix(lk);if(r)q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),r));return q};
export const szene=g=>R.run((function*(){G.mode='szene';kino(1);hint('');yield*g;})());
export const frei=()=>{G.mode='frei';kino(0);P.vel.set(0,0,0);G.wf.arms.off()};
// takes damage. Rest heals after a while
export const treffer=(d,von)=>{if(G.mode!='frei'||G.tot)return;P.hp-=d;G.hz=0;P.sh=Math.min(1.2,P.sh+.6);P.fx.r+=(Math.random()-.5)*.12;P.fx.p+=.05;snd.play('flesh',.7);snd.play('hurt',.55,{rate:1});if(P.hp<=0)tot()};
export const tot=(o={})=>{if(G.tot)return;G.tot=1;G.mode='tot';R.clear();hint('');goal('');kino(0);snd.play('fall',.9);dull(1);const y=P.yaw;R.run((function*(){const p=cam.position.clone();yield*over(1.6,u=>{const k=u*u;cam.position.set(p.x,mix(p.y,P.pos.y+.22,k),p.z);cam.rotation.set(mix(cam.rotation.x,.1,.05),y,k*1.25);PO.fade=ss(.55,1,u);PO.red=u*.6});yield .5;ende(o)})())};
export const ende=async(o={})=>{G.tot=1;PO.fade=1;const n=await card({rot:1,b:o.b||'DU WURDEST ERWISCHT',i:o.i||'',k:['Vom letzten Kontrollpunkt fortfahren','Hauptmenü']});if(n){location.hash='';try{sessionStorage.removeItem('k2go')}catch{}location.reload();return}zurueck()};
const zurueck=()=>{Object.assign(S,JSON.parse(snap));start(S.ck)};
// ---------- the two halves are only in memory one after the other
const keep=new Set;const leer=()=>{G.W?.sky?.free?.();for(const o of[...scn.children])if(!keep.has(o)){o.traverse?.(m=>{m.geometry?.dispose();for(const k of[].concat(m.material||[]))k.dispose()});scn.remove(o)}scn.environment=null;lampen([],V());for(let i=0;i<4;i++)strahl(i)};
const TEIL={leiter:'a',dschungel:'a',auto:'a'};
export async function start(ck){R.clear();G.tick=[];G.akt=[];G.tot=0;G.cam=null;G.ten=G.calm=0;P.hp=S.hp;P.red=0;P.angst=0;P.duck=0;P.speed=1;P.versteckt=0;P.pitch=P.kp=0;P.vel.set(0,0,0);P.air=0;P.dick=0;PO.red=0;PO.flash=0;PO.blur=0;PO.tint.set(1,1,1);PO.sat=1;PO.fade=1;G.hieb=null;G.schuss=null;G.wf.vor=null;G.wf.cap[2]=5;G.wf.hud();dull(0);kino(0);goal('');hint('');cam.fov=74;cam.updateProjectionMatrix();document.body.classList.remove('fahr');
 for(const n of['urwald','bach','zikade','m_leer','a_leer','a_niedrig','a_hoch'])bed(n,0);G.wf.arms.off();G.wf.am={0:S.am2,2:S.am};G.wf.rl=0;G.wf.hud();IN.hold=IN.gas=IN.brk=0;
 const t=TEIL[ck]||'b';if(G.ph!=t){G.run=0;const l=G.an;if(l){$('#menu').classList.remove('off');$('#menu').classList.add('load');$('#menu').style.display='';$('#go').hidden=true;if($('#k2go'))$('#k2go').hidden=true}rep(.02);await new Promise(r=>setTimeout(r,60));if(G.ph){leer();G.ph=''}const m=t=='a'?await import('./akt1.js'):await import('./akt2.js');await m.bau(scn,x=>rep(.05+.9*x));G.ph=t;G.akt_=m;rep(1);if(l)menuWeg()}
 nogun(0);G.mode='frei';G.akt_.start(ck);G.run=1;PO.ev=PO.evT;U.uT.value+=.01;P.kamera(.016);G.probe=0;R.run((function*(){yield*over(.9,u=>{if(!G.tot)PO.fade=1-u})})())}
export const nogun=n=>{G.nogun=n;document.body.classList.toggle('nogun',!!n)};
const menuWeg=()=>{const m=$('#menu');m.classList.remove('load');m.classList.add('off');setTimeout(()=>m.style.display='none',900)};
// ---------- every picture
let last=0,rec=0;const zwei=n=>String(n|0).padStart(2,'0');
export function bild(dt,raw=dt){G.t+=dt;const t=G.t,W=G.W,wf=G.wf;resizeStep(raw);R.step(dt);
 if(G.mode=='frei'&&!G.tot){G.hz+=dt;if(G.hz>7)P.hp=Math.min(100,P.hp+dt*5);nah();P.step(dt,W,1);if(!G.nogun&&!G.wf.busy){if(IN.rel)wf.reload();if(IN.swap)wf.swap();if(IN.fire&&wf.leer&&G.hieb)G.hieb();else if(IN.fire||IN.hold&&wf.w==0){const s=wf.fire(P);if(s)G.schuss?.(s)}}}
 else if(G.mode=='szene'){if(!G.cam)P.kamera(dt)}
 else if(G.mode=='frei'){}
 for(const f of G.tick)f(dt,t);W.step(dt,t);for(let i=2;i>0;i--)U.uFoot.value[i].copy(U.uFoot.value[i]);U.uFoot.value[0].set(P.pos.x,P.pos.z,1,0);
 $('#hurt').style.opacity=cl((100-P.hp)/100*.9);
 wf.update(dt,t,P,{amb:G.amb??1,sun:G.sunK??1,hide:G.nogun||G.mode!='frei'||G.tot?1:0,ads:IN.ads});cam.updateMatrixWorld();
 W.sun?.step(cam.position,dt);W.flora?.step(cam.position,cam.rotation.y,dt);if(W.lat)lampen(W.lat,cam.position);
 if(snd.x){ear(cam.position,cam.rotation.y,cam.rotation.x);G.mu.step(dt,G.ten,G.calm);if(!G.keinHerz&&P.hp<45&&(G.hb=(G.hb||0)-dt)<0){G.hb=mix(.55,.95,P.hp/45);snd.play('heart',.7,{wet:0})}}
 // what the gloves and the gun reflect: taken again now and then
 if((G.probe-=dt)<0&&(!G.nogun||wf.arms.root.visible)){G.probe=Q?7:3;const a=wf.arms.root.visible;wf.probe(cam.position);wf.arms.root.visible=a}
 rec+=dt;if((rec*4|0)!=((rec-dt)*4|0)){$('#rec').textContent=zwei(rec/60)+':'+zwei(rec%60)}
 if(!G.sim_){draw(scn,dt,t);adapt(raw)}endInput()}
const nah=()=>{let b=null,bd=9;const e=V(P.pos.x,P.pos.y+P.ey,P.pos.z),d=P.dir();for(const a of G.akt){if(a.wenn&&!a.wenn())continue;const p=typeof a.p=='function'?a.p():a.p,q=p.clone().sub(e),l=Math.hypot(q.x,q.z);if(l>(a.r||1.6)||Math.abs(q.y)>2.4)continue;const c=l<.35?1:(q.x*d.x+q.z*d.z)/(l*Math.hypot(d.x,d.z)||1);if(c<(a.c??.25))continue;const w=l-c;if(w<bd){bd=w;b=a}}hint(b?(typeof b.t=='function'?b.t():b.t):'');if(b&&IN.act){IN.act=0;b.f()}};
const loop=now=>{requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(!G.run||document.hidden||!(raw>0))return;bild(Math.min(.05,raw),raw)};
export async function boot(){document.body.classList.add('load');size();rep(.01);await worteLaden();setS(S);keep.add(G.wf=null);G.wf=await waffe(scn,S.own);keep.delete(null);for(const o of scn.children)keep.add(o);globalThis.K2=G;const ck=Qs.get('ck')||S.ck;await start(ck);G.run=0;
 $('#stat').textContent='Kapitel 2: Die Flucht';$('#menu').classList.remove('load');const go=$('#go');go.hidden=false;go.textContent=ck=='dschungel'||ck=='leiter'?'Kapitel 2 beginnen':'Weiterspielen';document.title='Hospital Elizabeth';document.body.classList.remove('load');bild(.016);
 const los=async()=>{go.hidden=true;document.body.classList.add('play');try{await sound()}catch(e){console.warn(e)}G.mu.start();if(!TOUCH)try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}G.an=1;const c=G.akt_.start;menuWeg();await start(ck)};go.onclick=los;G.los=los;G.start=start;G.save=save;G.bild=bild;G.PO=PO;G.cam_=cam;G.S=S;G.IN=IN;if(!DBG||Qs.has('lauf')){last=performance.now();requestAnimationFrame(loop)}globalThis.K2fertig=1}
