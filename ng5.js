/* THE NIGHT GUARD · chapter 5, The Way Out. Three levels, each in stages; whoever is caught starts again at the last stage.
   1 the hay field and the tunnel, 2 the pavilion of chapter 1 on the night it all happened, 3 the toy exchange seen from inside a mask.
   Same ticks, same seeds, same legs as the corridors in ngdeep.js. Alone only: this walk is not made for two. */
import {rnd,emit,cell,flood,clear,route,walk,plan,beside,spare,lurk,tread,shone,sees,caught,atPump,STEP} from "./ngdeep.js?v=10";
import {ROOMS,LINKS} from "./ngsim.js?v=10";
export const NIGHTS5=[["The Hay Field"],["14 September"],["Number 403"]];
export const STAGES={1:["field","chase","nest"],2:["sneak","parade","lift"],3:["phones","noise"]};
export const SUITS=["brass","patch","pearl"];
const fl=Math.floor,D4=[[1,0],[-1,0],[0,1],[0,-1]],PI=Math.PI;
const turn=(a,b)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return d};
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1],hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* a writable copy of a plan: solid cells, wall pictures (0-15), floor pictures (0-1) */
const open=m=>{m.M=m.m.split("").map(Number);m.T=m.M.map(()=>0);m.G=m.M.map(()=>0);return m},shut=m=>{m.m=m.M.join("");m.t=m.T.map(v=>v.toString(16)).join("");m.g=m.G.join("");delete m.M;delete m.T;delete m.G;return m};
const put=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1);
export const setCell=(m,x,y,solid,t)=>{const i=y*m.w+x;m.m=put(m.m,i,solid?"1":"0");if(t!=null)m.t=put(m.t,i,t.toString(16));m.rev=(m.rev||0)+1};
const base=(g,m,o)=>Object.assign(m,{ways:[],pumps:[],pc:[],ph:[],items:[],props:[],hs:[],k:0,bat:100,crank:0,water:0,air:100,ob:[],got:0,need:0,sus:0,watch:0,watchAt:1e9},o);
/* a thing on a wall that takes both hands for a while */
function thing(g,m,c,o,t){const q=beside(g,m,c);if(!q)return null;m.pumps.push(q);m.pc.push(0);m.ph.push(0);m.ob.push(o);if(t!=null)setCell(m,q[2],q[3],1,t);return q}
const used=(m,i)=>{m.pumps.splice(i,1);m.pc.splice(i,1);m.ph.splice(i,1);return m.ob.splice(i,1)[0]};
const far=(m,from,L)=>{const F=from.map(p=>flood(m,p[0],p[1]));let b=null;for(const c of L){const d=Math.min(...F.map(f=>f[c[1]*m.w+c[0]]));if(d>0&&(!b||d>b[1]))b=[c,d]}return b&&b[0]};
const start=(m,s,to)=>{const b=to||D4.map(([x,y])=>[s[0]+x,s[1]+y]).find(c=>!cell(m,c[0],c[1]))||[s[0]+1,s[1]];m.start=[s[0]+.5,s[1]+.5,Math.atan2(b[1]-s[1],b[0]-s[0])]};
const hunter=(id,how,c,o)=>({id,how,x:c[0]+.5,y:c[1]+.5,walk:0,d:99,on:1,seen:0,t:0,go:0,...o});

