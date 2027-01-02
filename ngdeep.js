/* THE NIGHT GUARD · chapters 3 and 4, the rules. Here the guard has left the chair. Chapter 3 is a walk in the dark (second half of this file).
   Chapter 4 is one room with four spots, and you can only stand at one.
   C is the middle, W and E the two sides (the same wall, mirrored), S the way in behind you. No screen, no sound: one plain object,
   fixed ticks of 0.1 s, everything seeded, like ngsim.js. Two guards may share a room; each has a place and a pair of hands. */
import {NIGHTS5,new5,step5} from "./ng5.js?v=12";
import {NIGHTS6,new6,step6,door6} from "./ng6.js?v=12";
export {NIGHTS5,NIGHTS6};
export const SPOTS=["C","W","E","S"];
export const NIGHTS3=[["The Salvage Hook"],["The Bell Keeper"],["Heavy Stairs"],["Three Knocks"],["High Tide"]];
export const NIGHTS4=[["The Scrape"],["Porcelain"],["Loose Change"],["Breath on Iron"],["Above the Ring"],["Under the Boards"],["The Open Lid"],["Heavy Chain"],["Black Lace"],["The Last Show"]];
export const CAST3=["silas","elizabeth","brass","diver"];
export const CAST4=["nbrass","npearl","npatch","ndiver","nspindle","nmorrow","nknell","nsilas","nelizabeth"];
/* what the hands can do at each spot */
export const HANDS={4:{C:["lid","lamp"],W:["latch","lamp"],E:["latch","lamp"],S:["cloth","lamp"]}};
const RUN={CW:9,CE:9,CS:9,WE:14,ES:11,SW:11};
export const runTime=(a,b)=>RUN[[a,b].sort().join("")]||0;
/* chapter 4: how long each thing holds, and how long it needs afterwards */
export const SPRING={latch:[50,30],cloth:[50,60],lid:[50,40]};
const GAP4=[300,290,275,262,248,234,220,206,192,172],DUE4=[102,96,92,88,84,80,76,72,68,64];
/* side: where it comes. need: ticks of the right answer. open: the answer only counts from this moment on. beats: what you hear */
export const RULE={
  nbrass:{side:"X",need:25,hand:"latch"},npearl:{side:"X",need:25,hand:"latch",dark:1},ndiver:{side:"X",need:25,hand:"latch"},nmorrow:{side:"X",need:28,hand:"latch",open:26,beats:[10,26]},
  nsilas:{side:"X",need:18,hand:"latch",flash:5},npatch:{side:"S",need:28,hand:"cloth",open:40,beats:[10,25,40]},nelizabeth:{side:"S",need:28,hand:"cloth",dark:1},
  nspindle:{side:"C",need:10,hand:"lamp"},nknell:{side:"C",need:28,hand:"lid",open:40,beats:[10,25,40]}};
const up=s=>Math.ceil(s*10-1e-9);
export function rnd(g){let x=g.rs|0||1;x^=x<<13;x^=x>>>17;x^=x<<5;g.rs=x>>>0;return g.rs/4294967296}
export function emit(g,k,o){g.ev.push({n:++g.n,k,...o});if(g.ev.length>18)g.ev.shift()}
const hour=g=>g.k*6/g.end,man=()=>({at:"C",to:"",t:0,d:0,hand:"",h:0,lamp:false});

export function newGame(c,RULES){
  const ch=c.ch>3?c.ch:3,N=ch===6?NIGHTS6:ch===5?NIGHTS5:ch===4?NIGHTS4:NIGHTS3,night=Math.max(1,Math.min(N.length,c.night||1)),g={v:RULES,ch,deep:true,night,seed:(c.seed>>>0)||1,rs:(c.seed>>>0)||1,k:0,end:up(c.dur||[300,330,360][Math.min(2,night-1)]),unlimited:!!c.unlimited,custom:false,duo:!!c.duo,
    power:100,dead:0,monitor:false,cam:"14",want:{W:0,E:0},bar:{W:0,E:0},off:[],fault:{},load:[],wet:{W:0,E:0},th:{},p:[man()],acts:[],rest:{},last:"",lastSide:"",next:0,sent:0,ev:[],n:0,log:[],result:null,blocked:0,closures:0,closest:null,first:0,hush:null};
  for(let i=0;i<6;i++)rnd(g);
  if(ch===6){new6(g);return g}if(ch===5){new5(g,c);return g}
  if(ch===3){enter(g,digShip(g));/* somebody else is down there. Some nights, for two or three seconds */g.hush=rnd(g)<.5?{at:Math.round(g.end*(.3+rnd(g)*.45)),k:0,until:0,x:0,y:0}:null}
  else{g.next=up(night===1?42:30+rnd(g)*8);g.spring={latchW:[0,0],latchE:[0,0],cloth:[0,0],lid:[0,0]};g.fake=up(20+rnd(g)*10);g.dark=0;g.mir=Math.round(g.end*(.38+rnd(g)*.14));
    const q=[0,1,1,2,2,2,3,3,3,4][night-1];g.hush={d:0,away:0,see:0,k:0,until:0,bad:0,plan:Array.from({length:q},(_,i)=>Math.round(g.end*(.22+.6*(i+.2+rnd(g)*.6)/q)))};if(night===10)g.hush.plan.push(Math.round(g.end*(5.25/6)),Math.round(g.end*(5.65/6)))}
  return g}
