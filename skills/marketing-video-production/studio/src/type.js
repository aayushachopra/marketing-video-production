// Moving words. Works alone (no characters, no voice) or on top of any other style. All positions are output pixels.
import {W,H,C,FONT,mix,clamp,lerp,lin,sm,out,io,back,noise,sin,cos,PI,min,max,floor} from './kit.js';
import {S,x,txt,tw} from './runtime.js';
export const fit=(s,w,h=1e9,o={})=>{const q={w:900,f:FONT.display,...o};return min(h,floor(w/(tw(s,100,q.w,q.f,(q.ls||0))/100)));};   // biggest size that fits
export const wrap=(s,z,w,o={})=>{const q={w:900,f:FONT.display,...o},L=[];let l='';for(const k of s.split(' ')){const n=l?l+' '+k:k;if(l&&tw(n,z,q.w,q.f)>w){L.push(l);l=k;}else l=n;}if(l)L.push(l);return L;};
export const card=c=>{x.fillStyle=c;x.fillRect(0,0,W,H);return null;};
/* punch(line,t,{mode,c,hot,hotc,max}): the words of a project line fill the screen as they are spoken (or timed).
   mode: slam (each word lands big, then shrinks into place), rise, or one (one word at a time, full screen). hot: words to set in the accent colour */
export function punch(k,t,o={}){const q={mode:'slam',c:'#ffffff',hot:[],hotc:C.accent,w:900,y:.5,width:.84,height:.62,...o},A=S[k].words,cl=s=>s.toLowerCase().replace(/[^a-z0-9%$]/g,''),H0=q.hot.map(cl),col=s=>H0.includes(cl(s))?q.hotc:q.c;
 if(q.mode==='one'){let i=-1;A.forEach((w,j)=>{if(t>=w[1]-.03)i=j;});if(i<0)return;const s=A[i][0],z=min(fit(s,W*q.width,H*.5),H*.42),u=back(lin(t,A[i][1]-.03,A[i][1]+.17),2.2);x.save();x.translate(W/2,H*q.y);x.scale(lerp(1.35,1,u),lerp(1.35,1,u));x.globalAlpha=lin(t,A[i][1]-.03,A[i][1]+.05);txt(s,0,z*.35,z,{al:'center',w:q.w,c:col(s),ls:-z*.03});x.restore();return;}
 const all=A.map(w=>w[0]).join(' ');let z=H*.3,L;for(;z>24;z*=.94){L=wrap(all,z,W*q.width,{w:q.w});if(L.length*z*1.02<=H*q.height&&L.every(l=>tw(l,z,q.w)<=W*q.width))break;}const lh=z*1.02,y0=H*q.y-L.length*lh/2+z*.84;let i=0;
 L.forEach((l,r)=>{let X=W*(1-q.width)/2;if(q.al!=='left')X=W/2-tw(l,z,q.w,FONT.display,-z*.025)/2;for(const s of l.split(' ')){const w=A[i++],m=tw(s+' ',z,q.w,FONT.display,-z*.025),u=lin(t,w[1]-.05,w[1]+.2);if(u>0){x.save();const cx=X+m/2,cy=y0+r*lh-z*.33;x.translate(cx,cy);if(q.mode==='slam'){const e=out(u);x.scale(lerp(2.1,1,e),lerp(2.1,1,e));x.globalAlpha*=clamp(u*3);}else{x.beginPath();x.rect(-m,-z*.66,m*2,z*1.3);x.clip();x.translate(0,(1-out(u))*z*1.2);}txt(s,-m/2,z*.33,z,{w:q.w,c:col(s),ls:-z*.025});x.restore();}X+=m;}});}
/* marker(text,X,Y,size,t,t0,colour): a highlighter sweeps behind the words */
export function marker(s,X,Y,z,t,t0,c=C.accent,o={}){const m=tw(s,z,o.w||800,o.f||FONT.display,o.ls||0),u=io(lin(t,t0,t0+.45));x.save();x.fillStyle=c;x.globalAlpha=.9;x.beginPath();x.moveTo(X-z*.12,Y-z*.72);x.lineTo(X-z*.12+(m+z*.24)*u,Y-z*.78);x.lineTo(X-z*.12+(m+z*.24)*u,Y+z*.2);x.lineTo(X-z*.12,Y+z*.16);x.fill();x.restore();txt(s,X,Y,z,o);}
/* typed(text,X,Y,size,t,t0,{cps}): typewriter with a cursor */
export function typed(s,X,Y,z,t,t0,o={}){if(t<t0)return;const n=min(s.length,floor((t-t0)*(o.cps||20))),v=s.slice(0,n),q={f:FONT.mono,w:600,...o};txt(v,X,Y,z,q);if(n<s.length||t%.9<.5){x.fillStyle=C.accent;x.fillRect(X+tw(v,z,q.w,q.f)+z*.1,Y-z*.74,z*.5,z*.9);}}
/* count(a,b,t,t0,d,{pre,post,dp}): a number on its way, as text */
export const count=(a,b,t,t0,d=1.2,o={})=>(o.pre||'')+lerp(a,b,out(lin(t,t0,t0+d))).toLocaleString('en-US',{minimumFractionDigits:o.dp||0,maximumFractionDigits:o.dp||0})+(o.post||'');
/* strip(text,Y,size,t,{speed,c,bg}): a ticker band across the screen */
export function strip(s,Y,z,t,o={}){const q={speed:160,c:'#ffffff',bg:C.accent,w:800,...o};x.fillStyle=q.bg;x.fillRect(0,Y-z*.95,W,z*1.4);const l=s+'   •   ',m=tw(l,z,q.w);let X=-((t*q.speed)%m);if(q.speed<0)X-=m;for(;X<W;X+=m)txt(l,X,Y+z*.1,z,{w:q.w,c:q.c});}
/* wipe(t,at,colour,dir): a colour band that hides a cut. dir 1 left to right, -1 back, 2 bottom to top */
export function wipe(t,a,c=C.accent,dir=1){const u=lin(t,a-.28,a+.28);if(u<=0||u>=1)return;const e=io(u);x.fillStyle=c;const p0=e<.5?0:(e-.5)*2,p1=e<.5?e*2:1;if(dir===2)x.fillRect(0,H*(1-p1),W,H*(p1-p0));else if(dir===-1)x.fillRect(W*(1-p1),0,W*(p1-p0),H);else x.fillRect(W*p0,0,W*(p1-p0),H);}
