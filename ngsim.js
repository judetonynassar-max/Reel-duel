/* THE NIGHT GUARD · the rules. No screen, no sound: one plain object in, fixed steps of 0.1 s, everything seeded, so a shift can be replayed, tested and handed to another phone whole. */
export const ROOMS={"01":["Performance Pavilion",170,30],"02":["Arcade Gallery",110,55],"03":["Carousel",230,55],"04":["Prize Booth",80,90],"05":["Birthday Banquet",260,90],"06":["Workshop",110,160],"07":["Western Corridor",60,130],"08":["Eastern Corridor",280,130],"09":["Basement",185,160],"10":["Aquarium",245,160],"11":["Maintenance Passage",90,195],"12":["Rear Gallery",140,210],"13":["Electrical Room",185,198],"14":["Seaside Entrance",295,35]};
export const LINKS=["01-02","02-04","04-07","07-W","01-03","03-05","05-08","08-E","14-10","10-09","09-06","06-11","11-12","12-R","14-01","10-05","06-04","09-13","13-11"].map(s=>s.split("-"));
export const NAMES={brass:"Captain Brass",pearl:"Pearl",patch:"Patch",diver:"The Diver"};
export const IDS=["brass","pearl","patch","diver"];
export const HOME={brass:"01",pearl:"04",patch:"06",diver:"10"};
export const NIGHTS=[["Orientation",[2,1,0,0]],["Maintenance Required",[4,3,2,0]],["Below the Surface",[6,5,4,3]],["System Failure",[9,8,7,6]],["Closing Night",[12,12,10,10]],["Overtime",[16,16,15,15]]];
export const DRAIN={base:.09,monitor:.07,west:.22,east:.22,lampW:.12,lampE:.12,rear:.18,repair:.25};
export const DT=.1,DUR=540;
const ROUTES={brass:{W:["01","02","04","07","W"],E:["01","03","05","08","E"]},pearl:{W:["04","07","W"],E:["04","02","01","03","05","08","E"]},patch:{R:["06","11","12","R"]},diver:{W:["10","14","01","02","07","W"],E:["10","05","08","E"]}};
/* the Diver's western route uses 02 → 04 → 07, as the chart is drawn */
ROUTES.diver.W=["10","14","01","02","04","07","W"];

export function newGame(cfg={}){
  const night=cfg.night||1,ag=cfg.ag||NIGHTS[Math.min(6,night)-1][1];
  const g={night,seed:(cfg.seed>>>0)||1,rs:0,t:0,dur:cfg.dur||DUR,unlimited:!!cfg.unlimited,off:cfg.off||[],noise:!!cfg.noise,dark:!!cfg.dark,custom:!!cfg.custom,
    power:100,dead:0,monitor:false,cam:"01",west:false,east:false,lampW:false,lampE:false,lampT:{W:0,E:0},rear:0,rearReset:0,repair:null,repairT:0,faults:{},views:[],heat:{W:0,E:0},load:[],lastCommit:-9,faultAt:60,
    th:{},ev:[],n:0,result:null,closest:null,blocked:0};
  g.rs=g.seed;
  IDS.forEach((id,i)=>{let a=ag[i]|0;if(cfg.random)a=Math.round(rnd(g)*a);g.th[id]={id,ag:a,state:"dormant",node:HOME[id],side:null,cool:(id==="diver"?40:id==="patch"?30:18)+rnd(g)*12,deadline:0,cue:0,cycle:0}});
  return g}
export function rnd(g){let x=g.rs||1;x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;g.rs=x>>>0;return g.rs/4294967296}
const emit=(g,k,o={})=>{g.ev.push({n:++g.n,t:g.t,k,...o});if(g.ev.length>24)g.ev.shift()};
export const hourOf=g=>Math.min(6,Math.floor(g.t/(g.dur/6)));
export const clockText=g=>{const h=hourOf(g);return(h===0?12:h)+" AM"};
export function drain(g){if(g.dead)return 0;let d=DRAIN.base;for(const k of ["monitor","west","east","lampW","lampE"])if(g[k])d+=DRAIN[k];if(g.rear>0)d+=DRAIN.rear;if(g.repair)d+=DRAIN.repair;return d}
export const gauge=g=>Math.min(5,1+[g.monitor,g.west,g.east,g.lampW||g.lampE,g.rear>0,!!g.repair].filter(Boolean).length);

