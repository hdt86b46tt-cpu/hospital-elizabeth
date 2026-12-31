// The wearer's own body as the chest camera sees it: jacket, field trousers, laced boots (tools/koerper.py). The trunk hangs on the camera, the feet belong to the floor.
import * as T from './three.module.min.js';import{Crawler,art}from'./monster.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{const q=cl((x-a)/(b-a),0,1);return q*q*(3-2*q)},sm=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt)),wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export async function loadLegs(url='mon/beine',half=0){const[m,b,i]=await Promise.all([fetch(url+'.json').then(r=>r.json()),fetch(url+'.bin').then(r=>r.arrayBuffer()),fetch(url+'.jpg').then(r=>r.blob()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',...(half?{resizeWidth:512,resizeHeight:768,resizeQuality:'high'}:{})}))]),g=new T.BufferGeometry,A=(k,C)=>new C(b,m.a[k][0],m.a[k][1]),at=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(a,s));at('position',A('p',Float32Array),3);at('normal',A('n',Float32Array),3);at('auv',A('u',Float32Array),2);at('aw',A('w',Float32Array),4);at('aj',A('j',Uint8Array),4);at('ak',A('k',Uint8Array),1);g.setAttribute('ar',g.attributes.position);g.setIndex(new T.BufferAttribute(A('i',Uint32Array),1));
 const t=new T.Texture(i);t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;g.userData.map=t;return g}
