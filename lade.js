// Loading. Every byte is counted against a list of what is needed (tools/pack_web.py writes it), files further down the list are fetched
// ahead, and the bar only shows what is really done: bytes, building, shaders, first pictures. It is full when the game is ready.
const raw=fetch.bind(globalThis),$=s=>document.querySelector(s),now=()=>performance.now();
const W={dl:.46,bau:.14,sh:.22,pr:.08,wer:.06,erst:.04},F={dl:0,bau:0,sh:0,pr:0,wer:0,erst:0};
// How sparing to be with memory. 0: computer and tablet, 1: phone, 2: a phone on which even that was too much.
// A page that the system kills sends no pagehide, so the mark is still there on the next start: then one step smaller, and that is remembered.
const Qs=new URLSearchParams(location.search),coarse=matchMedia('(pointer:coarse)').matches||Qs.has('touch'),mem={get:k=>{try{return+localStorage.getItem(k)||0}catch{return 0}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}};
let tot=0;export const TOUCH=coarse,KL=(()=>{if(Qs.has('klein'))return+Qs.get('klein');if(!coarse)return 0;let n=mem.get('he_stufe');if(mem.get('he_lief')){if(n>1)tot=1;n=Math.min(2,Math.max(n,Math.min(screen.width,screen.height)<700?1:0)+1);mem.set('he_stufe',n)}return Math.max(n,Math.min(screen.width,screen.height)<700?1:0)})();
if(coarse){const an=()=>mem.set('he_lief',document.hidden?0:1);an();document.addEventListener('visibilitychange',an);addEventListener('pagehide',()=>mem.set('he_lief',0));addEventListener('pageshow',an);
 // a picture is only needed until the graphics chip has it
 const P=WebGL2RenderingContext.prototype;for(const n of['texImage2D','texSubImage2D']){const o=P[n];P[n]=function(...a){o.apply(this,a);const i=a[a.length-1];if(i instanceof ImageBitmap)setTimeout(()=>i.close(),500)}}
 // unpacking takes far more room than the finished picture: two at a time. Option kl: half the size (a quarter in step 2)
 const c=globalThis.createImageBitmap.bind(globalThis),W8=[];let n=0;globalThis.createImageBitmap=async(...a)=>{while(n>=(KL?2:4))await new Promise(r=>W8.push(r));n++;try{let i=await c(...a);const o=a[a.length-1];if(o?.mx&&i.width>o.mx){const j=await c(i,{resizeWidth:o.mx,resizeHeight:Math.round(o.mx*i.height/i.width),resizeQuality:'high'});i.close();i=j}const k=o?.kl&&Math.max(i.width,i.height)>512?KL:0;if(k){const w=Math.max(1,i.width>>k),h=Math.max(1,i.height>>k),j=await c(i,{resizeWidth:w,resizeHeight:h,resizeQuality:'high',premultiplyAlpha:o.premultiplyAlpha||'default',colorSpaceConversion:'none'});i.close();i=j}return i}finally{n--;W8.shift()?.()}}}
