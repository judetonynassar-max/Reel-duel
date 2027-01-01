/* THE NIGHT GUARD · chapters 3 and 4, the rules. Here the guard has left the chair: four spots in one room, and you can only stand at one.
   C is the middle, W and E the two sides (the same wall, mirrored), S the way in behind you. No screen, no sound: one plain object,
   fixed ticks of 0.1 s, everything seeded, like ngsim.js. Two guards may share a room; each has a place and a pair of hands. */
export const SPOTS=["C","W","E","S"];
export const NIGHTS3=[["The Salvage Hook"],["The Bell Keeper"],["Heavy Stairs"],["Three Knocks"],["High Tide"]];
export const NIGHTS4=[["The Scrape"],["Porcelain"],["Loose Change"],["Breath on Iron"],["Above the Ring"],["Under the Boards"],["The Open Lid"],["Heavy Chain"],["Black Lace"],["The Last Show"]];
export const CAST3=["silas","elizabeth","brass","diver"];
export const CAST4=["nbrass","npearl","npatch","ndiver","nspindle","nmorrow","nknell","nsilas","nelizabeth"];
/* what the hands can do at each spot */
export const HANDS={3:{C:["lamp"],W:["pump","cover"],E:["pump","cover"],S:["bar"]},4:{C:["lid","lamp"],W:["latch","lamp"],E:["latch","lamp"],S:["cloth","lamp"]}};
const RUN={CW:9,CE:9,CS:9,WE:14,ES:11,SW:11};
export const runTime=(a,b)=>RUN[[a,b].sort().join("")]||0;
export const PUMP=25,PCOOL=60,RISE=[185,165,148,132,116],KNOCK=10;
/* chapter 4: how long each thing holds, and how long it needs afterwards */
export const SPRING={latch:[50,30],cloth:[50,60],lid:[50,40]};
const GAP4=[300,290,275,262,248,234,220,206,192,172],DUE4=[102,96,92,88,84,80,76,72,68,64];
/* side: where it comes. need: ticks of the right answer. open: the answer only counts from this moment on. beats: what you hear */
export const RULE={
  silas:{need:12,due:60},elizabeth:{need:15,due:70},brass:{need:25,due:80},diver:{need:18,due:88,open:40,beats:[10,25,40]},
  nbrass:{side:"X",need:25,hand:"latch"},npearl:{side:"X",need:25,hand:"latch",dark:1},ndiver:{side:"X",need:25,hand:"latch"},nmorrow:{side:"X",need:28,hand:"latch",open:26,beats:[10,26]},
  nsilas:{side:"X",need:18,hand:"latch",flash:5},npatch:{side:"S",need:28,hand:"cloth",open:40,beats:[10,25,40]},nelizabeth:{side:"S",need:28,hand:"cloth",dark:1},
  nspindle:{side:"C",need:10,hand:"lamp"},nknell:{side:"C",need:28,hand:"lid",open:40,beats:[10,25,40]}};
const HOLDS={silas:"cover",elizabeth:"lamp",brass:"bar",diver:"cover"};
const up=s=>Math.ceil(s*10-1e-9);
export function rnd(g){let x=g.rs|0||1;x^=x<<13;x^=x>>>17;x^=x<<5;g.rs=x>>>0;return g.rs/4294967296}
export function emit(g,k,o){g.ev.push({n:++g.n,k,...o});if(g.ev.length>18)g.ev.shift()}
const hour=g=>g.k*6/g.end,man=()=>({at:"C",to:"",t:0,d:0,hand:"",h:0,lamp:false});

