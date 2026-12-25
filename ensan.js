/* Judos · Ensan Hayawan Shay2 — online party game (host phone referees, like the other Judos games) */
const gnWait=(cnt,go)=>{const N=J&&J.gameNight;if(!N||!N.host)return;const t0=Date.now();const iv=setInterval(()=>{if(!J.gameNight){clearInterval(iv);return}let c=0;try{c=cnt()}catch(e){}if(c>=N.n||(c>=2&&Date.now()-t0>60000)){clearInterval(iv);setTimeout(go,1500)}},700)};
let J=null,ROOT=null,UI=null,R=null,WD=null,AC=null,HT=null,CT=null,TT=null;
const ROUNDS=12,RN=()=>(S.st&&S.st.nr)||(S.hs&&S.hs.nr)||ROUNDS,ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CATS=[
 {k:"person",n:"Person",c:"#E8457A",d:"#6e1532",tl:-3},
 {k:"animal",n:"Animal",c:"#1FA971",d:"#04342C",tl:2},
 {k:"object",n:"Object",c:"#3C8FE6",d:"#082E57",tl:-2},
 {k:"food",n:"Food",c:"#F5A524",d:"#4a2a02",tl:3},
 {k:"cities",n:"City or country",c:"#8C6CF0",d:"#26185e",tl:-2}];
const ICON={
 person:'<circle cx="24" cy="16" r="9" fill="#fff"/><path d="M7 44c1-10 8-16 17-16s16 6 17 16z" fill="#fff"/><circle cx="21" cy="15" r="1.8" fill="#222"/><circle cx="27" cy="15" r="1.8" fill="#222"/><path d="M20.5 20q3.5 3 7 0" stroke="#222" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 animal:'<ellipse cx="24" cy="31" rx="10" ry="8.5" fill="#fff"/><ellipse cx="11" cy="21" rx="4.5" ry="5.5" fill="#fff"/><ellipse cx="37" cy="21" rx="4.5" ry="5.5" fill="#fff"/><ellipse cx="18" cy="12" rx="4" ry="5.5" fill="#fff"/><ellipse cx="30" cy="12" rx="4" ry="5.5" fill="#fff"/>',
 object:'<path d="M8 17 24 9l16 8v18l-16 8-16-8z" fill="#fff"/><path d="M8 17l16 8 16-8M24 25v18" stroke="rgba(0,0,0,.28)" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="M16 13l16 8" stroke="rgba(0,0,0,.18)" stroke-width="2.2"/>',
 food:'<path d="M8 22a16 12 0 0 1 32 0z" fill="#fff"/><rect x="7" y="25" width="34" height="5" rx="2.5" fill="#fff" opacity=".85"/><path d="M7 33h34a3 3 0 0 1-3 7H10a3 3 0 0 1-3-7z" fill="#fff"/><circle cx="17" cy="16" r="1.3" fill="#c98a1b"/><circle cx="25" cy="13" r="1.3" fill="#c98a1b"/><circle cx="31" cy="17" r="1.3" fill="#c98a1b"/>',
 cities:'<path d="M5 43V27h7v-9h8v-9h8v15h7v-6h8v25z" fill="#fff"/><g fill="rgba(0,0,0,.25)"><rect x="22" y="13" width="3" height="3"/><rect x="22" y="20" width="3" height="3"/><rect x="14" y="22" width="3" height="3"/><rect x="38" y="24" width="3" height="3"/><rect x="30" y="29" width="3" height="3"/></g>'};
const icon=(k,s=30)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true">${ICON[k]}</svg>`;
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
const hostP=()=>peers().filter(p=>p.presence.host).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0))[0];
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
  R.onPeers(onPeers);let lone=0;CT=setInterval(()=>{clock();if(!S.host&&S.st&&++lone%10===0){if(hostP())S.goneAt=0;else if(S.goneAt)onPeers()}},200)}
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

