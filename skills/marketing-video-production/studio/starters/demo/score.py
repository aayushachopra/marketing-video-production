from band import *
M,LO,MID,FULL=mood('playful')          # playful confident calm tense hype laidback epic
c=[0,s('why')-.2,s('show')-.2,s('win')-.2,s('end')-.2]
for a,b,L in zip(c,c[1:]+[D-2.1],[LO,LO,MID,FULL,MID]): groove(a,b,M,L)
ending()
for i in range(11): P(ding(900+60*i),.12+i*.13,.09,-.5+i*.1)
p=wt('hook','paid'); [P(pop(240),p+.1+i*.16,.2,.4) for i in range(3)]
[P(paper(.14),c[1]+.15+i*.09,.10,-.6+i*.2) for i in range(7)]
ty=wt('show','type'); se=wt('show','send'); ye=wt('show','yes')
[P(tink(2400+90*(i%4)),ty-.1+i*.075,.022,-.2) for i in range(26) if ty-.1+i*.075<se-.1]
P(pop(620),se+.05,.2); P(whoosh(.5,500,3600),se+.25,.14,.3); P(pop(700),ye+.02,.2,.4); P(ding(1568),ye+.12,.14,.4)
[P(whoosh(.4,300,3000),t-.25,.16) for t in c[1:]]; P(harp(),wt('win','every')-.1,.10); P(pop(520),wt('end','try')-.08,.2)
finish()
