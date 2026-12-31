// Scanned-in figures with their own atlas on the bones the game already has: the guard in armour (mon/wache) and the patient (mon/patient).
import * as T from './three.module.min.js';
import{Still,POSE}from'./leute.js';
export async function loadModel(G,name,base){const u='mon/'+name,m=await(await fetch(u+'.json')).json(),b=await(await fetch(u+'.bin')).arrayBuffer(),A=(k,C)=>new C(b,m.a[k][0],m.a[k][1]),g=new T.BufferGeometry,at=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(a,s)),half=base.half;
 at('position',A('p',Float32Array),3);at('normal',A('n',Float32Array),3);at('auv',A('u',Float32Array),2);at('aw',A('w',Float32Array),4);at('aj',A('j',Uint8Array),4);at('ak',A('k',Uint8Array),1);g.setAttribute('ar',g.attributes.position);
 const gs=['i','i1','i2'].map(q=>{const o=new T.BufferGeometry;for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);o.setIndex(new T.BufferAttribute(A(q,Uint32Array),1));return o});
 const tx=async(n,s)=>{const i=await createImageBitmap(await(await fetch(`${u}_${n}.jpg`)).blob(),{kl:n!='a',imageOrientation:'flipY',colorSpaceConversion:'none',...(half?{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'}:{})}),t=new T.Texture(i);t.flipY=false;t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t},[a,n,r]=await Promise.all([tx('a',1),tx('n'),tx('m')]);
 // the recorded movements were taken from longer legs: the hips come down by as much
 const clips={};for(const c in base.clips){const o=base.clips[c],q=Float32Array.from(o.r);if(m.ry)for(let i=1;i<q.length;i+=3)q[i]*=m.ry;clips[c]={...o,r:q}}
 return{m:{...base.m,b:m.b,nv:m.nv,nt:m.nt,gd:null},g:gs[0],gs,gm:null,tex:{a,n,r,d:base.tex.d,c:base.tex.c},clips,G,half,eigen:1}}
// the patient. morph: the colour goes, veins come up, the back arches, the fingers grow into hooks
export function kranker(R,scale,pose,rest,ton,tisch,lampe){const e=new Still(R,scale,pose,rest),P0=POSE[pose],lie=pose=='liegen',add=(a=[0,0,0],b,k)=>a.map((v,i)=>v+b[i]*k);
 if(ton)e.u.uTi.value.set(...ton);if(tisch)e.u.uFlr.value=tisch/scale;
 // the lamp over the table: the light the baked room has there, for him alone
 if(lampe)e.u.uKl={value:[new T.Vector3(...lampe),new T.Vector3,new T.Vector3]},e.u.uKc={value:[new T.Vector3(1.25,1.22,1.1),new T.Vector3,new T.Vector3]},Object.assign(e.mesh.material.uniforms,{uKl:e.u.uKl,uKc:e.u.uKc});
 e.morph=m=>{if(e.mm==m)return;e.mm=m;e.u.uInf.value=m;const l=1+.45*m;for(const s of'LR'){e.stretch('fing'+s,0,l,1);e.stretch('hand'+s,'fing'+s,1+.18*m,1)}e.to={...P0,chest:add(P0.chest,lie?[-9,0,0]:[7,0,3],m),spine:add(P0.spine,lie?[-7,0,0]:[5,0,-3],m),grip:-22*m};if(lie)e.to.y=P0.y+.03*m;e.mut&&e.mutate(e.mut)};
 return e}
export const KRANK={2:{pose:'lehnen',st:{uarmL:[1.18,.9],farmL:[1.45,.85],handL:[1.35,.95],fingL:[1.7,.8]},lump:[[.13,1.42,-.06,.10],[-.05,1.18,.08,.06],[-.37,.92,.04,.06]],ti:[-.05,-.16,-.12],tl:[8,24]},
 11:{pose:'stehen',st:{farmR:[1.22,.9],handR:[1.4,.95],fingR:[2.0,.75]},lump:[[.07,1.50,.02,.06],[-.08,1.35,.06,.07],[.37,.92,.04,.05]],ti:[-.18,-.10,-.02],tl:[12,-22]}};
