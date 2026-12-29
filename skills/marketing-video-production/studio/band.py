"""The score kit: instruments, a layered groove, effects placement and the final mix.
A film's score.py does `from band import *`, calls groove() per section, P() per effect, then finish()."""
import json,os,re,sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import fftconvolve
from sound import *
HERE=os.environ['FILM']; T=json.load(open(HERE+'/timeline.json')); G=T['seg']; D=T['dur']; n=N(D)+S
nm=lambda w:re.sub(r"[^a-z0-9'-]",'',w.lower())
def wt(k,w,i=0,e=1): return [q for q in G[k]['words'] if nm(q[0]).startswith(w)][i][e]   # same as wt() in the film code
s=lambda k:G[k]['t0']
e=lambda k:G[k]['t1']
R=np.random.RandomState(3)
class Bus:
    def __init__(s): s.b=np.zeros((n+8*S,2))
    def put(s,x,t,g=1,pan=0):
        if t<0: x=x[N(-t):]; t=0
        i=N(t); m=min(len(x),len(s.b)-i)
        if m>0: a=(pan+1)*np.pi/4; s.b[i:i+m,0]+=x[:m]*g*np.cos(a)*1.3; s.b[i:i+m,1]+=x[:m]*g*np.sin(a)*1.3
MU,FX=Bus(),Bus()
U=lambda x:x/np.abs(x).max()
C_={}
def memo(k,f): 
    if k not in C_: C_[k]=f()
    return C_[k]
def marimba(m,d=1.0):
    def f(): q=mid(m); t=tt(d); return fade(np.sin(2*np.pi*q*t)*np.exp(-t*5.2)+.32*np.sin(2*np.pi*q*3.93*t)*np.exp(-t*16)+.1*np.sin(2*np.pi*q*9.2*t)*np.exp(-t*38)+.05*lp(nz(d),3000)*np.exp(-t*90),.001,.05)
    return memo(('m',m),f)
def bass(m,d=.55):
    def f(): q=mid(m); t=tt(d); return fade(lp(np.tanh(1.6*(np.sin(2*np.pi*q*t)+.45*np.sin(4*np.pi*q*t)+.2*np.sin(6*np.pi*q*t))),900)*np.exp(-t*3.2),.004,.06)
    return memo(('b',m,d),f)
def pad(ms,d):
    t=tt(d); o=np.zeros((len(t),2))
    for m in ms:
        for c in(0,1): q=mid(m)*(1+(.0025 if c else -.0025)); ph=(q*t+R.rand())%1; o[:,c]+=lp((ph*2-1)*.5+np.sin(2*np.pi*q*t)*.6,1100)
    e=np.clip(t/.5,0,1)*np.clip((d-t)/.6,0,1); return o*e[:,None]/len(ms)
def epiano(m,d=1.6):
    def f(): q=mid(m); t=tt(d); return fade(np.sin(2*np.pi*q*t+1.1*np.exp(-t*4)*np.sin(2*np.pi*q*2*t))*np.exp(-t*2.4)*.8,.003,.1)
    return memo(('e',m),f)
KK=fade(np.sin(2*np.pi*(46*tt(.3)+70*(1-np.exp(-tt(.3)*42))/42))*np.exp(-tt(.3)*11),.001,.03)
CL=fade(sum(np.concatenate([np.zeros(N(.011*i)),bp(nz(.2),900,4200)*np.exp(-tt(.2)*(45 if i<2 else 24))])[:N(.2)] for i in range(3)),.0005,.02)
SH=fade(hp(nz(.07),6500)*np.sin(np.pi*np.linspace(0,1,N(.07)))**.7,.004,.02)
RM=fade(np.sin(2*np.pi*1650*tt(.05))*np.exp(-tt(.05)*110)+.4*hp(nz(.05),3000)*np.exp(-tt(.05)*140),.0005,.01)
B=60/112; bar=4*B
def tempo(bpm):
    global B,bar
    B=60/bpm; bar=4*B