export function newGame(c,RULES){
  const ch=c.ch===4?4:3,N=ch===4?NIGHTS4:NIGHTS3,night=Math.max(1,Math.min(N.length,c.night||1)),g={v:RULES,ch,deep:true,night,seed:(c.seed>>>0)||1,rs:(c.seed>>>0)||1,k:0,end:up(c.dur||[300,330,360][Math.min(2,night-1)]),unlimited:!!c.unlimited,custom:false,duo:!!c.duo,
    power:100,dead:0,monitor:false,cam:"14",want:{W:0,E:0},bar:{W:0,E:0},off:[],fault:{},load:[],wet:{W:0,E:0},th:{},p:[man()],acts:[],rest:{},last:"",lastSide:"",next:0,sent:0,ev:[],n:0,log:[],result:null,blocked:0,closures:0,closest:null,first:0,hush:null};
  for(let i=0;i<6;i++)rnd(g);
  if(ch===3){g.w={lev:{W:1,E:1},next:RISE[night-1],side:rnd(g)<.5?"W":"E",n:0,late:0,cool:0,full:{W:0,E:0},rev:0,bell:night<2?1e9:up(55+rnd(g)*25),stroke:""};g.next=up([62,48,44,40,36][night-1]+rnd(g)*10);
    /* somebody else is out there in the water. Some nights, for two or three seconds */g.hush=rnd(g)<.5?{at:Math.round(g.end*(.3+rnd(g)*.45)),k:0,until:0}:null}
  else{g.next=up(night===1?42:30+rnd(g)*8);g.spring={latchW:[0,0],latchE:[0,0],cloth:[0,0],lid:[0,0]};g.fake=up(20+rnd(g)*10);g.dark=0;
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
  if(g.mz){if(a==="pos"){if(Array.isArray(v)&&v.every(Number.isFinite)&&!cell(g.mz,Math.floor(v[0]),Math.floor(v[1]))){[p.x,p.y,p.a]=v}return true}if(a==="torch"){v=!!v&&(g.mz.bat>0||g.unlimited);if(p.torch!==v){p.torch=v;emit(g,"torch",{on:v})}return true}if(a==="crank"){if(v&&!atEngine(g,p))return false;p.hand=v?"crank":"";return true}return false}
  if(a==="go"){if(!SPOTS.includes(v)||p.to===v||!p.to&&p.at===v)return false;if(p.to){/* turning round halfway costs what you already ran */const back=p.t;if(v===p.at){p.at=p.to;p.to=v;p.t=p.d-back;return true}return false}drop(g,p);p.lamp=false;p.to=v;p.t=0;p.d=runTime(p.at,v);emit(g,"run",{to:v,who});return true}
  if(a==="lamp"&&g.ch===4){v=!!v;if(v&&g.power<=0&&!g.unlimited){emit(g,"refuse");return false}if(p.lamp!==v){p.lamp=v;emit(g,"lamp",{on:v})}return true}
  if(!v){if(p.hand===a)drop(g,p);return true}
  if(p.to||!HANDS[g.ch][p.at].includes(a))return false;
  if(a==="pump"&&(g.w.cool||g.p.some(o=>o!==p&&o.hand==="pump"))){emit(g,"refuse");return false}
  if(g.spring){const q=spr(g,a,p.at);if(q&&q[1]){emit(g,"refuse");return false}}
  if(p.hand!==a){drop(g,p);p.hand=a;p.h=0;g.closures++;if(a==="pump"){/* a stroke empties the tube it was joined to when it began */const o=p.at==="W"?"E":"W";p.tube=g.w.rev>g.k?o:p.at;emit(g,"pump",{side:p.at})}else emit(g,a,{side:p.at,on:true})}return true}
function spr(g,a,s){return g.spring[a==="latch"?"latch"+s:a]}
function drop(g,p){if(!p.hand)return;const a=p.hand;p.hand="";if(g.spring){const q=spr(g,a,p.at);if(q){if(q[0]>=5)q[1]=SPRING[a][1];q[0]=0}}emit(g,a,{side:p.at,on:false});p.h=0}

function lose(g,who,side,cue,state){g.log.push([g.k,who,side,"breach"]);g.result={win:false,who,side,k:g.k,cueK:cue,state};emit(g,"attack",{who,side})}
function come(g,id,side,due){const t={id,side,k0:g.k,due:g.k+due,h:0,st:"in",lit:0,b:0};g.acts.push(t);g.last=id;if(RULE[id].side==="X"||id==="diver")g.lastSide=side;if(id==="silas")t.lim=g.w.lev[side]>=4?4:Math.max(1,g.w.lev[side]-1);g.first=g.first||g.k;emit(g,"warn",{who:id,side});return t}
function gone(g,t){t.st="out";t.k1=g.k;t.out=g.k+16;g.blocked++;const m=Math.max(0,t.due-g.k);if(!g.closest||m<g.closest.m)g.closest={who:t.id,side:t.side,m};g.rest[t.id]=g.k;emit(g,"retreat",{who:t.id,side:t.side})}
const live=g=>g.acts.filter(t=>t.st==="in");

/* one visitor, one tick: is somebody giving the right answer? */
function answer(g,t){const r=RULE[t.id],a=g.k-t.k0,hand=r.hand||HOLDS[t.id];
  if(r.beats&&t.b<r.beats.length&&a>=r.beats[t.b]){t.b++;emit(g,"beat",{who:t.id,side:t.side,n:t.b})}
  const on=holding(g,t.side,hand);
  /* the diver listens: a cover that closes before his third knock sends him round to the other side, once */
  if(t.id==="diver"&&on&&a<r.open&&a>12){if(!t.moved){t.moved=1;t.side=t.side==="W"?"E":"W";t.k0=g.k;t.due=g.k+r.due;t.b=0;t.h=0;emit(g,"warn",{who:t.id,side:t.side})}return}
  const lit=g.p.some(p=>spot(p)===t.side&&p.lamp);if(r.flash&&!t.lit){if(lit){if(++t.fl>=r.flash){t.lit=1;emit(g,"recoil",{side:t.side})}}else t.fl=0;t.fl=t.fl||0}
  const ok=on&&a>=(r.open||0)&&!(r.dark&&lit)&&!(r.flash&&!t.lit);t.ok=!!ok;
  if(ok)t.h++;else if(t.id==="nspindle")t.h=0;
  if(t.h>=r.need)return gone(g,t);
  if(g.k>=t.due&&!ok)return lose(g,t.id,t.side,t.k0,on?(r.dark&&lit?"lit":r.flash&&!t.lit?"not loosened":"too early"):g.p.some(p=>spot(p)===t.side)?"open":"alone")}

/* ---------- chapter 3: two tubes, one ship ---------- */
function water(g){const w=g.w,s2={W:"E",E:"W"};
  if(w.cool)w.cool--;
  if(w.next-g.k===KNOCK||w.next-g.k===KNOCK+5&&w.both)for(const s of pickRise(g))emit(g,"knock",{side:s});
  if(g.k>=w.next){for(const s of pickRise(g))if(w.lev[s]<5){w.lev[s]++;emit(g,"rise",{side:s,lev:w.lev[s]})}w.n++;if(hour(g)>=4&&g.night===5)w.late++;
    /* from night 3 the same side may fill twice; never three times */const twice=g.night>=3&&!w.twice&&rnd(g)<.4;if(twice)w.twice=1;else{w.twice=0;w.side=s2[w.side]}w.next=g.k+RISE[g.night-1]}
  for(const s of["W","E"]){if(w.lev[s]===5){w.full[s]++;if(!g.unlimited)g.power=Math.max(0,g.power-.2)}else w.full[s]=0}
  if(g.power<=0)return lose(g,"water",w.lev.W===5?"W":"E",g.k-w.full[w.lev.W===5?"W":"E"],"flooded");
  for(const p of g.p)if(p.hand==="pump"){if(++p.h>=PUMP){const s=p.tube;w.lev[s]=Math.max(0,w.lev[s]-2);w.cool=PCOOL;p.hand="";p.h=0;emit(g,"drained",{side:s})}}
  /* the bell: she turns the rods. Never when one honest stroke could no longer save the night */
  if(w.rev&&g.k>=w.rev){w.rev=0;emit(g,"rods",{on:false})}
  if(!w.rev&&g.k>=w.bell&&g.k<g.end-120){if(live(g).length||w.lev.W+w.lev.E>=8||w.cool||g.p.some(p=>p.hand==="pump"))w.bell=g.k+15;else{w.rev=g.k+80;w.bell=g.k+up([0,92,80,62,55][g.night-1]+rnd(g)*14);emit(g,"bell",{});emit(g,"rods",{on:true})}}
  const L=live(g),busy=L.length>=(g.night===5?2:1),since=L.length?g.k-Math.max(...L.map(t=>t.k0)):1e9;
  if(g.end-g.k<70||g.dying&&!g.sub)return;
  for(const s of["W","E"]){
    if(w.full[s]>=80&&g.night>=2&&!L.some(t=>t.id==="elizabeth")&&g.k-(g.rest.elizabeth||-1e9)>100&&!busy&&since>40){const t=come(g,"elizabeth","C",RULE.elizabeth.due);t.tube=s;return}
    if(w.lev[s]>=4&&!L.some(t=>t.id==="silas")&&g.k-(g.rest.silas||-1e9)>110&&!busy&&since>40&&g.k-(w.hi&&w.hi[s]||g.k)>=12){come(g,"silas",s,g.night===1&&!g.rest.silas?80:RULE.silas.due);return}}
  if(g.k>=g.next){if(busy||since<55){g.next=g.k+12;return}
    /* the family, and the old ones behind them. The newest of the night comes first */const ids=["silas","elizabeth","brass","diver"].slice(0,Math.min(4,g.night));let id=!g.sent?ids.at(-1):ids[rnd(g)*ids.length|0];if(ids.length>1&&id===g.last)id=ids[(ids.indexOf(id)+1+(rnd(g)*(ids.length-1)|0))%ids.length];
    /* Silas needs water to climb in */let sd=w.lev.W===w.lev.E?(g.lastSide==="W"?"E":"W"):w.lev.W>w.lev.E?"W":"E";if(id==="silas"&&w.lev[sd]<2){g.next=g.k+25;return}if(L.some(t=>t.id===id)){g.next=g.k+20;return}
    const first=!g.sent;g.sent++;g.next=g.k+up([46,42,38,33,28][g.night-1]+rnd(g)*9);
    come(g,id,id==="brass"?"S":id==="elizabeth"?"C":id==="silas"?sd:g.lastSide==="W"?"E":g.lastSide==="E"?"W":rnd(g)<.5?"W":"E",RULE[id].due+(first?20:0))}}
/* High Tide: after four, every third rise lifts both */
const pickRise=g=>{const w=g.w;return g.night===5&&hour(g)>=4&&w.late%3===2?["W","E"]:[w.side]};

/* ---------- chapter 4: the ring ---------- */
function ring(g){const h=g.hush,n=g.night;
  for(const k in g.spring){const q=g.spring[k];if(q[1])q[1]--}
  for(const p of g.p)if(p.hand&&!p.to){const q=spr(g,p.hand,p.at);if(q&&++q[0]>=SPRING[p.hand][0]){emit(g,"sprung",{side:p.at});drop(g,p)}}
  const lit=g.p.some(p=>p.lamp);if(!g.unlimited){if(lit){g.dark=0;g.power=Math.max(0,g.power-1/9);if(g.power<=0)for(const p of g.p)p.lamp=false}else if(++g.dark>=40&&g.power<100)g.power=Math.min(100,g.power+1/36)}
  const L=live(g);
  /* silence. Hands off */
  if(h.k&&g.k>=h.until){if(!h.bad)g.blocked++;h.k=0;emit(g,"sound")}
  if(!h.k&&h.plan.length&&g.k>=h.plan[0]&&!g.acts.length&&g.next-g.k>0){h.plan.shift();h.k=g.k;h.until=g.k+55;h.bad=0;g.next=Math.max(g.next,h.until+45);g.fake=Math.max(g.fake,h.until+40);emit(g,"quiet")}
  if(h.k)for(const p of g.p)if((p.hand||p.lamp)&&g.k-h.k>=12)startled(g);
  if(g.result)return;
  /* from the seventh night he also comes closer while nobody looks at him. He waits his turn: never in the middle of a visit */
  if(n>=7&&!h.k){const seen=g.p.some(p=>spot(p)==="C");if(seen){h.away=0;if(h.d&&++h.see>=45){h.see=0;h.d--;emit(g,"back")}}else{h.see=0;if(!L.length&&++h.away>=[0,0,0,0,0,0,110,100,90,80][n-1]){h.away=0;h.d++;emit(g,"step",{d:h.d});if(h.d>=4)return lose(g,"hush","C",g.k-80,"unseen")}}}
  else if(n<7&&h.d&&g.k%up(50)===0)h.d--;
  /* a sound with nothing behind it: no lantern shakes, nothing moves */
  if(g.k>=g.fake){g.fake=g.k+up([60,46,40,36,33,30,28,26,24,20][n-1]*(.8+rnd(g)*.5));if(!h.k&&!L.some(t=>g.k-t.k0<30)){const ids=CAST4.slice(0,Math.max(1,n)),id=ids[rnd(g)*ids.length|0],r=RULE[id];emit(g,"fake",{who:id,side:r.side==="X"?rnd(g)<.5?"W":"E":r.side})}}
  if(g.k<g.next||L.length||h.k||g.acts.length||g.end-g.k<110)return;
  const ids=CAST4.slice(0,n);let id;if(!g.sent)id=ids.at(-1);else{const o=ids.filter(i=>i!==g.last||ids.length===1);id=rnd(g)<.3&&g.last!==ids.at(-1)?ids.at(-1):o[rnd(g)*o.length|0]}
  /* a beam is only asked for when the wick can give it, and a hand only when its spring is ready */
  if((id==="nspindle"||id==="nsilas")&&g.power<8&&!g.unlimited)id=n>1?"nbrass":id;
  const r=RULE[id];let s=r.side==="X"?(g.lastSide&&rnd(g)<.62?(g.lastSide==="W"?"E":"W"):rnd(g)<.5?"W":"E"):r.side;
  if(r.hand!=="lamp"&&spr(g,r.hand,s)[1]){g.next=g.k+6;return}
  const due=DUE4[n-1]+(!g.sent?20:0)+(r.flash?8:0);g.sent++;g.next=g.k+GAP4[n-1]+Math.round(rnd(g)*50);if(n===10&&hour(g)>=5)g.fake=g.k+8;come(g,id,s,due)}

export function step(g){if(g.result)return g;if(g.mz){below(g);return g}g.k++;if(g.k>=g.end){g.result={win:true,k:g.k,power:g.power};emit(g,"dawn");return g}
  for(const p of g.p)if(p.to&&++p.t>=p.d){p.at=p.to;p.to="";p.t=0;emit(g,"land",{to:p.at})}
  if(g.w){const hi=g.w.hi=g.w.hi||{W:0,E:0};for(const s of["W","E"])hi[s]=g.w.lev[s]>=4?hi[s]||g.k:0;water(g)}else ring(g);
  if(g.result)return g;
  for(const t of g.acts.slice()){if(t.st==="out"){if(g.k>=t.out)g.acts.splice(g.acts.indexOf(t),1);continue}
    if(t.id==="silas"&&g.w.lev[t.side]<t.lim){gone(g,t);continue}
    if(t.id==="elizabeth"&&t.tube&&g.w.lev[t.tube]<5){gone(g,t);continue}
    answer(g,t);if(g.result)break;if(t.st==="out"){if(t.id==="elizabeth"&&t.tube)g.w.lev[t.tube]=2;if(t.id==="silas")g.w.lev[t.side]=Math.min(3,g.w.lev[t.side])}}
  if(g.w&&!g.sub&&g.k>=g.end*.4&&!live(g).length&&!g.acts.length&&!(g.hush&&g.hush.k&&g.k<=g.hush.until)){if(!g.dying){g.dying=g.k;emit(g,"dying")}else if(g.k-g.dying>=32){g.sub=1;goDown(g);return g}}
  const h=g.hush;if(g.ch===3&&h&&!h.k&&g.k>=h.at&&!live(g).length&&g.p.some(p=>spot(p)==="C")){h.k=g.k;h.until=g.k+24;emit(g,"hush")}
  return g}
/* ---------- below deck: once a night the engine stops, and somebody has to walk down the corridors and start it again.
   One tile is 2.4 metres. The clock of the night stands still down there; the battery does not ---------- */
export const MAZE=[[3,2],[3,3],[4,3],[4,4],[5,4]],CRANK=30,STEP=4;
const SPD=[.40,.46,.52,.58,.64],LASTS=[95,88,82,76,70];
export function dig(g){const [cw,ch]=MAZE[g.night-1],W=cw*STEP+1-STEP+2,H=ch*STEP+1-STEP+2,M=Array.from({length:H},()=>new Array(W).fill(1)),seen=new Set,key=(x,y)=>x+","+y,X=c=>1+c*STEP;
  const open=(a,b)=>{const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);for(let i=0;i<=STEP;i++)M[X(a[1])+dy*i][X(a[0])+dx*i]=0},near=([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(c=>c[0]>=0&&c[1]>=0&&c[0]<cw&&c[1]<ch);
  const st=[[0,rnd(g)*ch|0]],s0=st[0];seen.add(key(...s0));while(st.length){const c=st.at(-1),o=near(c).filter(n=>!seen.has(key(...n)));if(!o.length){st.pop();continue}const n=o[rnd(g)*o.length|0];open(c,n);seen.add(key(...n));st.push(n)}
  /* some loops, so nobody is ever cornered by the plan itself */for(let i=0;i<cw*ch;i++)if(rnd(g)<.34){const c=[rnd(g)*cw|0,rnd(g)*ch|0],o=near(c),n=o[rnd(g)*o.length|0];open(c,n)}
  const m={w:W,h:H,m:M.map(r=>r.join("")).join("")},a=[X(s0[0]),X(s0[1])],D=flood(m,a[0],a[1]);let best=null;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const d=D[X(y)*W+X(x)];if(!best||d>best[2])best=[X(x),X(y),d]}
  /* the engine door is set in a wall beside the last tile */const d4=[[1,0],[-1,0],[0,1],[0,-1]],wall=d4.filter(([x,y])=>M[best[1]+y][best[0]+x]),e=wall[rnd(g)*wall.length|0]||d4[0],way=[];let c=[best[0],best[1]];while(D[c[1]*W+c[0]]>0){way.push(c);c=d4.map(([x,y])=>[c[0]+x,c[1]+y]).find(n=>cell(m,n[0],n[1])===0&&D[n[1]*W+n[0]]===D[c[1]*W+c[0]]-1)}way.push(a);way.reverse();
  /* the painted line: every night more of it is washed away */const line=way.map(()=>rnd(g)<[1,.82,.62,.42,.25][g.night-1]?1:0);line[0]=line[1]=line[line.length-1]=1;
  const free=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!M[y][x]&&D[y*W+x]>5)free.push([x,y]);const items=[];for(let i=0;i<[1,2,2,3,3][g.night-1];i++){const q=free.splice(rnd(g)*free.length|0,1)[0];if(q)items.push([q[0]+.5,q[1]+.5])}
  const b=way[1]||best;return{...m,exit:[best[0],best[1],best[0]+e[0],best[1]+e[1]],way,line,items,k:0,bat:100,crank:0,f:{x:a[0]+.5,y:a[1]+.5,on:0,stun:0,lit:0,d:99,walk:0},start:[a[0]+.5,a[1]+.5,Math.atan2(b[1]-a[1],b[0]-a[0])]}}
