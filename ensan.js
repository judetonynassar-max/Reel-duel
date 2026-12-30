/* Judos · Ensan Hayawan Shay2 — online party game (host phone referees, like the other Judos games) */
const gnWait=(cnt,go)=>{const N=J&&J.gameNight;if(!N||!N.host)return;const t0=Date.now();const iv=setInterval(()=>{if(!J.gameNight){clearInterval(iv);return}let c=0;try{c=cnt()}catch(e){}if(c>=N.n||(c>=2&&Date.now()-t0>60000)){clearInterval(iv);setTimeout(go,1500)}},700)};
let J=null,ROOT=null,UI=null,R=null,WD=null,AC=null,HT=null,CT=null,TT=null;
const ROUNDS=12,RN=()=>(S.st&&S.st.nr)||(S.hs&&S.hs.nr)||ROUNDS,ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CATS=[
 {k:"person",n:"Person",c:"#ffa6c6",d:"#8d2c50",f:"p",tl:-1},
 {k:"animal",n:"Animal",c:"#a6efb0",d:"#1c6a37",f:"g",tl:.6},
 {k:"object",n:"Object",c:"#9ed6ff",d:"#1d5686",f:"b",tl:-.6},
 {k:"food",n:"Food",c:"#ffc98a",d:"#8a5010",f:"o",tl:1},
 {k:"cities",n:"City or country",c:"#d6c2ff",d:"#553a9c",f:"v",tl:-.8}];
const ICON={
 person:'<circle cx="24" cy="15" r="9"/><path d="M7 43c1-10 8-15 17-15s16 5 17 15"/><path d="M20 17q4 4 8 0M20.500 12.500v.5M27.500 12.500v.5"/>',
 animal:'<path d="M24 24c7 0 11 6 11 11 0 6-7 5-11 5s-11 1-11-5c0-5 4-11 11-11z"/><ellipse cx="10.500" cy="22" rx="3.800" ry="5"/><ellipse cx="37.500" cy="22" rx="3.800" ry="5"/><ellipse cx="18" cy="12" rx="4" ry="5.500"/><ellipse cx="30" cy="12" rx="4" ry="5.500"/>',
 object:'<path d="M8 17 24 9l16 8v17l-16 8-16-8zM8 17l16 8 16-8M24 25v17M16 13l16 8"/>',
 food:'<path d="M8 21a16 12 0 0 1 32 0zM7 34h34a4 4 0 0 1-4 6H11a4 4 0 0 1-4-6zM7 28c4-4 6 3 10 0s6 3 10 0 6 3 14 0M18 15v.5M25 13v.5M31 16v.5"/>',
 cities:'<path d="M5 42V26h8v-9h8V8h9v15h6v-6h7v25zM25 14v.5M25 21v.5M17 24v.5M39 24v.5M20 42v-7h6v7"/>'};
const icon=(k,s=30)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const pic=(n,c="")=>`<img class="eh-pic ${c}" src="img/ensan/${n}.webp?v=1" alt="" draggable="false">`,kids=(a,b)=>`<div class="eh-kids">${pic(a)}${pic(b)}</div>`;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={view:"",code:"",host:false,off:0,lastClk:0,me:null,hs:null,st:null,rd:0,ans:{},full:null,locked:false,sent:0,paid:{},voted:{},spun:0,wheelRd:0,lastStage:""};

/* ---------------- words + validation ---------------- */
async function loadWords(){if(WD)return WD;const r=await fetch("ensan-words.json?v=3");const d=await r.json();WD={set:{},by:{},alias:{}};
  CATS.forEach(c=>{const L=d[c.k]||[];WD.set[c.k]=new Set(L);const b={};L.forEach(w=>{(b[w[0]]=b[w[0]]||[]).push(w)});WD.by[c.k]=b;WD.alias[c.k]=(d.alias||{})[c.k]||{}});
  Object.assign(WD.alias.cities,{
    "u a e":"united arab emirates","united states of america":"united states",
    "palestinian territories":"palestine","myanmar burma":"myanmar",
    "st lucia":"saint lucia","st kitts and nevis":"saint kitts and nevis",
    "st vincent and the grenadines":"saint vincent and the grenadines",
    "congo kinshasa":"democratic republic of the congo","congo brazzaville":"congo"
  });
  WD.dict=new Set(d.dict||[]);CATS.forEach(c=>(d[c.k]||[]).forEach(w=>w.split(" ").forEach(t=>WD.dict.add(t))));
  const bb={};(d.big||[]).forEach(w=>{(bb[w[0]]=bb[w[0]]||[]).push(w)});WD.fz={cities:bb};return WD}
const nrm=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
function sing(w){const o=[w];if(w.length>4&&w.endsWith("ies"))o.push(w.slice(0,-3)+"y");if(w.length>3&&w.endsWith("es"))o.push(w.slice(0,-2));if(w.length>2&&w.endsWith("s")&&!w.endsWith("ss"))o.push(w.slice(0,-1));return o}
function look(cat,n){const set=WD.set[cat],al=WD.alias[cat];for(const v of sing(n)){if(Object.prototype.hasOwnProperty.call(al,v))return al[v];if(set.has(v))return v}
  if(cat==="person"){const f=n.split(" ")[0];if(f!==n)for(const v of sing(f))if(set.has(v))return v}return null}
function lev(a,b,lim){if(Math.abs(a.length-b.length)>lim)return lim+1;let pp=null,p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<mn)mn=v}if(mn>lim)return lim+1;pp=p;p=c}return p[b.length]}
function fuzzy(cat,n){if(n.length<5)return null;const lim=n.length>=10?2:1;let best=null,bd=lim+1;for(const w of(((WD.fz||{})[cat]||WD.by[cat])[n[0]]||[])){const d=lev(w,n,lim);if(d<bd){bd=d;best=w;if(d===1&&lim===1)break}}return bd<=lim?best:null}
function gib(n){const w=n.replace(/ /g,"");if(w.length<2)return true;if(w.length>2&&!/[aeiouy]/.test(w))return true;if(/([a-z])\1\1/.test(w))return true;if(/([a-z]{2,3})\1\1/.test(w))return true;if(w.length>3&&/^([a-z]{2})\1/.test(w)&&!WD.set.person.has(w))return true;if(/[^aeiouy\s]{5,}/.test(w))return true;
  if(w.length>5&&/[qxzjkvw]{2}/.test(w))return true;return false}
export function judge(cat,raw,L){const n=nrm(cat==="cities"?String(raw||"").replace(/&/g," and "):raw);if(!n)return{s:"empty"};if(n[0]!==L.toLowerCase())return{s:"letter",c:n};
  let c=look(cat,n);if(c)return{s:"ok",c};if(gib(n))return{s:"word",c:n};
  for(const o of CATS)if(o.k!==cat&&look(o.k,n))return{s:"cat",c:n,o:o.k};const real=n.split(" ").every(t=>sing(t).some(v=>WD.dict.has(v)));if(!real){c=fuzzy(cat,n);if(c)return{s:"ok",c,fix:1};if(cat!=="person"&&cat!=="cities")return{s:"word",c:n}}
  const sg=sing(n);return{s:"q",c:sg[sg.length-1]}}
const NAMEV={mohamed:"mohammad",mohammed:"mohammad",muhammad:"mohammad",muhammed:"mohammad",mohamad:"mohammad",ahmed:"ahmad",youssef:"yousef",yusuf:"yousef",youssif:"yousef",omer:"omar",khaled:"khalid",kareem:"karim",tarik:"tarek",hisham:"hicham",hussain:"hussein",husein:"hussein",layla:"leila",laila:"leila",yasmine:"yasmin",yasmina:"yasmin",noor:"nour",sarah:"sara",mariam:"maryam",myriam:"maryam",zainab:"zeinab",jihane:"jihan",elie:"elias"};
export function gkey(cat,c){let k=String(c||"").replace(/[ -]/g,"");if(cat==="person"&&NAMEV[k])k=NAMEV[k];
  k=k.replace(/([^aeiou])re$/,"$1er").replace(/our$/,"or").replace(/ise$/,"ize").replace(/yse$/,"yze").replace(/ae/g,"e").replace(/ph/g,"f").replace(/ghurt$/,"gurt");return k}
const WHY={empty:"Empty",letter:"Wrong letter",word:"Not a word",cat:"Wrong category",q:"Not in our word list",nol:"Not in our list",rej:"Voted out"};

/* ---------------- sound ---------------- */
function snd(k){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t=AC.currentTime;
  const N=(f,d,ty="square",v=.07,at=0,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g);g.connect(AC.destination);o.start(t+at);o.stop(t+at+d+.03)};
  ({tick:()=>N(1500,.025,"square",.035),land:()=>{N(523,.15,"square",.08);N(784,.35,"square",.08,.12);N(1047,.4,"triangle",.06,.24)},beep:()=>N(880,.12,"sine",.12),go:()=>N(1320,.3,"sine",.14),
    stop:()=>{N(330,.55,"sawtooth",.13,0,70);N(165,.7,"square",.09,0,50);N(1200,.15,"square",.05,.02,300)},uni:()=>[523,659,784,1047].forEach((f,i)=>N(f,.13,"triangle",.1,i*.07)),
    dup:()=>{N(440,.11,"triangle",.1);N(440,.11,"triangle",.1,.14)},bad:()=>N(170,.32,"sawtooth",.09,0,80),vote:()=>N(660,.08,"sine",.1),rank:()=>N(300,.3,"sine",.07,0,900),
    win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>N(f,.2,"square",.07,i*.12)),sub:()=>N(720,.06,"sine",.07),ui:()=>N(600,.05,"sine",.06),wob:()=>N(200,.25,"triangle",.08,0,500)})[k]()}catch(e){}}

/* ---------------- room helpers ---------------- */
// Distinguish simultaneous tabs on one account while preserving the account
// seat for a player who refreshes. Older rooms continue to use account IDs.
const peers=()=>R?R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string").map(p=>{
  const seats=(S.host?S.hs:S.st)?.seats;
  return seats?.[p.peer]?{...p,by:seats[p.peer]}:p;
}):[];
const meP=()=>peers().find(p=>p.sameTab);
const myId=()=>{const m=meP();return m&&m.by||"me"};
/* hn: how often the game changed hands. The newest host is the host, also when the first one comes back */const hnOf=p=>p.presence.st&&p.presence.st.hn||0;
const hostP=()=>peers().filter(p=>p.presence.host).sort((a,b)=>hnOf(b)-hnOf(a)||(a.presence.jt||0)-(b.presence.jt||0))[0];
const byU=u=>peers().find(p=>p.by===u);
const hnow=()=>Date.now()+S.off;
const pinfo=u=>{const st=S.st,pp=byU(u);return(st&&st.pl&&st.pl[u])||(pp?{nm:pp.presence.nm,av:pp.presence.av,lk:pp.presence.lk}:{nm:"?",av:null})};
function av(u,sz=40){const i=pinfo(u);try{if(J.avOf)return J.avOf(i.av,i.nm,sz,i.lk)}catch(e){}return `<span class="eh-av" style="width:${sz}px;height:${sz}px">${esc((i.nm||"?")[0].toUpperCase())}</span>`}
const nmOf=u=>esc(pinfo(u).nm||"?");

