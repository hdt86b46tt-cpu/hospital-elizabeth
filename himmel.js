// Sun and sky over the woods: two shadow maps of the sun in one atlas, and a coarse volume that knows from where the sky can be seen.
import*as T from'./three.module.min.js';import{hill}from'./world.js';
const EW=82,EH=68; // metres the wide map covers; the numbers in SUNV follow from these and from the depth of 149
// ---- left half: the whole site, drawn once. Right half: 20 m around the wearer, drawn again after some steps, never per frame.
export function sunMap(G,gl,wood,X){
 const S=2048,rt=new T.WebGLRenderTarget(S*2,S,{depthBuffer:true,format:T.RedFormat,type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});const d=rt.depthTexture=new T.DepthTexture(S*2,S,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;
 const D=G.uSunD.value,m0=new T.Vector3(6,2,33),cam=(k)=>{const c=new T.OrthographicCamera(-EW/2/k,EW/2/k,EH/2/k,-EH/2/k,1,150);c.position.copy(m0).addScaledVector(D,75);c.lookAt(m0);c.updateMatrixWorld(true);c.layers.enable(1);return c},c=cam(1),K=4,cn=cam(K),rx=new T.Vector3().setFromMatrixColumn(c.matrixWorld,0),uy=new T.Vector3().setFromMatrixColumn(c.matrixWorld,1);
 G.uSunM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 // casters write their distance, too: its blurred copy tells how far away a shadow comes from, and so how soft its edge is
 const om=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(gl_FragCoord.z);}'});
 const box=new T.Mesh(new T.BoxGeometry(38.6,17,64),om);box.position.set(14,7,-32.4);box.updateMatrixWorld(true);
 const zm=m=>{if(!m.zz){m.zz=1;m.fragmentShader=m.fragmentShader.replace('o=vec4(1.)','o=vec4(gl_FragCoord.z)');m.needsUpdate=true}return m},cs=[wood.grp,wood.low,wood.bill],cc=new T.Color,xs=X.children.filter(m=>m.userData.k&&!'GD'.includes(m.userData.k));
 const draw=(c,x,all)=>{const sw=[],vs=cs.map(o=>o.visible);for(const o of cs)o.traverse(q=>{const p=q.material?.dp||q.dp;if(p){sw.push([q,q.material]);q.material=zm(p)}else if(q.isMesh&&q.visible&&q.material){if(!q.isInstancedMesh&&!q.material.transparent&&!q.geometry.isInstancedBufferGeometry){sw.push([q,q.material]);q.material=om}else if(!all||q.material.transparent){sw.push([q,0]);q.visible=false}}});
  gl.getClearColor(cc);const ca=gl.getClearAlpha();gl.setClearColor(0xffffff,1);rt.viewport.set(x,0,S,S);rt.scissor.set(x,0,S,S);rt.scissorTest=true;gl.setRenderTarget(rt);gl.clear();gl.render(box,c);for(const o of cs){o.visible=true;gl.render(o,c)}
  for(const m of xs){const q=m.material,v=m.visible;if(m.gone)continue;m.visible=true;m.material=om;m.updateMatrixWorld?.(true);gl.render(m,c);m.material=q;m.visible=v}
  for(const[o,m]of sw)m?o.material=m:o.visible=true;cs.forEach((o,i)=>o.visible=vs[i]);gl.setClearColor(cc,ca);gl.setRenderTarget(null)};
 wood.cullAll();draw(c,0,1);
 const rb=new T.WebGLRenderTarget(512,512,{depthBuffer:false,format:T.RedFormat,type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture}},vertexShader:'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;void main(){float s=0.,w=0.;for(int y=-4;y<=4;y++)for(int x=-4;x<=4;x++){float k=exp(-float(x*x+y*y)*.10);s+=k*texelFetch(t,clamp(ivec2(u*2048.)+ivec2(x,y),ivec2(0),ivec2(2047)),0).r;w+=k;}o=vec4(s/w);}'}));q.frustumCulled=false;gl.setRenderTarget(rb);gl.render(q,new T.Camera);gl.setRenderTarget(null);
 G.tSun.value=d;G.tSunB.value=rb.texture;const p=new T.Vector4,N=G.uSunN.value;
 return{near(P,snap){const Y=P.fy||0;p.set(P.x+D.x*2,Y,P.z+D.z*2,1).applyMatrix4(G.uSunM.value);if(!snap&&Math.hypot((p.x-N.x)*EW,(p.y-N.y)*EH)<3)return;const e=1/S/K,x=Math.round(p.x/e)*e,y=Math.round(p.y/e)*e;
  cn.position.copy(c.position).addScaledVector(rx,(x-.5)*EW).addScaledVector(uy,(y-.5)*EH);cn.updateMatrixWorld(true);
  // only what stands within reach of this patch: a crown throws its shadow away from the sun
  wood.cull({position:new T.Vector3(P.x+D.x*5,Y,P.z+D.z*5),projectionMatrix:cn.projectionMatrix,matrixWorldInverse:cn.matrixWorldInverse},14,null,.26);draw(cn,S,0);N.set(x,y,K,N.w)}}}