export const crew=(g,two)=>{g.duo=!!two;if(two&&g.p.length<2)g.p.push({...man(),at:"S",...(g.mz?{x:g.p[0].x,y:g.p[0].y,a:g.p[0].a,torch:false}:{})});if(!two&&g.p.length>1)g.p.length=1};
/* the one who stays keeps his own place when the other drops out */
export const leave=(g,who)=>{if(g.p.length>1){g.p.splice(who,1);g.duo=false}};

const spot=p=>p.to?"":p.at;
/* who is holding this, here, right now */
export const holding=(g,s,hand)=>g.p.find(p=>spot(p)===s&&(hand==="lamp"?p.lamp||p.hand==="lamp":p.hand===hand));
const quiet=g=>g.ch===4&&g.hush.k&&g.k<g.hush.until;
export const isQuiet=quiet;
function startled(g){const h=g.hush;if(g.k-h.k<12||h.bad)return;h.bad=1;h.d++;emit(g,"step",{d:h.d});if(h.d>=4)lose(g,"hush","C",h.k,"moving")}

export function act(g,a,v,who=0){const p=g.p[Math.min(who,g.p.length-1)];if(g.result||!p)return false;
  if(quiet(g)&&(a==="go"||a==="touch"||v)){startled(g);if(a==="touch")return true}
  if(a==="touch")return false;
  if(g.mz){const m=g.mz;if(a==="door"&&g.ch===6)return door6(g,!!v);if(a==="pos"){if(Array.isArray(v)&&v.every(Number.isFinite)&&!cell(m,fl(v[0]),fl(v[1]))){[p.x,p.y,p.a]=v}return true}if(a==="torch"){v=!!v&&(m.bat>0||g.unlimited);if(p.torch!==v){p.torch=v;emit(g,"torch",{on:v})}return true}if(a==="crank"){const i=atPump(g,p);if(v&&i>=0&&m.ob&&p.hand!=="crank")emit(g,"grab",{});if(v&&(i<0||m.pc[i])){emit(g,"refuse");return false}if(v&&!p.hand&&m.kind==="ship")emit(g,"pump",{});p.hand=v?"crank":"";return true}return false}
  if(a==="go"){if(!SPOTS.includes(v)||p.to===v||!p.to&&p.at===v)return false;if(p.to){/* turning round halfway costs what you already ran */const back=p.t;if(v===p.at){p.at=p.to;p.to=v;p.t=p.d-back;return true}return false}drop(g,p);p.lamp=false;p.to=v;p.t=0;p.d=runTime(p.at,v);emit(g,"run",{to:v,who});return true}
  if(a==="lamp"&&g.ch===4){v=!!v;if(v&&g.power<=0&&!g.unlimited){emit(g,"refuse");return false}if(p.lamp!==v){p.lamp=v;emit(g,"lamp",{on:v})}return true}
  if(!v){if(p.hand===a)drop(g,p);return true}
  if(p.to||!HANDS[g.ch][p.at].includes(a))return false;
  if(g.spring){const q=spr(g,a,p.at);if(q&&q[1]){emit(g,"refuse");return false}}
  if(p.hand!==a){drop(g,p);p.hand=a;p.h=0;g.closures++;emit(g,a,{side:p.at,on:true})}return true}
function spr(g,a,s){return g.spring[a==="latch"?"latch"+s:a]}
function drop(g,p){if(!p.hand)return;const a=p.hand;p.hand="";if(g.spring){const q=spr(g,a,p.at);if(q){if(q[0]>=5)q[1]=SPRING[a][1];q[0]=0}}emit(g,a,{side:p.at,on:false});p.h=0}

function lose(g,who,side,cue,state){g.log.push([g.k,who,side,"breach"]);g.result={win:false,who,side,k:g.k,cueK:cue,state};emit(g,"attack",{who,side})}
function come(g,id,side,due){const t={id,side,k0:g.k,due:g.k+due,h:0,st:"in",lit:0,b:0};g.acts.push(t);g.last=id;if(RULE[id].side==="X"||id==="diver")g.lastSide=side;g.first=g.first||g.k;emit(g,"warn",{who:id,side});return t}
function gone(g,t){t.st="out";t.k1=g.k;t.out=g.k+16;g.blocked++;const m=Math.max(0,t.due-g.k);if(!g.closest||m<g.closest.m)g.closest={who:t.id,side:t.side,m};g.rest[t.id]=g.k;emit(g,"retreat",{who:t.id,side:t.side})}
const live=g=>g.acts.filter(t=>t.st==="in");

/* one visitor, one tick: is somebody giving the right answer? */
function answer(g,t){const r=RULE[t.id],a=g.k-t.k0,hand=r.hand;
  if(r.beats&&t.b<r.beats.length&&a>=r.beats[t.b]){t.b++;emit(g,"beat",{who:t.id,side:t.side,n:t.b})}
  const on=holding(g,t.side,hand);
  const lit=g.p.some(p=>spot(p)===t.side&&p.lamp);if(r.flash&&!t.lit){if(lit){if(++t.fl>=r.flash){t.lit=1;emit(g,"recoil",{side:t.side})}}else t.fl=0;t.fl=t.fl||0}
  const ok=on&&a>=(r.open||0)&&!(r.dark&&lit)&&!(r.flash&&!t.lit);t.ok=!!ok;
  if(ok)t.h++;else if(t.id==="nspindle")t.h=0;
  if(t.h>=r.need)return gone(g,t);
  if(g.k>=t.due&&!ok)return lose(g,t.id,t.side,t.k0,on?(r.dark&&lit?"lit":r.flash&&!t.lit?"not loosened":"too early"):g.p.some(p=>spot(p)===t.side)?"open":"alone")}

