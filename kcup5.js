/* YALLA KART · Mashewe Cup: Coral Beach, Jeita Falls, Phantom Planks, Classic Raceway */
import {track,PI,TAU,mod,cl,sm,mix} from "./kkit.js?v=3";
const L={yolo:"EL DUNYA YOLO",lol:"UH LOLOLOLOLO",fan:"FANTOURA FANTIR FANTIR",ham:"SHERE3 L HAMRA",kher:"KHERBET ANAFAR",mos:"MOSS..TAFA",tash:"TASH SHAAER BADANE"};

/* ================= 17 · Coral Beach ================= */
const beach=track({name:"Coral Beach",th:"beach",desc:"A cobbled seaside village and a wide open beach, with grumpy ducks and the sea on your left.",len:1420,len0:1200,w:26,
  px:[[79,135,9,26],[79,112,9.4,26],[78,88,9,26],[79,66,7.6,27],[87,51,5.6,28],[101,44,3.6,32],[119,46,2,42],[129,57,1.6,48],[127,73,1.5,48],[115,85,1.5,46],[103,99,1.5,46],[97,117,1.5,46],[98,134,1.5,46],[106,149,1.5,46],[120,158,1.5,46],[136,164,1.5,44],[146,174,1.5,42],[146,186,1.7,40],[133,194,2,36],[119,200,2.8,31],[112,212,4,28],[106,223,5.2,27],[95,228,6.4,27],[85,220,7.6,27],[80,205,8.4,26],[79,182,9,26],[79,158,9,26]],
  theme:{sh:7,sky:0x4aa3ee,fog:0xbfe6ff,fogR:[260,1100],light:1.15},
  custom(C){C.row([90,48],6);C.row([126,162],6,.8);C.row([80,203],5);
    C.pad([79,95],{lat:.45,w:8});C.pad([79,176],{lat:-.45,w:8});
    for(const [x,y,ph] of [[128,64,0],[109,91,1.5],[97,118,3],[104,146,4.4],[138,166,.8]])C.haz("duck",[x,y],{set:{amp:15,sp:.55,r:2,ph}});
    C.beach=C.rg([112,45],[136,193]);C.town=C.rg([80,206],[82,58])},
  scene(S){const {C,Q,F,E,N,rg,T,A,M,D,R}=S,p=S.paint,B=C.beach,on=(i,m=0)=>S.inS(i,B,m);
    const cob=p.cobble(),sand=p.sand("#efdfae"),wet=p.sand("#d9d2c0"),gr=p.grass("#74c43f","#8dda52","#58a52e");
    S.floor([[i=>on(i),sand,.26],[i=>on(i,7),wet,.3],[null,cob,.36]]);S.kerb(i=>!on(i,3),p.brick("#c86a3c","#b0562e","#7a3a1c",64,64),1.3,.5);
    S.verge(gr,{test:i=>!on(i,6)});S.verge(sand,{test:i=>on(i,6),em:.26});
    /* the sea is on the left of the beach, the cliff on the right */
    const [cx]=M(128,120);S.land(sand,{base:.8,reach:26,em:.26,far:0xefdfae,nofar:1,tint:(c,x,y,z)=>{const g=y>3.4;c.set(g?"#8ddb5c":"#ffffff")},shape:(y,x,z,d,i,by)=>{const sx=(x-S.M(0,0)[0])*S.fl,zz=z;void zz;const e=S.M(0,0);const mx=(x-e[0])/(S.M(1,0)[0]-e[0]),my=(z-e[1])/(S.M(0,1)[1]-e[1]);void sx;
      const inside=mx<108&&mx>86&&my>66&&my<205;/* the land between beach and village */if(inside&&d>1){const t=sm(cl((d-1)/7,0,1));return mix(y,by<3?6.4:8.2,t)}
      if(mx<86||my<58&&mx<112||my>205){return d<6?y:mix(y,mx<72?13:7,sm(cl((d-6)/16,0,1)))}
      /* towards the sea it goes under */return mix(y,-7,sm(cl((d-2)/30,0,1)))}});
    S.water(-.6,p.water("#2a86e8"));S.sky({clouds:24,ridges:[[.507,10,"#1f62b8",1]]});
    /* foam along the shore */{const ft=S.tex(256,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle="rgba(255,255,255,.9)";c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h*.45+Math.sin(x/w*TAU*2)*9+Math.sin(x/w*TAU*5)*5);c.lineTo(w,h);c.fill()}),fm=S.bas(ft,{transparent:true,depthWrite:false});const m=S.strip(B.a+6,B.l-12,i=>[-S.fl*(E(i)+11),-.9],i=>[-S.fl*(E(i)+21),-1.5],fm,(i,j)=>[j*.06,1,j*.06,0]);A.push(t=>{ft.offset.x=t*.015;m.position.y=Math.sin(t*1.1)*.22+.55})}
    /* cliff on the right of the beach */const cl2=S.lit(p.cliff("#ecd8a2","#c9ab6c","#8a6d3e"),.42);{const r=rg([116,87],[122,158]),tp=j=>7.6*sm(Math.min(1,j/12,(r.l-j)/12))-.6;S.strip(r.a,r.l,i=>[S.fl*(E(i)+.6),-1],(i,j)=>[S.fl*(E(i)+2.6),tp(j)],cl2,(i,j)=>[j*.07,0,j*.07,.6]);S.strip(r.a,r.l,(i,j)=>[S.fl*(E(i)+2.6),tp(j)],(i,j)=>[S.fl*(E(i)+7),tp(j)-.6],S.lit(gr,.35),(i,j)=>[0,j*.09,.2,j*.09]);
      const r2=rg([112,212],[82,212]);S.strip(r2.a,r2.l,(i,j)=>[-S.fl*(E(i)+6),0],(i,j)=>[-S.fl*(E(i)+9),14*sm(Math.min(1,j/8,(r2.l-j)/8))],cl2,(i,j)=>[j*.07,0,j*.07,1])}
    /* village: stone wall, houses, umbrellas, flags */
    const w1=rg([79,186],[79,74]);S.wall(w1,"L",p.slabs("#c9c4b4","#7d786a",4),{h:3,d:.5,w:2.4,top:"#e2ddcc",rep:.12});S.fence(rg([79,122],[80,62]),"R",{c:"#fff4e0",c2:"#ff9ab8",cap:"#ff5a8a"});
    const hc=["#ffe08a","#ffb3c7","#fff0d0","#ffcf9a","#c9ecff"],rc=["#e8543a","#ff7a9a","#d8643a","#3aa6a0"];
    for(let k=0;k<13;k++){const i=mod(w1.a+4+k*Math.floor(w1.l/13),N),f=F(i,-S.fl*(E(i)+17+S.rnd(0,5)),2.4,S.fl*PI/2);S.house(f,{w:S.rnd(11,15),d:11,h:S.rnd(9,17),c:hc[k%5],r:rc[k%4],sh2:"#ffffff"});if(k%2)S.umbrella(F(i+7,-S.fl*(E(i)+7),2.6),[["#ff5a8a","#fff"],["#ffd23f","#fff"],["#3aa6ff","#fff"]][k%3],5.4)}
    for(let k=0;k<5;k++){const i=mod(rg([79,182],[79,166]).a+k*12,N);S.house(F(i,S.fl*(E(i)+15),1,-S.fl*PI/2),{w:12,d:10,h:S.rnd(8,14),c:hc[(k+2)%5],r:rc[(k+1)%4]});S.bunting(i,13,undefined,{d:2})}
    /* the pink arch */S.gate({kind:"arch",c:"#ff7aa8",c2:"#ff93bb",h:19,d:3,t:5,bg:"#ff5a8a",fg:"#ffffff",rim:"#ffe23a",y:15});S.line(p.checks("#ff8fb5","#ffffff",16,4),6);
    for(const e of [-1,1])for(let k=0;k<6;k++)S.bush(F(0,e*(E(0)+3),0),k,2,["#58b83a","#78d24a"],["#ff5a8a","#fff","#ffd23f"]);
    /* pink rock arches in the water */for(const [x,y,s] of [[172,70,1.5],[160,30,1.1],[176,128,1.8],[190,176,1.3]]){const [a,b]=M(x,y),f=S.W0(a,-2,b,R()*2+.5,s);for(let k=0;k<13;k++){const t=k/12*PI;Q.rock(k%2?"#e88aa8":"#d8758f",f,Math.cos(t)*15,Math.sin(t)*17,0,6.4,6,6.8,[k,k*.4,0])}for(const e of [-1,1])Q.rock("#c9657f",f,e*15,1,0,9,7,8,[0,e,0])}
    /* a liner and a pier with crates */{const [a,b]=M(108,8),[g,P2]=S.group(S.W0(a,-.4,b,.25)),I=new T.Matrix4();P2.box("#f7f7fb",I,0,5,0,78,9,16);P2.box("#e63946",I,0,1.4,0,79,2.6,16.6);P2.cone("#f7f7fb",I,42,5,0,9,14,[0,0,-PI/2],0,4);for(const [w,y] of [[56,12],[42,17],[28,21]]){P2.box("#ffffff",I,-4,y,0,w,4,12);for(let k=0;k<w/4;k++)for(const z of [-1,1])P2.box("#2a5a9a",I,-4-w/2+2+k*4,y,z*6.1,2,1.4,.2)}for(const x of [-12,2]){P2.cyl("#e63946",I,x,28,0,3,11,[0,0,.12],0,12);P2.cyl("#1f2a44",I,x-.7,33,0,3.1,2,[0,0,.12],0,12)}P2.done();A.push(t=>{g.position.y=-.4+Math.sin(t*.6)*.6;g.rotation.z=Math.sin(t*.5)*.01})}
    {const r=rg([84,55],[104,44]);for(let k=0;k<9;k++){const i=mod(r.a+k*Math.floor(r.l/9),N),f=F(i,-S.fl*(E(i)+7+S.rnd(0,4)),.4,R());S.crate(f,S.pick(["#ff8a9a","#4ab8a0","#ffd05a","#b8843e"]),3);if(k%2)S.crate(S.W0(f.elements[12],f.elements[13]+3,f.elements[14],R()),S.pick(["#5aa8ff","#ffd05a"]),2.4)}}
    /* palms, beach umbrellas, towels, boats, flowers */
    S.beside(34,3,12,(f,k)=>S.palm(f,k),{r:C.town,side:"R",minY:-.4});S.beside(16,5,12,(f,k)=>S.palm(f,k),{r:B,side:"L",y:-1.4,m:1});
    S.beside(20,1,5,(f,k)=>{S.umbrella(f,[["#ff5a5a","#fff"],["#3aa6ff","#fff"],["#ffd23f","#fff"],["#3fbf6a","#fff"]][k%4],5);Q.box(["#ff9ab8","#8ad4ff","#ffe08a"][k%3],f,2.6,.1,0,2,.12,4.4)},{r:B,m:1});
    S.beside(46,1.5,14,(f,k)=>k%3?S.flower(f,k):S.bush(f,k),{r:C.town});
    for(const [x,y,c] of [[170,96,"#ffd23f"],[158,152,"#ff5a5a"],[186,150,"#3fbf6a"]]){const [a,b]=M(x,y),[g,P2]=S.group(S.W0(a,-.5,b,R()*6)),I=new T.Matrix4();P2.box("#ffffff",I,0,.6,0,3.4,1.6,10);P2.cone("#ffffff",I,0,.7,6.4,1.9,3.4,[PI/2,0,0],0,4);P2.cyl("#8a5a2a",I,0,6,0,.2,11);P2.cone(c,I,0,6.6,-1.4,4,9,[0,0,0],0,3);P2.done();A.push(t=>{g.position.y=-.5+Math.sin(t*1.2+x)*.35;g.rotation.z=Math.sin(t+x)*.06})}
    S.bill([79,104],"R",L.yolo,"#ff5a8a","#ffffff",{d:9});S.bill([94,46],"R",L.tash,"#ffd23f","#2a1608",{d:11,w:26});S.bill([104,146],"R",L.lol,"#1f8ae0","#ffffff",{d:4,t:.8,y:3});S.bill([148,181],"R",L.kher,"#ff7a2a","#ffffff",{d:7,t:.7,y:3});S.bill([82,214],"R",L.ham,"#8e1f3a","#ffe6b0",{d:9});
    for(let k=0;k<7;k++){const [g,P2]=S.group(),I=new T.Matrix4();P2.box("#fff",I,-.9,0,0,2,.12,.5,[0,0,-.3]);P2.box("#fff",I,.9,0,0,2,.12,.5,[0,0,.3]);P2.ball("#fff",I,0,0,.2,.4);P2.done();const [a,b]=M(S.rnd(60,180),S.rnd(20,220));A.push(t=>{g.position.set(a+Math.cos(t*.4+k)*30,24+k*2+Math.sin(t+k)*2,b+Math.sin(t*.4+k)*30);g.rotation.y=-t*.4-k;g.rotation.z=Math.sin(t*5+k)*.15})}}});

