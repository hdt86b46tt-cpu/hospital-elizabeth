// The panel in the lift: a steel plate with real buttons that are pressed with a finger on the glass, a card reader, a number pad and a dot display.
import * as T from './three.module.min.js';import{LENS}from'./shaders.js';
const V=(...a)=>new T.Vector3(...a),W=.29,H=.60,ss=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
// the three cabins: how far each stands from the first one, and what its plate belongs to
export const CAB=[{r:'F',n:'EG',d:[0,0,0]},{r:'J',n:'OG',d:[15.45,3.84,-4.1]},{r:'I',n:'-1',d:[100,0,0]}];
const AT=V(2.128,1.30,-24.60);
// key: [x, y, half width, half height, label]
const KEYS={OG:[-.074,.118,.026,.026,'OG'],EG:[-.074,.052,.026,.026,'EG'],'-1':[-.074,-.014,.026,.026,'−1']};
['1','2','3','4','5','6','7','8','9','C','0'].forEach((k,i)=>KEYS[k]=[-.062+.062*(i%3),-.092-.050*(i/3|0),.025,.0195,k]);
const CARD=[.052,.052,.052,.085]; // the reader
function plate(){const c=document.createElement('canvas'),S=2400;c.width=W*S;c.height=H*S;const g=c.getContext('2d'),X=x=>(x+W/2)*S,Y=y=>(H/2-y)*S,R=(x,y,w,h,r)=>{g.beginPath();g.roundRect(X(x-w),Y(y+h),2*w*S,2*h*S,r*S)};
 g.fillStyle='#8b8b87';g.fillRect(0,0,c.width,c.height);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<2600;i++){const v=r()*50|0;g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${.02+v/1400})`;g.fillRect(r()*c.width-80,r()*c.height,80+r()*400,1)}
 const F=(t,x,y,h,col='#1b1b1a',f='600')=>{g.fillStyle=col;g.font=`${f} ${h*S}px "Barlow Semi Condensed",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,X(x),Y(y))};
 F('Tragkraft 1600 kg oder 21 Personen',0,.281,.0115);F('KARTE',CARD[0],.151,.0135);F('Code',0,-.060,.0105);

 // black window of the reader with waves
 R(CARD[0],CARD[1],CARD[2],CARD[3],.008);g.fillStyle='#101112';g.fill();g.strokeStyle='#d8d6cc';g.lineWidth=.0026*S;for(const q of[.012,.022,.032]){g.beginPath();g.arc(X(CARD[0]-.018),Y(CARD[1]-.006),q*S,-.75,.75);g.stroke()}
 g.strokeStyle='#d8d6cc';g.lineWidth=.002*S;g.beginPath();g.roundRect(X(CARD[0]-.030),Y(CARD[1]-.036),.060*S,.026*S,.004*S);g.stroke();
 for(const k in KEYS){const[x,y,w,h,t]=KEYS[k];R(x,y,w+.004,h+.004,.006);g.fillStyle='#2a2a29';g.fill();R(x,y,w,h,.004);g.fillStyle=k in{OG:1,EG:1,'-1':1}?'#5f605d':'#b9b8b1';g.fill();F(t,x,y-.001,h*1.25,k in{OG:1,EG:1,'-1':1}?'#fffbe9':'#1a1a19','700')}
 // use: fingers over many years, rust in the corners, scratches round the keyhole
 for(let i=0;i<26;i++){const k=Object.values(KEYS)[r()*14|0],q=g.createRadialGradient(X(k[0]),Y(k[1]),0,X(k[0]),Y(k[1]),(.02+r()*.03)*S);q.addColorStop(0,'rgba(48,38,24,.10)');q.addColorStop(1,'rgba(48,38,24,0)');g.fillStyle=q;g.fillRect(0,0,c.width,c.height)}
 for(let i=0;i<60;i++){g.strokeStyle=`rgba(${r()<.5?'225,225,215':'20,18,14'},${.10+r()*.22})`;g.lineWidth=.6+r()*1.6;const x=r()*c.width,y=r()*c.height,a=r()*6.3,l=20+r()*130;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){const q=g.createRadialGradient(x*c.width,y*c.height,0,x*c.width,y*c.height,.05*S);q.addColorStop(0,'rgba(74,36,14,.75)');q.addColorStop(1,'rgba(74,36,14,0)');g.fillStyle=q;g.fillRect(0,0,c.width,c.height)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function panel({G,scn,snd,cam,P,L,quest,roomAt,say,game,on}){
 const tx=plate(),grp=new T.Group,uni={t:{value:tx},uFlP:G.uFlP,uFlD:G.uFlD,uFlC:G.uFlC,uBoP:G.uBoP,uBoC:G.uBoC,uAmbC:G.uAmbC,uDim:{value:1}};
 const mat=(e,c)=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...uni,e:{value:e},c:{value:c||V(-1,0,0)}},vertexShader:`out vec3 p,n,l;out vec2 u;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);l=normal;u=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`precision highp float;in vec3 p,n,l;in vec2 u;out vec4 o;uniform sampler2D t;uniform vec3 e,c,uFlP,uFlD,uFlC,uBoP,uBoC,uAmbC;uniform float uDim;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-p),L=uFlP-p,a=c.x<0.?texture(t,u).rgb:c;float m=dot(a,vec3(.33)),d=length(L);L/=d;float g=acos(clamp(dot(-L,uFlD),-1.,1.)),I=exp(-g*g/.0072)+exp(-g*g/.075)*.2+.03;vec3 H=normalize(L+v);float s=pow(max(dot(N,H),0.),38.)*.9;vec3 B=uBoP-p;
   vec3 k=min(uFlC*uDim*I/(d*d+.45)*(a/3.14+(a*.6+.02)*s)*max(dot(N,L),0.),vec3(30.))+uAmbC*a*(.75+.25*N.y)+uBoC*uDim*a*.25/(dot(B,B)+.45);k+=e*(c.x<0.?smoothstep(.35,.8,m)*step(.9,l.z):1.);o=vec4(k,1.);}`});
 const uvs=(g,x,y)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+x+W/2)/W,(p.getY(i)+y+H/2)/H);return g},add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.layers.set(1);grp.add(o);return o};
 add(uvs(new T.BoxGeometry(W,H,.014),0,0),mat(V()),0,0,.007);const B={};
 for(const k in KEYS){const[x,y,w,h]=KEYS[k];B[k]=add(uvs(new T.BoxGeometry(2*w,2*h,.012),x,y),mat(V()),x,y,.017);B[k].z0=.017;B[k].t=0}
 const rd=add(uvs(new T.BoxGeometry(CARD[2]*2,CARD[3]*2,.016),CARD[0],CARD[1]),mat(V()),CARD[0],CARD[1],.020),led=add(new T.SphereGeometry(.005,12,8),mat(V(),V(.05,.05,.05)),CARD[0]+.034,CARD[1]+.068,.029);
 // dot display
 const dc=document.createElement('canvas');dc.width=192;dc.height=32;const dg=dc.getContext('2d',{willReadFrequently:true}),bc=document.createElement('canvas');bc.width=192*6;bc.height=32*6;const bg=bc.getContext('2d'),dt=new T.CanvasTexture(bc);dt.colorSpace=T.SRGBColorSpace;
 const dm=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{t:{value:dt},k:{value:1}},vertexShader:'out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform float k;void main(){vec3 c=texture(t,u).rgb;o=vec4(c*c*k+vec3(.0015),1.);}'});add(new T.PlaneGeometry(.234,.039),dm,0,.222,.0205);add(new T.BoxGeometry(.246,.052,.012),mat(V(),V(.012,.012,.012)),0,.222,.014);
 let txt=null;const write=(s,c='#ff9a2a')=>{const k=s+c;if(k==txt)return;txt=k;dg.fillStyle='#000';dg.fillRect(0,0,192,32);dg.fillStyle='#fff';dg.font='700 23px "Courier New",monospace';dg.textAlign='center';dg.textBaseline='middle';dg.fillText(s,96,17,188);const d=dg.getImageData(0,0,192,32).data;bg.fillStyle='#050505';bg.fillRect(0,0,bc.width,bc.height);for(let y=0;y<32;y++)for(let x=0;x<192;x++){const a=d[(y*192+x)*4]/255;bg.fillStyle=a>.35?c:'#1a1208';bg.beginPath();bg.arc(x*6+3,y*6+3,a>.35?2.7:1.5,0,7);bg.fill()}dt.needsUpdate=true};
 // the card: white plastic with a photo and a stripe
 const cc=document.createElement('canvas');cc.width=430;cc.height=270;{const g=cc.getContext('2d');g.fillStyle='#dcdad2';g.fillRect(0,0,430,270);g.fillStyle='#8e1f18';g.fillRect(0,0,430,46);g.fillStyle='#f4f1e8';g.font='600 27px Arial';g.fillText('ZUTRITT  EBENE −1',18,33);g.fillStyle='#7b7d78';g.fillRect(20,66,110,140);g.fillStyle='#2a2b2a';g.beginPath();g.arc(75,125,34,0,7);g.fill();g.fillRect(33,160,84,46);g.fillStyle='#7f8480';g.beginPath();g.arc(62,120,10,0,7);g.arc(88,120,10,0,7);g.fill();g.fillStyle='#1c1c1b';g.font='600 30px Arial';g.fillText('R. KESSLER',150,104);g.font='400 23px Arial';g.fillText('Haustechnik',150,138);g.fillText('Nr. 0417',150,170);g.fillStyle='#111';for(let i=0;i<46;i++)g.fillRect(150+i*5.5,190,i*7%3+1.4,46);g.fillStyle='rgba(88,8,5,.82)';for(const[x,y,r]of[[372,205,30],[400,238,44],[350,240,13],[330,214,6],[404,176,9]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
 const ct=new T.CanvasTexture(cc);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;const cardMat=()=>{const m=mat(V());m.uniforms.t={value:ct};return m},card=add(new T.BoxGeometry(.0856,.054,.0012),cardMat(),0,0,.05);card.visible=false;
 grp.rotation.y=-Math.PI/2;scn.add(grp);grp.visible=false;
 const O={k:0,want:0,at:0,inp:'',st:'',card:0,cardMat,grp,write,KEYS,spots:CAB.map((c,i)=>['p'+i,AT.clone().add(V(...c.d)),1.25]),
  here(){const r=roomAt(P.x,P.z);return CAB.findIndex(c=>c.r==r)},
  open(){O.want=1;on(1)},close(){O.want=0;O.inp='';if(O.st!='go')O.st='';on(0)},
  idle(){return quest.pow?'EBENE '+(CAB[quest.lf.at].n=='-1'?'−1':CAB[quest.lf.at].n):''},
  led(c){led.material.uniforms.e.value.set(...c)},
  press(k){if(O.k<.6||O.st=='go')return;const b=B[k];if(b){b.t=.16;snd.play(k.length>1?'click':'taste',.6,{rate:k=='C'?.8:1,wet:.2})}
   if(!quest.pow){say('Tot. Ohne Strom geht hier gar nichts.',2600);return}
   if(k=='karte'){if(O.st=='karte'&&quest.karte)O.scan();else if(O.st!='code'){O.st='karte0';O.led([.9,.05,.02]);snd.play('falsch',.35,{wet:.3});if(!quest.karte)O.miss();O.tm=1.2}return}
   if(k.length>1){const i=k=='EG'?0:k=='OG'?1:2;if(i==quest.lf.at){snd.play('beep',.3,{wet:.6});O.close();return}
    if(i<2||quest.known){O.go(i);return}
    O.st='karte';O.inp='';O.tm=quest.karte?2.6:1.5;O.led([.9,.35,.02]);snd.play('beep',.45,{wet:.5});return}
   if(O.st=='code'){if(k=='C'){O.inp='';return}if(O.inp.length>3)return;O.inp+=k;if(O.inp.length==4){O.st='prf';O.tm=.55}}},
  miss(){O.n0=(O.n0||0)+1;on(2)},
  scan(){O.st='scan';O.cu=0;card.visible=true;snd.play('cloth',.4,{rate:1.4})},
  go(i){if(quest.lf.at==2&&quest.lab&&quest.lab<6&&i!=2||quest.lab>5&&i==2){O.st='bad';O.gs=1;O.tm=1.4;O.led([.9,.05,.02]);snd.play('falsch',.6,{wet:.3});say(i==2?'Da runter? Nie wieder.':'Nach oben gesperrt. Ich muss anders raus.',3200);return}O.gs=0;O.st='go';O.go_=i;O.tm=.55;O.led([.05,.9,.2]);snd.play('richtig',.5,{wet:.3})},
  // where a key is on the glass, with the bend of the lens
  scr(x,y){const p=V(x,y,.02).applyMatrix4(grp.matrixWorld).project(cam),a=cam.aspect,h=Math.hypot(a,1),X=p.x*a/h,Y=p.y/h,ro=Math.hypot(X,Y);if(ro>1e-5){const th=Math.atan(LENS.tc*ro);let r=ro;for(let i=0;i<8;i++){const e=1e-3;r-=(LENS.th(r)-th)/((LENS.th(r+e)-LENS.th(r-e))/(2*e))}p.x*=r/ro;p.y*=r/ro}return[(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight]},
  tap(px,py){if(O.k<.6)return;let b=null,bd=9;const T_=(k,x,y,w,h)=>{const[a,c]=O.scr(x,y),[a1]=O.scr(x+w,y),[,c1]=O.scr(x,y+h),d=Math.max(Math.abs(px-a)/Math.max(18,Math.abs(a1-a)),Math.abs(py-c)/Math.max(16,Math.abs(c1-c)));if(d<bd){bd=d;b=k}};for(const k in KEYS)T_(k,...KEYS[k]);T_('karte',...CARD);if(bd<1.25)return O.press(b);const[x0]=O.scr(-W/2,0),[x1]=O.scr(W/2,0);if(px<x0-30||px>x1+30)O.close()},
  // the lens moves in front of the plate
  eye(dt){O.k+=((O.want?1:0)-O.k)*(1-Math.exp(-dt*7));if(O.k<.004&&!O.want){O.k=0;return}const k=ss(0,1,O.k),tv=Math.tan(cam.fov*Math.PI/360),d=Math.max(.335/(tv*.90),.16/(tv*cam.aspect*.9)),g=grp.position,q=new T.Quaternion().setFromEuler(new T.Euler(0,-Math.PI/2,0));cam.position.lerp(V(g.x-d,g.y,g.z),k);cam.quaternion.slerp(q,k)},
  step(dt){const h=O.here();if(h>=0){O.at=h;grp.visible=true;grp.position.copy(AT).add(V(...CAB[h].d));grp.updateMatrixWorld(true)}else if(O.want)O.close();else grp.visible=quest.lf.at<3&&CAB.some((c,i)=>i==quest.lf.at&&Math.hypot(P.x-AT.x-c.d[0],P.z-AT.z-c.d[2])<9&&(grp.position.copy(AT).add(V(...c.d)),1));
   uni.uDim.value=1-.72*O.k;const pw=quest.pow&&!(quest.dark>performance.now()/1e3&&0);
   for(const k in B){const b=B[k];b.t=Math.max(0,b.t-dt);b.position.z=b.z0-(b.t>0?.006:0);const f=k.length>1,cur=f&&(CAB[quest.lf.at].n==k||O.st=='go'&&CAB[O.go_].n==k);b.material.uniforms.e.value.setScalar(pw?f?(cur?1.6:.28):0:0);if(cur)b.material.uniforms.e.value.z*=.35}
   if((O.tm=(O.tm||0)-dt)<0){if(O.st=='karte'){if(quest.karte)O.scan();else{O.st='karte0';O.tm=1.6;O.led([.9,.05,.02]);snd.play('falsch',.5,{wet:.3});O.miss()}}else if(O.st=='karte0'){O.st='';O.led([0,0,0])}else if(O.st=='prf'){if(O.inp==quest.code){quest.known=1;O.go(2)}else{O.st='bad';O.tm=1;snd.play('falsch',.6,{wet:.3});O.led([.9,.05,.02])}}else if(O.st=='bad'){O.st='code';O.inp='';O.led([.9,.35,.02])}else if(O.st=='ok'){O.st='code';O.inp='';O.led([.9,.35,.02]);if(!quest.heft)on(3)}else if(O.st=='go'){const i=O.go_;O.st='';O.led([0,0,0]);O.want=0;on(0);quest.lf.to=i;quest.lf.st=2}}
   if(O.st=='scan'){O.cu+=dt;const u=ss(0,.55,O.cu),v=ss(1.05,1.5,O.cu);card.position.set(CARD[0]+.10*(1-u)+.10*v,CARD[1]-.012-.24*(1-u)-.24*v,.036+.03*(1-u));card.rotation.set(-.5*(1-u),0,.35*(1-u)+.02);if(O.cu>.72&&!O.bp){O.bp=1;snd.play('richtig',.6,{wet:.3});O.led([.05,.9,.2])}if(O.cu>1.5){O.bp=0;card.visible=false;O.st='ok';O.tm=.5}}
   const bl=performance.now()%900<560;if(!pw)write('');else if(O.st=='karte'||O.st=='scan')write(O.cu>.72&&O.st=='scan'?'KARTE OK':bl||O.st=='scan'?'KARTE SCANNEN':'',O.cu>.72&&O.st=='scan'?'#58ff7a':'#ff9a2a');else if(O.st=='karte0')write(quest.karte?'EBENE WÄHLEN':'KEINE KARTE','#ff3a20');else if(O.st=='ok')write('KARTE OK','#58ff7a');else if(O.st=='code'||O.st=='prf')write('CODE '+(O.inp+'____').slice(0,4).split('').join(' '));else if(O.st=='bad')write(O.gs?'GESPERRT':'CODE FALSCH','#ff3a20');else if(O.st=='go')write('ABWÄRTS'.slice(0,O.go_<quest.lf.at&&quest.lf.at!=2||O.go_==2?7:0)||'AUFWÄRTS');else write(quest.lf.st==3?(quest.lf.to==2||quest.lf.to<quest.lf.at&&quest.lf.at!=2?'▼':'▲'):O.idle())}};
 return O}
