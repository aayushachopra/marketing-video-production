# Sound effects, all synthesised, so nothing needs a licence. Each returns a mono array at 48 kHz.
import numpy as np, json, re, sys, os, soundfile as sf, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
S=48000; rs=np.random.RandomState(7)
def N(d): return int(d*S)
def tt(d): return np.arange(N(d))/S
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=S,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=S,output='sos'),x)
def hp(x,a,o=2): return sosfilt(butter(o,a,'high',fs=S,output='sos'),x)
def nz(d): return rs.randn(N(d))
def ex(d,k): return np.exp(-tt(d)*k)
def fade(x,a=.004,b=.02):
    x=x.copy(); i,j=N(a),N(b); x[:i]*=np.linspace(0,1,i); x[-j:]*=np.linspace(1,0,j); return x
def pluck(f,d=1.1,br=.5,det=1.003):       # lute course: two detuned strings
    o=np.zeros(N(d))
    for q in(1,det):
        p=int(S/(f*q)); b=lp(rs.uniform(-1,1,p),1500+5200*br); y=np.zeros(N(d)); buf=b.copy(); n=len(y); i=0
        while i<n:
            m=min(p,n-i); y[i:i+m]=buf[:m]; buf=.996*(.5*buf+.5*np.roll(buf,1)); i+=p
        o+=y
    return fade(o*ex(d,1.6),.001,.05)/3
def mid(n): return 440*2**((n-69)/12)
def kick(): t=tt(.35); return np.sin(2*np.pi*(48*t+95*(1-np.exp(-t*38))/38))*ex(.35,9)
def snare(): return (bp(nz(.22),900,7000)*ex(.22,22)*.7+np.sin(2*np.pi*190*tt(.22))*ex(.22,30)*.5)
def hat(o=0): d=.05+o*.12; return hp(nz(d),7500)*ex(d,70-45*o)*.35
def b808(f0,f1,d): 
    t=tt(d); g=np.clip((t-d*.55)/(d*.2),0,1); f=f0*(f1/f0)**g; x=np.sin(2*np.pi*np.cumsum(f)/S); return fade(np.tanh(x*2.2)*ex(d,1.4),.004,.05)*.75
def metal(d,fs,k): t=tt(d); return sum(np.sin(2*np.pi*f*t+rs.rand()*6)*np.exp(-t*k*(1+i*.35))/(1+i*.4) for i,f in enumerate(fs))
def clank(a=1): return fade(metal(.6,[523*a,1187*a,1810*a,2933*a,4120*a,5411*a],9)*.35+hp(nz(.6),2500)*ex(.6,60)*.8,.0005,.05)
def crash(): 
    o=np.zeros(N(1.1)); 
    for i in range(7): c=clank(.7+rs.rand()*.9); j=N(rs.rand()*.32); m=min(len(c),len(o)-j); o[j:j+m]+=c[:m]*(.5+.5*rs.rand())
    return o
def bang(): return fade(np.tanh(np.sin(2*np.pi*(62*tt(.5)+30*(1-np.exp(-tt(.5)*30))/30))*ex(.5,8)*2.2)+lp(nz(.5),900)*ex(.5,18)*1.1,.0005,.05)
def whoosh(d=.35,a=400,b=3500):
    x=nz(d); t=np.linspace(0,1,N(d)); o=np.zeros(N(d)); K=12
    for i in range(K):
        c=a*(b/a)**(i/(K-1)); o+=bp(x,c*.75,c*1.3,1)*np.exp(-((t-(i+.5)/K)*7)**2)
    return fade(o*np.sin(np.pi*t)**.7,.01,.03)
def boing(f=170): t=tt(.6); return fade(np.sin(2*np.pi*(f*t+ (f*.35/18)*np.sin(18*t*(1+t))*2))*ex(.6,6)+.3*np.sin(4*np.pi*f*t)*ex(.6,9),.002,.05)
def pop(f=420): t=tt(.12); return fade(np.sin(2*np.pi*np.cumsum(f+900*t/.12)/S)*ex(.12,28),.001,.02)
def slidew(d=.55): t=tt(d); return fade(np.sin(2*np.pi*np.cumsum(1500*(420/1500)**(t/d)+30*np.sin(2*np.pi*7*t))/S)*.6,.01,.04)
def harp(up=1):
    o=np.zeros(N(1.6)); n=[60,62,64,67,69,72,74,76,79,81,84][::up]
    for i,q in enumerate(n): p=pluck(mid(q+12),.9,.35); j=N(i*.055); m=min(len(p),len(o)-j); o[j:j+m]+=p[:m]*.7
    return o