export const cell=(m,x,y)=>x<0||y<0||x>=m.w||y>=m.h?1:+m.m[y*m.w+x];
export function flood(m,x,y){const D=new Array(m.w*m.h).fill(-1),q=[[x,y]];D[y*m.w+x]=0;for(let i=0;i<q.length;i++){const [a,b]=q[i],d=D[b*m.w+a];for(const [u,v] of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(cell(m,u,v)===0&&D[v*m.w+u]<0){D[v*m.w+u]=d+1;q.push([u,v])}}return D}
/* can these two see each other down the corridor? */
export function clear(m,x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d*6);for(let i=1;i<n;i++)if(cell(m,Math.floor(x0+(x1-x0)*i/n),Math.floor(y0+(y1-y0)*i/n)))return false;return true}
const turn=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
/* a step that slides along the walls */
export function walk(m,p,dx,dy){const R=.2,ok=(x,y)=>{for(const a of[-R,R])for(const b of[-R,R])if(cell(m,Math.floor(x+a),Math.floor(y+b)))return false;return true};if(ok(p.x+dx,p.y))p.x+=dx;if(ok(p.x,p.y+dy))p.y+=dy}
function goDown(g){for(const p of g.p){drop(g,p);p.to="";p.lamp=false}g.acts=[];g.w.cool=0;g.mz=dig(g);const s=g.mz.start;g.p.forEach((p,i)=>{p.x=s[0]+i*.12;p.y=s[1];p.a=s[2];p.torch=true});emit(g,"down")}
function below(g){const m=g.mz,f=m.f,n=g.night;m.k++;if(m.k<12)return;
  const lit=g.p.some(p=>p.torch);let hit=false;
  for(const p of g.p)if(p.torch&&m.bat>0&&f.on){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<6.5&&Math.abs(turn(p.a,Math.atan2(f.y-p.y,f.x-p.x)))<.36&&clear(m,p.x,p.y,f.x,f.y))hit=true}
  if(lit&&!g.unlimited){m.bat=Math.max(0,m.bat-10/LASTS[n-1]*(hit?2.4:1));if(m.bat<=0){for(const p of g.p)p.torch=false;emit(g,"torchout")}}
  for(const it of m.items.slice())if(g.p.some(p=>Math.hypot(it[0]-p.x,it[1]-p.y)<.55)){m.items.splice(m.items.indexOf(it),1);m.bat=Math.min(100,m.bat+45);emit(g,"battery")}
  /* he waits until you have left the first corner. Then he never stops for long */
  const q=g.p.reduce((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)<Math.hypot(b.x-f.x,b.y-f.y)?a:b);f.d=Math.hypot(q.x-f.x,q.y-f.y);if(!f.on){if(f.d>3.2||m.k>160){f.on=1;emit(g,"follow")}else return}
  if(hit){f.lit++;f.stun=Math.max(f.stun,f.lit>8?26:10)}else f.lit=0;if(f.stun){f.stun--;f.walk=0;if(f.d<.5)caught(g);return reach(g)}
  const D=flood(m,Math.floor(q.x),Math.floor(q.y)),cx=Math.floor(f.x),cy=Math.floor(f.y),dd=D[cy*m.w+cx];
  /* lost him? He knows another way round */if(dd>9&&!g.p.some(p=>clear(m,p.x,p.y,f.x,f.y))){/* always from behind, never in front */const o=[],F=flood(m,m.exit[0],m.exit[1]),fq=F[Math.floor(q.y)*m.w+Math.floor(q.x)];for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(cell(m,x,y)===0){const e=D[y*m.w+x];if(e===7&&F[y*m.w+x]>=fq+6&&!g.p.some(p=>clear(m,p.x,p.y,x+.5,y+.5)||Math.abs(turn(p.a,Math.atan2(y+.5-p.y,x+.5-p.x)))<1.2))o.push([x,y])}if(o.length){const c=o[rnd(g)*o.length|0];f.x=c[0]+.5;f.y=c[1]+.5;return reach(g)}}
  const v=SPD[n-1]*(lit&&m.bat>0?1:.6)*(m.k<400?.9:1)/10;let tx=q.x,ty=q.y;if(dd>0){const nx=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>[cx+x,cy+y]).find(c=>cell(m,c[0],c[1])===0&&D[c[1]*m.w+c[0]]===dd-1);if(nx){tx=nx[0]+.5;ty=nx[1]+.5}}
  const L=Math.hypot(tx-f.x,ty-f.y)||1;f.x+=(tx-f.x)/L*Math.min(v,L);f.y+=(ty-f.y)/L*Math.min(v,L);f.walk+=v;if(f.d<.5)return caught(g);reach(g)}
