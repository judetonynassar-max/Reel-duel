/* THE NIGHT GUARD · the rules (v3: lobby on camera 14, inspection glass, no reports). No screen, no sound: one plain object in, fixed ticks
   of 0.1 s, everything seeded, so a shift can be replayed, tested, and handed whole to another phone. Times inside are whole ticks. */
import * as D from "./ngdeep.js?v=11";
export const RULES=8,TPS=10,DT=1/TPS,DUR=540;
export const ROOMS={"01":["Performance Pavilion",50,27],"02":["Arcade Gallery",17,37],"03":["Carousel",83,37],"04":["Prize Booth",17,56],"05":["Birthday Banquet",83,56],"06":["Workshop",17,77],"07":["Western Corridor",17,96],"08":["Eastern Corridor",83,96],"09":["Basement",50,70],"10":["Aquarium",100,20],"11":["Maintenance",34,85],"12":["Rear Gallery",50,89],"13":["Electrical Room",67,80],"14":["Seaside Entrance",50,4],"15":["Sorting Gantry",50,47]};
export const LINKS=["01-02","02-04","04-07","07-W","01-03","03-05","05-08","08-E","14-03","14-10","10-09","09-06","06-11","11-12","12-R","14-01","10-05","06-04","09-13","13-11"].map(s=>s.split("-"));
export const ROUTES={brass:{W:["01","02","04","07"],E:["01","03","05","08"]},pearl:{E:["14","03","05","08"],W:["14","03","05","10","09","06","04","07"]},patch:{R:["14","10","09","06","11","12"]},diver:{E:["14","10","05","08"],W:["14","10","09","06","04","07"]}};
/* chapter 2: three toys that come down the belt. They walk no corridor of their own; a missed one turns up at a gate or at the hatch */
export const TOYS=["spindle","morrow","knell"];
export const camsOf=g=>Object.keys(ROOMS).filter(r=>r!=="15"||g&&g.ch===2);
export const IDS=["brass","pearl","patch","diver"];
export const NAMES={brass:"Captain Brass",pearl:"Pearl",patch:"Patch",diver:"The Diver",spindle:"Spindle",morrow:"Morrow",knell:"Knell",silas:"Silas Brass",elizabeth:"Elizabeth Brass",water:"The water",nbrass:"Brass, the Hull",npearl:"Pearl, the Long Bride",npatch:"Patch, the Collector",ndiver:"The Diver, Low Tide",nspindle:"Spindle, the Rafter",nmorrow:"Morrow, the Hollow Bear",nknell:"Knell, the Cradle",nsilas:"Silas, the Anchor",nelizabeth:"Elizabeth, the Widow",hush:"Master Hush",static:"Mrs. Static",coat:"The Coat",lodger:"The Lodger",neigh:"The Neighbour"};
export const HOME={brass:"01",pearl:"14",patch:"14",diver:"14"};
export const NIGHTS=[["Orientation",[2,1,0,0]],["Maintenance Required",[4,3,2,0]],["Below the Surface",[6,5,4,3]],["System Failure",[9,8,7,6]],["Closing Night",[12,12,10,10]],["Overtime",[16,16,15,15]]];
const all4=n=>[n,n,n,n];
export const NIGHTS2=[["Loose Thread",all4(3)],["Something Heavy",all4(4)],["The Third Finger",all4(5)],["Crossed Orders",all4(6)],["Paper Rain",all4(8)],["Last Collection",all4(10)],["No Returns",all4(12)]];
export const nightsOf=c=>c===6?D.NIGHTS6:c===5?D.NIGHTS5:c===4?D.NIGHTS4:c===3?D.NIGHTS3:c===2?NIGHTS2:NIGHTS;
/* every chapter: the first night 5 minutes, the second 5 and a half, all others 6. The rules were first written for nights of 9 and 8 minutes, so a
   shorter night brings its visits closer together (g.z) and every switch costs a little more (g.dr) */
export const durOf=n=>[300,330,360][Math.min(2,Math.max(0,n-1))],OLD=[540,480];
/* least seconds between two arrivals on the belt */
export const EVERY=[70,60,55,48,42,36,30];
/* the whole campaign. Only chapters that are built can be entered */
export const CHAPTERS=[["The Night Guard",6],["The Toy Exchange",7],["The Brass Estate",5],["The Silent Circus",10],["The Way Out",3],["Home",5]],BUILT=6;
export const nextNight=(c,n)=>n<CHAPTERS[c-1][1]?[c,n+1]:c<CHAPTERS.length?[c+1,1]:null;
export const CIRCUITS={A:["01","02","04","07"],B:["03","05","08"],C:["06","09","11","12"],D:["10","13","14"]};
export const DRAIN={base:.09,monitor:.07,gate:.22,lamp:.12,rear:.18,repair:.25};
export const WARN=40,CLOSE=4,OPEN=3,HOLD=50,RESET=80,GRACE=60,ROLL=80,STILL=150,APART=60,REST=120,LEAVE=12,HEAD=6,PREP=14,SLACK=5;
export const SIDE={"07":"W","08":"E","12":"R"};
const ZED=[[.7,.7,.75,.75,.78,.8],[.72,.75,.78,.8,.82,.85,.88]];
const up=s=>Math.ceil(s*TPS-1e-9);
/* the written beats of each night: chances, never orders. [from hour, to hour, who, least chance per roll, side] */
const BEATS={1:[[1,4,"brass",.55],[3.6,5.5,"pearl",.6]],2:[[0,2.5,"patch",.6],[2.5,4,"patch",.45],[3.8,5.5,"pearl",.4]],3:[[.17,1.5,"diver",.55],[2,5,"diver",.35]]};
/* one honest circuit fault, in this window of seconds */
const FAULT={4:[182,235],6:[272,325]};