/* ================= 18 · Jeita Falls ================= */
const falls=track({name:"Jeita Falls",th:"falls",desc:"A short clay loop round a deep pool, with water crossing the road, a timber bridge and a row of boost strips.",len:1240,len0:993,w:42,
  px:[[76,114,7,42],[77,93,7,42],[80,73,6.6,43],[88,57,6,44],[101,47,5.4,44],[117,44,5,44],[132,48,5,44],[143,60,5,44],[149,77,5.6,40],[150,98,6.4,38],[150,120,6,38],[156,138,5.4,42],[169,150,5,44],[178,164,5,46],[176,180,5,46],[165,193,5,46],[149,200,5.2,46],[133,197,5.6,44],[117,192,6,42],[100,194,6.4,42],[86,188,6.8,42],[78,175,7,42],[76,155,7,42],[76,134,7,42]],
  theme:{sh:2,sky:0x63b6f0,fog:0xcfe8f5,fogR:[260,1000]},slow:[.05,4,.8],
  custom(C){C.row([149,118],6);C.row([152,199],6,.8);C.row([76,150],5);
    for(const [x,y,l] of [[176,158,.5],[178,172,.5],[170,190,.5],[142,199,.5],[108,193,.5]])C.pad([x,y],{lat:l,w:15});
    C.open([92,53],[128,47],"R");C.open([160,195],[178,172],"R");C.open([176,178],[158,197],"R");C.bank([92,53],[146,66],.09);C.bank([166,148],[156,198],.1);
    C.timber=C.rg([147,70],[152,128])},
  scene(S){const {C,Q,F,E,N,rg,T,A,M,R,inS}=S,p=S.paint;
    const clay=p.earth("#cf8f3f",{ruts:[.5],rut:"rgba(150,62,28,.42)"}),pl=p.planks(["#a8713a","#b97f45","#966230"]),gr=p.grass("#4fb43a","#69cc4c","#3a9429");
    S.floor([[i=>inS(i,C.timber),pl,.34],[null,clay,.36]]);
    /* the groove with a checked line in the middle */{const ck=S.lit(p.checks("#c98a6a","#a44a2a",2,8),.36,{polygonOffset:true,polygonOffsetFactor:-2});ck.map.repeat.set(1,1);S.strip(0,N,i=>[-1.7,.1],i=>[1.7,.1],ck,i=>[0,i*.18,1,i*.18],i=>inS(i,C.timber))}
    S.kerb(i=>!inS(i,C.timber,2),"#a4532f",1.4,.7);S.verge(gr,{em:.34});
    const [px0,py0]=M(114,122);const inPool=(x,z)=>{const e=M(0,0),mx=(x-e[0])/(M(1,0)[0]-e[0]),my=(z-e[1])/(M(0,1)[1]-e[1]);return[mx,my]};
    S.land(gr,{base:9,reach:30,far:0x4fae3a,tint:(c,x,y)=>c.set(y<0?"#8a8f96":y>34?"#d8dde2":y>19?"#b9c0c4":"#ffffff"),shape:(y,x,z,d,i,by)=>{const [mx,my]=inPool(x,z);const inside=((mx-113)/34)**2+((my-122)/72)**2<1.15||((mx-150)/24)**2+((my-170)/22)**2<1;
      if(inside)return mix(y,-22,sm(cl((d-1.5)/8,0,1)));return mix(y,9+Math.max(0,d-26)*.55+Math.sin(x*.05)*4+Math.cos(z*.045)*4,sm(cl((d-6)/30,0,1)))}});
    S.water(-15,p.water("#3a8fe0"),{at:[px0,py0],w:230,h:300});
    S.sky({clouds:22,ridges:[[.5,96,"#9fb4c4",1,"peak"],[.51,60,"#7f98a8",3,"peak"],[.515,26,"#4f9a4a",2]]});
    /* stone banks round the pool, and falls down into it */const cf=S.lit(p.cliff("#c3c8cc","#8f979e","#5a636c"),.34);S.strip(0,N,i=>[S.fl*(E(i)+2),-.2],i=>[S.fl*(E(i)+6),-22],cf,(i,j)=>[j*.08,1,j*.08,0]);
    const wt=p.falls("#7fb6ee");A.push(t=>{wt.offset.y=(t*.5)%1});const wm=S.bas(wt,{transparent:true,opacity:.82});
    /* water that runs over the road */for(const [a,b] of [[[86,60],[96,50]],[[166,192],[152,200]]]){const r=rg(a,b);S.strip(r.a,r.l,i=>[-S.fl*(E(i)+3),.3],i=>[0,.24],wm,(i,j)=>[j*.05,1,j*.05,.5]);S.strip(r.a,r.l,i=>[0,.24],i=>[S.fl*(E(i)+2),.2],wm,(i,j)=>[j*.05,.5,j*.05,0]);S.strip(r.a,r.l,i=>[S.fl*(E(i)+2),.12],i=>[S.fl*(E(i)+7),-16],wm,(i,j)=>[j*.05,1,j*.05,0]);
      const m=mod(r.a+(r.l>>1),N),f=F(m,-S.fl*(E(m)+3),0,S.fl*PI/2);S.falls(f,r.l*2.1,52,{});for(let k=0;k<16;k++){const h=k*4,s=k%2?1:-1;Q.rock(k%3?"#b9c0c6":"#a3abb3",f,s*(r.l*1.1+6+R()*5),h,-6-R()*6,10+R()*6,8,9,[k,k*2,0])}Q.rock("#aab2ba",f,0,60,-14,r.l*1.4+12,16,14,[0,.3,0])}
    /* tall grey cliffs round the outside */for(let k=0;k<46;k++){const i=Math.floor(k/46*N),d=E(i)+46+R()*34,q=S.tr.at(i,-S.fl*d,0);if(!S.clear(q.x,q.z,14))continue;const h=26+R()*44;Q.rock(k%2?"#b3bcc4":"#9aa4ae",S.W0(q.x,6,q.z,R()*6),0,h*.4,0,16+R()*9,h*.75,15+R()*8,[R()*.3,R()*3,R()*.3]);if(k%5===2)S.falls(S.W0(q.x+(px0-q.x)*.1,6,q.z+(py0-q.z)*.1,Math.atan2(px0-q.x,py0-q.z)),9,h*.8)}
    /* timber hall on the right leg */{const r=C.timber;S.deck(i=>inS(i,r,3),p.planks(["#7a4e26","#8a5a2e"]),1.4,{x:1});for(const s of [-1,1])S.vert(r,s,i=>E(i)-.1,.05,1.8,S.lit(pl,.3),.12);for(let j=0;j<=r.l;j+=14){const f=F(r.a+j),w=E(r.a+j)+1.4;for(const s of [-1,1])Q.cyl("#8a5a2e",f,s*w,5,0,1.3,16,null,0,10);Q.box("#a8713a",f,0,12.6,0,w*2+4,1.6,2)}S.strip(r.a+2,r.l-4,i=>[-E(i)-3,13.4],i=>[0,17],S.lit(pl,.28),(i,j)=>[0,j*.12,2,j*.12]);S.strip(r.a+2,r.l-4,i=>[0,17],i=>[E(i)+3,13.4],S.lit(pl,.28),(i,j)=>[0,j*.12,2,j*.12])}
    S.fence({a:0,l:N-1},"L",{c:"#b8854a",c2:"#d8a868",step:5});S.fence({a:0,l:N-1},"R",{c:"#b8854a",c2:"#d8a868",step:5});
    /* painted clay jars in rows on the outer bank */for(let k=0;k<44;k++){const i=mod(Math.floor(N*(.36+.5*k/44)),N),f=F(i,-S.fl*(E(i)+8+(k%2)*3),1);if(inS(i,C.timber,4))continue;Q.cyl("#e8e0c8",f,0,1.6,0,1.5,2.4,null,0,12);Q.ball("#e8e0c8",f,0,2.6,0,1.6);Q.cyl("#2f9a6a",f,0,2.4,0,1.66,.5,null,0,12);Q.cyl("#d8543a",f,0,1.5,0,1.56,.4,null,0,12);Q.cyl("#c9c0a4",f,0,4.3,0,.8,.9,null,0,10)}
    /* parasol roofs of straw, trees, flags at the start */
    S.beside(16,14,30,(f,k)=>{Q.cyl("#8a5a2e",f,0,4,0,.45,9);Q.cone("#c9a25a",f,0,9.4,0,6.4,4,null,0,10);Q.cone("#dcb870",f,0,10.8,0,4,2.8,null,0,10)},{side:"L"});
    S.beside(60,14,58,(f,k)=>k%3?S.pine(f,k):S.tree(f,k),{side:"L"});S.beside(40,9,26,(f,k)=>k%2?S.bush(f,k):S.flower(f,k),{side:"L"});
    for(const d of [12,30,48])S.bunting(d,15,undefined,{d:4});S.gate({c:"#a8713a",c2:"#d8a868",h:15,d:3.4,bg:"#1f7a5a",fg:"#ffe23a"});S.line();
    S.bill([88,60],"L",L.lol,"#ffd23f","#2a1608",{d:13,y:6});S.bill([150,64],"L",L.mos,"#2a9df4","#fff",{d:12,y:6});S.bill([176,190],"L",L.yolo,"#e63946","#fff",{d:12,t:.8,y:6});S.bill([92,193],"L",L.fan,"#1f7a5a","#ffe23a",{d:13,w:28,y:6});
    S.arrows(rg([134,50],[148,72]),"L",{d:3});S.arrows(rg([179,160],[164,194]),"L",{d:3});S.air(60,0xeaf6ff,{v:-1.2,size:.4})}});