async function enter(code,host){code=String(code).trim().toLowerCase();S.code=code;
  S.ansRd=S.locked=0;S.off=S.lastClk=0;S.connected=true;S.packet=null;S.receipts=null;S.votes=null;S.host=host;view(`<div class="eh-mid"><h1 class="eh-h">${host?"Opening a room":"Joining room"}</h1><p class="eh-s">Code ${code.toUpperCase()}</p></div>`);
  let RM=null;try{const c=window.claude;RM=c&&c.use?await c.use("room"):null}catch(e){}
  if(!RM)return view(`<div class="eh-mid"><h1 class="eh-h">Can't reach the game server</h1><p class="eh-s">Check your internet and try again.</p><button class="eh-btn" data-a="menu">Back</button></div>`);
  try{R=await Promise.race([RM.join("ensan-"+code),new Promise((_,j)=>setTimeout(()=>j(new Error("t")),12000))])}catch(e){return view(`<div class="eh-mid"><h1 class="eh-h">Couldn't open that room</h1><button class="eh-btn" data-a="menu">Back</button></div>`)}
  const me=J.me||{};R.presence({nm:String(J.name?J.name():"Player").slice(0,16),av:me.av||null,lk:me.look&&Object.keys(me.look).length?me.look:null,host,jt:Date.now(),rdy:!!host}).catch(()=>{});
  if(host){S.hs={ph:"lobby",cfg:{dur:J.gameNight?Math.max(30,60-10*(J.gameNight.lv||0)):60,classic:false},gid:Date.now().toString(36)};if(J.gameNight)S.hs.nr=J.gameNight.rounds||10;pub();HT=setInterval(htick,200);if(J.gameNight)gnWait(()=>peers().length,()=>{if(R&&S.hs&&S.hs.ph==="lobby")hstart()})}
  R.onWriteError?.(()=>toast("Room update failed. Check your connection and rejoin."));
  R.onConnection?.(ok=>{
    const wasOffline=S.connected===false;
    S.connected=ok;
    if(ok&&wasOffline&&S.host&&S.hs?.ph==="lock"){
      S.hs.e=Math.max(S.hs.e,Date.now()+5000);
    }
    if(!ok)S.lastSend=0;
    if(ok&&S.host)pub();
    if(S.st?.ph==="lobby"||!S.st)render();
  });
  R.onPeers(onPeers);let lone=0;CT=setInterval(()=>{clock();if(!S.host&&S.st&&++lone%10===0){if(hostP()){S.goneAt=0;S.missAt=0}else{S.missAt=S.missAt||Date.now();if(S.connected!==false&&Date.now()-S.missAt>7000&&takeOver())return;if(S.goneAt)onPeers()}}},200)}
function leave(){clearInterval(HT);clearInterval(CT);HT=CT=null;if(R)try{R.leave()}catch(e){}R=null;S.st=S.hs=S.lastSnapshot=S.packet=S.receipts=S.votes=null;S.view=""}
// Keep the referee's full answer records local. Send only what this screen needs.
function roomState(st){
  if(!st.order)return st;
  const {pl,res,stats,hist,...out}=st;
  for(const key of ["tot","prev"])if(st[key])out[key]=st.order.map(u=>st[key][u]);
  out.names=st.order.map(u=>pl[u].nm);
  if(st.ph==="final")out.stats=stats;
  if(st.ph==="board")out.stats=Object.fromEntries(st.order.map(u=>[u,{u:stats[u].u,d:stats[u].d}]));
  if(["vote","rev","table","board"].includes(st.ph)){
    out.points=st.order.map(u=>res.rp[u]||0);
    if(st.ph!=="board")out.rows=st.order.map(u=>res.cells[u].map((x,i)=>{
      if(!x.a||(st.ph==="vote"&&x.s!=="q")||(st.ph==="rev"&&i!==st.ci))return null;
      return [x.a,x.s,x.p,x.g||0];
    }));
  }
  return out;
}
function readState(st){
  if(!st||!st.names)return st;
  const players=new Map(peers().map(p=>[st.seats?.[p.peer]||p.by,p]));
  const out={...st,pl:{}},res={L:st.L,rp:{},q:[],cells:{}};
  st.order.forEach((u,k)=>{
    const peer=players.get(u);
    for(const key of ["tot","prev"])if(Array.isArray(st[key])){
      if(!k)out[key]={};
      out[key][u]=st[key][k];
    }
    out.pl[u]={av:peer?.presence.av,lk:peer?.presence.lk,nm:st.names[k]};
    if(st.points)res.rp[u]=st.points[k];
    if(st.rows)res.cells[u]=st.rows[k].map((row,i)=>{
      const [a,s,p,g]=row||["","empty",0,0];
      if(s==="q")res.q.push(u+"|"+i);
      return {a,s,p,g};
    });
  });
  if(st.points)out.res=res;
  return out;
}
function pub(){if(R&&S.host)R.presence({st:roomState(S.hs),clk:Date.now()}).catch(()=>{})}
function hset(p){S.retryAt=Date.now()+1300;S.hs=Object.assign({},S.hs,p);
  S.hs.syncing=needsAck(S.hs);
  pub();S.st=S.hs;render();syncControls(S.hs)}

const shiftT=(o,d)=>typeof o==="number"?(o>1.6e12&&o<4e12?o+d:o):Array.isArray(o)?o.map(x=>shiftT(x,d)):o&&typeof o==="object"?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,shiftT(v,d)])):o;
/* the host is gone for good: the friend who has been here longest goes on with the same points. A round that was being counted is counted again from the answers, which every phone still has */
function takeOver(){const st=S.st,first=peers().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];if(S.host||!R||!st||st.ph==="final"||!first||!first.sameTab||J.gameNight)return false;
  const h=shiftT(st,-S.off),now=Date.now();S.off=0;S.host=true;S.goneAt=0;S.missAt=0;h.hn=(h.hn||0)+1;if(h.order){h.hist=[];h.stats=Object.fromEntries(h.order.map(u=>[u,{u:0,d:0,v:0,x:0,rj:0,sp:[]}]))}
  S.hs=h;S.st=h;S.view="";clearInterval(HT);HT=setInterval(htick,200);R.presence({host:true}).catch(()=>{});toast("The host left. You keep the game going");
  if(["stop","lock","vote"].includes(h.ph))hset({ph:"lock",t:now,e:now+6000,received:"",res:null});else if(["rev","table","board"].includes(h.ph)){if(h.rd>=RN())hset({ph:"final",t:now,res:null});else nextSpin(h.rd+1)}else{if(h.e&&h.e<now+2000)h.e=now+2000;hset({})}return true}
function onPeers(){const h=hostP();if(S.host&&h&&!h.sameTab&&hnOf(h)>(S.hs&&S.hs.hn||0)){S.host=false;clearInterval(HT);HT=null;S.hs=null;S.lastClk=0;S.lastSnapshot=null;R.presence({host:false,st:null}).catch(()=>{})}
  if(!S.host&&h){const P=h.presence;if(typeof P.clk==="number"&&P.clk!==S.lastClk){S.lastClk=P.clk;S.off=globalThis.JHOST?globalThis.JHOST(P,P.clk-Date.now()):P.clk-Date.now()}
    // Other players can vote without changing the host snapshot.
    if(P.st!==S.lastSnapshot||!S.st){S.st=readState(P.st)||null;S.lastSnapshot=P.st}}
  if(S.host){
    S.st=S.hs;
    if(["write","stop","lock","vote"].includes(S.hs?.ph))collect(S.hs);
  }
  if(!h&&S.st&&S.st.ph!=="final"&&!S.host){if(["write","stop","lock"].includes(S.st.ph)){/* you may finish writing, but nobody waits for ever for a host who is gone */S.goneAt=S.goneAt||Date.now();if(Date.now()-S.goneAt<20000&&Date.now()+S.off<(S.st.e||0)+4000)return;}S.view="";return view(`<div class="eh-mid"><h1 class="eh-h">Waiting for the host</h1><p class="eh-s">Reconnecting to the room…</p><button class="eh-btn" data-a="menu">Back</button></div>`)}
  render();
  if(!S.host&&h&&S.st?.order?.includes(myId())&&needsAck(S.st)){
    const ack=screenKey(S.st);
    if(S.ack!==ack||(S.st.syncing&&Date.now()-S.ackAt>1100)){
      S.ack=ack;S.ackAt=Date.now();
      R.presence({ack}).catch(()=>{});
    }
  }}
const needsAck=st=>["vote","rev","table","board","final"].includes(st.ph);
const screenKey=st=>roundKey(st)+":"+st.ph+":"+st.ci;
function syncControls(st){
  if(!S.host||!needsAck(st))return;
  const button=UI.querySelector('[data-a="next"],[data-a="again"]');
  if(button)button.disabled=st.syncing;
}
function retryScreen(st,now){
  if(!st.syncing)return false;
  const current=peers(),key=screenKey(st);
  const seen=new Set(current.filter(p=>p.sameTab||p.presence.ack===key).map(p=>p.by));
  // Only a seat absent from room presence may time out. A connected phone
  // must confirm this exact round, screen and category before we advance.
  const missing=st.order.filter(u=>!seen.has(u));
  if(missing.length&&(now-st.t<15000||missing.some(u=>current.some(p=>p.by===u)))){
    if(now>=S.retryAt){S.retryAt=now+1300;pub()}
    return true;
  }
  if(st.e>0&&st.ph!=="final")st.e+=now-st.t;
  st.syncing=false;
  syncControls(st);
  pub();
  return false;
}

/* ---------------- host referee ---------------- */
const roundKey=st=>st.gid+":"+st.rd;
function inOrder(){return S.hs.order||[]}
function nextSpin(rd){const o=inOrder(),now=Date.now();hset({ph:"spin",rd,sp:o[(rd-1)%o.length],L:null,t:now,e:now+10000,stopBy:null,res:null,ci:0})}
function hstart(){
  if(!S.host||S.hs?.ph!=="lobby"||S.connected===false)return;
  const ps=peers().sort((a,b)=>a.presence.jt-b.presence.jt);
  if(!ps.length||!ps.some(p=>p.sameTab)||ps.length>(J.gameNight?12:10))return;
  if(!J.gameNight&&ps.some(p=>!p.sameTab&&!p.presence.rdy))return;
  const pl={},seats={};
  for(const p of ps){
    if(ps.some(q=>q!==p&&q.by===p.by))seats[p.peer]=p.peer;
  }
  S.hs.seats=seats;
  for(const p of ps)pl[seats[p.peer]||p.by]={nm:p.presence.nm,av:p.presence.av||null,lk:p.presence.lk||null};
  const order=ps.map(p=>seats[p.peer]||p.by);const z={};order.forEach(u=>z[u]=0);
  S.hs=Object.assign({},S.hs,{order,pl,used:[],tot:z,prev:null,stats:Object.fromEntries(order.map(u=>[u,{u:0,d:0,v:0,x:0,rj:0,sp:[]}])),gid:Date.now().toString(36),hist:[]});nextSpin(1)}
// Keep original, locked submissions even when a player disconnects before scoring.
function collect(st){
  if(S.collectKey!==roundKey(st)||!S.receipts){
    S.collectKey=roundKey(st);S.receipts=new Map();S.votes=new Map();
  }
  for(const p of peers()){
    if(!st.order.includes(p.by))continue;
    const {ans,vote}=p.presence;
    if(ans?.gid===st.gid&&ans.rd===st.rd&&Array.isArray(ans.a)&&!S.receipts.has(p.by))S.receipts.set(p.by,ans);
    if(vote?.gid===st.gid&&vote.rd===st.rd&&vote.v)S.votes.set(p.by,vote.v);
  }
}
function tickLock(st,now){
  collect(st);
  const received=st.order.map(u=>S.receipts.has(u)?"1":"0").join("");
  if(!received.includes("0")){hcompute();return}
  /* somebody who left the room, or a phone that stays silent, does not stop the game for the others */
  const here=new Set(peers().map(p=>p.by)),gone=st.order.every((u,i)=>received[i]==="1"||!here.has(u));if(now>st.e+(gone?4000:20000)){hcompute();return}
  if(st.received!==received||now>=S.retryAt){st.received=received;S.retryAt=now+1300;pub()}
}
function htick(){if(!S.host||!R||!S.hs||S.connected===false)return;const st=S.hs,now=Date.now();
  if(needsAck(st)&&retryScreen(st,now))return;
  switch(st.ph){
   case"spin":{const pp=byU(st.sp);if((pp&&pp.presence.spin===roundKey(st))||!pp||now>=st.e){const left=ABC.filter(l=>!st.used.includes(l));const L=left[Math.floor(Math.random()*left.length)];
     hset({ph:"wheel",L,used:st.used.concat(L),auto:!(pp&&pp.presence.spin===roundKey(st)),t:now,e:now+4800})}break}
   case"wheel":if(now>=st.e)hset({ph:"count",t:now,e:now+3200});break;
   case"count":if(now>=st.e)hset({ph:"write",t:now,e:now+(st.cfg.dur||60)*1000});break;
   case"write":{const s=peers().find(p=>p.presence.stop===roundKey(st)&&st.order.includes(p.by));
     if(s)hset({ph:"stop",stopBy:s.by,t:now,e:now+(st.cfg.classic?300:3000)});else if(now>=st.e)hset({ph:"lock",t:now,e:now+10000,received:""});break}
   case"stop":if(now>=st.e)hset({ph:"lock",t:now,e:now+10000,received:""});break;
   case"lock":tickLock(st,now);break;
   case"vote":{
     collect(st);
     const all=st.res.q.every(id=>st.order.every(u=>u===id.split("|")[0]||S.votes.get(u)?.[id]!=null));
     if(all||now>=st.e)hscore();break}
   case"rev":if(now>=st.e){if(st.ci<CATS.length-1)hset({ci:st.ci+1,t:now,e:now+revDur()});else hset({ph:"table",t:now,e:now+11000})}break;
   case"table":if(now>=st.e)hset({ph:"board",t:now,e:now+9000});break;
   case"board":if(now>=st.e){if(st.rd>=RN())hset({ph:"final",t:now});else nextSpin(st.rd+1)}break}}