/* ---------- chapter 4: the ring ---------- */
function ring(g){const h=g.hush,n=g.night;
  for(const k in g.spring){const q=g.spring[k];if(q[1])q[1]--}
  for(const p of g.p)if(p.hand&&!p.to){const q=spr(g,p.hand,p.at);if(q&&++q[0]>=SPRING[p.hand][0]){emit(g,"sprung",{side:p.at});drop(g,p)}}
  const lit=g.p.some(p=>p.lamp);if(!g.unlimited){if(lit){g.dark=0;g.power=Math.max(0,g.power-1/9);if(g.power<=0)for(const p of g.p)p.lamp=false}else if(++g.dark>=40&&g.power<100)g.power=Math.min(100,g.power+1/36)}
  const L=live(g);
  /* silence. Hands off */
  if(h.k&&g.k>=h.until){if(!h.bad)g.blocked++;h.k=0;emit(g,"sound")}
  if(!h.k&&!(g.dying&&!g.sub)&&h.plan.length&&g.k>=h.plan[0]&&!g.acts.length&&g.next-g.k>0){h.plan.shift();h.k=g.k;h.until=g.k+55;h.bad=0;g.next=Math.max(g.next,h.until+45);g.fake=Math.max(g.fake,h.until+40);emit(g,"quiet")}
  if(h.k)for(const p of g.p)if((p.hand||p.lamp)&&g.k-h.k>=12)startled(g);
  if(g.result)return;
  /* from the seventh night he also comes closer while nobody looks at him. He waits his turn: never in the middle of a visit */
  if(n>=7&&!h.k){const seen=g.p.some(p=>spot(p)==="C");if(seen){h.away=0;if(h.d&&++h.see>=45){h.see=0;h.d--;emit(g,"back")}}else{h.see=0;if(!L.length&&++h.away>=[0,0,0,0,0,0,110,100,90,80][n-1]){h.away=0;h.d++;emit(g,"step",{d:h.d});if(h.d>=4)return lose(g,"hush","C",g.k-80,"unseen")}}}
  else if(n<7&&h.d&&g.k%up(50)===0)h.d--;
  /* a sound with nothing behind it: no lantern shakes, nothing moves */
  if(g.k>=g.fake){g.fake=g.k+up([60,46,40,36,33,30,28,26,24,20][n-1]*(.8+rnd(g)*.5));if(!h.k&&!L.some(t=>g.k-t.k0<30)){const ids=CAST4.slice(0,Math.max(1,n)),id=ids[rnd(g)*ids.length|0],r=RULE[id];emit(g,"fake",{who:id,side:r.side==="X"?rnd(g)<.5?"W":"E":r.side})}}
  if(g.k<g.next||L.length||h.k||g.acts.length||g.end-g.k<110||g.dying&&!g.sub)return;
  const ids=CAST4.slice(0,n);let id;if(!g.sent)id=ids.at(-1);else{const o=ids.filter(i=>i!==g.last||ids.length===1);id=rnd(g)<.3&&g.last!==ids.at(-1)?ids.at(-1):o[rnd(g)*o.length|0]}
  /* a beam is only asked for when the wick can give it, and a hand only when its spring is ready */
  if((id==="nspindle"||id==="nsilas")&&g.power<8&&!g.unlimited)id=n>1?"nbrass":id;
  const r=RULE[id];let s=r.side==="X"?(g.lastSide&&rnd(g)<.62?(g.lastSide==="W"?"E":"W"):rnd(g)<.5?"W":"E"):r.side;
  if(r.hand!=="lamp"&&spr(g,r.hand,s)[1]){g.next=g.k+6;return}
  const due=DUE4[n-1]+(!g.sent?20:0)+(r.flash?8:0);g.sent++;g.next=g.k+GAP4[n-1]+Math.round(rnd(g)*50);if(n===10&&hour(g)>=5)g.fake=g.k+8;come(g,id,s,due)}

export function step(g){if(g.result)return g;if(g.ch===5)return step5(g);if(g.ch===6)return step6(g);if(g.mz&&g.mz.kind==="mir"){mirrors(g);return g}g.k++;if(g.k>=g.end){g.result={win:true,k:g.k,power:g.power};emit(g,"dawn");return g}
  if(g.ch===3){ship(g);return g}
  for(const p of g.p)if(p.to&&++p.t>=p.d){p.at=p.to;p.to="";p.t=0;emit(g,"land",{to:p.at})}
  ring(g);if(g.result)return g;
  for(const t of g.acts.slice()){if(t.st==="out"){if(g.k>=t.out)g.acts.splice(g.acts.indexOf(t),1);continue}answer(g,t);if(g.result)break}
  /* once a night, somewhere in the middle, the lights go */
  if(!g.sub&&g.k>=g.mir&&!g.acts.length&&!g.hush.k){if(!g.dying){g.dying=g.k;emit(g,"dying")}else if(g.k-g.dying>=32){g.sub=1;for(const p of g.p)drop(g,p);enter(g,digMirrors(g));emit(g,"down")}}
  return g}
