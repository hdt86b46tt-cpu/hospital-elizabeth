// The dark above a suspended ceiling. The slab behind it used to be flat black: now it shows, for the ray of this pixel, a raw concrete ceiling with joists and a pipe further up. No geometry, drawn last, so only the holes cost anything.
import * as T from './three.module.min.js';
const UP=.58; // how far the real ceiling lies above the tiles
export const cavity=(G,[x0,y0,x1,y1,z,h],y)=>new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:{uFlP:G.uFlP,uFlD:G.uFlD,uFlC:G.uFlC,uFlM:G.uFlM,tShadow:G.tShadow,uAmbC:G.uAmbC,uA:{value:new T.Vector3(x0-.1,z+h,-y1-.1)},uB:{value:new T.Vector3(x1+.1,Math.max(y,z+h+UP),-y0+.1)}},
 vertexShader:`out vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`precision highp float;precision highp sampler2DShadow;in vec3 p;out vec4 o;uniform vec3 uFlP,uFlD,uFlC,uAmbC,uA,uB;uniform mat4 uFlM;uniform sampler2DShadow tShadow;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 d=p-cameraPosition;if(d.y<=0.){o=vec4(0.,0.,0.,1.);return;}d=normalize(d);
 vec3 s=vec3(d.x<0.?-1.:1.,1.,d.z<0.?-1.:1.),e=max(abs(d),vec3(1e-3)),b=vec3(d.x<0.?uA.x:uB.x,uB.y,d.z<0.?uA.z:uB.z),t=max((b-p)*s/e,0.);float k=min(t.x,min(t.y,t.z));
 vec3 q=p+d*k,n=k==t.y?vec3(0.,-1.,0.):k==t.x?vec3(-s.x,0.,0.):vec3(0.,0.,-s.z);vec2 w=k==t.y?q.xz:vec2(q.x+q.z,q.y);
 // concrete with the marks of the boards, every 1.2 m a joist that hangs lower
 float g=vn(w*2.7)*.6+vn(w*13.)*.4;vec3 A=vec3(.19,.175,.15)*(.45+.8*g)*(.86+.14*step(.06,fract(w.x*5.)));
 if(k==t.y){float j=fract(q.z/1.2)-.5;if(abs(j)<.075){A=vec3(.16,.13,.10)*(.5+.7*g);n=normalize(vec3(0.,-1.,j*3.));}else A*=.35+.65*smoothstep(.075,.22,abs(j));}
 vec3 L=uFlP-q;float l=length(L);L/=l;float a=acos(clamp(dot(-L,uFlD),-1.,1.)),I=exp(-a*a/.0072)+exp(-a*a/.075)*.2;
 if(I>.0005){vec4 z=uFlM*vec4(q,1.);vec3 y=z.xyz/z.w;I*=z.w>0.?textureLod(tShadow,vec3(y.xy,y.z-.0015),0.):0.;}
 vec3 c=A*(uFlC*I*.318*max(dot(n,L),0.)/(l*l+.12)+uAmbC*.05);o=vec4(min(c,vec3(30.)),1.);}`});
