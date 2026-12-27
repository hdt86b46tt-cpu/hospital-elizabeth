// What can be seen from where: the view is narrowed from doorway to doorway and window to window, everything else is never sent to the graphics chip.
import * as T from './three.module.min.js';
const EG=[0,1,1,3,3,2,2,0,4,5,5,7,7,6,6,4,0,4,1,5,2,6,3,7],C=new Float32Array(32),FULL=[-1,-1,1,1];
export class View{
 constructor(D,L,glassDoor){this.L=L;this.g={};const add=(a,b,o)=>{(this.g[a]??=[]).push({to:b,...o});(this.g[b]??=[]).push({to:a,...o})};
  for(const q of D.ops){const m=(q.r[0]+q.r[1])/2,z=q.z||0,x=q.ax=='x',s=d=>x?L.roomAt(d,-m):L.roomAt(m,-d),a=s(q.at[0]-.2),b=s(q.at[1]+.2);if(a==b)continue;const lv=L.doors.filter(d=>d.op===q);
   add(a,b,{b:x?[q.at[0],z,-q.r[1],q.at[1],z+q.h,-q.r[0]]:[q.r[0],z,-q.at[1],q.r[1],z+q.h,-q.at[0]],lv:lv.some(d=>glassDoor.has(d.d.id))||lv.reduce((s,d)=>s+d.w,0)<.78*(q.r[1]-q.r[0])?null:lv})}
  for(const w of D.wi||[]){const[r,s,a,b,z0,z1]=w,q=D.rm[r];if(!q||w.blind)continue;const t=.36;add(r,'X',{win:1,b:s=='E'?[q[2],z0,-b,q[2]+t,z1,-a]:s=='W'?[q[0]-t,z0,-b,q[0],z1,-a]:s=='N'?[a,z0,-q[3]-t,b,z1,-q[3]]:[a,z0,-q[1],b,z1,-q[1]+t]})}
  this.M=new T.Matrix4;this.seen=new Map;this.pl={};this.rs=new Map;this.ps={}}
 near(k){const s=new Set([k]);for(const p of this.g[k]||[])s.add(p.to);return s}
 // screen rectangle of an opening, clipped at the lens
 rect(b){const e=this.M.elements;let n=0;for(let i=0;i<8;i++){const x=b[i&1?3:0],y=b[i&2?4:1],z=b[i&4?5:2],o=i*4;C[o]=e[0]*x+e[4]*y+e[8]*z+e[12];C[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];C[o+3]=e[3]*x+e[7]*y+e[11]*z+e[15];if(C[o+3]>.03)n++}
  if(!n)return null;let x0=9,y0=9,x1=-9,y1=-9;const put=(x,y,w)=>{x/=w;y/=w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y};for(let i=0;i<8;i++)if(C[i*4+3]>.03)put(C[i*4],C[i*4+1],C[i*4+3]);
  if(n<8)for(let i=0;i<24;i+=2){const a=EG[i]*4,c=EG[i+1]*4,wa=C[a+3],wc=C[c+3];if(wa>.03==wc>.03)continue;const t=(.03-wa)/(wc-wa);put(C[a]+(C[c]-C[a])*t,C[a+1]+(C[c+1]-C[a+1])*t,.03)}
  return[x0,y0,x1,y1]}
 look(cam,room){this.M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.seen.clear();this.rs.clear();this.sh=[];const p=cam.position;
  const go=(k,r,d,from)=>{const o=this.seen.get(k);let R=this.rs.get(k);if(o){for(const q of R)if(r[0]>=q[0]-.002&&r[1]>=q[1]-.002&&r[2]<=q[2]+.002&&r[3]<=q[3]+.002)return;this.seen.set(k,[Math.min(o[0],r[0]),Math.min(o[1],r[1]),Math.max(o[2],r[2]),Math.max(o[3],r[3])])}else{this.seen.set(k,r);this.rs.set(k,R=[])}if(R.length<20)R.push(r);else{const q=R[19]=R[19].slice();q[0]=Math.min(q[0],r[0]);q[1]=Math.min(q[1],r[1]);q[2]=Math.max(q[2],r[2]);q[3]=Math.max(q[3],r[3])}if(d>6)return;
   for(const q of this.g[k]||[]){if(q.b===from)continue;const b=q.b;if(q.lv&&q.lv.every(l=>Math.abs(l.a)<.02)){const s=q.to!='X'&&this.rect(b);if(s&&s[0]<r[2]&&s[2]>r[0]&&s[1]<r[3]&&s[3]>r[1])this.sh.push([q.to,b]);continue}if(q.win&&k=='X'&&d)continue;if(p.x>b[0]-.3&&p.x<b[3]+.3&&p.z>b[2]-.3&&p.z<b[5]+.3&&p.y>b[1]&&p.y<b[4]+.3){go(q.to,r,d+1,b);continue}
    const s=this.rect(b);if(!s)continue;const n=[Math.max(s[0],r[0]),Math.max(s[1],r[1]),Math.min(s[2],r[2]),Math.min(s[3],r[3])];if(n[2]-n[0]<.010||n[3]-n[1]<.016)continue;go(q.to,n,q.win&&k=='X'?7:d+1,b)}};
  go(room,FULL,0,null);this.pl={};this.ps={};const e=this.M.elements,pl=r=>{const P=[];for(const[row,s,v]of[[0,1,r[0]],[0,-1,r[2]],[1,1,r[1]],[1,-1,r[3]]]){const a=s*(e[row]-v*e[3]),b=s*(e[row+4]-v*e[7]),c=s*(e[row+8]-v*e[11]),d=s*(e[row+12]-v*e[15]),l=Math.hypot(a,b,c)||1;P.push([a/l,b/l,c/l,d/l])}return P};
  // pl: around everything that is seen of a room. ps: one set of planes for every single opening it is seen through
  for(const[k,r]of this.seen){this.pl[k]=pl(r);const R=this.rs.get(k);this.ps[k]=R.length==1?[this.pl[k]]:R.map(pl)}
  return this.seen}
 // a shut door: the jamb round it may belong to the room behind. Only what reaches into the opening
 slit(k,b){for(const[r,q]of this.sh)if(r==k&&b[0]<q[3]&&b[3]>q[0]&&b[1]<q[4]&&b[4]>q[1]&&b[2]<q[5]&&b[5]>q[2])return true;return false}
 hit(k,x,y,z,r){const S=this.ps[k];if(!S)return false;for(let a=0;a<S.length;a++){const P=S[a];let i=0;for(;i<4;i++){const q=P[i];if(q[0]*x+q[1]*y+q[2]*z+q[3]<-r)break}if(i==4)return true}return false}
 // the same for a box [x0,y0,z0,x1,y1,z1]
 box(k,b){const S=this.ps[k];if(!S)return false;for(let a=0;a<S.length;a++){const P=S[a];let i=0;for(;i<4;i++){const q=P[i];if(q[0]*(q[0]>0?b[3]:b[0])+q[1]*(q[1]>0?b[4]:b[1])+q[2]*(q[2]>0?b[5]:b[2])+q[3]<0)break}if(i==4)return true}return false}
}