/* ---------- level 1 ---------- */
function field(g){const {m,nodes,s0}=plan(g,5,5,.45);open(m);const X=c=>1+c*STEP,mid=[X(2),X(2)];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)m.M[(mid[1]+y)*m.w+mid[0]+x]=0;for(let i=0;i<m.T.length;i++)m.T[i]=rnd(g)<.5?0:1;shut(m);base(g,m,{kind:"field",st:"field",well:mid});
  const corner=[[0,0],[4,0],[0,4],[4,4]].map(c=>[X(c[0]),X(c[1])]),s=corner[rnd(g)*4|0];start(m,s);
  const a=far(m,[s,mid],nodes),b=far(m,[s,mid,a],nodes);m.props.push({x:a[0]+.5,y:a[1]+.5,p:5,take:"handle"},{x:b[0]+.5,y:b[1]+.5,p:6,take:"rope"},{x:mid[0]+.5,y:mid[1]+.5,p:4,big:1});m.need=2;
  /* the crosses stand in the hay beside the crossings. One of them is not made of straw */
  const posts=[];for(const c of nodes){if(same(c,mid)||same(c,s))continue;const o=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>[c[0]+x,c[1]+y]).filter(q=>cell(m,q[0],q[1]));if(o.length&&(same(c,a)||same(c,b)||rnd(g)<.62))posts.push(o[rnd(g)*o.length|0])}
  posts.forEach((q,i)=>m.props.push({x:q[0]+.5,y:q[1]+.5,p:i%4,crow:1}));m.ways=[];
  setCell(m,mid[0],mid[1],1,15);for(let i=0;i<4;i++)spare5(g,m);const hp=far(m,[s],nodes.filter(c=>!same(c,a)&&!same(c,b)&&!same(c,mid)))||a;m.hs.push(hunter("hush","stare",hp,{on:0,v:.62,pose:"crow"}),hunter("nmorrow","ears",hp,{on:0,at:160,v:.72}));return m}
const spare5=(g,m)=>spare(g,m);
/* a long way with a few blind holes beside it */
function burrow(g,cw,ch,len){let best=null;for(let k=0;k<40;k++){let c=[0,rnd(g)*ch|0];const seen=new Set([c.join()]),P=[c];for(;;){const o=D4.map(([x,y])=>[c[0]+x,c[1]+y]).filter(n=>n[0]>=0&&n[1]>=0&&n[0]<cw&&n[1]<ch&&!seen.has(n.join()));if(!o.length||P.length>=len)break;c=o[rnd(g)*o.length|0];seen.add(c.join());P.push(c)}if(!best||P.length>best.length)best=P;if(best.length>=len)break}
  const W=(cw-1)*STEP+3,H=(ch-1)*STEP+3,m={w:W,h:H,m:"1".repeat(W*H)};open(m);const X=c=>1+c*STEP;for(let i=0;i<m.T.length;i++){const r=rnd(g);m.T[i]=r<.62?3:r<.86?4:5}
  for(let i=1;i<best.length;i++){const a=best[i-1],b=best[i],dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);for(let j=0;j<=STEP;j++)m.M[(X(a[1])+dy*j)*W+X(a[0])+dx*j]=0}shut(m);return{m,P:best.map(c=>[X(c[0]),X(c[1])])}}
function chase(g){const {m,P}=burrow(g,6,4,11);base(g,m,{kind:"tunnel",st:"chase",water:22});const way=route(m,P[0],P[P.length-1]);start(m,way[5],way[6]);
  /* two gates across the way. The wheel is on the wall just before each */m.gates=[.42,.74].map(u=>{let i=fl(way.length*u);while(D4.filter(([x,y])=>!cell(m,way[i][0]+x,way[i][1]+y)).length>2||!cell(m,way[i][0]+(way[i+1][1]-way[i][1]),way[i][1]+(way[i+1][0]-way[i][0])))i++;const b=way[i-1];thing(g,m,b,{t:"gate",label:"OPEN THE GATE",need:20,cell:way[i]},6);setCell(m,way[i][0],way[i][1],1,7);return way[i]});
  const e=way[way.length-1];thing(g,m,e,{t:"next",label:"CLIMB THROUGH",need:10},8);for(let i=0;i<way.length-4;i+=9)m.items.push([way[i+4][0]+.5,way[i+4][1]+.5]);m.items.splice(4);m.hs.push(hunter("npearl","chase",way[0],{v:.80,on:0,at:25}));m.far=way;return m}
function nest(g){const {m,P}=burrow(g,5,4,9);base(g,m,{kind:"tunnel",st:"nest",water:8});const way=route(m,P[0],P[P.length-1]);start(m,way[0],way[1]);const e=way[way.length-1];thing(g,m,e,{t:"next",label:"CLIMB THE LADDER",need:15},9);
  /* she has hung her threads across the way. One whole second of light, and a thread breaks */for(const u of[.25,.48,.72]){const c=way[fl(way.length*u)];m.hs.push(hunter("nspindle","thread",c,{on:1,drop:0,lit:0}))}for(const u of[.15,.55])m.items.push([way[fl(way.length*u)][0]+.5,way[fl(way.length*u)][1]+.5]);return m}