let S={},K={},got=0,all=0,shown=0,open=1,last=0,held=0,run=0,Q=[];const P={};
function draw(){let p=0;for(const k in W)p+=W[k]*F[k];p=Math.max(shown,Math.min(p,F.erst<1?.99:1));shown=p;const b=$('#bar i'),n=$('#pro');if(b)b.style.width=(p*100).toFixed(1)+'%';if(n)n.textContent=Math.floor(p*100)+' %'}
export const part=(k,f)=>{F[k]=Math.max(F[k],Math.min(1,f));draw()};
export const say=t=>{const s=$('#stat');if(s)s.textContent=t};
// lets the page draw now and then, so the bar moves while the processor works
export const breathe=async(ms=45)=>{if(now()-last<ms)return;await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f));setTimeout(f,120)});last=now()};
const type=u=>/\.webp$/.test(u)?'image/webp':/\.png$/.test(u)?'image/png':/\.jpe?g$/.test(u)?'image/jpeg':'application/octet-stream';
async function load(u){for(let n=0;;n++){let c=0;try{const r=await raw(u);if(!r.ok)throw Error(r.status);const rd=r.body.getReader(),out=[];for(;;){const{done,value}=await rd.read();if(done)break;out.push(value);c+=value.length;got+=value.length;part('dl',got/all)}
  if(out[0]?.[0]==31&&out[0][1]==139)return await new Response(new Blob(out).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const b=new Uint8Array(c);let k=0;for(const a of out){b.set(a,k);k+=a.length}return b.buffer}catch(e){got-=c;if(n>=3)throw Error(u+' '+e.message);await new Promise(r=>setTimeout(r,500*2**n))}}}
// ahead of time, six at once, but never more than 45 MB waiting in memory
function pump(){while(open&&run<6&&held<(KL?16e6:45e6)&&Q.length){const u=Q.shift();if(P[u])continue;run++;const s=S[u];held+=s;const p=P[u]=load(u);p.ahead=s;p.catch(()=>{}).finally(()=>{run--;pump()})}}
const take=u=>{const p=P[u]??=load(u);if(p.ahead){held-=p.ahead;p.ahead=0;pump()}delete S[u];return p.then(b=>{delete P[u];return{ok:true,status:200,arrayBuffer:async()=>b,json:async()=>JSON.parse(new TextDecoder().decode(b)),blob:async()=>new Blob([b],{type:type(u)})}})};
// what is fetched later, during the game, may be packed as well
const spaet=async u=>{for(let n=0;;n++)try{const r=await raw(u);if(!r.ok)throw Error(u+' '+r.status);const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2),z=h[0]==31&&h[1]==139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;return{ok:true,status:200,arrayBuffer:async()=>z}}catch(e){if(n>2)throw e;await new Promise(q=>setTimeout(q,600*2**n))}};
export async function list(touch){if(tot){const g=$('#go');say('Der Speicher von deinem Handy hat nicht gereicht. Schließ andere Apps und Tabs und tippe dann auf Laden.');if(g){const t=g.textContent;g.textContent='Laden';g.hidden=false;await new Promise(r=>g.onclick=r);g.onclick=null;g.textContent=t;g.hidden=true;say('Lade')}}
 try{const r=await raw('data/groessen.json');if(r.ok){const j=await r.json();K=touch?j.klein:{};Q=(touch?j.touch:j.pc).map(([u,n])=>{S[u]=n;all+=n;return u})}}catch{}
 globalThis.fetch=(u,o)=>typeof u!='string'||o?raw(u,o):K[u]?piece(u):u in S?take(u):u.endsWith('.bin')?spaet(u):raw(u,o);pump()}
// textures that a tablet would shrink anyway come in the small size, all in one file
let pack=null;const piece=async u=>{const[o,n]=K[u],b=await(await(pack??=take('tex/klein.bin'))).arrayBuffer(),c=b.slice(o,o+n);return{ok:true,status:200,arrayBuffer:async()=>c,blob:async()=>new Blob([c],{type:type(u)})}};
export function done(){part('dl',1);for(const k in F)F[k]=1;draw();open=0;Q=[];pack=null;K={}}
// waits until the chip has really drawn what it was given
export async function chip(gl){const g=gl.getContext(),s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0),T0=now();g.flush();while(now()-T0<20000){const q=g.clientWaitSync(s,0,0);if(q==g.ALREADY_SIGNALED||q==g.CONDITION_SATISFIED||q==g.WAIT_FAILED)break;await new Promise(r=>setTimeout(r,4))}g.deleteSync(s)}
// All programs at once: the browser translates them side by side while the bar goes on, instead of one after the other in the first picture
export async function warm(gl,cam,scn,roots,k,a=0,b=1){const T0=now();let i=0;for(const r of roots){gl.compile(r,cam,scn);part(k,a+(b-a)*.15*++i/roots.length);await breathe()}
 const L=[...gl.info.programs],n=L.length;let left=L.filter(p=>!p.warm);const m=left.length||1;while(left.length&&now()-T0<90000){let c=0;left=left.filter(p=>{if(c>30||!p.isReady())return true;const t=now();p.getUniforms();p.warm=1;c+=now()-t;return false});part(k,a+(b-a)*(.15+.85*(1-left.length/m)));if(left.length)await new Promise(r=>setTimeout(r,8));await breathe()}return n}
// something went wrong for good: say so and offer another try, never a bar that stands still
export function broken(e){if(!open)return;open=0;console.error(e);say('Laden fehlgeschlagen. Prüfe das Netz und versuch es noch mal. ('+String(e?.message||e).slice(0,80)+')');const g=$('#go');if(g){g.textContent='Neu laden';g.hidden=false;g.onclick=()=>location.reload()}}
addEventListener('unhandledrejection',e=>broken(e.reason));addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message))broken(e.error||e.message)});
