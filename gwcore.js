/* GOLF GONE WILD · the rules. One phone (or the TV) is the referee and runs this. Everything it knows is in S, which everybody receives,
   so another phone can carry on when the referee leaves. The ball itself is in gwphys.js. No screen, no network. */
import {Field,HZ,DT,CUPR,ITEMS,rnd,newBall} from "./gwphys.js?v=1";
import {nav,safeSpots} from "./gwmake.js?v=1";
import {WORLDS,hole,holeOf} from "./gwholes.js?v=1";
import {TRICKS} from "./gwtricks.js?v=1";
export const MODES={classic:["Classic","Fewest strokes wins. Clean and calm, no sabotage."],chaos:["Chaos","Grab power-ups and ruin everybody's day."],race:["Golf Race","Everybody plays at once. First in the cup gets the most points."],elim:["Elimination","The worst score of every hole goes home."],trick:["Trick Shot","A special shot, three tries. Banks, portals, holes in one."],mystery:["Mystery Course","Random holes from all sixteen worlds."],team:["Team Golf","Two teams. One shared ball, or everyone's strokes together."],impossible:["Impossible Golf","The hardest holes, faster obstacles, a smaller cup."]};
export const MODEK=Object.keys(MODES),LENS=[3,6,9,18],MINP=2,MAXP=10;
export const HARD=["pirate-7","pirate-9","space-9","candy-5","candy-9","haunted-6","haunted-8","haunted-9","egypt-7","egypt-9","volcano-7","volcano-9","snow-6","snow-9","park-6","park-9","sea-7","sea-9","castle-6","castle-9","jungle-6","jungle-9","neon-5","neon-9","bedroom-6","bedroom-9","hasroun-9","factory-7","factory-8","factory-9","dream-6","dream-9"];
export const DEF={mode:"classic",rule:"classic",len:3,world:"pirate",world2:"space",turns:"auto",tt:25,ht:120,cap:12,items:[1,2,3,4,5,6,7,8,9,10,11,12],team:"sum",sd:1};
const RACEP=[10,8,6,5,4,3,2,1],SHORT=["pirate-1","space-1","candy-1","haunted-1","egypt-1","volcano-1","snow-1","park-1","sea-1","castle-1","jungle-1","neon-1","bedroom-1","hasroun-1","factory-1","dream-1"];
export const cleanSet=o=>{const s={...DEF};o=o&&typeof o==="object"?o:{};if(MODES[o.mode])s.mode=o.mode;if(o.rule==="chaos")s.rule="chaos";if(LENS.includes(o.len))s.len=o.len;for(const k of["world","world2"])if(o[k]==="mix"||WORLDS.some(w=>w.id===o[k]))s[k]=o[k];if(["auto","turn","all"].includes(o.turns))s.turns=o.turns;for(const[k,a,b]of[["tt",10,60],["ht",45,300],["cap",6,20]])if(Number.isFinite(o[k]))s[k]=Math.max(a,Math.min(b,Math.round(o[k])));if(Array.isArray(o.items)){const l=o.items.filter(i=>Number.isInteger(i)&&i>0&&i<13);if(l.length)s.items=[...new Set(l)]}if(o.team==="alt")s.team="alt";s.sd=o.sd===0?0:1;if(o.course&&typeof o.course==="object")s.course=o.course;return s};
const shuffle=(l,seed)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd(seed+i*7)*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
/* which holes. Always growing in difficulty, never the same one twice */
export function pick(set,seed,n){const all=WORLDS.flatMap(w=>w.holes.map((h,i)=>w.id+"-"+(i+1)));let L=set.len;const from=(w,k)=>{const q=w==="mix"?shuffle(all,seed):null;if(q)return q.slice(0,k).sort((a,b)=>hole(b).par<hole(a).par?1:-1);if(k>=9)return Array.from({length:9},(_,i)=>w+"-"+(i+1));/* a short match still has an easy, a middle and a hard hole */const o=[];for(let i=0;i<k;i++){const a=Math.floor(i*9/k),b=Math.floor((i+1)*9/k);o.push(w+"-"+(a+1+Math.floor(rnd(seed+i*13)*(b-a))))}return o};
  if(set.course)return["custom"];if(set.mode==="trick")return shuffle(TRICKS.map((t,i)=>i),seed).slice(0,L).map(i=>"trick:"+i);if(set.mode==="impossible")return shuffle(HARD,seed).slice(0,Math.min(L,HARD.length));if(set.mode==="mystery")return shuffle(all,seed).slice(0,L);if(set.mode==="elim")L=Math.min(L,Math.max(1,n-1));
  if(L===18)return set.world==="mix"?from("mix",18):[...from(set.world,9),...from(set.world2===set.world||set.world2==="mix"?WORLDS[(WORLDS.findIndex(w=>w.id===set.world)+1)%16].id:set.world2,9)];return from(set.world,L)}