/* ---------- level 2: the pavilion, room by room, as the cameras knew it ---------- */
const HALF={"01":[4,2],"02":[3,2],"03":[3,2],"04":[3,1],"05":[3,2],"06":[3,2],"07":[2,1],"08":[2,1],"09":[2,2],"10":[1,2],"11":[1,1],"12":[2,0],"13":[2,1],"14":[2,1]},SKIN={"01":0,"02":1,"03":2,"04":3,"05":2,"06":4,"07":5,"08":5,"09":4,"10":9,"11":4,"12":5,"13":4,"14":0};
export const spotOf=r=>[2+Math.round(ROOMS[r][1]*.29),2+Math.round(ROOMS[r][2]*.35)];
function pavilion(g){const W=36,H=40,m={w:W,h:H,m:"1".repeat(W*H)};open(m);const P=Object.fromEntries(Object.keys(HALF).map(r=>[r,spotOf(r)])),dig=(x,y)=>{if(x>0&&y>0&&x<W-1&&y<H-1)m.M[y*W+x]=0};
  for(const [a,b] of LINKS){if(!P[a]||!P[b])continue;const [x0,y0]=P[a],[x1,y1]=P[b];for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)dig(x,y0);for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)dig(x1,y)}
  m.room=new Array(W*H).fill("");for(const r in HALF){const [hx,hy]=HALF[r],[cx,cy]=P[r];for(let y=-hy;y<=hy;y++)for(let x=-hx;x<=hx;x++){dig(cx+x,cy+y);m.room[(cy+y)*W+cx+x]=r}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let b="07",d=1e9;for(const r in P){const q=Math.hypot(P[r][0]-x,(P[r][1]-y)*1.3);if(q<d){d=q;b=r}}const i=y*W+x;m.T[i]=SKIN[b];m.G[i]="0102030510".includes(b)?0:1}
  /* furniture is solid too: cabinets, shelves, a stage */const block=(r,x,y,t)=>{const c=[P[r][0]+x,P[r][1]+y],i=c[1]*W+c[0];if(!m.M[i]){m.M[i]=1;m.T[i]=t;m.m=m.M.join("");const F=flood(m,P["14"][0],P["14"][1]);if(m.M.some((v,j)=>!v&&F[j]<0))m.M[i]=0}};
  for(const x of[-2,0,2])for(const y of[-1,1])block("02",x,y,6);block("03",-1,0,7);block("03",1,0,7);block("03",0,0,7);block("05",-1,0,10);block("05",1,0,10);block("06",-2,1,4);block("06",2,-1,4);block("01",-2,-2,8);block("01",-1,-2,8);block("01",0,-2,8);block("01",1,-2,8);block("01",2,-2,8);block("13",0,-1,11);
  const room=m.room;shut(m);m.P=P;m.room=room.map(r=>r?parseInt(r,10).toString(16):"0").join("");return m}
export const roomAt=(m,x,y)=>{const v=m.room&&parseInt(m.room[fl(y)*m.w+fl(x)],16);return v?String(v).padStart(2,"0"):""};
const near=(m,r)=>{const c=m.P[r];if(!cell(m,c[0],c[1]))return c;for(let d=1;d<5;d++)for(let y=-d;y<=d;y++)for(let x=-d;x<=d;x++)if(!cell(m,c[0]+x,c[1]+y)&&roomAt(m,c[0]+x,c[1]+y)===r)return[c[0]+x,c[1]+y];return c};
/* a wall tile of this room that somebody can stand in front of */
const wallIn=(g,m,r)=>{const o=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(!cell(m,x,y)&&roomAt(m,x,y)===r&&D4.some(([a,b])=>cell(m,x+a,y+b)))o.push([x,y]);return o.length?o[rnd(g)*o.length|0]:near(m,r)};
const ROUND={brass:["01","02","04","07"],npc_pearl:["03","05","08","10"],patch:["14","10","03","05"],diver:["10","09","13","05"]};
function sneak(g){const m=base(g,pavilion(g),{kind:"pav",st:"sneak",need:3});start(m,near(m,"09"));const N={brass:["the cap","the coat","the boots"],patch:["the tail","the mask","the gloves"],pearl:["the crown","the wings","the neck"]}[g.suit];["04","11","03"].forEach((r,i)=>thing(g,m,wallIn(g,m,r),{t:"piece",label:"TAKE "+N[i].toUpperCase(),need:15,room:r},12));
  [["brass","01"],["pearl","05"],["patch","14"],["diver","10"]].forEach(([id,r],i)=>m.hs.push(hunter(id,"guard",near(m,r),{v:.60,to:i,round:ROUND[id==="pearl"?"npc_pearl":id]})));for(let i=0;i<4;i++)spare5(g,m);return m}
