// How the people move: pieces of real motion capture (CMU Graphics Lab, mocap.cs.cmu.edu), faded into one another.
import * as T from './three.module.min.js';
let D=null;const Q=new T.Quaternion,Q2=new T.Quaternion,V=new T.Vector3,NB=21;
export async function loadMoves(){if(D)return D;const j=await(await fetch('mon/moves.json')).json(),b=Uint8Array.from(atob(j.b),c=>c.charCodeAt(0)).buffer;for(const k in j.c){const c=j.c[k];c.Q=new Int16Array(b,...c.q);c.R=new Int16Array(b,...c.r);if(c.k===1){let m=0;for(let i=0;i<c.f;i++)m+=c.R[i*3+1]/c.f;for(let i=0;i<c.f;i++)c.R[i*3+1]=9250+(c.R[i*3+1]-m)*(k=='r1'?1:.4)}} // walks: hips at one mean height, most of the bob comes from the legs in move.js
 // the actors on the recordings gesture for the last row: calmer, for a camera one metre away
 for(const[k,a]of[['tRed',.72],['sRed',.38],['tWart',.80],['tWart2',.80],['tHor',.80],['tTrink',.80],['tLach',.80]]){const c=j.c[k];if(!c)continue;for(let b=1;b<NB;b++){const m=[0,0,0,0];for(let i=0;i<c.f;i++){const o=(i*NB+b)*4,s=c.Q[o]*c.Q[b*4]+c.Q[o+1]*c.Q[b*4+1]+c.Q[o+2]*c.Q[b*4+2]+c.Q[o+3]*c.Q[b*4+3]<0?-1:1;for(let x=0;x<4;x++)m[x]+=s*c.Q[o+x]}Q.set(...m).normalize();for(let i=0;i<c.f;i++){const o=(i*NB+b)*4;Q2.set(c.Q[o],c.Q[o+1],c.Q[o+2],c.Q[o+3]).normalize().slerp(Q,a);for(let x=0;x<4;x++)c.Q[o+x]=Math.round(32767*[Q2.x,Q2.y,Q2.z,Q2.w][x])}}for(let x=0;x<3;x++){let m=0;for(let i=0;i<c.f;i++)m+=c.R[i*3+x]/c.f;for(let i=0;i<c.f;i++)c.R[i*3+x]=Math.round(c.R[i*3+x]+(m-c.R[i*3+x])*a)}}
 return D=j.c}
const one=(c,f,q,r)=>{const i=Math.floor(f)%c.f,j=(i+1)%c.f,t=f-Math.floor(f),g=(o,n,v)=>v.set(c.Q[n],c.Q[n+1],c.Q[n+2],c.Q[n+3]).normalize();for(let b=0;b<NB;b++)g(0,(i*NB+b)*4,q[b]).slerp(g(0,(j*NB+b)*4,Q),t);const R=c.R;r.set(R[i*3]+(R[j*3]-R[i*3])*t,R[i*3+1]+(R[j*3+1]-R[i*3+1])*t,R[i*3+2]+(R[j*3+2]-R[i*3+2])*t).multiplyScalar(1e-4)};
const mk=()=>({q:Array.from({length:NB},()=>new T.Quaternion),r:new T.Vector3}),A=mk(),B=mk();
// one double step, ph 0..1, starts when the left heel comes down
export const da=n=>D&&D[n];
export const step=(n,ph,o)=>{one(D[n],(((ph%1)+1)%1)*D[n].f,o.q,o.r);return o};
export class Mover{
 constructor(n,t=Math.random()*20){this.l=[];this.q=A.q.map(()=>new T.Quaternion);this.r=new T.Vector3;this.play(n,.01,t)}
 play(n,fade=.7,t){const c=this.l[this.l.length-1];if(c?.n==n)return;this.n=n;this.l.push({n,t:t??Math.random()*D[n].f/D[n].fps,w:0,s:1/fade})}
 step(dt,v=1){const L=this.l;let first=1;for(let k=0;k<L.length;k++){const l=L[k],c=D[l.n],len=c.f/c.fps,x=.7;l.t=(l.t+dt*v)%(len-x);l.w=dt>1?1:Math.min(1,l.w+dt*l.s);one(c,l.t*c.fps,A.q,A.r);
   // the end of the piece runs over into its beginning
   if(l.t<x&&l.go){one(c,(l.t+len-x)*c.fps,B.q,B.r);const w=l.t/x,u=1-w*w*(3-2*w);for(let b=0;b<NB;b++)A.q[b].slerp(B.q[b],u);A.r.lerp(B.r,u)}if(l.t>x)l.go=1;
   const w=first?1:l.w*l.w*(3-2*l.w);for(let b=0;b<NB;b++)first?this.q[b].copy(A.q[b]):this.q[b].slerp(A.q[b],w);first?this.r.copy(A.r):this.r.lerp(A.r,w);first=0}
  while(L.length>1&&L[1].w>=1)L.shift()}
}
