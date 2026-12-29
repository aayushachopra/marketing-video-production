from band import *
M,LO,MID,FULL=mood('hype')
ids=[k for k in G if k not in('s0','end')]
groove(0,s('flat')-.15,M,LO); groove(s('flat')-.15,s('toy')-.15,M,MID,.9); groove(s('toy')-.15,D-2.0,M,FULL,.95); ending(D-2.0)
for w in G['s0']['words']: P(pop(300),w[1]-.03,.16)
for k in ids:
    t=s(k)-.15; P(whoosh(.4,350,3600),t-.22,.16); P(pop(420),t+.12,.08); P(whoosh(.35,600,2400),t+.75,.08); P(stamp(),t+1.15,.12)
finish()
