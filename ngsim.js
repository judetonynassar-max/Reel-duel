/* THE NIGHT GUARD · the rules (v2, from the room atlas). No screen, no sound: one plain object in, fixed ticks of 0.1 s, everything seeded,
   so a shift can be replayed, tested, and handed whole to another phone. Times inside are whole ticks. */
export const RULES=2,TPS=10,DT=1/TPS,DUR=540;
export const ROOMS={"01":["Performance Pavilion",50,25],"02":["Arcade Gallery",17,35],"03":["Carousel",83,35],"04":["Prize Booth",17,55],"05":["Birthday Banquet",83,55],"06":["Workshop",17,78],"07":["Western Corridor",17,96],"08":["Eastern Corridor",83,96],"09":["Basement",50,70],"10":["Aquarium",100,10],"11":["Maintenance",34,86],"12":["Rear Gallery",50,86],"13":["Electrical Room",66,78],"14":["Seaside Entrance",50,10]};
export const LINKS=["01-02","02-04","04-07","07-W","01-03","03-05","05-08","08-E","14-10","10-09","09-06","06-11","11-12","12-R","14-01","10-05","06-04","09-13","13-11"].map(s=>s.split("-"));
export const ROUTES={brass:{W:["01","02","04","07"],E:["01","03","05","08"]},pearl:{W:["03","01","02","04","07"],E:["03","05","08"]},patch:{R:["06","11","12"]},diver:{W:["10","09","06","04","07"],E:["10","05","08"]}};
export const IDS=["brass","pearl","patch","diver"];
export const NAMES={brass:"Captain Brass",pearl:"Pearl",patch:"Patch",diver:"The Diver"};
export const HOME={brass:"01",pearl:"03",patch:"06",diver:"10"};
export const NIGHTS=[["Orientation",[2,1,0,0]],["Maintenance Required",[4,3,2,0]],["Below the Surface",[6,5,4,3]],["System Failure",[9,8,7,6]],["Closing Night",[12,12,10,10]],["Overtime",[16,16,15,15]]];
export const DRAIN={base:.09,monitor:.07,gate:.22,lamp:.12,rear:.18,repair:.25};
export const WARN=40,CLOSE=4,OPEN=3,HOLD=50,RESET=80,GRACE=60;
const up=s=>Math.ceil(s*TPS-1e-9);

export function newGame(c={}){
  const night=Math.max(1,Math.min(6,c.night||1)),ag=(c.ag||NIGHTS[night-1][1]).map(a=>Math.max(0,Math.min(20,a|0)));
  const g={v:RULES,night,seed:(c.seed>>>0)||1,rs:(c.seed>>>0)||1,k:0,end:up(c.dur||DUR),unlimited:!!c.unlimited,off:c.off||[],noise:!!c.noise,dark:!!c.dark,custom:!!c.custom,
    power:100,used:{},dead:0,monitor:false,cam:"01",want:{W:0,E:0},bar:{W:0,E:0},shutAt:{W:0,E:0},lampW:false,lampE:false,lampLog:[],rear:0,reset:0,repair:"",fix:0,fault:{},chewed:-1e9,seq:[],load:[],nextFault:up(70),
    warnAt:-1e9,first:0,closures:0,blocked:0,closest:null,cue:null,trail:null,th:{},ev:[],n:0,log:[],result:null};
  IDS.forEach((id,i)=>{let a=ag[i];if(c.random)a=Math.round(rnd(g)*a);g.th[id]={id,ag:a,state:"dormant",node:HOME[id],route:"",at:0,wake:up((night===1&&!g.custom?45:12)+rnd(g)*10+i*3),due:0,burst:0,q:0}});
  return g}