const revDur=()=>2600+600*inOrder().length;
function hcompute(){const st=S.hs,L=st.L,cells={},q=[];collect(st);
  st.received=st.order.map(u=>S.receipts.has(u)?"1":"0").join("");
  st.order.forEach(u=>{const a=S.receipts.get(u);
    cells[u]=CATS.map((c,ci)=>{const raw=a&&Array.isArray(a.a)?String(a.a[ci]||"").slice(0,40):"";const j=judge(c.k,raw,L);if(j.s==="q")q.push(u+"|"+ci);return{a:raw.trim(),s:j.s,c:j.c||"",o:j.o||null,p:0}});
    cells[u].t=a&&typeof a.t==="number"?a.t:null});
  const res={L,cells,q,rp:{}};
  if(q.length&&st.order.length>1){hset({ph:"vote",res,t:Date.now(),e:Date.now()+Math.min(90000,Math.max(20000,8000+4000*q.length))})}else{S.hs.res=res;q.forEach(id=>{const[u,ci]=id.split("|");res.cells[u][ci].s="nol"});hscore()}}
function hscore(){const st=S.hs,res=st.res,now=Date.now();
  res.q.forEach(id=>{const[u,ci]=id.split("|"),cell=res.cells[u][ci];if(cell.s!=="q")return;let y=0,n=0;
    st.order.forEach(v=>{if(v===u)return;const value=S.votes.get(v)?.[id];if(value!=null){value?y++:n++}});
    const ok=y>n||(y===n&&myId()!==u&&!!S.votes.get(myId())?.[id]);
    cell.s=ok?"acc":"rej";cell.y=y;cell.n=n});
  const tot=Object.assign({},st.tot),stats=JSON.parse(JSON.stringify(st.stats)),prevRank=ranks(st.tot);
  CATS.forEach((c,ci)=>{const g=Object.create(null);st.order.forEach(u=>{const x=res.cells[u][ci];if(x.s==="ok"||x.s==="acc"){const k=gkey(c.k,x.c);(g[k]=g[k]||[]).push(u)}});
    let gi=0;Object.values(g).forEach(us=>{const dup=us.length>1;if(dup)gi++;us.forEach(u=>{const x=res.cells[u][ci];x.p=dup?5:10;if(dup)x.g=gi;stats[u][dup?"d":"u"]++;stats[u].v++})});
    st.order.forEach(u=>{const x=res.cells[u][ci];if(!["ok","acc"].includes(x.s)&&x.s!=="empty")stats[u].x++;if(x.s==="rej"||x.s==="nol")stats[u].rj++})});
  st.order.forEach(u=>{res.rp[u]=res.cells[u].reduce((a,x)=>a+x.p,0);tot[u]=(tot[u]||0)+res.rp[u];const t=res.cells[u].t;if(t!=null&&CATS.every((c,ci)=>res.cells[u][ci].a))stats[u].sp.push(t)});
  hset({ph:"rev",res,tot,stats,prev:prevRank,ci:0,t:now,e:now+revDur()})}
function ranks(tot){const r={};Object.keys(tot||{}).forEach(u=>{r[u]=1+Object.keys(tot).filter(v=>tot[v]>tot[u]).length});return r}

/* ---------------- client: clock + per-phase actions ---------------- */
function clock(){const st=S.st;if(!st)return;const left=Math.max(0,Math.ceil((st.e-hnow())/1000));
  if(UI&&UI.dataset){
    if(st.syncing&&hnow()-st.t>1500)UI.dataset.waiting="Waiting for everyone to load this screen…";
    else if(UI.dataset.waiting)delete UI.dataset.waiting;
  }
  UI&&UI.querySelectorAll("[data-tm]").forEach(el=>{const text=st.syncing?"…":st.ph==="write"?fmt(left):String(left);if(el.textContent!==text)el.textContent=text;el.classList.toggle("hot",st.ph==="write"&&left<=10)});
  if(st.ph==="write"&&left<=5&&left>0&&S.lastBeep!==left){S.lastBeep=left;snd("tick")}
  if(st.ph==="count"){const n=Math.max(1,Math.ceil((st.e-hnow())/1000));if(S.cnt!==n){S.cnt=n;const el=UI.querySelector(".eh-cnt");if(el){el.textContent=n;el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}snd(n===1?"go":"beep")}}
  if(st.ph==="vote"&&S.ballot?.gid===st.gid&&S.ballot.rd===st.rd&&Date.now()-S.voteSent>=1600)sendVote();
  if(st.ph==="lock"&&S.packet&&S.packet.gid===st.gid&&S.packet.rd===st.rd){
    const received=st.received||"",got=received[st.order.indexOf(myId())]==="1";
    if(!got&&S.connected!==false&&Date.now()-S.lastSend>=1200)submit();
    const status=UI.querySelector(".eh-lockov span");
    if(status)status.textContent=S.connected===false?"Offline · reconnecting…":got?
      "Answers received · "+(received.split("1").length-1)+"/"+st.order.length+" submitted":"Sending your answers…";
  }
  if(st.ph==="lock"&&S.host){
    const skip=UI.querySelector("[data-a=skipMissing]");
    if(skip){
      skip.hidden=Date.now()<st.e;
      if(!skip.hidden)skip.textContent="Continue without "+st.order.filter(u=>!S.receipts?.has(u)).map(u=>pinfo(u).nm).join(", ");
    }
  }
  if((st.ph==="stop"||st.ph==="write")&&hnow()>=st.e)lockNow();
  if(st.ph==="stop"){const el=UI.querySelector(".eh-stopn");if(el)el.textContent=Math.max(0,Math.ceil((st.e-hnow())/1000))}}
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
// Keep only the latest draft, scoped to this browser tab, seat, room and round.
function draftId(st){return [S.code,roundKey(st),myId()].join(":")}
function saveDraft(st){
  try{sessionStorage.setItem("ensan.draft",JSON.stringify({key:draftId(st),a:S.ans,t:S.full}))}catch{}
}
function restoreDraft(st){
  S.ans={};S.full=null;
  try{
    const draft=JSON.parse(sessionStorage.getItem("ensan.draft"));
    if(draft?.key!==draftId(st))return;
    CATS.forEach((_,i)=>{if(typeof draft.a?.[i]==="string")S.ans[i]=draft.a[i].slice(0,40)});
    if(Number.isFinite(draft.t))S.full=draft.t;
  }catch{}
}
function submit(){
  S.lastSend=Date.now();
  R?.presence({ans:S.packet}).catch(()=>{});
}
function lockNow(){
  const st=S.st;
  if(!st||S.locked===st.rd||!st.order.includes(myId()))return;
  S.locked=st.rd;
  UI.querySelectorAll(".eh-in").forEach(i=>{S.ans[i.dataset.ci]=i.value;i.disabled=true;i.blur()});
  saveDraft(st);
  S.packet={gid:st.gid,rd:st.rd,a:CATS.map((c,i)=>S.ans[i]||""),t:S.full};
  submit();
  const ov=UI.querySelector(".eh-lockov");if(ov)ov.classList.add("on")
}

/* ---------------- players on their podiums ---------------- */
/* each player's own Judos character, drawn once per mood and kept as a small see-through picture */
const FIG=new Map(),FIGQ=[];let FIGMOD=null,FIGBUSY=0;
const MOOD={calm:[[0,0,-.2],[0,0,.2],[0,-.06,0],0],write:[[-1.05,0,.3],[-1.1,0,-.25],[.2,.05,.04],0],yay:[[0,0,-2.5],[0,0,2.5],[-.12,0,.05],.8],sad:[[-2.4,0,.55],[-2.4,0,-.55],[.1,0,-.06],.55]};
const NOPIC="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAEAAQAAAgJEAQA7";
function figLook(u){const i=pinfo(u);if(i.lk&&Object.keys(i.lk).length)return i.lk;const n=[...String(i.nm||"?")].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);return{skin:n%6,hair:["short","b07","g20","afro"][n%4],top:"tee",tc:["#E63946","#1D9BFF","#FFD23F","#2FD46B","#FF4F8B","#FF8A3D"][(n>>3)%6]}}
function fig(u,mood){const k=mood+"|"+JSON.stringify(figLook(u));if(!FIG.has(k)&&!FIGQ.includes(k)){FIGQ.push(k);figPump()}return `<img class="eh-fig" data-fk="${encodeURIComponent(k)}" src="${FIG.get(k)||NOPIC}" alt="" draggable="false">`}
async function figPump(){if(FIGBUSY)return;FIGBUSY=1;let ren=null;
  try{if(!FIGMOD)FIGMOD=await Promise.all([import("./avatar3d.js?v=9"),import("./judosfree.js?v=2"),import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")]);
    const[A,F,T]=FIGMOD;ren=F.own(T,new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true}));ren.setSize(250,300);ren.toneMapping=T.ACESFilmicToneMapping;
    const sc=new T.Scene();sc.environment=A.makeEnv(T,ren);const dl=new T.DirectionalLight(0xfff4e0,1.7);dl.position.set(-2,4,5);sc.add(dl,new T.HemisphereLight(0xffffff,0xd9c8a0,.55));
    const cam=new T.PerspectiveCamera(30,250/300,.1,50);cam.position.set(0,2.05,5.3);cam.lookAt(0,1.86,0);
    while(FIGQ.length&&ROOT){const look=FIGQ[0].slice(FIGQ[0].indexOf("|")+1),mine=FIGQ.filter(k=>k.slice(k.indexOf("|")+1)===look);
      try{const a=A.buildAvatar(T,A.clean(JSON.parse(look))),P=a.userData.P;sc.add(a);const m=new T.Group(),e=new T.SphereGeometry(1,24,18),put=(c,y,z,x,h,d)=>{const o=new T.Mesh(e,new T.MeshStandardMaterial({color:c,roughness:.6}));o.position.set(0,y,z);o.scale.set(x,h,d);m.add(o)};
        put("#3a0a12",0,0,.17,.2,.07);put("#e8546a",-.095,.03,.11,.075,.05);put("#ffffff",.125,.035,.115,.04,.04);m.position.set(0,-.245,.42);m.rotation.x=.12;P.head.add(m);
        for(const k of mine){const q=MOOD[k.slice(0,k.indexOf("|"))]||MOOD.calm;P.arms[0].rotation.set(...q[0]);P.arms[1].rotation.set(...q[1]);P.head.rotation.set(...q[2]);m.visible=q[3]>0;m.scale.set(.6+.6*q[3],q[3]*1.2,1.1);ren.render(sc,cam);FIG.set(k,ren.domElement.toDataURL("image/webp",.85))}
        sc.remove(a)}catch(err){mine.forEach(k=>FIG.set(k,NOPIC))}
      mine.forEach(k=>{FIGQ.splice(FIGQ.indexOf(k),1);ROOT&&ROOT.querySelectorAll("img[data-fk]").forEach(im=>{if(im.dataset.fk===encodeURIComponent(k))im.src=FIG.get(k)})});
      await new Promise(r=>setTimeout(r,20))}
  }catch(e){FIGQ.length=0}
  if(ren)ren.release();FIGBUSY=0;if(!ROOT)FIGQ.length=0;else if(FIGQ.length)figPump()}
/* o: mood, top (what floats above), score, sub (small line), h (podium height 0..1), c (extra class), d (delay) */
const pod=(u,o={})=>`<div class="eh-pod1 ${o.c||""} ${u===myId()?"me":""}" data-u="${esc(u)}" style="--h:${o.h||0};--dl:${o.d||0}s;${o.st||""}">${o.top||""}${fig(u,o.mood||"calm")}<div class="eh-lec"><b>${nmOf(u)}</b><strong>${o.score==null?0:o.score}</strong>${o.sub?`<i>${o.sub}</i>`:""}</div></div>`;
/* how many podiums side by side: phone held up, phone on its side */
const pods=(list,cls="")=>{const n=list.length;return `<div class="eh-pods ${cls} ${n>6?"many":""}" style="--p:${n<4?n:n===4?2:n<7?3:Math.ceil(n/2)};--l:${n<8?n:Math.ceil(n/2)};--n:${n}">${list.join("")}</div>`};
function countUp(el,a,b){if(!el||a===b){if(el)el.textContent=b;return}const t0=Date.now(),f=()=>{const k=Math.min(1,(Date.now()-t0)/600);el.textContent=Math.round(a+(b-a)*k);if(k<1&&el.isConnected)requestAnimationFrame(f)};f()}

