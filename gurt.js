// Ammunition box, belt and feed cover of the minigun: shapes, the way they move while loading, the poses of the left hand on them.
import * as T from './three.module.min.js';import*as H from'./hand.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{const q=cl((x-a)/(b-a));return q*q*(3-2*q)};
// moments of the reload as shares of its length. Picture, jolts and sounds use the same names
export const PG={lat:.088,flg:.122,opn:.150,grb:.236,unh:.250,fre:.285,rel:.325,neu:.470,hk:.648,clk:.688,pin:.752,lay:.808,hke:.846,sht:.876,tr0:.892,tr1:.950};
export const TG=2.9; // seconds
const N=8,PI=.0122,CX=-.036,RA=.0345,ZR=-.110,T1=1.42,T0=-.45,HG=V(-.0330,.0462,-.110),FH=V(-.073,-.031,-.150),BAR=V(-.073,-.043,-.0405),OPEN=1.78; // rounds, pitch, arc of the feed, hinge, front hook, handle
const X0=-.110,X1=-.036,Y0=-.110,Y1=-.0185,Z0=-.150,Z1=-.070; // the box
// ---------- shapes: bevelled plates with wear on the edges, lathed rounds. auv = (wear, light) looked up in a small table
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.k=[];this.b=[];this.i=[];this.m=0;this.id=0;this.occ=null}
 v(p,n,w,a=1){const o=this.occ?this.occ(p,n):1;this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(.01+.98*cl(w),.01+.48*cl(a*o));this.k.push(this.m);this.b.push(this.id);return this.k.length-1}
 q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 // block with rounded edges; b bevel, s width of the worn strip beside it
 box(x0,x1,y0,y1,z0,z1,b=.0015,s=.004,w=.75,M=null){const lo=[x0,y0,z0],hi=[x1,y1,z1],P=(a,b_,c,A,B,C)=>{const q=[0,0,0];q[a]=A;q[b_]=B;q[c]=C;const v=V(...q);return M?v.applyMatrix4(M):v},D=a=>{const n=V();n.setComponent(Math.abs(a)-1,Math.sign(a));return M?n.transformDirection(M):n};
  for(let a=0;a<3;a++)for(const g of[-1,1]){const c=(a+1)%3,d=(a+2)%3,h=g>0?hi[a]:lo[a],n=D(g*(a+1)),R=[0,Math.min(s,(hi[c]-lo[c])*.4,(hi[d]-lo[d])*.4)].map((e,j)=>[[0,0],[1,0],[1,1],[0,1]].map(([i,k])=>this.v(P(a,c,d,h,i?hi[c]-b-e:lo[c]+b+e,k?hi[d]-b-e:lo[d]+b+e),n,j?0:w*.55)));this.q(...R[1]);for(let i=0;i<4;i++){const j=(i+1)%4;this.q(R[0][i],R[0][j],R[1][j],R[1][i])}}
  for(let a=0;a<3;a++){const c=(a+1)%3,d=(a+2)%3;for(const g of[-1,1])for(const f of[-1,1]){const hc=g>0?hi[c]:lo[c],hd=f>0?hi[d]:lo[d],nc=D(g*(c+1)),nd=D(f*(d+1)),e=[lo[a]+b,hi[a]-b].map(t=>[this.v(P(a,c,d,t,hc,hd-f*b),nc,w),this.v(P(a,c,d,t,hc-g*b*.29,hd-f*b*.29),nc.clone().add(nd).normalize(),w*1.25),this.v(P(a,c,d,t,hc-g*b,hd),nd,w)]);for(let j=0;j<2;j++)this.q(e[0][j],e[1][j],e[1][j+1],e[0][j+1])}}
  for(const g of[0,1])for(const f of[0,1])for(const h of[0,1]){const A=[g?hi[0]:lo[0],f?hi[1]:lo[1],h?hi[2]:lo[2]],s_=[g?1:-1,f?1:-1,h?1:-1],t=[0,1,2].map(a=>{const q=A.map((x,j)=>j==a?x:x-s_[j]*b),v=V(...q);return this.v(M?v.applyMatrix4(M):v,D(s_[a]*(a+1)),w*1.2)});this.i.push(...t)}}
 // turned part along an axis: profile [t, r, wear, light]; hard edge where two neighbours differ in direction
 lathe(L,o,ax,sg=16,M=null){const d=ax=='x'?0:ax=='y'?1:2,u=(d+1)%3,w=(d+2)%3;for(let j=0;j<L.length-1;j++){const A=L[j],B=L[j+1],dt=B[0]-A[0],dr=B[1]-A[1],l=Math.hypot(dt,dr)||1,s=this.k.length;if(M)this.m=M[j]??this.m;for(let i=0;i<=sg;i++){const a=i/sg*6.28319,c=Math.cos(a),e=Math.sin(a);for(const Q of[A,B]){const p=[...o],n=[0,0,0];p[d]+=Q[0];p[u]+=c*Q[1];p[w]+=e*Q[1];n[d]=-dr/l;n[u]=c*dt/l;n[w]=e*dt/l;const v=V(...n);if(dt<0)v.negate();this.v(V(...p),v,Q[2]??.1,Q[3]??1)}}for(let i=0;i<sg;i++)this.q(s+i*2,s+i*2+2,s+i*2+3,s+i*2+1)}}
 // sheet bent about an axis along z: angles t0..t1 on the feed arc, radius r0..r1
 sheet(t0,t1,r0,r1,z0,z1,n,w=.6){const pt=(t,r,z)=>V(CX-Math.cos(t)*r,Math.sin(t)*r,z),no=(t,g)=>V(-Math.cos(t)*g,Math.sin(t)*g,0),E=.0025;for(const[r,g]of[[r0,-1],[r1,1]]){const C=[z0,z0+E,z1-E,z1],R=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,e=i==0||i==n?w:0;R.push(C.map((z,j)=>this.v(pt(t,r,z),no(t,g),Math.max(e,j%3?0:w))))}for(let i=0;i<n;i++)for(let j=0;j<3;j++)this.q(R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1])}
  for(const[z,g]of[[z0,-1],[z1,1]]){let l=null;for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,e=[this.v(pt(t,r0,z),V(0,0,g),w),this.v(pt(t,r1,z),V(0,0,g),w)];if(l)this.q(l[0],e[0],e[1],l[1]);l=e}}for(const[t,g]of[[t0,-1],[t1,1]]){const q=V(Math.sin(t)*g,Math.cos(t)*g,0);this.q(this.v(pt(t,r0,z0),q,w),this.v(pt(t,r1,z0),q,w),this.v(pt(t,r1,z1),q,w),this.v(pt(t,r0,z1),q,w))}}
 done(){const g=new T.BufferGeometry,f=(a,s)=>new T.BufferAttribute(new Float32Array(a),s);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('auv',f(this.u,2));g.setAttribute('ao',f(this.k.map(()=>1),1));g.setAttribute('k',f(this.k,1));g.setAttribute('bi',f(this.b,1));g.setIndex(this.i);return g}}