/* P: [{id,nm,lk,eq,b}] */
export function create(P,set,now,mid,seed=Math.floor(Math.random()*1e9)){set=cleanSet(set);if(P.length<MINP||P.length>MAXP)throw new Error("Golf Gone Wild is for "+MINP+" to "+MAXP+" players.");if(set.mode==="team"&&P.length%2)throw new Error("Team Golf needs an even number of players.");
  const S={v:1,mid,seed,set,P:P.map((p,i)=>({id:p.id,nm:p.nm,lk:p.lk||null,eq:p.eq||{},b:p.b||0,tm:set.mode==="team"?i%2:-1,out:-1,gone:0,soft:p.soft?1:0})),H:pick(set,seed,P.length),hi:-1,ph:"",t0:0,T:0,sc:[],pt:[],st:P.map(()=>({bi:0,ace:0,bk:0,it:0,pen:0})),turn:-1,tT:0,act:null,tb:0,rk:null,ds:0};
  if(set.turns==="auto")S.set.turns=set.mode==="race"||set.mode==="trick"||set.mode==="chaos"||set.mode==="mystery"&&set.rule==="chaos"||P.length>4?"all":"turn";if(["race","trick"].includes(set.mode))S.set.turns="all";if(set.mode==="team")S.set.turns=set.team==="alt"?"turn":"all";if(set.mode==="impossible"&&set.cap<15)S.set.cap=15;return S}
export const chaos=S=>S.set.mode==="chaos"||S.set.mode==="mystery"&&S.set.rule==="chaos";
export const shared=S=>S.set.mode==="team"&&S.set.team==="alt";
export const ballOf=(S,i)=>shared(S)?S.P[i].tm:i;
/* everything a phone needs to build the same field */
export function field(S,quiet){const k=S.H[S.hi],T=k.startsWith("trick:")?TRICKS[+k.slice(6)]:null,H=k==="custom"?hole(S.set.course):hole(T?T.h:k),hard=S.set.mode==="impossible";const o={speed:hard?1.25:1,cup:hard?.215:CUPR,chaos:chaos(S),items:S.set.items,seed:S.seed+S.hi*97,quiet};if(T){o.rings=T.rings;o.trick=T}return new Field(H,shared(S)?2:S.P.length,o)}
export const trickOf=S=>{const k=S.H[S.hi];return k&&k.startsWith("trick:")?TRICKS[+k.slice(6)]:null};
/* was the special shot done? Only the ball's own diary decides */
export const did=(T,b)=>b.st===3&&(T.k==="ace"||T.k==="bank"&&b.wc>=T.n||T.k==="clean"&&b.wc===0||T.k==="portal"&&(b.pt&1)>0||T.k==="slide"&&(b.pt&2)>0||T.k==="rings"&&b.zm===(1<<T.rings.length)-1);
const TP=[5,3,2],FLY=3.4,SUM=7;
export const scoreOf=(S,b)=>b.st===3?Math.min(S.set.cap,b.n+b.pen):S.set.cap;