function parade(g){const m=base(g,pavilion(g),{kind:"pav",st:"parade",need:3,mask:1,watchAt:120});start(m,near(m,"11"));[["03","TURN THE CAROUSEL"],["05","SET THE TABLE"],["01","TAKE YOUR PLACE"]].forEach(([r,l])=>thing(g,m,wallIn(g,m,r),{t:"mark",label:l,need:25,room:r},13));
  [["brass","02"],["pearl","05"],["patch","14"],["diver","09"]].forEach(([id,r],i)=>m.hs.push(hunter(id,"parade",near(m,r),{v:.5,to:i,round:ROUND[id==="pearl"?"npc_pearl":id]})));m.hs.push(hunter("hush","stare",near(m,"14"),{on:0,v:.58,at:420}));return m}
function lift(g){const m=base(g,pavilion(g),{kind:"pav",st:"lift",need:1,mask:1,red:1});start(m,near(m,"01"));thing(g,m,wallIn(g,m,"06"),{t:"next",label:"CALL THE LIFT",need:40,room:"06"},14);m.hs.push(hunter("brass","chase",near(m,"14"),{v:.78,at:20,on:0}),hunter("pearl","chase",near(m,"10"),{v:.72,at:60,on:0}),hunter("diver","chase",near(m,"05"),{v:.66,at:90,on:0}));return m}

/* ---------- level 3: the exchange. The guard sits in the middle and is afraid of you ---------- */
function shop(g,st){const {m,nodes}=plan(g,5,4,.55);open(m);for(let i=0;i<m.T.length;i++){const r=rnd(g);m.T[i]=r<.55?0:r<.75?1:r<.9?2:3}shut(m);return{m:base(g,m,{kind:"shop",st,mask:1,doors:[]}),nodes}}
function phones(g){const {m,nodes}=shop(g,"phones"),W=nodes.filter(c=>D4.some(([x,y])=>cell(m,c[0]+x,c[1]+y))),s=W[rnd(g)*W.length|0],b=far(m,[s],W);start(m,s);thing(g,m,b,{t:"booth",label:"KNOCK ON THE GLASS",need:30,lock:1},5);const at=[s,b];for(let i=0;i<3;i++){const c=far(m,at,W);at.push(c);thing(g,m,c,{t:"phone",label:"CALL THE GUARD",need:28},7)}m.need=3;
  /* he shuts a door wherever he hears you. Never one that would lock you in */const mids=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(!cell(m,x,y)&&((x-1)%STEP===2)!==((y-1)%STEP===2))mids.push([x,y]);m.mids=mids;m.doorAt=140;
  m.hs.push(hunter("hush","stare",far(m,[s],nodes),{on:0,v:.80,at:110}),hunter("nknell","box",W.filter(c=>!at.some(a=>Math.hypot(a[0]-c[0],a[1]-c[1])<4)&&!same(c,s))[0]||mids[0],{v:0}));for(let i=0;i<3;i++)spare5(g,m);return m}
function noise(g){const {m,nodes}=shop(g,"noise"),W=nodes.filter(c=>D4.some(([x,y])=>cell(m,c[0]+x,c[1]+y))),s=W[rnd(g)*W.length|0],at=[s];start(m,s);[["RING THE BELL",8],["PLAY THE ORGAN",9],["SOUND THE HORN",10],["PULL THE FIRE ALARM",11]].forEach(([l,t])=>{const c=far(m,at,W)||W[0];at.push(c);thing(g,m,c,{t:"noise",label:l,need:22},t)});m.need=4;
  m.hs.push(hunter("hush","boss",far(m,[s],nodes),{on:0,v:.60,at:40}));return m}