/* what a person does. Returns false when the booth refuses */
export function act(g,a,v){
  if(g.result)return false;
  if(a==="cam"){if(!ROOMS[v]||g.off.includes(v))return false;if(g.cam!==v){g.cam=v;g.repair=null;g.repairT=0;emit(g,"switch");if(g.monitor)view(g,v)}return true}
  if(a==="monitor"){if(g.dead)return false;g.monitor=!!v;if(g.monitor){g.lampW=g.lampE=false;view(g,g.cam)}else{g.repair=null;g.repairT=0}emit(g,"monitor",{up:g.monitor});return true}
  if(a==="repair"){if(!v){g.repair=null;g.repairT=0;return true}if(g.dead||!g.faults[g.cam])return false;g.repair=g.cam;return true}
  if(g.dead)return false;
  if(a==="west"||a==="east"){g[a]=!!v;emit(g,"gate",{side:a[0].toUpperCase(),down:g[a]});return true}
  if(a==="lampW"||a==="lampE"){const s=a[4];if(!!v===g[a])return true;g[a]=!!v;if(v)g.lampT[s]=0;emit(g,"lamp",{side:s,on:!!v});return true}
  if(a==="rear"){if(g.rear>0||g.rearReset>0){emit(g,"refuse");return false}g.rear=5;g.rearReset=13;emit(g,"blind",{down:true});return true}
  return false}
function view(g,v){g.views.push(v);if(g.views.length>8)g.views.shift()}
/* the same round of cameras again and again draws the Diver */
export function repetition(v){if(v.length<6)return 0;for(const n of [2,3]){const a=v.slice(-n).join(),b=v.slice(-2*n,-n).join();if(a===b)return 1}return 0}

const warnFor=(g,t)=>Math.max(3,4.6-t.ag*.08);
function commit(g,t,side){
  if(g.t-g.lastCommit<1.6)return false;
  if(t.id==="patch"&&(g.rear>0||g.rearReset>0))return false;
  if(g.dead&&g.t-g.dead<15)return false;
  const other=IDS.map(i=>g.th[i]).filter(o=>o!==t&&o.state==="approaching");if(other.length>1)return false;
  t.state="approaching";t.side=side;t.node=side;t.cue=g.t;t.deadline=g.t+warnFor(g,t);g.lastCommit=g.t;emit(g,"warn",{who:t.id,side});return true}
function goHome(g,t){t.state="retreating";t.node=HOME[t.id];t.side=null;t.cool=Math.max(5,26-t.ag)+rnd(g)*8;emit(g,"retreat",{who:t.id})}
const interval=t=>Math.max(3.2,10-t.ag*.33);
function chance(g,t){let p=.22+t.ag/30;
  if(t.id==="brass"){const l=g.load.length?g.load.reduce((a,b)=>a+b,0)/g.load.length:DRAIN.base;p*=.45+Math.min(1.6,(l-DRAIN.base)/.22)}
  if(t.id==="pearl")p*=.6+Math.min(1.5,Math.max(g.heat.W,g.heat.E)/3);
  if(t.id==="diver")p*=repetition(g.views)?1.7:.7;
  return Math.min(.95,p)}