/* ---------------- rendering ---------------- */
function view(html,cls){UI.className="eh-ui "+(cls||"");UI.innerHTML=html}
function render(){const st=S.st;
  if(st&&S.gameId!==st.gid){
    S.gameId=st.gid;S.voted={};S.packet=null;S.locked=S.spun=S.landRd=S.ansRd=0;S.view="";
  }
  if(!R)return;
  if(!st||st.ph==="lobby")return stage("lobby",lobby);
  const me=myId();
  if(st.order&&!st.order.includes(me)&&st.ph!=="final")return stage("spec"+st.ph+st.rd,()=>view(`<div class="eh-mid"><h1 class="eh-h">Game in progress</h1><p class="eh-s">Round ${st.rd}/${RN()}. You'll be in the next game.</p>${boardHTML(false)}<button class="eh-btn alt" data-a="leave">Leave room</button></div>`));
  switch(st.ph){
   case"spin":return stage("spin"+st.rd,()=>wheelView(false));
   case"wheel":return stage("wheel"+st.rd,()=>wheelView(true));
   case"count":return stage("count"+st.rd,countView);
   case"write":case"stop":case"lock":stage("write"+st.rd,writeView);if(st.ph==="stop")stopBanner();if(st.ph==="lock")lockNow();return;
   case"vote":return stage("vote"+st.rd,voteView);
   case"rev":return stage("rev"+st.rd+"-"+st.ci,revView);
   case"table":return stage("table"+st.rd,tableView);
   case"board":return stage("board"+st.rd,boardView);
   case"final":return stage("final"+st.gid,finalView)}}
function stage(key,fn){if(S.view===key&&key!=="lobby")return;if(S.view!==key)UI.scrollTop=0;S.view=key;try{fn()}catch(err){S.view="";throw err}}

function menu(){S.view="menu";leave();view(`<div class="eh-mid">
  ${logo()}<p class="eh-s">Person · Animal · Object · Food · City or country. One letter. Twelve rounds. Shout STOP.</p>
  <div class="eh-row"><button class="eh-btn big" data-a="create">Create a room</button></div>
  <div class="eh-row"><input id="eh-code" class="eh-code" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off" aria-label="Room code"><button class="eh-btn" data-a="join">Join</button></div>
  <p class="eh-s sm">2 to 10 players. Group Code Friends: make a room and send the link.</p>${kids("k1","k2")}</div>`,"menu")}
function logo(){return `<div class="eh-logo">${["ENSAN","HAYAWAN","SHAY2"].map((t,k)=>`<span style="--c:${CATS[[0,1,3][k]].c}">${t}</span>`).join("")}<i dir="rtl">إنسان حيوان شيء</i></div>`}
function lobby(){const st=S.st||{cfg:{dur:60,classic:false}},cfg=st.cfg||{dur:60},ps=peers().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)),me=meP(),host=S.host;
  const allR=S.connected!==false&&me&&ps.length<=(J.gameNight?12:10)&&ps.every(p=>p.sameTab||p.presence.rdy);
  view(`<div class="eh-lob">
   <div class="eh-lobl"><div class="eh-roomc"><span>Room code</span><b>${esc(S.code.toUpperCase())}</b><button class="eh-btn sm" data-a="invite">Invite friends</button></div>
    <div class="eh-set"><div class="eh-lbl">Round time ${host?"":"(host picks)"}</div><div class="eh-seg">${[30,60,90,120].map(d=>`<button ${host?"":"disabled"} class="${cfg.dur===d?"on":""}" data-a="dur" data-v="${d}">${d}s</button>`).join("")}</div>
     <div class="eh-lbl">STOP mode</div><div class="eh-seg"><button ${host?"":"disabled"} class="${!cfg.classic?"on":""}" data-a="classic" data-v="0">3 seconds to finish</button><button ${host?"":"disabled"} class="${cfg.classic?"on":""}" data-a="classic" data-v="1">Classic: instant lock</button></div>
     <div class="eh-lbl">Categories · 12 rounds</div><div class="eh-chips">${CATS.map(c=>`<span style="color:${c.c}">${icon(c.k,22)}${c.n}</span>`).join("")}</div></div></div>
   <div class="eh-lobr"><div class="eh-lbl">${S.connected===false?"Connecting…":!host&&!hostP()?"Waiting for host · Check code":"Players "+ps.length+"/"+(J.gameNight?12:10)}</div>${pods(ps.map(p=>pod(p.by,{mood:p.presence.host||p.presence.rdy?"yay":"calm",score:p.presence.host?"★":p.presence.rdy?"✓":"…",sub:p.presence.host?"Host":p.presence.rdy?"Ready":"Not ready",c:p.sameTab?"mine":""})),"lobby")}
    ${host?`<button class="eh-btn big" data-a="start" ${allR?"":"disabled"}>${ps.length<2?"Practice alone":allR?"Start game":"Waiting for players"}</button>`:`<button class="eh-btn big ${me&&me.presence.rdy?"alt":""}" data-a="ready" ${S.connected===false||!hostP()?"disabled":""}>${me&&me.presence.rdy?"Not ready":"I'm ready"}</button>`}
    <button class="eh-btn alt" data-a="leave">Leave room</button></div></div>`,"lob")}

function wheelSVG(st){const n=26,sg=360/n,r=150;let s="";ABC.forEach((l,i)=>{const a0=(i*sg-90)*Math.PI/180,a1=((i+1)*sg-90)*Math.PI/180;const used=st.used&&st.used.includes(l)&&!(st.ph==="wheel"&&st.L===l);
  const c=CATS[i%5].c;s+=`<path d="M0 0L${(r*Math.cos(a0)).toFixed(1)} ${(r*Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(r*Math.cos(a1)).toFixed(1)} ${(r*Math.sin(a1)).toFixed(1)}z" fill="${used?"#1d4a38":c}" fill-opacity="${used?.6:.24}" stroke="#f7f5ea" stroke-opacity=".8" stroke-width="1.6"/>`;
  const am=((i+.5)*sg-90)*Math.PI/180;s+=`<text x="${(124*Math.cos(am)).toFixed(1)}" y="${(124*Math.sin(am)).toFixed(1)}" transform="rotate(${(i+.5)*sg} ${(124*Math.cos(am)).toFixed(1)} ${(124*Math.sin(am)).toFixed(1)})" fill="${used?"#7fa694":c}" ${used?'text-decoration="line-through"':""} font-size="24" font-family="Cabin Sketch,sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central">${l}</text>`});
  return `<svg viewBox="-160 -160 320 320" class="eh-wsvg"><circle r="157" fill="#235c45" stroke="#f7f5ea" stroke-width="4" stroke-dasharray="90 2 40 1.500"/>${s}<circle r="40" fill="#2a6d52" stroke="#ffe26e" stroke-width="4"/><circle r="35" fill="none" stroke="#ffe26e" stroke-opacity=".5" stroke-width="1.500" stroke-dasharray="30 3 12 2"/><text y="1" fill="#ffe26e" font-size="23" font-family="Cabin Sketch,sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central">SPIN</text>
   ${Array.from({length:n},(_,i)=>{const a=(i*sg-90)*Math.PI/180;return `<circle cx="${(150*Math.cos(a)).toFixed(1)}" cy="${(150*Math.sin(a)).toFixed(1)}" r="2.6" fill="#f7f5ea"/>`}).join("")}</svg>`}
function wheelView(spinning){const st=S.st,me=myId(),mine=st.sp===me;
  view(`<div class="eh-wv"><div class="eh-wl"><div class="eh-rd">ROUND ${st.rd}/${RN()}</div>
   <p class="eh-big">${spinning?(st.auto?"The wheel spun itself!":`${mine?"You spun":nmOf(st.sp)+" spun"} the wheel!`):mine?"Your turn! Tap or drag the wheel":`${nmOf(st.sp)} is spinning`}</p>
   ${pods(st.order.map(u=>pod(u,{mood:u===st.sp?"yay":"calm",score:st.tot[u]||0,c:u===st.sp?"eh-spinner turn "+(spinning?"go":"wait"):""})),"mini")}
   ${spinning?"":`<p class="eh-s">${mine?"Spins by itself in":"Auto spin in"} <b data-tm>10</b>s</p>`}
   <div class="eh-used">${ABC.map(l=>`<i class="${st.used&&st.used.includes(l)&&!(spinning&&st.L===l)?"x":""}">${l}</i>`).join("")}</div></div>
   <div class="eh-wr"><div class="eh-ptr"></div><div class="eh-wheel ${mine&&!spinning?"mine":""}" id="eh-wheel" ${mine&&!spinning?'data-a="spin" role="button" aria-label="Spin the wheel"':""}>${wheelSVG(st)}</div></div></div>`,"wv");
  const wh=UI.querySelector("#eh-wheel");
  if(mine&&!spinning){let sx=null;wh.addEventListener("pointerdown",e=>{sx=[e.clientX,e.clientY]});wh.addEventListener("pointerup",e=>{if(sx&&Math.hypot(e.clientX-sx[0],e.clientY-sx[1])>20)doSpin()})}
  if(spinning&&st.L){const i=ABC.indexOf(st.L),sg=360/26,el=hnow()-st.t,dur=4400;const fin=360*7-((i+.5)*sg);
    if(el>=dur-200){wh.style.transform=`rotate(${fin}deg)`;landed()}else{wh.style.transform="rotate(0deg)";requestAnimationFrame(()=>requestAnimationFrame(()=>{wh.style.transition=`transform ${(dur-el)/1000}s cubic-bezier(.12,.72,.15,1)`;wh.style.transform=`rotate(${fin}deg)`}));
      let k=0,tt=0;const tick=()=>{if(S.view!=="wheel"+st.rd)return;const p=Math.min(1,(tt)/(dur-el));snd("tick");k++;const gap=40+Math.pow(p,2.2)*420;tt+=gap;if(tt<dur-el-80)setTimeout(tick,gap);else setTimeout(landed,Math.max(0,dur-el-tt+80))};tick()}}}
function doSpin(){const st=S.st;if(!st||st.ph!=="spin"||st.sp!==myId()||S.spun===st.rd)return;S.spun=st.rd;snd("wob");const w=UI.querySelector("#eh-wheel");if(w){w.style.transition="transform .5s ease-in";w.style.transform="rotate(200deg)"}R.presence({spin:roundKey(st)}).catch(()=>{})}
function landed(){const st=S.st;if(S.landRd===st.rd)return;S.landRd=st.rd;snd("land");const b=UI.querySelector(".eh-wl .eh-big");if(b)b.innerHTML=`It's <span class="eh-lt">${st.L}</span>!`;UI.querySelector(".eh-spinner")&&UI.querySelector(".eh-spinner").classList.add("cheer")}
function countView(){const st=S.st;S.cnt=0;S.ans={};S.full=null;S.locked=0;S.lastBeep=0;
  view(`<div class="eh-mid"><div class="eh-rd">ROUND ${st.rd}/${RN()}</div><p class="eh-big eh-the">The letter is</p><div class="eh-bigL">${st.L}</div><p class="eh-s">Everything starts with ${st.L}</p><div class="eh-cnt pop">3</div>
   ${pods((st.order||[]).map(u=>pod(u,{score:(st.tot||{})[u]||0})),"mini")}</div>`,"cv")}