// 8 paint, 0 phosphate, 3 bare steel, 1 polymer, 6 brass, 5 copper
const kasten=()=>{const g=new Geo;g.m=8;const yl=Y1-.0125; // where the lid begins
 g.occ=(p,n)=>(n.y>.5&&p.y<Y1-.002&&p.y>yl-.004?.35:1)*(p.y<yl&&p.y>yl-.004?.45:1)*(n.y<-.5?.6:1)*(.72+.28*cl((p.y-Y0)/.03));
 g.box(X0+.0015,X1-.0015,Y0,yl,Z0+.0015,Z1-.0015,.0045,.006);g.box(X0,X1,yl,Y1,Z0,Z1,.0022,.005,.85); // body, folded lid
 g.box(X0+.0008,X1-.0008,Y0+.002,Y0+.0075,Z0+.0008,Z1-.0008,.0016,.0015,.9); // rolled seam at the foot
 g.occ=null;const mx=(X0+X1)/2;
 // latch of the lid on the outer side: strap, wire bail
 g.m=0;g.box(X0-.0032,X0+.001,yl-.017,yl+.007,-.119,-.101,.0010,.002,.9);g.m=3;g.box(X0-.0052,X0-.0028,yl-.004,yl+.0095,-.1165,-.1035,.0008,.0012,.7);for(const z of[-.1195,-.1005])g.lathe([[-.0012,.0001],[-.0012,.0016,.6],[.0012,.0016,.6],[.0012,.0001]],[X0-.0022,yl-.012,z],'z',10);
 // hinge of the lid on the inner side, rivets
 g.m=0;g.lathe([[-.030,.0001],[-.030,.0022,.7],[.030,.0022,.7],[.030,.0001]],[X1-.0006,yl+.001,-.110],'z',10);g.m=3;for(const z of[-.142,-.078])for(const y of[yl-.006])g.lathe([[-.0004,.0026,.2,.5],[.0009,.0021,.6],[.0014,.0001,.8]],[X0+.0012,y,z],'x',10);
 // throat of the belt: a collar on the lid with a dark mouth
 const tx=CX-Math.cos(T0)*RA,w=.0090,z0=-.0825,z1=-.1375;g.m=0;for(const x of[tx-w-.0011,tx+w+.0011])g.box(x-.0011,x+.0011,Y1-.002,Y1+.0050,z1-.002,z0+.002,.0006,.001,.9);for(const z of[z0+.0011,z1-.0011])g.box(tx-w,tx+w,Y1-.002,Y1+.0050,z-.0011,z+.0011,.0006,.001,.9);g.m=4;{const n=V(0,1,0);g.q(...[[tx-w,z0],[tx+w,z0],[tx+w,z1],[tx-w,z1]].map(([x,z])=>g.v(V(x,Y1+.0006,z),n,0,.05)))}
 // carrying handle at the rear: two lugs, a bent bar with a grip sleeve
 g.m=0;for(const x of[X0+.0035,X1-.0035]){g.box(x-.0017,x+.0017,BAR.y-.0065,BAR.y+.0065,Z1-.003,BAR.z+.0055,.0008,.002,.9);g.m=3;g.lathe([[-.0030,.0001],[-.0030,.0030,.8],[.0030,.0030,.8],[.0030,.0001]],[x,BAR.y,BAR.z],'x',12);g.m=0;g.box(x-.0050,x+.0050,BAR.y-.0085,BAR.y+.0085,Z1-.0025,Z1+.0008,.0007,.002,.8)}
 g.m=3;g.lathe([[X0-mx+.004,.0032,.5],[X1-mx-.004,.0032,.5]],[mx,BAR.y,BAR.z],'x',14);g.m=1;const L=[[-.027,.0032,.2,.5],[-.0262,.0054,.8]];for(let i=0;i<9;i++){const t=-.024+i*.0058;L.push([t,.0056,.5],[t+.0014,.0056,.5],[t+.0017,.0050,.0,.5],[t+.0026,.0050,.0,.5],[t+.0029,.0056,.5])}L.push([.0262,.0054,.8],[.027,.0032,.2,.5]);g.lathe(L.filter((q,i)=>!i||q[0]>=L[i-1][0]-1e-6),[mx,BAR.y,BAR.z],'x',16);
 // hook at the front, catch at the rear: both reach under the arm of the weapon
 g.m=0;g.box(X1-.003,X1+.0075,-.0365,-.0300,Z0+.004,Z0+.016,.0010,.002,.9);g.box(X1-.003,X1+.0060,-.0500,-.0440,Z1-.020,Z1-.008,.0010,.002,.9);return g.done()};
