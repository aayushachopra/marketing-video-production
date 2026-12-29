// The 2D studio. One scene, many styles: everything is drawn from points through shape() and tube(),
// so the same code can come out flat, cut from paper, inked, sketched on a whiteboard, as a blueprint or in neon.
import {W,H,C,FONT,STYLE,mix,clamp,lerp,lin,sm,out,back,noise,rng,sin,cos,PI,abs,min,max,floor,hypot} from './kit.js';
import {x,txt,tw} from './runtime.js';
export const U=min(W,H)/1080;           // 2D scenes use 1080 units on the short side, with 0,0 in the middle
export const HX=W/U/2,HY=H/U/2;         // so the picture runs from -HX to HX and -HY to HY
export const LOOKS={
 flat:{bg:C.soft,text:C.dark},
 paper:{bg:mix(C.soft,'#F3E9D8',.6),text:C.dark,step:12,wob:1.1,shadow:1},
 ink:{bg:mix(C.light,'#ffffff',.55),text:'#17181d',line:'#17181d',lw:8,wob:1.7,step:10},
 sketch:{bg:'#FBFBF8',text:'#23272f',line:'#23272f',lw:6,wob:1.5,step:8,tint:.20,hatch:1},
 blueprint:{bg:mix(C.brand,'#0C2347',.72),text:'#EAF2FF',line:'#DDEAFF',lw:3.5,tint:.10,grid:1},
 neon:{bg:'#0A0B16',text:'#ffffff',lw:5,tint:.12,glow:1}};
export let L=LOOKS[STYLE]||LOOKS.flat,name=LOOKS[STYLE]?STYLE:'flat';
export function setStyle(n){name=n;L=LOOKS[n];}   // only needed to mix styles in one film
let T=0,seed=0;
const lum=c=>{const n=parseInt(mix(c,c,0).slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255;},lit=c=>mix(c,'#ffffff',lum(c)<.32?.62:.25);   // dark things still need to show up in neon
// ---- point builders. X,Y is always the middle of the thing
export const rect=(X,Y,w,h,r=0)=>{const o=[],c=[[X+w/2-r,Y-h/2+r,-PI/2],[X+w/2-r,Y+h/2-r,0],[X-w/2+r,Y+h/2-r,PI/2],[X-w/2+r,Y-h/2+r,PI]],n=r>0?6:0;c.forEach(([a,b,s])=>{for(let i=0;i<=n;i++){const q=s+i/(n||1)*PI/2;o.push([a+cos(q)*r,b+sin(q)*r]);}});return o;};
export const oval=(X,Y,rx,ry=rx,a=0,b=PI*2,n=40)=>Array.from({length:n+(b-a<PI*2-.01?1:0)},(_,i)=>{const q=a+(b-a)*i/n;return[X+cos(q)*rx,Y+sin(q)*ry];});
export const curve=(P,closed=false,n=10)=>{const o=[],m=P.length,g=i=>closed?P[(i+m)%m]:P[clamp(i,0,m-1)];for(let i=0;i<(closed?m:m-1);i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<n;k++){const u=k/n,v=u*u,w=v*u;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*v+(3*b[j]-a[j]-3*c[j]+d[j])*w)));}}if(!closed)o.push(P[m-1]);return o;};
export const turn=(P,X,Y,a)=>P.map(([p,q])=>[X+(p-X)*cos(a)-(q-Y)*sin(a),Y+(p-X)*sin(a)+(q-Y)*cos(a)]);
function live(P,closed){if(!L.wob)return P;seed++;const k=floor(T*(L.step||8)),z=seed*3.1+k*5.7,o=[],N=P.length;let s=0;for(let i=0;i<(closed?N:N-1);i++){const a=P[i],b=P[(i+1)%N],d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(d/40));for(let j=0;j<n;j++){const u=j/n,q=s+d*u;o.push([lerp(a[0],b[0],u)+(sin(q*.021+z)+.5*sin(q*.057+z*1.7))*L.wob*1.25,lerp(a[1],b[1],u)+(cos(q*.024+z*1.3)+.5*sin(q*.049+z*2.1))*L.wob*1.25]);}s+=d;}if(!closed)o.push(P[N-1]);return o;}   // a slow wander along the line, so curves stay smooth
const path=(P,closed)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));if(closed)x.closePath();};
const part=(P,p)=>{if(p>=1)return P;let t=0;const s=[];for(let i=1;i<P.length;i++){const d=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);s.push(d);t+=d;}let left=t*p;const o=[P[0]];for(let i=1;i<P.length;i++){if(left<=s[i-1]){const u=left/(s[i-1]||1);o.push([lerp(P[i-1][0],P[i][0],u),lerp(P[i-1][1],P[i][1],u)]);break;}left-=s[i-1];o.push(P[i]);}return o;};
const glow=(c,on)=>{x.shadowColor=on?c:'transparent';x.shadowBlur=on?26*U:0;};
/* shape(points,{fill,line,lw,open,p}): fill is the colour the thing would be in real life, each style decides what to do with it.
   p from 0 to 1 draws the outline on by hand, then lets the colour in. open:true is a line, not an area. */
