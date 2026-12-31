// Elsner's room behind the bricked up door in the narrow hall. Opened with the key from the table at tank 414.
import * as T from './three.module.min.js';
// ===== HIER WEITERSCHREIBEN =====================================================================================
// notiz:  was auf dem Schreibtisch liegt
// kassette.inhalt: null = noch verschlossen, dann kommt nur der Satz bei "zu". Steht hier ein Text, geht sie auf und zeigt ihn als Blatt.
// wand:   die Zettel an der Pinnwand, der letzte Platz ist noch leer
export const GEHEIM={
 notiz:`Wer das hier liest, hat den Schlüssel von Papas Tisch. Dann hast du auch gesehen, was unten steht.\n\nIch hab alles gesammelt. Namen, Daten, wer unterschrieben hat.\n\nDas Wichtigste liegt in der Kassette. Die Nummer steht nirgends. Nicht mal hier.\n\nJ. E.`,
 kassette:{inhalt:null,zu:'Eine Stahlkassette mit Zahlenschloss. Da rutscht was drin hin und her. Ohne Nummer krieg ich die nicht auf.'},
 wand:['Station 4\n1987','Reihe C','Dr. Winter','Hanna','Serum 9\nspricht!','Kessler','414','Papa','']};
// ================================================================================================================
const RM=[25.9,3.4,30.3,7.4],H=2.5,TUER=[4.75,5.65],TH=2.06,LP=[29.86,5.95,1.36],ID=2000,V=(...a)=>new T.Vector3(...a);
export function geheimData(D){D.rm.s=[...RM,0,H];D.ops.push({n:'GH',ax:'x',at:[25.6,25.9],r:TUER,h:TH});
 const i=D.col.findIndex(c=>c[0]==25.6&&c[1]==-.2&&c[2]==25.8&&c[3]==16.3),c=D.col[i];D.col.splice(i,1,[c[0],c[1],25.9,TUER[0],c[4],c[5],1],[c[0],TUER[1],25.9,c[3],c[4],c[5],1],[c[0],TUER[0],25.9,TUER[1],TH,c[5],1]);
 const[a,b,e,f]=RM;D.col.push([a-.2,b-.2,e+.2,b,0,3,1],[a-.2,f,e+.2,f+.2,0,3,1],[e,b-.2,e+.2,f+.2,0,3,1],...MOEBEL.flatMap(m=>m.col||[]).map(q=>[...q,0]));D.floors.push([25.55,b,e,f,0,0]);
 D.lamps.push({p:[LP[0],LP[1],LP[2]],f:9,geh:1});D.avg.s=[.0004,.02];D.dyn.push({id:ID,kind:'door',mass:120,yaw:Math.PI/2,c:[25.66,5.2,1.03],h:[.44,.04,1.02],hinge:[25.66,TUER[0]+.012],w:.876,h2:2.04,lock:'geheim',n:'GH'})}