def roar(d=2.0):
    x=nz(d); v=sum(bp(x,f*.8,f*1.25,1)*g for f,g in((320,1.2),(620,1),(1050,.7),(2300,.25))); t=np.linspace(0,1,N(d)); m=1+.25*lp(nz(d),9)*18
    return fade(v*np.clip(t*7,0,1)*np.clip((1-t)*3,0,1)*np.clip(m,.4,1.8),.02,.1)
def wind(d): x=nz(d); t=tt(d); return fade(bp(x,250,900,1)*(.6+.4*np.sin(t*1.7+1)*np.sin(t*.6)),.2,.2)
def bleat():
    d=.75; t=tt(d); f=430*(1+.06*np.sin(2*np.pi*9*t))*(1-.12*t/d); ph=np.cumsum(f)/S; x=np.sign(np.sin(2*np.pi*ph))*.5+((ph%1)*2-1)*.6; am=.55+.45*np.sin(2*np.pi*17*t)
    y=sum(bp(x,c*.85,c*1.2,1)*g for c,g in((700,1.2),(1500,.9),(2700,.5))); return fade(y*am*np.sin(np.pi*np.clip(t/d,0,1))**.5,.01,.06)
def gallop(d,r=9,f=110): 
    o=np.zeros(N(d)); i=0
    while i/r<d-.08: p=(np.sin(2*np.pi*f*tt(.07))*ex(.07,45)+lp(nz(.07),1600)*ex(.07,60)*.5); j=N(i/r); o[j:j+len(p)]+=p*(.8 if i%2 else 1); i+=1
    return o
def rumble(d): x=lp(nz(d),160)*3+bp(nz(d),300,1200,1)*.35; t=tt(d); return fade(x*(.7+.3*np.sin(2*np.pi*6*t)),.05,.1)
def rustle(d=.4): return fade(hp(nz(d),2500)*np.clip(lp(nz(d),30)*9,0,1)*.7,.01,.05)
def bell(f=520,d=2.2): return fade(metal(d,[f*.5,f,f*1.19,f*1.5,f*2,f*2.74,f*3.76],1.6)*.3,.001,.2)
def ding(f=1400): return fade(metal(1.0,[f,f*2.01,f*3.02],5)*.4,.001,.1)
def scratch(): # tape stop for the dead stops
    d=.32; t=tt(d); return fade((np.sin(2*np.pi*np.cumsum(520*np.exp(-t*9)+40)/S)*.5+bp(nz(d),400,2600)*.45)*np.linspace(1,.2,N(d)),.002,.05)
def hoot(): t=tt(1.0); return fade(np.sin(2*np.pi*np.cumsum(np.where(t<.45,392,311)*(1-.05*np.clip((t-.5)*2,0,1)))/S)*(((t<.4)|(t>.47))*1.)*.5,.02,.1)
def purr(d):
    t=tt(d); am=(.5+.5*np.sin(2*np.pi*25*t))**2*(.65+.35*np.sin(2*np.pi*.9*t)); return fade((lp(nz(d),420)*3+bp(nz(d),60,160)*2)*am,.1,.15)
def meow(d=.55,f=560,up=1.45):
    t=np.linspace(0,1,N(d)); fr=f*(1+(up-1)*np.sin(np.pi*np.clip(t*1.15,0,1))**.8)*(1-.18*t); ph=np.cumsum(fr)/S; x=((ph%1)*2-1)*.7+np.sin(2*np.pi*ph)*.5
    o=np.zeros(N(d)); K=14
    for i in range(K):
        u=(i+.5)/K; c1=500+700*np.sin(np.pi*u); c2=2300-900*u; w=np.exp(-((t-u)*K*.9)**2); o+=(bp(x,c1*.75,c1*1.35,1)+.6*bp(x,c2*.85,c2*1.2,1))*w
    return fade(o*np.sin(np.pi*np.clip(t,0,1))**.6,.01,.06)