export function shape(P0,o={}){const{fill,line,open=false,p=1,lw}=o;if(p<=0)return;const P=live(P0,!open),lead=L.line||(L.glow?(fill&&fill!=='#ffffff'?lit(fill):line?lit(line):C.light):null);x.save();x.lineJoin=x.lineCap='round';
 if(fill&&!open){const a=p>=1?1:lin(p,.7,1);x.globalAlpha*=a;path(P,true);
  if(L.shadow){x.shadowColor='rgba(40,28,14,.30)';x.shadowBlur=16*U;x.shadowOffsetX=5*U;x.shadowOffsetY=10*U;x.fillStyle=fill;x.fill();glow(0,0);x.shadowOffsetX=x.shadowOffsetY=0;x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.stroke();}
  else if(L.tint!==undefined){x.fillStyle=L.bg;x.fill();if(fill!=='#ffffff'){x.save();x.globalAlpha*=o.tint??L.tint;x.fillStyle=fill;x.fill();x.restore();if(L.hatch&&o.hatch!==false){x.save();x.clip();x.strokeStyle=fill;x.globalAlpha*=.75;x.lineWidth=5;const X=P.map(q=>q[0]),Y=P.map(q=>q[1]),x0=min(...X),x1=max(...X),y0=min(...Y),y1=max(...Y),h=y1-y0,g=17;x.beginPath();for(let i=x0-h;i<x1;i+=g){x.moveTo(i+sin(i)*3,y1);x.lineTo(i+h,y0);}x.stroke();x.restore();}}}
  else{x.fillStyle=fill;x.fill();}
  x.globalAlpha/=a||1;}
 const c=open?(L.line&&!o.keep?L.line:L.glow?mix(line||C.light,'#ffffff',.2):line||C.dark):lead||line;if(c){const w=lw||(open?(L.lw||8):L.lw||(line?6:0));if(w){if(L.glow)glow(lit(line||fill||C.light),1);if(open&&L.shadow){x.shadowColor='rgba(40,28,14,.25)';x.shadowBlur=8*U;x.shadowOffsetY=5*U;}x.strokeStyle=c;x.lineWidth=w;path(part(open?P:[...P,P[0]],p),false);x.stroke();}}x.restore();}
