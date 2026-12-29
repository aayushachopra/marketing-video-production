# Engine guide

Contents: the frame, runtime, 2D scenes, product shots, moving words, 3D scenes, mixing, sound.

A film is a function of time: `shot(t)` must draw the same frame whatever came before it, because parts render in parallel. Pose everything from `t`. Use `noise(t,seed)` and `rng(seed)`, never `Math.random()` or counters. Import from `'../../src/...'`.

## runtime.js: time, titles, cuts
- `S.show.t0`, `S.show.t1`, `DUR`. `wt('show','send')` is the second a word starts (4th argument `2` for its end, 3rd for a repeat). `on('show',t)` and `thru('show',t)`: is a line on, and how far through.
- `amp('nar',t)`: mouth opening for the character with that voice.
- `film({cuts, over, irises, captions, setup, step})`. `cuts` are `{t0, f, dark}`. `f(t)` either returns a 3D scene or draws in 2D and returns null. `over(t)` draws on top. `captions` takes `{hideFrom, style:{who:{bg,fg}}, y, size}`. `step:12` gives stop motion; clay and paper have it already.
- `txt(text,X,Y,size,{w,c,f,ls,al,a})`, `rise(...)`, `rr(...)`, `tw(...)` measure and draw text in output pixels. `iris` closes a circle on a cut.
- Cut 0.1 to 0.25 s before the line that belongs to the new shot.

Easing (kit.js): `lin(t,a,b)` 0 to 1, `sm`, `io`, `out`, `inn`, `back` for overshoot, `bounce`.

## two.js: 2D scenes in six styles
`scene(t,{cx,cy,zoom,rot,bg},()=>{...})` paints the style's backdrop and runs your drawing with a camera. Units: 1080 on the short side, 0,0 in the middle, `-HX..HX` and `-HY..HY`.
- Outlines: `rect(X,Y,w,h,r)`, `oval(X,Y,rx,ry)`, `curve([[x,y]...],closed)`, `turn(points,X,Y,angle)`, or your own list of points.
- `shape(points,{fill,line,lw,open,p})` draws it in the current style. Say what colour the thing really is and the style decides the rest. `p` from 0 to 1 draws it on by hand: use it for sketch and blueprint. `tube(points,width,colour)` is a thick line. `say(text,X,Y,size,{al,c,p})` writes in a colour that reads in every style.
- `at(X,Y,scale,()=>{...},rotation)` places a group. `popIn(t,t0)` is a scale that pops.
- `guy({x,y,s,dir,skin,hair,style,top,pants,r,l,walk,sit,lean,tilt,look,open,smile,brow,worry,lid,glasses})`: x,y is the ground between the feet, about 430 tall. `r` and `l` are the hands measured from the shoulder: `[44,118]` hangs, `[96,-90]` is up. Hair: short, bun, bob, curly, pony, bald. `lid:blink(t)`.
- Props, drawn round 0,0: desk, laptop, envelope, paperSheet, gear, building, shop, cloud, coin, box, bulb, clock, pin, truck, tick, cross, bubble, arrow, `bars(data,p)`, `trend(data,p)`. Draw anything missing with a few `shape` calls; five or six shapes is usually enough.
- `setStyle('ink')` at the top of a shot mixes styles in one film.

Always draw through `shape`, `tube` and `say`. Raw canvas calls keep one look and break the style switch.

## ui.js: the product on screen
`app(w,h,{url},(w,h)=>{...})` browser window, `phone((w,h)=>{...})` with a 330 by 680 screen, `button`, `field(label,text,X,Y,w,{t,t0,cps})` types itself, `row` list lines, `cursor(t,[[time,X,Y,click]...])` with `press(t,clickTime)`. `picture(name,X,Y,w,h,{zoom,px,py})` shows a real screenshot or photo, cropped to fill; `logo(name,X,Y,w)` never crops or restyles; `has(name)` checks. Rebuild a simple version of the screen when the real one is too dense to read, keep its real labels, and never show a feature that doesn't exist.

## type.js: moving words
`punch(line,t,{mode,hot,c,al,width,height,w})` with mode `slam`, `rise` or `one`; `marker` highlighter, `typed` typewriter, `count` numbers as text, `strip` ticker, `card(colour)` background, `wipe(t,at,colour,dir)` over a cut, `fit` and `wrap` for sizing. For heavy one-weight fonts such as Anton pass `w:400`.

## kit.js and people.js: 3D scenes in five looks
- `stage({size,near,far,sun,hemi,ground})`: `size` is the shadow area. Shapes: `rbox(w,h,d,round,colour,x,y,z,rx,ry,rz)`, `cyl`, `sph`, `caps`, `tor`, `puck`, `rod` with `stick(rod,a,b)`, `Rope`, `grp`, `label(text,{w,h,bg,fg,f,W})`. Build a set once with `once(()=>...)`.
- `look(t, px,py,pz, tx,ty,tz, fov)` is the camera; `K.shake=.05` just before it for an impact.
- `person({style,hair,skin,top,pants,shirt,tie,glasses,beard})`, about 1.85 tall, facing +z. `p.stand()`, then `p.g.position`, `p.hand(side,x,y,z)` (rest 0.3,-0.04,0.06; table 0.12,0.09,0.42; joy 0.52,0.84,0.08), `p.handW(side,worldPoint)`, `p.head`, `p.face({open,smile,brow,ang,lid,lx,ly})`, `p.walk(t*11)`, `p.blink(t)`. `robot()` has `set(on,blink)` and `hand`.
- `setLook('toon')` before building a set mixes looks. The look is fixed when the set is built.
- Keep the space between camera and hero empty when laying out a set.

## Mixing
Good mixes: words for the hook, then a 2D scene; a 3D story with a `ui.js` product shot in the middle; `sketch` for the explanation inside a `flat` film. Change style because the story changes (before and after, idea and reality), and no more than twice.

## Sound: score.py
```
from band import *
M,LO,MID,FULL=mood('calm')
groove(0,s('show')-.2,M,LO); groove(s('show')-.2,s('end')-.2,M,MID); groove(s('end')-.2,D-2.1,M,FULL); ending()
P(whoosh(),s('show')-.4,.16); finish()
```
- Each groove starts its bar on its start time, so begin it on the cut. Your own set of layers works too: `{'pad','sub','rim'}`. `tempo(bpm)` overrides the speed.
- `tape_stop(when,resume)` after the grooves stops the music dead. Silence before a big moment does more than volume.
- `P(sound,time,loudness,pan)`: whoosh, pop, ding, tink, bang, slam, crash, stamp, step, paper, creak, shimmer, bell, harp, boing, squeak, beep, glass, splash, drip, slap, wind and more in `sound.py`. Details 0.05 to 0.2, hits 0.3 to 0.5.
- `finish(music=.034, fx=.5)`: lower either one if a line is marked TOO LOW. People ask for quieter music far more often than louder.