export function newGame(c={}){if(c.ch>2)return D.newGame(c,RULES);
  const ch=c.ch===2?2:1,NN=nightsOf(ch),night=Math.max(1,Math.min(NN.length,c.night||1)),ag=(c.ag||NN[night-1][1]).map(a=>Math.max(0,Math.min(20,a|0)));
  const g={v:RULES,ch,night,seed:(c.seed>>>0)||1,rs:(c.seed>>>0)||1,k:0,end:up(c.dur||durOf(night)),unlimited:!!c.unlimited,off:c.off||[],noise:!!c.noise,dark:!!c.dark,custom:!!c.custom,duo:!!c.duo,
    power:100,used:{},dead:0,monitor:!!c.duo,cam:"14",want:{W:0,E:0},bar:{W:0,E:0},shutAt:{W:0,E:0},lampW:false,lampE:false,held:{W:0,E:0},long:[],rear:0,reset:0,repair:"",fix:0,fault:{},freeze:null,froze:-1e9,seq:[],loops:0,load:[],nextFault:0,
    left:-1e9,warnAt:-1e9,first:0,closures:0,blocked:0,closest:null,wet:{W:0,E:0},coin:0,th:{},ev:[],n:0,log:[],result:null};
  g.z=c.dur||c.custom?1:ZED[ch-1][night-1];g.dr=c.dur||c.custom?1:+(1+(OLD[ch-1]*TPS/g.end-1)*.85).toFixed(3);
  const f=ch===1&&FAULT[night];g.nextFault=g.custom?(g.noise?up(40+rnd(g)*40):1e9):f?up((f[0]+rnd(g)*(f[1]-f[0]))*(g.end/up(DUR))):1e9;if(ch===1&&night===5&&!g.custom)g.coin=up(g.end/TPS*(5/6)+8+rnd(g)*20);
  IDS.forEach((id,i)=>{let a=ag[i];if(c.random)a=Math.round(rnd(g)*a);/* every actor rolls on a beat of its own */g.th[id]={id,ag:a,state:"still",node:HOME[id],route:"",on:"",mv:null,roll:STILL+Math.round(rnd(g)*(ROLL-20))+i*5,rest:0,cueAt:0,due:0,clear:0,q:0,seen:0}});
  if(ch===2){for(const id of TOYS)g.th[id]={id,ag:1,toy:true,state:"off",node:"",route:"",on:"",mv:null,roll:0,rest:0,cueAt:0,due:0,clear:0,q:0,seen:0};
    g.belt={list:[],next:g.end>1500?330+Math.round(rnd(g)*120):160,sent:0,back:0,last:"",off:0,ret:0,reset:0,brake:false,held:0,cool:0,side:rnd(g)<.5?"W":"E"};g.rain=night===5;
    /* one circuit in each half of night 6 */if(night===6){const h=g.end/2;g.faults=[Math.round(h*(.3+rnd(g)*.45)),Math.round(h+h*(.15+rnd(g)*.5))];g.nextFault=g.faults.shift()}}
  /* somebody else is in the building. Some nights, for two or three seconds, far away, and he never does anything */
  g.hush=!g.custom&&rnd(g)<(night===1&&ch===1?.25:.45)?{at:Math.round(g.end*(.3+rnd(g)*.45)),k:0,r:"",until:0}:null;
  return g}
export const HAUNT=["02","04","09","10","13","14"];
function haunt(g){const h=g.hush;if(!h||h.until&&g.k>h.until||g.k<h.at||g.dead)return;if(h.k)return;if(all(g).some(i=>/app|held|leav/.test(g.th[i].state)))return;
  if(g.monitor){if(HAUNT.includes(g.cam)&&!g.fault[g.cam]&&!(g.freeze&&g.freeze.r===g.cam)&&!IDS.some(i=>g.th[i].node===g.cam&&g.cam!=="14"))h.r=g.cam;else return}else{if(g.k<h.at+250||g.rear||g.belt&&beltDue(g))return;h.r="R"}
  h.k=g.k;h.until=g.k+(h.r==="R"?16:24);emit(g,"hush")}