/* ================= 19 · Phantom Planks ================= */
const ghost=track({name:"Phantom Planks",th:"haunted",desc:"A pier of creaking planks over nothing, square corners, missing walls and a jump over the broken part.",len:843,w:27,
  px:[[46,116,6,27],[46,96,6,27],[46.5,78,6,27],[52,66.5,6,28],[64,63,6,27],[78,63.5,6,27],[88,69,6,28],[92,81,6,27],[95,95,6,28],[105,105.5,6,28],[122,108,6,27],[140,108.6,6,27],[158,109,6.4,27],[172,109.4,6,29],[184,113,6,32],[190,124,6,29],[190,138,6,28],[183,150,6,28],[170,155,6,27],[154,155.6,6,27],[142,158.6,6,28],[135.6,168,6,28],[134,182,6,28],[128,195,6,29],[114,201,6,28],[99,201,6,27],[86,194,6,27],[74,188.6,6,27],[60,187,6,28],[49.6,179,6,28],[46,166,6,27],[46,142,6,27]],
  theme:{sh:0,sky:0x0a1226,fog:0x0b1020,fogR:[70,420],light:.8,hill:0},lip:[["#ffd23f",0],["#fff2a0",.5],["#ffb52e",1]],slow:[.045,6,.7],
  custom(C){C.row([51,67],6);C.row([188,146],6);C.row([92,198],5);C.pad([54,184],{lat:.4,w:9});C.gapS=C.gap([160,109],[170,109.3],{pow:.8,padw:.6});
    C.open([47,74],[60,63],"L");C.open([92,84],[104,106],"L");C.open([140,108],[160,109],"LR");C.open([172,109],[188,118],"R");C.open([190,130],[182,151],"L");C.open([146,157],[135,170],"R");C.open([133,186],[116,201],"L");C.open([84,193],[70,188],"R");C.open([54,184],[46,168],"L");
    for(const [x,y,l,ph] of [[70,63,0,0],[118,108,.3,2],[152,155.6,0,4],[106,201,-.2,1]])C.own([x,y],{ph,lat:l,r:2.2,make(o,T,D){const g=new T.Group(),m=new T.MeshLambertMaterial({color:0xf2f4ff,emissive:0x8a90c0,emissiveIntensity:.5,transparent:true,opacity:.86});const b=new T.Mesh(new T.SphereGeometry(1.7,18,14),m);b.scale.y=1.15;g.add(b);for(let k=0;k<7;k++){const a=k/7*TAU,c=new T.Mesh(new T.ConeGeometry(.62,1.6,7),m);c.rotation.x=PI;c.position.set(Math.cos(a)*1.15,-1.6,Math.sin(a)*1.15);g.add(c)}const e=new T.MeshBasicMaterial({color:0x14142a});for(const s of [-1,1]){const q=new T.Mesh(new T.SphereGeometry(.3,8,8),e);q.scale.y=1.6;q.position.set(s*.6,.35,1.5);g.add(q)}const mo=new T.Mesh(new T.SphereGeometry(.45,10,8),e);mo.position.set(0,-.55,1.55);mo.scale.y=.8;g.add(mo);o.g=g;return g},
      run(o,G,t,D){const tr=G.tr,W=tr.W[o.i],s=Math.sin(t*.7+o.ph),lat=s*(W/2-3),p=tr.at(o.i,lat,0);o.g.position.set(p.x,p.y+2.8+Math.sin(t*2+o.ph)*.6,p.z);o.g.rotation.y=Math.atan2(-tr.TX[o.i],-tr.TZ[o.i]);o.lat=lat;for(const k of G.karts)if(!(k.fallT>0||k.remote||k.invT>0)&&k.y<p.y+3.5&&Math.hypot(k.pos.x-p.x,k.pos.z-p.z)<2.6)D.hit(k,"spin",null,G)},dodge:5});},
  scene(S){const {C,Q,F,E,N,rg,T,A,M,R,D,inS}=S,p=S.paint,OP=S.tr.openAt;
    const pl=p.planks(["#8a6236","#7a5530","#946b3c","#6f4c2a"],{along:1,n:5});S.floor([[null,pl,.3,1/18]]);S.kerb(null,p.planks(["#5a3d20"],{n:2}),.9,.3);
    S.deck(()=>true,p.planks(["#4a331c","#3f2b17"]),1.5);S.lips("#4a331c",3);
    /* low stone walls where there still are some */const st=p.slabs("#b5a27c","#6a5a3c",5);S.wall({a:0,l:N-1},"L",st,{h:1.7,d:-1,w:2.2,top:"#cdbb92",end:"#8f7d58"});S.wall({a:0,l:N-1},"R",st,{h:1.7,d:-1,w:2.2,top:"#cdbb92",end:"#8f7d58"});
    /* posts down into the dark, crossbeams */for(let i=0;i<N;i+=11)if(!S.gap(i))for(const s of [-1,1]){Q.box("#3a2816",F(i,s*(E(i)-2)),0,-17,0,1.5,32,1.5);if(i%22===0)Q.box("#4a331c",F(i),0,-6,0,S.W[i],1,1,[0,0,s*.22])}
    /* broken platform beside the jump, planks with holes */{const [a,b]=M(168,84);const f=S.W0(a,5.9,b);for(let k=0;k<9;k++){if(k===4)continue;Q.box(k%2?"#7a5530":"#6a4928",f,(k-4)*7,R()*.4-1,R()*4,6.2,1.1,46+R()*14,[R()*.05,0,R()*.05])}for(const [x,z] of [[-28,-24],[28,-24],[-28,24],[28,24]])Q.box("#3a2816",f,x,-17,z,1.6,32,1.6)}
    for(const [x,y] of [[50,70],[90,72],[98,102],[188,118],[186,148],[137,164],[131,192],[52,183]]){const i=S.q(x,y),f=F(i,S.fl*S.W[i]*.33,.12);Q.box("#050508",f,0,0,0,2.6,.06,2,[0,.6,0],1);Q.box("#050508",f,1.4,0,1.2,1.4,.06,1.2,[0,1,0],1)}
    /* lanterns */for(let i=6;i<N;i+=26)if(!S.gap(i)){const s=(i/26|0)%2?1:-1,f=F(i,s*(E(i)+.6));Q.box("#3f2b17",f,0,3,0,.5,9,.5);Q.box("#3f2b17",f,-s*1.1,7.2,0,2.6,.4,.4);Q.box("#ffb84a",f,-s*2.1,6,0,.9,1.2,.9,null,1);Q.cone("#2a1c0e",f,-s*2.1,7,0,.9,.8,null,0,4)}
    S.sky({stops:[[0,"#050914"],[.5,"#101c3a"],[1,"#1c2c52"]],clouds:18,cc:"rgba(38,52,92,.8)",cs:"rgba(16,24,48,.8)",sun:[.62,.2,26,"rgba(240,244,255,1)"],ridges:[[.53,34,"#060a16",2],[.55,20,"#03050c",4]]});
    {const m=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.MeshBasicMaterial({color:0x04060d}));m.rotation.x=-PI/2;m.position.y=-34;S.G.add(m);const fg=S.tex(256,256,(c,w,h)=>{for(let k=0;k<40;k++){const x=R()*w,y=R()*h,r=20+R()*50;for(const o of [0,w,-w]){const g=c.createRadialGradient(x+o,y,1,x+o,y,r);g.addColorStop(0,"rgba(120,140,200,.16)");g.addColorStop(1,"rgba(120,140,200,0)");c.fillStyle=g;c.fillRect(x+o-r,y-r,r*2,r*2)}}});fg.repeat.set(14,14);const q=new T.Mesh(new T.PlaneGeometry(1600,1600),S.bas(fg,{transparent:true,depthWrite:false}));q.rotation.x=-PI/2;q.position.y=-13;S.G.add(q);A.push(t=>fg.offset.set(t*.01,t*.006))}
    /* far ghosts, dead trees rising out of the mist */{const n=26,g=new T.SphereGeometry(1.5,10,8),im=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xdfe6ff,transparent:true,opacity:.6}),n),o=new T.Object3D(),d=[];for(let k=0;k<n;k++){const [a,b]=M(S.rnd(20,215),S.rnd(40,225));d.push([a,S.rnd(12,34),b,R()*6])}im.frustumCulled=false;S.G.add(im);A.push(t=>{d.forEach(([x,y,z,h],k)=>{o.position.set(x+Math.sin(t*.3+h)*9,y+Math.sin(t*.9+h)*2,z+Math.cos(t*.27+h)*9);o.scale.set(1,1.25+.1*Math.sin(t*3+h),1);o.updateMatrix();im.setMatrixAt(k,o.matrix)});im.instanceMatrix.needsUpdate=true})}
    for(let k=0,n=0;k<400&&n<24;k++){const [x,z]=M(S.rnd(10,225),S.rnd(30,235));if(!S.clear(x,z,7))continue;n++;const f=S.W0(x,-34,z,R()*6),h=S.rnd(34,52);Q.cyl("#141821",f,0,h/2,0,1.3,h,[0,0,S.rnd(-.06,.06)],0,6);for(let j=0;j<5;j++)Q.cyl("#141821",f,Math.sin(j*2)*3,h*(.6+j*.08),Math.cos(j*2)*3,.4,9,[Math.cos(j*2)*.9,0,-Math.sin(j*2)*.9],0,5)}
    S.gate({c:"#5a3d20",c2:"#8f7d58",h:14,d:1.4,bg:"#17122a",fg:"#b8ff5a",rim:"#8f7d58"});S.line();
    S.bill([46,86],"R",L.lol,"#2a1a4a","#b8ff5a",{d:9,y:3});S.bill([110,107],"R",L.kher,"#4a1020","#ffd9a0",{d:9,y:3});S.bill([165,155],"R",L.fan,"#12304a","#aef0ff",{d:9,y:3,w:28});S.bill([80,190],"L",L.mos,"#2a1a4a","#ffd23f",{d:9,y:3});
    S.air(80,0xa8b8e8,{v:-.6,size:.35})}});