const MAKE={field,chase,nest,sneak,parade,lift,phones,noise};
export function enter5(g,i){g.stage=i;const st=STAGES[g.night][i],m=g.mz=MAKE[st](g);g.hush=null;const s=m.start;const p=g.p[0];Object.assign(p,{hand:"",h:0,to:"",lamp:false,x:s[0],y:s[1],a:s[2],torch:!m.mask,still:0,px:s[0],py:s[1]});emit(g,"stage",{i})}
export function new5(g,c){g.suit=SUITS.includes(c.suit)?c.suit:"brass";g.end=1e9;enter5(g,Math.max(0,Math.min(STAGES[g.night].length-1,c.stage|0)))}
/* how fast these legs are, in this costume */
export const pace=g=>{const m=g.mz;return m.kind!=="tunnel"&&m.mask?{brass:.88,patch:1.08,pearl:1}[g.suit]:m.water>20?.94:1};
/* does this guard look at that body, light or no light? */
const looks=(g,m,h,wide=.5,lim=7)=>{const p=g.p[0];return Math.hypot(h.x-p.x,h.y-p.y)<lim&&Math.abs(turn(p.a,Math.atan2(h.y-p.y,h.x-p.x)))<wide&&clear(m,p.x,p.y,h.x,h.y)};
/* in the field the hay hides a body below the shoulders, but not the hat */
const over=(g,m,h,lim=9)=>{const p=g.p[0];return Math.hypot(h.x-p.x,h.y-p.y)<lim&&Math.abs(turn(p.a,Math.atan2(h.y-p.y,h.x-p.x)))<.62};

export function step5(g){const m=g.mz,p=g.p[0];g.k++;m.k++;
  const mv=Math.hypot(p.x-p.px,p.y-p.py);p.px=p.x;p.py=p.y;p.mv=mv>.012;p.still=p.mv?0:p.still+1;
  if(p.torch&&!g.unlimited){m.bat=Math.max(0,m.bat-10/115);if(m.bat<=0){p.torch=false;emit(g,"torchout")}}
  for(const it of m.items.slice())if(Math.hypot(it[0]-p.x,it[1]-p.y)<.55){m.items.splice(m.items.indexOf(it),1);m.bat=Math.min(100,m.bat+50);emit(g,"battery")}
  if(m.kind!=="tunnel"&&!m.mask&&m.items.length<2&&m.k%200===0)spare5(g,m);
  for(const q of m.props.slice())if(q.take&&Math.hypot(q.x-p.x,q.y-p.y)<.6){m.props.splice(m.props.indexOf(q),1);m.got++;emit(g,"take",{what:q.take,n:m.got,of:m.need});
      /* the first thing you pick up, and one of the crosses is empty */const h=m.hs[0];if(h&&h.id==="hush"&&!h.on){const c=lurk(g,m,5,10);if(c){[h.x,h.y]=c;h.on=1;emit(g,"behind")}}if(m.st==="field"&&m.got===m.need){const w=m.well;m.pumps.push([w[0],w[1]-1,w[0],w[1]],[w[0],w[1]+1,w[0],w[1]],[w[0]-1,w[1],w[0],w[1]],[w[0]+1,w[1],w[0],w[1]]);for(let i=0;i<4;i++){m.pc.push(0);m.ph.push(0);m.ob.push({t:"next",label:"CLIMB DOWN THE WELL",need:30})}}}
  hands(g,m,p);if(g.result||g.mz!==m)return g;
  if(m.watchAt<1e9)camera(g,m,p);
  if(m.doorAt)doors(g,m,p);
  for(const h of m.hs.slice()){body(g,m,h,p);if(g.result)return g}
  return g}
/* ticks of holding. A thing that is done is done */
function hands(g,m,p){const i=atPump(g,p);if(p.hand!=="crank"||i<0){for(let j=0;j<m.ph.length;j++)if(m.ph[j])m.ph[j]=Math.max(0,m.ph[j]-2);return}const o=m.ob[i];if(o.lock&&m.got<m.need){p.hand="";emit(g,"locked");return}if(++m.ph[i]<o.need)return;p.hand="";used(m,i);g.closures++;
  if(o.t==="gate"){setCell(m,o.cell[0],o.cell[1],0);emit(g,"gate");return}
  if(o.t==="piece"||o.t==="mark"||o.t==="phone"||o.t==="noise"){m.got++;emit(g,o.t,{n:m.got,of:m.need,label:o.label});if(o.t==="noise"){const h=m.hs[0];h.stun=55;h.v+=.09;h.hurt=(h.hurt||0)+1;/* somebody he kept turns against him */const f=["nbrass","npearl","nmorrow","nsilas"][m.got-1];m.hs=m.hs.filter(q=>q.how!=="friend");m.hs.push(hunter(f,"friend",[fl(h.x),fl(h.y)],{t:0}));h.far=1}if(m.got>=m.need&&o.t!=="phone")return next(g);return}
  next(g)}