export const hushAt=(g,r)=>!!(g.hush&&g.hush.k&&g.k<=g.hush.until&&g.hush.r===r);
export function rnd(g){let x=g.rs|0||1;x^=x<<13;x^=x>>>17;x^=x<<5;g.rs=x>>>0;return g.rs/4294967296}
function emit(g,k,o){g.ev.push({n:++g.n,k,...o});if(g.ev.length>18)g.ev.shift()}
export const secs=g=>g.k/TPS;
export const hourOf=g=>Math.min(6,Math.floor(g.k*6/g.end));
export const clockText=g=>(hourOf(g)||12)+" AM";
/* the running time burnt into every tape */
export const stamp=(g,k=g.k)=>{const s=Math.floor(Math.min(1,k/g.end)*21600),h=Math.floor(s/3600)||12,p=n=>String(n).padStart(2,"0");return h+":"+p(Math.floor(s/60)%60)+":"+p(s%60)};
/* what each thing costs right now. A barrier costs from the moment it starts to close */
export function costs(g){if(g.deep)return{};if(g.dead)return{};const o={base:DRAIN.base};if(g.monitor)o.monitor=DRAIN.monitor;if(g.want.W||g.bar.W)o.west=DRAIN.gate;if(g.want.E||g.bar.E)o.east=DRAIN.gate;if(g.lampW)o.lampW=DRAIN.lamp;if(g.lampE)o.lampE=DRAIN.lamp;if(g.rear)o.rear=DRAIN.rear;if(g.repair)o.repair=DRAIN.repair;if(g.dr!==1)for(const q in o)o[q]*=g.dr;return o}
export const drain=g=>Object.values(costs(g)).reduce((a,b)=>a+b,0);
export const shut=(g,s)=>s==="R"?g.rear>0:g.bar[s]>=CLOSE;
/* THE occupancy. The strike, the glass and the mirror all read this one answer and nothing else */
const all=g=>g.ch===2?[...IDS,...TOYS]:IDS;
export const at=(g,s)=>all(g).map(i=>g.th[i]).find(t=>t.route===s&&(t.state==="approaching"||t.state==="held"||t.state==="leaving"))||null;

export function act(g,a,v,who=0){if(g.deep)return D.act(g,a,v,who);
  if(g.result)return false;
  if(a==="cam"){if(!ROOMS[v]||v==="15"&&g.ch!==2||g.off.includes(v))return false;if(v===g.cam)return true;g.cam=v;stopFix(g);emit(g,"switch");if(g.monitor)seen(g);return true}
  if(a==="monitor"){if(g.dead||g.duo)return false;v=!!v;if(v===g.monitor)return true;g.monitor=v;if(v){lamp(g,"W",false);lamp(g,"E",false);seen(g)}else stopFix(g);emit(g,"monitor",{up:v});return true}
  if(a==="repair"){if(!v){stopFix(g);return true}if(g.dead||!g.monitor||!g.fault[g.cam])return false;if(!g.repair){g.repair=g.cam;g.fix=0}return true}
  if(g.dead)return false;
  if(a==="west"||a==="east"){const s=a==="west"?"W":"E",n=v?1:0;if(g.want[s]!==n){g.want[s]=n;if(n)g.closures++;emit(g,"relay",{side:s,down:!!n})}return true}
  if(a==="lampW"||a==="lampE"){if(!g.duo&&g.monitor)return false;lamp(g,a[4],!!v);return true}
  if(g.belt&&(a==="ret"||a==="brake")){const b=g.belt;if(!g.duo&&g.monitor&&v)return false;
    if(a==="ret"){if(!v)return true;if(b.ret||b.reset){emit(g,"refuse");return false}b.ret=RET;emit(g,"lever",{on:true});return true}
    if(v){if(b.brake)return true;if(b.cool){emit(g,"refuse");return false}b.brake=true;b.held=0;emit(g,"brake",{on:true})}else letGo(g);return true}
  if(a==="rear"){if(!g.duo&&g.monitor)return false;if(g.rear||g.reset){emit(g,"refuse");return false}g.rear=HOLD;emit(g,"blind",{down:true});return true}
  return false}