/* ---------- walking in the dark. One tile is 2.4 metres. Chapter 3 is played down here from midnight to six: the corridors of the ship fill with water,
   three hand pumps stand far apart, and the family comes, one rule each. Chapter 4 borrows the same legs once a night, for the mirrors ---------- */
export const STEP=4,CRANK=20,PUMPS=50,FIRST=[200,170,150,140,120];
const MAPS={3:[[4,3],[4,3],[4,3],[5,3],[5,4]],4:[[3,2],[3,2],[3,3],[3,3],[4,3],[4,3],[4,3],[4,4],[4,4],[5,4]]};
const WASH=[.95,.85,.72,.6,.5,.45,.4,.36,.32,.28],FILL=[112,102,94,88,80],V3=[.42,.46,.50,.53,.56],LAST3=[100,95,90,86,82];
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
export const cell=(m,x,y)=>x<0||y<0||x>=m.w||y>=m.h?1:+m.m[y*m.w+x];
export function flood(m,x,y){const D=new Array(m.w*m.h).fill(-1),q=[[x,y]];D[y*m.w+x]=0;for(let i=0;i<q.length;i++){const [a,b]=q[i],d=D[b*m.w+a];for(const [u,v] of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(cell(m,u,v)===0&&D[v*m.w+u]<0){D[v*m.w+u]=d+1;q.push([u,v])}}return D}
/* can these two see each other down the corridor? */
export function clear(m,x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d*6);for(let i=1;i<n;i++)if(cell(m,Math.floor(x0+(x1-x0)*i/n),Math.floor(y0+(y1-y0)*i/n)))return false;return true}
const turn=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d},fl=Math.floor;
/* a step that slides along the walls */
export function walk(m,p,dx,dy){const R=.2,ok=(x,y)=>{for(const a of[-R,R])for(const b of[-R,R])if(cell(m,fl(x+a),fl(y+b)))return false;return true};if(ok(p.x+dx,p.y))p.x+=dx;if(ok(p.x,p.y+dy))p.y+=dy}
/* how fast these legs are: water above the knee is heavy */
export const wade=m=>m.kind==="ship"?m.water>70?.72:m.water>45?.88:1:1;
/* the plan: corridors on a grid. Nobody is ever cornered by the plan itself: every dead end gets a second way out */
export function plan(g,cw,ch,loops){const W=(cw-1)*STEP+3,H=(ch-1)*STEP+3,M=Array.from({length:H},()=>new Array(W).fill(1)),seen=new Set,key=(x,y)=>x+","+y,X=c=>1+c*STEP;
  const open=(a,b)=>{const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);for(let i=0;i<=STEP;i++)M[X(a[1])+dy*i][X(a[0])+dx*i]=0},near=([x,y])=>D4.map(([a,b])=>[x+a,y+b]).filter(c=>c[0]>=0&&c[1]>=0&&c[0]<cw&&c[1]<ch),joined=(a,b)=>!M[X(a[1])+Math.sign(b[1]-a[1])][X(a[0])+Math.sign(b[0]-a[0])];
  const st=[[0,rnd(g)*ch|0]],s0=st[0];seen.add(key(...s0));while(st.length){const c=st.at(-1),o=near(c).filter(n=>!seen.has(key(...n)));if(!o.length){st.pop();continue}const n=o[rnd(g)*o.length|0];open(c,n);seen.add(key(...n));st.push(n)}
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const c=[x,y],o=near(c);if(o.filter(n=>joined(c,n)).length<2||rnd(g)<loops){const q=o.filter(n=>!joined(c,n));if(q.length)open(c,q[rnd(g)*q.length|0])}}
  const m={w:W,h:H,m:M.map(r=>r.join("")).join("")},nodes=[];for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)nodes.push([X(x),X(y)]);return{m,nodes,s0:[X(s0[0]),X(s0[1])]}}
