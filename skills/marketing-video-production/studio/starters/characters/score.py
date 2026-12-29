from band import *
fall=e('q1')+.7                       # the same moment film.js uses
groove(0,fall,MIN,{'mar','bass','rim','tick'},.95)
groove(s('c1')-.2,s('d1')-.3,MAJ,{'bass','mar','kick','clap','pluck','shk'})
groove(s('d1')-.3,D-2.1,MAJ,{'pad','bass','mar','heart','arp'},.9); ending()
tape_stop(fall,s('c1')-.2)
for i in range(4): P(step(),s('q1')-.78+i*.25,.16,.7-i*.12)
P(whoosh(.5,300,2600),fall-.05,.25); P(bang(),fall+.35,.5); [P(paper(.2),fall+.1+i*.09,.13,-.5+i*.1) for i in range(10)]; P(tink(2000),fall+1.5,.08,.4)
for t in(s('c1')-.2,s('d1')-.3): P(whoosh(.62,250,3200),t-.34,.2)
a=s('c1')-.1; b=wt('c1','place',0,2); [P(pop(280+12*i),a+(b-a)*i/44+.05,.06,-.5+i/40) for i in range(0,40,2)]
P(shimmer(1.4),s('d1')+.1,.08); finish()