function lamp(g,s,v){if(g["lamp"+s]===v)return;g["lamp"+s]=v;g.held[s]=0;emit(g,"lamp",{side:s,on:v})}
function stopFix(g){g.repair="";g.fix=0}
function seen(g){g.seq.push(g.cam);if(g.seq.length>6)g.seq.shift()}
/* the other guard left, or came back */
export function crew(g,two){if(g.deep)return D.crew(g,two);g.duo=!!two;if(two)g.monitor=!g.dead;else{g.monitor=false;stopFix(g)}}
/* the same three cameras, twice in a row */
export const repeated=g=>{const s=g.seq;return s.length===6&&new Set(s.slice(0,3)).size>1&&s[0]===s[3]&&s[1]===s[4]&&s[2]===s[5]};
export const avgLoad=g=>g.load.length?g.load.reduce((a,b)=>a+b,0)/g.load.length:0;
const longs=g=>g.long.filter(l=>g.k-l.k<=100);
/* one extra chance per roll, and only for a habit */
function bonus(g,t){if(t.id==="brass")return g.load.length>=100&&avgLoad(g)>.3;if(t.id==="pearl")return longs(g).length>=2;if(t.id==="diver"&&repeated(g)){g.seq=[];g.loops++;return g.night!==3||g.custom||g.loops>1}return false}
const beat=(g,t)=>{if(g.custom||g.ch!==1||!BEATS[g.night])return null;const h=g.k*6/g.end;return BEATS[g.night].find(b=>b[2]===t.id&&h>=b[0]&&h<b[1]&&!(t.seen>=b[0]*g.end/6))||null};

const P=(t,r)=>ROUTES[t.id][r];
/* bodies in a room, and bodies already on their way into it */
const inside=(g,r,me)=>IDS.filter(i=>i!==me&&(g.th[i].node===r||g.th[i].mv&&g.th[i].mv.to===r)).length;
/* each of them has one habit about sides, always the same, so it can be learned: Brass only ever takes the left; Pearl takes the right unless the left
   lamp has been held more; the Diver changes side every visit; Patch comes from behind */
function pick(g,t){if(t.id==="patch")return"R";if(t.id==="brass")return"W";if(t.id==="pearl"){const l=g.long.filter(x=>g.k-x.k<=450),w=l.filter(x=>x.s==="W").length;return w>=2&&w>l.length-w?"W":"E"}t.last=t.last?t.last==="W"?"E":"W":rnd(g)<.5?"W":"E";return t.last}
/* the next room: forward on the wanted road, or one room back until that road is under its feet again */
function next(t){const p=P(t,t.route),i=p.indexOf(t.node);if(i>=0){t.on=t.route;return p[i+1]}const q=P(t,t.on),j=q.indexOf(t.node);return j>0?q[j-1]:null}
function depart(g,t,to,back){const lob=t.node==="14",prep=back?0:PREP,d=back?16+Math.round(rnd(g)*4):lob?{pearl:26,patch:30,diver:30}[t.id]:20+Math.round(rnd(g)*6);t.mv={from:t.node,to,k0:g.k,prep,dur:d,back:!!back};t.state=back?"returning":"crossing";if(lob)g.left=g.k;if(!back)emit(g,"stir",{who:t.id,node:t.node})}
function arrive(g,t){const m=t.mv;t.mv=null;g.log.push([g.k,t.id,m.from,m.to,m.back?"retreat":"advance"]);if(g.log.length>80)g.log.shift();t.node=m.to;emit(g,"move",{who:t.id,node:t.node,from:m.from});
  if(t.id==="patch"&&!m.back&&(t.node==="09"||t.node==="06"||t.node==="11")&&!g.freeze&&g.k-g.froze>=450){const all=Object.keys(ROOMS).filter(r=>!g.fault[r]&&r!=="15"&&r!=="12"&&!g.off.includes(r)&&r!==(g.was||"")),r=rnd(g)<.4&&all.includes(g.cam)?g.cam:all[rnd(g)*all.length|0];if(r){g.was=r;g.froze=g.k;g.freeze={r,k:g.k,until:g.k+120+Math.round(rnd(g)*80),snap:shots(g,r)}}}}
function trip(g,c){for(const r of CIRCUITS[c])if(!g.off.includes(r))g.fault[r]={c,k:g.k};g.freeze=null;emit(g,"fault",{c})}

/* may this one start its final warning now? */
function mayWarn(g,t){const quiet=g.custom?60:Math.round(g.z*(g.ch===2?[130,120,110,100,90,80,70]:[200,140,120,100,90,115])[g.night-1]);if(beltDue(g))return false;if(g.k-g.warnAt<quiet)return false;if(at(g,t.route))return false;if(t.route==="R"&&(g.rear||g.reset))return false;if(g.dead&&g.k-g.dead<GRACE)return false;
  /* two hands: never ask for a third thing while two are still due */
  return all(g).filter(i=>g.th[i].state==="approaching").length<(g.ch===1&&g.night>=5||g.ch===2&&g.night>=7||g.custom?2:1)}
function warn(g,t){t.state="approaching";t.cueAt=g.k;t.due=g.k+(t.toy?WARN+5:!g.first&&g.night===1&&!g.custom?60:WARN)+(g.dead?GRACE:0);t.seen=g.k;g.warnAt=g.k;g.first=g.first||g.k;t.q=0;emit(g,"warn",{who:t.id,side:t.route})}
function breach(g,t,why){g.log.push([g.k,t.id,t.node,"breach"]);g.result={win:false,who:t.id,side:t.route,k:g.k,cueK:t.cueAt,state:why};t.state="attacking";emit(g,"attack",{who:t.id,side:t.route})}
/* how long a visitor stands behind a closed door. Nobody can know: gone after a second, or there until the charge hurts.
   The long waits of one night have a limit together (STAY), so that a good guard always has a way through */