export function rnd(g){let x=g.rs|0||1;x^=x<<13;x^=x>>>17;x^=x<<5;g.rs=x>>>0;return g.rs/4294967296}
function emit(g,k,o){g.ev.push({n:++g.n,k,...o});if(g.ev.length>16)g.ev.shift()}
export const secs=g=>g.k/TPS;
export const hourOf=g=>Math.min(6,Math.floor(g.k*6/g.end));
export const clockText=g=>(hourOf(g)||12)+" AM";
/* what each thing costs right now. A barrier costs from the moment it starts to close */
export function costs(g){if(g.dead)return{};const o={base:DRAIN.base};if(g.monitor)o.monitor=DRAIN.monitor;if(g.want.W||g.bar.W)o.west=DRAIN.gate;if(g.want.E||g.bar.E)o.east=DRAIN.gate;if(g.lampW)o.lampW=DRAIN.lamp;if(g.lampE)o.lampE=DRAIN.lamp;if(g.rear)o.rear=DRAIN.rear;if(g.repair)o.repair=DRAIN.repair;return o}
export const drain=g=>Object.values(costs(g)).reduce((a,b)=>a+b,0);
export const shut=(g,s)=>s==="R"?g.rear>0:g.bar[s]>=CLOSE;

export function act(g,a,v){
  if(g.result)return false;
  if(a==="cam"){if(!ROOMS[v]||g.off.includes(v))return false;if(v===g.cam)return true;g.cam=v;stopFix(g);emit(g,"switch");if(g.monitor)seen(g);return true}
  if(a==="monitor"){if(g.dead)return false;v=!!v;if(v===g.monitor)return true;g.monitor=v;if(v){g.lampW=g.lampE=false;seen(g)}else stopFix(g);emit(g,"monitor",{up:v});return true}
  if(a==="repair"){if(!v){stopFix(g);return true}if(g.dead||!g.monitor||!g.fault[g.cam])return false;if(!g.repair){g.repair=g.cam;g.fix=0}return true}
  if(g.dead)return false;
  if(a==="west"||a==="east"){const s=a==="west"?"W":"E",n=v?1:0;if(g.want[s]!==n){g.want[s]=n;if(n)g.closures++;emit(g,"relay",{side:s,down:!!n})}return true}
  if(a==="lampW"||a==="lampE"){v=!!v;if(g[a]!==v){g[a]=v;emit(g,"lamp",{side:a[4],on:v})}return true}
  if(a==="rear"){if(g.rear||g.reset){emit(g,"refuse");return false}g.rear=HOLD;emit(g,"blind",{down:true});return true}
  return false}
function stopFix(g){g.repair="";g.fix=0}
function seen(g){g.seq.push(g.cam);if(g.seq.length>6)g.seq.shift()}
/* the same three cameras, twice in a row */
export const repeated=g=>{const s=g.seq;return s.length===6&&new Set(s.slice(0,3)).size>1&&s[0]===s[3]&&s[1]===s[4]&&s[2]===s[5]};
const lampUse=(g,s)=>g.lampLog.reduce((n,x)=>n+(x===s||x==="B"?1:0),0);
const avgLoad=g=>g.load.length?g.load.reduce((a,b)=>a+b,0)/g.load.length:0;
const interval=t=>up(Math.max(4,13-.4*t.ag));
function bonus(g,t){if(t.id==="brass")return avgLoad(g)>.28?.15:0;if(t.id==="pearl")return Math.max(lampUse(g,"W"),lampUse(g,"E"))>=30?.15:0;if(t.id==="diver")return repeated(g)?.15:0;return 0}
const inRoom=(g,r,me)=>IDS.filter(i=>i!==me&&g.th[i].ag&&g.th[i].node===r).length;
const BEYOND={"04":"07","05":"08"};
const SIDE={"07":"W","08":"E","12":"R"};
function go(g,t,node,why){g.log.push([g.k,t.id,t.node,node,why]);if(g.log.length>60)g.log.shift();t.node=node}
function pickRoute(g,t){const r=Object.keys(ROUTES[t.id]);if(r.length===1)return r[0];if(t.id==="pearl"){const w=lampUse(g,"W"),e=lampUse(g,"E");if(Math.max(w,e)>=30&&w!==e)return rnd(g)<.85?(w>e?"W":"E"):(w>e?"E":"W")}return rnd(g)<.5?"W":"E"}
/* one legal step. Two creatures fit in a room, one in front of an entrance */
function advance(g,t){const path=ROUTES[t.id][t.route],i=path.indexOf(t.node),n=path[i+1];if(!n)return false;/* room 04 and 05 keep a place free for whoever must come back from the entrance behind them */if(inRoom(g,n,t.id)+(BEYOND[n]?inRoom(g,BEYOND[n],t.id):0)>=(SIDE[n]?1:2)){t.state="waiting";return false}
  const from=t.node;go(g,t,n,"advance");t.state=SIDE[n]?"waiting":"moving";emit(g,t.id==="diver"?"bubbles":"move",{who:t.id,node:n,from});if(t.id==="diver")g.trail={r:from,until:g.k+30};
  if(t.id==="patch"&&n==="11"&&g.k-g.chewed>=350){const all=Object.keys(ROOMS).filter(r=>!g.fault[r]&&r!=="12"&&!g.off.includes(r)),r=g.monitor&&rnd(g)<.5&&all.includes(g.cam)?g.cam:all[rnd(g)*all.length|0];if(r){g.chewed=g.k;breakIt(g,r,"CABLE CHEWED",80)}}
  return true}