function onPeers(){const h=hostP();if(!S.host&&h){const P=h.presence;if(typeof P.clk==="number"&&P.clk!==S.lastClk){S.lastClk=P.clk;S.off=P.clk-Date.now()}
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
  <p class="eh-s sm">2 to 10 players. Group Code Friends: make a room and send the link.</p></div>`,"menu")}
function logo(){const w=[["ENSAN",0],["HAYAWAN",1],["SHAY2",3]];return `<div class="eh-logo">${w.map(([t,i],k)=>`<span style="--c:${CATS[i].c};--d:${CATS[i].d};--r:${[-4,2,-2][k]}deg">${t}</span>`).join("")}</div>`}
function lobby(){const st=S.st||{cfg:{dur:60,classic:false}},cfg=st.cfg||{dur:60},ps=peers().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)),me=meP(),host=S.host;
  const allR=S.connected!==false&&me&&ps.length<=(J.gameNight?12:10)&&ps.every(p=>p.sameTab||p.presence.rdy);
  view(`<div class="eh-lob">
   <div class="eh-lobl"><div class="eh-roomc"><span>Room code</span><b>${esc(S.code.toUpperCase())}</b><button class="eh-btn sm" data-a="invite">Invite friends</button></div>
    <div class="eh-set"><div class="eh-lbl">Round time ${host?"":"(host picks)"}</div><div class="eh-seg">${[30,60,90,120].map(d=>`<button ${host?"":"disabled"} class="${cfg.dur===d?"on":""}" data-a="dur" data-v="${d}">${d}s</button>`).join("")}</div>
     <div class="eh-lbl">STOP mode</div><div class="eh-seg"><button ${host?"":"disabled"} class="${!cfg.classic?"on":""}" data-a="classic" data-v="0">3 seconds to finish</button><button ${host?"":"disabled"} class="${cfg.classic?"on":""}" data-a="classic" data-v="1">Classic: instant lock</button></div>
     <div class="eh-lbl">Categories · 12 rounds</div><div class="eh-chips">${CATS.map(c=>`<span style="background:${c.c}">${icon(c.k,18)}${c.n}</span>`).join("")}</div></div></div>
   <div class="eh-lobr"><div class="eh-lbl">${S.connected===false?"Connecting…":!host&&!hostP()?"Waiting for host · Check code":"Players "+ps.length+"/"+(J.gameNight?12:10)}</div><div class="eh-pl">${ps.map(p=>`<div class="${p.sameTab?"me":""}">${J.avOf?J.avOf(p.presence.av,p.presence.nm,38,p.presence.lk):""}<b>${esc(p.presence.nm)}</b><i>${p.presence.host?"Host":p.presence.rdy?"Ready":"Not ready"}</i></div>`).join("")}</div>
    ${host?`<button class="eh-btn big" data-a="start" ${allR?"":"disabled"}>${ps.length<2?"Practice alone":allR?"Start game":"Waiting for players"}</button>`:`<button class="eh-btn big ${me&&me.presence.rdy?"alt":""}" data-a="ready" ${S.connected===false||!hostP()?"disabled":""}>${me&&me.presence.rdy?"Not ready":"I'm ready"}</button>`}
    <button class="eh-btn alt" data-a="leave">Leave room</button></div></div>`,"lob")}

function wheelSVG(st){const n=26,sg=360/n,r=150;let s="";ABC.forEach((l,i)=>{const a0=(i*sg-90)*Math.PI/180,a1=((i+1)*sg-90)*Math.PI/180;const used=st.used&&st.used.includes(l)&&!(st.ph==="wheel"&&st.L===l);
  const c=used?"#3a3452":CATS[i%5].c;s+=`<path d="M0 0L${(r*Math.cos(a0)).toFixed(1)} ${(r*Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(r*Math.cos(a1)).toFixed(1)} ${(r*Math.sin(a1)).toFixed(1)}z" fill="${c}" stroke="#1b1538" stroke-width="2"/>`;
  const am=((i+.5)*sg-90)*Math.PI/180;s+=`<text x="${(124*Math.cos(am)).toFixed(1)}" y="${(124*Math.sin(am)).toFixed(1)}" transform="rotate(${(i+.5)*sg} ${(124*Math.cos(am)).toFixed(1)} ${(124*Math.sin(am)).toFixed(1)})" fill="${used?"#6d6690":"#fff"}" font-size="19" font-family="Lilita One,sans-serif" text-anchor="middle" dominant-baseline="central">${l}</text>`});
  return `<svg viewBox="-160 -160 320 320" class="eh-wsvg"><circle r="157" fill="#1b1538"/>${s}<circle r="40" fill="#FFD23F" stroke="#1b1538" stroke-width="5"/><text y="2" fill="#1b1538" font-size="17" font-family="Lilita One,sans-serif" text-anchor="middle" dominant-baseline="central">SPIN</text>
   ${Array.from({length:n},(_,i)=>{const a=(i*sg-90)*Math.PI/180;return `<circle cx="${(150*Math.cos(a)).toFixed(1)}" cy="${(150*Math.sin(a)).toFixed(1)}" r="3.4" fill="#fff"/>`}).join("")}</svg>`}
function wheelView(spinning){const st=S.st,me=myId(),mine=st.sp===me;
  view(`<div class="eh-wv"><div class="eh-wl"><div class="eh-rd">ROUND ${st.rd}/${RN()}</div><div class="eh-spinner ${spinning?"go":"wait"}">${av(st.sp,74)}</div>
   <p class="eh-big">${spinning?(st.auto?"The wheel spun itself!":`${mine?"You spun":nmOf(st.sp)+" spun"} the wheel!`):mine?"Your turn! Tap or drag the wheel":`${nmOf(st.sp)} is spinning`}</p>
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
  view(`<div class="eh-mid"><div class="eh-rd">ROUND ${st.rd}/${RN()}</div><div class="eh-bigL">${st.L}</div><p class="eh-big">Everything starts with ${st.L}</p><div class="eh-cnt pop">3</div>
   <div class="eh-crowd">${(st.order||[]).map((u,i)=>`<span style="animation-delay:${i*.08}s">${av(u,40)}</span>`).join("")}</div></div>`,"cv")}
function writeView(){const st=S.st;if(S.ansRd!==st.rd){S.ansRd=st.rd;restoreDraft(st)}
  view(`<div class="eh-wbar"><div class="eh-rd sm">${st.rd}/${RN()}</div><div class="eh-lb">${st.L}</div><div class="eh-tm" data-tm>${fmt(Math.ceil((st.e-hnow())/1000))}</div><button class="eh-stop" data-a="stop" disabled>STOP</button></div>
   <div class="eh-cards">${CATS.map((c,ci)=>`<label class="eh-card" style="--c:${c.c};--d:${c.d};--tl:${c.tl}deg"><span class="eh-ch">${icon(c.k,30)}<b>${c.n}</b></span>
     <input class="eh-in" data-ci="${ci}" value="${esc(S.ans[ci]||"")}" placeholder="${st.L}…" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="${ci<CATS.length-1?"next":"done"}"></label>`).join("")}</div>
   <div class="eh-lockov"><b>Pens down!</b><span>Sending your answers…</span>${S.host?'<button hidden style="pointer-events:auto" class="eh-btn alt" data-a="skipMissing"></button>':""}</div><div class="eh-stopov"></div>`,"wr");
  UI.querySelectorAll(".eh-in").forEach(inp=>{inp.addEventListener("input",()=>{S.ans[inp.dataset.ci]=inp.value;const f=CATS.every((c,ci)=>(S.ans[ci]||"").trim());if(f&&S.full==null)S.full=Math.round(hnow()-S.st.t);if(!f)S.full=null;saveDraft(st);stopBtn()});
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();const nx=UI.querySelector(`.eh-in[data-ci="${+inp.dataset.ci+1}"]`);nx?nx.focus():inp.blur()}});
    inp.addEventListener("focus",()=>setTimeout(()=>inp.scrollIntoView({block:"nearest",behavior:"smooth"}),250))});
  stopBtn();if(st.ph!=="write"){if(st.ph==="lock")lockNow()}else setTimeout(()=>{const f=UI.querySelector(".eh-in");f&&f.focus()},120)}
function stopBtn(){const b=UI.querySelector(".eh-stop");if(!b)return;const f=CATS.every((c,ci)=>(S.ans[ci]||"").trim());b.disabled=!f||S.st.ph!=="write";b.classList.toggle("ready",f&&S.st.ph==="write")}
function stopBanner(){const st=S.st,ov=UI.querySelector(".eh-stopov");if(!ov||ov.dataset.rd==st.rd)return;ov.dataset.rd=st.rd;snd("stop");
  ov.innerHTML=`<div class="eh-stopc">${av(st.stopBy,70)}<b>${st.stopBy===myId()?"You":nmOf(st.stopBy)} shouted STOP!</b>${st.cfg.classic?"":`<span>Finish up! <i class="eh-stopn">3</i></span>`}</div>`;ov.classList.add("on");stopBtn();
  setTimeout(()=>ov.classList.add("small"),1400)}
function voteView(){const st=S.st,me=myId(),res=st.res;
  view(`<div class="eh-vt"><div class="eh-hrow"><h2 class="eh-h2">Is this legit?</h2><span class="eh-pill">Letter ${st.L} · <b data-tm></b>s</span></div><p class="eh-s">Real words, but not in our list for that category. Accept only if it truly fits. A tie rejects it.</p>
   <div class="eh-vl">${res.q.map(id=>{const[u,ci]=id.split("|"),c=CATS[ci],x=res.cells[u][ci],own=u===me,v=S.voted[st.rd+":"+id];
     return `<div class="eh-vc" style="--c:${c.c};--d:${c.d}"><span class="eh-ch">${icon(c.k,24)}<b>${c.n}</b></span><div class="eh-va">${av(u,34)}<b>${esc(x.a)}</b></div>
      ${own?`<i class="eh-s sm">Your answer: the others decide</i>`:`<div class="eh-vb"><button class="${v===1?"on":""}" data-a="vote" data-id="${id}" data-v="1">Accept</button><button class="${v===0?"on no":"no"}" data-a="vote" data-id="${id}" data-v="0">Reject</button></div>`}</div>`}).join("")}</div></div>`,"vtv");clock()}
function revView(){const st=S.st,res=st.res,ci=st.ci,c=CATS[ci],ord=st.order;const groupsC=["#FFD23F","#7CF0FF","#FF9BD2","#B4FF7A","#FFB46B"];
  view(`<div class="eh-rv"><div class="eh-rvh" style="--c:${c.c};--d:${c.d}">${icon(c.k,46)}<b>${c.n}</b><span class="eh-lb sm">${res.L}</span><i class="eh-s sm">${ci+1} of ${CATS.length}</i></div>
   <div class="eh-rvl">${ord.map((u,k)=>{const x=res.cells[u][ci],ok=x.s==="ok"||x.s==="acc",cls=x.s==="empty"?"emp":!ok?"bad":x.g?"dup":"uni";
     return `<div class="eh-rr ${cls}" style="animation-delay:${.25+k*.45}s;${x.g?`--g:${groupsC[(x.g-1)%5]}`:""}"><span class="eh-rra">${av(u,40)}</span><b class="eh-rrn">${nmOf(u)}</b><span class="eh-rrw">${x.a?esc(x.a):"—"}</span>
      <span class="eh-tag">${ok?(x.g?"Same answer":x.s==="acc"?"Voted in":"Unique"):WHY[x.s]||""}</span><span class="eh-pts">${x.p?"+"+x.p:"0"}</span></div>`}).join("")}</div></div>`,"rvv");
  ord.forEach((u,k)=>{const x=res.cells[u][ci];setTimeout(()=>{if(S.view!=="rev"+st.rd+"-"+ci)return;snd(x.s==="empty"?"ui":["ok","acc"].includes(x.s)?(x.g?"dup":"uni"):"bad")},250+k*450+300)})}
function tableView(){const st=S.st,res=st.res;
  view(`<div class="eh-tb"><div class="eh-hrow"><h2 class="eh-h2">Round ${st.rd} · Letter ${res.L}</h2>${S.host?`<button class="eh-btn sm" data-a="next">Next</button>`:`<span class="eh-pill"><b data-tm></b>s</span>`}</div>
   <div class="eh-tw"><table><thead><tr><th></th>${CATS.map(c=>`<th style="color:${c.c}">${c.n}</th>`).join("")}<th>Total</th></tr></thead><tbody>
   ${st.order.map((u,i)=>`<tr><td class="who">${av(u,28)}<b>${nmOf(u)}${st.received?.[i]==="0"?" · Not received":""}</b></td>${res.cells[u].map(x=>`<td class="${["ok","acc"].includes(x.s)?(x.g?"dup":"uni"):x.s==="empty"?"emp":"bad"}">${x.a?esc(x.a):"—"}<i>${x.p}</i></td>`).join("")}<td class="tot">${res.rp[u]}</td></tr>`).join("")}
   </tbody></table></div></div>`,"tbv");clock()}
function sorted(){const st=S.st;return st.order.slice().sort((a,b)=>st.tot[b]-st.tot[a])}
function boardHTML(full){const st=S.st;if(!st||!st.tot)return"";const rk=ranks(st.tot),pr=st.prev||{};
  return `<div class="eh-bd">${sorted().map(u=>{const d=(pr[u]||rk[u])-rk[u];const sx=st.stats?.[u];return `<div class="eh-br" data-u="${esc(u)}"><span class="eh-rk">${rk[u]}</span>${av(u,36)}<b>${nmOf(u)}</b>
    ${full?`<span class="eh-mv ${d>0?"up":d<0?"dn":""}">${d>0?"▲"+d:d<0?"▼"+(-d):"–"}</span><span class="eh-rp">+${st.res?st.res.rp[u]||0:0}</span><span class="eh-ud">${sx.u} unique · ${sx.d} shared</span>`:""}<span class="eh-tt">${st.tot[u]}</span></div>`}).join("")}</div>`}
function boardView(){const st=S.st,next=st.rd<RN()?st.order[st.rd%st.order.length]:null;const pr=st.prev||{};
  view(`<div class="eh-bv"><div class="eh-hrow"><h2 class="eh-h2">Leaderboard · after round ${st.rd}</h2>${S.host?`<button class="eh-btn sm" data-a="next">Next</button>`:`<span class="eh-pill"><b data-tm></b>s</span>`}</div>
   ${boardHTML(true)}<p class="eh-big sm">${next?`${next===myId()?"You spin":nmOf(next)+" spins"} the wheel next`:"Final results coming up!"}</p></div>`,"bvv");clock();
  const rows=[...UI.querySelectorAll(".eh-br")],h=rows[0]?rows[0].getBoundingClientRect().height+6:50;const po=st.order.slice().sort((a,b)=>(pr[a]||1)-(pr[b]||1));
  rows.forEach((r,i)=>{const was=st.prev?po.indexOf(r.dataset.u):i;if(was!==i){r.style.transform=`translateY(${(was-i)*h}px)`;r.style.transition="none";requestAnimationFrame(()=>requestAnimationFrame(()=>{r.style.transition="transform .9s cubic-bezier(.3,1.4,.5,1) .5s";r.style.transform=""}));if(i<was)setTimeout(()=>snd("rank"),600)}})}
function finalView(){const st=S.st,rk=ranks(st.tot),so=sorted(),me=myId(),n=st.order.length;
  const aw=(lab,desc,f,cmp)=>{let best=null,bv=null;st.order.forEach(u=>{const v=f(st.stats[u]);if(v==null)return;if(bv==null||cmp(v,bv)){bv=v;best=u}});return best&&bv?`<div class="eh-aw">${av(best,36)}<div><b>${lab}</b><span>${nmOf(best)} · ${desc(bv)}</span></div></div>`:""};
  const pod=[so[1],so[0],so[2]].map((u,k)=>u?`<div class="eh-pd p${[2,1,3][k]}">${av(u,[60,78,54][k])}<b>${nmOf(u)}</b><span>${st.tot[u]}</span><div class="eh-blk">${rk[u]}</div></div>`:"<div></div>").join("");
  view(`<div class="eh-fv"><div class="eh-fl"><h2 class="eh-h2">${rk[me]===1?"You win!":nmOf(so[0])+" wins!"}</h2><div class="eh-pod">${pod}</div>
     <div class="eh-row">${S.host?`<button class="eh-btn" data-a="again">Play again</button>`:""}<button class="eh-btn alt" data-a="close">Return to Judos</button></div></div>
    <div class="eh-fr"><div class="eh-tw"><table><thead><tr><th>#</th><th></th><th>Points</th><th>Unique</th><th>Shared</th><th>Correct</th><th>Invalid</th></tr></thead><tbody>
     ${so.map(u=>{const x=st.stats[u];return `<tr class="${u===me?"me":""}"><td>${rk[u]}</td><td class="who">${av(u,26)}<b>${nmOf(u)}</b></td><td class="tot">${st.tot[u]}</td><td>${x.u}</td><td>${x.d}</td><td>${x.v}</td><td>${x.x}</td></tr>`}).join("")}</tbody></table></div>
     <div class="eh-aws">${aw("The Original",v=>v+" unique",x=>x.u,(a,b)=>a>b)}${aw("The Copycat",v=>v+" shared",x=>x.d,(a,b)=>a>b)}${aw("The Speedster",v=>(v/1000).toFixed(1)+"s average fill",x=>x.sp.length?x.sp.reduce((a,b)=>a+b,0)/x.sp.length:null,(a,b)=>a<b)}${aw("The Dictionary",v=>v+" valid",x=>x.v,(a,b)=>a>b)}${aw("The Wildcard",v=>v+" voted out",x=>x.rj,(a,b)=>a>b)}</div></div></div>`,"fvv");
  snd("win");const mid=S.code+":"+st.gid;if(!S.paid[mid]){S.paid[mid]=1;try{const r=J.result&&J.result("ensan",rk[me],n,mid);if(r&&J.coinCard)setTimeout(()=>J.coinCard(r,"ensan"),1400)}catch(e){}}}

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
#ehs{position:fixed;left:0;right:0;top:0;height:100vh;height:100dvh;z-index:2147480000;background:#221a4d;background-image:radial-gradient(circle at 20% 15%,#3a2c86 0,transparent 40%),radial-gradient(circle at 85% 80%,#5a2470 0,transparent 45%),radial-gradient(#ffffff14 1.5px,transparent 1.6px);background-size:auto,auto,22px 22px;color:#fff;font-family:"Lilita One",system-ui,sans-serif;overflow:hidden;-webkit-tap-highlight-color:transparent}
#ehs *{box-sizing:border-box}#ehs button{font-family:inherit;cursor:pointer}
.eh-x{position:absolute;left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));z-index:5;background:#fff;color:#221a4d;border:0;border-radius:10px;padding:6px 12px;font-size:14px;box-shadow:0 3px 0 #0006}
.eh-ui[data-waiting]::after{content:attr(data-waiting);position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;background:#211744;color:white;padding:8px 14px;border-radius:16px;font:600 14px system-ui;z-index:9;pointer-events:none}
.eh-ui{position:absolute;inset:0;overflow:auto;padding:calc(10px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(12px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))}
.eh-mid{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding-top:30px}
.eh-h{font-size:clamp(24px,5vw,38px);margin:0;font-weight:400}.eh-h2{font-size:clamp(20px,3.6vw,28px);margin:0;font-weight:400}
.eh-s{margin:0;color:#d9d2ff;font-family:system-ui,sans-serif;font-weight:700;font-size:14px}.eh-s.sm{font-size:12px;opacity:.85}
.eh-big{font-size:clamp(20px,3.4vw,30px);margin:6px 0}.eh-big.sm{font-size:20px;text-align:center}
.eh-logo{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 10px;margin-bottom:4px}
.eh-logo span{font-size:clamp(34px,8vw,64px);line-height:1;padding:4px 12px 8px;border-radius:16px;background:var(--c);transform:rotate(var(--r));box-shadow:0 6px 0 var(--d),0 10px 20px #0005;animation:ehbob 2.4s ease-in-out infinite}
.eh-logo span:nth-child(2){animation-delay:.3s}.eh-logo span:nth-child(3){animation-delay:.6s}
@keyframes ehbob{50%{translate:0 -5px}}
.eh-row{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:4px}
.eh-btn{background:#FFD23F;color:#2a1f00;border:0;border-radius:16px;padding:10px 20px;font-size:18px;box-shadow:0 5px 0 #b8860b;transition:transform .08s}
.eh-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #b8860b}.eh-btn.big{font-size:22px;padding:12px 28px}.eh-btn.sm{font-size:14px;padding:6px 12px;box-shadow:0 3px 0 #b8860b}
.eh-btn.alt{background:#ffffff1f;color:#fff;box-shadow:0 4px 0 #0005}.eh-btn:disabled{opacity:.5;filter:grayscale(.6)}
.eh-code{width:140px;padding:11px;border-radius:14px;border:3px solid #fff;background:#140f30;color:#fff;font:400 22px "Lilita One",sans-serif;letter-spacing:6px;text-align:center;text-transform:uppercase}
.eh-av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:#8C6CF0;color:#fff;font-size:18px;flex:none}
#ehs .fav{flex:none}
.eh-lob{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:980px;margin:34px auto 0}
.eh-roomc{background:#140f30;border:3px dashed #FFD23F;border-radius:18px;padding:10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px}.eh-roomc span{color:#d9d2ff;font-size:13px}.eh-roomc b{font-size:46px;letter-spacing:8px;color:#FFD23F;line-height:1}
.eh-set{margin-top:10px;display:flex;flex-direction:column;gap:6px}.eh-lbl{font-size:14px;color:#d9d2ff;margin-top:4px}
.eh-seg{display:flex;gap:6px;flex-wrap:wrap}.eh-seg button{flex:1;background:#ffffff14;color:#fff;border:2px solid #ffffff30;border-radius:12px;padding:7px 8px;font-size:14px}.eh-seg button.on{background:#FFD23F;color:#2a1f00;border-color:#FFD23F}.eh-seg button:disabled{cursor:default}
.eh-chips{display:flex;flex-wrap:wrap;gap:6px}.eh-chips span{display:inline-flex;align-items:center;gap:4px;padding:4px 10px 4px 6px;border-radius:999px;font-size:14px}
.eh-pl{display:flex;flex-direction:column;gap:6px;margin:6px 0 10px}.eh-pl>div{display:flex;align-items:center;gap:10px;background:#ffffff12;border-radius:14px;padding:6px 10px}.eh-pl>div.me{outline:2px solid #FFD23F}.eh-pl b{flex:1;font-size:18px;font-weight:400}.eh-pl i{font-style:normal;font-size:13px;color:#d9d2ff}
.eh-lobr{display:flex;flex-direction:column;gap:8px}
.eh-wv{display:grid;grid-template-columns:1fr minmax(260px,46%);gap:10px;align-items:center;min-height:100%}
.eh-wl{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
.eh-rd{background:#FFD23F;color:#2a1f00;border-radius:12px;padding:4px 14px;font-size:22px;box-shadow:0 4px 0 #b8860b;transform:rotate(-2deg)}.eh-rd.sm{font-size:15px;padding:3px 8px}
.eh-spinner.wait{animation:ehbob 1s ease-in-out infinite}.eh-spinner.go{animation:ehshake .25s linear infinite}.eh-spinner.cheer{animation:ehjump .5s ease-out 3}
@keyframes ehshake{25%{rotate:-6deg}75%{rotate:6deg}}@keyframes ehjump{40%{translate:0 -24px;scale:1.1}}
.eh-used{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;max-width:330px}.eh-used i{font-style:normal;width:22px;height:22px;border-radius:6px;background:#ffffff1c;font-size:13px;line-height:22px}.eh-used i.x{background:#e2475a;text-decoration:line-through}
.eh-wr{position:relative;display:flex;justify-content:center;align-items:center}
.eh-wheel{width:min(84vmin,420px);max-width:100%;aspect-ratio:1;border-radius:50%;box-shadow:0 10px 0 #0006,0 0 0 6px #FFD23F;will-change:transform}.eh-wheel svg{width:100%;height:100%;display:block}
.eh-wheel.mine{cursor:grab;animation:ehwig 1.2s ease-in-out infinite}@keyframes ehwig{50%{rotate:6deg}}
.eh-ptr{position:absolute;top:-6px;left:50%;translate:-50% 0;z-index:2;width:0;height:0;border-left:18px solid transparent;border-right:18px solid transparent;border-top:34px solid #fff;filter:drop-shadow(0 4px 0 #0007)}
.eh-lt{display:inline-block;background:#FFD23F;color:#2a1f00;border-radius:12px;padding:0 12px;animation:ehjump .5s 2}
.eh-bigL{font-size:clamp(120px,30vmin,220px);line-height:1;color:#FFD23F;text-shadow:0 10px 0 #b8860b,0 18px 30px #0008;animation:ehin .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes ehin{from{scale:.1;rotate:-30deg}}
.eh-cnt{font-size:56px;width:84px;height:84px;border-radius:50%;background:#E8457A;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 0 #6e1532}.eh-cnt.pop{animation:ehin .35s cubic-bezier(.2,1.6,.4,1)}
.eh-crowd{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.eh-crowd span{animation:ehjump .6s ease-out infinite}
.eh-ui.wr{padding-top:0;display:flex;flex-direction:column;overflow:hidden}
.eh-wbar{flex:none;display:flex;align-items:center;gap:10px;padding:calc(6px + env(safe-area-inset-top)) 8px 8px 86px;background:#140f30;margin:0 calc(-12px - env(safe-area-inset-right)) 0 calc(-12px - env(safe-area-inset-left));box-shadow:0 4px 0 #0005;z-index:3}
.eh-lb{width:54px;height:54px;border-radius:14px;background:#FFD23F;color:#2a1f00;font-size:40px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 0 #b8860b;transform:rotate(-4deg);flex:none}.eh-lb.sm{width:40px;height:40px;font-size:28px}
.eh-tm{font-size:30px;min-width:70px;text-align:center}.eh-tm.hot{color:#ff6b7d;animation:ehshake .5s linear infinite}
.eh-stop{margin-left:auto;width:clamp(86px,14vw,120px);height:clamp(56px,10vh,72px);border-radius:999px;border:5px solid #fff;background:#9b2232;color:#ffd0d6;font-size:clamp(22px,4vw,30px);box-shadow:0 6px 0 #4d0d16;letter-spacing:1px;flex:none}
.eh-stop.ready{background:#e2223a;color:#fff;animation:ehpulse .8s ease-in-out infinite}.eh-stop:disabled{opacity:.55}.eh-stop.hit{animation:ehin .3s}
@keyframes ehpulse{50%{scale:1.08;box-shadow:0 6px 0 #4d0d16,0 0 0 8px #e2223a55}}
.eh-cards{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;padding:16px 4px 40vh}
.eh-card{background:var(--c);border-radius:20px;padding:10px 10px 12px;box-shadow:0 6px 0 var(--d);transform:rotate(var(--tl));display:flex;flex-direction:column;gap:8px;transition:transform .15s}
.eh-card:focus-within{transform:rotate(0) scale(1.03);box-shadow:0 6px 0 var(--d),0 0 0 4px #fff}
.eh-card:last-child .eh-ch b{font-size:16px;line-height:1.1}.eh-ch{display:flex;align-items:center;gap:6px}.eh-ch b{font-size:22px;font-weight:400;text-shadow:0 2px 0 var(--d)}
.eh-in{width:100%;border:0;border-radius:12px;padding:10px 12px;font:400 22px "Lilita One",sans-serif;color:var(--d);background:#fff;box-shadow:inset 0 3px 0 #0002}.eh-in:disabled{background:#ffffffc0}
.eh-lockov,.eh-stopov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;z-index:4;pointer-events:none}
.eh-lockov.on{display:flex;background:#140f30cc}.eh-lockov b{font-size:46px;color:#FFD23F;animation:ehin .4s}.eh-lockov span{font-family:system-ui;font-weight:700;color:#d9d2ff}
.eh-stopov.on{display:flex}.eh-stopc{background:#e2223a;border:5px solid #fff;border-radius:24px;padding:14px 22px;display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:0 8px 0 #4d0d16;animation:ehin .4s cubic-bezier(.2,1.6,.4,1);transition:all .4s}
.eh-stopc b{font-size:clamp(24px,5vw,40px)}.eh-stopc span{font-size:20px}.eh-stopc i{font-style:normal;background:#fff;color:#e2223a;border-radius:8px;padding:0 8px}
.eh-stopov.small{align-items:flex-start;justify-content:flex-start;padding:76px 0 0 10px}.eh-stopov.small .eh-stopc{scale:.55;transform-origin:top left;padding:8px 14px}
.eh-hrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-left:80px;margin-bottom:8px}
.eh-pill{background:#ffffff1f;border-radius:999px;padding:4px 12px;font-size:16px}
.eh-vl{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:10px}
.eh-vc{background:var(--c);border-radius:18px;padding:10px;box-shadow:0 5px 0 var(--d);display:flex;flex-direction:column;gap:8px}
.eh-va{display:flex;align-items:center;gap:8px;background:#fff;color:var(--d);border-radius:12px;padding:6px 10px}.eh-va b{font-size:24px;font-weight:400}
.eh-vb{display:flex;gap:8px}.eh-vb button{flex:1;border:0;border-radius:12px;padding:8px;font-size:18px;background:#ffffffd0;color:#155c35;box-shadow:0 4px 0 #0004}.eh-vb button.no{color:#8a1426}.eh-vb button.on{background:#1FA971;color:#fff}.eh-vb button.no.on{background:#e2223a;color:#fff}
.eh-rvh{display:flex;align-items:center;gap:10px;background:var(--c);box-shadow:0 6px 0 var(--d);border-radius:20px;padding:8px 14px;margin:0 0 12px 80px;transform:rotate(-1.5deg);animation:ehin .5s cubic-bezier(.2,1.6,.4,1)}.eh-rvh b{font-size:34px;font-weight:400;flex:1}
.eh-rvl{display:flex;flex-direction:column;gap:8px}
.eh-rr{display:grid;grid-template-columns:auto 110px 1fr auto 60px;align-items:center;gap:10px;background:#ffffff12;border-radius:16px;padding:6px 10px;opacity:0;animation:ehrow .45s cubic-bezier(.2,1.5,.4,1) forwards}
@keyframes ehrow{from{opacity:0;translate:-40px 0}to{opacity:1;translate:0 0}}
.eh-rrn{font-weight:400;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eh-rrw{font-size:26px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.eh-tag{font-family:system-ui;font-weight:800;font-size:12px;border-radius:999px;padding:3px 10px;background:#ffffff26}
.eh-pts{font-size:30px;text-align:right}
.eh-rr.uni{background:#1FA97155;box-shadow:inset 0 0 0 3px #1FA971}.eh-rr.uni .eh-pts{color:#B4FF7A;animation:ehin .5s cubic-bezier(.2,1.8,.4,1) both;animation-delay:inherit}
.eh-rr.dup{background:#ffffff14;box-shadow:inset 0 0 0 3px var(--g)}.eh-rr.dup .eh-tag{background:var(--g);color:#221a4d}.eh-rr.dup .eh-pts{color:var(--g)}
.eh-rr.bad .eh-rrw{text-decoration:line-through;color:#ff9aa6}.eh-rr.bad .eh-tag{background:#e2223a}.eh-rr.bad{animation:ehrow .45s forwards,ehshake .3s 2}.eh-rr.emp{opacity:.55}.eh-rr.emp{animation:ehrow .45s forwards}
.eh-tw{overflow:auto;border-radius:16px;background:#140f30}
.eh-tw table{border-collapse:collapse;width:100%;font-family:system-ui;font-weight:700;font-size:14px}
.eh-tw th{font-family:"Lilita One",sans-serif;font-weight:400;font-size:16px;padding:8px;text-align:left;position:sticky;top:0;background:#140f30}
.eh-tw td{padding:6px 8px;border-top:1px solid #ffffff18;white-space:nowrap}.eh-tw td i{font-style:normal;margin-left:6px;font-size:11px;background:#ffffff26;border-radius:6px;padding:1px 5px}
.eh-tw td.uni i{background:#1FA971}.eh-tw td.dup i{background:#FFD23F;color:#221a4d}.eh-tw td.bad{color:#ff9aa6;text-decoration:line-through}.eh-tw td.emp{opacity:.5}
.eh-tw td.who{display:flex;align-items:center;gap:6px}.eh-tw td.tot{font-family:"Lilita One";font-size:20px;color:#FFD23F}.eh-tw tr.me td{background:#ffffff10}
.eh-bd{display:flex;flex-direction:column;gap:6px;max-width:760px;margin:0 auto}
.eh-br{display:flex;align-items:center;gap:10px;background:#ffffff14;border-radius:16px;padding:6px 12px;position:relative}
.eh-br b{flex:1;font-weight:400;font-size:18px}.eh-rk{width:34px;height:34px;border-radius:50%;background:#FFD23F;color:#2a1f00;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}
.eh-mv{font-family:system-ui;font-weight:800;font-size:13px;width:34px}.eh-mv.up{color:#B4FF7A}.eh-mv.dn{color:#ff9aa6}
.eh-rp{color:#B4FF7A;font-size:18px}.eh-ud{font-family:system-ui;font-weight:700;font-size:12px;color:#d9d2ff}.eh-tt{font-size:26px;min-width:56px;text-align:right}
.eh-fv{display:grid;grid-template-columns:minmax(260px,40%) 1fr;gap:14px;padding-top:30px}
.eh-fl{display:flex;flex-direction:column;align-items:center;gap:10px}
.eh-pod{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:6px;width:100%;max-width:380px}
.eh-pd{display:flex;flex-direction:column;align-items:center;gap:3px;animation:ehin .6s cubic-bezier(.2,1.6,.4,1) both}.eh-pd.p1{animation-delay:.6s}.eh-pd.p2{animation-delay:.3s}
.eh-pd b{font-weight:400;font-size:15px}.eh-pd span{color:#FFD23F}.eh-blk{width:100%;border-radius:10px 10px 0 0;background:#8C6CF0;display:flex;justify-content:center;font-size:30px;padding-top:4px;box-shadow:inset 0 -6px 0 #0003}
.eh-pd.p1 .eh-blk{height:96px;background:#FFD23F;color:#2a1f00}.eh-pd.p2 .eh-blk{height:70px;background:#c9d2e3;color:#2a3550}.eh-pd.p3 .eh-blk{height:52px;background:#e39a5c;color:#4a2208}
.eh-pd.p1 .fav,.eh-pd.p1 .eh-av{animation:ehjump .7s ease-out infinite}
.eh-aws{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:10px}
.eh-aw{display:flex;align-items:center;gap:8px;background:#ffffff14;border-radius:14px;padding:6px 10px}.eh-aw b{display:block;color:#FFD23F;font-weight:400;font-size:16px}.eh-aw span{font-family:system-ui;font-weight:700;font-size:12px;color:#d9d2ff}
.eh-toast{position:absolute;left:50%;bottom:24px;translate:-50% 0;background:#fff;color:#221a4d;border-radius:12px;padding:8px 16px;z-index:9;font-size:16px;box-shadow:0 4px 0 #0005;pointer-events:none}
@media (max-width:700px) and (orientation:portrait){.eh-lob,.eh-wv,.eh-fv{grid-template-columns:1fr}.eh-rr{grid-template-columns:auto minmax(0,1fr) auto 40px;gap:2px 6px}.eh-rrn{grid-column:2;grid-row:1;font-size:13px}.eh-rrw{grid-column:2;grid-row:2;font-size:19px}.eh-rra,.eh-rr .eh-tag,.eh-rr .eh-pts{grid-row:1/3}.eh-rra{grid-column:1}.eh-rr .eh-tag{grid-column:3}.eh-rr .eh-pts{grid-column:4}.eh-wbar{padding-left:84px;gap:6px}.eh-tm{font-size:24px;min-width:56px}.eh-cards{grid-template-columns:1fr 1fr;gap:10px}.eh-hrow,.eh-rvh{margin-left:0;padding-left:0;margin-top:34px}.eh-ud{display:none}}
@media (max-height:440px){.eh-cards{padding-top:10px;gap:10px}.eh-card{padding:6px 8px 8px;gap:4px}.eh-ch b{font-size:18px}.eh-in{padding:6px 10px;font-size:19px}.eh-lob{margin-top:30px}.eh-roomc b{font-size:36px}.eh-mid{padding-top:34px}}
`;