MAJ=[[50,[62,66,69,73]],[47,[62,66,69,71]],[43,[59,62,66,69]],[45,[61,64,67,71]]]   # D Bm G A
MIN=[[47,[62,66,71]],[43,[59,62,67]],[40,[59,64,67]],[42,[58,61,66]]]
MEL=[[74,None,76,78,None,81,None,78],[76,None,74,None,71,None,74,None],[74,None,71,74,None,78,None,76],[76,None,73,None,76,78,79,None]]
# more instruments, for the other moods
SUB=lambda m,d=.5:memo(('sub',m,d),lambda:fade(np.sin(2*np.pi*mid(m)*tt(d))*np.exp(-tt(d)*1.4)*np.clip(tt(d)/.02,0,1),.004,.08))
def saw(m,d=.4,cut=2600,k=5):
    def f():
        t=tt(d); o=sum(((mid(m)*c*t)%1)*2-1 for c in(.996,1,1.004))/3; return fade(lp(o,cut)*np.exp(-t*k),.004,.05)
    return memo(('saw',m,d,cut,k),f)
def strings(ms,d):
    t=tt(d); o=np.zeros((len(t),2))
    for m in ms:
        for c in(0,1): q=mid(m)*(1+(.004 if c else -.004)); v=1+.004*np.sin(2*np.pi*5.2*t+c); o[:,c]+=lp(((np.cumsum(q*v)/S)%1)*2-1,1700)
    return o*(np.clip(t/.18,0,1)*np.clip((d-t)/.35,0,1))[:,None]/len(ms)
SN=fade(bp(nz(.2),1200,7000)*np.exp(-tt(.2)*20)*.7+np.sin(2*np.pi*185*tt(.2))*np.exp(-tt(.2)*30)*.5,.0005,.02)
HT=fade(hp(nz(.05),8000)*np.exp(-tt(.05)*75),.0005,.01)
BK=fade(np.tanh(np.sin(2*np.pi*(48*tt(.7)+60*(1-np.exp(-tt(.7)*26))/26))*np.exp(-tt(.7)*5)*2)+.3*lp(nz(.7),500)*np.exp(-tt(.7)*12),.001,.1)
KEY=0
# chord loops, as bass note and chord. MAJ bright, MIN sneaky, WARM soft, DARK heavy, LIFT rising, COOL laid back
WARM=[[50,[62,66,69]],[43,[59,62,67]],[47,[59,62,66]],[45,[57,61,64]]]; DARK=[[47,[59,62,66]],[47,[59,62,66]],[43,[59,62,67]],[42,[57,61,66]]]
LIFT=[[43,[59,62,67]],[45,[61,64,69]],[47,[62,66,71]],[50,[66,69,74]]]; COOL=[[40,[59,62,66,67]],[45,[59,61,64,67]],[50,[61,64,66,69]],[47,[57,62,64,66]]]
"""LAYERS, a set of names: pad strings mar tick bass sub pluck arp saws mel kick four half boom heart clap snare rim hat shk.
MOODS below pair a tempo, chords and layer sets for a quiet, a middle and a full section. mood('tense') sets the tempo and key and returns them."""
MOODS={'playful':(112,0,MAJ,[{'mar','bass','rim','tick'},{'mar','bass','kick','clap','pluck'},{'mar','bass','kick','clap','pluck','shk','arp','pad'}]),
'confident':(104,-2,LIFT,[{'pad','sub','rim'},{'pad','sub','kick','clap','pluck'},{'pad','sub','kick','clap','pluck','arp','hat','mel'}]),
'calm':(76,3,WARM,[{'pad'},{'pad','pluck','sub'},{'pad','pluck','sub','strings','shk'}]),
'tense':(92,0,DARK,[{'pad','heart'},{'strings','heart','tick','sub'},{'strings','boom','tick','sub','saws'}]),
'hype':(126,0,LIFT,[{'saws','hat'},{'four','sub','saws','hat'},{'four','sub','saws','hat','clap','mel','arp'}]),
'laidback':(84,-1,COOL,[{'pluck','sub'},{'half','sub','pluck','hat'},{'half','sub','pluck','hat','pad','mel'}]),
'epic':(88,-3,LIFT,[{'strings'},{'strings','boom','sub'},{'strings','boom','sub','snare','arp','pad'}])}
def mood(name):
    """bpm, chords and three layer sets: M,LO,MID,FULL = mood('hype'); then groove(t0,t1,M,MID)"""
    global KEY
    b,KEY,P_,L=MOODS[name]; tempo(b); return (P_,*L)