/* the shortest way between two tiles, as tiles */
export function route(m,a,b){const D=flood(m,b[0],b[1]),o=[a];let c=a;while(D[c[1]*m.w+c[0]]>0){const v=D[c[1]*m.w+c[0]];c=D4.map(([x,y])=>[c[0]+x,c[1]+y]).find(n=>cell(m,n[0],n[1])===0&&D[n[1]*m.w+n[0]]===v-1);o.push(c)}return o}
/* a thing on a wall beside this tile: x, y of the tile, x, y of the wall. Never at the end of a long look, always at your side if it can be */
export function beside(g,m,c){const w=D4.filter(([x,y])=>cell(m,c[0]+x,c[1]+y)),e=w[rnd(g)*w.length|0];return e&&[c[0],c[1],c[0]+e[0],c[1]+e[1]]}
const paint=(g,m,way,p)=>{const L=way.map(()=>rnd(g)<p?1:0);L[0]=L[1]=L[L.length-1]=L[L.length-2]=1;return L};
export const spare=(g,m)=>{const P=g.p.length&&g.p[0].x!=null?g.p:[{x:m.start[0],y:m.start[1]}],o=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(!cell(m,x,y)&&P.every(p=>Math.hypot(p.x-x-.5,p.y-y-.5)>4)&&!m.items.some(i=>Math.hypot(i[0]-x-.5,i[1]-y-.5)<4)&&!m.pumps.some(q=>q[0]===x&&q[1]===y))o.push([x+.5,y+.5]);if(o.length)m.items.push(o[rnd(g)*o.length|0])};
function digShip(g){const n=g.night,{m,nodes}=plan(g,...MAPS[3][n-1],.3);/* three pumps, as far from each other as the ship allows; one of them is where you come in */
  const walls=nodes.filter(c=>D4.some(([x,y])=>cell(m,c[0]+x,c[1]+y))),P=[walls[rnd(g)*walls.length|0]];while(P.length<3){const F=P.map(p=>flood(m,p[0],p[1]));let b=null;for(const c of walls){const d=Math.min(...F.map(f=>f[c[1]*m.w+c[0]]));if(!b||d>b[1])b=[c,d]}P.push(b[0])}
  const ways=[[0,1],[1,2],[2,0]].map(([a,b])=>{const way=route(m,P[a],P[b]);return{way,line:paint(g,m,way,WASH[n-1])}}),b=ways[0].way[1],s=P[0];
  Object.assign(m,{kind:"ship",ways,pumps:P.map(c=>beside(g,m,c)),pc:[0,0,0],ph:[0,0,0],water:28,air:100,items:[],k:0,bat:100,crank:0,hs:[],due:FIRST[n-1],sent:0,last:"",start:[s[0]+.5,s[1]+.5,Math.atan2(b[1]-s[1],b[0]-s[0])]});for(let i=0;i<3;i++)spare(g,m);return m}
function digMirrors(g){const n=g.night,{m,nodes,s0}=plan(g,...MAPS[4][n-1],.2),D=flood(m,s0[0],s0[1]),e=nodes.filter(c=>D4.some(([x,y])=>cell(m,c[0]+x,c[1]+y))).reduce((a,b)=>D[b[1]*m.w+b[0]]>D[a[1]*m.w+a[0]]?b:a),way=route(m,s0,e),b=way[1];
  Object.assign(m,{kind:"mir",ways:[{way,line:paint(g,m,way,WASH[n-1])}],pumps:[beside(g,m,e)],pc:[0],ph:[0],water:0,air:100,items:[],k:0,bat:100,crank:0,fk:[],hs:[{id:"hush",x:s0[0]+.5,y:s0[1]+.5,on:0,seen:0,walk:0,d:9,face:0}],start:[s0[0]+.5,s0[1]+.5,Math.atan2(b[1]-s0[1],b[0]-s0[0])]});for(let i=0;i<[1,1,2,2,2,2,3,3,3,3][n-1];i++)spare(g,m);return m}
function enter(g,m){g.mz=m;const s=m.start;g.p.forEach((p,i)=>{p.hand="";p.h=0;p.to="";p.lamp=false;p.x=s[0]+i*.12;p.y=s[1];p.a=s[2];p.torch=true})}
/* the pump (or the way out) that this guard can put his hands on */
export const atPump=(g,p)=>g.mz?g.mz.pumps.findIndex(q=>Math.hypot(p.x-q[0]-.5,p.y-q[1]-.5)<.8):-1;
export const caught=(g,who,state)=>{g.log.push([g.k,who,"","breach"]);g.result={win:false,who,side:"S",k:g.k,cueK:g.k,state};emit(g,"attack",{who,side:"S"})};
const nearest=(g,h)=>g.p.reduce((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)<Math.hypot(b.x-h.x,b.y-h.y)?a:b);
export const sees=(g,m,x,y)=>g.p.some(p=>clear(m,p.x,p.y,x,y));
/* is somebody's light on this body? */
export const shone=(g,m,h,wide=.36,far=6.5)=>m.bat>0&&g.p.some(p=>p.torch&&Math.hypot(h.x-p.x,h.y-p.y)<far&&Math.abs(turn(p.a,Math.atan2(h.y-p.y,h.x-p.x)))<wide&&clear(m,p.x,p.y,h.x,h.y));
/* a place out of sight, a few corners away, behind somebody if the plan has one */
export function lurk(g,m,lo,hi,hard){const q=g.p[rnd(g)*g.p.length|0],D=flood(m,fl(q.x),fl(q.y)),A=[],B=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const d=D[y*m.w+x];if(d<lo||d>hi||sees(g,m,x+.5,y+.5))continue;(Math.abs(turn(q.a,Math.atan2(y+.5-q.y,x+.5-q.x)))>1.3?A:B).push([x+.5,y+.5])}const L=A.length?A:hard?[]:B;return L.length?L[rnd(g)*L.length|0]:null}
/* one step along the corridors towards a place; away from it with s=-1 */
export function tread(m,h,tx,ty,v,s=1){const D=flood(m,fl(tx),fl(ty)),cx=fl(h.x),cy=fl(h.y),dd=D[cy*m.w+cx];let x=tx,y=ty;if(s<0){const o=D4.map(([a,b])=>[cx+a,cy+b]).filter(c=>cell(m,c[0],c[1])===0).sort((a,b)=>D[b[1]*m.w+b[0]]-D[a[1]*m.w+a[0]])[0];if(o&&D[o[1]*m.w+o[0]]>dd){x=o[0]+.5;y=o[1]+.5}else return dd}else if(dd>0){const n=D4.map(([a,b])=>[cx+a,cy+b]).find(c=>cell(m,c[0],c[1])===0&&D[c[1]*m.w+c[0]]===dd-1);if(n&&!(dd===1&&Math.hypot(tx-h.x,ty-h.y)<1)){x=n[0]+.5;y=n[1]+.5}}
  const L=Math.hypot(x-h.x,y-h.y)||1,q=Math.min(v,L);h.x+=(x-h.x)/L*q;h.y+=(y-h.y)/L*q;h.walk+=q;return dd}

