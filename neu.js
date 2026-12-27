// What was built onto the finished bake: openings to the courtyard and the back yard, the second house as a works. tools/cut.py wrote the geometry.
import{yh}from'./world.js';
export const WAYH=[[9.3,10],[10.3,9.9],[11.5,8.1],[13.4,7.1],[15.6,8.0],[16.0,10.6],[14.4,12.6],[13.1,14.1],[13.3,16.2],[12.4,17.9],[11.1,19.2],[11.2,20.7],[13.2,20.9],[15.2,21.6],[17.0,21.15]],
 WAYY=[[25.7,37.2],[23.9,37.0],[21.2,40.4],[17.6,42.6],[14.6,41.2],[12.4,42.9],[8.4,42.4],[6.2,40.2],[3.2,39.8],[-.2,40.65]];
// distance to the trodden way of a yard, and the direction that leads away from it
export function way(x,y){const W=y<30?WAYH:WAYY;let b=1e9,nx=0,ny=0;for(let i=0;i<W.length-1;i++){const[a,c]=W[i],[d,e]=W[i+1],u=d-a,v=e-c,t=Math.max(0,Math.min(1,((x-a)*u+(y-c)*v)/(u*u+v*v))),X=x-a-u*t,Y=y-c-v*t,l=X*X+Y*Y;if(l<b){b=l;nx=X;ny=Y}}b=Math.sqrt(b);return[b,nx/(b||1),ny/(b||1)]}
const MED={K:1,M:1,H:1,Q:1};
export function neu(D){
 D.ops.push({n:'HN',ax:'x',at:[9.4,9.7],r:[9.15,10.9],h:2.5},{n:'HH',ax:'x',at:[16.8,17.1],r:[20.55,21.75],h:2.12},{n:'YA',ax:'x',at:[-.2,.1],r:[40,41.3],h:2.2},{n:'YQ',ax:'x',at:[25.5,25.8],r:[36.4,38],h:1.65,z:.95});
 for(const d of D.dyn)if(d.id==24)d.n='H';
 D.wi=D.wi.filter(w=>!(w[0]=='N'&&w[2]==9.2));
 // solids: walls around the new openings, everything medical in the second house gone
 const C=[],split=(c,a,b,h,z=0)=>{C.push([c[0],c[1],c[2],a,c[4],c[5],1],[c[0],b,c[2],c[3],c[4],c[5],1],[c[0],a,c[2],b,h,c[5],1]);if(z)C.push([c[0],a,c[2],b,0,z,1])};
 D.col.forEach((c,i)=>{if(i==66)return split(c,9.15,10.9,2.5);if(i==133)return split(c,20.55,21.75,2.12);if(i==140)return split(c,40,41.3,2.2);if(i==149)return split(c,36.4,38,2.6,.95);if(i==177||i==347)return;
  if(!c[6]&&c[5]<7){const x=(c[0]+c[2])/2,y=(c[1]+c[3])/2;for(const r in MED){const q=D.rm[r];if(x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])return}}C.push(c)});
 split([9.4,-.1,9.72,25.5,0,7.7],9.15,10.9,2.5);split([16.78,-.1,17.1,25.5,0,7.7],20.55,21.75,2.12);C.push([9.4,25.38,17.1,25.7,0,3.9,1]);
 C.push([-.2,33.2,.12,40,0,11,1],[-.2,41.3,.12,47.4,0,11,1],[-.2,40,.12,41.3,2.2,11,1],[25.48,33.2,25.8,36.4,0,8,1],[25.48,38,25.8,47.4,0,8,1],[25.48,36.4,25.8,38,2.6,8,1],[25.48,36.4,25.8,38,-.3,.95,1],[-.2,33,25.8,33.32,0,7.6,1],[7.72,33,15.48,34.78,0,7.3,1],[-.2,46.98,25.8,47.4,0,4.4,1]);
 D.col=C;D.batches=D.batches.filter(b=>b.mat!='graf'&&b.mat!='grafr');
 Object.assign(D.mats,{fbrick:{c:[.5,.5,.5],tex:'fbrick',m:1.8,dirt:.8,dt:[1,.4,.8,.4]},fboden:{c:[.5,.5,.5],tex:'fboden',m:2.6,dirt:.9,dt:[1,.4,.9,.5]},fblech:{c:[.5,.5,.5],tex:'fblech',m:1.3,metal:.35,dirt:.7,dt:[3,.5,.8,.5]},flack:{c:[.5,.5,.5],tex:'metal',m:1.1,metal:.12,tint:[.50,.72,.60],dirt:1,dt:[2,.5,.8,.5]},friffel:{c:[.5,.5,.5],tex:'friffel',m:.9,metal:.7,dirt:.7,dt:[3,.5,.8,.5]}});}
export function batches(D,J,base){const drop=new Set(J.drop),out=[];for(const b of D.batches){if(drop.has(b.bi))continue;const r=J.rep[b.bi];if(r){if(r.p!=null){for(const k of['p','nr','uv','uv1','c','l','ix'])if(r[k]!=null)r[k]+=base;delete b.uh;b.neu=1}Object.assign(b,r)}out.push(b)}D.batches=out}