function breakIt(g,r,why,ticks){g.fault[r]={why,until:ticks?g.k+ticks:0};emit(g,"fault",{node:r,why})}
/* may this one start its warning now? */
function mayWarn(g,t){const gap=g.night===1&&!g.custom?200:60;if(g.k-g.warnAt<gap)return false;if(t.route==="R"&&(g.rear||g.reset))return false;if(g.dead&&g.k-g.dead<GRACE)return false;return true}
function warn(g,t){t.state="approaching";t.cueAt=g.k;t.due=g.k+WARN;g.warnAt=g.k;g.first=g.first||g.k;g.cue={who:t.id,side:t.route,k:g.k};emit(g,"warn",{who:t.id,side:t.route})}

function think(g,t){
  if(!t.ag)return;
  if(t.state==="dormant"){if(g.k<t.wake)return;t.state="observing";t.at=g.k+interval(t);return}
  if(t.state==="approaching"){if(g.k<t.due)return;
    const ok=shut(g,t.route);g.log.push([g.k,t.id,t.node,ok?"blocked":"breach","impact"]);
    if(ok){g.blocked++;const m=t.route==="R"?g.rear:g.k-g.shutAt[t.route];if(!g.closest||m<g.closest.m)g.closest={who:t.id,side:t.route,m};emit(g,"clank",{who:t.id,side:t.route});t.state="retreating";t.at=g.k+15;emit(g,"retreat",{who:t.id,side:t.route})}
    else{t.state="attacking";t.node="00";g.result={win:false,who:t.id,side:t.route,k:g.k,cueK:t.cueAt,state:t.route==="R"?(g.reset?"resetting":"open"):g.dead?"no power":g.bar[t.route]?"half closed":"open"};emit(g,"attack",{who:t.id,side:t.route})}
    return}
  if(g.k<t.at)return;
  if(t.state==="retreating"||t.state==="returning"){const p=ROUTES[t.id][t.route],i=p.indexOf(t.node);if(i>0){if(inRoom(g,p[i-1],t.id)>=2){t.at=g.k+5;return}go(g,t,p[i-1],"retreat");t.state="returning";t.at=g.k+15;emit(g,"move",{who:t.id,node:t.node})}else{t.state="dormant";t.route="";t.wake=g.k+up(Math.max(4,20-.8*t.ag)+rnd(g)*6)}return}
  /* a burst crosses one node every 0.8 s and never skips one */
  if(t.burst>0){t.burst--;if(SIDE[t.node]||!advance(g,t))t.burst=0;t.at=g.k+(t.burst?8:interval(t));return}
  /* in front of an entrance: whoever has waited longest goes first */
  if(SIDE[t.node]){if(!t.q)t.q=g.k;if(mayWarn(g,t)&&IDS.every(i=>{const o=g.th[i];return o===t||!o.q||o.q>=t.q||!mayWarn(g,o)})){t.q=0;warn(g,t)}return}
  t.at=g.k+interval(t);
  /* the first night promises a visitor within two minutes */
  const hurry=g.night===1&&!g.custom&&!g.first&&t.id==="brass"&&g.k>600;if(hurry)t.at=g.k+40;
  if(t.state==="preparing"){if(!advance(g,t))t.at=g.k+10;return}
  if(!hurry&&rnd(g)>=Math.min(.85,.2+.025*t.ag+bonus(g,t)))return;
  if(!t.route){t.route=pickRoute(g,t);t.state="preparing";t.at=g.k+15;emit(g,"stir",{who:t.id,side:t.route,node:t.node});return}
  if(t.id==="diver"&&repeated(g)){g.seq=[];t.burst=1;emit(g,"burst",{who:t.id});advance(g,t);t.at=g.k+8;return}
  advance(g,t)}