def yowl(): return meow(.9,620,1.9)*(1+.35*np.sin(2*np.pi*19*tt(.9)))

def splash(d=1.3):
    t=tt(d); x=bp(nz(d),500,6000,1)*np.exp(-t*4.5)*1.2+lp(nz(d),500)*np.exp(-t*7)*2
    for i in range(16):
        f=420+rs.rand()*900; L=.05+rs.rand()*.06; j=N(.1+rs.rand()*(d-.3)); q=np.sin(2*np.pi*(f*tt(L)+f*3*tt(L)**2))*np.hanning(N(L)); x[j:j+len(q)]+=q[:len(x)-j]*.4*(1-j/len(x))
    return fade(x,.002,.2)
def drip(f=700): d=.09; return fade(np.sin(2*np.pi*(f*tt(d)+f*4*tt(d)**2))*np.hanning(N(d)),.001,.02)
def slap(): return fade(hp(nz(.25),900)*ex(.25,34)*1.6+np.sin(2*np.pi*170*tt(.25))*ex(.25,30)*.8,.0003,.05)
def fire(d=1.6):
    t=np.linspace(0,1,N(d)); x=lp(nz(d),900)*2.4+bp(nz(d),900,3500,1)*.5; return fade(x*np.clip(t*9,0,1)*np.clip((1-t)*1.8,0,1)*(1+.5*lp(nz(d),18)*8),.01,.25)
def squeak(d): t=tt(d); return fade(np.sin(2*np.pi*np.cumsum(1250+260*np.sin(2*np.pi*3.1*t))/S)*np.clip(np.sin(2*np.pi*3.1*t),0,1)*.5+lp(nz(d),200)*2.2*(.6+.4*np.sin(2*np.pi*6*t)),.05,.1)
def shimmer(d=1.8):
    o=np.zeros(N(d)); 
    for i in range(18): q=ding(1500+rs.rand()*2600); j=N(rs.rand()*(d-.6)); m=min(len(q),len(o)-j); o[j:j+m]+=q[:m]*.35
    return fade(o,.05,.3)
def glass(): # a drinking glass hitting a floor
    o=np.zeros(N(1.1)); b=fade(hp(nz(.3),3000)*ex(.3,26)*1.2,.0003,.05); o[:len(b)]+=b
    for i in range(22): q=fade(metal(.5,[2100+rs.rand()*3800,5200+rs.rand()*4000],10+rs.rand()*14)*.4,.0003,.05); j=N(rs.rand()**1.8*.55); m=min(len(q),len(o)-j); o[j:j+m]+=q[:m]*(.4+.6*rs.rand())
    return o
def slam(): return fade(np.tanh(np.sin(2*np.pi*(75*tt(.45)+34*(1-np.exp(-tt(.45)*34))/34))*ex(.45,10)*2.6)+bp(nz(.45),300,2600)*ex(.45,26)*1.3,.0003,.05)
def tink(f=2700): return fade(metal(.5,[f,f*1.51,f*2.37],12)*.5,.0003,.05)
def scrabble(d,r=17):
    o=np.zeros(N(d))
    for i in range(int(d*r)): q=fade(bp(nz(.05),1200,6500)*ex(.05,50),.001,.01); j=N(i/r+rs.rand()*.01); m=min(len(q),len(o)-j); o[j:j+m]+=q[:m]*(.6+.4*rs.rand())
    return o
def heli(d=.9): t=tt(d); return fade(sum(np.sin(2*np.pi*f*t)*(.5+.5*np.sin(2*np.pi*(4+i*.3)*t)) for i,f in enumerate((523,659,784,1047)))*np.sin(np.pi*np.clip(t/d,0,1))*.3,.05,.2)
def crunch(): return fade(sum(np.concatenate([np.zeros(N(.045*i)),bp(nz(.4-.045*i),900,5200)*ex(.4-.045*i,38)])[:N(.39)] for i in range(4)),.0005,.03)
