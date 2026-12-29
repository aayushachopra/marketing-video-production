// Starter film: the old way, a collapse, the fix, the name. Replace the story, keep the habits:
// build each set once, pose everything from t alone, and hang every moment on a word with wt().
import {W,H,V,C,FONT,mat,mesh,sph,cyl,tor,puck,rbox,grp,label,stage,clamp,lerp,sm,lin,back,out,io,noise,rng,sin,cos,PI,abs,min,max,floor} from '../../src/kit.js';
import {person,robot} from '../../src/people.js';
import {S,wt,amp,x,K,look,mixv,once,txt,tw,rise,rr,film} from '../../src/runtime.js';
const fall=S.q1.t1+.7,CLERK={style:'bun',hair:'#5a2f22',skin:'#E9B795',top:C.accent,pants:'#22304a',shirt:'#fff'},VISITOR={style:'side',hair:'#aeb6c2',skin:'#E3B08E',top:'#3a4456',pants:'#2a3344',shirt:'#fff',tie:'#8fa3c4',glasses:1};
// ---- set 1: the desk and the tower
const DESK=once(()=>{const s=stage({size:6}),q=rng(7),P=[];s.add(rbox(2.6,.1,1.1,.04,C.wood,0,.8,0),rbox(.1,.78,.9,.02,'#fff',-1.15,.39,0),rbox(.1,.78,.9,.02,'#fff',1.15,.39,0));
 for(let i=0;i<34;i++){const m=rbox(.62+.1*q(),.05,.46,.01,i%5===2?C.light:'#ffffff');s.add(m);P.push({m,y:.88+i*.055,r:(q()-.5)*.5,vx:(q()-.35)*3,vz:q()*2.4+.3,s:q()*6});}
 const o=person(CLERK),b=person(VISITOR);s.add(o.g,b.g);o.g.position.set(-.95,0,-.8);return{s,P,o,b};});
function desk(t,f){const O=DESK(),e=t-fall,{o,b}=O;
 O.P.forEach((p,i)=>{const sway=noise(t*1.6,2)*.0035*i*i*.06;if(e<=0){p.m.position.set(.35+sway,p.y,0);p.m.rotation.set(0,p.r,0);}
  else{const u=max(0,e-(34-i)*.012),y=max(.03+i*.004,p.y+u*1.4-4.2*u*u),k=min(u,.95);p.m.position.set(.35+sway+p.vx*k*1.3,y,p.vz*k*1.2);const l=y<=.04+i*.004;p.m.rotation.set(l?0:u*4+p.s,p.r+k*2,l?0:u*3);}});
 o.stand();o.g.rotation.y=.35;const h=clamp(e*3);o.hand(1,lerp(.44,.3,h),lerp(.62,.72,h),lerp(.42,.1,h));o.hand(-1,-.3,lerp(.0,.72,h),.12);
 o.head(-.05,e>0?.5:.25+.1*sin(t*2),0);o.face(e>0?{open:lin(e,0,.15)*(1-lin(e,1.1,1.4))*.8,brow:1,ang:-.7,lid:0,smile:-.7,lx:.5,ly:-.4}:{smile:-.4,brow:.6,ang:-.6,lid:o.blink(t),lx:.7,ly:.4});
 const w=lin(t,S.q1.t0-.8,S.q1.t0+.1);b.stand();b.g.position.set(lerp(4.2,2.05,sm(w)),0,.35);b.g.rotation.y=-1.0;if(w<1&&w>0)b.walk(t*11,1-sm(lin(w,.8,1)));const a=amp('old',t);b.head(0,-.1,a*.04);b.face({open:a>.14?a*.9:0,smile:a>.14?0:.3,brow:e>0?.9:.2,ang:.2,lid:b.blink(t,2,.2),lx:-.4});
 if(e>.15&&e<.7)K.shake=.05*(1-(e-.15)/.55);f(O);return O.s;}