/* ================= 20 · Classic Raceway ================= */
const race=track({name:"Classic Raceway",th:"raceway",desc:"Long bends between green hills, a hairpin round a giant mushroom and a straight through the big green pipe.",len:2020,len0:1625,w:25,
  px:[[43,114,2,25],[43,97,2,25],[47,85,2,26],[60,76,2,26],[75,69,2,26],[87,66.5,2,27],[95,71,2,27],[95,84,2,26],[93,96,2,26],[98,107,2,26],[111,115,2,25],[127,120,2,25],[143,121.6,2,25],[153,116,2,26],[159,103,2,25],[164,90,2,25],[172,80,2,27],[182,77.6,2,28],[188.6,85,2,28],[188,97,2,26],[181,108,2,25],[178.6,119,2,25],[184,130,2,25],[189.6,142,2,25],[190,160,2,25],[190,180,2,25],[189.6,196,2,27],[182,206,2,28],[170,205,2,28],[164.6,195,2,27],[163.6,180,2,26],[158,167,2,27],[146,162,2,26],[128,162,3,26],[108,162,4.4,27],[88,162,4.2,27],[68,161,2.4,26],[52,157.6,2,27],[44,148,2,27],[43,132,2,25]],
  theme:{sh:9,sky:0x3f8ff0,fog:0xc4e4ff,fogR:[300,1200]},slow:[.05,4,.8],
  custom(C){C.row([66,73],5);C.row([112,115],5);C.row([186,134],5);C.row([164,194],5);C.pad([190,170],{lat:-.4,w:9});C.pad([112,162],{lat:0,w:10});C.pad([43,104],{lat:.4,w:8});
    for(const [x,y,s] of [[96,102,1],[160,118,-1],[176,112,1],[188,150,1],[174,190,-1],[52,152,1]]){const i=C.q(x,y);const h=C.haz("plant",i,{});h.lat=s*C.fl*(C.W[i]/2+5.4);h.r=2.2}
    C.pipe=C.rg([122,162],[82,162])},
  scene(S){const {C,Q,F,E,N,rg,T,A,M,R,inS}=S,p=S.paint;
    const as=p.asphalt("#5f6368",{edge:"#eef0f2"}),gr=p.grass("#59b52f","#74cf42","#439722");S.floor([[null,as,.3]]);S.kerb(null,"#e9ecef",.7,.14);S.verge(gr);
    S.land(gr,{base:2.4,reach:40,far:0x56b030,hills:(x,z,d)=>d>16?(1+Math.sin(x*.021+1)*Math.cos(z*.019))*6*cl((d-16)/40,0,1)+(1+Math.sin(x*.05+z*.03))*2*cl((d-16)/30,0,1):0});
    S.sky({clouds:28,ridges:[[.505,30,"#6fbf4a",1],[.512,18,"#4f9f38",4]]});
    /* the pipe */{const r=C.pipe,gT=S.tex(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);["#1f8a34","#37b34c","#1f8a34","#2fa344","#187a2c"].forEach((a,k)=>g.addColorStop(k/4,a));c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle="rgba(0,0,0,.14)";for(let k=0;k<4;k++)c.fillRect(0,k*64,w,5)});S.hall(r,gT,{round:1,h:16,out:.4,em:.34});S.hall(r,gT,{round:1,h:18.4,out:3,em:.3});for(const k of [r.a,r.a+r.l]){const f=F(k),w=E(k)+3.4;for(let j=0;j<20;j++){const a=(j+.5)/20*PI*1.1-.05*PI;Q.box(j%2?"#34b84c":"#2aa442",f,Math.cos(a)*(w+.4),Math.sin(a)*18.6,0,w*.2,5.4,5,[0,0,a-PI/2])}}
      const m=mod(r.a+(r.l>>1),N);S.board(r.a-2,L.ham,"#8e1f3a","#ffe6b0",20,4,22.6)}
    /* block walls and brick walls */const bl=S.tex(256,64,(c,w,h)=>{for(let x=0;x<8;x++)for(let y=0;y<2;y++){c.fillStyle=(x+y)%2?"#ffd23f":"#f0722a";c.fillRect(x*32,y*32,32,32);c.fillStyle="rgba(255,255,255,.25)";c.fillRect(x*32+2,y*32+2,28,4)}}),br=p.brick("#c98a5a","#b87848","#7a4a2a");
    S.wall(rg([43,140],[46,86]),"L",bl,{h:4,d:.2,rep:.09,top:"#ffe08a"});S.wall(rg([43,136],[43,92]),"R",br,{h:5,d:.2,rep:.06,top:"#d8a070"});S.wall(rg([110,114],[150,119]),"R",br,{h:3.6,d:.4,rep:.06,top:"#d8a070"});S.wall(rg([189,150],[172,206]),"L",bl,{h:4,d:6,rep:.09,top:"#ffe08a"});S.wall(rg([190,146],[190,190]),"R",br,{h:3.4,d:.4,rep:.06,top:"#d8a070"});S.wall(rg([78,162],[44,150]),"L",bl,{h:4,d:.6,rep:.09,top:"#ffe08a"});S.wall(rg([157,167],[128,162]),"R",br,{h:3.6,d:.6,rep:.06,top:"#d8a070"});
    /* sand trap on the outside of the hairpin */{const r=rg([190,190],[170,206]);S.strip(r.a,r.l,i=>[-S.fl*(S.W[i]/2+1),.08],i=>[-S.fl*(E(i)+5),.1],S.lit(p.sand("#e9cf8e"),.4),(i,j)=>[0,j*.09,.7,j*.09])}
    /* giant mushroom in the hairpin and others */{const [a,b]=M(179,98);S.toad(S.W0(a,2,b),0,44,["#ef5a3a","#fff0d0","#fff"]);const [c,d]=M(66,92);S.toad(S.W0(c,2,d),0,30,["#f0a23a","#fff4d8","#fff"]);const [e,g]=M(120,140);S.toad(S.W0(e,2,g),0,26,["#6a9cf0","#fff4d8","#fff"]);const [h,k]=M(206,130);S.toad(S.W0(h,3,k),0,34,["#f0a23a","#fff4d8","#fff"])}
    S.stand(S.q(43,124),-S.fl,{w:60,rows:8,d:8,roof:"#e63946"});S.stand(S.q(43,142),-S.fl,{w:40,rows:6,d:8,roof:"#2a9df4"});
    S.beside(64,9,60,(f,k)=>k%4?S.tree(f,k):S.cedar(f,k),{});S.beside(56,4,20,(f,k)=>k%3?S.flower(f,k):S.bush(f,k),{});
    S.gate({c:"#2a2a38",c2:"#ffd23f",h:14,d:2,bg:"#141414",fg:"#ffd23f"});S.line();
    S.bill([58,77],"L",L.yolo,"#1f8a34","#ffffff",{d:8});S.bill([92,70],"L",L.mos,"#ffffff","#1f3a8a",{d:9,t:.8});S.bill([146,121],"L",L.lol,"#2a9df4","#fff",{d:9});S.bill([190,186],"L",L.tash,"#e63946","#fff",{d:12,t:.2,w:28});S.bill([160,170],"L",L.kher,"#ffd23f","#2a1608",{d:9,t:.7});S.bill([60,160],"R",L.fan,"#1a1026","#ffcf3a",{d:11,w:28});
    S.arrows(rg([176,78],[189,96]),"L",{d:1});S.arrows(rg([189,198],[166,200]),"L",{d:7})}});
export const tracks={16:beach,17:falls,18:ghost,19:race};