export const STAY=[90,160,210,260,300,330,360];
function stay(g,t){const u=rnd(g),n=g.night,o=t.route==="W"?"E":"W",room=STAY[n-1]-(g.stay||0);if(u<.36)return 6+Math.round(rnd(g)*7);const far=at(g,o);if(u<.68||room<35||far&&far.state==="held"||t.toy)return 18+Math.round(rnd(g)*26);const d=Math.min(room,60+Math.round(rnd(g)*[20,45,60,70,80,90,90][n-1]));g.stay=(g.stay||0)+d;return d}
const how=(g,s)=>s==="R"?(g.reset?"resetting":"open"):g.dead?"without power":g.bar[s]?"half closed":"open";

function think(g,t){
  if(t.mv){if(g.k-t.mv.k0>=t.mv.prep+t.mv.dur){const back=t.mv.back;arrive(g,t);if(back){if(--t.steps>0){const q=P(t,t.on),j=q.indexOf(t.node);if(j>1||t.id==="brass"&&j>0){depart(g,t,q[j-1],true);return}}t.state="still";t.rest=g.k+REST;t.roll=Math.max(t.roll,t.rest);t.route="";return}t.state=SIDE[t.node]?"door":"still"}return}
  if(!t.ag)return;
  if(t.state==="approaching"){if(g.k<t.due)return;
    if(!shut(g,t.route))return breach(g,t,how(g,t.route));
    g.blocked++;const m=t.route==="R"?g.rear:g.k-g.shutAt[t.route];if(!g.closest||m<g.closest.m)g.closest={who:t.id,side:t.route,m};emit(g,"clank",{who:t.id,side:t.route});t.state="held";t.open=0;t.clear=g.k+(t.route==="R"?10:stay(g,t));t.bang=g.k+26+Math.round(rnd(g)*16);return}
  /* still at the glass: a barrier that opens now opens in its face */
  if(t.state==="held"||t.state==="leaving"){if(t.route!=="R"){t.open=shut(g,t.route)?0:t.open+1;if(t.open>=SLACK&&t.state==="held")return breach(g,t,"opened too early");if(t.open&&t.state==="held")return}
    if(g.k<t.clear){if(t.state==="held"&&g.k>=t.bang&&t.clear-g.k>12){t.bang=g.k+22+Math.round(rnd(g)*22);emit(g,"clank",{who:t.id,side:t.route,again:1})}return}if(t.state==="held"){t.state="leaving";t.clear=g.k+LEAVE;emit(g,"retreat",{who:t.id,side:t.route});return}
    if(t.toy){t.state="off";t.node="";t.route="";return}if(t.id==="diver")g.wet[t.route]=g.k+250;t.steps=2;const q=P(t,t.on);depart(g,t,q[q.indexOf(t.node)-1],true);return}
  if(t.state==="door"){if(!t.q)t.q=g.k;if(g.k-t.q>=10&&mayWarn(g,t)&&all(g).every(i=>{const o=g.th[i];return o===t||!o.q||o.q>=t.q||!mayWarn(g,o)}))warn(g,t);return}
  if(t.toy)return;
  if(g.k<t.roll||g.k<t.rest)return;t.roll=g.k+Math.round(ROLL*g.z);
  const b=beat(g,t),p=Math.max(t.ag/20,b?b[3]:0);let go=rnd(g)<p;if(!go&&bonus(g,t)){go=rnd(g)<Math.max(p,.5);if(t.id==="diver")emit(g,"bubbles",{who:t.id,node:t.node})}if(!go)return;
  if(!t.route)t.route=pick(g,t);const n=next(t);if(!n){t.route="";return}
  /* room for one in front of an entrance, for two anywhere else; the next roll simply tries again */
  if(inside(g,n,t.id)>=(SIDE[n]?1:2)||t.node==="14"&&g.k-g.left<APART){t.roll=g.k+(t.node==="14"?Math.max(5,APART-(g.k-g.left)):20);if(t.node==="14")t.sure=1;return}
  depart(g,t,n)}