function writeView(){const st=S.st;if(S.ansRd!==st.rd){S.ansRd=st.rd;restoreDraft(st)}
  view(`<div class="eh-wbar"><div class="eh-rd sm">${st.rd}/${RN()}</div><div class="eh-lb">${st.L}</div><div class="eh-tm" data-tm>${fmt(Math.ceil((st.e-hnow())/1000))}</div><button class="eh-stop" data-a="stop" disabled>STOP</button></div>
   <div class="eh-cards">${CATS.map((c,ci)=>`<label class="eh-card" style="--c:${c.c}"><span class="eh-ch">${icon(c.k,30)}<b>${c.n}</b></span>
     <input class="eh-in" data-ci="${ci}" value="${esc(S.ans[ci]||"")}" placeholder="${st.L}…" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="${ci<CATS.length-1?"next":"done"}"></label>`).join("")}${pods(st.order.map(u=>pod(u,{mood:"write",score:(st.tot||{})[u]||0})),"mini")}</div>
   <div class="eh-lockov"><b>Pens down!</b><span>Sending your answers…</span>${S.host?'<button hidden style="pointer-events:auto" class="eh-btn alt" data-a="skipMissing"></button>':""}</div><div class="eh-stopov"></div>`,"wr");
  UI.querySelectorAll(".eh-in").forEach(inp=>{inp.addEventListener("input",()=>{S.ans[inp.dataset.ci]=inp.value;const f=CATS.every((c,ci)=>(S.ans[ci]||"").trim());if(f&&S.full==null)S.full=Math.round(hnow()-S.st.t);if(!f)S.full=null;saveDraft(st);stopBtn()});
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();const nx=UI.querySelector(`.eh-in[data-ci="${+inp.dataset.ci+1}"]`);nx?nx.focus():inp.blur()}});
    inp.addEventListener("focus",()=>setTimeout(()=>inp.scrollIntoView({block:"nearest",behavior:"smooth"}),250))});
  stopBtn();if(st.ph!=="write"){if(st.ph==="lock")lockNow()}else setTimeout(()=>{const f=UI.querySelector(".eh-in");f&&f.focus()},120)}
function stopBtn(){const b=UI.querySelector(".eh-stop");if(!b)return;const f=CATS.every((c,ci)=>(S.ans[ci]||"").trim());b.disabled=!f||S.st.ph!=="write";b.classList.toggle("ready",f&&S.st.ph==="write")}
function stopBanner(){const st=S.st,ov=UI.querySelector(".eh-stopov");if(!ov||ov.dataset.rd==st.rd)return;ov.dataset.rd=st.rd;snd("stop");
  ov.innerHTML=`<div class="eh-stopc"><strong>STOP!</strong><span class="eh-red">${fig(st.stopBy,"yay")}</span><b>${st.stopBy===myId()?"You":nmOf(st.stopBy)} shouted STOP!</b>${st.cfg.classic?"":`<span>Finish up! <i class="eh-stopn">3</i></span>`}</div>`;ov.classList.add("on");stopBtn();
  setTimeout(()=>ov.classList.add("small"),1400)}
function voteView(){const st=S.st,me=myId(),res=st.res;
  view(`<div class="eh-vt"><div class="eh-hrow"><h2 class="eh-h2">Is this legit?</h2><span class="eh-pill">Letter ${st.L} · <b data-tm></b>s</span></div><p class="eh-s">Real words, but not in our list for that category. Accept only if it truly fits. A tie rejects it.</p>
   <div class="eh-vl">${res.q.map(id=>{const[u,ci]=id.split("|"),c=CATS[ci],x=res.cells[u][ci],own=u===me,v=S.voted[st.rd+":"+id];
     return `<div class="eh-vc eh-k${c.f}" style="--c:${c.c}"><span class="eh-ch">${icon(c.k,24)}<b>${c.n}</b></span><div class="eh-va">${av(u,34)}<b>${esc(x.a)}</b></div>
      ${own?`<i class="eh-s sm">Your answer: the others decide</i>`:`<div class="eh-vb"><button class="${v===1?"on":""}" data-a="vote" data-id="${id}" data-v="1">Accept</button><button class="${v===0?"on no":"no"}" data-a="vote" data-id="${id}" data-v="0">Reject</button></div>`}</div>`}).join("")}</div></div>`,"vtv");clock()}
function revView(){const st=S.st,res=st.res,ci=st.ci,c=CATS[ci],ord=st.order;const groupsC=["#ffe26e","#9ed6ff","#ffa6c6","#d6c2ff","#ffc98a"];
  view(`<div class="eh-rv"><div class="eh-rvh" style="--c:${c.c}">${icon(c.k,46)}<b>${c.n}</b><span class="eh-lb sm">${res.L}</span><i class="eh-s sm">${ci+1} of ${CATS.length}</i></div>
   ${pods(ord.map((u,k)=>{const x=res.cells[u][ci],ok=x.s==="ok"||x.s==="acc",cls=x.s==="empty"?"emp":!ok?"bad":x.g?"dup":"uni";
     return pod(u,{c:cls,mood:ok?"yay":x.s==="empty"?"sad":"sad",d:.25+k*.45,st:x.g?`--g:${groupsC[(x.g-1)%5]}`:"",score:before(u,ci),
      top:`<div class="eh-ans"><span>${x.a?esc(x.a):"—"}</span><em>${ok?(x.g?"Same answer":x.s==="acc"?"Voted in":"Unique"):WHY[x.s]||""}</em><u>${x.p?"+"+x.p:"0"}</u></div>`})}),"ehrev")}</div>`,"rvv");
  ord.forEach((u,k)=>{const x=res.cells[u][ci];setTimeout(()=>{if(S.view!=="rev"+st.rd+"-"+ci)return;snd(x.s==="empty"?"ui":["ok","acc"].includes(x.s)?(x.g?"dup":"uni"):"bad");
    const p=[...UI.querySelectorAll(".eh-pod1")].find(e=>e.dataset.u===u);if(p&&x.p){p.classList.add("got");countUp(p.querySelector(".eh-lec strong"),before(u,ci),before(u,ci+1))}},250+k*450+300)})}
/* the score on the podium just before category ci was read out */
function before(u,ci){const st=S.st;return (st.tot[u]||0)-(st.res.rp[u]||0)+st.res.cells[u].reduce((a,x,i)=>a+(i<ci?x.p:0),0)}
function tableView(){const st=S.st,res=st.res;
  view(`<div class="eh-tb"><div class="eh-hrow"><h2 class="eh-h2">Round ${st.rd} · Letter ${res.L}</h2>${S.host?`<button class="eh-btn sm" data-a="next">Next</button>`:`<span class="eh-pill"><b data-tm></b>s</span>`}</div>
   <div class="eh-tw"><table><thead><tr><th></th>${CATS.map(c=>`<th style="color:${c.c}">${c.n}</th>`).join("")}<th>Total</th></tr></thead><tbody>
   ${st.order.map((u,i)=>`<tr><td class="who">${av(u,28)}<b>${nmOf(u)}${st.received?.[i]==="0"?" · Not received":""}</b></td>${res.cells[u].map(x=>`<td class="${["ok","acc"].includes(x.s)?(x.g?"dup":"uni"):x.s==="empty"?"emp":"bad"}">${x.a?esc(x.a):"—"}<i>${x.p}</i></td>`).join("")}<td class="tot">${res.rp[u]}</td></tr>`).join("")}
   </tbody></table></div></div>`,"tbv");clock()}
function sorted(){const st=S.st;return st.order.slice().sort((a,b)=>st.tot[b]-st.tot[a])}
function boardHTML(full){const st=S.st;if(!st||!st.tot)return"";const rk=ranks(st.tot),pr=st.prev||{};
  return `<div class="eh-bd">${sorted().map(u=>{const d=(pr[u]||rk[u])-rk[u];const sx=st.stats?.[u];return `<div class="eh-br" data-u="${esc(u)}"><span class="eh-rk">${rk[u]}</span>${av(u,36)}<b>${nmOf(u)}</b>
    ${full?`<span class="eh-mv ${d>0?"up":d<0?"dn":""}">${d>0?"▲"+d:d<0?"▼"+(-d):"–"}</span><span class="eh-rp">+${st.res?st.res.rp[u]||0:0}</span><span class="eh-ud">${sx.u} unique · ${sx.d} shared</span>`:""}<span class="eh-tt">${st.tot[u]}</span></div>`}).join("")}</div>`}
function boardView(){const st=S.st,next=st.rd<RN()?st.order[st.rd%st.order.length]:null;const pr=st.prev||{},rk=ranks(st.tot),so=sorted(),top=Math.max(1,...so.map(u=>st.tot[u])),was=u=>st.tot[u]-(st.res?st.res.rp[u]||0:0);
  view(`<div class="eh-bv"><div class="eh-hrow"><h2 class="eh-h2">Leaderboard · round ${st.rd}</h2>${S.host?`<button class="eh-btn sm" data-a="next">Next</button>`:`<span class="eh-pill"><b data-tm></b>s</span>`}</div>
   ${pods(so.map((u,i)=>{const d=(pr[u]||rk[u])-rk[u];return pod(u,{mood:rk[u]===1&&st.tot[u]>0?"yay":st.res&&!st.res.rp[u]?"sad":"calm",h:was(u)/top,score:was(u),c:rk[u]===1?"first":"",
     top:`<div class="eh-plc">${rk[u]}${d?`<i class="${d>0?"up":"dn"}">${d>0?"▲"+d:"▼"+(-d)}</i>`:""}</div>`,sub:"+"+(st.res?st.res.rp[u]||0:0)})}),"tall")}<p class="eh-big sm">${next?`${next===myId()?"You spin":nmOf(next)+" spins"} the wheel next`:"Final results coming up!"}</p></div>`,"bvv");clock();
  setTimeout(()=>{if(S.view!=="board"+st.rd)return;UI.querySelectorAll(".eh-pod1").forEach(p=>{const u=p.dataset.u;p.style.setProperty("--h",st.tot[u]/top);countUp(p.querySelector(".eh-lec strong"),was(u),st.tot[u])});snd("rank")},700)}
function finalView(){const st=S.st,rk=ranks(st.tot),so=sorted(),me=myId(),n=st.order.length;
  const aw=(lab,desc,f,cmp)=>{let best=null,bv=null;st.order.forEach(u=>{const v=f(st.stats[u]);if(v==null)return;if(bv==null||cmp(v,bv)){bv=v;best=u}});return best&&bv?`<div class="eh-aw">${av(best,36)}<div><b>${lab}</b><span>${nmOf(best)} · ${desc(bv)}</span></div></div>`:""};
  const top=Math.max(1,st.tot[so[0]]),one=u=>pod(u,{mood:rk[u]<4?"yay":"calm",h:st.tot[u]/top,score:st.tot[u],c:rk[u]===1?"first":"",top:`<div class="eh-plc">${rk[u]}</div>`});
  const podium=pods([so[1],so[0],so[2]].filter(Boolean).map(one),"tall")+(n>3?pods(so.slice(3).map(one),"mini"):"");
  view(`<div class="eh-fv"><div class="eh-fl"><h2 class="eh-h2">${rk[me]===1?"You win!":nmOf(so[0])+" wins!"}</h2>${podium}<div class="eh-row">${S.host?`<button class="eh-btn" data-a="again">Play again</button>`:""}<button class="eh-btn alt" data-a="close">Return to Judos</button></div></div>
    <div class="eh-fr"><div class="eh-tw"><table><thead><tr><th>#</th><th></th><th>Points</th><th>Unique</th><th>Shared</th><th>Correct</th><th>Invalid</th></tr></thead><tbody>
     ${so.map(u=>{const x=st.stats[u];return `<tr class="${u===me?"me":""}"><td>${rk[u]}</td><td class="who">${av(u,26)}<b>${nmOf(u)}</b></td><td class="tot">${st.tot[u]}</td><td>${x.u}</td><td>${x.d}</td><td>${x.v}</td><td>${x.x}</td></tr>`}).join("")}</tbody></table></div>
     <div class="eh-aws">${aw("The Original",v=>v+" unique",x=>x.u,(a,b)=>a>b)}${aw("The Copycat",v=>v+" shared",x=>x.d,(a,b)=>a>b)}${aw("The Speedster",v=>(v/1000).toFixed(1)+"s average fill",x=>x.sp.length?x.sp.reduce((a,b)=>a+b,0)/x.sp.length:null,(a,b)=>a<b)}${aw("The Dictionary",v=>v+" valid",x=>x.v,(a,b)=>a>b)}${aw("The Wildcard",v=>v+" voted out",x=>x.rj,(a,b)=>a>b)}</div></div></div>`,"fvv");
  snd("win");const mid=S.code+":"+st.gid;if(!S.paid[mid]){S.paid[mid]=1;try{const r=J.result&&J.result("ensan",rk[me],n,mid,{real:n>1});if(r&&J.coinCard)setTimeout(()=>J.coinCard(r,"ensan"),1400)}catch(e){}}}