// ---- light of the sky at any place: crowns, slope and building stand in the way. Four numbers per cell: mean and direction (first order).
export function skyVol(TL,geo,S){
 const R=10,HB=24,prof={};for(const k of new Set(TL.map(t=>t[4]))){const r=prof[k]=new Float32Array(R*HB);for(const[G,M]of geo[k]){if(!M.defines.LEAF)continue;const v=G.attributes.position.array,ix=G.index.array;
  for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],wx=v[c]-v[a],wy=v[c+1]-v[a+1],wz=v[c+2]-v[a+2],s=.5*Math.hypot(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx),j=Math.hypot(v[a]+v[b]+v[c],v[a+2]+v[b+2]+v[c+2])/1.5|0,h=(v[a+1]+v[b+1]+v[c+1])/3|0;if(j<R&&h>=0&&h<HB)r[h*R+j]+=s}}
  for(let h=0;h<HB;h++)for(let j=0;j<R;j++)r[h*R+j]*=.14/(Math.PI*.25*(2*j+1))}
 // absorption per metre in a grid of one metre
 const X0=-28,Y0=-3,Z0=-1,NX=74,NY=26,NZ=88,g=new Float32Array(NX*NY*NZ),gy=new Float32Array(NX*NZ);for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++)gy[k*NX+i]=hill(X0+i+.5,-(Z0+k+.5));
 for(const[x,z,zz,s,k]of TL){const pr=prof[k],r=R*.5*s;for(let c=Math.max(0,Math.floor(zz-r-Z0));c<Math.min(NZ,zz+r-Z0);c++)for(let a=Math.max(0,Math.floor(x-r-X0));a<Math.min(NX,x+r-X0);a++){const j=Math.hypot(X0+a+.5-x,Z0+c+.5-zz)/s*2|0;if(j<R)for(let b=0;b<NY;b++){const h=(Y0+b+.5-z)/s;if(h>=0&&h<HB)g[(c*NY+b)*NX+a]+=pr[(h|0)*R+j]/s}}}
 const N=30,V=[];let nn=0;for(let i=0;i<N;i++){const y=(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,w=[Math.cos(a)*r,y,Math.sin(a)*r],c=Math.max(0,w[0]*S.x+w[1]*S.y+w[2]*S.z),L=(1+2*y)*(1+.7*c**6);nn+=L*y*2/N;V.push([...w,L])}for(const v of V)v[3]/=nn;
 const ST=[[.8,.8],[1.7,1],[2.8,1.2],[4.1,1.4],[5.7,1.8],[7.7,2.2],[10.2,2.8],[13.4,3.6],[17.5,4.6],[22.8,6]],WX=36,WY=12,WZ=50,o=new Uint16Array(WX*WY*WZ*4),hf=T.DataUtils.toHalfFloat;
 for(let k=0;k<WZ;k++)for(let j=0;j<WY;j++)for(let i=0;i<WX;i++){const x=-19+(i+.5)*1.5,z=(k+.5)*1.5,gr=hill(x,-z),y=Math.max(-2+(j+.5)*2,gr+.35);let a=0,X=0,Y=0,Z=0;
  for(const v of V){let t=0,L=v[3];for(const[s,ds]of ST){const px=x+v[0]*s,py=y+v[1]*s,pz=z+v[2]*s;if(py>22)break;if(pz<-.2&&px>-5.3&&px<33.3&&py<15.5){L=.10;break}const a=px-X0|0,b=py-Y0|0,c=pz-Z0|0;if(a<0||c<0||a>=NX||c>=NZ||b>=NY||b<0)continue;if(py<gy[c*NX+a]){L=.05;break}t+=g[(c*NY+b)*NX+a]*ds}
   const e=Math.exp(-t);L=L*e+.05*(1-e);a+=L;X+=L*v[0];Y+=L*v[1];Z+=L*v[2]}
  const q=((k*WY+j)*WX+i)*4;o[q]=hf(X/N);o[q+1]=hf(Y/N);o[q+2]=hf(Z/N);o[q+3]=hf(a/N*.5)}
 const t=new T.Data3DTexture(o,WX,WY,WZ);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