/* tube(points,width,colour): a thick soft line, for limbs, pipes and roads */
export function tube(P0,w,c,o={}){const P=live(P0,false);x.save();x.lineJoin=x.lineCap='round';path(P,false);if(L.line||L.glow){const e=L.line||lit(c);if(L.glow)glow(lit(c),1);x.strokeStyle=e;x.lineWidth=w+(L.lw||0)*1.6;x.stroke();glow(0,0);x.strokeStyle=L.tint!==undefined?mix(L.bg,c,L.tint+(L.hatch?.25:.05)):c;x.lineWidth=w-(L.tint!==undefined?1:0);x.stroke();}else{if(L.shadow){x.shadowColor='rgba(40,28,14,.28)';x.shadowBlur=9*U;x.shadowOffsetY=6*U;}x.strokeStyle=c;x.lineWidth=w;x.stroke();}x.restore();}
/* say(text,X,Y,size,{c,w,al,p}) writes in the scene, in a colour that reads in every style */
export function say(s,X,Y,z,o={}){const c=o.on?((L.tint!==undefined)?L.text:o.c||'#ffffff'):(L.tint!==undefined||!o.c?(o.keep?o.c:L.text):o.c);x.save();if(L.glow)glow(o.c||C.brand,1);const s2=o.p===undefined?s:s.slice(0,Math.ceil(s.length*clamp(o.p)));if(o.al==='center'&&o.p!==undefined&&o.p<1){const m=tw(s,z,o.w||800,o.f||FONT.display,o.ls||0);txt(s2,X-m/2,Y,z,{...o,al:'left',c});}else txt(s2,X,Y,z,{...o,c});x.restore();}
// ---- backdrop and camera
const BG={};function back0(){const k=name+L.bg;if(BG[k])return BG[k];const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),q=rng(11);g.fillStyle=L.bg;g.fillRect(0,0,W,H);
 if(name==='flat'){g.fillStyle=mix(L.bg,'#ffffff',.45);g.beginPath();g.arc(W*.78,H*.22,min(W,H)*.62,0,7);g.fill();}
 if(name==='paper'){for(let i=0;i<9000;i++){g.fillStyle=`rgba(${q()>.5?'255,255,255':'90,70,40'},${.03+q()*.05})`;g.fillRect(q()*W,q()*H,1+q()*2.5,1+q()*2.5);}}
 if(name==='ink'){g.fillStyle=mix(L.bg,C.brand,.16);const s=26*U;for(let a=0;a<W/s+1;a++)for(let b=0;b<H/s+1;b++){const r=(b/(H/s))*8.5*U;if(r>1){g.beginPath();g.arc((a+(b%2)/2)*s,b*s,r,0,7);g.fill();}}}
 if(L.grid){for(const[s,a]of[[30,.10],[150,.20]]){g.strokeStyle=`rgba(200,222,255,${a})`;g.lineWidth=1.2;g.beginPath();for(let i=W/2%(s*U);i<W;i+=s*U){g.moveTo(i,0);g.lineTo(i,H);}for(let i=H/2%(s*U);i<H;i+=s*U){g.moveTo(0,i);g.lineTo(W,i);}g.stroke();}}
 if(name==='neon'){const r=g.createRadialGradient(W/2,H*.62,0,W/2,H*.62,max(W,H)*.6);r.addColorStop(0,mix(C.brand,'#0A0B16',.62));r.addColorStop(1,'rgba(10,11,22,0)');g.fillStyle=r;g.fillRect(0,0,W,H);}
 return BG[k]=c;}
/* scene(t,{cx,cy,zoom,rot,drift,bg},draw): paints the backdrop, then runs draw() with the camera on cx,cy. Returns null, so a cut can return it directly */
export function scene(t,o,draw){const q={cx:0,cy:0,zoom:1,rot:0,drift:1,...o};T=t;seed=0;if(q.bg){x.fillStyle=q.bg;x.fillRect(0,0,W,H);}else x.drawImage(back0(),0,0);x.save();x.translate(W/2,H/2);x.scale(U*q.zoom,U*q.zoom);x.rotate(q.rot);x.translate(-q.cx-noise(t*.5,2)*5*q.drift,-q.cy-noise(t*.45,7)*4*q.drift);draw();x.restore();return null;}
export const at=(X,Y,s,draw,rot=0)=>{x.save();x.translate(X,Y);x.rotate(rot);x.scale(s,s);draw();x.restore();};
// a pop: scale from nothing with a little overshoot. at(X,Y,popIn(t,t0),()=>...)
export const popIn=(t,t0,d=.38,k=1.9)=>t<=t0?.0001:max(.0001,back(lin(t,t0,t0+d),k));
// ---- people. X,Y is the ground between the feet, about 430 units tall at s=1
const j2=(a,c,l,m,dir)=>{let dx=c[0]-a[0],dy=c[1]-a[1],d=hypot(dx,dy);const M=l+m-.5;if(d>M){dx*=M/d;dy*=M/d;d=M;c=[a[0]+dx,a[1]+dy];}const u=(l*l-m*m+d*d)/(2*d||1),h=Math.sqrt(max(0,l*l-u*u));return[[a[0]+dx/d*u-dy/d*h*dir,a[1]+dy/d*u+dx/d*h*dir],c];};
/* guy({x,y,s,dir,skin,hair,style,top,pants, r:[x,y], l:[x,y], walk, sit, lean, tilt, look:[x,y], open, smile, brow, lid, glasses})
   r and l are the hands, measured from the shoulders: [40,120] hangs down, [90,-90] is up. dir -1 faces left */