const caught=g=>{g.result={win:false,who:"silas",side:"S",k:g.k,cueK:g.k,state:"followed"};emit(g,"attack",{who:"silas",side:"S"})};
/* the wheel on the engine door: three seconds, both hands */
export const atEngine=(g,p)=>!!g.mz&&Math.hypot(p.x-g.mz.exit[0]-.5,p.y-g.mz.exit[1]-.5)<.8;
function reach(g){const m=g.mz;if(g.result)return;const on=g.p.some(p=>p.hand==="crank"&&atEngine(g,p));m.crank=on?m.crank+1:0;if(m.crank<CRANK)return;g.below=m.k;g.mz=null;g.sub=2;for(const p of g.p){p.at="S";p.to="";p.hand="";p.h=0}for(const s of["W","E"])g.w.lev[s]=Math.min(3,g.w.lev[s]);g.w.next=g.k+80;g.next=Math.max(g.next,g.k+110);emit(g,"engine")}
export const hushHere=(g,s)=>g.ch===3?!!(s==="C"&&g.hush&&g.hush.k&&g.k<=g.hush.until):s==="C";

/* ---------- what can be seen from a spot: pictures laid over the empty place, and the numbers the painter needs ---------- */
export function sights(g,s){const o={lay:[],shake:0,fog:0,lamp:{W:0,E:0,S:0,C:0}},side=s==="W"||s==="E"?"W":s,Z="D"+g.ch+side;
  for(const t of g.acts){const a=g.k-t.k0,out=t.st==="out",b=out?g.k-t.k1:0;if(!out)o.lamp[t.side]=1;if(t.side!==s)continue;const near=Math.min(1,a/(t.due-t.k0)),q=(n,al=1)=>o.lay.push({n:Z+"_"+t.id+n,a:out?Math.max(0,al*(1-b/14)):al});
    if(t.id==="silas")q(near<.34?1:near<.72?2:3);
    else if(t.id==="elizabeth")q(near<.4?1:near<.75?2:3);
    else if(t.id==="brass"){q(near<.5?1:2);o.shake=out?0:near*.6}
    else if(t.id==="diver")q(t.b<3?1:2);
    else if(t.id==="nbrass"){q(near<.5?1:2);o.shake=out?0:t.ok?.3:1}
    else if(t.id==="npearl")q(near<.45?1:2);
    else if(t.id==="ndiver"){q(1,Math.min(1,a/25));o.fog=out?-1:Math.min(1,a/55)}
    else if(t.id==="nmorrow"){q(t.b<2?1:2);o.bend=out?Math.max(0,1-b/14):t.b}
    else if(t.id==="nsilas")q(t.lit?2:1);
    else if(t.id==="npatch")q(Math.max(1,t.b));
    else if(t.id==="nelizabeth")q(near<.45?1:2);
    else if(t.id==="nspindle")q(near<.4?1:near<.72?2:3);
    else if(t.id==="nknell")q(Math.max(1,t.b))}
  if(g.ch===3){if(s==="C"&&hushHere(g,"C"))o.lay.push({n:"D3C_hush1",a:1});if(s!=="S"&&s!=="C"){o.cross=g.w.rev>g.k;o.lev=g.w.lev[s]}if(s==="C"){o.cross=g.w.rev>g.k;o.lev2=[g.w.lev.W,g.w.lev.E]}}
  else if(s==="C")o.lay.unshift({n:"D4C_hush"+Math.min(3,g.hush.d),a:1});
  return o}
/* every picture a night may need */
export function pictures(ch,night){const L=[];if(ch===3){for(const s of"CWS")L.push("D3"+s);L.push("H_walls","H_ground","H_w0","H_w1","H_w2","D3W_pump","D3W_cover","D3W_cross","D3W_high","D3S_bar","D3C_hush1");for(const i of[1,2,3])L.push("D3W_silas"+i,"D3C_elizabeth"+i);for(const i of[1,2])L.push("D3S_brass"+i,"D3W_diver"+i)}
  else{for(const s of"CWS")L.push("D4"+s);L.push("D4W_latch","D4S_cloth","D4C_lid");for(let i=0;i<4;i++)L.push("D4C_hush"+i);const F={nbrass:["W",2],npearl:["W",2],npatch:["S",3],ndiver:["W",1],nspindle:["C",3],nmorrow:["W",2],nknell:["C",3],nsilas:["W",2],nelizabeth:["S",2]};for(const id of CAST4.slice(0,night))for(let i=1;i<=F[id][1];i++)L.push("D4"+F[id][0]+"_"+id+i)}return L}
/* for tests and the debug menu */
export function force(g,id,side){g.acts=[];return come(g,id,side||RULE[id].side||"W",RULE[id].due||100)}