export function step(g){if(g.deep)return D.step(g);
  if(g.result)return g;
  g.k++;
  /* sunrise comes before everything that was due in the same tick */
  if(g.k>=g.end){g.result={win:true,k:g.k,power:g.power};emit(g,"dawn");return g}
  const c=costs(g);let d=0;for(const q in c){d+=c[q];g.used[q]=(g.used[q]||0)+c[q]*DT}
  g.load.push(d);if(g.load.length>100)g.load.shift();
  for(const s of["W","E"])if(g["lamp"+s]&&++g.held[s]===15){g.long.push({k:g.k,s});if(g.long.length>6)g.long.shift()}
  if(!g.unlimited&&!g.dead){g.power=Math.max(0,g.power-d*DT);if(g.power<=1e-9)blackout(g)}
  for(const s of["W","E"]){const to=g.want[s]?CLOSE:0;if(g.bar[s]<to){g.bar[s]=Math.min(CLOSE,g.bar[s]+1);if(g.bar[s]===CLOSE){g.shutAt[s]=g.k;emit(g,"stop",{side:s})}}else if(g.bar[s]>to){g.bar[s]-=CLOSE/OPEN;if(g.bar[s]<.01)g.bar[s]=0}}
  if(g.repair){g.fix++;if(g.fix>=20){const r=g.fault[g.repair];if(r)for(const x in g.fault)if(g.fault[x].c===r.c)delete g.fault[x];stopFix(g);emit(g,"repaired")}}
  if(g.freeze&&g.k>=g.freeze.until)g.freeze=null;
  if(!g.dead&&g.k>=g.nextFault){g.nextFault=g.noise?g.k+up(50+rnd(g)*40):g.faults&&g.faults.length?g.faults.shift():1e9;const down=Object.values(g.fault).map(f=>f.c);if(!down.length||g.faults){/* somewhere near a body that is on its way */const w=IDS.map(i=>g.th[i]).filter(t=>t.ag&&t.node!==HOME[t.id]),n=w.length?w[rnd(g)*w.length|0].node:"";const free=Object.keys(CIRCUITS).filter(c=>!down.includes(c));trip(g,free.find(c=>CIRCUITS[c].includes(n))||free[rnd(g)*free.length|0])}}
  if(g.coin&&g.k===g.coin)emit(g,"coin");
  if(g.belt)belt(g);
  for(const id of all(g)){if(g.result)break;think(g,g.th[id])}
  haunt(g);
  /* impact first, then the blind lets go */
  if(g.rear){g.rear--;if(!g.rear){g.reset=RESET;emit(g,"blind",{down:false})}}else if(g.reset){g.reset--;if(!g.reset)emit(g,"ready")}
  return g}
function blackout(g){g.power=0;g.dead=g.k;g.monitor=g.lampW=g.lampE=false;g.want.W=g.want.E=0;if(g.rear){g.rear=0;g.reset=RESET}stopFix(g);if(g.belt){g.belt.list=[];g.belt.ret=0;g.belt.brake=false}for(const id of all(g)){const t=g.th[id];if(t.state==="approaching")t.due=g.k+GRACE+WARN;/* whoever stands at a shutter that just fell open gets no free bite */else if(t.state==="held"||t.state==="leaving"){t.state="leaving";t.clear=g.k+LEAVE}}emit(g,"blackout")}

/* ---------- chapter 2: the belt. y is the distance along it in metres: 13.6 far away, 5.6 the yellow seam, 4.8 the fork ---------- */
export const RET=30,RETRESET=50,BRK=20,BRKCOOL=50,FAR=13.6,SEAM=5.6,FORK=4.8,STOP=10.6,TOUCH=40,GRIP=10;
function letGo(g){const b=g.belt;if(!b.brake)return;b.brake=false;b.held=0;b.cool=BRKCOOL;emit(g,"brake",{on:false})}
/* ticks until this one needs a hand, or null when it no longer does */
export function dueIn(g,b){if(b.st==="ride")return Math.max(0,Math.round((b.y-FORK)/b.v));if(b.st==="hang")return Math.max(0,b.touch-g.k);if(b.st==="touch")return 0;return null}
function beltDue(g){return!!g.belt&&g.belt.list.some(b=>{const d=dueIn(g,b);return d!==null&&d<45})}
const known=g=>TOYS.slice(0,Math.min(3,g.night));
function send(g,wait){const B=g.belt,T=known(g);let id;if(!B.sent)id=T.at(-1);else{const o=T.filter(t=>!(t===B.last&&t===B.prev));id=o[rnd(g)*o.length|0]||T[0]}
  if(g.th[id].state!=="off"||B.list.some(b=>b.id===id)){const o=T.filter(t=>g.th[t].state==="off"&&!B.list.some(b=>b.id===t));if(!o.length){B.next=g.k+20;return}id=o[rnd(g)*o.length|0]}
  B.prev=B.last;B.last=id;const first=!B.sent;B.sent++;B.next=g.k+Math.round(EVERY[g.night-1]*g.z)*TPS+Math.round(rnd(g)*40);
  const b={id,k0:g.k,y:FAR,v:.08,st:"ride",m:0,x:0};
  if(id==="spindle"){b.st="hang";b.y=6.3;b.x=rnd(g)<.5?-.16:.16;b.touch=g.k+75+Math.round(rnd(g)*25);b.land=b.touch;b.grip=0;emit(g,"web")}
  if(id==="knell"){const T3=100+Math.round(rnd(g)*25),f1=(g.night===3&&g.k>g.end*5/6?45:26)+Math.round(rnd(g)*12),f2=Math.min(T3-26,f1+22+Math.round(rnd(g)*12));b.v=(FAR-SEAM)/T3;b.h=0;b.F=[f1,f2,T3];emit(g,"roll")}
  if(id==="morrow")emit(g,"roll");if(first)b.first=1;/* a second toy may be seen early, but it is only let go when its own time has come */if(wait){b.wait=wait;B.next=wait+Math.round(EVERY[g.night-1]*g.z)*TPS+Math.round(rnd(g)*40);if(b.st==="hang")b.touch=Math.max(b.touch,wait+60)}B.list.push(b)}