/* ---------- chapter 3, one tick ---------- */
export const PAIRS=[["silas","diver"],["elizabeth","brass"],["brass","diver"]];
function ship(g){const m=g.mz,n=g.night;m.k++;
  const lit=m.bat>0&&g.p.some(p=>p.torch);if(lit&&!g.unlimited){m.bat=Math.max(0,m.bat-10/LAST3[n-1]);if(m.bat<=0){for(const p of g.p)p.torch=false;emit(g,"torchout")}}
  for(const it of m.items.slice())if(g.p.some(p=>Math.hypot(it[0]-p.x,it[1]-p.y)<.55)){m.items.splice(m.items.indexOf(it),1);m.bat=Math.min(100,m.bat+50);m.more=m.k+120;emit(g,"battery")}
  if(m.items.length<3&&m.k>=(m.more||0)){spare(g,m);m.more=m.k+120}
  /* the water. A pump gives five seconds, then it runs hot and you have to find another one */
  let out=0;for(let i=0;i<3;i++){const on=!m.pc[i]&&g.p.some(p=>p.hand==="crank"&&atPump(g,p)===i);if(on){out++;if(++m.ph[i]>=PUMPS){m.pc[i]=420;m.ph[i]=0;for(const p of g.p)if(atPump(g,p)===i)p.hand="";g.closures++;emit(g,"hot")}}else if(m.ph[i]){m.pc[i]=m.ph[i]*7;m.ph[i]=0}else if(m.pc[i]&&!--m.pc[i])emit(g,"cool")}m.out=out;
  const was=m.water;m.water=Math.max(0,Math.min(100,m.water+10/FILL[n-1]-out*.95));for(const q of[45,70,90])if(was<q&&m.water>=q)emit(g,"rise",{lev:q});
  if(m.water>=100){if(!g.unlimited)m.air=Math.max(0,m.air-1);if(m.k%12===0)emit(g,"gulp");if(m.air<=0)return caught(g,"water","flooded")}else m.air=Math.min(100,m.air+.5);g.power=Math.round(m.air);
  /* who is coming */
  const H=m.hs,busy=H.filter(h=>!h.go);
  if(m.k>=m.due&&busy.length<(n===5&&g.k>g.end*.45?2:1)&&g.end-g.k>90)send(g,m,busy[0]);
  for(const h of H.slice()){hunt(g,m,h,lit);if(g.result)return}
  /* the man in the hat. A long way off, for two seconds, and he never does anything */
  const z=g.hush;if(z){if(!z.k&&g.k>=z.at&&!H.length){const p=g.p[0],o=[];for(let d=4;d<8;d++){const x=p.x+Math.cos(p.a)*d,y=p.y+Math.sin(p.a)*d;if(!cell(m,fl(x),fl(y))&&clear(m,p.x,p.y,fl(x)+.5,fl(y)+.5))o.push([fl(x)+.5,fl(y)+.5])}if(o.length){z.k=g.k;z.until=g.k+26;[z.x,z.y]=o.at(-1);emit(g,"hush")}}}}
function send(g,m,other){const n=g.night,all=CAST3.slice(0,Math.min(4,n));let ids=all.filter(i=>i!==m.last||all.length===1);if(other)ids=ids.filter(i=>PAIRS.some(p=>p.includes(i)&&p.includes(other.id)&&i!==other.id));
  /* the diver needs deep water, and a pump that is ready to take it away from him */
  ids=ids.filter(i=>i!=="diver"||m.water>=42&&m.pc.some(c=>c<60));if(!ids.length){m.due=m.k+15;return}
  const newest=all.at(-1),id=!m.sent&&ids.includes(newest)?newest:ids.includes(newest)&&rnd(g)<.4?newest:ids[rnd(g)*ids.length|0],c=lurk(g,m,7,12)||lurk(g,m,5,30);if(!c){m.due=m.k+10;return}
  m.sent++;m.last=id;g.sent++;m.hs.push({id,x:c[0],y:c[1],st:"walk",t:0,lit:0,age:0,walk:0,calm:0,n:0,d:9,stun:0,go:0});m.due=m.k+1e6;emit(g,"come",{who:id})}