// a hole in the finished wall: every triangle that reaches into the opening is cut along its edges, the rest keeps its light and its picture
const LOCH=[25.5,.004,-TUER[1],25.98,TH,-TUER[0]];
export function stanz(g,b){if(b.room!='K'||b.dyn!=null||b.k=='G')return;const p=g.attributes.position,s=b.o[3]/65535,A=p.array,ix=g.index.array,w=(i,k)=>b.o[k]+A[i*4+k]*s;if(b.o[0]+b.o[3]<LOCH[0]||b.o[2]>LOCH[5]||b.o[2]+b.o[3]<LOCH[2])return;
 const keep=[],add=[],at=Object.entries(g.attributes),n0=p.count;let hit=0;
 for(let t=0;t<ix.length;t+=3){const T3=[ix[t],ix[t+1],ix[t+2]],P=T3.map(i=>[w(i,0),w(i,1),w(i,2)]);let o=0;for(let k=0;k<3;k++)if(Math.max(P[0][k],P[1][k],P[2][k])<=LOCH[k]+1e-4||Math.min(P[0][k],P[1][k],P[2][k])>=LOCH[k+3]-1e-4)o=1;if(o){keep.push(...T3);continue}hit=1;
  let poly=[[1,0,0],[0,1,0],[0,0,1]];const pt=(q,k)=>q[0]*P[0][k]+q[1]*P[1][k]+q[2]*P[2][k],emit=q=>{for(let i=1;i+1<q.length;i++)add.push([T3,q[0],q[i],q[i+1]])};
  for(let k=0;k<3&&poly.length;k++)for(const[lim,sg]of[[LOCH[k],1],[LOCH[k+3],-1]]){const inn=[],ou=[];for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length],da=sg*(pt(a,k)-lim),dc=sg*(pt(c,k)-lim);(da>=0?inn:ou).push(a);if(da>=0!=dc>=0){const u=da/(da-dc),m=a.map((v,j)=>v+(c[j]-v)*u);inn.push(m);ou.push(m)}}if(ou.length>2)emit(ou);poly=inn;if(poly.length<3)break}}
 if(!hit)return;const N=n0+add.length*3,I=N>65535?new Uint32Array(keep.length+add.length*3):new Uint16Array(keep.length+add.length*3);I.set(keep);for(let i=0;i<add.length*3;i++)I[keep.length+i]=n0+i;
 for(const[k,a]of at){const z=a.itemSize,B=new a.array.constructor(N*z),fl=a.array instanceof Float32Array;B.set(a.array.subarray(0,n0*z));let o=n0*z;for(const[T3,...q]of add)for(const u of q)for(let j=0;j<z;j++){const v=u[0]*a.array[T3[0]*z+j]+u[1]*a.array[T3[1]*z+j]+u[2]*a.array[T3[2]*z+j];B[o++]=fl?v:Math.round(v)}g.setAttribute(k,new T.BufferAttribute(B,z,a.normalized))}
 g.setIndex(new T.BufferAttribute(I,1))}
// what stands in there comes from the other rooms: [room, box there [x0,y0,z0,x1,y1,z1], quarter turns, where its middle goes [x,y], lowered by]
const MOEBEL=[
 {r:'N',b:[6.05,8.5,-.02,7.15,10.7,.795],to:[29.75,5.4],col:[[29.27,4.4,30.22,6.4,0,.79]]},   // desk
 {r:'N',b:[6.15,9.4,.78,6.62,10.08,.84],to:[29.62,5.05]},                                     // binder
 {r:'N',b:[6.55,10.0,.785,6.9,10.56,1.52],to:[29.93,6.1]},                                     // lamp
 {r:'N',b:[5.2,9.4,-.02,6.0,10.16,1.04],to:[28.75,5.5],col:[[28.45,5.2,29.0,5.8,0,.95]]},       // chair
 {r:'N',b:[5.05,12.4,-.02,6.15,13,2],to:[26.9,7.12],col:[[26.35,6.88,27.42,7.4,0,1.95]]},      // shelves with boxes and microscope
 {r:'P',b:[-3.6,6.25,.45,-2.6,8.32,.75],to:[27.35,3.95],q:1,dn:.505,col:[[26.35,3.45,28.35,4.42,0,.17]]}, // mattress on the floor
 {r:'P',b:[-1.0,7.7,-.02,-.3,8.4,.7],to:[28.75,3.78],q:2,col:[[28.46,3.45,29.04,4.08,0,.62]]},  // nightstand
 {r:'G',b:[-1.75,2.1,.42,-1.1,2.76,1.32],to:[29.95,3.78],dn:.44,col:[[29.66,3.45,30.28,4.1,0,.83]]}, // boxes
 {r:'G',b:[-4.2,.36,-.02,-3.3,.9,.4],to:[28.2,7.08],col:[[27.75,6.82,28.65,7.38,0,.35]]}];     // crate