function missed(g,b){const t=g.th[b.id];t.state="door";t.q=g.k;if(b.id==="morrow"){t.route=b.side;t.node=b.side==="W"?"07":"08"}else{t.route="R";t.node="12"}t.on=t.route;emit(g,"pass",{who:b.id})}
function belt(g){const B=g.belt;
  if(B.ret){if(!--B.ret){B.reset=RETRESET;emit(g,"lever",{on:false})}}else if(B.reset)B.reset--;
  if(B.brake){if(++B.held>=BRK)letGo(g)}else if(B.cool)B.cool--;
  const run=!B.brake;if(run)B.off+=.08;
  /* the next one waits far up the belt until the tools are ready again and the one in front is gone */
  if(!g.dead&&g.k<g.end-130){const a=B.list[0];if(g.k>=B.next){if(!a)send(g)}else if(g.night===7&&g.k>g.end*4/6&&a&&B.list.length<2&&!a.wait&&g.k-a.k0===60&&a.k0+Math.round(EVERY[6]*g.z)*TPS<g.end-130)send(g,a.k0+Math.round(EVERY[6]*g.z)*TPS)}
  const ready=!B.ret&&!B.reset&&!B.brake&&!B.cool;
  for(const b of B.list.slice()){const lead=B.list[0]===b;
    if(b.st==="hang"){b.land=b.touch;
      if(!lead||B.cool>15&&!b.early){b.touch=Math.max(b.touch,g.k+30);continue}
      /* a belt that stands still under her: she waits, then starts a whole new approach */
      if(B.brake&&b.touch-g.k<30){b.touch=g.k+BRK+BRKCOOL+20;b.early=1}else if(!B.brake&&!B.cool)b.early=0;
      if(g.k>=b.touch){b.st="touch";b.t0=g.k;b.grip=0;emit(g,"feet")}continue}
    if(b.st==="touch"){if(B.brake){if(++b.grip>=GRIP){b.st="up";b.t0=g.k;B.back++;emit(g,"snap");continue}}else{b.grip=0;b.y-=.012}
      if(g.k-b.t0>=TOUCH&&!B.brake){b.st="over";b.t0=g.k}continue}
    if(b.st==="ride"){
      if(b.h!=null){b.h++;const n=b.F.filter(f=>b.h>=f).length;if(n>b.m){b.m=n;emit(g,"finger",{n})}}
      if(b.y<=STOP&&!b.go){if(!lead||!ready||b.wait&&g.k<b.wait){if(b.h!=null){b.h--;}continue}b.go=1}
      if(run){b.y-=b.v;if(b.id==="morrow"){if(b.m===0&&b.y<=SEAM+40*b.v){b.m=1;b.dk=g.k;emit(g,"dent",{n:1})}else if(b.m===1&&b.y<=SEAM+1e-6){b.m=2;b.dk=g.k;emit(g,"dent",{n:2})}}}
      if(b.y<=FORK+1e-6){b.t0=g.k;if(B.ret){b.st="back";B.back++;emit(g,"turn")}else if(b.id==="morrow"){b.st="turn";b.side=B.side;B.side=B.side==="W"?"E":"W";emit(g,"wheels",{side:b.side})}else b.st="over"}
      continue}
    const a=g.k-b.t0;if(b.st==="back"&&a===32)emit(g,"drop");
    if(a>=({back:44,up:16,over:22,turn:26})[b.st]){B.list.splice(B.list.indexOf(b),1);if(b.st==="over"||b.st==="turn")missed(g,b)}}}
