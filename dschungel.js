// The courtyard between the houses and the yard behind the works: nobody has cut anything here for decades. Only a trodden line is left, everything else is grown shut.
import * as T from './three.module.min.js';import{yh}from'./world.js';import{way}from'./neu.js';
export async function dschungel({TX,m,geo,mat,lot,half,grp}){
 const b=await(await fetch('for/dsch.bin')).arrayBuffer(),n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),O=4+n;
 {const i=await createImageBitmap(new Blob([new Uint8Array(b,O+J.t[0],J.t[1])],{type:'image/webp'}),{kl:1,imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new T.Texture(i);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;TX.dsch=t}
 for(const k in J.p){const p=J.p[k],g=new T.BufferGeometry,c=(o,C,l)=>new C(b.slice(O+o,O+o+l*C.BYTES_PER_ELEMENT));g.setAttribute('position',new T.BufferAttribute(c(p.p,Float32Array,p.n*3),3));g.setAttribute('normal',new T.BufferAttribute(c(p.nr,Int8Array,p.n*4),4,true));g.setAttribute('auv',new T.BufferAttribute(c(p.uv,Uint16Array,p.n*2),2,true));g.setAttribute('ao',new T.BufferAttribute(c(p.k,Uint8Array,p.n),1,true));g.setIndex(new T.BufferAttribute(c(p.x,Uint16Array,p.i),1));geo[k]=[[g,mat('dsch')]];m[k]={h:p.h}}
 let sd=4711;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,U=(a,b)=>a+(b-a)*r(),Q=new T.Quaternion,E=new T.Euler,V=(x,y,z)=>new T.Vector3(x,y,z),f=half?.72:1,has=k=>!!(m[k]&&geo[k]);
 const plant=(zone,[x0,y0,x1,y1],bad)=>{const L={},put=(k,x,y,s,lean=.1,sy=1,dz=-.04)=>{if(!has(k))return;E.set((r()-.5)*lean*2,r()*6.3,(r()-.5)*lean*2);(L[k]??=[]).push(new T.Matrix4().compose(V(x,yh(x,y)+dz,-y),Q.setFromEuler(E),V(s*U(.88,1.12),s*sy,s*U(.88,1.12))))};
  // pick free spots whose distance to the way lies in [a,b]
  const some=(cnt,a,b,fn,e=.12)=>{for(let c=0,t=0;c<cnt*f&&t<cnt*14;t++){const x=U(x0+e,x1-e),y=U(y0+e,y1-e),d=way(x,y)[0];if(d<a||d>b||bad(x,y))continue;fn(x,y,d);c++}},A=(x1-x0)*(y1-y0)/180,one=a=>a[r()*a.length|0];
  some(150*A,.42,2.2,(x,y,d)=>put(one(['fern_0','fern_1','fern_2','netd_0','netd_1']),x,y,U(.45,.85)*Math.min(1,.45+d*.5)));
  some(190*A,1.0,9,(x,y)=>put(one(['fern_1','fern_2','netd_0','netd_1','fern_0']),x,y,U(.9,1.7)));
  some(85*A,.62,3.0,(x,y,d)=>put(one(['cal_0','cal_1','cal_2','ant_0','ant_1']),x,y,U(1.3,2.3)*Math.min(1,.5+d*.4),.16));
  some(64*A,1.0,9,(x,y)=>put(one(['cal_0','cal_1','ant_0']),x,y,U(2.4,3.8),.18));
  some(42*A,1.12,3.4,(x,y)=>put(one(['pac_0','pac_1','pac_2']),x,y,U(1.5,2.6),.22));
  some(26*A,1.9,9,(x,y)=>put(one(['pac_1','pac_2']),x,y,U(2.2,3.2),.16));
  some(80*A,1.22,9,(x,y)=>put(one(['bush_0','bush_1','bush_2','bush_3']),x,y,U(.9,1.8),.12));
  some(44*A,1.35,9,(x,y)=>put(one(['bu_a','bu_d','bu_b','bu_c']),x,y,U(1.0,1.75),.14));
  some(9*A,1.6,9,(x,y)=>put(one(['sps_l','spy_l'].filter(has)),x,y,U(.45,.85),.08),.6);
  for(const k in L){const h=m[k].h||1;lot(k,L[k],grp,Math.max(.7,h*.95),h*.5,zone)}};
 plant('h',[9.75,.1,16.75,25.3],()=>false);plant('y',[.15,33.4,25.45,46.9],(x,y)=>x>7.6&&x<15.6&&y<34.9);
 // fallen trunks that have to be walked around, and branches across at chest height beside the way
 const lim=(p,d,l,w=1)=>new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(w,l,w)),at=(x,y,z)=>V(x,yh(x,y)+z,-y);
 if(has('stub')){const S=[],B=[],log=(x,y,a,l,w,z=.12,up=.05)=>{B.push(lim(at(x,y,z),V(Math.cos(a),up,-Math.sin(a)),l,w))};
  log(9.9,6.2,.25,2.6,3.2);log(16.6,13.6,2.75,2.6,3.8,.2,.12);log(9.9,16.4,-.35,2.2,3.4);log(16.4,18.6,2.6,2.4,3.2,.15,.1);log(20.2,37.6,.5,2.9,4);log(16.6,39.2,2.6,2.6,3.4);log(9.9,39.4,.6,2.8,4.2,.15);log(5.2,43.6,2.4,2.4,3.4);
  for(let i=0;i<46*f;i++){const h=i%2,x=h?U(10,16.5):U(1,24.5),y=h?U(1,24.5):U(35.2,46),d=way(x,y)[0];if(d<.95||d>2.6)continue;S.push(lim(at(x,y,U(.02,.3)),V(U(-1,1),U(.1,1.3),U(-1,1)),U(.7,1.9),U(.3,.8)))}
  lot('stub',B,grp,2.4,1,'b');lot('stub',S,grp,1.2,.5,'b')}
}