const OCC=[[29.27,.74,-6.4,30.22,.79,-4.4],[26.35,0,-7.4,27.42,1.95,-6.88],[28.46,0,-4.08,29.04,.62,-3.45],[29.66,0,-4.1,30.28,.83,-3.45],[28.5,.42,-5.75,28.98,.5,-5.25],[27.75,0,-7.38,28.65,.35,-6.82]];
// light of the desk lamp at a point: straight from the shade, thrown back by the desk, and a little from everywhere
const L0=V(LP[0],LP[2],-LP[1]),L1=V(29.72,.84,-5.6),frei=(p,q)=>{const d=q.clone().sub(p);for(const o of OCC){let a=.02,b=.97;for(const[k,i]of[['x',0],['y',1],['z',2]]){if(Math.abs(d[k])<1e-6){if(p[k]<o[i]||p[k]>o[i+3]){a=2;break}continue}let u=(o[i]-p[k])/d[k],v=(o[i+3]-p[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}if(a<b)return 0}return 1};
const licht=(p,n)=>{const q=p.clone().addScaledVector(n,.012),l=(S,k,f)=>{const d=S.clone().sub(q),r2=d.lengthSq(),r=Math.sqrt(r2);d.divideScalar(r);const c=f?Math.min(1,Math.max(0,(d.y+.10)/.40)):Math.max(0,-d.y)*.9+.1;return k*Math.max(0,d.dot(n))*c/(r2+.03)};
 const dir=l(L0,.30,1),e=Math.min(1,.45+1.1*Math.min(p.x-RM[0],RM[2]-p.x,RM[3]+p.z,-p.z-RM[1],p.y+.12,H-p.y+.1));return(dir>.0005?dir*frei(q,L0):0)+l(L1,.085,0)+.0065*Math.max(.35,e)*(1.1-.3*n.y)};
const farbe=(g)=>{const p=g.attributes.position,n=g.attributes.normal,c=new Uint8Array(p.count*4),l=c.slice(),P=V(),N=V();for(let i=0;i<p.count;i++){P.fromBufferAttribute(p,i);N.fromBufferAttribute(n,i).normalize();const e=Math.min(255,Math.sqrt(licht(P,N)/6)*255);c.set([14,14,15,255],i*4);l.set([e,e,e,255],i*4)}g.setAttribute('acol',new T.BufferAttribute(c,4,true));g.setAttribute('alam',new T.BufferAttribute(l,4,true));return g};
export async function geheimBau({D,mat,ROOMG,buf,DY}){const R=ROOMG.s,B=buf();
 const hin=(g,m,dir=R)=>{g.computeBoundingSphere();const o=new T.Mesh(g,m),s=g.boundingSphere;o.wc=[s.center.x,s.center.y,s.center.z,s.radius,0];o.matrixAutoUpdate=false;o.userData={geheim:1};dir.add(o);return o};
 // a wall as a fine net, so that the light has somewhere to lie. o: corner, u and v: edges, seen from the side u x v points to
 const netz=(L)=>{const p=[],n=[],t=[],I=[];for(const[o,u,v]of L){const O=V(...o),U=V(...u),W=V(...v),N=U.clone().cross(W).normalize(),a=U.length(),b=W.length(),x=Math.max(1,Math.ceil(a/.14)),y=Math.max(1,Math.ceil(b/.14)),k=p.length/3,s=o[0]*.7+o[2];for(let j=0;j<=y;j++)for(let i=0;i<=x;i++){const q=O.clone().addScaledVector(U,i/x).addScaledVector(W,j/y);p.push(q.x,q.y,q.z);n.push(N.x,N.y,N.z);t.push(s+a*i/x,o[1]+b*j/y)}for(let j=0;j<y;j++)for(let i=0;i<x;i++){const c=k+j*(x+1)+i,d=c+x+1;I.push(c,c+1,d,d,c+1,d+1)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('auv',new T.Float32BufferAttribute(t,2));g.setIndex(I);return farbe(g)};
 const[a,b,c,d]=RM,[e,f]=TUER,X=25.6;
 hin(netz([[[c,0,-b],[a-c,0,0],[0,H,0]],[[a,0,-d],[c-a,0,0],[0,H,0]],[[c,0,-d],[0,0,d-b],[0,H,0]],[[a,0,-b],[0,0,b-e],[0,H,0]],[[a,0,-f],[0,0,f-d],[0,H,0]],[[a,TH,-e],[0,0,e-f],[0,H-TH,0]]]),await mat('fbrick','V','s',true));
 hin(netz([[[a,0,-b],[c-a,0,0],[0,0,b-d]],[[X,.002,-e],[a-X,0,0],[0,0,e-f]]]),await mat('concrete','V','s',true));
 hin(netz([[[a,H,-d],[c-a,0,0],[0,0,d-b]],[[X,0,-f],[a-X,0,0],[0,TH,0]],[[a,0,-e],[X-a,0,0],[0,TH,0]],[[X,TH,-f],[a-X,0,0],[0,0,f-e]]]),await mat('slab','V','s',true));
 // furniture
 for(const m of MOEBEL){const[x0,y0,z0,x1,y1,z1]=m.b,mx=(x0+x1)/2,my=(y0+y1)/2;for(const q of D.batches){if(q.room!=m.r||q.k!='V'||!/^m_|mattress/.test(q.mat))continue;const s=q.o[3]/65535,p=new Uint16Array(B,q.p,q.n*4),nr=new Int8Array(B,q.nr,q.n*4),uv=q.uh?Float32Array.from(new Uint16Array(B,q.uv,q.n*2),T.DataUtils.fromHalfFloat):new Float32Array(B,q.uv,q.n*2),ix=q.s?new Uint16Array(B,q.ix,q.i):new Uint32Array(B,q.ix,q.i);
   const W=new Map,P=[],N=[],U=[],I=[],drin=i=>{const x=q.o[0]+p[i*4]*s,z=q.o[1]+p[i*4+1]*s,y=-(q.o[2]+p[i*4+2]*s);return x>x0&&x<x1&&y>y0&&y<y1&&z>z0&&z<z1};
   const nimm=i=>{if(W.has(i))return W.get(i);let x=q.o[0]+p[i*4]*s-mx,y=-(q.o[2]+p[i*4+2]*s)-my,h=q.o[1]+p[i*4+1]*s-(m.dn||0),u=nr[i*4],v=-nr[i*4+2];for(let k=0;k<(m.q||0);k++){[x,y]=[-y,x];[u,v]=[-v,u]}const k=P.length/3;P.push(x+m.to[0],h,-(y+m.to[1]));N.push(u/127,nr[i*4+1]/127,-v/127);U.push(uv[i*2],uv[i*2+1]);W.set(i,k);return k};
   for(let t=0;t<ix.length;t+=3)if(drin(ix[t])&&drin(ix[t+1])&&drin(ix[t+2]))I.push(nimm(ix[t]),nimm(ix[t+1]),nimm(ix[t+2]));if(I.length<9)continue;
   const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('auv',new T.Float32BufferAttribute(U,2));g.setIndex(I);hin(farbe(g),await mat(q.mat,'V','s',true))}}
 // the filament under the shade
 {const g=new T.SphereGeometry(.022,12,8);g.translate(L0.x,L0.y+.035,L0.z);g.setAttribute('auv',g.attributes.uv);farbe(g);const o=hin(g,await mat('lumi','V','s',true));o.layers.set(1)}
 // the wall of papers. The last place is still empty
 const C=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'));const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.flipY=false;return t},M0=await mat('paper','V','s',true),bild=t=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:M0.vertexShader,fragmentShader:M0.fragmentShader,defines:{...M0.defines},side:T.DoubleSide,uniforms:{...M0.uniforms,tA:{value:t},uM:{value:1},uTint:{value:V(1,1,1)}}});
 const blatt=(t,o,u,v)=>{const g=netz([[o,u,v]]),p=g.attributes.position,q=g.attributes.auv,O=V(...o),U=V(...u),W=V(...v),k=V();for(let i=0;i<p.count;i++){k.fromBufferAttribute(p,i).sub(O);q.setXY(i,k.dot(U)/U.lengthSq(),1-k.dot(W)/W.lengthSq())}return hin(g,t)};
 let sd=11;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 const wand=C(1536,896,g=>{g.fillStyle='#5b4630';g.fillRect(0,0,1536,896);for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'#4a3824':'#6d563b';g.fillRect(r()*1536,r()*896,2+r()*4,2+r()*3)}g.strokeStyle='#2a1f14';g.lineWidth=22;g.strokeRect(0,0,1536,896);
  const N=GEHEIM.wand,Q=[];N.forEach((s,i)=>{const x=190+(i%5)*290+(r()-.5)*50+(i>4?140:0),y=(i<5?235:640)+(r()-.5)*60;Q.push([x,y])});
  N.forEach((s,i)=>{const[x,y]=Q[i];g.save();g.translate(x,y);g.rotate((r()-.5)*.16);g.shadowColor='#0009';g.shadowBlur=10;g.shadowOffsetY=5;const foto=i%2==0;if(!s){g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle='#7a6447';g.fillRect(-88,-112,176,224);g.fillStyle='#b9ad8c';g.font="34px Georgia";g.textAlign='center';g.fillText('?',0,12);g.restore();return}
   if(foto){g.fillStyle='#d5cfbd';g.fillRect(-92,-120,184,240);g.shadowBlur=0;g.shadowOffsetY=0;const q=g.createLinearGradient(0,-108,0,60);q.addColorStop(0,'#38393a');q.addColorStop(1,'#15161a');g.fillStyle=q;g.fillRect(-80,-108,160,164);g.fillStyle='#8a8578';g.beginPath();g.ellipse(0,-38,25,33,0,0,7);g.fill();g.beginPath();g.ellipse(0,52,58,52,0,Math.PI,0);g.fill();g.fillStyle='#1a1a1c';for(const e of[-10,10]){g.beginPath();g.ellipse(e,-42,5,4,0,0,7);g.fill()}if(r()<.5){g.strokeStyle='#8e1a14';g.lineWidth=7;g.beginPath();g.arc(0,-36,50,.2,6.2);g.stroke()}}
   else{g.fillStyle='#cfc7ab';g.fillRect(-100,-126,200,252);g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle='#34333a';for(let k=0;k<11;k++)for(let u=-84;u<80;){const w=8+r()*26;if(u+w<86)g.fillRect(u,-104+k*15,w,3);u+=w+6}}
   g.fillStyle='#231f1c';g.font="italic 30px 'Segoe Print','Bradley Hand',Georgia,serif";g.textAlign='center';s.split('\n').forEach((q,k,a)=>g.fillText(q,0,(foto?92:88)+(k-(a.length-1)/2)*28));g.restore()});
  g.strokeStyle='#8e1712';g.lineWidth=4;for(const[i,j]of[[0,1],[1,4],[4,6],[2,3],[2,6],[6,7],[5,1],[7,8]]){const A=Q[i],B2=Q[j];g.beginPath();g.moveTo(A[0],A[1]-112);g.quadraticCurveTo((A[0]+B2[0])/2,(A[1]+B2[1])/2-90,B2[0],B2[1]-112);g.stroke()}for(const[x,y]of Q){g.fillStyle='#a8231b';g.beginPath();g.arc(x,y-112,9,0,7);g.fill();g.fillStyle='#e8867e';g.beginPath();g.arc(x-3,y-115,3,0,7);g.fill()}});
 blatt(bild(wand),[c-.015,1.0,-6.35],[0,0,1.9],[0,1.11,0]);
 const zettel=C(420,594,g=>{g.fillStyle='#cfc8b2';g.fillRect(0,0,420,594);g.fillStyle='#2c2b30';for(let i=0;i<30;i++)for(let x=38;x<370;){const w=12+r()*42;if(x+w<384&&(i!=5||x<160))g.fillRect(x,46+i*17,w,3.4);x+=w+9}}),zm=bild(zettel);
 const lieg=(x,y,z,w)=>{const u=V(Math.cos(w)*.21,0,-Math.sin(w)*.21),v=V(-Math.sin(w)*.297,0,-Math.cos(w)*.297);blatt(zm,[x,z,-y],u.toArray(),v.toArray())};lieg(29.42,5.62,.797,.25);lieg(29.5,4.62,.797,-.3);lieg(28.1,4.9,.006,.8);lieg(27.0,5.4,.006,2.1);lieg(28.3,6.4,.006,-1.1);lieg(29.1,6.7,.006,.4);
 // the steel box on the desk
 const st=await mat('steel','V','s',true),dk=await mat('flack','V','s',true),kl=(m,x,y,z,w,q,h)=>{const g=new T.BoxGeometry(w,h,q,4,3,4);g.translate(x,z+h/2,-y);const n=g.attributes.normal,p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i))>.5,Y=Math.abs(n.getY(i))>.5;u[i*2]=X?p.getZ(i):p.getX(i);u[i*2+1]=Y?p.getZ(i):p.getY(i)}g.setAttribute('auv',new T.BufferAttribute(u,2));return hin(farbe(g),m)};
 const kx=29.72,ky=4.72;kl(dk,kx,ky+1.02,.792,.24,.34,.13);kl(dk,kx,ky+1.02,.925,.25,.35,.035);kl(st,kx-.127,ky+1.02,.875,.006,.10,.055);for(const i of[-1,0,1])kl(st,kx-.134,ky+1.02+i*.026,.885,.012,.018,.032);kl(st,kx,ky+1.02,.968,.02,.13,.012);
 // the door: bricks outside, planks of steel inside
 const o=DY[ID],br=await mat('fbrick','V','K',true);o.room='K';o.room2='s';const leaf=(w,h,z,m,lam,back)=>{const g=new T.PlaneGeometry(w,h,6,12);if(back)g.rotateY(Math.PI);g.translate(w/2,h/2+.008,z);const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)*(back?-1:1)+TUER[0]*1.7;u[i*2+1]=p.getY(i)}g.setAttribute('auv',new T.BufferAttribute(u,2));g.setAttribute('acol',new T.BufferAttribute(new Uint8Array(p.count*4).fill(9),4,true));{const l=new Uint8Array(p.count*4);for(let i=0;i<p.count;i++)l.set([lam,lam,lam,255],i*4);g.setAttribute('alam',new T.BufferAttribute(l,4,true))}const q=new T.Mesh(g,m);o.add(q);return q};
 leaf(.876,2.04,-.045,br,18,1);leaf(.876,2.04,.05,await mat('flack','V','s',true),11,0);
 {const g=new T.BoxGeometry(.876,2.04,.092);g.translate(.438,1.028,.002);const n=g.attributes.position.count;g.setAttribute('auv',g.attributes.uv);g.setAttribute('acol',new T.BufferAttribute(new Uint8Array(n*4).fill(9),4,true));g.setAttribute('alam',new T.BufferAttribute(new Uint8Array(n*4).fill(9),4,true));o.add(new T.Mesh(g,br))}
 {const g=new T.CylinderGeometry(.013,.013,.004,14);g.rotateX(Math.PI/2);g.translate(.80,1.04,-.047);const n=g.attributes.position.count;g.setAttribute('auv',g.attributes.uv);g.setAttribute('acol',new T.BufferAttribute(new Uint8Array(n*4).fill(20),4,true));o.add(new T.Mesh(g,await mat('brass','V','K',false)))}
 for(const q of o.children){q.updateMatrix();q.matrixAutoUpdate=false}}