// one round with its link, long axis z, bullet towards -z; piled up for the whole belt, the upper end first
const gurtG=()=>{const g=new Geo;for(let j=0;j<N;j++){g.id=N-1-j;const h=.0240;
 g.lathe([[h-.0004,.0001,.1,.75],[h-.0004,.0019,.1,.75],[h-.0001,.0020,.0,.12],[h-.0001,.0024,.0,.12],[h,.0025,.3,.9],[h,.0046,.35],[h-.0004,.0050,.5],[h-.0014,.0050,.5],[h-.0016,.0040,.0,.3],[h-.0025,.0040,.0,.3],[h-.0034,.0050,.3],[h-.0180,.0049,.15],[h-.0290,.0047,.15],[h-.0325,.0034,.25],[h-.0372,.0033,.2]],[0,0,0],'z',16,[3,3,6,6,6,6,6,6,6,6,6,6,6,6]);
 g.lathe([[h-.0372,.0030,.1,.6],[h-.0410,.00275,.1],[h-.0445,.0019,.1],[h-.0470,.0009,.2],[h-.0476,.0001,.2]],[0,0,0],'z',14,[5,5,5,5]);
 // open link: two loops here, one tongue over to the next round
 g.m=0;for(const z of[.0085,-.0035])g.lathe([[-.0028,.0050,.2,.5],[-.0028,.0056,.8],[.0028,.0056,.8],[.0028,.0050,.2,.5]],[0,0,z],'z',14);g.box(-.0011,.0011,.0035,PI-.0035,-.0020,.0070,.0004,.0012,.8);g.lathe([[-.0022,.0051,.2,.5],[-.0022,.0058,.8],[.0022,.0058,.8],[.0022,.0051,.2,.5]],[0,PI,.0025],'z',14)}return g.done()};
// what stays on the weapon: floor of the feed, hinge eyes, stop pawl, the hook for the box
const ladeG=()=>{const g=new Geo;g.m=0;g.occ=(p,n)=>.55;g.sheet(-.30,1.62,.0262,.0272,-.1365,-.0835,16,.3);g.occ=null;for(const[z,q]of[[-.0830,-1],[-.1370,1]])g.sheet(-.42,1.56,.0262,.0325,z-.0008,z+.0008,16,.9);g.m=3;for(const z of[-.0955,-.1215])g.sheet(-.22,1.50,.0272,.0282,z-.0016,z+.0016,16,.8);
 g.m=0;for(const z of[-.0815,-.1385])g.lathe([[-.0016,.0001],[-.0016,.0044,.8],[.0016,.0044,.8],[.0016,.0001]],[HG.x,HG.y,z],'z',14);g.m=3;g.lathe([[-.0315,.0001],[-.0315,.0019,.7],[.0315,.0019,.7],[.0315,.0001]],[HG.x,HG.y,HG.z],'z',12);
 g.m=0;g.box(-.0350,-.0165,-.0300,-.0215,Z0+.002,Z0+.012,.0010,.002,.8);g.box(-.0350,-.0165,-.0440,-.0380,Z1-.020,Z1-.008,.0010,.002,.8);return g.done()};