export function guy(o){const q={x:0,y:0,s:1,dir:1,skin:'#E8B594',hair:'#3a2a22',style:'short',top:C.brand,pants:C.dark,r:[46,118],l:[-46,118],lean:0,tilt:0,look:[.5,0],open:0,smile:.6,brow:0,lid:.1,...o};
 at(q.x,q.y,q.s,()=>{x.scale(q.dir,1);const w=q.walk,hip=[0,-150+(w!==undefined?abs(sin(w))*-7:0)],foot=s=>w===undefined?[s*26,-8]:[sin(w+(s>0?0:PI))*52,-8-max(0,cos(w+(s>0?0:PI)))*24];
  if(q.sit){for(const s of[-1,1])tube([[s*14,-150],[70+s*6,-152],[72+s*6,-12]],40,q.pants);}else for(const s of[-1,1]){const h=[s*18,hip[1]],f=foot(s),[k,e]=j2(h,f,74,74,-1);tube([h,k,e],40,q.pants);tube([[e[0]-2,e[1]+2],[e[0]+22,e[1]+2]],24,mix(q.pants,'#000000',.35));}
  x.translate(0,hip[1]+150);x.translate(0,-150);x.rotate(q.lean);x.translate(0,150);
  const arm=(s,h)=>{const a=[s*44,-268],[e,c]=j2(a,[a[0]+h[0]-s*44*0,a[1]+h[1]],66,66,s*(h[1]<0?-1:1));tube([a,e,c],32,mix(q.top,'#000000',s<0?.14:.05));shape(oval(c[0],c[1],19),{fill:q.skin,hatch:false});};
  arm(-1,q.l);shape(curve([[-52,-292],[0,-304],[52,-292],[58,-210],[50,-138],[0,-132],[-50,-138],[-58,-210]],true),{fill:q.top});
  if(q.collar!==false)shape([[-18,-300],[18,-300],[0,-262]],{fill:'#ffffff',hatch:false});tube([[0,-296],[0,-316]],30,q.skin);
  at(0,-318,1,()=>{const H0=q.hair,h=q.style;
   if(h==='bun')shape(oval(-14,-150,27),{fill:H0});if(h==='bob')shape(rect(-6,-52,150,122,56),{fill:H0});if(h==='pony')shape(curve([[-50,-96],[-104,-78],[-96,-8],[-74,-30],[-52,-58]],true),{fill:H0});
   shape(oval(0,-58,64,67),{fill:q.skin,hatch:false,tint:L.glow?.5:L.tint});shape(oval(-48,-52,12,15),{fill:q.skin,hatch:false,tint:L.glow?.5:L.tint});
   if(h==='curly'){for(let i=0;i<9;i++){const a=PI*.96+i/8*PI*1.02;shape(oval(cos(a)*56-4,-72+sin(a)*52,25),{fill:H0,hatch:false});}shape(oval(-6,-104,44,26),{fill:H0,hatch:false});}
   else if(h!=='bald')shape(curve([[-68,-52],[-66,-96],[-32,-130],[18,-130],[60,-100],[64,-78],[24,-92],[-24,-88],[-44,-66],[-50,-40]],true),{fill:H0});
   const ex=q.look[0]*7,ey=q.look[1]*7,dk=L.grid?L.text:L.line||'#1b1c22';for(const e of[4,42]){x.fillStyle=L.grid?L.bg:'#ffffff';x.beginPath();x.ellipse(e,-62,13,15,0,0,7);x.fill();if(L.line){x.strokeStyle=dk;x.lineWidth=2.5;x.stroke();}x.fillStyle=dk;x.beginPath();x.arc(e+ex,-62+ey,7,0,7);x.fill();if(q.lid>.15){x.fillStyle=L.glow?mix(L.bg,q.skin,.5):L.tint!==undefined?mix(L.bg,q.skin,L.tint):q.skin;x.beginPath();x.rect(e-15,-80,30,33*q.lid);x.fill();}
    x.strokeStyle=dk;x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(e-12,-88-q.brow*9-(e<20?q.worry||0:0)*-7);x.lineTo(e+12,-88-q.brow*9+(e<20?-1:1)*(q.worry||0)*7);x.stroke();if(q.glasses){x.lineWidth=4;x.beginPath();x.arc(e,-62,19,0,7);x.stroke();}}
   x.strokeStyle=dk;x.fillStyle=L.line?dk:'#6b1f2a';x.lineWidth=5;if(q.open>.08){x.beginPath();x.ellipse(24,-26,12,4+q.open*14,0,0,7);x.fill();}else{x.beginPath();x.moveTo(8,-27-min(0,q.smile)*8);x.quadraticCurveTo(24,-27+q.smile*17,42,-29-min(0,q.smile)*8);x.stroke();}
  },q.tilt);
  arm(1,q.r);});}