def groove(t0,t1,P,L,g=1.0,start=0):
    # L: which layers play. Notes are only started inside the section, and ring over its end
    k=start; t=t0
    while t<t1-.05:
        r,ch=P[k%4]; r+=KEY; ch=[c+KEY for c in ch]; ok=lambda x:x<t1-.03
        if 'pad' in L:
            q=min(bar+.5,t1-t+.6); p=pad(ch,q); i=N(t); MU.b[i:i+len(p)]+=p*.12*g
        if 'strings' in L:
            q=min(bar+.2,t1-t+.4); p=strings([r]+ch,q); i=N(t); MU.b[i:i+len(p)]+=p*.13*g
        for s in range(16):
            x=t+s*B/4; 
            if not ok(x): break
            if 'mar' in L and s in(0,3,6,8,11,14): MU.put(marimba(ch[(s*5//3)%len(ch)]+(12 if s in(6,14) else 0)),x,.30*g,-.25)
            if 'tick' in L and s%4==2: MU.put(marimba(ch[0]+24),x,.10*g,.4)
            if 'bass' in L and s in(0,6,10): MU.put(bass(r-12+(7 if s==10 else 0)),x,.55*g)
            if 'pluck' in L and s in(2,5,10,13): MU.put(epiano(ch[(s+k)%len(ch)]),x,.17*g,.35)
            if 'arp' in L and s%2==0: MU.put(marimba(ch[(s//2)%len(ch)]+12+12*((s//2)%8>4)),x,.13*g,.45)
            if 'mel' in L and s%2==0 and MEL[k%4][s//2]: MU.put(epiano(MEL[k%4][s//2]+KEY),x,.24*g,.1)
            if 'sub' in L and s in(0,6,10): MU.put(SUB(r-12 if r-12>30 else r),x,.55*g)
            if 'saws' in L and s%4 in(0,3) : [MU.put(saw(c,.34),x,.075*g,(-1)**q*.5) for q,c in enumerate(ch)]
            if 'four' in L and s%4==0: MU.put(KK,x,.6*g)
            if 'half' in L and s in(0,10): MU.put(KK,x,.6*g)
            if 'half' in L and s==8: MU.put(SN,x,.32*g)
            if 'snare' in L and s in(4,12,15): MU.put(SN,x,(.34 if s!=15 else .16)*g)
            if 'boom' in L and s in(0,7): MU.put(BK,x,(.7 if s==0 else .45)*g)
            if 'hat' in L and s%4==2: MU.put(HT,x,.30*g,-.3)
            if 'hat' in L and s%4 in(1,3): MU.put(HT,x,.12*g,.3)
            if 'kick' in L and s in(0,7,8): MU.put(KK,x,(.62 if s!=7 else .35)*g)
            if 'heart' in L and s in(0,8): MU.put(KK,x,.4*g)
            if 'clap' in L and s in(4,12): MU.put(CL,x,.30*g,.05)
            if 'rim' in L and s in(4,11): MU.put(RM,x,.22*g,.2)
            if 'shk' in L: MU.put(SH,x+(s%2)*.012,(.11 if s%4 else .17)*g*(.8 if s%2 else 1),-.4)
        t+=bar; k+=1
def tape_stop(t,resume):
    """Music slurs to a halt at t and stays silent until resume. For the moment everything goes wrong."""
    i0,i1=N(t-.02),N(t+.55); src=MU.b[i0-N(.9):i0].copy(); L=i1-i0; ph=np.cumsum(np.linspace(1,0,L)**1.4); idx=np.clip(ph,0,len(src)-2)
    st=np.stack([np.interp(idx,np.arange(len(src)),src[:,c]) for c in(0,1)],1)*np.linspace(1,.2,L)[:,None]; MU.b[i0:N(resume)]=0; MU.b[i0:i1]=st
P=lambda x,t,g,pan=0:FX.put(U(x),t,g,pan)   # one effect: sound, time, loudness, left/right
def creak(d=.5,f=190):
    t=tt(d); r=np.cumsum(18+22*np.sin(np.pi*t/d)+6*lp(nz(d),8)*10)/S; im=np.diff(np.floor(r),prepend=0); return fade(bp(np.convolve(im,np.exp(-np.arange(900)/150.),'same')*1.0+0*t,f,f*7),.02,.08)
def step(): return fade(np.sin(2*np.pi*95*tt(.09))*np.exp(-tt(.09)*45)+.5*lp(nz(.09),1400)*np.exp(-tt(.09)*70),.001,.02)
def paper(d=.22): return fade(hp(nz(d),1800)*np.clip(lp(nz(d),40)*8,0,1)*np.sin(np.pi*np.linspace(0,1,N(d)))**.5,.005,.03)
def beep(f,d=.09): return fade(np.sin(2*np.pi*f*tt(d))+.3*np.sign(np.sin(2*np.pi*f*tt(d))),.004,.02)
def stamp(): return fade(np.sin(2*np.pi*120*tt(.12))*np.exp(-tt(.12)*38)+.7*bp(nz(.12),600,3000)*np.exp(-tt(.12)*60),.0005,.02)
def ending(t=None):
    t=D-2.1 if t is None else t
    for i,m in enumerate([38,50,57,62,66,69,74,78]): MU.put(epiano(m+KEY,3.0) if m>45 else bass(m+KEY,2.0),t+i*.02,.32,(-1)**i*.3)
def finish(music=.034,fx=.5,lufs=-14.5):
    """Voice on top, music and effects dip under it, then loudness for web and social. Fails loudly if a line is buried."""
    ir=np.stack([nz(1.1)*ex(1.1,5.5),nz(1.1)*ex(1.1,5.5)],1); ir=np.stack([lp(hp(ir[:,c],250),5200) for c in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
    wet=lambda b,g:np.stack([fftconvolve(b[:,c],ir[:,c])[:len(b)] for c in(0,1)],1)*g
    mu=MU.b[:n]+wet(MU.b[:n],.20); fxb=FX.b[:n]+wet(FX.b[:n],.16); vo=np.zeros(n)
    for w in T['env']:
        v=sf.read(f'{HERE}/tmp/v_{w}.wav')[0]; v=np.pad(v,(0,max(0,n-len(v))))[:n]; v=hp(v,80); v=v+.22*bp(v,2500,6000)-.18*bp(v,220,420); ev=np.sqrt(np.maximum(1e-10,lp(v**2,14))); vo+=v*lp(np.where(ev>.1,(np.maximum(ev,1e-6)/.1)**(1/2.6-1),1),40)
    ev=np.clip(np.sqrt(np.maximum(1e-10,lp(vo**2,4)))/.08,0,1); q=np.sqrt(lp(mu.mean(1)**2,2).clip(0)); loud=q>q.max()*.25
    if q.max()>0: mu*=music/np.sqrt((mu[loud]**2).mean())
    if not any(g['who'] for g in G.values()) or T.get('estimated'): fx*=.6        # no voice: music leads
    mu*=lp(1-.50*ev,7)[:,None]; fxb=fxb*fx*lp(1-.42*ev,8)[:,None]
    mix=(mu+fxb+vo[:,None])[:N(D)]; mix[-N(.6):]*=np.linspace(1,0,N(.6))[:,None]; mix=np.tanh(mix*1.05); sf.write(HERE+'/tmp/mix.wav',mix,S); bed=(mu+fxb)[:N(D)].mean(1); low=[]
    for k,g in G.items():
        if not g['who'] or T.get('estimated'): continue
        i,j=N(g['t0']),N(g['t1']); r=lambda x:np.sqrt((x[i:j]**2).mean())+1e-9; d=20*np.log10(r(vo)/r(bed)); low+=[k] if d<8 else []; print(k,f'voice {d:+.1f} dB over the bed','' if d>=8 else '  TOO LOW: turn down the effects or music here')
    subprocess.run(['ffmpeg','-v','error','-y','-i',HERE+'/tmp/mix.wav','-af',f'loudnorm=I={lufs}:TP=-1.5:LRA=11,alimiter=limit=0.84:level=disabled,aresample=48000','-c:a','aac','-b:a','256k',HERE+'/tmp/mix.m4a'],check=True)
    o=subprocess.run(['ffmpeg','-hide_banner','-i',HERE+'/tmp/mix.m4a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; print(re.findall(r'I:\s+\S+ LUFS|Peak:\s+\S+ dBFS',o)[-2:])
    if low: print('BURIED LINES:',low)