/* ---------------- actions ---------------- */
function sendVote(){
  S.voteSent=Date.now();
  R.presence({vote:S.ballot}).catch(()=>{});
}
function onAct(e){const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const a=b.dataset.a;
  if(a!=="spin")snd("ui");
  if(a==="create")return enter(Array.from({length:4},()=>"abcdefghjkmnpqrstuvwxyz23456789"[Math.random()*31|0]).join(""),true);
  if(a==="join"){const c=(UI.querySelector("#eh-code").value||"").trim().toLowerCase();if(!/^[a-z0-9]{4}$/.test(c))return toast("Enter the 4-letter room code");return enter(c,false)}
  if(a==="menu")return menu();
  if(a==="leave")return menu();
  if(a==="close")return close();
  if(a==="invite"){if(J.inviteFriend)return J.inviteFriend("ensan",S.code);const url=location.origin+location.pathname+"#ensan="+S.code;try{if(navigator.share)return navigator.share({title:"Ensan Hayawan Shay2",text:"Join my Ensan Hayawan Shay2 room on Judos: "+S.code.toUpperCase(),url}).catch(()=>{});navigator.clipboard.writeText(url);toast("Link copied")}catch(_){toast("Code: "+S.code.toUpperCase())}return}
  if(a==="ready"){const m=meP();R.presence({rdy:!(m&&m.presence.rdy)});return}
  if(a==="dur"&&S.host){S.hs.cfg=Object.assign({},S.hs.cfg,{dur:+b.dataset.v});hset({});return}
  if(a==="classic"&&S.host){S.hs.cfg=Object.assign({},S.hs.cfg,{classic:b.dataset.v==="1"});hset({});return}
  if(a==="start"&&S.host)return hstart();
  if(a==="spin")return doSpin();
  if(a==="stop"){const st=S.st;if(st.ph!=="write"||!CATS.every((c,ci)=>(S.ans[ci]||"").trim()))return;R.presence({stop:roundKey(st)}).catch(()=>{});b.classList.add("hit");snd("stop");return}
  if(a==="vote"){const st=S.st,id=b.dataset.id,v=+b.dataset.v;S.voted[st.rd+":"+id]=v;const all={};Object.keys(S.voted).forEach(k=>{const[r,...rest]=k.split(":");if(+r===st.rd)all[rest.join(":")]=S.voted[k]});
    S.ballot={gid:st.gid,rd:st.rd,v:all};sendVote();snd("vote");b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));return}
  if(a==="skipMissing"&&S.host&&S.hs.ph==="lock"&&Date.now()>=S.hs.e)return hcompute();
  if(a==="next"&&S.host&&!S.hs.syncing&&["rev","table","board"].includes(S.hs.ph)){S.hs.e=0;htick();return}
  if(a==="again"&&S.host&&!S.hs.syncing){S.hs={ph:"lobby",cfg:S.hs.cfg,gid:Date.now().toString(36)};pub();S.st=S.hs;S.view="";render();return}}
function toast(t){const d=document.createElement("div");d.className="eh-toast";d.textContent=t;ROOT.appendChild(d);setTimeout(()=>d.remove(),2200)}

/* ---------------- open / close ---------------- */
function fit(){if(!ROOT)return;const v=window.visualViewport;ROOT.style.height=(v?v.height:innerHeight)+"px";ROOT.style.top=(v?v.offsetTop:0)+"px"}
export function close(){leave();if(J&&J.closeMe===close)J.closeMe=null;removeEventListener("resize",fit);if(window.visualViewport){visualViewport.removeEventListener("resize",fit);visualViewport.removeEventListener("scroll",fit)}
  if(ROOT){ROOT.remove();ROOT=null}document.body.classList.remove("yk-open");J&&J.onClose&&J.onClose()}
export async function open(judos){J=judos;if(document.getElementById("ehs"))return;ROOT=document.createElement("div");ROOT.id="ehs";ROOT.innerHTML=`<style>${CSS}</style>`;document.body.appendChild(ROOT);document.body.classList.add("yk-open");
  UI=document.createElement("div");UI.className="eh-ui";ROOT.appendChild(UI);const jb=document.createElement("button");jb.className="eh-x";jb.textContent="‹ Judos";jb.onclick=()=>close();ROOT.appendChild(jb);
  ROOT.addEventListener("click",onAct);fit();addEventListener("resize",fit);if(window.visualViewport){visualViewport.addEventListener("resize",fit);visualViewport.addEventListener("scroll",fit)}J.closeMe=close;
  view(`<div class="eh-mid">${logo()}<p class="eh-s">Loading words…</p></div>`);
  try{await loadWords()}catch(e){return view(`<div class="eh-mid"><h1 class="eh-h">Couldn't load the word lists</h1><p class="eh-s">Check your internet and try again.</p></div>`)}
  const aj=J.autoJoin&&J.autoJoin.g==="ensan"?J.autoJoin:null,ah=J.autoHost&&J.autoHost.g==="ensan"?J.autoHost:null;
  if(aj){J.autoJoin=null;return enter(aj.c,false)}if(ah){J.autoHost=null;return enter(ah.c,true)}menu()}
export const _test={S,judge,loadWords,get R(){return R},htick,hcompute};