export const blink=(t,s=0)=>((t*.93+s*1.37+.4)%3.1)<.13?1:.1;
// ---- props. Each is drawn round 0,0, so place it with at(). p draws it on
const W0='#ffffff';
export const desk=(w=520,p=1)=>{shape(rect(0,8,w,22,8),{fill:C.wood,p});for(const s of[-1,1])shape(rect(s*(w/2-34),110,20,184,4),{fill:mix(C.wood,'#ffffff',.35),p});};
export const laptop=(p=1,c=C.brand)=>{shape(rect(0,-70,190,124,10),{fill:'#39404e',p});shape(rect(0,-70,168,102,4),{fill:c,p});shape(rect(0,0,226,14,7),{fill:'#9AA5B5',p});};
export const envelope=(p=1,c=W0)=>{shape(rect(0,0,150,100,8),{fill:c,line:C.light,p});shape([[-70,-44],[0,14],[70,-44]],{open:true,line:C.accent,lw:6,p});};
export const paperSheet=(p=1,n=4)=>{shape(rect(0,0,130,170,6),{fill:W0,line:C.light,p});for(let i=0;i<n;i++)shape([[-44,-50+i*32],[i===n-1?14:44,-50+i*32]],{open:true,line:C.light,lw:8,p:lin(p,.4+i*.12,.6+i*.12)});};
export const gear=(r=70,n=9,a=0,c=C.brand,p=1)=>{const P=[];for(let i=0;i<n*4;i++){const q=a+i/(n*4)*PI*2,R=(i%4<2)?r:r*.78;P.push([cos(q)*R,sin(q)*R]);}shape(P,{fill:c,p});shape(oval(0,0,r*.32),{fill:L.tint!==undefined?L.bg:mix(c,'#ffffff',.8),p,hatch:false});};
export const building=(w=140,h=240,c=C.brand,p=1)=>{shape(rect(0,-h/2,w,h,6),{fill:c,p});for(let i=0;i<floor((h-40)/46);i++)for(const s of[-1,0,1])shape(rect(s*w*.28,-h+38+i*46,w*.16,22,3),{fill:mix(c,'#ffffff',.72),p:lin(p,.6,1),hatch:false});};
export const shop=(p=1,c=C.accent)=>{shape(rect(0,-80,240,160,4),{fill:W0,line:C.light,p});shape(rect(62,-52,70,104,3),{fill:C.dark,p});shape(rect(-46,-66,106,64,3),{fill:C.light,p,hatch:false});for(let i=0;i<6;i++)shape(rect(-110+i*44,-168,44,44,2),{fill:i%2?W0:c,p});};
export const cloud=(p=1,c=W0)=>shape(curve([[-90,20],[-84,-24],[-40,-34],[-14,-68],[40,-62],[58,-26],[96,-14],[92,24],[40,34],[-40,34]],true),{fill:c,line:C.light,p});
export const coin=(r=44,s='$',p=1)=>{shape(oval(0,0,r),{fill:C.gold,p});shape(oval(0,0,r*.76),{line:mix(C.gold,'#7a4a00',.4),lw:4,p});say(s,0,r*.36,r*1.02,{al:'center',c:'#7a4a00',a:lin(p,.7,1)});};
export const box=(s=130,p=1,c=C.wood)=>{shape(rect(0,-s/2,s,s,4),{fill:c,p});shape(rect(0,-s/2,s*.2,s,0),{fill:mix(c,'#ffffff',.4),p,hatch:false});};
export const bulb=(on=1,p=1)=>{shape(oval(0,-34,48),{fill:on>.5?C.gold:C.light,p});shape(rect(0,26,40,32,6),{fill:'#8C97A8',p});if(on>.5)for(let i=0;i<7;i++){const a=PI+i/6*PI;shape([[cos(a)*70,-34+sin(a)*70],[cos(a)*96,-34+sin(a)*96]],{open:true,line:C.gold,lw:8,keep:1});}};
export const clock=(h=0,r=74,p=1)=>{shape(oval(0,0,r),{fill:W0,line:C.dark,lw:8,p});shape([[0,0],[sin(h/12*PI*2)*r*.45,-cos(h/12*PI*2)*r*.45]],{open:true,lw:9,p});shape([[0,0],[sin(h*PI*2)*r*.7,-cos(h*PI*2)*r*.7]],{open:true,line:C.accent,lw:6,p});};
export const pin=(c=C.accent,p=1)=>{shape(curve([[0,0],[-44,-66],[-32,-118],[0,-132],[32,-118],[44,-66]],true),{fill:c,p});shape(oval(0,-82,15),{fill:W0,p,hatch:false});};
export const truck=(roll=0,p=1,c=C.brand)=>{shape(rect(-34,-78,190,112,8),{fill:c,p});shape([[66,-100],[112,-100],[140,-58],[140,-22],[66,-22]],{fill:C.accent,p});for(const X of[-80,96]){shape(oval(X,-14,26),{fill:C.dark,p});shape([[X,-14],[X+cos(roll)*20,-14+sin(roll)*20]],{open:true,line:'#ffffff',lw:5});}};
export const tick=(p=1,r=46,c=C.brand)=>{shape(oval(0,0,r),{fill:c,p:min(1,p*1.6)});shape([[-r*.42,r*.02],[-r*.1,r*.34],[r*.46,-r*.32]],{open:true,line:'#ffffff',lw:r*.2,p:lin(p,.4,1)});};
export const cross=(p=1,r=46,c=C.accent)=>{shape(oval(0,0,r),{fill:c,p:min(1,p*1.6)});for(const s of[-1,1])shape([[-r*.34*s,-r*.34],[r*.34*s,r*.34]],{open:true,line:'#ffffff',lw:r*.2,p:lin(p,.4,1)});};
export const bubble=(s,w=330,h=120,o={})=>{const{c=W0,z=42,p=1,side=-1}=o;shape([...rect(0,0,w,h,26)],{fill:c,line:C.light,p});shape([[side*w*.24-18,h/2-7],[side*w*.24+22,h/2-7],[side*w*.34,h/2+36]],{fill:c,p,hatch:false});say(s,0,z*.35,z,{al:'center',w:700,f:FONT.body,c:c===W0?C.dark:W0,on:c!==W0,a:lin(p,.7,1)});};
export function arrow(a,b,o={}){const{p=1,c=C.accent,lw=10,bend=0}=o,m=[(a[0]+b[0])/2-(b[1]-a[1])*bend,(a[1]+b[1])/2+(b[0]-a[0])*bend],P=curve([a,m,b],false,14);shape(P,{open:true,line:c,lw,p,keep:1});if(p>.9){const q=P[P.length-4],d=Math.atan2(b[1]-q[1],b[0]-q[0]);for(const s of[-1,1])shape([[b[0]-cos(d+s*.5)*34,b[1]-sin(d+s*.5)*34],b],{open:true,line:c,lw,keep:1});}}
/* bars([[label,value],...],p,{w,h,hot}) and trend([v,...],p,{w,h}): grow with p. Only ever feed them real numbers, or mark the shot as an example */
export function bars(D,p,o={}){const{w=760,h=420,hot=-1,unit=''}=o,m=max(...D.map(d=>d[1])),n=D.length,g=w/n;shape([[-w/2,0],[w/2,0]],{open:true,lw:6,p:min(1,p*3)});D.forEach(([s,v],i)=>{const u=out(lin(p,.1+i*.6/n,.45+i*.6/n)),X=-w/2+g*(i+.5),b=max(2,h*v/m*u);if(u>0)shape(rect(X,-b/2,g*.6,b,6),{fill:i===hot?C.accent:C.brand});say(String(s),X,48,34,{al:'center',w:600,f:FONT.body,c:C.dark});if(u>0)say(Math.round(v*u).toLocaleString('en-US')+unit,X,-b-18,40,{al:'center',c:i===hot?C.accent:C.dark});});}
export function trend(D,p,o={}){const{w=760,h=380,c=C.accent}=o,m=max(...D),P=D.map((v,i)=>[-w/2+w*i/(D.length-1),-h*v/m]);shape([[-w/2,-h],[-w/2,0],[w/2,0]],{open:true,lw:6,p:min(1,p*3)});const u=sm(lin(p,.2,1));shape(P,{open:true,line:c,lw:14,p:u,keep:1});if(u>0){const q=part(P,u);const e=q[q.length-1];shape(oval(e[0],e[1],17),{fill:c});}}
