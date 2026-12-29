// Words only: no voice and no characters. Reads with the sound off, made for feeds and ads.
import {W,H,C,FONT,lerp,lin,out,sm,io,sin,min,max,floor} from '../../src/kit.js';
import {S,x,on,txt,film} from '../../src/runtime.js';
import {scene,at,shape,rect,envelope,popIn,HX,HY} from '../../src/two.js';
import {punch,card,wipe,fit,strip,typed} from '../../src/type.js';
const F={w:400};
const a=t=>{card(t%.36<.18&&t<.75?C.brand:C.accent);punch('a',t,{...F,mode:'one',c:'#ffffff'});return null;};
const b=t=>{card(C.dark);punch('b',t,{...F,hot:['quote','inbox'],c:'#ffffff',al:'left',height:.6});strip('NO REPLY YET',H*.9,54,t,{w:400});return null;};
const c=t=>{const u=lin(t,S.c.t0,S.c.t1-.4),d=1+floor(u*8.99),k=(u*9)%1;scene(t,{bg:C.brand},()=>{at(0,190,2.6-.5*sm(u),()=>envelope(1),-.05+.04*sin(t*30)*(k<.3?1:0));});const z=fit('DAY 9',W*.84,H*.3,F);x.save();x.translate(W/2,H*.27);const s=1+.12*(1-out(min(1,k*3)));x.scale(s,s);txt('DAY '+d,0,z*.35,z,{...F,al:'center',c:'#ffffff'});x.restore();return null;};
const d=t=>{card('#ffffff');punch('d',t,{...F,mode:'rise',c:C.dark,hot:['followed','up'],height:.6});return null;};
const e=t=>{card(C.dark);const z=fit('YOUR PRODUCT',W*.84,H*.2,F),u=out(lin(t,S.e.t0-.1,S.e.t0+.3));txt('YOUR PRODUCT',W/2,H*.46+(1-u)*50,z,{...F,al:'center',c:'#ffffff',a:u});typed('follows up for you',W*.17,H*.53,46,t,S.e.t0+.4,{c:C.light,w:500});const v=popIn(t,S.e.t0+1.4);x.save();x.translate(W/2,H*.64);x.scale(v,v);shape(rect(0,0,560,130,65),{fill:C.accent});txt('START FREE',0,20,58,{...F,al:'center',c:'#ffffff'});x.restore();return null;};
const cuts=[[0,a],[S.b.t0-.1,b],[S.c.t0-.1,c],[S.d.t0-.1,d],[S.e.t0-.15,e]];
film({cuts:cuts.map(([t0,f])=>({t0,f})),over:t=>wipe(t,S.e.t0-.15,C.accent,2)});