// the feed cover: bent sheet with ribs, rolled edge, knuckle, spring catch
const deckG=()=>{const g=new Geo;g.m=0;const a=.40,b=1.46;g.sheet(a,b,.0428,.0440,-.1385,-.0815,14,.8);for(const z of[-.0935,-.1100,-.1265])g.sheet(a+.10,b-.14,.0440,.0452,z-.0026,z+.0026,12,.75);g.sheet(a-.02,a+.055,.0420,.0456,-.1385,-.0815,2,.95);
 g.lathe([[-.0290,.0001],[-.0290,.0036,.8],[-.0095,.0036,.8],[-.0095,.0001]],[HG.x,HG.y,HG.z],'z',14);g.lathe([[.0095,.0001],[.0095,.0036,.8],[.0290,.0036,.8],[.0290,.0001]],[HG.x,HG.y,HG.z],'z',14);
 const M=new T.Matrix4().makeRotationZ(-.42).setPosition(CX-Math.cos(a)*.0448,Math.sin(a)*.0448,ZR);g.m=3;g.box(-.0045,.0012,-.0060,.0030,-.0085,.0085,.0010,.0018,.8,M);return g.done()};
// lower half: table (wear, light). upper half: the stencil
const tafel=()=>{const S=256,c=document.createElement('canvas');c.width=S;c.height=S/2;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,S,S);x.fillStyle='#fff';x.textAlign='center';x.font='bold 27px "Arial Narrow",Arial,sans-serif';x.fillText('30 PATRONEN',128,30);x.fillText('7,62 x 51',128,60);x.font='bold 21px "Arial Narrow",Arial,sans-serif';x.fillText('GEGURTET',128,86);x.fillText('LOS 14 / 83',128,113);x.globalCompositeOperation='destination-out';for(const u of[64,128,192])x.clearRect(u-1,0,2,S);
 const q=x.getImageData(0,0,S,S/2).data,o=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4;if(j<S/2){o[k]=o[k+1]=Math.round(j/(S/2-1)*255);o[k+2]=Math.round(i/(S-1)*255)}else{const m=q[((S-1-j)*S+i)*4];o[k]=o[k+1]=o[k+2]=m}o[k+3]=255}c.width=c.height=1;const t=new T.DataTexture(o,S,S);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t};