function next(g){const L=STAGES[g.night];if(g.stage+1<L.length){enter5(g,g.stage+1);emit(g,"saved",{i:g.stage})}else{g.result={win:true,k:g.k,power:100};emit(g,"dawn")}}
/* the guard looks through his cameras: a machine that is being watched stands still */
function camera(g,m,p){const long={brass:28,patch:40,pearl:34}[g.suit];if(m.watch){m.watch--;const into=long-m.watch;if(into>12&&p.mv&&!roomless(m,p)){m.sus=Math.min(100,m.sus+4.5);if(m.k%5===0)emit(g,"doubt")}if(!m.watch){m.watchAt=m.k+Math.round({brass:150,patch:115,pearl:130}[g.suit]+rnd(g)*60);emit(g,"camoff")}}else{if(m.k>=m.watchAt){m.watch=long;emit(g,"camon")}m.sus=Math.max(0,m.sus-.12)}
  if(p.torch){m.sus=Math.min(100,m.sus+1.2);if(m.k%8===0)emit(g,"doubt")}if(m.sus>=100){const h=m.hs.filter(h=>h.how==="parade").sort((a,b)=>hyp(a,p)-hyp(b,p))[0];return caught(g,h?h.id:"brass","doubt")}}
const roomless=(m,p)=>!roomAt(m,p.x,p.y);
function doors(g,m,p){if(m.k<m.doorAt)return;m.doorAt=m.k+150+Math.round(rnd(g)*60);for(const d of m.doors)if(d.shut){d.shut=0;setCell(m,d.c[0],d.c[1],0)}m.doors=[];const o=m.mids.filter(c=>{const d=Math.hypot(c[0]+.5-p.x,c[1]+.5-p.y);return d>1.6&&d<5&&!m.hs.some(h=>h.on&&Math.hypot(h.x-c[0]-.5,h.y-c[1]-.5)<1)});for(let i=0;i<2&&o.length;i++){const c=o.splice(rnd(g)*o.length|0,1)[0],was=m.t[c[1]*m.w+c[0]];setCell(m,c[0],c[1],1,6);const F=flood(m,fl(p.x),fl(p.y));if(m.pumps.some(q=>F[q[1]*m.w+q[0]]<0)||m.hs.some(h=>h.how==="stare"&&h.on&&F[fl(h.y)*m.w+fl(h.x)]<0)){setCell(m,c[0],c[1],0,parseInt(was,16));continue}m.doors.push({c,shut:1})}if(m.doors.length)emit(g,"door")}
/* everybody, by the way they hunt */
function body(g,m,h,p){if(h.at&&!h.on){if(m.k<h.at)return;h.at=0;if(h.how==="stare"||h.how==="ears"){const c=lurk(g,m,6,12)||lurk(g,m,4,30);if(!c){h.at=m.k+20;return}[h.x,h.y]=c}h.on=1;emit(g,"come5",{who:h.id})}if(!h.on)return;h.d=hyp(h,p);const v=h.v/10;
  if(h.how==="stare"){/* Hush. He only walks when nobody looks. Hold your eyes on him and he is somewhere else */
    const s=m.mask?looks(g,m,h):m.kind==="field"?(p.torch?over(g,m,h):looks(g,m,h,.5,4)):shone(g,m,h,.5,7);if(s){if(!h.seen)emit(g,"still");if(++h.seen>=24){h.seen=0;h.on=0;h.at=m.k+70+Math.round(rnd(g)*40);g.blocked++;emit(g,"vanish")}return}h.seen=Math.max(0,h.seen-1);const dd=tread(m,h,p.x,p.y,v*(1+.10*m.got));if(dd>14){const c=lurk(g,m,6,9,1);if(c)[h.x,h.y]=c}if(hyp(h,p)<.5)caught(g,"hush","unseen5");return}
  if(h.how==="ears"){/* the bear hears steps in the hay. Two heavy steps, and he listens. Stand still and he loses you */
    if(p.still>6){h.lost=(h.lost||0)+1;if(h.lost>=28){h.on=0;h.lost=0;h.at=m.k+170+Math.round(rnd(g)*80);g.blocked++;emit(g,"gone",{who:h.id})}return}h.lost=Math.max(0,(h.lost||0)-2);if(!p.mv)return;const was=h.walk;tread(m,h,p.x,p.y,v);if(fl(h.walk/.5)!==fl(was/.5))emit(g,"thud",{d:h.d});if(hyp(h,p)<.5)caught(g,h.id,"heard");return}
  if(h.how==="chase"){/* straight behind you. In a light she runs, in the dark she feels her way */const dark=h.id==="npearl"&&!p.torch;const dd=tread(m,h,p.x,p.y,v*(dark?.66:1));h.dd=dd;if(dd>12)tread(m,h,p.x,p.y,v*.7);if(hyp(h,p)<.5)caught(g,h.id,"chase");return}
  if(h.how==="thread"){/* she waits above. Her thread shines; a light held on it for a second burns it through */if(h.gone)return;if(shone(g,m,h,.4,4.5)){h.lit++;h.drop=Math.max(0,h.drop-.04);if(h.lit>=11){h.gone=1;h.on=0;g.blocked++;emit(g,"snap5")}return}h.lit=0;if(h.d<2.6){const w=h.drop;h.drop=Math.min(1,h.drop+.05);if(!w)emit(g,"web5")}else h.drop=Math.max(0,h.drop-.03);if(h.d<.62)caught(g,"nspindle","thread");return}
  if(h.how==="guard"){/* the machines of the last show walk their rounds and look for people */
    const a=Math.atan2(p.y-h.y,p.x-h.x),lim=p.torch?6:2.6,see=clear(m,h.x,h.y,p.x,p.y)&&h.d<lim&&(h.d<1.3||Math.abs(turn(h.a||0,a))<1.15);if(see){h.lose=34;if(!h.mad){h.mad=1;h.t=10;emit(g,"spotted",{who:h.id})}}else if(h.mad&&--h.lose<=0){h.mad=0;emit(g,"gone",{who:h.id});g.blocked++}
    if(h.t>0){h.t--;return}const ox=h.x,oy=h.y;if(h.mad)tread(m,h,p.x,p.y,v*1.42);else patrol(g,m,h,v);if(Math.hypot(h.x-ox,h.y-oy)>.004)h.a=Math.atan2(h.y-oy,h.x-ox);if(hyp(h,p)<.5)caught(g,h.id,"seen");return}
  if(h.how==="parade"){/* one of them now. They stop when the guard looks, and so should you */if(m.watch&&m.watch<22)return;const ox=h.x,oy=h.y;patrol(g,m,h,v);if(Math.hypot(h.x-ox,h.y-oy)>.004)h.a=Math.atan2(h.y-oy,h.x-ox);return}
  if(h.how==="box"){/* a hand in a trunk. It grabs what stands beside it for too long */if(h.d<1.1){h.t++;if(h.t%12===1)emit(g,"finger5",{n:1+fl(h.t/12)});if(h.t>=36)caught(g,"nknell","box")}else h.t=Math.max(0,h.t-2);return}
  if(h.how==="boss"){if(h.stun>0){if(!--h.stun&&h.far){h.far=0;const c=lurk(g,m,9,14)||lurk(g,m,7,30);if(c)[h.x,h.y]=c}return}const dd=tread(m,h,p.x,p.y,v*(looks(g,m,h,.5,7)?.55:1));if(dd>11){const c=lurk(g,m,6,9);if(c)[h.x,h.y]=c}if(hyp(h,p)<.5)caught(g,"hush","boss");return}
  if(h.how==="friend"){if(++h.t>60)m.hs.splice(m.hs.indexOf(h),1)}}
function patrol(g,m,h,v){const r=h.round[h.to%h.round.length],c=near(m,r);if(Math.hypot(h.x-c[0]-.5,h.y-c[1]-.5)<.4){h.t=20;h.to++;return}tread(m,h,c[0]+.5,c[1]+.5,v)}