/* ---------------- style ---------------- */
const CSS=`
@font-face{font-family:"Cabin Sketch";src:url(fonts/cabin-sketch.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Caveat Brush";src:url(fonts/caveat-brush.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Permanent Marker";src:url(fonts/permanent-marker.woff2) format("woff2");font-display:swap}
#ehs{--ch:#f7f5ea;--ye:#ffe26e;--re:#ff8d8d;--gr:#a6efb0;--fr:10px;position:fixed;left:0;right:0;top:0;height:100vh;height:100dvh;z-index:2147480000;background:#2a6d52 url(img/ensan/board.webp?v=1) center/620px;color:var(--ch);font-family:"Caveat Brush","Noto Kufi Arabic",system-ui,sans-serif;overflow:hidden;-webkit-tap-highlight-color:transparent}
#ehs::after{content:"";position:absolute;inset:0;z-index:6;pointer-events:none;border:var(--fr) solid #c98a4e;border-color:#d99c5d #b9793c #a4672f #c98a4e;box-shadow:inset 0 0 0 2px #6b3f1a,inset 0 7px 14px #0006,inset 0 0 90px #06281a66}
#ehs *{box-sizing:border-box}#ehs button{font-family:inherit;cursor:pointer}
.eh-x{position:absolute;left:calc(18px + env(safe-area-inset-left));top:calc(17px + env(safe-area-inset-top));z-index:7;background:#f7f5ea;color:#235c45;border:0;border-radius:6px;padding:5px 12px;font-size:17px;transform:rotate(-2deg);box-shadow:2px 3px 0 #0005}
.eh-ui[data-waiting]::after{content:attr(data-waiting);position:fixed;bottom:20px;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;background:#f7f5ea;color:#235c45;padding:6px 14px;border-radius:6px;font-size:18px;z-index:9;pointer-events:none}
.eh-ui{position:absolute;inset:0;overflow:auto;padding:calc(20px + env(safe-area-inset-top)) calc(22px + env(safe-area-inset-right)) calc(20px + env(safe-area-inset-bottom)) calc(22px + env(safe-area-inset-left))}
.eh-pic{display:block;user-select:none;-webkit-user-select:none;pointer-events:none}
.eh-kids{display:flex;justify-content:center;gap:0;pointer-events:none}.eh-kids .eh-pic{width:min(62%,300px);margin:0 -7%;height:auto;filter:drop-shadow(0 6px 8px #0005)}.eh-kids .eh-pic+.eh-pic{animation-delay:.5s}.eh-kids .eh-pic{animation:ehwob 2.6s ease-in-out infinite;transform-origin:50% 100%}
@keyframes ehwob{50%{transform:scale(1.02,.98)}}
.eh-mid{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding-top:34px}
.eh-ui.menu .eh-mid,.eh-ui.cv .eh-mid{padding-bottom:0}.eh-ui.menu,.eh-ui.cv{padding-bottom:var(--fr)}
.eh-ui.menu .eh-kids,.eh-ui.cv .eh-kids{width:100%;max-width:520px;margin-top:auto}
.eh-h{font:700 clamp(28px,5.5vw,42px)/1.1 "Cabin Sketch",sans-serif;margin:0}.eh-h2{font:700 clamp(23px,4vw,32px)/1.1 "Cabin Sketch","Caveat Brush",sans-serif;margin:0}
.eh-s{margin:0;color:#dcebe0;font-size:19px;line-height:1.2;max-width:640px}.eh-s.sm{font-size:16px;opacity:.9}
.eh-big{font-size:clamp(25px,4vw,36px);line-height:1.1;margin:6px 0}.eh-big.sm{font-size:24px;text-align:center;color:var(--ye)}
.eh-logo{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 18px;margin-bottom:4px}
.eh-logo span{font:700 clamp(46px,9.5vw,84px)/1 "Cabin Sketch",sans-serif;color:var(--c);animation:ehbob 3s ease-in-out infinite}.eh-logo span:nth-child(2){animation-delay:.3s}.eh-logo span:nth-child(3){animation-delay:.6s}
.eh-logo i{flex-basis:100%;font:700 clamp(19px,3.4vw,28px)/1.5 "Noto Kufi Arabic",system-ui,sans-serif;color:var(--ye);opacity:.95}
@keyframes ehbob{50%{translate:0 -4px;rotate:-1deg}}
.eh-row{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:4px}
.eh-btn,#ehs .eh-code,.eh-roomc,.eh-seg button,.eh-vb button,.eh-vc,.eh-lb,.eh-pd .eh-blk{border-style:solid;border-width:7px;border-image:url(img/ensan/fw.webp?v=1) 30 / 14px / 3px stretch;border-radius:16px;background:none;color:var(--ch);background-clip:padding-box}
.eh-btn{border-image-source:url(img/ensan/fy.webp?v=1);background-color:#ffe26e26;color:var(--ye);padding:3px 16px;font-size:24px;line-height:1.25;min-height:44px;transition:transform .08s}
.eh-btn:active{transform:scale(.95)}.eh-btn.big{font-size:30px;padding:4px 26px;background-color:var(--ye);color:#1f4f3b}.eh-btn.sm{font-size:19px;padding:0 10px;min-height:38px}
.eh-btn.alt{border-image-source:url(img/ensan/fw.webp?v=1);background-color:transparent;color:var(--ch)}.eh-btn:disabled{opacity:.5}
#ehs .eh-code{box-shadow:none;width:150px;padding:2px 8px;height:50px;font:700 28px "Cabin Sketch",sans-serif;letter-spacing:6px;text-align:center;text-transform:uppercase;outline:0}#ehs .eh-code::placeholder{color:#f7f5ea70}#ehs .eh-code:focus{box-shadow:none;border-image-source:url(img/ensan/fy.webp?v=1)}
.eh-av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:#f7f5ea;color:#235c45;font-size:18px;flex:none}
#ehs .fav{flex:none}
.eh-lob{display:grid;grid-template-columns:1fr 1fr;gap:18px 26px;max-width:980px;margin:38px auto 0}
.eh-roomc{border-image-source:url(img/ensan/fy.webp?v=1);padding:4px 10px 8px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px}.eh-roomc span{font-size:18px;color:#dcebe0}.eh-roomc b{font:700 54px/1 "Cabin Sketch",sans-serif;letter-spacing:8px;color:var(--ye);margin-right:-8px}
.eh-set{margin-top:10px;display:flex;flex-direction:column;gap:5px}.eh-lbl{font-size:20px;color:#dcebe0;margin-top:4px}
.eh-seg{display:flex;gap:6px;flex-wrap:wrap}.eh-seg button{flex:1;padding:0 6px;font-size:18px;min-height:42px;opacity:.75}.eh-seg button.on{border-image-source:url(img/ensan/fy.webp?v=1);background-color:var(--ye);color:#1f4f3b;opacity:1}.eh-seg button:disabled{cursor:default}
.eh-chips{display:flex;flex-wrap:wrap;gap:4px 14px}.eh-chips span{display:inline-flex;align-items:center;gap:5px;font-size:19px}
.eh-lobr{display:flex;flex-direction:column;gap:8px}
.eh-wv{display:grid;grid-template-columns:1fr minmax(260px,46%);gap:12px;align-items:center;min-height:100%}
.eh-wl{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
.eh-rd{font:700 26px/1.1 "Cabin Sketch",sans-serif;color:var(--ye);border-bottom:3px solid #ffe26eb0;border-radius:0 0 50% 40%/0 0 5px 8px;padding:0 6px 3px;transform:rotate(-1.5deg)}.eh-rd.sm{font-size:22px}
.eh-spinner.wait{animation:ehbob 1s ease-in-out infinite}.eh-spinner.go{animation:ehshake .25s linear infinite}.eh-spinner.cheer{animation:ehjump .5s ease-out 3}
@keyframes ehshake{25%{rotate:-6deg}75%{rotate:6deg}}@keyframes ehjump{40%{translate:0 -24px;scale:1.1}}
.eh-used{display:flex;flex-wrap:wrap;justify-content:center;gap:1px 2px;max-width:340px}.eh-used i{font:700 20px/24px "Cabin Sketch",sans-serif;width:23px;height:24px}.eh-used i.x{color:var(--re);text-decoration:line-through;opacity:.75}
.eh-wr{position:relative;display:flex;justify-content:center;align-items:center}
.eh-wheel{width:min(80vmin,420px);max-width:100%;aspect-ratio:1;border-radius:50%;will-change:transform}.eh-wheel svg{width:100%;height:100%;display:block}
.eh-wheel.mine{cursor:grab;animation:ehwig 1.2s ease-in-out infinite}@keyframes ehwig{50%{rotate:6deg}}
.eh-ptr{position:absolute;top:-8px;left:50%;translate:-50% 0;z-index:2;width:24px;height:44px;background:linear-gradient(90deg,#d8d4c2,#fffef6 45%,#e6e2d2);clip-path:polygon(8% 0,92% 0,92% 66%,50% 100%,8% 66%);border-radius:5px 5px 0 0}
.eh-lt{display:inline-block;font:700 1.5em/1 "Cabin Sketch",sans-serif;color:var(--ye);padding:0 4px;animation:ehjump .5s 2}
.eh-the{margin:0}.eh-bigL{font:700 clamp(130px,34vmin,250px)/.95 "Cabin Sketch",sans-serif;color:var(--ch);animation:ehwrite .7s ease-out both}
@keyframes ehwrite{from{clip-path:inset(0 0 100% 0);translate:0 -8px}to{clip-path:inset(-10%);translate:0 0}}
@keyframes ehin{from{scale:.1;rotate:-30deg}}
.eh-cnt{font:700 52px/1 "Cabin Sketch",sans-serif;width:86px;height:86px;display:flex;align-items:center;justify-content:center;color:var(--re);border:solid 7px;border-image:url(img/ensan/fr.webp?v=1) 34 / 34px stretch}.eh-cnt.pop{animation:ehin .35s cubic-bezier(.2,1.6,.4,1)}
.eh-crowd{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.eh-crowd span{animation:ehjump .6s ease-out infinite}
.eh-ui.wr{padding-top:var(--fr);padding-bottom:var(--fr);display:flex;flex-direction:column;overflow:hidden}
.eh-wbar{flex:none;display:flex;align-items:center;gap:12px;padding:calc(6px + env(safe-area-inset-top)) 0 7px 86px;border-bottom:3px solid #f7f5eab0;border-radius:0 0 60% 40%/0 0 6px 4px;z-index:3}
.eh-lb{width:58px;height:58px;font:700 42px/1 "Cabin Sketch",sans-serif;color:var(--ye);border-image-source:url(img/ensan/fy.webp?v=1);display:flex;align-items:center;justify-content:center;transform:rotate(-3deg);flex:none}.eh-lb.sm{width:46px;height:46px;font-size:29px;border-width:5px}
.eh-tm{font:700 36px/1 "Cabin Sketch",sans-serif;min-width:76px;text-align:center}.eh-tm.hot{color:var(--re);animation:ehshake .5s linear infinite}
.eh-stop{margin-left:auto;width:clamp(92px,15vw,130px);height:clamp(50px,10vh,66px);border-radius:50%;border:0;background:radial-gradient(ellipse at 50% 26%,#ff7180 0,#e8203a 55%,#c0142c);color:#fff;font:400 clamp(23px,4vw,29px) "Permanent Marker",sans-serif!important;box-shadow:0 5px 0 #7d0c1c,0 8px 0 3px #23233a;flex:none}
.eh-stop.ready{animation:ehpulse .8s ease-in-out infinite}.eh-stop:active:not(:disabled){translate:0 4px}.eh-stop:disabled{opacity:.5;filter:saturate(.6)}.eh-stop.hit{animation:ehin .3s}
@keyframes ehpulse{50%{scale:1.08}}
.eh-cards{flex:1;overflow:auto;display:flex;flex-direction:column;padding:6px 0 0;width:100%;max-width:860px;margin:0 auto}
.eh-card{flex:none;display:grid;grid-template-columns:minmax(118px,31%) 1fr;align-items:center;gap:10px;padding:7px 2px;color:var(--c)}
.eh-ch{display:flex;align-items:center;gap:7px;color:var(--c);min-width:0}.eh-ch svg{flex:none}.eh-ch b{font:700 23px/1 "Cabin Sketch",sans-serif}.eh-card:nth-child(5) .eh-ch b{font-size:19px}
#ehs .eh-in{width:100%;border:0;border-bottom:3px solid var(--c);border-radius:0 0 40% 60%/0 0 5px 7px;padding:5px 6px 3px;font:400 28px/1.2 "Caveat Brush","Noto Kufi Arabic",sans-serif;color:var(--ye);background:none;outline:0;caret-color:var(--ye)}#ehs .eh-in::placeholder{color:#f7f5ea55}#ehs .eh-in:focus{box-shadow:none;background:#f7f5ea17;border-bottom-color:var(--ye)}#ehs .eh-in:disabled{opacity:.75;-webkit-text-fill-color:var(--ye)}
.eh-cards .eh-pods{margin-top:auto;padding-top:12px;flex:0 0 auto}.eh-ui.cv .eh-pods{margin-top:auto}
.eh-lockov,.eh-stopov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;z-index:4;pointer-events:none}
.eh-lockov.on{display:flex;background:#1d4a38e0}.eh-lockov b{font:700 clamp(46px,11vw,76px)/1.1 "Cabin Sketch",sans-serif;color:var(--ye);animation:ehin .4s}.eh-lockov span{font-size:21px}
.eh-stopov{overflow:hidden}.eh-stopov.on{display:flex;background:radial-gradient(circle at 50% 40%,#ffb03a 0,#f0483c 38%,#7a2ac8 90%);animation:ehfl .25s}@keyframes ehfl{from{background-color:#fff;opacity:0}}
.eh-stopc{display:flex;flex-direction:column;align-items:center;gap:0;height:100%;justify-content:flex-end;padding:calc(18px + env(safe-area-inset-top)) 10px 22px;text-shadow:0 2px 0 #0006}
.eh-stopc strong{font:400 clamp(44px,13vmin,96px)/1 "Permanent Marker",sans-serif;color:#e8203a;text-shadow:none;padding:.42em .62em .46em;margin-bottom:-.3em;z-index:1;background:#ffd93a;clip-path:polygon(50% 0,60% 18%,76% 5%,78% 22%,97% 20%,88% 38%,100% 52%,87% 62%,95% 82%,76% 79%,70% 97%,56% 83%,42% 100%,36% 82%,18% 94%,20% 76%,2% 78%,12% 60%,0 46%,14% 38%,6% 18%,26% 22%,30% 4%,42% 18%);animation:ehin .35s cubic-bezier(.2,1.6,.4,1)}
.eh-red{position:relative;flex:0 1 auto;min-height:0;height:56vh;aspect-ratio:.83;display:flex;justify-content:center;margin-bottom:46px}.eh-stopc b,.eh-stopc span:not(.eh-red){position:relative;z-index:2}.eh-red .eh-fig{height:100%;width:auto;position:relative;z-index:1;animation:ehshake .3s linear infinite}.eh-red::before{content:"";position:absolute;left:-14%;right:-14%;bottom:-24px;height:26%;border-radius:50%/60% 60% 46% 46%;background:radial-gradient(ellipse at 50% 20%,#ff6a78,#f0263a 55%,#b80f26);box-shadow:0 9px 0 #7d0c1c,0 16px 0 9px #23233a}
.eh-red .eh-fig{clip-path:inset(0 0 6% 0)}
.eh-stopc b{font-size:clamp(27px,5vw,42px);font-weight:400;line-height:1.1}.eh-stopc span{font-size:24px}.eh-stopc i{font:700 1.2em "Cabin Sketch",sans-serif;color:var(--ye)}
.eh-stopov.small{background:none;inset:auto var(--fr) var(--fr) auto;animation:none}.eh-stopov.small .eh-stopc{height:auto;flex-direction:row;flex-wrap:wrap;max-width:300px;gap:0 10px;background:#e8203a;border-radius:16px 0 0 0;padding:8px 16px}.eh-stopov.small .eh-stopc strong,.eh-stopov.small .eh-red{display:none}.eh-stopov.small .eh-stopc b{font-size:20px}.eh-stopov.small .eh-stopc span{font-size:19px}
.eh-hrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-left:84px;margin-bottom:10px;min-height:40px}
.eh-pill{font-size:21px;color:var(--ye);white-space:nowrap}
.eh-vl{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;margin-top:12px}
.eh-vc{padding:4px 8px 8px;display:flex;flex-direction:column;gap:6px}${CATS.map(c=>`.eh-k${c.f}{border-image-source:url(img/ensan/f${c.f}.webp?v=1)}`).join("")}
.eh-va{display:flex;align-items:center;gap:10px}.eh-va b{font-size:30px;font-weight:400;color:var(--ye);line-height:1.1;overflow-wrap:anywhere}
.eh-vb{display:flex;gap:8px}.eh-vb button{flex:1;padding:0;font-size:22px;min-height:44px;border-image-source:url(img/ensan/fg.webp?v=1);color:var(--gr)}.eh-vb button.no,.eh-vb button.on.no{border-image-source:url(img/ensan/fr.webp?v=1);color:var(--re)}.eh-vb button.on{background-color:var(--gr);color:#1f4f3b}.eh-vb button.no.on{background-color:var(--re);color:#4a0f16}
.eh-rvh{display:flex;align-items:center;gap:10px;color:var(--c);border-bottom:4px solid var(--c);border-radius:0 0 40% 60%/0 0 6px 9px;padding:0 6px 6px;margin:0 0 10px 84px;animation:ehrow .4s ease-out}.eh-rvh b{font:700 38px/1 "Cabin Sketch",sans-serif;flex:1}
@keyframes ehrow{from{opacity:0;translate:-40px 0}to{opacity:1;translate:0 0}}
.eh-tw{overflow:auto}
.eh-tw table{border-collapse:collapse;width:100%;font-size:20px}
.eh-tw th{font:700 21px/1.1 "Cabin Sketch",sans-serif;padding:6px 10px;text-align:left;border-bottom:4px solid #f7f5eac0}
.eh-tw th+th,.eh-tw td+td{border-left:2px solid #f7f5ea70}
.eh-tw td{padding:5px 10px;border-bottom:2px dashed #f7f5ea45;white-space:nowrap}.eh-tw td b{font-weight:400}.eh-tw td i{font:700 17px "Cabin Sketch",sans-serif;margin-left:7px;opacity:.9}
.eh-tw td.uni i{color:var(--gr)}.eh-tw td.dup{color:var(--ye)}.eh-tw td.bad{color:var(--re);text-decoration:line-through}.eh-tw td.emp{opacity:.5}
.eh-tw td.who{display:flex;align-items:center;gap:6px}.eh-tw td.tot{font:700 26px/1 "Cabin Sketch",sans-serif;color:var(--ye)}.eh-tw tr.me td{background:#ffe26e1c}
.eh-bd{display:flex;flex-direction:column;gap:6px;max-width:760px;width:100%;margin:0 auto}
.eh-br{display:flex;align-items:center;gap:10px;border-bottom:2px dashed #f7f5ea55;padding:4px 6px;position:relative}
.eh-br b{flex:1;font-weight:400;font-size:24px;text-align:left;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eh-rk{font:700 31px/1 "Cabin Sketch",sans-serif;width:32px;text-align:center;flex:none}.eh-br:first-child .eh-rk,.eh-br:first-child b,.eh-br:first-child .eh-tt{color:var(--ye)}
.eh-mv{font-size:18px;width:38px}.eh-mv.up{color:var(--gr)}.eh-mv.dn{color:var(--re)}
.eh-rp{color:var(--gr);font-size:22px}.eh-ud{font-size:17px;color:#dcebe0}.eh-tt{font:700 32px/1 "Cabin Sketch",sans-serif;min-width:60px;text-align:right}
.eh-fv{display:grid;grid-template-columns:minmax(260px,42%) 1fr;gap:18px;padding-top:34px}
.eh-fl{display:flex;flex-direction:column;align-items:center;gap:10px}.eh-fl .eh-h2{font-size:clamp(30px,5vw,44px);color:var(--ye)}
.eh-fl .eh-pods{flex:0 0 auto}.eh-fl .eh-row{position:sticky;bottom:0;z-index:3}.eh-fl .eh-btn{background-color:#2a6d52}.eh-fl .eh-btn:not(.alt){background-color:var(--ye);color:#1f4f3b}
.eh-aws{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px 16px;margin-top:14px}
.eh-aw{display:flex;align-items:center;gap:10px}.eh-aw b{display:block;color:var(--ye);font-weight:400;font-size:21px;line-height:1.1}.eh-aw span{font-size:17px}
/* podiums */
.eh-pods{display:grid;grid-template-columns:repeat(var(--l),minmax(0,1fr));gap:6px 10px;width:100%;max-width:calc(var(--l)*210px);margin:0 auto;align-items:end;flex:1 1 auto;min-height:0}
.eh-pod1{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0;height:100%;min-height:0}
.eh-fig{display:block;width:auto;max-width:100%;height:auto;min-height:0;flex:0 1 auto;aspect-ratio:250/300;object-fit:contain;object-position:50% 100%;margin-bottom:-9%;pointer-events:none;user-select:none;-webkit-user-select:none;filter:drop-shadow(0 4px 5px #0004)}
.eh-lec{position:relative;z-index:1;flex:none;width:100%;max-width:190px;min-height:calc(62px + var(--h)*var(--rise,0px));transition:min-height .9s cubic-bezier(.3,1.4,.5,1);display:flex;flex-direction:column;align-items:center;padding:13px 5px 6px;text-align:center;border-radius:5px 5px 3px 3px;background:linear-gradient(#0000 0 8px,#8a5426 8px 11px,#0000 11px),linear-gradient(90deg,#0002,#0000 12% 88%,#0003),repeating-linear-gradient(91deg,#d9a05e 0 22px,#d2985a 22px 24px,#dca565 24px 47px);box-shadow:0 5px 8px #0005}
.eh-lec::before{content:"";position:absolute;left:-4px;right:-4px;top:-3px;height:11px;border-radius:4px;background:linear-gradient(#f3cd92,#d49a58)}
.eh-lec b{font-weight:400;font-size:18px;line-height:1.05;color:#3a2008;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.eh-lec strong{font:700 27px/1.1 "Cabin Sketch",sans-serif;color:#f7f5ea;background:#235c45;border:2px solid #7a4a1e;border-radius:5px;min-width:58px;padding:1px 8px 2px}
.eh-lec i{font-style:normal;font-size:16px;line-height:1.1;color:#3a2008;margin-top:2px}
.eh-pod1.me .eh-lec strong{color:var(--ye)}.eh-pod1.turn .eh-lec{outline:3px solid var(--ye);outline-offset:3px}.eh-pod1.first .eh-lec strong{background:var(--ye);color:#235c45!important}
.eh-pods.mini{flex:0 1 auto;max-width:calc(var(--l)*130px)}.eh-pods.mini .eh-lec{min-height:0;padding:11px 3px 4px}.eh-pods.mini .eh-lec b{font-size:15px}.eh-pods.mini .eh-lec strong{font-size:20px;min-width:42px;padding:0 5px 1px}
.eh-pods.lobby{grid-template-columns:repeat(4,minmax(0,1fr));flex:0 0 auto}.eh-pods.lobby .eh-lec i{font-size:14px}.eh-pods.lobby .eh-lec b{font-size:16px}
.eh-ans{flex:none;position:relative;width:100%;text-align:center;opacity:0;animation:ehup .45s cubic-bezier(.2,1.5,.4,1) var(--dl) forwards;color:var(--gr);margin-bottom:2px}@keyframes ehup{from{opacity:0;translate:0 26px}to{opacity:1;translate:0 0}}
.eh-ans span{display:block;font-size:clamp(20px,3.2vw,32px);line-height:1.05;color:var(--ye);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.eh-ans em{font-style:normal;font-size:16px;line-height:1.1}.eh-ans em::before{content:"✓ ";font-family:system-ui;font-weight:900}.eh-ans u{text-decoration:none;font:700 23px/1 "Cabin Sketch",sans-serif;margin-left:6px}
.eh-pod1.dup .eh-ans,.eh-pod1.dup .eh-ans span{color:var(--g)}.eh-pod1.dup em::before{content:"= "}.eh-pod1.bad .eh-ans,.eh-pod1.bad .eh-ans span{color:var(--re)}.eh-pod1.bad .eh-ans span{text-decoration:line-through;text-decoration-thickness:3px}.eh-pod1.bad em::before{content:"✗ "}.eh-pod1.emp .eh-ans{color:#dcebe0}.eh-pod1.emp em::before{content:""}
.eh-pod1.got .eh-lec strong{animation:ehjump .5s ease-out}.eh-pod1.got .eh-fig{animation:ehjump .5s ease-out}
.eh-pods.tall{--rise:clamp(40px,18vh,150px);--fgap:0}.eh-plc{flex:none;font:700 30px/1 "Cabin Sketch",sans-serif;color:var(--ch)}.eh-pod1.first .eh-plc{color:var(--ye);font-size:38px}.eh-plc i{font:400 18px "Caveat Brush",sans-serif;margin-left:5px}.eh-plc .up{color:var(--gr)}.eh-plc .dn{color:var(--re)}
.eh-rv,.eh-bv{height:100%;display:flex;flex-direction:column}.eh-rv>*,.eh-bv>*{flex-shrink:0}.eh-rv>.eh-pods,.eh-bv>.eh-pods{flex:1 1 0;grid-auto-rows:minmax(0,1fr)}
.eh-pods.many .eh-lec{min-height:calc(46px + var(--h)*var(--rise,0px));padding:11px 2px 4px}.eh-pods.many .eh-lec b{font-size:15px}.eh-pods.many .eh-lec strong{font-size:20px;min-width:42px;padding:0 5px 1px}.eh-pods.many .eh-lec i{display:none}.eh-pods.many.lobby .eh-lec i{display:block}
.eh-lobr .eh-btn.big{position:sticky;bottom:0;z-index:2}.eh-lobr .eh-btn.big:disabled{opacity:1;filter:none;background-color:#4b8a5b;color:#e9f0c4}.eh-lobr .eh-btn.big.alt{background-color:#2a6d52}
.eh-toast{position:absolute;left:50%;bottom:30px;translate:-50% 0;background:#f7f5ea;color:#235c45;border-radius:6px;padding:6px 18px;z-index:9;font-size:20px;box-shadow:2px 4px 0 #0005;pointer-events:none}
@media (min-width:900px) and (min-height:560px){.eh-card{padding:10px 2px}.eh-ch b{font-size:31px}.eh-card:nth-child(5) .eh-ch b{font-size:27px}#ehs .eh-in{font-size:36px}}
@media (max-width:700px) and (orientation:portrait){.eh-lob,.eh-wv,.eh-fv{grid-template-columns:1fr}.eh-wv{align-content:center}.eh-pods{grid-template-columns:repeat(var(--p),minmax(0,1fr));max-width:calc(var(--p)*200px)}.eh-pods.mini{grid-template-columns:repeat(var(--l),minmax(0,1fr));gap:6px}.eh-pods.lobby{grid-template-columns:repeat(4,minmax(0,1fr))}.eh-pods.many{gap:6px 7px}.eh-pods.many .eh-ans{min-height:58px;display:flex;flex-direction:column;justify-content:flex-end}.eh-pods.many .eh-ans span{font-size:17px}.eh-pods.many .eh-ans em{font-size:13px}.eh-pods.many .eh-ans u{margin:0;font-size:19px}.eh-pods.many+.eh-s+.eh-used,.eh-pods.many+.eh-used{display:none}.eh-wheel{width:min(80vmin,50vh)}.eh-ui.lob .eh-chips,.eh-ui.lob .eh-lbl:has(+.eh-chips){display:none}.eh-lob{margin-top:32px;gap:12px}.eh-roomc b{font-size:42px}.eh-tw table{font-size:18px}.eh-tw th{font-size:18px}.eh-tw th,.eh-tw td{padding-left:6px;padding-right:6px}.eh-pods.tall{--rise:9vh}.eh-wbar{flex-wrap:nowrap;gap:8px;padding-left:80px}.eh-wbar .eh-rd{display:none}.eh-tm{font-size:31px;min-width:62px}.eh-lb{width:52px;height:52px;font-size:36px}.eh-stop{width:94px}.eh-hrow,.eh-rvh{margin-left:0;padding-left:0;margin-top:38px}.eh-ud{display:none}}
@media (orientation:landscape) and (max-height:560px){.eh-ui.menu .eh-kids,.eh-ui.cv .eh-kids{position:absolute;inset:auto calc(12px + env(safe-area-inset-right)) var(--fr) calc(12px + env(safe-area-inset-left));width:auto;max-width:none;justify-content:space-between;z-index:0;margin:0}.eh-ui.menu .eh-kids .eh-pic{width:min(27%,52vh);margin:0 -2.5%}.eh-ui.menu{overflow-x:hidden}.eh-ui.cv .eh-mid{display:grid;grid:"r r r" auto "t l c" auto "s l c" auto "p p p" 1fr/1fr auto 1fr;gap:0 26px;padding-top:0;align-items:center;height:100%;min-height:0}.eh-ui.cv .eh-rd{grid-area:r;justify-self:center}.eh-ui.cv .eh-the{grid-area:t;align-self:end;justify-self:end}.eh-ui.cv .eh-bigL{grid-area:l;font-size:min(38vh,150px)}.eh-ui.cv .eh-s{grid-area:s;align-self:start;justify-self:end}.eh-ui.cv .eh-cnt{grid-area:c}.eh-ui.cv .eh-pods{grid-area:p;align-self:end;height:100%}.eh-ui.menu .eh-mid>:not(.eh-kids){position:relative;z-index:1;max-width:56%}.eh-ui.menu .eh-logo{max-width:100%!important}
 .eh-cards{max-width:none;display:grid;grid-template-columns:repeat(4,1fr) 1.2fr;align-content:start;padding-top:8px}.eh-card{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:2px 9px 10px}.eh-card+.eh-card{border-left:2px solid #f7f5ea80}.eh-ch b{font-size:20px}.eh-card:nth-child(5) .eh-ch b{font-size:17px}#ehs .eh-in{font-size:24px;padding:3px 4px 2px}.eh-cards .eh-pods{grid-column:1/-1}.eh-pods.mini{max-width:calc(var(--l)*104px)}.eh-pods.many:not(.lobby){grid-template-columns:repeat(var(--n),minmax(0,1fr));max-width:none;gap:4px 7px}.eh-pods.many.lobby{grid-template-columns:repeat(var(--l),minmax(0,1fr))}.eh-wl .eh-pods.many{grid-template-columns:repeat(var(--l),minmax(0,1fr))}.eh-wl .eh-pods.many .eh-fig{height:64px}.eh-pods.many .eh-ans span{font-size:18px}.eh-pods.many .eh-ans em{display:block;font-size:13px}.eh-pods.many .eh-ans u{margin:0}.eh-pods.many+.eh-s+.eh-used,.eh-pods.many+.eh-used{display:none}.eh-pods.tall{--rise:42px}.eh-fl .eh-row{position:static;order:1}.eh-fl .eh-pods{order:2}.eh-pods.ehrev .eh-lec,.eh-pods.tall .eh-lec{min-height:calc(44px + var(--h)*var(--rise,0px));padding:11px 4px 4px;max-width:150px}.eh-pods.ehrev .eh-lec b,.eh-pods.tall .eh-lec b{font-size:16px}.eh-pods.tall .eh-lec i{display:none}.eh-ans em{font-size:14px}.eh-ui.cv .eh-pods{position:relative;margin:0 auto}.eh-red{height:50vh}.eh-stopc{padding-top:14px}}
@media (max-height:440px){.eh-lob{margin-top:34px}.eh-roomc b{font-size:42px}.eh-mid{padding-top:22px;gap:6px}.eh-bigL{font-size:120px}.eh-cnt{width:66px;height:66px;font-size:38px;border-image-width:26px}.eh-s{font-size:17px}.eh-logo span{font-size:clamp(40px,7.5vw,58px)}}
@media (prefers-reduced-motion:reduce){#ehs *{animation-duration:.01s!important;animation-iteration-count:1!important}}
`;
