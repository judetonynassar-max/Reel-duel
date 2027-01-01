# the trailer, in seconds
END=58.6
T=dict(warn=0,booth=2.3,lobby=6.0,stage=10.0,dark=14.3,miss=14.6,hallA=16.4,hallB=17.75,ride=18.7,tank=19.85,gate=20.95,belt=21.9,shop=25.0,cut=25.9,quiet=41.1,fin0=43.9,l1=44.5,l2=44.95,l3=45.4,l4=45.85,dead=46.5,eyes=47.0,hush=48.0,close=49.6,black=51.2,again=51.7,scare=54.7,title=55.6)
V=dict(a=2.75,b=6.1,c=10.05,d=14.95,e=16.55,f=21.55,g=41.3,h=52.0)
W=dict(a='Hello? You must be the new night guard.',b='Eleven people went missing here. They never found one.',c='Four machines on the stage. Count them, every hour.',d='Because they walk.',e='They come from the left. They come from the right.',f='And the toys… never turn your back on the toys.',h='Hello? Are you still there?')
D=dict(a=2.79,b=3.9,c=4.2,d=1.45,e=3.22,f=3.43,g=2.18,h=2.13)
# every picture once. f: a face, r: a room, p: a piece of the newspaper (page, x, y, width)
M=['r08_','fbrass','p10 .5 .19 .9','fpearl','r02_hush','fpatch','r13_','f4brass','fdiver','p10 .8 .755 .42','f3silas','r11_','fspindle','f4patch','r05_','fmorrow','p20 .5 .85 .42','f4knell','f3elizabeth','r09_','f4diver','fknell','f4spindle','r04_hush','f4morrow','f7faint','p10 .68 .935 .62','f4pearl','r12_','f4elizabeth','f4silas']
n=len(M);w=[1.55-1.0*(i/(n-1)) for i in range(n)];k=(T['quiet']-T['cut'])/sum(w);CUTS=[];t=T['cut']
for a,b in zip(M,w):CUTS.append((t,t+b*k,a));t+=b*k
