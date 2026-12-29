import {LOOK,THREE,V,C,mat,flat,mesh,sph,caps,cyl,tor,grp,rod,stick,ik,rbox,clamp,lerp,sin,cos,PI,abs,max,min} from './kit.js';
const lathe=(k,p)=>k[p.join()+LOOK.name]||(k[p.join()+LOOK.name]=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),LOOK.name==='lowpoly'?9:36)),LG={};
export function person(o={}){
 const q={skin:'#E8B594',hair:'#3a2a22',style:'short',top:C.brand,pants:C.dark,shoe:'#22304a',shirt:null,glasses:0,tie:null,...o};
 const g=grp(),up=grp(0,.58,0),hd=grp(0,.64,0);g.add(up);up.add(hd);
 const P={g,up,hd,q};
 up.add(mesh(lathe(LG,[[0,-.06],[.17,-.05],[.215,.02],[.235,.14],[.232,.3],[.2,.46],[.13,.56],[.075,.6],[0,.61]]),q.top));
 up.add(cyl(.075,.085,.12,q.skin,0,.62,0));
 if(q.shirt){const s=new THREE.Shape();s.moveTo(-.08,0);s.lineTo(.08,0);s.lineTo(0,-.27);s.closePath();up.add(mesh(new THREE.ShapeGeometry(s),mat(q.shirt,{side:2}),0,.56,.152,-.36));}
 if(q.tie){up.add(rbox(.045,.24,.02,.008,q.tie,0,.42,.21,-.16));}
 // head
 const top=grp(0,.3,0);P.top=top;
 hd.add(sph(.3,q.skin,0,.3,0,1,1.05,.96));for(const s of[-1,1])hd.add(sph(.06,q.skin,s*.295,.27,0,.6,1,.9));
 hd.add(sph(.035,new THREE.Color(q.skin).multiplyScalar(.9).getStyle(),0,.255,.292,1,.85,.9));
 const cap=(r,th,rx,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,36,20,0,PI*2,0,th),mat(q.hair,{side:2}),0,0,0,rx);m.scale.set(sx,sy,sz);return m;};
 hd.add(top);const h=q.hair;
 if(q.style!=='bald')top.add(cap(.322,1.5,-.42,1.02,1.08,1.03));
 if(q.style==='bun'){top.add(sph(.13,h,0,.36,-.1),tor(.07,.022,q.band||C.white,0,.275,-.075,1.3),sph(.1,h,.1,.175,.205,1.55,.62,.42),sph(.1,h,-.15,.17,.185,.9,.62,.5));}
 if(q.style==='bob'){for(const s of[-1,1])top.add(caps(.085,.2,h,s*.285,-.08,-.05));top.add(sph(.29,h,0,-.06,-.12,1.02,1.1,.8),sph(.1,h,.1,.23,.2,1.8,.55,.6));}
 if(q.style==='side'){top.add(sph(.13,h,.09,.25,.15,1.7,.6,.9),sph(.1,h,-.17,.22,.13,1,.6,.9));}
 if(q.style==='curly')for(let i=0;i<22;i++){const a=i*2.4,y=.05+.3*(1-(i/22)),r=Math.sqrt(max(0,.115-(y*y*.85)));top.add(sph(.095,h,cos(a)*r*.98,y+.02,sin(a)*r*.85-.07));}
 if(q.style==='pony'){top.add(sph(.1,h,0,.12,-.34),caps(.075,.24,h,0,-.08,-.4,.25),sph(.1,h,-.1,.225,.2,1.8,.5,.6));}
 if(q.style==='flat')top.add(rbox(.5,.16,.46,.06,h,0,.26,-.03));
 P.eyes=[];P.brow=[];
 for(const s of[-1,1]){const e=grp(s*.112,.33,.262);e.rotation.y=s*.34;const w=sph(.07,mat('#ffffff',{roughness:.3}),0,0,0,1,1.18,.42),p=sph(.036,mat('#141a26',{roughness:.2}),0,0,.024,1,1.1,.45),k=sph(.011,flat('#ffffff'),.012,.018,.041);const lid=mesh(new THREE.SphereGeometry(.077,24,14,0,PI*2,0,PI/2),mat(q.skin),0,0,0);lid.scale.set(1,1.18,.5);e.add(w,p,k,lid);hd.add(e);P.eyes.push({e,p,k,lid});
  const b=caps(.016,.085,q.brow||(q.style==='bald'?'#777':h),s*.115,.452,.268,0,0,PI/2);b.castShadow=false;hd.add(b);P.brow.push(b);}
 const mo=grp(0,.145,.262);mo.rotation.x=.18;const mi=sph(.07,mat('#5a1f26'),0,0,0,1,1,.35),tg=sph(.045,mat('#e8787a'),0,-.03,.012,1,.6,.35),sml=tor(.075,.011,mat('#5a2a2a'),0,.055,.016,0,0,PI+.55,PI-1.1);mo.add(mi,tg,sml);hd.add(mo);P.mo=mo;
 if(q.glasses){for(const s of[-1,1])hd.add(tor(.092,.011,'#1c2536',s*.118,.33,.305,0,s*.22,0));hd.add(rbox(.05,.014,.014,.005,'#1c2536',0,.34,.325));}
 if(q.beard!==undefined){P.beard=sph(.2,h,0,.1,.13,1.05,.01,.72);hd.add(P.beard);}
 // limbs
 const L=(c,r)=>{const a=rod(r,c),b=rod(r,c),j=sph(r,c,0,0,0);return{a,b,j};};
 P.arm={};P.leg={};
 for(const s of[-1,1]){const A=L(q.top,.062);const hnd=sph(.075,q.skin,0,0,0),cuff=sph(.064,q.top,0,0,0),sh=sph(.082,q.top,s*.2,.47,0);up.add(A.a,A.b,A.j,hnd,cuff,sh);P.arm[s]={...A,h:hnd,cuff};
  const B=L(q.pants,.078);const ft=grp(0,0,0,caps(.066,.11,q.shoe,0,0,.045,PI/2));g.add(B.a,B.b,B.j,ft);P.leg[s]={...B,f:ft};}
 P.hand=(s,x,y,z,pole)=>{const c=x.isVector3?x:V(x,y,z),a=V(s*.2,.47,0),[j,e]=ik(a,c,.27,.27,pole||V(s*.7,-.6,-.5)),A=P.arm[s];stick(A.a,a,j);stick(A.b,j,e);A.j.position.copy(j);A.h.position.copy(e);A.cuff.position.copy(e).lerp(j,.12);return e;};
 P.handW=(s,w,pole)=>{g.updateMatrixWorld(true);return P.hand(s,up.worldToLocal(w.clone()),0,0,pole);};
 P.handPos=s=>{g.updateMatrixWorld(true);return P.arm[s].h.getWorldPosition(V());};
 P.foot=(s,x,y,z,r=0)=>{const a=V(s*.1,.58,0),[j,e]=ik(a,V(x,y+.07,z),.27,.27,V(0,0,1)),B=P.leg[s];stick(B.a,a,j);stick(B.b,j,e);B.j.position.copy(j);B.f.position.set(e.x,e.y-.005,e.z);B.f.rotation.x=r;};
 P.face=(o={})=>{const f={lx:0,ly:0,open:0,smile:.6,brow:0,ang:0,lid:.12,w:1,...o};
  P.eyes.forEach(({p,k,lid})=>{p.position.set(f.lx*.03,f.ly*.034,.024);k.position.set(f.lx*.03+.012,f.ly*.034+.018,.041);lid.rotation.x=lerp(-1.35,.18,clamp(f.lid));lid.visible=f.lid>.02;});
  P.brow.forEach((b,i)=>{const s=i?1:-1;b.position.y=.452+f.brow*.05;b.rotation.z=PI/2+s*-f.ang*.5;});
  const op=clamp(f.open);mi.visible=tg.visible=op>.06;mi.scale.set(f.w*(1.05-.2*op),.12+op*.95,.35);tg.visible=op>.35;tg.position.y=-.022-op*.03;sml.visible=op<=.06;
  const fl=f.smile<0;sml.rotation.z=fl?.55:PI+.55;sml.position.y=fl?-.05:.055;sml.scale.set(1,max(.12,abs(f.smile)),1);sml.position.y*=max(.12,abs(f.smile));};
 P.blink=(t,s=0,b=.1)=>{const x=(t*.93+s*1.37+.4)%3.1;return x<.13?1:b;};
 P.head=(x=0,y=0,z=0)=>hd.rotation.set(x,y,z);
 P.stand=()=>{g.position.y=0;for(const s of[-1,1]){P.foot(s,s*.1,0,0);P.hand(s,s*.3,-.04,.06);}up.rotation.set(0,0,0);up.position.y=.58;P.head();P.face();};
 P.sit=(y=.0)=>{for(const s of[-1,1]){P.foot(s,s*.12,-.02,.3);}};
 P.walk=(ph,a=1)=>{up.position.y=.58+abs(sin(ph))*.03*a;up.rotation.z=sin(ph)*.05*a;up.rotation.x=.06*a;for(const s of[-1,1]){const c=ph+(s>0?0:PI);P.foot(s,s*.09,max(0,cos(c))*.11*a,sin(c)*.21*a,cos(c)>0?.35*sin(c)*a:0);P.hand(s,s*.28,-.0+abs(sin(c))*.03,-sin(c)*.22*a+.04);}};
 P.stand();return P;}
