// The film runtime: timing from the voice, camera, titles, captions, transitions and the frame loop.
import {LOOK,STYLE,THREE,W,H,C,R,FONT,init,clamp,lerp,sm,lin,out,inn,io,noise,sin,cos,PI,min,max,floor} from './kit.js';
const D=window.DATA;export const S=D.seg,DUR=D.dur;
// ---- time comes from the recording. wt('n3','deals') is the second that word starts; e=2 is when it ends; n picks a repeat
export const nm=w=>w.toLowerCase().replace(/[^a-z0-9'-]/g,'');
export const wt=(k,w,n=0,e=1)=>{const q=S[k].words.filter(x=>nm(x[0]).startsWith(w));if(!q[n])throw new Error('no word starting "'+w+'" in line '+k);return q[n][e];};
// is line k on screen yet, and how far through it are we (0 to 1)
export const on=(k,t,a=.1,b=.3)=>t>=S[k].t0-a&&t<S[k].t1+b,thru=(k,t)=>clamp((t-S[k].t0)/(S[k].t1-S[k].t0));
// how open a mouth should be, 0 to 1, for the character who owns that voice
export const amp=(who,t)=>{const s=D.env[who]||'',i=t*30,k=floor(i),g=j=>+(s[j]||0);return clamp(lerp(g(k),g(k+1),i-k)/9);};
init();export const cam=new THREE.PerspectiveCamera(35,W/H,.05,200);
export const cv=document.createElement('canvas');cv.width=W;cv.height=H;export const x=cv.getContext('2d');
export const K={shake:0}; // set K.shake before look() to rattle the camera for that frame
export const look=(t,px,py,pz,tx,ty,tz,fov=35,hh=.012)=>{cam.fov=W<H?2*Math.atan(Math.tan(fov*PI/360)*1.8)*180/PI:fov; // portrait: widen so the shot still fits
 cam.position.set(0,0,0);cam.position.set(px+noise(t*.8,1)*hh*2,py+noise(t*.7,5)*hh*2,pz);cam.lookAt(tx+noise(t*.6,9)*hh+(K.shake?sin(t*71)*K.shake:0),ty+noise(t*.9,3)*hh+(K.shake?cos(t*83)*K.shake:0),tz);cam.updateProjectionMatrix();K.shake=0;};
export const mixv=(a,b,u)=>a.map((q,i)=>lerp(q,b[i],u));
export const once=f=>{let v;return()=>v||(v=f());};
// ---- 2D, drawn over the 3D picture in output pixels
export function txt(s,X,Y,z,o={}){const q={w:800,c:C.dark,f:FONT.display,a:1,al:'left',ls:0,base:'alphabetic',...o};if(q.a<=0)return 0;x.save();x.globalAlpha*=clamp(q.a);x.font=`${q.w} ${z}px "${q.f}"`;x.letterSpacing=q.ls+'px';x.textAlign=q.al;x.textBaseline=q.base;x.fillStyle=q.c;x.fillText(s,X,Y);const m=x.measureText(s).width;x.restore();return m;}
export const tw=(s,z,w=800,f=FONT.display,ls=0)=>{x.save();x.font=`${w} ${z}px "${f}"`;x.letterSpacing=ls+'px';const m=x.measureText(s).width;x.restore();return m;};
export function rise(s,X,Y,z,t,t0,o={}){const u=out(lin(t,t0,t0+.45));if(u<=0)return;x.save();x.beginPath();x.rect(0,Y-z*1.0,W,z*1.32);x.clip();txt(s,X,Y+(1-u)*z*1.1,z,o);x.restore();}
export const rr=(X,Y,w,h,r,c,a=1)=>{x.save();x.globalAlpha*=a;x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.restore();};
// captions: short phrases, each word lights up as it is spoken
const TALL=W<H,CAP=[];for(const k in S){if(!S[k].who)continue;let g=[];const L=S[k].words;L.forEach((w,i)=>{g.push(w);let rest='';for(let j=i+1;j<L.length;j++){rest+=' '+L[j][0];if(/[.?!,]$/.test(L[j][0]))break;}const s=g.map(q=>q[0]).join(' '),end=/[.?!]$/.test(w[0]),com=/,$/.test(w[0])&&s.length>16;if(end||com||s.length>(TALL?14:26)&&i<L.length-1&&s.length+rest.length>(TALL?32:50)&&L[i+1][0].length+s.length>(TALL?22:32)||i===L.length-1){CAP.push({who:S[k].who,w:g,t0:g[0][1],t1:g[g.length-1][2]});g=[];}});}
CAP.sort((a,b)=>a.t0-b.t0);CAP.forEach((c,i)=>{const n=CAP[i+1];c.end=n?min(n.t0-.02,c.t1+.45):c.t1+.6;});
export function captions(t,dark,o={}){if(o.hideFrom!==undefined&&t>=o.hideFrom)return;const c=CAP.find(c=>t>=c.t0-.05&&t<c.end);if(!c)return;const z=o.size||46,f=FONT.body,sp=13,ws=c.w.map(w=>tw(w[0],z,700,f)),tot=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1);const u=out(lin(t,c.t0-.05,c.t0+.1));const bx=W/2-tot/2,by=o.y||(H>W?Math.round(H*.76):H-90);const st=(o.style||{})[c.who]||{},bg=st.bg||(dark?'#ffffff':C.dark),fg=st.fg||(dark&&!st.bg?C.dark:'#ffffff');
 x.save();x.globalAlpha=u;rr(bx-34,by-54+(1-u)*10,tot+68,78,20,bg,.96);let X=bx;c.w.forEach((w,i)=>{const on=t>=w[1]-.04;txt(w[0],X,by+(1-u)*10,z,{w:700,f,c:fg,a:on?1:.42});X+=ws[i]+sp;});x.restore();}
// a circle closes over the old shot and opens on the new one; tc is the cut
export function iris(t,tc,X,Y,c,d=.34){const a=tc-d,b=tc+d;if(t<a||t>b)return;const Rm=Math.hypot(max(X,W-X),max(Y,H-Y))+20;x.save();x.fillStyle=c;x.beginPath();if(t<tc){x.arc(X,Y,Rm*inn(lin(t,a,tc))**.7,0,PI*2);x.fill();}else{x.rect(0,0,W,H);x.arc(X,Y,Rm*io(lin(t,tc,b)),0,PI*2,true);x.fill();}x.restore();}
const VG=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=g.createRadialGradient(W/2,H*.48,max(W,H)*.309,W/2,H/2,max(W,H)*.68);r.addColorStop(0,'rgba(22,41,74,0)');r.addColorStop(1,'rgba(22,41,74,.17)');g.fillStyle=r;g.fillRect(0,0,W,H);return c;})();
/* film({cuts,over,irises,captions,setup,fade})
   cuts     [{t0,f,dark}]  f(t) poses the scene, calls look() and returns the THREE scene. A 2D-only shot paints x and returns null. dark flips the caption colours
   over(t)  titles and counters on top      irises [[t,X,Y,colour]]      captions {hideFrom,style:{who:{bg,fg}},y,size}      setup(cut) resets shared props before every frame */
export function film(o){const E=[...o.cuts].sort((a,b)=>a.t0-b.t0);window.CUTS=E.map(e=>e.t0);
 window.frame=t=>{let e=E[0];for(const q of E)if(t>=q.t0-1e-6)e=q;x.globalAlpha=1;o.setup&&o.setup(e);
  const st=o.step||({clay:12,paper:12})[STYLE],s=e.f(st?floor(t*st+.001)/st:t);if(s){R.render(s,cam);x.drawImage(R.domElement,0,0);x.drawImage(VG,0,0);}
  o.over&&o.over(t);(o.irises||[]).forEach(q=>iris(t,...q));captions(t,e.dark,o.captions);
  const fo=lin(t,DUR-.5,DUR-.05);if(fo>0){x.globalAlpha=fo;x.fillStyle=o.fade||C.deep;x.fillRect(0,0,W,H);x.globalAlpha=1;}};
 window.poster=()=>cv.toDataURL('image/png');
 window.shot=t=>{window.frame(t);return cv.toDataURL('image/jpeg',.93);};}