const sOpen=t=>desk(t,()=>{const u=io(lin(t,.2,S.q1.t0-.6));look(t,...mixv([-.2,2.2,3.4],[.6,2.2,6.6],u),...mixv([-.25,1.75,0],[.45,1.45,0],u),35);});
const sAsk=t=>desk(t,()=>look(t,.9,2.0,6.3,.75,1.35,0,34));
const sAfter=t=>desk(t,()=>look(t,-.2,1.9,4.2,-.2,1.35,-.3,34));
// ---- set 2: one place
const WALL=once(()=>{const s=stage({size:7}),c=[];for(let i=0;i<40;i++){const g=grp((i%8-3.5)*.72,.75+floor(i/8)*.52,-1.2,rbox(.62,.42,.08,.04,i%3===1?C.brand:i%3===2?C.dark:'#ffffff'),rbox(.34,.05,.02,.008,i%3?'#ffffff':C.light,-.06,.05,.05));s.add(g);c.push(g);}s.add(rbox(6.2,3.0,.1,.06,C.soft,0,1.8,-1.32));
 const r=robot(),o=person(CLERK),p=person({style:'curly',hair:'#241a18',skin:'#8A5A3C',top:C.brand,pants:C.dark});r.g.position.set(-1.5,.05,.5);o.g.position.set(1.9,0,.5);p.g.position.set(.3,0,.6);s.add(r.g,o.g,p.g);return{s,c,r,o,p};});
const sWall=t=>{const O=WALL(),a=S.c1.t0-.1,b=wt('c1','place',0,2);O.c.forEach((g,i)=>g.scale.setScalar(max(.001,back(lin(t,a+(b-a)*i/44,a+(b-a)*i/44+.3),2))));
 O.r.set(1,t%2.3<.12);O.r.hand(1,.34,.35+.06*sin(t*8),.12);O.r.hand(-1,-.3,-.1,.1);const ch=sm(lin(t,wt('c1','team')-.1,wt('c1','team')+.2));for(const[q,i]of[[O.o,0],[O.p,1]]){q.stand();q.g.rotation.y=i?.1:-.3;q.hand(1,lerp(.34,.52,ch),lerp(-.04,.84+.05*sin(t*14+i),ch),.08);q.hand(-1,-lerp(.34,.52,ch),lerp(-.04,.84+.05*sin(t*13+i),ch),.08);q.face({smile:1,brow:.4,open:0,lid:q.blink(t,i)});}
 const u=io(lin(t,a,S.c1.t1));look(t,lerp(-1.2,.5,u),2.2,lerp(6.6,7.6,u),0,1.75,0,36);return O.s;};
// ---- end card, 2D only
const sEnd=t=>{x.fillStyle=C.dark;x.fillRect(0,0,W,H);const a=S.d1.t0-.3,m=W*.08;rise('Your Company',m,H*.46,H>W?110:150,t,a+.3,{w:900,c:'#fff',ls:-4});rise('Nothing falls through.',m+4,H*.46+80,46,t,wt('d1','nothing')-.1,{f:FONT.body,w:600,c:C.light});const v=out(lin(t,S.d1.t1-.2,S.d1.t1+.2));if(v>0){x.save();x.globalAlpha=v;const l='yourcompany.com';rr(m,H*.46+130,tw(l,34,600,FONT.mono)+72,84,12,C.accent);txt(l,m+36,H*.46+184,34,{w:600,f:FONT.mono,c:'#fff'});x.restore();}return null;};
function over(t){const a=S.c1.t0-.1,b=S.d1.t0-.3;if(t>=a&&t<b){const n=floor(40*lin(t,a,wt('c1','place',0,2))+.001);txt(String(n),W*.05,H*.17,150,{w:900,c:C.accent,ls:-5});rise('orders, one place',W*.05+tw('40',150,900,FONT.display,-5)+24,H*.17,54,t,wt('c1','orders')-.1,{w:800});}}
film({over,cuts:[{t0:0,f:sOpen},{t0:S.q1.t0-.8,f:sAsk},{t0:S.b1.t0-.3,f:sAfter},{t0:S.c1.t0-.2,f:sWall},{t0:S.d1.t0-.3,f:sEnd,dark:true}],
 irises:[[S.c1.t0-.2,W/2,H/2,C.brand],[S.d1.t0-.3,W/2,H/2,C.dark]],captions:{hideFrom:S.d1.t0-.2,style:{old:{bg:'#4a566b',fg:'#fff'}}}});
