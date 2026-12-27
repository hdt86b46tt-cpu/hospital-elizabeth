// Fewer triangles for what is far away. Every level is cut from the same vertices while loading, and a level is only used where its
// largest deviation stays below a pixel: nothing is ever swapped for something else, so nothing is seen changing.
import * as T from './three.module.min.js';
import {MeshoptSimplifier as S} from './meshopt.js';
export const LOD={px:700,on:true,ms:0,n:0,t0:0,t1:0}; // px: pixels per unit of tangent on the sharpest screen, at normal zoom
let ok=false;export const ready=S.ready.then(()=>{ok=S.supported&&!new URLSearchParams(location.search).has('nolod')},()=>{});
const floats=(a,s)=>{const n=a.count,o=new Float32Array(n*s),A=a.array,st=a.itemSize,k=a.normalized?1/({Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535}[A.constructor.name]||1):1;for(let i=0;i<n;i++)for(let j=0;j<s;j++)o[i*s+j]=A[i*st+j]*k;return o};
const over=(g,ix)=>{const q=new T.BufferGeometry;for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(new T.BufferAttribute(ix,1).onUpload(function(){this.array=ix.slice(0,0)}));q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere;return q};
// attributes that must not smear: name, components, weight (metres per unit)
const AT=[['normal',3,.10],['auv',2,.25],['auv1',2,3],['acol',3,.04],['alam',3,.04],['aex',4,.04]];
export function relief(m,scale,errs=[.006,.018,.05,.12]){const g=m.geometry,n=g.index.count/3;if(!ok||n<900)return;const t0=performance.now(),P=floats(g.attributes.position,3),N=P.length/3;for(let i=0;i<P.length;i++)P[i]*=scale;
 const L=AT.filter(a=>g.attributes[a[0]]),st=L.reduce((s,a)=>s+a[1],0),A=new Float32Array(N*st),W=[];let o=0;for(const[k,c,w]of L){const f=floats(g.attributes[k],c);for(let i=0;i<N;i++)for(let j=0;j<c;j++)A[i*st+o+j]=f[i*c+j];o+=c;for(let j=0;j<c;j++)W.push(w)}
 let ix=new Uint32Array(g.index.array),e0=0;const V=[{e:0,g,n}];for(const e of errs){const r=S.simplifyWithAttributes(ix,P,3,A,st,W,null,0,e-e0,['ErrorAbsolute','Prune'])[0];if(r.length<3)break;ix=r;e0=e;if(r.length/3<.72*V[V.length-1].n)V.push({e,g:over(g,N>65535?r:new Uint16Array(r)),n:r.length/3})}
 if(V.length>1)m.lv=V;LOD.ms+=performance.now()-t0;LOD.n++;LOD.t0+=n;LOD.t1+=V[V.length-1].n}
// the level for a distance d, zoom: vertical scale of the projection against the normal view
export function fit(m,d,zoom){const L=m.lv,K=LOD.on?LOD.px*zoom:1e9;let i=0;while(i+1<L.length&&d>L[i+1].e*K)i++;if(m.geometry!==L[i].g)m.geometry=L[i].g}
