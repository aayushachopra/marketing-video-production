// The style sampler: one small scene in every style. Six are 2D (two.js), five are 3D (kit.js looks).
import {W,H,V,C,FONT,setLook,mix,rbox,cyl,sph,grp,label,stage,clamp,lerp,lin,sm,io,out,back,sin,cos,PI,min,max,floor} from '../../src/kit.js';
import {person,robot} from '../../src/people.js';
import {S,x,look,once,txt,film} from '../../src/runtime.js';
import {setStyle,scene,at,popIn,shape,rect,curve,guy,blink,shop,truck,box,cloud,building,pin,HX,HY,L} from '../../src/two.js';
import {punch,card,wipe} from '../../src/type.js';
const TWO=['flat','paper','ink','sketch','blueprint','neon'],THREE_D=['toy','clay','toon','lowpoly','night'];
const NOTE={flat:'clean product and tech films',paper:'warm, handmade, story led',ink:'funny and loud',sketch:'explaining an idea step by step',blueprint:'how something is built',neon:'launches, games, night life',toy:'friendly business stories',clay:'charming and premium',toon:'comic energy in 3D',lowpoly:'games and big worlds',night:'dramatic reveals'};
// ---- the scene in 2D: a shop ships a parcel
const two=n=>t=>{setStyle(n);const e=t-S[n].t0+.15,d=n==='sketch'||n==='blueprint',p=(a,b)=>d?lin(e,a,b):1,g=(a)=>d?1:popIn(e,a,.4,1.5);return scene(t,{cy:-60,zoom:lerp(1.12,1.18,lin(e,0,2.8))},()=>{
 at(560,-330+sin(t)*6,.9,()=>cloud(p(.5,1.0)));at(-40,-400,.7,()=>cloud(p(.6,1.1)));
 [[30,140,220],[190,130,330],[345,150,190]].forEach(([X,w,h],i)=>at(X,250,g(.05+i*.07),()=>building(w,h,mix(C.brand,'#ffffff',.18+.14*i),p(.2+i*.12,.9+i*.12))));
 shape(curve([[-1100,262],[-400,252],[300,258],[1100,250]]),{open:true,lw:8,p:p(0,.5)});
 at(-480,250,1.35*g(0),()=>shop(p(.1,.9)));
 const r=io(lin(e,1.0,2.5));at(lerp(330,640,r),254,1.25*g(.15),()=>truck(r*9,p(.5,1.2)));
 if(!d||e>.75)guy({x:-190,y:254,s:.86*(d?1:g(.1)),skin:'#E3AD88',hair:'#2b211d',style:'bun',top:C.accent,pants:C.dark,r:e<1.15?[74,66]:[96,-40+16*sin(t*12)],l:[-44,116],look:[.8,0],smile:1,lid:blink(t)});
 const b=sm(lin(e,.75,1.15));if(e<1.15&&(!d||e>.75))at(lerp(-98,290,b),lerp(84,140,b)-sin(b*PI)*130,.6,()=>box(120));at(560,-40+Math.abs(sin(t*3))*-14,g(.5),()=>pin(C.accent,p(1.0,1.4)));});};
// ---- the scene in 3D: a person hands a parcel to a robot
const SET={};const build=n=>{if(SET[n])return SET[n];setLook(n);const s=stage({size:6}),o=person({style:'bun',hair:'#4a2c22',skin:'#E3AD88',top:C.accent,pants:C.dark,shirt:'#ffffff'}),r=robot(),b=grp(0,0,0,rbox(.5,.4,.44,.03,C.wood),rbox(.12,.41,.45,.005,mix(C.wood,'#ffffff',.45)));s.add(o.g,r.g,b);
 const sh=grp(-2.2,0,-1.5,rbox(2.2,1.9,1.2,.05,'#ffffff',0,.95,0),rbox(.6,1.2,.06,.02,C.dark,.62,.6,.62),rbox(.95,.7,.06,.02,C.light,-.42,1.0,.62));for(let i=0;i<6;i++)sh.add(rbox(.38,.1,.7,.03,i%2?'#ffffff':C.accent,-.95+i*.38,1.72,.85,.35));s.add(sh);
 [[1.3,2.2],[2.5,3.0],[3.6,1.8]].forEach(([X,h],i)=>{s.add(rbox(.95,h,.95,.05,mix(C.brand,'#ffffff',.12*i),X,h/2,-2.3));for(let k=0;k<floor(h/.45);k++)s.add(rbox(.62,.16,.04,.005,C.light,X,.35+k*.42,-1.81));});
 for(const[X,h]of[[-3.7,.9],[4.3,.75]])s.add(cyl(.07,.09,.5,C.wood,X,.25,-.6),sph(.5,'#5DBB8A',X,h,-.6));r.g.scale.setScalar(1.25);return SET[n]={s,o,r,b};};
const three=n=>t=>{setLook(n);const{s,o,r,b}=build(n),e=t-S[n].t0+.15,g=io(lin(e,.6,1.25));o.stand();o.g.position.set(-.85,0,.4);o.g.rotation.y=.75;const w=sm(lin(e,1.3,1.6));o.hand(1,lerp(.14,.5,w),lerp(.3,.84+.05*sin(t*13),w),lerp(.42,.12,w));o.hand(-1,lerp(-.14,-.3,w),lerp(.3,-.04,w),lerp(.42,.08,w));o.face({smile:1,brow:.5,lid:o.blink(t),lx:.3});o.head(0,.1,.05*sin(t*3));
 r.g.position.set(1.25,.06+.03*Math.abs(sin(t*4)),.4);r.g.rotation.y=-.6;r.set(1,(t%2)<.1);const h=sm(lin(e,.7,1.15));r.hand(1,.14,lerp(-.1,.12,h),lerp(.12,.36,h));r.hand(-1,-.14,lerp(-.1,.12,h),lerp(.12,.36,h));b.position.set(lerp(-.42,.86,g),lerp(.96,.72,g)+sin(g*PI)*.75,lerp(.83,.95,g));b.rotation.set(0,lerp(.75,-.6,g),g*PI*2);
 look(t,lerp(-.9,.9,lin(e,0,2.7)),2.35,7.4,.2,1.35,0,36);return s;};
const id=k=>S[k].t0-.15,cuts=[{t0:0,f:t=>{setStyle('flat');card(C.dark);punch('s0',t,{hot:['eleven'],height:.5});return null;},dark:1},...TWO.map(n=>({t0:id(n),f:two(n)})),...THREE_D.map(n=>({t0:id(n),f:three(n)})),{t0:id('end'),f:t=>{card(C.accent);punch('end',t,{mode:'rise',height:.5});return null;},dark:1}];
film({cuts,over:t=>{for(const n of[...TWO,...THREE_D])if(t>=id(n)&&t<S[n].t1+.1){const u=out(lin(t,id(n)+.1,id(n)+.5)),dk=['blueprint','neon','night'].includes(n);x.save();x.globalAlpha=u;txt(n,90,150-(1-u)*30,92,{c:dk?'#ffffff':C.dark,ls:-3});txt(NOTE[n],94,206-(1-u)*30,34,{w:500,f:FONT.body,c:dk?'#ffffff':C.dark,a:.75});x.restore();}cuts.slice(1).forEach((c,i)=>wipe(t,c.t0,i%2?C.brand:C.accent,i%2?-1:1));}});