// ---------- everything that moves
export class Gurt{
 constructor(me){this.me=me;const P=me.P,tG={value:tafel()},src=P.mbox.m,Q=this.Q=Array.from({length:N},()=>new T.Matrix4),set=(n,geo,def)=>{const o=P[n]?.m,m=o||new T.Mesh,q=src.material;m.geometry=geo;m.material=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader,side:T.DoubleSide,defines:{SG:1,KA:1,...def},uniforms:{...q.uniforms,uOff:{value:V()},tG,...(def?{uQ:{value:Q}}:{})}});m.frustumCulled=false;m.layers.set(2);m.renderOrder=-5;m.matrixAutoUpdate=false;if(!o)me.root.add(m);P[n]={m,u:m.material.uniforms}};
  const g=gurtG();this.per=g.index.count/N;this.box=kasten();set('mbox',this.box);set('belt',g,{BE:N});set('lade',ladeG());set('deck',deckG());
  {const G=P.sgun.m.geometry,I=G.index.array,p=G.attributes.position.array,k=G.attributes.k.array,st=i=>{const x=p[i*3],z=p[i*3+2];return Math.abs(k[i]-3)<.1&&x<-.03&&z<-.0815&&z>-.1385&&Math.abs(Math.hypot(x-CX,p[i*3+1])-.0425)<.0022};const ck=i=>{const z=p[i*3+2],q=Math.hypot(p[i*3]-CX,p[i*3+1]);return k[i]<.5&&p[i*3]<-.0355&&(z<-.0815&&z>-.0856||z<-.1344&&z>-.1385)&&q>.0265&&q<.0435};let h=0;for(let i=0;i<I.length;i+=3)if(ck(I[i])&&ck(I[i+1])&&ck(I[i+2])||st(I[i])&&st(I[i+1])&&st(I[i+2])){I[i]=I[i+1]=I[i+2]=0;h++}this.cut=h} // the old chute hid the belt behind its cheeks and three rods
  this.X=Array.from({length:N},()=>V());this.O=this.X.map(()=>V());this.S=this.X.map(()=>V());this.mb=new T.Matrix4;this.mo=new T.Matrix4;this.mc=new T.Matrix4;this.md=new T.Matrix4;this.m1=new T.Matrix4;this.m2=new T.Matrix4;this.mr=new T.Matrix4;this.v=[V(),V(),V(),V(),V()];this.q=new T.Quaternion;this.sw={x:0,v:0};this.jt={x:0,v:0};this.ph=0;this.st=0;this.acc=0;this.lr=-1;this.hv=V();this.hp=V();this.rn=[.3,-.2,.5,-.6,.1,.4,-.4,.2]}
 // place of a round s metres below the upper end, on the arc and straight down into the box
 slot(s,o){const t=T1-s/RA;if(t>=T0)return o.set(CX-Math.cos(t)*RA,Math.sin(t)*RA,ZR);const d=(T0-t)*RA;return o.set(CX-Math.cos(T0)*RA-Math.sin(T0)*d,Math.sin(T0)*RA-Math.cos(T0)*d,ZR)}
 about(m,c,ax,a){const r=this.m1;ax?r.makeRotationZ(a):r.makeRotationX(a);return m.makeTranslation(c.x,c.y,c.z).multiply(r).multiply(this.m2.makeTranslation(-c.x,-c.y,-c.z))}
 // opening angle of the cover, tilt of the box about its front hook
 deck(r){if(r<PG.lat||r>PG.sht+.05)return 0;if(r<PG.flg)return .60*Math.pow(cl((r-PG.lat)/(PG.flg-PG.lat)),1.7);if(r<PG.hke){const x=(r-PG.flg)/(PG.opn-PG.flg);return x<1?.60+(OPEN-.60)*(x+x*(1-x)*.35):OPEN-.16*Math.exp(-(x-1)*1.5)*Math.abs(Math.sin((x-1)*3))}const x=(r-PG.hke)/(PG.sht-PG.hke);return x<1?OPEN*(1-Math.pow(x,1.9)):.05*Math.exp(-(x-1)*3)*Math.abs(Math.sin((x-1)*6))}
 tilt(r){return r<PG.neu?.30*Math.pow(cl((r-PG.unh)/(PG.fre-PG.unh)),1.6):.27*(1-Math.pow(cl((r-PG.hk)/(PG.clk-PG.hk)),1.7))}
 // palm by directions like Arm.place, which mirrors the axes of a left hand once too often: here the frame stays right-handed
 place(A,f,p,at,ref,a,sp){const z=V(...f).normalize(),y=V(...p);y.addScaledVector(z,-y.dot(z)).normalize();const x=y.clone().cross(z),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z,y.clone().negate())),r=V(A.S*ref[0],ref[2],-ref[1]).applyQuaternion(q);return{p:V(...at).sub(r),q,L:A.fingers(a,sp)}}
 // poses of the left hand: k keys for hand.js reach, plus the stretches where the hand is carried by the part it holds
 poses(A){const PL=(f,p,at,ref,a,sp)=>this.place(A,f,p,at,ref,a,sp),mv=H.move,n=A.n0,F=(a,s)=>A.fingers(a,s),xf=(m,p)=>{const o=H.copy(p);o.p.applyMatrix4(m);o.q.premultiply(new T.Quaternion().setFromRotationMatrix(m));return o};this.xf=xf;
  const half={ix:[.35,.5,.3],md:[.4,.55,.35],rg:[.45,.6,.35],pk:[.5,.6,.35],th:[[.15,-.10,.30],.2,.15]},flat={ix:[.10,.18,.12],md:[.08,.18,.12],rg:[.10,.20,.14],pk:[.14,.24,.16],th:[[.10,-.20,.10],.12,.08]};
  const grip={ix:[.62,1.42,.85],md:[.66,1.45,.88],rg:[.70,1.45,.88],pk:[.85,1.35,.80],th:[[.30,-.02,.42],.35,.30]},wide={ix:[.25,.62,.35],md:[.26,.62,.35],rg:[.30,.65,.38],pk:[.38,.65,.40],th:[[.05,-.25,.25],.15,.10]},pc={ix:[.66,.70,.40],md:[.72,.74,.42],rg:[.85,.95,.5],pk:[.95,1.0,.5],th:[[.42,.18,.62],.32,.34]},pco={ix:[.40,.45,.25],md:[.46,.5,.3],rg:[.75,.8,.45],pk:[.85,.9,.45],th:[[.20,.02,.45],.12,.10]},scoop={ix:[.28,.42,.30],md:[.30,.44,.30],rg:[.42,.55,.35],pk:[.55,.65,.40],th:[[.10,-.25,.20],.15,.10]},hook={ix:[.75,.95,.55],md:[.78,.95,.55],rg:[.85,1.0,.55],pk:[.95,1.05,.55],th:[[.10,-.15,.25],.2,.15]};
  // where thumb and two fingers meet, in the axes of place()
  const pinch=a=>{const o={p:V(),q:new T.Quaternion,L:F(a)};const I=A.I;A.I=null;A.solve(o,V(0,.3,0));const t=f=>A.C[f][3].clone().applyMatrix4(A.B[3+f*3]),c=t(1).add(t(2)).multiplyScalar(.5).add(t(0)).multiplyScalar(.5);A.I=I;return[A.S*c.x,-c.z,c.y]},tips=(a,y)=>{const o={p:V(),q:new T.Quaternion,L:F(a)};const I=A.I;A.I=null;A.solve(o,V(0,.3,0));const c=A.C[1][3].clone().applyMatrix4(A.B[6]).add(A.C[2][3].clone().applyMatrix4(A.B[9])).multiplyScalar(.5);A.I=I;return[A.S*c.x,-c.z+y,c.y]};
  const box=PL([-.30,-.52,.80],[.05,-.80,-.55],[-.078,BAR.y,BAR.z],[-.004,.0205,-.050],grip,{pk:.10,rg:.04}),boxO={...box,L:F(wide)};
  const lid=PL([-.90,-.36,.26],[.30,.80,.05],[CX-Math.cos(.40)*.0465,Math.sin(.40)*.0465-.004,-.118],tips(scoop,.008),scoop),edge=PL([-.80,-.10,.60],[.42,-.90,.10],[HG.x+.012,HG.y+.052,-.106],tips(hook,.006),hook);
  const slap=PL([-.55,-.42,.72],[.66,-.75,.05],[CX-Math.cos(.98)*.0452,Math.sin(.98)*.0452,-.112],[-.004,.0165,-.045],flat);
  const rc=pinch(pc),gr=(at,f=[-.62,-.40,.62],p=[.62,-.70,.20])=>PL(f,p,at,rc,pc),e0=this.end=V(-.1165,-.0335,-.110),pin=gr([e0.x,e0.y,e0.z],[-.60,-.42,.62],[.80,-.45,.30]),s7=this.slot(0,V()),s6=this.slot(PI*.6,V()),ov=gr([s6.x-.014,s6.y+.022,ZR]),lay=gr([s6.x-.002,s6.y+.003,ZR]);
  const f0=xf(this.about(new T.Matrix4,FH,0,.30),box),f1=xf(this.about(new T.Matrix4,FH,0,.27),box),d1=xf(this.about(new T.Matrix4,HG,1,-.60),lid),h1=xf(this.about(new T.Matrix4,HG,1,-OPEN),PL([-.80,-.10,.60],[.42,-.90,.10],[0,0,0],tips(hook,.006),hook));
  // the hook grips the free edge of the open cover from its far side
  const ed=V(CX-Math.cos(.42)*.0448,Math.sin(.42)*.0448,-.106).applyMatrix4(this.about(new T.Matrix4,HG,1,-OPEN)),hk=PL([-.72,-.42,.55],[.55,-.80,.10],[ed.x+.004,ed.y-.006,ed.z],tips(hook,-.006),hook),iv=this.about(new T.Matrix4,HG,1,-OPEN).clone().invert();
  this.K={box,lid,slap,pin,lay,hkl:xf(iv,hk),grab:rc};const cam=o=>(o.cam=1,o),belly=cam(PL([-.50,-.62,.60],[.10,-.75,-.60],[-.155,-.420,-.230],[-.004,.020,-.050],half));
  const p=PG,w1=xf(this.about(new T.Matrix4,HG,1,-this.deck((p.hke+p.sht)*.5)),this.K.hkl);this.wm=(p.hke+p.sht)*.5;
  this.k=[[0,n,1],[.040,mv({...n,L:F(half)},[-.030,-.020,.030])],[p.lat-.014,mv(lid,[-.016,-.014,.004])],[p.lat,lid,1],[p.flg,d1],[p.flg+.028,mv({...lid,L:F(half)},[-.034,.030,.034],[.15,.10,-.10])],[p.grb-.022,mv(boxO,[-.010,.020,.030])],[p.grb,box,1,1],[p.unh,box,1],[p.fre,f0],[p.rel,mv(f0,[-.034,-.070,.034],[.22,.05,.16])],[p.rel+.022,mv({...f0,L:F(wide)},[-.052,-.100,.044],[.25,.06,.2])],[.430,belly],[p.neu,cam(mv(belly,[0,-.02,.0]))],[.560,mv(box,[-.050,-.110,.050],[.10,.05,.14])],[.615,mv(f1,[-.012,-.030,.022],[.04,0,.05])],[p.hk,f1],[p.clk,box,1],[p.clk+.016,mv(boxO,[-.006,.012,.012])],[p.pin-.020,mv({...pin,L:F(pco)},[-.020,.010,.012])],[p.pin,pin,1,1],[p.lay-.022,ov],[p.lay,lay,1],[p.lay+.016,mv({...lay,L:F(pco)},[-.012,.022,.012])],[p.hke,hk],[this.wm,w1],[p.sht,slap,1],[p.sht+.018,mv(slap,[-.002,.003,0]),1],[.938,mv({...H.mix(H.copy(n),slap,n,.55),L:F(half)},[-.050,.004,.020])],[.985,n,1,1],[1,n,1]];return this.k}
 // the hand while it is led by a part
 lead(r){const p=PG,K=this.K,m=this.mr;if(r>=p.lat&&r<p.flg)return this.xf(this.about(m,HG,1,-this.deck(r)),K.lid);if(r>=p.unh&&r<p.fre||r>=p.hk&&r<p.clk)return this.xf(this.about(m,FH,0,this.tilt(r)),K.box);if(r>=p.hke&&r<this.wm)return this.xf(this.about(m,HG,1,-this.deck(r)),K.hkl);return null}
 // elbow in front of the body: beside the hip for the box, out to the side for the cover, so that the sleeve stays out of the view
 elbow(r,o){const k=ss(.03,.08,r)*(1-ss(.17,.23,r))+ss(.69,.74,r)*(1-ss(.92,.98,r));return o.set(-.26-.16*k,-.45+.04*k,-.02-.25*k)}
 // short turn of the barrels after the cover is shut: pulls the first round in
 turn(r){const p=PG;return r>p.tr0&&r<p.tr1?.42*Math.sin(3.1416*(r-p.tr0)/(p.tr1-p.tr0)):0}
 kick(v){this.jt.v+=v}
 // r share of the reload or -1, L pose of the left hand (weapon space), M weapon in the camera, I its inverse, qi turns camera directions into the weapon
 step({r,dt,L,M,I,qi,belt,mag,fire}){const me=this.me,P=me.P,p=PG,mb=this.mb,[a,b,c,d,e]=this.v;let q=r;if(r<0&&me.want!=me.w&&this.lr>=0)q=this.lr;else this.lr=r; // put away in the middle of it: the parts stay as they are
  // --- cover
  P.deck.m.matrix.copy(this.about(this.md,HG,1,-this.deck(q)));
  // --- box
  const held=()=>{mb.compose(L.p,L.q,me.Q.one);this.m1.compose(this.K.box.p,this.K.box.q,me.Q.one).invert();return mb.multiply(this.m1)},vis=q<0||q<p.rel+.14||q>=p.neu;
  {const u=(q-p.neu)/(p.hk-p.neu),g=q>p.rel&&q<p.hk&&q>=p.neu?-.34*(1-ss(.60,.98,u)):q>=p.fre&&q<p.rel?-.22*ss(p.fre,p.rel,q):0;a.copy(L.p);if(dt>1e-4){b.copy(a).sub(this.hp).divideScalar(dt).clampLength(0,3);if(q>p.neu&&q<p.hk){c.copy(b).sub(this.hv);this.sw.v+=Math.max(-1.2,Math.min(1.2,(c.y*.9-c.z*.6)*3))}this.hv.copy(b)}this.hp.copy(a);H.osc(this.sw,g,q>.62?26:12,q>.62?.8:.22,dt)}
  if(q<p.unh)mb.identity();else if(q<p.fre||q>=p.hk&&q<p.clk)this.about(mb,FH,0,this.tilt(q));else if(q>=p.clk)mb.identity();
  else if(q<p.rel||q>=p.neu){held();mb.multiply(this.about(this.mr,BAR,0,this.sw.x*(q<p.hk&&q>p.neu?1-ss(p.hk-.03,p.hk,q):1)));this.fl=0}
  else{ // let go: it falls as any other thing does
   if(!this.fl){this.fl=1;this.mc.multiplyMatrices(M,mb);this.fv=V().copy(this.hv).applyMatrix4(this.m1.extractRotation(M)).clampLength(0,1.2);this.fv.y-=.55;this.fv.z-=.25;this.ft=0}
   this.ft+=dt;const t=this.ft;a.set(-.073,-.066,-.110).applyMatrix4(this.mc);b.copy(a).addScaledVector(this.fv,t);b.y-=4.9*t*t;this.m1.makeRotationFromEuler(this.eu??=new T.Euler);this.eu.set(-3.4*t,.9*t,2.2*t);this.m1.makeRotationFromEuler(this.eu);mb.makeTranslation(b.x,b.y,b.z).multiply(this.m1).multiply(this.m2.makeTranslation(-a.x,-a.y,-a.z)).multiply(this.mc).premultiply(I)}
  P.mbox.m.visible=vis;P.mbox.m.matrix.copy(mb);
  // --- belt
  const X=this.X,O=this.O,S=this.S,rope=q>=p.unh&&q<p.lay,show=q>=p.neu||(belt&&q<p.neu&&vis);P.belt.m.visible=show;P.belt.m.geometry.setDrawRange(0,q>=p.neu?Infinity:this.per*Math.min(N,mag??N));H.osc(this.jt,0,34,.16,dt);
  if(fire>0){this.ph+=dt*20;this.jt.v+=(Math.random()-.5)*.35}else if(q>p.tr0&&q<p.tr1)this.ph=ss(p.tr0,p.tr1,q);else if(this.ph%1)this.ph=Math.min(Math.ceil(this.ph),this.ph+dt*6);this.ph%=1;if(q>=p.neu&&q<p.tr0)this.ph=0;
  if(show){for(let i=0;i<N;i++){const s=(N-1-i-this.ph)*PI;this.slot(s,S[i]);const w=Math.sin(3.1416*cl(s/(PI*6)));S[i].x-=this.jt.x*.010*w;S[i].y+=this.jt.x*.004*w*this.rn[i]}
   if(!rope||dt<1e-5)for(let i=0;i<N;i++){X[i].copy(S[i]).applyMatrix4(M);O[i].copy(X[i]);if(!i)this.mo.multiplyMatrices(M,mb)}
   else{const mc=this.m2.multiplyMatrices(M,mb),nb=q>=p.neu&&this.lq<p.neu||this.lq==null;if(nb)for(let i=0;i<N;i++){const s=(i-2)*PI;if(i<3)a.copy(S[i]);else a.set(Math.max(X0-.007,-.067-s),s<.045?Y1+.007:Y1+.007-(s-.045),ZR);X[i].copy(a).applyMatrix4(mc);O[i].copy(X[i])}
    this.acc=Math.min(.05,this.acc+dt);this.m1.copy(this.mo).invert().premultiply(mc);for(let i=2;i<N;i++){a.copy(X[i]).applyMatrix4(this.m1);b.copy(a).sub(X[i]).multiplyScalar(nb?0:.72);X[i].add(b);O[i].add(b)}this.mo.copy(mc);const h=1/120,ic=this.mr.copy(mc).invert(),hand=q>=p.pin?ss(p.pin,p.pin+.018,q):0,la=ss(p.lay-.030,p.lay,q);if(hand>0){const g=this.K.grab,A=me.A.left2;b.set(A.S*g[0],g[2],-g[1]).applyQuaternion(L.q).add(L.p).applyMatrix4(M)}
    while(this.acc>=h){this.acc-=h;for(let i=2;i<N;i++){a.copy(X[i]);c.copy(X[i]).sub(O[i]).multiplyScalar(.965);X[i].add(c);X[i].y-=9.81*h*h;O[i].copy(a)}
     for(let k=0;k<10;k++){for(let i=0;i<2;i++)X[i].copy(S[i]).applyMatrix4(mc);if(hand>0)X[N-1].lerp(b,hand);for(let i=1;i<N;i++){c.copy(X[i]).sub(X[i-1]);const l=c.length()||1e-6,f=(l-PI)/l;if(i<2)continue;const w0=i==2?0:.5,w1=i==N-1&&hand>.99?0:1-w0;X[i].addScaledVector(c,-f*(w1||0));if(w0)X[i-1].addScaledVector(c,f*(w1?w0:1))}
      for(let i=2;i<N;i++){c.copy(X[i]).sub(X[i-2]);const l=c.length()||1e-6;if(l<PI*1.45){const f=(PI*1.45-l)/l*.5;X[i].addScaledVector(c,f);if(i>3)X[i-2].addScaledVector(c,-f)}}
      for(let i=3;i<N;i++){a.copy(X[i]).applyMatrix4(ic);const g=.0062,x0=X0-g,x1=X1+g,y1=Y1+g;if(a.x>x0&&a.x<x1&&a.y<y1&&a.y>Y0-g){if(y1-a.y<a.x-x0)a.y=y1;else a.x=x0}a.z+=(ZR-a.z)*.35;if(hand<=0)a.x=Math.min(a.x,-.069-(i-2)*.0055);X[i].copy(a.applyMatrix4(mc))}}}
    if(la>0)for(let i=2;i<N;i++){a.copy(S[i]).applyMatrix4(M);X[i].lerp(a,la)}
    for(let i=0;i<2;i++)X[i].copy(S[i]).applyMatrix4(mc)}
   // each round lies across the belt, its long side along the box
   for(let i=0;i<N;i++)S[i].copy(X[i]).applyMatrix4(I);d.set(0,0,1).transformDirection(mb);for(let i=0;i<N;i++){a.copy(S[Math.min(N-1,i+1)]).sub(S[Math.max(0,i-1)]);a.addScaledVector(d,-a.dot(d)).normalize();b.crossVectors(a,d);this.Q[i].makeBasis(b,a,d).setPosition(S[i])}}
  this.lq=q}
 // an empty box for the floor of the world
 leer(){const q=this.me.P.mbox.m.material,m=new T.Mesh(this.box.clone().translate(-(X0+X1)/2,-(Y0+Y1)/2,-(Z0+Z1)/2),new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader,side:T.DoubleSide,defines:{...q.defines,WORLD:1},uniforms:{...q.uniforms,uHands:{value:1},uFlash:{value:0},uLa:{value:0}}}));m.layers.set(1);return m}
}