export class Referee{
  /* brain(job) gives a promise of a shot */
  constructor(S,brain){this.S=S;this.brain=brain;this.F=null;this.bots={};this.dirty=true;this.last={};if(S.ph==="fly"||S.ph==="play"||S.ph==="sum"&&S.F){this.F=field(S);if(S.F)this.F.import(S.F,true);for(const e of S.E||[])this.F.add(e)}}
  tick(now){return Math.floor((now-this.S.t0)*HZ)}
  playing(i){const S=this.S,p=S.P[i];return S.act?S.act.includes(i):p.out<0}
  begin(now){this.next(now)}
  next(now,extra){const S=this.S;S.hi++;S.ph="fly";S.tb=extra?1:0;if(!extra)S.act=null;S.t0=now+FLY;S.T=now+FLY;S.turn=-1;S.sc[S.hi]=S.P.map(()=>null);S.pt[S.hi]=S.P.map(()=>0);S.dn=S.P.map(()=>0);this.F=field(S);this.bots={};S.P.forEach((p,i)=>{if(!shared(S)&&!this.playing(i))this.F.add({t:0,id:"x"+i,k:"end",p:i})});this.dirty=true}
  update(now){const S=this.S,F=this.F;if(S.ph==="over"||!F)return;
    if(S.ph==="fly"){if(now>=S.t0){S.ph="play";S.T=S.t0+S.set.ht;if(S.set.turns==="turn")this.turn(0);this.dirty=true}else return}
    const k=this.tick(now);if(F.tick<k)F.run(k);for(const e of F.out.splice(0))this.heard(e);
    if(S.ph==="play")this.play(now,k);else if(S.ph==="sum"&&now>=S.T)this.after(now)}
  heard(e){const S=this.S;if(e[0]==="pick"){const s=S.st[e[1]];if(s)s.it++;this.dirty=true}this.on&&this.on(e)}
  /* ---------- a hole ---------- */
  play(now,k){const S=this.S,F=this.F,n=S.P.length,T=trickOf(S),tee=b=>(b.x-F.H.start[0])**2+(b.z-F.H.start[2])**2<.0025;
    F.B.forEach((b,q)=>{const who=shared(S)?S.P.findIndex(p=>p.tm===q):q;if(b.st===0&&T&&b.n>0&&!tee(b)&&!F.ev.some(e=>e.p===q&&e.t>=k)){/* the shot is over and was not the right one */if(b.n>=TP.length)this.add({t:k,id:"e"+S.hi+"."+q,k:"end",p:q});else if(k-b.t>50)this.add({t:k,id:"t"+S.hi+"."+q+"."+b.n,k:"tee",p:q})}
      else if(b.st===3&&T&&!S.dn[q]&&!did(T,b)){if(k-b.t>90){if(b.n>=TP.length){S.dn[q]=1;this.dirty=true}else this.add({t:k,id:"t"+S.hi+"."+q+"."+b.n,k:"tee",p:q})}}
      else if(b.st===0&&!T&&b.n+b.pen>=S.set.cap)this.add({t:k,id:"e"+S.hi+"."+q,k:"end",p:q});
      if(!S.dn[q]&&(b.st===5||b.st===3&&(!T||did(T,b)))){S.dn[q]=1;this.dirty=true;if(T&&b.st===3)S.pt[S.hi][q]=TP[b.n-1]||0;if(b.st===3&&S.set.mode==="race")S.fin=(S.fin||[]).filter(f=>f[2]===S.hi).concat([[q,b.t,S.hi]])}});
    const left=F.B.map((b,q)=>q).filter(q=>!S.dn[q]);if(!left.length){if(!this.endAt)this.endAt=now+1.1;if(now>=this.endAt)this.finish(now);return}this.endAt=0;
    if(S.set.turns==="turn"){const b=F.B[ballOf(S,S.turn)],still=F.B.every(b=>b.st!==1&&b.st!==2&&b.st!==4);if(S.shot&&still&&k>S.shot+6){this.turn(S.turn+1);return}if(!S.shot&&(S.dn[ballOf(S,S.turn)]||!this.playing(S.turn))){this.turn(S.turn+1);return}if(!S.shot&&k>S.tT){this.add({t:k,id:"k"+S.hi+"."+k,k:"skip",p:ballOf(S,S.turn)});this.last[S.turn]=(this.last[S.turn]||0)+1;this.turn(S.turn+1);return}}
    else{/* the last ones do not keep everybody waiting for ever */if(S.set.mode!=="trick"&&n>1&&left.length===1&&F.B.length>2&&S.T-now>40){S.T=now+40;this.dirty=true}if(now>=S.T){for(const q of left)this.add({t:k,id:"e"+S.hi+"."+q,k:"end",p:q})}}
    this.think(now,k)}
  add(e){this.F.add(e);this.dirty=true}
  turn(i){const S=this.S,n=S.P.length;S.shot=0;if(shared(S)){/* teams take turns. Inside a team the players take turns too */const was=S.turn<0?1:S.P[S.turn].tm,tm=S.dn[1-was]?was:1-was,L=S.P.map((p,q)=>q).filter(q=>S.P[q].tm===tm);S.tn=S.tn||[0,0];S.turn=L[S.tn[tm]++%L.length]}
    else{let q=i;for(let c=0;c<n;c++,q++)if(this.playing(q%n)&&!S.dn[q%n]&&this.F.B[q%n].st<2){S.turn=q%n;break}}
    S.tT=Math.max(0,this.F.tick)+S.set.tt*HZ;this.bots={};this.dirty=true}
  mayShoot(i,k){const S=this.S,q=ballOf(S,i),b=this.F.B[q];if(S.ph!=="play"||!b||!this.playing(i)||S.dn[q]||b.st!==0||b.fz>k||this.F.ev.some(e=>e.k==="s"&&e.p===q&&e.t>=this.F.tick))return false;if(S.set.turns==="turn"&&(S.turn!==i||S.shot))return false;const T=trickOf(S);if(T&&b.n>0&&(b.x-this.F.H.start[0])**2+(b.z-this.F.H.start[2])**2>.0025)return false;return true}
  /* what a phone wants. Every number is checked. Returns "" or why not */
  act(i,m,now){const S=this.S,F=this.F;if(!S.P[i]||!F||S.ph!=="play"||!m||typeof m!=="object")return"not now";const k0=this.tick(now),q=ballOf(S,i);
    if(m.k==="s"){if(!Number.isInteger(m.a)||Math.abs(m.a)>1e6||!Number.isInteger(m.w)||m.w<1||m.w>1000||!Number.isInteger(m.n))return"bad shot";const b=F.B[q];if(m.n!==b.n+1)return"old shot";/* a shot counts from the moment it was made, up to 1.5 s ago */let t=Number.isInteger(m.t)?Math.max(k0-180,Math.min(k0,m.t)):k0;t=Math.max(t,b.t,F.oldest+1);if(!this.mayShoot(i,Math.min(t,k0)))return"not your shot";this.add({t,id:"s"+S.hi+"."+q+"."+m.n,k:"s",p:q,a:m.a,w:m.w,...(S.P[i].soft?{soft:1}:{})});if(S.set.turns==="turn")S.shot=Math.max(1,t);this.last[i]=0;return""}
    if(m.k==="i"){if(!chaos(S))return"no items here";const b=F.B[i],it=ITEMS[b.it];if(!b.it||m.i!==b.it||b.st===3||b.st===5||b.st===2)return"no item";const e={t:Math.max(k0,F.tick),id:"i"+S.hi+"."+i+"."+k0,k:"i",p:i,i:b.it};
      if(["magnet","slipper","freeze","swap","reverse"].includes(it)){const c=F.B[m.q];if(!Number.isInteger(m.q)||m.q===i||!c||S.dn[m.q]||c.st===2)return"no target";if(S.set.turns==="turn"&&m.q===S.turn)return"not while they aim";if(c.gd>k0&&!(c.sh>k0))return"protected";if(it==="swap"&&(b.st!==0||c.st!==0||b.m>=0||c.m>=0))return"both balls must lie still";e.q=m.q;const dx=c.x-b.x,dz=c.z-b.z,d=Math.sqrt(dx*dx+dz*dz);if(it==="slipper"&&d>9)return"too far away";if(it==="magnet"&&d>7)return"too far away"}
      if(it==="teleport"){if(b.st!==0)return"wait until your ball lies still";const D=nav(F.H).dist(b.x,b.z,b.y-.11),L=safeSpots(F.H,D-1,Math.max(3,D*.45));if(!L.length)return"already close enough";const s=L[Math.floor(rnd(S.seed+k0)*L.length)];e.x=s.x;e.y=s.y;e.z=s.z}
      if(it==="blackhole"||it==="fakehole"){if(!Number.isFinite(m.x)||!Number.isFinite(m.z))return"choose a place";const o=F.floorAt(m.x,m.z,Number.isFinite(m.y)?m.y+.3:50);if(!o.p||o.p.m>=0)return"that is not on the course";const c=F.H.cup;if(it==="fakehole"&&(m.x-c[0])**2+(m.z-c[2])**2<.8)return"too close to the real cup";e.x=m.x;e.y=o.h;e.z=m.z}
      this.add(e);return""}return"what?"}
  /* ---------- bots, and players whose phone is gone ---------- */
  think(now,k){const S=this.S,F=this.F;S.P.forEach((p,i)=>{if(!p.b&&!p.gone)return;const lv=p.b||"normal",q=ballOf(S,i),b=F.B[q];if(chaos(S)&&b.it&&!S.dn[q]&&b.st!==2)this.useItem(i,b,k,now,lv);const B=this.bots[i];if(!this.mayShoot(i,k)){if(B&&!B.sent)delete this.bots[i];return}
    if(B&&B.key===b.t+"."+b.n+"."+b.gd){if(B.plan&&k>=B.at){const s=B.plan;delete this.bots[i];this.act(i,{k:"s",a:Math.round(Math.atan2(Math.sin(s.a),Math.cos(s.a))*1e4),w:Math.max(20,Math.min(1000,Math.round(s.w*1000))),n:b.n+1,t:k},now)}return}
    const job={key:b.t+"."+b.n+"."+b.gd,at:0},seed=S.seed%1e5+i*991+b.n*37+S.hi*7,wait=S.set.turns==="turn"?110:80+Math.floor(rnd(seed)*170);this.bots[i]=job;const T=trickOf(S);
    if(T){const e=({easy:.05,normal:.018,hard:.006})[lv]*(1+T.d*.3),r=x=>rnd(seed+x)+rnd(seed+x+9)-1;job.plan={a:T.sol[0]+r(1)*e,w:T.sol[1]*(1+r(2)*e*1.5)};job.at=k+wait;return}
    const ball={};for(const f of["x","y","z","rx","ry","rz","rm","sx","sy","sz","m"])ball[f]=b[f];this.brain({hole:S.H[S.hi]==="custom"?S.set.course:S.H[S.hi],opt:{speed:F.sp,cup:F.cr},q:{ball,tick:k+wait,level:lv,seed,rv:b.rv}}).then(r=>{if(this.bots[i]===job&&r){job.plan=r;job.at=Math.max(k+wait*.6,r.t)}}).catch(e=>{console.error("golf bot",e);if(this.bots[i]===job)delete this.bots[i]})})}
  useItem(i,b,k,now,lv){const S=this.S,F=this.F,it=ITEMS[b.it],key="u"+i;const w=this.last[key];if(!w||w[0]!==b.it){this.last[key]=[b.it,k+HZ*(1.5+rnd(k+i)*5)];return}if(k<w[1])return;w[1]=k+HZ*2;const G=nav(F.H),foes=F.B.map((c,q)=>({c,q,d:G.dist(c.x,c.z,c.y-.11)+c.n*1.5})).filter(o=>o.q!==i&&!S.dn[o.q]&&o.c.st<2&&!(o.c.gd>k)&&o.c.sh<=k).sort((a,b)=>a.d-b.d);const m={k:"i",i:b.it};
    if(["magnet","slipper","freeze","swap","reverse"].includes(it)){if(!foes.length)return;const mine=G.dist(b.x,b.z,b.y-.11);const f=it==="swap"?foes.find(o=>G.dist(o.c.x,o.c.z,o.c.y-.11)<mine-1.5):lv==="easy"?foes[Math.floor(rnd(k)*foes.length)]:foes[0];if(!f)return;m.q=f.q}
    else if(it==="blackhole"||it==="fakehole"){const f=foes[0];if(!f)return;const s=G.ahead(f.c.x,f.c.z,f.c.y-.11,1.6);if(!s)return;m.x=s.x;m.z=s.z;m.y=s.y}
    this.act(i,m,now)}
  /* ---------- the end of a hole ---------- */
  finish(now){const S=this.S,F=this.F,h=S.hi,T=trickOf(S),par=F.H.par;this.endAt=0;
    S.P.forEach((p,i)=>{if(!this.playing(i)&&!shared(S))return;const b=F.B[ballOf(S,i)],s=scoreOf(S,b),st=S.st[i];S.sc[h][i]=T?b.n:s;st.pen+=b.pen;if(b.st===3&&!T){if(b.n+b.pen===1)st.ace++;else if(s<par)st.bi++}});
    if(S.set.mode==="race"){const L=(S.fin||[]).filter(f=>f[2]===h).sort((a,b)=>a[1]-b[1]);L.forEach((f,j)=>{let k=j;while(k>0&&L[k-1][1]===f[1])k--;S.pt[h][f[0]]=RACEP[k]||0})}
    S.info=null;if(S.set.mode==="elim")this.eliminate();
    else if(S.tb){/* sudden death */const L=S.act,m=Math.min(...L.map(i=>S.sc[h][i]));S.win=L.filter(i=>S.sc[h][i]===m);S.info={k:"sd",w:S.win}}
    S.ph="sum";S.T=now+SUM;this.dirty=true}
  eliminate(){const S=this.S,h=S.hi,alive=S.P.map((p,i)=>i).filter(i=>S.P[i].out<0),here=S.act||alive;if(alive.length<2)return;const holes=S.H.length-h,k=S.act?S.need:Math.max(1,Math.min(alive.length-1,S.tb?1:Math.ceil((alive.length-1)/Math.max(1,holes))));const L=here.slice().sort((a,b)=>S.sc[h][b]-S.sc[h][a]),edge=S.sc[h][L[k-1]],sure=L.filter(i=>S.sc[h][i]>edge),tied=L.filter(i=>S.sc[h][i]===edge);let go=sure.slice(),need=k-sure.length;
    if(tied.length===need)go=go.concat(tied);else if(!S.act){/* the tied ones play a short extra hole */S.next={act:tied,need};}else{const tot=i=>this.total(i);tied.sort((a,b)=>tot(b)-tot(a)||rnd(S.seed+b)-rnd(S.seed+a));go=go.concat(tied.slice(0,need))}
    for(const i of go)S.P[i].out=h;S.info={k:"out",w:go,tie:S.next?tied:[]}}
  total(i){return this.S.sc.reduce((a,r)=>a+(r&&r[i]||0),0)}
  after(now){const S=this.S;if(S.set.mode==="elim"){if(S.next){const{act,need}=S.next;S.next=null;S.act=act;S.need=need;S.H.splice(S.hi+1,0,SHORT[Math.floor(rnd(S.seed+S.hi)*SHORT.length)]);return this.next(now,true)}S.act=null;if(S.P.filter(p=>p.out<0).length<2||S.hi>=S.H.length-1)return this.over();return this.next(now)}
    if(S.tb||S.hi>=S.H.length-1){const R=rank(S);if(!S.tb&&S.set.sd&&!S.set.course&&["classic","mystery","impossible"].includes(S.set.mode)){const top=R.filter(r=>r.pl===1).map(r=>r.i);if(top.length>1&&top.length<S.P.length+1){S.act=top;S.H.push(SHORT[Math.floor(rnd(S.seed+S.hi)*SHORT.length)]);return this.next(now,true)}}return this.over()}
    this.next(now)}
  over(){const S=this.S;S.ph="over";S.rk=rank(S);S.F=null;S.E=[];this.dirty=true}
  /* somebody pressed Next, or everybody did */
  hurry(now){const S=this.S;if(S.ph==="sum"&&S.T-now>.4){S.T=now+.3;this.dirty=true}else if(S.ph==="fly"&&S.t0-now>.5){S.t0=now+.4;S.T=S.t0;this.dirty=true}}
  gone(id,v){const p=this.S.P.find(p=>p.id===id);if(p&&!p.b&&p.gone!==(v?1:0)){p.gone=v?1:0;this.dirty=true}}
  /* what everybody receives */
  pub(){const S=this.S,F=this.F;this.dirty=false;if(F&&(S.ph==="play"||S.ph==="sum")){S.F=F.export(Math.max(0,F.tick-150));const t=S.F.t;S.E=F.ev.filter(e=>e.t>=t);if(F.ev.length>60)F.ev=F.ev.filter(e=>e.t>=F.oldest)}else{S.F=null;S.E=F?F.ev.slice():[]}return S}
}
/* the table: [{i, pl, v}]. Equal results share a place */
export function rank(S){const n=S.P.length,main=S.sc.map((r,h)=>({r,p:S.pt[h],h})).filter(x=>x.r&&x.r.some(v=>v!=null)),mode=S.set.mode;const sum=i=>main.reduce((a,x)=>a+(S.tb&&x.h===S.hi&&mode!=="elim"?0:x.r[i]||0),0),pts=i=>main.reduce((a,x)=>a+(x.p&&x.p[i]||0),0);let L;
  if(mode==="race"||mode==="trick")L=S.P.map((p,i)=>({i,v:pts(i),k:[-pts(i)]}));else if(mode==="elim")L=S.P.map((p,i)=>({i,v:sum(i),k:[p.out<0?-1e6:-p.out,p.out<0?0:S.sc[p.out]&&S.sc[p.out][i]||0,p.out<0?0:sum(i)]}));
  else if(mode==="team"){const t=[0,1].map(q=>{const L=S.P.map((p,i)=>i).filter(i=>S.P[i].tm===q);return S.set.team==="alt"?sum(L[0]):L.reduce((a,i)=>a+sum(i),0)});L=S.P.map((p,i)=>({i,v:t[p.tm],k:[t[p.tm]]}))}
  else L=S.P.map((p,i)=>({i,v:sum(i),k:[sum(i),S.win?S.win.includes(i)?0:1:0]}));
  const cmp=(a,b)=>{for(let j=0;j<a.k.length;j++)if(a.k[j]!==b.k[j])return a.k[j]-b.k[j];return 0};L.sort((a,b)=>cmp(a,b)||a.i-b.i);L.forEach((r,j)=>{r.pl=j&&!cmp(L[j-1],r)?L[j-1].pl:j+1});return L.map(({i,pl,v})=>({i,pl,v}))}
export {hole,holeOf,WORLDS,ITEMS,HZ,DT,newBall};
