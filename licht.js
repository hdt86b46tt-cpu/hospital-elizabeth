// Colour of the light and of the old paint. Every lamp has the tone of its age and kind, all at the same brightness (weights .3 .55 .15), so a tint never changes the exposure.
import {Vector3} from './three.module.min.js';
const n=(r,g,b)=>{const l=r*.3+g*.55+b*.15;return new Vector3(r/l,g/l,b/l)};
const TUBE=n(.95,1.03,.94),GREEN=n(.87,1.06,.88),COLD=n(.80,1.02,1.16),AMBER=n(1.42,.92,.42),BULB=n(1.20,.94,.72),LAB=n(.92,1.02,1.04),NONE=n(1,1,1);
export const lampTint=l=>{const[x,y]=l.p;if(l.lift)return BULB;if(l.geh)return AMBER;if(l.box||Math.abs(x-.15)<.05&&Math.abs(y-18.75)<.05)return NONE;if(l.lab)return l.f==1?TUBE:LAB;if(l.hall)return y>50?TUBE:y>30?COLD:AMBER;if(y>30)return y<40?AMBER:TUBE;if(x<0)return GREEN;return x>10&&x<20?COLD:TUBE};
// paint: ivory turned yellow above, oil paint that still shines below, tobacco on the ceiling, brown linoleum. The baked relief stays as it is.
const PAINT={hwall:{tint:[1.03,.955,.82]},hmint:{tint:[.58,.95,.80],ro:-.17},hgreen:{tint:[.36,.58,.42],ro:-.20},hblue:{tint:[.125,.23,.325],ro:-.20},hcream:{tint:[1.08,.95,.68],ro:-.14},vct:{ro:-.07},floortile:{ro:-.08},terr:{ro:-.08},ceil:{tint:[1.03,.98,.86]},ctile:{tint:[1.03,.98,.87]},ctilep:{tint:[1.03,.98,.87]},tile:{ro:-.06}};
export const paintOld=M=>{for(const k in PAINT)if(M[k])Object.assign(M[k],PAINT[k])};
// what a lit patch throws back carries its colour: light that bounced twice is richer than the paint itself
export const richer=(c,k=1.45)=>{const l=c[0]*.3+c[1]*.55+c[2]*.15;for(let i=0;i<3;i++)c[i]=Math.max(.02,Math.min(.8,l+(c[i]-l)*k));return c};
// how the colour of a reflection probe has moved since it was rendered: day d0 and lamp t then, day d and lamp t now. Taken back a little: the sky in the probe is cool already
export const probeTint=(o,d0,a0,d,a,t,s)=>{const f=k=>Math.max(.55,Math.min(1.8,((d[k]*a[0]+t[k]*a[1]+1e-6)/(d0[k]*a0[0]+t[k]*a0[1]+1e-6)*s)**.6));return o.set(f('x'),f('y'),f('z'))};