function leave3(g,m,h){if(h.go)return;h.go=1;h.t=0;g.blocked++;const n=g.night;m.due=m.k+[190,165,140,125,90][n-1]+Math.round(rnd(g)*50);emit(g,"gone",{who:h.id});if(!g.closest||(h.min||9)<g.closest.d)g.closest={who:h.id,side:"S",m:0,d:+(h.min||9).toFixed(1)}}
function hunt(g,m,h,lit){const q=nearest(g,h),v=V3[g.night-1]/10;h.age++;h.d=Math.hypot(q.x-h.x,q.y-h.y);h.min=Math.min(h.min||9,h.d);
  if(h.go){/* turning away, until nobody can see it */if(++h.t>45||!sees(g,m,h.x,h.y)&&h.t>4){m.hs.splice(m.hs.indexOf(h),1);return}tread(m,h,q.x,q.y,v*1.3,-1);return}
  if(h.id!=="brass"&&h.age>520)return leave3(g,m,h);
  const see=sees(g,m,h.x,h.y);
  if(h.id==="silas"){/* light in his face stops him. Two seconds of it, all together, and he has had enough */
    if(shone(g,m,h)){h.lit++;h.stun=6;if(h.lit===1||h.lit%12===0)emit(g,"recoil",{who:"silas"});if(h.lit>=20)return leave3(g,m,h)}if(h.stun){h.stun--;if(h.d<.45)caught(g,"silas","followed");return}
    const dd=tread(m,h,q.x,q.y,v*(lit?1:.7));if(dd>13&&!see){const c=lurk(g,m,7,9,1);if(c)[h.x,h.y]=c}if(h.d<.5)caught(g,"silas","followed");return}
  if(h.id==="elizabeth"){/* she walks to the light, and only to the light. In the dark she stops and listens, and then she goes */
    const L=m.bat>0&&g.p.filter(p=>p.torch);if(L&&L.length){const p=L.reduce((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)<Math.hypot(b.x-h.x,b.y-h.y)?a:b);h.tx=p.x;h.ty=p.y;h.calm=Math.max(0,h.calm-3);h.dark=0;tread(m,h,h.tx,h.ty,Math.min(.088,v*1.55));if(Math.hypot(p.x-h.x,p.y-h.y)<.5)caught(g,"elizabeth","light")}
    else{h.dark=(h.dark||0)+1;h.calm++;if(h.tx==null){h.tx=q.x;h.ty=q.y}if(h.d>1.25&&h.dark<30)tread(m,h,h.tx,h.ty,v*.9);if(h.calm>=50)return leave3(g,m,h);if(h.d<.4)caught(g,"elizabeth","touched")}return}
  if(h.id==="brass"){/* he only knows one way: straight ahead. He stops, he roars, and then he comes */
    if(h.st==="wind"){if(++h.t>=h.wait){h.st="charge";h.t=0;h.run=0;emit(g,"charge")}if(h.d<.45)caught(g,"brass","charge");return}
    if(h.st==="charge"){const s=.225,x=h.x+h.dx*s,y=h.y+h.dy*s;h.run+=s;h.walk+=s;if(h.run>4.3||cell(m,fl(x+h.dx*.3),fl(y+h.dy*.3))){h.st="tired";h.t=0;h.n++;emit(g,"crash");if(h.n>=(g.night>=5?3:2))return leave3(g,m,h)}else{h.x=x;h.y=y}if(Math.hypot(q.x-h.x,q.y-h.y)<.55)caught(g,"brass","charge");return}
    if(h.st==="tired"){if(++h.t>=36)h.st="walk";if(h.d<.35)caught(g,"brass","charge");return}
    if(h.age>900)return leave3(g,m,h);const ax=Math.abs(q.x-h.x),ay=Math.abs(q.y-h.y);if(see&&h.d<4.4&&h.d>.6&&Math.min(ax,ay)<.5&&clear(m,h.x,h.y,q.x,q.y)){h.x=fl(h.x)+.5;h.y=fl(h.y)+.5;h.dx=ax>ay?Math.sign(q.x-h.x):0;h.dy=ax>ay?0:Math.sign(q.y-h.y);h.st="wind";h.t=0;/* the closer he is when he sees you, the longer he needs to believe it */h.wait=13+Math.round(Math.max(0,3-h.d)*6);emit(g,"roar");return}
    const dd=tread(m,h,q.x,q.y,v*1.1);if(dd>13&&!see){const c=lurk(g,m,7,10);if(c)[h.x,h.y]=c}if(h.d<.5)caught(g,"brass","charge");return}
  /* the diver lives in the water. Take it away and he is only a suit */
  if(m.water<32){h.up=1;h.dry=(h.dry||0)+1;if(h.dry===1)emit(g,"dry");if(h.dry>=18)return leave3(g,m,h);return}h.dry=0;h.up=h.d<2.2?1:0;if(h.age%70===1)emit(g,"beat",{who:"diver",n:1});
  tread(m,h,q.x,q.y,v*1.05);if(h.d<.5)caught(g,"diver","water")}

/* ---------- chapter 4, once a night: the lights of the ring go out and the only way back to them leads through the mirrors.
   The glass is full of him. Only one is there. He makes no sound, and he walks when nobody looks ---------- */