// ---- the key downstairs, the door and what is to be found behind it
export function geheim({quest,say,snd,P,door,roomAt,ROOMG,obj},o,PAPERS){
 PAPERS.zimmer=['hand1',()=>GEHEIM.notiz];PAPERS.kassette=['hand1',()=>GEHEIM.kassette.inhalt||''];const S={},DP=V(25.6,1.1,-5.2),TP=V(186.93,.60,-17.27);
 const k=new T.Group,m=(c,g,x,y,z,q)=>{const t=o.lp.cardMat();t.uniforms.c={value:V(...c)};const e=new T.Mesh(g,t);e.position.set(x,y,z);if(q)e.rotation.set(...q);e.layers.set(1);k.add(e)},ME=[.62,.46,.16];m(ME,new T.TorusGeometry(.017,.0045,8,20),0,0,0,[Math.PI/2,0,0]);m(ME,new T.CylinderGeometry(.0042,.0042,.062,8),.048,0,0,[0,0,Math.PI/2]);m(ME,new T.BoxGeometry(.006,.004,.018),.072,0,.011);m(ME,new T.BoxGeometry(.006,.004,.013),.061,0,.009);m([.55,.08,.05],new T.BoxGeometry(.055,.004,.030),-.052,0,.008,[0,.5,0]);
 k.scale.setScalar(1.35);k.position.set(TP.x,.5595,TP.z);k.rotation.y=.7;k.wc=[TP.x,.56,TP.z,.2,1];ROOMG.Z.add(k);S.key=k;
 o.spots.push(['H1',TP,2.1],['H2',DP,1.9]);
 o.add('Elsners Notiz',29.52,5.75,.82,{doc:'zimmer'});o.add('Kassette',29.70,5.42,.90,{verb:' öffnen'});
 S.name=n=>n=='H1'?quest.lab==4&&!quest.gk?'Schlüssel nehmen':'':n=='H2'?!door.GH.lock?'':quest.gk?'Mit Elsners Schlüssel aufschließen':'Zugemauerte Tür ansehen':null;
 S.act=n=>{if(n.spot=='H1'){quest.gk=1;k.visible=false;k.gone=1;snd.play('casing',.5,{rate:1.4});snd.play('chain',.25,{rate:1.8});return 1}
  if(n.spot=='H2'){if(!quest.gk){snd.play('knock',.5,{pos:DP.toArray(),rate:1.2});say('Zugemauert. Klingt aber hohl. Und da ist ein Schlüsselloch in der Fuge.',4200);return 1}
   const d=door.GH;d.lock=null;d.om=Math.sin(d.yaw)*(P.x-d.x)+Math.cos(d.yaw)*(P.z-d.z)>0?.9:-.9;snd.play('casing',.4,{pos:DP.toArray(),rate:.8});snd.play('clank',.7,{pos:DP.toArray(),rate:.6});snd.play('creak',.7,{pos:DP.toArray(),rate:.6});say('Das ist gar keine Mauer. Das ist eine Tür.',3600);return 1}
  if(n.name=='Kassette'){if(GEHEIM.kassette.inhalt){snd.play('click',.6);o.read('kassette')}else{snd.play('rattle',.45,{rate:1.5,wet:.2});say(GEHEIM.kassette.zu,5200)}return 1}};
 S.place=()=>{k.gone=quest.gk?1:0;k.visible=!quest.gk};
 S.update=()=>{if(quest.gk&&!quest.gz&&P.x>26&&P.x<90&&roomAt(P.x,P.z)=='s'){quest.gz=1;say('Hier hat er also gesessen. Direkt hinter der Wand, die ganze Zeit.',4600);o.goal()}};
 S.ziel=()=>quest.gk&&!quest.gz?['Elsners Schlüssel: die zugemauerte Tür im Flur',DP]:null;
 return S}