export function robot(){const g=grp(),b=grp(0,.42,0),h=grp(0,.34,0),w=mat('#f3f6fb',{roughness:.35}),n=mat(C.dark,{roughness:.35});const eye=[],R={g,b,h};b.add(rbox(.46,.42,.36,.12,w),rbox(.24,.14,.03,.02,n,0,.02,.18));h.add(rbox(.62,.44,.46,.17,w,0,.24,0),rbox(.5,.29,.06,.1,mat('#101a2c',{roughness:.15}),0,.24,.215),rod(.014,n));h.children[2].position.set(0,.54,0);h.children[2].scale.y=.18;R.bulb=sph(.05,new THREE.MeshBasicMaterial({color:C.grey}),0,.65,0);h.add(R.bulb);
 for(const s of[-1,1]){const e=sph(.055,new THREE.MeshBasicMaterial({color:'#7fd0ff'}),s*.115,.25,.245,1,1.2,.3);h.add(e);eye.push(e);b.add(caps(.09,.1,n,s*.13,-.3,0));}
 R.arm={};for(const s of[-1,1]){const a=rod(.045,n),c=rod(.045,n),j=sph(.05,n,0,0,0),k=sph(.075,w,0,0,0);b.add(a,c,j,k);R.arm[s]={a,c,j,k};}
 R.hand=(s,x,y,z)=>{const a=V(s*.25,.1,0),[j,e]=ik(a,V(x,y,z),.23,.23,V(s,-.5,-.3)),A=R.arm[s];stick(A.a,a,j);stick(A.c,j,e);A.j.position.copy(j);A.k.position.copy(e);};
 R.set=(on,bl=0)=>{eye.forEach(e=>{e.scale.y=bl?.12:lerp(.1,1.2,on);e.material.color.set(on>.5?'#7fd0ff':'#3a4a63');});R.bulb.material.color.set(on>.5?C.accent:C.grey);h.rotation.x=lerp(.42,0,on);h.position.y=lerp(.27,.34,on);};
 for(const s of[-1,1])R.hand(s,s*.3,-.15,.08);R.b.add(h);h.position.y=.34;g.add(b);return R;}