function think(g,t){
  if(!t.ag)return;
  if(t.state==="approaching"){
    const shut=t.side==="R"?g.rear>0:t.side==="W"?g.west:g.east;
    if(g.t>=t.deadline-1e-9){
      if(shut){g.blocked++;const margin=t.side==="R"?g.rear:warnFor(g,t);if(g.closest===null||margin<g.closest.m)g.closest={who:t.id,side:t.side,m:margin};emit(g,"clank",{who:t.id,side:t.side});goHome(g,t)}
      else{t.state="attacking";g.result={win:false,who:t.id,side:t.side,missed:MISSED[t.id](t.side)};emit(g,"attack",{who:t.id,side:t.side})}}
    return}
  if(t.cool>0){t.cool-=DT;if(t.cool<=0){t.cool=0;if(t.state==="dormant"||t.state==="retreating"||t.state==="returning"){t.state="observing";t.cycle=rnd(g)*interval(t)}}return}
  t.cycle+=DT;if(t.cycle<interval(t))return;t.cycle=rnd(g)*1.5;
  if(rnd(g)>chance(g,t))return;
  if(!t.side){
    t.side=t.id==="patch"?"R":t.id==="pearl"?(g.heat.W===g.heat.E?(rnd(g)<.5?"W":"E"):g.heat.W>g.heat.E?"W":"E"):(rnd(g)<.5?"W":"E");
    t.state="preparing";emit(g,"stir",{who:t.id,side:t.side,node:t.node});return}
  const path=ROUTES[t.id][t.side];let i=path.indexOf(t.node);if(i<0)i=0;
  /* one clank too early is allowed: Brass turns back when the booth goes quiet */
  if(t.id==="brass"&&i>0&&g.load.length&&Math.max(...g.load.slice(-100))<=DRAIN.base+.001&&rnd(g)<.3){t.node=path[i-1];t.state="returning";emit(g,"move",{who:t.id,node:t.node});return}
  const step=t.id==="diver"&&repetition(g.views)?2:1;let j=Math.min(path.length-2,i+step);
  if(i>=path.length-2){t.state="waiting";if(!commit(g,t,t.side))t.cycle=interval(t)-1;return}
  if(t.id==="diver")g.bub=t.node;t.node=path[j];t.state="moving";emit(g,t.id==="diver"?"bubbles":"move",{who:t.id,node:t.node,side:t.side});
  if(t.id==="patch"&&!g.faults[t.node]&&rnd(g)<.5+t.ag/60){g.faults[t.node]="Feed cable chewed";emit(g,"fault",{node:t.node})}}
export const MISSED={brass:s=>"Dragging metal on the "+(s==="W"?"west":"east")+" side. The barrier had to be shut until the clank.",pearl:s=>"The ceramic click from the "+(s==="W"?"west":"east")+". Shut that side when you hear it.",patch:()=>"Tokens rattling behind you. The rear blind had to be locked as they came.",diver:s=>"Heavy breathing from the "+(s==="W"?"west":"east")+". Lower the monitor and shut that side."};

export function step(g){
  if(g.result)return g;
  g.t=Math.round((g.t+DT)*10)/10;
  /* six o'clock comes before anything that was due at the same instant */
  if(g.t>=g.dur-1e-9){g.result={win:true,power:Math.max(0,g.power)};emit(g,"dawn");return g}
  const d=drain(g);g.load.push(d);if(g.load.length>100)g.load.shift();
  if(!g.unlimited&&!g.dead){g.power-=d*DT;if(g.power<=0){g.power=0;g.dead=g.t;g.monitor=g.west=g.east=g.lampW=g.lampE=false;g.rear=0;g.repair=null;for(const id of IDS){const t=g.th[id];if(t.state==="approaching")t.deadline=Math.max(t.deadline,g.t+8)}emit(g,"blackout")}}
  if(g.rear>0){g.rear=Math.max(0,g.rear-DT);if(!g.rear)emit(g,"blind",{down:false})}
  if(g.rearReset>0)g.rearReset=Math.max(0,g.rearReset-DT);
  for(const s of ["W","E"]){if(g["lamp"+s]){g.lampT[s]+=DT;if(g.lampT[s]>.9)g.heat[s]=Math.min(8,g.heat[s]+DT)}else g.heat[s]=Math.max(0,g.heat[s]-DT*.06)}
  if(g.repair){g.repairT+=DT;if(g.repairT>=2){delete g.faults[g.repair];emit(g,"repaired",{node:g.repair});g.repair=null;g.repairT=0}}
  if(g.night>=4&&!g.custom||g.noise){g.faultAt-=DT;if(g.faultAt<=0){g.faultAt=35+rnd(g)*30;const k=Object.keys(ROOMS),r=k[rnd(g)*k.length|0];if(!g.faults[r]){g.faults[r]="Salt in the junction box";emit(g,"fault",{node:r})}}}
  for(const id of IDS){if(g.result)break;think(g,g.th[id])}
  return g}