export function step(g){
  if(g.result)return g;
  g.k++;
  /* sunrise comes before everything that was due in the same tick */
  if(g.k>=g.end){g.result={win:true,k:g.k,power:g.power};emit(g,"dawn");return g}
  const c=costs(g);let d=0;for(const q in c){d+=c[q];g.used[q]=(g.used[q]||0)+c[q]*DT}
  g.load.push(d);if(g.load.length>100)g.load.shift();
  g.lampLog.push(g.lampW&&g.lampE?"B":g.lampW?"W":g.lampE?"E":"");if(g.lampLog.length>80)g.lampLog.shift();
  if(!g.unlimited&&!g.dead){g.power=Math.max(0,g.power-d*DT);if(g.power<=1e-9)blackout(g)}
  for(const s of["W","E"]){const to=g.want[s]?CLOSE:0;if(g.bar[s]<to){g.bar[s]=Math.min(CLOSE,g.bar[s]+1);if(g.bar[s]===CLOSE){g.shutAt[s]=g.k;emit(g,"stop",{side:s})}}else if(g.bar[s]>to){g.bar[s]-=CLOSE/OPEN;if(g.bar[s]<.01)g.bar[s]=0}}
  if(g.repair){g.fix++;if(g.fix>=20){const r=g.repair;delete g.fault[r];stopFix(g);emit(g,"repaired",{node:r})}}
  for(const r in g.fault)if(g.fault[r].until&&g.k>=g.fault[r].until){if(g.repair===r)stopFix(g);delete g.fault[r];emit(g,"back",{node:r})}
  if((g.night>=4&&!g.custom||g.noise)&&!g.dead&&g.k>=g.nextFault){g.nextFault=g.k+up(35+rnd(g)*30);const k=Object.keys(ROOMS).filter(r=>!g.fault[r]);if(Object.keys(g.fault).length<3)breakIt(g,k[rnd(g)*k.length|0],"SALT IN JUNCTION",0)}
  for(const id of IDS){if(g.result)break;think(g,g.th[id])}
  /* impact first, then the blind lets go */
  if(g.rear){g.rear--;if(!g.rear){g.reset=RESET;emit(g,"blind",{down:false})}}else if(g.reset){g.reset--;if(!g.reset)emit(g,"ready")}
  return g}
function blackout(g){g.power=0;g.dead=g.k;g.monitor=g.lampW=g.lampE=false;g.want.W=g.want.E=0;if(g.rear){g.rear=0;g.reset=RESET}stopFix(g);for(const id of IDS){const t=g.th[id];if(t.state==="approaching")t.due=g.k+GRACE+WARN}emit(g,"blackout")}
/* for tests and the debug menu */
export function force(g,id,route,node){const t=g.th[id];t.ag=t.ag||10;t.route=route;t.node=node||ROUTES[id][route].at(-1);t.state="waiting";t.at=0;t.q=0;t.burst=0}