// where the chest hangs behind the lens, height of the ankle, from there to the ball of the foot and to the heel, bones of thigh and shin
const BACK=.215,ANK=.085,BALL=.130,HEEL=-.062,X0=V(1,0,0),Z0=V(0,0,1),v1=V(),v2=V(),v3=V(),v4=V(),q1=new T.Quaternion,q2=new T.Quaternion,m1=new T.Matrix4,E=new T.Euler,ONE=V(1,1,1);
export class Legs extends Crawler{
 constructor(R,g){super(R,1);this.mesh.material.defines=art(0);this.mesh.geometry=g;this.u.uSelf.value=2;if(g?.userData.map)this.u.tN.value=g.userData.map;this.u.uVar.value.set(0,0,0,0);this.tug=V();this.c={L:V(),R:V()};this.floor=null;this.cad=0;this.go=0;this.up=0;
  const h=n=>V(...R.m.b[this.id[n]].h);this.BI=this.BI.slice();this.Lq=Array.from({length:R.m.b.length},()=>new T.Quaternion);this.root=V();
  // the arm bones of the skeleton are free here: they stand in for half way joints of knee and hip and for the toes
  this.F=['L','R'].map((s,i)=>{const e=i?-1:1,A=h('thigh'+s),K=h('shin'+s),F=h('foot'+s),toe=V(F.x+e*.0129,.012,F.z+.1294),id=k=>this.id[k+s],inv=p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z);this.BI[id('uarm')]=inv(K);this.BI[id('farm')]=inv(A);this.BI[id('hand')]=inv(toe);
   const bas=(a,b)=>{const Y=a.clone().sub(b).normalize(),X=V().crossVectors(Y,Z0).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,V().crossVectors(X,Y))).invert()};
   return{s,e,i,l1:A.distanceTo(K),l2:K.distanceTo(F),b1:bas(A,K),b2:bas(K,F),toe:toe.sub(F),th:id('thigh'),sh:id('shin'),ft:id('foot'),kn:id('uarm'),hi:id('farm'),to:id('hand'),m:-1,k:0,u0:0,p:V(),fr:V(),ld:V(),yw:0,y0:0,pt:0,q:[0,0,0,0].map(()=>new T.Quaternion)}})}
 // ground under a place the foot goes to
 gr(x,z,P){const h=this.floor?this.floor(x,z):P.fy;return Math.abs(h-P.fy)>.45?P.fy:h}
 update(dt,time,P,v,cam){const id=this.id,Lq=this.Lq,sb=Math.sin(P.by),cb=Math.cos(P.by),fx=-sb,fz=-cb,lx=-cb,lz=sb,cp=cam?.position,cx=cp?cp.x-P.x:0,cz=cp?cp.z-P.z:0,cy=cp?cp.y-P.fy:P.eye,g=P.ph+.12;
  if(time-(this.lt??-9)>.3||time<this.lt||Math.hypot(P.x-this.pos.x,P.z-this.pos.z)>1.2)for(const f of this.F)f.m=-1;this.lt=time;
  if(dt>2e-4){const c=(P.ph-(this.pp??P.ph))/dt;this.cad=this.cad>.1?sm(this.cad,cl(c,0,5),9,dt):cl(c,0,5)}this.pp=P.ph;
  const run=ss(2.1,2.9,v),A=Math.min(1,v/1.2);if(this.go?v<.22:v>.40)this.go=this.go?0:1;
  // --- trunk: chest behind and below the lens, whatever that does; the lower he goes, the more he leans over his knees
  const dn=cl(1.42-cy+(P.air||0),0,.62),al=.035+.05*run+dn*.95,tw=-.085*A*Math.cos(Math.PI*g),rl=.030*A*Math.sin(Math.PI*g),X=cx*lx+cz*lz,Z=cx*fx+cz*fz-BACK;this.yaw=P.by+Math.PI;this.pos.set(P.x,P.fy,P.z);
  Lq[id.hips].setFromEuler(E.set(al,tw,rl,'YXZ'));Lq[id.spine].setFromEuler(E.set(-dn*.10,-tw*.6,-rl*.7,'YXZ'));Lq[id.chest].setFromEuler(E.set(dn*.10,-tw*.6,-rl*.3,'YXZ'));this.root.set(X-rl*.3,cy-.12-.37*Math.cos(al),Z-.37*Math.sin(al)+.01);this.fk();
  this.mesh.position.copy(this.pos);this.mesh.rotation.y=this.yaw;this.mesh.updateMatrixWorld(true);
  // --- steps. A foot that stands keeps its place in the world; its next place is worked out while it swings
  const S=cl(v/Math.max(this.cad,.8),.22,1.55),d=cl(.80/S,.46,1.16),ah=d*S*.45,ux=v>.05?P.vx/v:fx,uz=v>.05?P.vz/v:fz,wide=this.go?.085-.02*run:.128,hz=this.root.z,air=(P.air||0)>.025;this.up=sm(this.up,air?1:0,air?16:22,dt);
  for(const f of this.F){const o=this.F[1-f.i],hx=P.x+lx*(f.e*wide+X*.5)+fx*(hz+(this.go?0:f.e*.035)),hy=P.z+lz*(f.e*wide+X*.5)+fz*(hz+(this.go?0:f.e*.035));let th=0,tb=0,lift=0;
   const psi=(((g-f.i)%2)+2)%2,swing=(tx,tz,k)=>{const e=k*k*(3-2*k);f.ld.set(tx,this.gr(tx,tz,P),tz);f.p.lerpVectors(f.fr,f.ld,e);f.p.y=f.fr.y+(f.ld.y-f.fr.y)*ss(.0,.75,k)+Math.max(0,f.ld.y-f.fr.y)*.25*Math.sin(Math.PI*k);f.yw=f.y0+wr(this.yaw-f.y0)*e},off=()=>{f.m=0;f.fr.copy(f.p);f.y0=f.yw;f.k=0;f.pt0=f.pt};
   if(this.go){const to=Math.min(.80,.42+.16*v),hs=.30*Math.min(1,v/1.5)*(1-.75*run);
    if(psi<d){if(f.m<0){const w=ah-psi*S;f.p.set(hx+ux*w,0,hy+uz*w);f.p.y=this.gr(f.p.x,f.p.z,P);f.yw=this.yaw}f.m=1;f.k=0;const q=psi/d;th=q<.20?-hs*(1-q/.20)**2:q>.50?to*((q-.50)/.50)**1.7:0;tb=Math.max(0,th);
     // pushed, or the body went another way: the foot is taken along before the leg gets too long
     const ex=f.p.x-hx,ez=f.p.z-hy,r=Math.hypot(ex,ez);if(r>.72){f.p.x=hx+ex*.72/r;f.p.z=hy+ez*.72/r}}
    else{const u=(psi-d)/(2-d);if(f.m<0){const w=ah-d*S-(psi-d)*S;f.p.set(hx+ux*w,0,hy+uz*w);f.p.y=this.gr(f.p.x,f.p.z,P);f.yw=this.yaw;f.pt=0}if(f.m!=0){off();f.u0=Math.min(u,.9)}const k=f.k=cl((u-f.u0)/(1-f.u0),0,1),w=ah+(2-psi)*S;swing(hx+ux*w,hy+uz*w,k);lift=(.045+.02*v+.05*run)*Math.sin(Math.PI*Math.pow(k,.85));th=(f.pt0*(1-ss(.0,.75,k))+run*.5*Math.sin(Math.PI*Math.min(1,k*1.5))*(1-k))-hs*ss(.55,1,k);tb=Math.max(0,f.pt0)*(1-ss(0,.25,k))}}
   else{if(f.m<0){f.p.set(hx,this.gr(hx,hy,P),hy);f.yw=this.yaw+f.e*.09;f.m=1;f.pt=0}
    if(f.m==1&&o.m!=0&&(Math.hypot(f.p.x-hx,f.p.z-hy)>.11||Math.abs(wr(f.yw-this.yaw))>.62))off();
    if(f.m==0){f.k=Math.min(1,f.k+dt/.34);swing(hx,hy,f.k);lift=.05*Math.sin(Math.PI*f.k);th=f.pt0*(1-ss(0,.5,f.k))+.22*Math.sin(Math.PI*f.k)*(1-f.k);tb=Math.max(0,f.pt0)*(1-ss(0,.25,f.k));if(f.k>=1)f.m=1}else{th=f.pt=sm(f.pt,0,10,dt);tb=Math.max(0,th)}
    // crouched low the heel of the rear foot comes up
    const c=dn*1.1*(f.e<0?1:.35);if(c>.05){th=Math.max(th,c);tb=Math.max(tb,c)}}
   f.pt=th;
   // ankle: turned about the ball or about the heel, whichever carries
   const c=Math.cos(th),s=Math.sin(th),pv=th>0?BALL:HEEL,dy=wr(f.yw-this.yaw),az=pv+ANK*s-pv*c,ay=ANK*c+pv*s;v1.set(f.p.x-P.x,0,f.p.z-P.z);const bx=v1.x*lx+v1.z*lz+Math.sin(dy)*az,bz=v1.x*fx+v1.z*fz+Math.cos(dy)*az,B=v2.set(bx,f.p.y-P.fy+ay+lift,bz),H=v1.setFromMatrixPosition(this.W[f.th]);
   if(this.up>.001){B.lerp(v3.set(H.x*1.05,H.y-.70+.05*f.e,H.z+.02+.12*f.e),this.up);if(this.up>.4)f.m=-1}
   if((f.s=='L')==(this.bs>0)&&this.tug.lengthSq()>1e-8){B.x+=this.tug.x*lx+this.tug.z*lz;B.y+=this.tug.y;B.z+=this.tug.x*fx+this.tug.z*fz}
   // --- leg: two bones, the knee looks where the foot looks
   const D=v3.subVectors(B,H),l=D.length(),L=Math.min(l,(f.l1+f.l2)*.9985);D.divideScalar(l||1);const ca=cl((f.l1*f.l1+L*L-f.l2*f.l2)/(2*f.l1*L),-1,1),po=v4.set(Math.sin(dy*.6)+f.e*(.10+.35*dn),.0,1);po.addScaledVector(D,-po.dot(D)).normalize();
   const kx=H.x+D.x*f.l1*ca+po.x*f.l1*Math.sqrt(1-ca*ca),ky=H.y+D.y*f.l1*ca+po.y*f.l1*Math.sqrt(1-ca*ca),kz=H.z+D.z*f.l1*ca+po.z*f.l1*Math.sqrt(1-ca*ca),ex=H.x+D.x*L,ey=H.y+D.y*L,ez=H.z+D.z*L,[qt,qs,qk,qf]=f.q,ax=v3.crossVectors(v4,D).normalize(); // hinge
   const bone=(q,b,x0,y0,z0,x1,y1,z1)=>{const Y=v2.set(x0-x1,y0-y1,z0-z1).normalize(),Zz=v4.crossVectors(ax,Y);q.setFromRotationMatrix(m1.makeBasis(ax,Y,Zz)).multiply(b)};
   bone(qt,f.b1,H.x,H.y,H.z,kx,ky,kz);bone(qs,f.b2,kx,ky,kz,ex,ey,ez);qk.slerpQuaternions(qt,qs,.5);const bend=2*Math.acos(Math.min(1,Math.abs(qt.dot(qs))));qf.setFromEuler(E.set(th,dy,0,'YXZ'));
   this.W[f.th].compose(H,qt,ONE);this.W[f.sh].compose(v2.set(kx,ky,kz),qs,ONE);v3.set(0,0,1).applyQuaternion(qk).multiplyScalar(.016*Math.sin(Math.min(bend,2)*.5));this.W[f.kn].compose(v2.add(v3),qk,ONE);
   q1.setFromRotationMatrix(this.W[id.hips]);const hb=1-Math.abs(q1.dot(qt));q1.slerp(qt,.5);v3.set(0,0,1).applyQuaternion(q1).multiplyScalar(-.03*hb);this.W[f.hi].compose(v2.copy(H).add(v3),q1,ONE);
   this.W[f.ft].compose(v2.set(ex,ey,ez),qf,ONE);v3.copy(f.toe).applyQuaternion(qf).add(v2);this.W[f.to].compose(v3,q1.setFromEuler(E.set(-Math.min(tb,.75),0,0)).premultiply(qf),ONE);
   this.u.uVar.value.setComponent(f.i,bend);this.c[f.s].set(kx,ky,kz).lerp(v2,.42).applyMatrix4(this.mesh.matrixWorld)}
  this.skin();this.B[this.R.m.b.length-1].makeScale(0,0,0)}
}
