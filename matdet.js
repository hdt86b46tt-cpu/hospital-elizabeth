import * as T from './three.module.min.js';
// eight tiling detail layers (see tools/detail.py) in one texture slot; colour file and alpha file are joined here
export async function detail(an,tick,kl){
 const S=kl?1024>>kl:1024,N=8,px=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const i=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),o=[],c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=c.height=S;for(let k=0;k<N;k++){x.drawImage(i,0,k*i.width,i.width,i.width,0,0,S,S);o.push(x.getImageData(0,0,S,S).data)}i.close?.();c.width=c.height=0;return o};
 const[a,b]=await Promise.all([px('tex/detail.jpg'),px('tex/detail_a.jpg')]),d=new Uint8Array(S*S*N*4);
 // rows go in bottom up like every other texture here
 for(let k=0;k<N;k++)for(let y=0;y<S;y++){let i=y*S*4,j=(k*S+S-1-y)*S*4;for(const e=i+S*4;i<e;i+=4,j+=4){d[j]=a[k][i];d[j+1]=a[k][i+1];d[j+2]=a[k][i+2];d[j+3]=b[k][i]}}
 const t=new T.DataArrayTexture(d,S,S,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.unpackAlignment=4;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};tick?.(5);return t}