const VH=[.55,.62,.68,.74,.80,.86,.92,.98,1.04,1.1];
function mirrors(g){const m=g.mz,n=g.night,h=m.hs[0];m.k++;
  const lit=m.bat>0&&g.p.some(p=>p.torch);if(lit&&!g.unlimited){m.bat=Math.max(0,m.bat-10/(112-4*n));if(m.bat<=0){for(const p of g.p)p.torch=false;emit(g,"torchout")}}
  for(const it of m.items.slice())if(g.p.some(p=>Math.hypot(it[0]-p.x,it[1]-p.y)<.55)){m.items.splice(m.items.indexOf(it),1);m.bat=Math.min(100,m.bat+50);emit(g,"battery")}
  if(!m.items.length&&m.bat<=0&&m.k%150===0)spare(g,m);
  /* the false ones move about in the glass */
  if(m.k%28===1){const q=g.p[0],o=[];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const d=Math.hypot(x+.5-q.x,y+.5-q.y);if(!cell(m,x,y)&&d>1.4&&d<4.5&&Math.hypot(x+.5-h.x,y+.5-h.y)>1.5)o.push([x+.5,y+.5])}m.fk=[];for(let i=0;i<Math.min(3,1+(n>>1));i++)if(o.length)m.fk.push(o.splice(rnd(g)*o.length|0,1)[0])}
  const q=nearest(g,h);h.d=Math.hypot(q.x-h.x,q.y-h.y);
  if(!h.on){if(m.k>Math.max(n===1?70:45,h.wait||0)){const c=lurk(g,m,6,10,1);if(c){[h.x,h.y]=c;h.on=1;h.seen=0;emit(g,"behind")}}}
  else if(shone(g,m,h,.5,7)){/* looked at, he is only a big man standing very still. Hold it, and he is gone */if(!h.seen)emit(g,"still");if(++h.seen>=22){h.on=0;h.seen=0;m.k=Math.max(m.k,46);h.wait=m.k+70;g.blocked++;emit(g,"vanish")}}
  else{h.seen=Math.max(0,h.seen-1);const dd=tread(m,h,q.x,q.y,VH[n-1]/10*(m.k<200?.8:1));if(dd>11){const c=lurk(g,m,6,8,1);if(c)[h.x,h.y]=c}h.d=Math.hypot(q.x-h.x,q.y-h.y);if(h.d<.5)return caught(g,"hush","mirror")}
  if(!h.on&&h.wait&&m.k<h.wait)h.x=h.y=-9;
  const on=g.p.some(p=>p.hand==="crank"&&atPump(g,p)===0);m.crank=on?m.crank+1:0;if(m.crank>=CRANK){g.below=m.k;g.mz=null;g.sub=2;for(const p of g.p){p.at="C";p.to="";p.hand="";p.h=0;p.lamp=false}g.next=Math.max(g.next,g.k+70);g.fake=Math.max(g.fake,g.k+30);if(g.hush.plan.length)g.hush.plan=g.hush.plan.map(t=>Math.max(t,g.k+60));emit(g,"lights")}}
export const hushHere=(g,s)=>s==="C";

/* ---------- what can be seen from a spot: pictures laid over the empty place, and the numbers the painter needs ---------- */
export function sights(g,s){const o={lay:[],shake:0,fog:0,lamp:{W:0,E:0,S:0,C:0}},side=s==="W"||s==="E"?"W":s,Z="D"+g.ch+side;
  for(const t of g.acts){const a=g.k-t.k0,out=t.st==="out",b=out?g.k-t.k1:0;if(!out)o.lamp[t.side]=1;if(t.side!==s)continue;const near=Math.min(1,a/(t.due-t.k0)),q=(n,al=1)=>o.lay.push({n:Z+"_"+t.id+n,a:out?Math.max(0,al*(1-b/14)):al});
    if(t.id==="nbrass"){q(near<.5?1:2);o.shake=out?0:t.ok?.3:1}
    else if(t.id==="npearl")q(near<.45?1:2);
    else if(t.id==="ndiver"){q(1,Math.min(1,a/25));o.fog=out?-1:Math.min(1,a/55)}
    else if(t.id==="nmorrow"){q(t.b<2?1:2);o.bend=out?Math.max(0,1-b/14):t.b}
    else if(t.id==="nsilas")q(t.lit?2:1);
    else if(t.id==="npatch")q(Math.max(1,t.b));
    else if(t.id==="nelizabeth")q(near<.45?1:2);
    else if(t.id==="nspindle")q(near<.4?1:near<.72?2:3);
    else if(t.id==="nknell")q(Math.max(1,t.b))}
  if(s==="C")o.lay.unshift({n:"D4C_hush"+Math.min(3,g.hush.d),a:1});
  return o}
/* every picture a night may need */
export function pictures(ch,night){const L=[];if(ch===3){L.push("H_walls","H_ground","H_hush0");for(const id of CAST3.slice(0,night))for(let i=0;i<3;i++)L.push("H_"+id+i)}
  else{L.push("M_walls","M_ground","H_hush0","H_hush1");for(const s of"CWS")L.push("D4"+s);L.push("D4W_latch","D4S_cloth","D4C_lid");for(let i=0;i<4;i++)L.push("D4C_hush"+i);const F={nbrass:["W",2],npearl:["W",2],npatch:["S",3],ndiver:["W",1],nspindle:["C",3],nmorrow:["W",2],nknell:["C",3],nsilas:["W",2],nelizabeth:["S",2]};for(const id of CAST4.slice(0,night))for(let i=1;i<=F[id][1];i++)L.push("D4"+F[id][0]+"_"+id+i)}return L}
/* for tests and the debug menu */
export function force(g,id,side){g.acts=[];return come(g,id,side||RULE[id].side||"W",RULE[id].due||100)}