/* where each toy is right now, for the window and for the gantry camera: metres, and the number of its picture */
const PTH=[[0,4.8],[.7,5.1],[1.6,5.55],[2.7,6.1],[3.7,6.55],[4.5,6.9]];
const along=u=>{const q=Math.max(0,Math.min(.9999,u))*(PTH.length-1),i=q|0,f=q-i;return[PTH[i][0]+(PTH[i+1][0]-PTH[i][0])*f,PTH[i][1]+(PTH[i+1][1]-PTH[i][1])*f]};
export function riders(g){if(!g.belt)return[];return g.belt.list.map(b=>{const a=g.k-(b.t0||0);let x=b.x,y=b.y,z=0,f=0;
  if(b.id==="spindle"){if(b.st==="hang"){const d=b.touch-g.k,w=Math.sin(g.k*.11)*.05;z=d>45?1.25+Math.min(0,(75-Math.min(75,d))*-.008):Math.max(0,(d-3)/42)*.95;f=d>45?0:d>8?1:2;x+=w*Math.min(1,z)}else if(b.st==="touch")f=g.belt.brake?2:a<6?2:3+((g.k>>2)&1);else if(b.st==="up"){f=5;z=a*.16}else{f=3+((g.k>>1)&1);y-=a*.07;z=a*.012}}
  else{const back=b.st==="back";if(back){[x,y]=along(a/32);if(a>32){x=4.7;y=7;z=-(a-32)*.14}}else if(b.st==="over")y-=a*.07;else if(b.st==="turn"){const s=b.side==="W"?-1:1;y-=Math.min(a,8)*.05;x=s*Math.max(0,a-5)*.17}
    if(b.id==="morrow"){const d=b.m?g.k-b.dk:99,lead=b.y-SEAM;f=back?a>30?8:7:b.st==="turn"?(a<6?1:b.side==="W"?5:6):b.m===0&&lead<47*b.v&&lead>40*b.v?2:b.m===1&&lead<7*b.v&&lead>0?4:d<9?3:((g.k/23|0)%4===1?1:0)}
    else{const h=b.h,F=b.F;f=back?8:b.st==="over"?7:h>=F[2]?6:h>=F[2]-8?5:h>=F[1]?4:h>=F[1]-8?3:h>=F[0]?2:h>=F[0]-8?1:0}}
  return{id:b.id,f,x,y,z,hang:b.st==="hang"&&b.touch-g.k<75||b.st==="touch",dent:b.id==="morrow"&&b.st==="ride"&&b.dk?Math.max(0,1-(g.k-b.dk)/14):0}})}

/* ---------- which pictures show this moment. Everything is worked out from the shared clock, so a feed opened halfway through a step shows half a step ---------- */
const WALK=new Set(["brass0102","brass0103","brass0204","brass0305","brass0407","brass0508","pearl0305","pearl0508","pearl0510","pearl1009","pearl0906","pearl0604","pearl0407","patch1009","patch0906","patch0611","patch1112","diver1005","diver1009","diver0508","diver0906","diver0604","diver0407"]);
/* last steps that are already outside the picture */
const OUT=new Set(["r03_brassx054","r03_pearlx054","r05_pearlx104","r11_patchx124"]);
export function shot(g,t,k=g.k){const m=t.mv,r=t.node,b="r"+r+"_"+t.id;
  if(r==="14"){if(!m)return b+(t.id==="pearl"&&g.night===1&&k>=170&&k<174?1:0);const a=k-m.k0;return b+(a<HEAD?1:a<PREP?2:Math.min(8,3+Math.floor((a-PREP)/m.dur*6)))}
  if(m&&!m.back&&WALK.has(t.id+r+m.to)){const a=k-m.k0;if(a<HEAD&&r!=="01")return b;return b+"x"+m.to+(a<PREP?1:Math.min(4,2+Math.floor((a-PREP)/m.dur*3)))}
  if(SIDE[r]&&(t.state==="approaching"||t.state==="held"||t.state==="leaving"))return b+"N";
  if(r==="01"&&t.id==="brass"&&t.route&&t.ag)return b+t.route;
  return b}
export const shots=(g,r)=>all(g).map(i=>g.th[i]).filter(t=>t.node===r&&t.state!=="attacking"&&(!t.toy||/app|held|leav/.test(t.state))).map(t=>t.toy?"r"+r+"_"+t.id+"N":shot(g,t)).filter(n=>!OUT.has(n)).concat(hushAt(g,r)?["r"+r+"_hush"]:[]);
/* what stands behind the glass: N at the door, A arriving, 1 2 3 turning away */
export function stance(g,s){const t=at(g,s);if(!t)return null;if(s==="R"){const a=g.k-t.cueAt;return{id:t.id,f:t.state==="leaving"?1:t.state==="held"?3:a<10?1:a<20?2:3}}
  if(t.state==="leaving"){const a=LEAVE-(t.clear-g.k);return{id:t.id,f:a<4?"1":a<8?"2":"3"}}return{id:t.id,f:t.state==="approaching"&&g.k-t.cueAt<7?"A":"N"}}
/* for tests and the debug menu */
export function force(g,id,route,node){if(g.deep)return D.force(g,id,route);const t=g.th[id];t.ag=t.ag||10;t.route=t.on=route;t.node=node||ROUTES[id][route].at(-1);t.mv=null;t.state=SIDE[t.node]?"door":"still";t.q=SIDE[t.node]?g.k-20:0;t.rest=0;t.roll=g.k}
