from band import *
M,LO,MID,FULL=mood('hype')
c=[0,s('b')-.1,s('c')-.1,s('d')-.1,s('e')-.15]
for a,b,L in zip(c,c[1:]+[D-2.0],[LO,MID,MID,FULL,FULL]): groove(a,b,M,L)
ending(D-2.0)
for k in('a','b','d'):
    for w in G[k]['words']: P(bang() if k=='a' else pop(300),w[1]-.03,.34 if k=='a' else .14)
u0,u1=s('c'),e('c')-.4; [P(stamp(),u0+(u1-u0)*i/9,.2+.02*i) for i in range(9)]
[P(whoosh(.35,400,4200),t-.2,.16) for t in c[1:]]; P(pop(520),s('e')+1.42,.25); P(shimmer(1.2),s('e')+1.4,.08)
finish()
