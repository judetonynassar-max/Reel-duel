import {own as ownGL} from "./judosfree.js?v=2";
/* Judos · Aayle aa Fared Mayle — team survey game show (inspired by the classic family survey show format).
   The room creator's phone referees everything (scores, timers, turns, buzzers), like the other Judos games. */
import {paint} from "./judoslook.js?v=11";
import * as FC from "./feudcore.js?v=1";
import * as FS from "./feudshow.js?v=1";
let J=null,ROOT=null,R=null,HT=null,CT=null,AC=null,THREE=null,CAST=null,AV3=null,S3=null;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=s=>ROOT&&ROOT.querySelector(s);
const TCOL=["#E8457A","#1E88E5"],TDARK=["#8c1d44","#0d4d8c"],TNAME=["Red Team","Blue Team"];
const MULT=[1,1,2,3],TARGET=300,FMT=200,MAXP=10;
const COINS={complete:500,win:3000,steal:15,top:10,perfect:25,fm:100};   /* easy to rebalance */
const BOTN=["Robo Rita","Bolt 3000","Clanky","Sparky","Gizmo","Rusty","Chip","Byte","Mimo 9","Kilo"];
const S={view:"",code:"",host:false,off:0,lastClk:0,st:null,hs:null,actN:0,sel:null,seenTk:-1,draft:"",chat:{},lastRev:0,lastStr:0,lastPh:""};
const G={done:{},q:null,fm:null,bots:{},used:new Set(),stats:{},mid:""};   /* host-only private data: the full answer board never leaves this phone until revealed */

/* ---------------- sound (original synth bleeps) ---------------- */
function snd(k){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t=AC.currentTime;
  const N=(f,d,ty="square",v=.08,at=0,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g);g.connect(AC.destination);o.start(t+at);o.stop(t+at+d+.05)};
  ({ding:()=>{N(880,.18,"triangle",.14);N(1320,.4,"triangle",.12,.12)},x:()=>{N(140,.55,"sawtooth",.16);N(147,.55,"square",.1)},buzz:()=>{N(520,.12,"square",.12);N(780,.2,"square",.1,.08)},
    arm:()=>N(1200,.06,"sine",.1),tick:()=>N(1500,.02,"square",.03),flip:()=>N(400,.08,"triangle",.1,0,1200),three:()=>{[220,180,140].forEach((f,i)=>N(f,.5,"sawtooth",.14,i*.35))},
    steal:()=>{N(110,1.2,"sine",.12,0,90);N(165,1.2,"triangle",.06)},round:()=>[392,523,659,784].forEach((f,i)=>N(f,.18,"square",.08,i*.1)),
    win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>N(f,.22,"square",.08,i*.13)),dup:()=>{N(300,.1,"square",.1);N(300,.1,"square",.1,.15)},coin:()=>[988,1319].forEach((f,i)=>N(f,.12,"square",.07,i*.08)),ui:()=>N(600,.05,"sine",.06)})[k]()}catch(e){}}

/* ---------------- room ---------------- */
const peers=()=>R?R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string"):[];
const meP=()=>peers().find(p=>p.sameTab);
const myId=()=>{const m=meP();return m&&m.by||"me"};
/* hn: how often the show changed hands. The newest host is the host, also when the first one comes back */const hnOf=p=>p.presence.st&&p.presence.st.hn||0;
const hostP=()=>peers().filter(p=>p.presence.host).sort((a,b)=>hnOf(b)-hnOf(a)||(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];
const byU=u=>peers().find(p=>p.by===u);
const hnow=()=>Date.now()+S.off;
const st=()=>S.st;
const pl=u=>{const s=st();return s&&s.pl?s.pl.find(p=>p.u===u):null};
const nm=u=>{const p=pl(u);if(p)return p.nm;const q=byU(u);return q?q.presence.nm:"?"};
const team=t=>(st()&&st().pl||[]).filter(p=>p.team===t);
/* the answers that are not on the board yet travel folded, only so that another phone can go on when the host is gone */
const fold=o=>{try{return btoa(unescape(encodeURIComponent(JSON.stringify(o))))}catch(e){return null}},unfold=s=>{try{return JSON.parse(decodeURIComponent(escape(atob(s))))}catch(e){return null}};
function pub(){if(R&&S.host)R.presence({st:S.hs,clk:Date.now(),bk:fold({q:G.q,fm:G.fm,fo:G.fo,stats:G.stats,mid:G.mid,done:G.done,used:[...G.used]})}).catch(()=>{})}
const shiftT=(o,d)=>typeof o==="number"?(o>1.6e12&&o<4e12?o+d:o):Array.isArray(o)?o.map(x=>shiftT(x,d)):o&&typeof o==="object"?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,shiftT(v,d)])):o;
function takeOver(){const first=peers().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)||String(a.peer).localeCompare(String(b.peer)))[0];if(!first||!first.sameTab||!S.st||S.st.ph==="gone")return;const b=unfold(S.bk)||{};
  Object.assign(G,{q:b.q||null,fm:b.fm||null,fo:b.fo||[0,0],stats:b.stats||{},mid:b.mid||"",done:b.done||{},used:new Set(b.used||[]),bots:{},buzz:[],buzzT:null,stealT:null});
  S.hs=shiftT(S.st,-S.off);S.hs.hn=(S.hs.hn||0)+1;S.off=0;S.host=true;S.hostMissAt=0;const now=Date.now();if(S.hs.e&&S.hs.e<now+2500)S.hs.e=now+2500;S.st=S.hs;clearInterval(HT);HT=setInterval(htick,150);R.presence({host:true}).catch(()=>{});pub();toast("The host left. The show goes on from your phone");render()}
function snap(x){return x?{ph:x.ph,rev:(x.rev||[]).slice(),strikes:x.strikes||0,last:x.last,active:x.active,round:x.round}:null}
function hset(p){S.hs=Object.assign({},S.hs,p);if(S.hs.ph!=="lobby"){let y=null;try{y=FS.direct(S.snap,S.hs,nm)}catch(e){}if(y)S.hs.say=y}S.snap=snap(S.hs);pub();S.st=S.hs;render()}
function act(type,v){S.actN++;R&&R.presence({act:{n:S.actN,tk:st()?st().tk:0,type,v,t:hnow()}}).catch(()=>{})}

async function enter(code,host,mode){if(R)leave();S.code=code;S.host=host;S.hostMissAt=0;view(`<div class="ff-mid"><h1>${host?"Opening the studio":"Joining"}</h1><p>Code ${esc(code.toUpperCase())}</p></div>`);
  let RM=null;try{const c=window.claude;RM=c&&c.use?await c.use("room"):null}catch(e){}
  if(!RM)return view(`<div class="ff-mid"><h1>Can't reach the game server</h1><p>Check your internet and try again.</p><button class="ff-btn" data-a="menu">Back</button></div>`);
  try{R=await Promise.race([RM.join("feud-"+code),new Promise((_,j)=>setTimeout(()=>j(new Error("t")),12000))])}catch(e){return view(`<div class="ff-mid"><h1>Couldn't open that room</h1><button class="ff-btn" data-a="menu">Back</button></div>`)}
  const me=J.me||{};R.presence({nm:String(J.name?J.name():"Player").slice(0,16),av:me.av||null,look:me.look||null,lv:J.level?J.level():1,host,jt:Date.now(),rdy:false,team:null,ch:(me.look&&Object.keys(me.look).length)?"you3d":null,cht:Date.now()}).catch(()=>{});
  if(host){S.hs={ph:"lobby",mode:mode||"friends",tn:TNAME.slice(),bots:[],gid:Date.now().toString(36),tk:0};pub();S.st=S.hs;HT=setInterval(htick,150)}
  FC.loadBank().catch(()=>{});R.onPeers(onPeers);CT=setInterval(clock,250);render()}
function leave(){try{FS.music(null);FS.hush()}catch(e){}S.snap=null;S.say=null;S.hostMissAt=0;clearInterval(HT);clearInterval(CT);HT=CT=null;if(R)try{R.leave()}catch(e){}R=null;S.st=S.hs=null;S.view="";stop3D()}
function onPeers(){if(!R)return;const h=hostP();if(S.host&&h&&!h.sameTab&&hnOf(h)>(S.hs&&S.hs.hn||0)){S.host=false;clearInterval(HT);HT=null;S.hs=null;S.lastClk=0;R.presence({host:false,st:null,bk:null}).catch(()=>{})}
  if(!S.host&&h){S.hostMissAt=0;const P=h.presence;if(P.bk)S.bk=P.bk;if(typeof P.clk==="number"&&P.clk!==S.lastClk){S.lastClk=P.clk;S.off=globalThis.JHOST?globalThis.JHOST(P,P.clk-Date.now()):P.clk-Date.now()}if(P.st)S.st=P.st}
  if(S.host){S.st=S.hs;hostInbox()}render()}
function clock(){if(!S.st)return;renderTimer();if(!S.host&&R&&S.st.ph!=="gone"&&S.st.ph!=="end"){if(hostP()){S.hostMissAt=0}else if(!S.hostMissAt){S.hostMissAt=Date.now()}else if(Date.now()-S.hostMissAt>6000){takeOver();if(!S.host&&S.st.ph!=="lobby"&&Date.now()-S.hostMissAt>45000){S.st={ph:"gone"};render()}}}}

/* ================= LOBBY ================= */
const humans=()=>peers().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)).slice(0,MAXP);
function lobbyTeams(){const s=st(),T=[[],[]];humans().forEach(p=>{const t=p.presence.team;if(t===0||t===1)T[t].push({u:p.by,nm:p.presence.nm,h:1,p})});(s.bots||[]).forEach(b=>T[b.team].push({u:b.u,nm:b.nm,bot:1,b}));return T}
const claimOk=(p,all)=>{const c=p.presence.ch;if(!c||c==="you3d")return true;return !all.some(q=>q!==p&&q.presence.ch===c&&((q.presence.cht||0)<(p.presence.cht||0)||((q.presence.cht||0)===(p.presence.cht||0)&&q.by<p.by)))};
const takenBy=id=>{const all=peers();if((st().bots||[]).some(b=>b.ch===id))return true;return all.some(p=>!p.sameTab&&p.presence.ch===id&&claimOk(p,all))};
function lobby(){const s=st(),me=meP(),T=lobbyTeams(),total=T[0].length+T[1].length,un=humans().filter(p=>p.presence.team!==0&&p.presence.team!==1);
  const allRdy=humans().every(p=>(p.presence.team===0||p.presence.team===1)&&p.presence.ch&&claimOk(p,peers())&&(p.presence.rdy||p.presence.host));
  const can=T[0].length>0&&T[1].length>0&&total>=2&&total<=MAXP&&allRdy&&!un.length;
  const myT=me?me.presence.team:null,mine=me&&me.presence.ch,sel=S.sel||mine,cast=CAST?CAST.CH.filter(c=>c.id!=="you3d"):[];
  const col=t=>`<div class="ff-team" style="--c:${TCOL[t]};--d:${TDARK[t]}"><div class="ff-tn">${(S.host||myT===t)?`<input data-tname="${t}" value="${esc(s.tn[t])}" maxlength="16" aria-label="Team ${t+1} name">`:`<b>${esc(s.tn[t])}</b>`}</div>
    ${T[t].map(m=>`<div class="ff-mem">${m.bot?`<span class="ff-bt">BOT</span>`:""}<span class="n">${esc(m.nm)}${m.h&&m.p.sameTab?" (you)":""}</span>${m.h?`<i class="${m.p.presence.rdy||m.p.presence.host?"y":""}">${m.p.presence.rdy||m.p.presence.host?"Ready":"…"}</i>`:`<i>${esc(m.b.diff)}</i>`}
      ${S.host?`<button data-mv="${esc(m.u)}" aria-label="Move ${esc(m.nm)} to the other team">⇄</button>${m.bot?`<button data-df="${esc(m.u)}" aria-label="Change difficulty">Lv</button><button data-rb="${esc(m.u)}" aria-label="Remove bot">✕</button>`:""}`:""}</div>`).join("")||`<p class="ff-dim">No one yet</p>`}
    ${myT!==t?`<button class="ff-btn sm w" data-jt="${t}">Join ${esc(s.tn[t])}</button>`:""}
    ${S.host&&s.mode==="bots"&&total<MAXP?`<button class="ff-btn sm k" data-ab="${t}">+ Add bot</button>`:""}</div>`;
  const grid=(true?`<button class="ff-ch ${mine==="you3d"?"mine":""} ${sel==="you3d"&&mine!=="you3d"?"sel":""}" data-pick="you3d"><span class="fav">★</span><span>My avatar</span></button>`:"")+cast.map(c=>{const tk=takenBy(c.id);return `<button class="ff-ch ${mine===c.id?"mine":""} ${sel===c.id&&mine!==c.id?"sel":""} ${tk?"tk":""}" data-pick="${c.id}" ${tk?"disabled":""}>${CAST.faceImg(c.id,"x")}<span>${tk?"TAKEN":esc(c.n)}</span></button>`}).join("");
  return `<div class="ff-lob"><div class="ff-top"><button class="ff-btn sm w" data-a="menu">Leave</button><b>AAYLE AA FARED MAYLE</b><span class="ff-code">${esc(S.code.toUpperCase())}</span></div>
   <div class="ff-mode">${s.mode==="bots"?"Friends + Bots":"Friends Only"}${S.host?` · <button class="ff-link" data-a="mode">switch</button>`:""} · <button class="ff-link" data-a="invite">Send invite</button></div>
   <div class="ff-teams">${col(0)}${col(1)}</div>
   ${un.length?`<p class="ff-dim">Waiting to pick a team: ${un.map(p=>esc(p.presence.nm)).join(", ")}</p>`:""}
   ${S.host?`<button class="ff-btn sm w" data-a="balance">Auto-balance teams</button>`:""}
   <h3>Pick your contestant</h3><div class="ff-grid">${grid}</div>
   <div class="ff-row"><button class="ff-btn k" data-a="confirm" ${sel&&sel!==mine?"":"disabled"}>${sel&&sel!==mine?"Confirm":mine?"Locked in":"Tap a character"}</button>${S.host?"":`<button class="ff-btn w" data-a="ready" ${mine&&(myT===0||myT===1)?"":"disabled"}>${me&&me.presence.rdy?"Ready! (undo)":"I'm ready"}</button>`}</div>
   ${S.host?`<button class="ff-btn" data-a="start" ${can?"":"disabled"}>START THE SHOW</button><p class="ff-dim">${total<2?"Need at least 2 contestants":!T[0].length||!T[1].length?"Both teams need someone":!allRdy?"Waiting for everyone to pick a team, a character and tap Ready":"Ready to roll · "+total+" contestants"}</p>`:`<p class="ff-dim">The host starts the show.</p>`}</div>`}

/* ================= HOST: the referee ================= */
function hostInbox(){const s=S.hs;if(!s)return;peers().forEach(p=>{const a=p.presence.act;if(!a||!p.by)return;const last=G.done[p.by]||0;if(a.n<=last)return;G.done[p.by]=a.n;onAct(p.by,a)})}
function startShow(){const s=S.hs,T=lobbyTeams(),P=[];T.forEach((m,t)=>m.forEach(x=>{if(x.h)P.push({u:x.u,nm:x.p.presence.nm.slice(0,14),team:t,ch:x.p.presence.ch,look:x.p.presence.ch==="you3d"?x.p.presence.look:null,av:x.p.presence.av});else P.push({u:x.u,nm:x.b.nm,team:t,ch:x.b.ch,bot:1,diff:x.b.diff})}));
  G.stats={};P.forEach(p=>G.stats[p.u]={ok:0,top:0,pts:0,fast:0,steal:0});G.mid=s.gid+":"+Date.now().toString(36);G.fo=[0,0];
  hset({ph:"intro",pl:P,sc:[0,0],round:0,i0:Date.now(),e:Date.now()+15000,tk:s.tk+1,res:null,msg:""})}
function pickQ(filter){const B=FC.bank();if(!B)return null;let pool=B.filter(q=>!G.used.has(q.id)&&(!filter||filter(q)));if(!pool.length){G.used.clear();pool=B.slice()}
  /* avoid what this phone saw in recent matches too */
  let recent=[];try{recent=JSON.parse(localStorage.getItem("ff-recent")||"[]")}catch(e){}const fresh=pool.filter(q=>!recent.includes(q.id));if(fresh.length>=4)pool=fresh;
  const q=pool[Math.floor(Math.random()*pool.length)];G.used.add(q.id);recent=recent.concat([q.id]).slice(-120);try{localStorage.setItem("ff-recent",JSON.stringify(recent))}catch(e){}return q}
function newRound(){const s=S.hs,r=s.round+1,sudden=r>4,mult=sudden?3:MULT[r-1];const q=pickQ(sudden?(x=>x.a.length>=4):null);if(!q){hset({msg:"Loading questions…",e:Date.now()+1500});return}
  G.q=q;const t0=team(0),t1=team(1),f=[t0[G.fo[0]%t0.length].u,t1[G.fo[1]%t1.length].u];G.fo[0]++;G.fo[1]++;
  const banner=r===3?"DOUBLE POINTS":r===4?"TRIPLE POINTS":sudden?"SUDDEN DEATH":"";
  hset({ph:banner?"banner":"walk",banner,round:r,mult,sudden,q:{t:q.t,ar:q.ar,c:q.c,n:q.a.length},rev:[],bank:0,strikes:0,ctrl:null,fo:{p:f,tries:[],best:null},active:null,e:Date.now()+(banner?3200:2600),tk:s.tk+1,msg:"",sugs:[],last:null,x:0})}
function reveal(i,by){const s=S.hs,a=G.q.a[i];if(s.rev.some(r=>r.i===i))return false;s.rev=s.rev.concat([{i,n:a.n,p:a.p,by:by||null}]);if(by&&!s.sudden)s.bank+=a.p;return true}
function onAct(u,a){const s=S.hs;if(a.type==="skip"&&s.ph==="intro"){hset({e:Date.now()});return}
  if(a.tk!==s.tk)return;
  if(a.type==="buzz"&&s.ph==="buzz"&&s.fo.p.includes(u)&&!s.fo.buzzed){if((a.t||0)<s.armed-80)return;const t=a.t||s.armed;G.buzz=G.buzz||[];G.buzz.push({u,t});if(!G.buzzT)G.buzzT=setTimeout(resolveBuzz,260);return}
  if(a.type==="ans")return judgeAns(u,String(a.v||"").slice(0,60),a.t);
  if(a.type==="choose"&&s.ph==="choose"&&u===s.chooser)return choose(a.v==="pass");
  if(a.type==="sug"&&s.ph==="steal"&&pl(u)&&pl(u).team===s.stealT){hset({sugs:s.sugs.concat([{u,v:String(a.v||"").slice(0,40)}]).slice(-12)});return}
  if(a.type==="fm"&&(s.ph==="fm1"||s.ph==="fm2"))return fmAns(u,a.v);
  if(a.type==="fmpick"&&s.ph==="fmpick"&&u===s.fmPicker)return fmPick(a.v)}
function resolveBuzz(){const s=S.hs;G.buzzT=null;const b=(G.buzz||[]).sort((x,y)=>x.t-y.t)[0];G.buzz=[];if(!b||s.ph!=="buzz")return;
  hset({ph:"foans",fo:Object.assign({},s.fo,{buzzed:b.u,first:b.u}),active:b.u,e:Date.now()+10000,tk:s.tk+1,msg:""});snd("buzz")}
function judgeAns(u,v,t){const s=S.hs;if(u!==s.active)return;const m=FC.match(G.q,v);
  if(s.ph==="foans")return foAnswer(u,v,m);
  if(s.ph==="play"){const dup=m.i>=0&&s.rev.some(r=>r.i===m.i);if(dup){hset({msg:`"${v}" is already on the board, try another`,dupN:(s.dupN||0)+1});return}
    if(m.i>=0){reveal(m.i,u);const st0=G.stats[u];st0.ok++;st0.pts+=G.q.a[m.i].p;if(m.i===0)st0.top++;const ms=Date.now()-(s.e-15000);if(!st0.fast||ms<st0.fast)st0.fast=ms;
      S.hs.last={u,v,ok:1,i:m.i};if(s.rev.filter(r=>r.by).length>=G.q.a.length)return endRound(s.ctrl,true);return nextTurn()}
    S.hs.last={u,v,ok:0};return strike()}
  if(s.ph==="steal"&&u===s.captain){if(m.i>=0&&!s.rev.some(r=>r.i===m.i)){reveal(m.i,u);G.stats[u].steal++;S.hs.last={u,v,ok:1,i:m.i,steal:1};return endRound(s.stealT,false,true)}S.hs.last={u,v,ok:0,steal:1};return endRound(s.ctrl,false,false)}
  if(s.ph==="sdans")return sdAnswer(u,v,m)}
function foAnswer(u,v,m){const s=S.hs,fo=Object.assign({},s.fo),tm=pl(u).team,ok=m.i>=0&&!s.rev.some(r=>r.i===m.i);
  if(s.sudden){return sdAnswer(u,v,m)}
  fo.tries=fo.tries.concat([{u,v,i:ok?m.i:-1}]);if(ok){reveal(m.i,u);G.stats[u].ok++;if(m.i===0)G.stats[u].top++;if(!fo.best||m.i<fo.best.i)fo.best={i:m.i,t:tm,u}}
  S.hs.last={u,v,ok:ok?1:0,i:ok?m.i:-1};
  if(ok&&m.i===0)return foWon(fo,tm,u);
  if(fo.tries.length>=2&&fo.best)return foWon(fo,fo.best.t,fo.best.u);
  if(fo.tries.length>=6){G.fo[0]--;G.fo[1]--;S.hs.round--;hset({fo,msg:"Nobody found it. New question!",ph:"wait",active:null,e:Date.now()+1800,next:"round",tk:s.tk+1});return}
  const other=fo.p.find(x=>x!==u);hset({fo,active:other,e:Date.now()+10000,tk:s.tk+1,msg:ok?`${nm(other)} can beat it with a higher answer`:`${nm(other)}, your turn`});if(!ok)snd("x")}
function foWon(fo,t,u){hset({fo,ph:"choose",chooser:u,ctrl:t,active:null,e:Date.now()+10000,tk:S.hs.tk+1,msg:`${S.hs.tn[t]} wins the face-off!`})}
function choose(pass){const s=S.hs,t=pass?1-s.ctrl:s.ctrl;const order=team(t).map(p=>p.u),fu=s.fo.p.find(x=>pl(x).team===t);let i=order.indexOf(fu);
  const rot=order.slice(i+1).concat(order.slice(0,i+1));hset({ph:"play",ctrl:t,order:rot,ti:0,active:rot[0],e:Date.now()+15000,tk:s.tk+1,msg:`${s.tn[t]} ${pass?"gets passed the board":"plays"}!`,dupN:0})}
function nextTurn(){const s=S.hs,ti=(s.ti+1)%s.order.length;hset({ti,active:s.order[ti],e:Date.now()+15000,tk:s.tk+1,msg:"",dupN:0})}
function strike(){const s=S.hs,n=s.strikes+1;if(n>=3){const stT=1-s.ctrl,tm=team(stT),cap=(tm.find(p=>!p.bot)||tm[0]).u;hset({strikes:3,x:Date.now(),ph:"steal",stealT:stT,captain:cap,active:cap,sugs:[],e:Date.now()+20000,tk:s.tk+1,msg:`${s.tn[stT]} can steal!`});return}
  const ti=(s.ti+1)%s.order.length;hset({strikes:n,x:Date.now(),ti,active:s.order[ti],e:Date.now()+15000,tk:s.tk+1,msg:"",dupN:0})}
function endRound(t,perfect,stole){const s=S.hs,pts=s.bank*s.mult,sc=s.sc.slice();sc[t]+=pts;
  if(perfect)G.perfect=(G.perfect||[]).concat([t]);if(stole)G.stealT=(G.stealT||[]).concat([t]);
  hset({ph:"reveal",sc,won:{t,pts,stole:!!stole,perfect:!!perfect},active:null,e:Date.now()+1200,tk:s.tk+1,msg:stole?`${s.tn[t]} STEALS ${pts}!`:`${s.tn[t]} takes ${pts}!`})}
function sdAnswer(u,v,m){const s=S.hs,fo=Object.assign({},s.fo),tm=pl(u).team;fo.tries=fo.tries.concat([{u,v}]);S.hs.last={u,v,ok:m.i===0?1:0};
  if(m.i===0){reveal(0,u);G.stats[u].ok++;G.stats[u].top++;const pts=G.q.a[0].p*3,sc=s.sc.slice();sc[tm]+=pts;return hset({fo,ph:"reveal",sc,won:{t:tm,pts},e:Date.now()+1200,tk:s.tk+1,msg:`Number one! ${s.tn[tm]} +${pts}`})}
  if(fo.tries.length>=2){hset({fo,msg:"Not the top answer. New question!",ph:"wait",active:null,e:Date.now()+2000,next:"round",tk:s.tk+1});return}
  const other=fo.p.find(x=>x!==u);hset({fo,active:other,ph:"foans",e:Date.now()+10000,tk:s.tk+1,msg:`Only the number one answer counts. ${nm(other)}?`})}
/* fast money */
function startFM(){const s=S.hs,t=s.winner,tm=team(t);const opts=tm.filter(p=>s.mode==="bots"||!p.bot);
  if(opts.length<2){return fmPick([opts[0].u])}
  const picker=(tm.find(p=>!p.bot)||tm[0]).u;hset({ph:"fmpick",fmPicker:picker,e:Date.now()+20000,tk:s.tk+1,msg:`${s.tn[t]}, pick 2 players for Fast Money`})}
function fmPick(list){const s=S.hs,tm=team(s.winner);let L=(list||[]).filter(u=>tm.some(p=>p.u===u));if(!L.length)L=tm.map(p=>p.u).slice(0,2);if(L.length>2)L=L.slice(0,2);
  const solo=L.length<2;const qs=[];for(let i=0;i<5;i++)qs.push(pickQ());const qs2=solo?[0,1,2,3,4].map(()=>pickQ()):qs;
  G.fm={qs,qs2,a1:[],a2:[]};hset({ph:"fmintro",fmP:[L[0],solo?L[0]:L[1]],solo,fmQ:qs.map(q=>q.t),fmQ2:qs2.map(q=>q.t),fmA1:null,fmA2:null,fmN:0,e:Date.now()+5000,tk:s.tk+1,msg:"FAST MONEY!"})}
function fmAns(u,v){const s=S.hs,two=s.ph==="fm2";if(u!==s.fmP[two?1:0])return;const L=two?G.fm.a2:G.fm.a1,qi=v&&typeof v.qi==="number"?v.qi:-1;if(qi<0||qi>4||L[qi]&&L[qi].done)return;
  const q=(two?G.fm.qs2:G.fm.qs)[qi];if(v.pass){if(!L[qi])L[qi]={pass:1};return pubFM()}
  const m=FC.match(q,String(v.v||"").slice(0,60));
  if(two&&!s.solo&&m.i>=0&&G.fm.a1[qi]&&G.fm.a1[qi].i===m.i){hset({msg:"Duplicate! Try another answer",dup:Date.now()});return}
  L[qi]={v:String(v.v||"").slice(0,40),i:m.i,p:m.i>=0?q.a[m.i].p:0,done:1};pubFM()}
function pubFM(){const s=S.hs,two=s.ph==="fm2",L=two?G.fm.a2:G.fm.a1;const n=L.filter(x=>x&&x.done).length;hset({fmN:n,fmPass:[0,1,2,3,4].filter(i=>L[i]&&L[i].pass&&!L[i].done)});if(n>=5)fmEndStage()}
function fmEndStage(){const s=S.hs,two=s.ph==="fm2";const pack=L=>[0,1,2,3,4].map(i=>{const x=L[i];return x&&x.done?{v:x.v,p:x.p,n:x.i>=0?(two?G.fm.qs2:G.fm.qs)[i].a[x.i].n:""}:{v:"",p:0}});
  if(!two)hset({ph:"fm1rev",fmA1:pack(G.fm.a1),e:Date.now()+7500,tk:s.tk+1,msg:""});
  else{const A2=[0,1,2,3,4].map(i=>{const x=G.fm.a2[i];return x&&x.done?{v:x.v,p:x.p,n:x.i>=0?G.fm.qs2[i].a[x.i].n:""}:{v:"",p:0}});const tot=s.fmA1.reduce((a,b)=>a+b.p,0)+A2.reduce((a,b)=>a+b.p,0);hset({ph:"fm2rev",fmA2:A2,fmTot:tot,e:Date.now()+9000,tk:s.tk+1})}}
function finish(){const s=S.hs,w=s.winner,fmWin=(s.fmTot||0)>=FMT;const coins={},mvp=Object.entries(G.stats).sort((a,b)=>b[1].pts-a[1].pts)[0];
  const allBotsEasyOpp=t=>team(1-t).every(p=>p.bot&&p.diff==="easy");
  s.pl.forEach(p=>{if(p.bot)return;let c=COINS.complete,why=["Played +"+COINS.complete];const S0=G.stats[p.u]||{};
    if(p.team===w){c+=COINS.win;why.push("Win +"+COINS.win)}
    const steals=(G.stealT||[]).filter(t=>t===p.team).length;if(steals){c+=COINS.steal*steals;why.push("Steal +"+COINS.steal*steals)}
    if(S0.top){c+=COINS.top*S0.top;why.push("No. 1 answers +"+COINS.top*S0.top)}
    const perf=(G.perfect||[]).filter(t=>t===p.team).length;if(perf){c+=COINS.perfect*perf;why.push("Perfect board +"+COINS.perfect*perf)}
    if(fmWin&&p.team===w){c+=COINS.fm;why.push("Fast Money +"+COINS.fm)}
    if(s.mode==="bots"&&allBotsEasyOpp(p.team)){c=Math.round(c/2);why.push("Easy bots: half coins")}
    if(s.pl.filter(q=>!q.bot).length>1){c=p.team===w?25000:5000;why=[p.team===w?"Winning team +25000":"Played +5000"]}
    coins[p.u]={c,why}});
  hset({ph:"end",res:{w,sc:s.sc,fmTot:s.fmTot||0,fmWin,mvp:mvp?mvp[0]:null,stats:G.stats,coins,mid:G.mid},e:0,tk:s.tk+1,active:null})}
function htick(){const s=S.hs;if(!s||s.ph==="lobby"||s.ph==="end")return;const now=Date.now();botTick(now);
  if(s.e&&now<s.e)return;
  switch(s.ph){
   case"intro":return newRound();
   case"banner":return hset({ph:"walk",e:now+2600,tk:s.tk+1});
   case"walk":return hset({ph:"buzz",armed:now+1800,e:now+1800+12000,tk:s.tk+1,msg:""});
   case"buzz":{G.fo[0]--;G.fo[1]--;S.hs.round--;hset({msg:"Nobody buzzed! New question",ph:"wait",active:null,e:now+1500,next:"round",tk:s.tk+1});return}
   case"wait":if(s.next==="round"){S.hs.next=null;return newRound()}return;
   case"foans":{const fo=s.fo;return s.sudden?sdAnswer(s.active,"",{i:-1}):foAnswer(s.active,"",{i:-1})}
   case"choose":return choose(false);
   case"play":S.hs.last={u:s.active,v:"",ok:0,timeout:1};return strike();
   case"steal":S.hs.last={u:s.captain,v:"",ok:0,steal:1,timeout:1};return endRound(s.ctrl,false,false);
   case"reveal":{const hid=G.q.a.map((a,i)=>i).filter(i=>!s.rev.some(r=>r.i===i));if(hid.length){reveal(hid[0],null);snd("flip");return hset({rev:S.hs.rev,e:now+900})}
     const sc=s.sc,lead=sc[0]>=TARGET||sc[1]>=TARGET;if(lead){const w=sc[0]>=sc[1]?0:1;return hset({ph:"win",winner:w,e:now+6000,tk:s.tk+1,msg:`${s.tn[w]} wins the game!`})}
     return hset({ph:"roundEnd",e:now+3500,tk:s.tk+1})}
   case"roundEnd":return newRound();
   case"win":return startFM();
   case"fmpick":return fmPick(null);
   case"fmintro":return hset({ph:"fm1",e:now+20000,fmN:0,fmPass:[],tk:s.tk+1,msg:""});
   case"fm1":return fmEndStage();
   case"fm1rev":return hset({ph:"fm2",e:now+25000,fmN:0,fmPass:[],tk:s.tk+1,msg:""});
   case"fm2":return fmEndStage();
   case"fm2rev":return finish();}}

/* ================= BOTS (run on the host phone, same rules and matcher as people) ================= */
function botTick(now){const s=S.hs;if(!s.pl)return;const B=G.bots;const key=s.ph+":"+s.tk;
  const D=u=>FC.DIFF[pl(u).diff]||FC.DIFF.normal,plan=(u,ms,fn)=>{const k=key+":"+u;if(B[k])return;B[k]={at:now+ms,fn}};
  if(s.ph==="buzz")s.fo.p.forEach(u=>{if(pl(u).bot)plan(u,(s.armed-now)+FC.rnd(...D(u).react),()=>onAct(u,{type:"buzz",tk:S.hs.tk,t:Date.now()}))});
  if(["foans","play","steal","sdans"].includes(s.ph)&&s.active&&pl(s.active).bot){const u=s.active;plan(u,FC.rnd(...D(u).think),()=>{const avoid=S.hs.rev.map(r=>r.n).concat(S.hs.ph==="steal"?S.hs.sugs.map(x=>x.v):[]);
      let g=FC.botGuess(G.q,pl(u).diff,avoid);if(S.hs.ph==="steal"&&S.hs.sugs.length&&Math.random()<.6)g=S.hs.sugs[Math.floor(Math.random()*S.hs.sugs.length)].v;onAct(u,{type:"ans",tk:S.hs.tk,v:g})})}
  if(s.ph==="steal")team(s.stealT).forEach(p=>{if(p.bot&&p.u!==s.captain)plan(p.u,FC.rnd(2500,9000),()=>onAct(p.u,{type:"sug",tk:S.hs.tk,v:FC.botGuess(G.q,p.diff,S.hs.rev.map(r=>r.n))}))});
  if(s.ph==="choose"&&pl(s.chooser).bot)plan(s.chooser,FC.rnd(1500,3000),()=>onAct(s.chooser,{type:"choose",tk:S.hs.tk,v:Math.random()<.85?"play":"pass"}));
  if(s.ph==="fmpick"&&pl(s.fmPicker).bot)plan(s.fmPicker,2000,()=>fmPick(null));
  if((s.ph==="fm1"||s.ph==="fm2")){const u=s.fmP[s.ph==="fm2"?1:0];if(pl(u).bot){const L=s.ph==="fm2"?G.fm.a2:G.fm.a1,qi=[0,1,2,3,4].find(i=>!(L[i]&&L[i].done));
      if(qi!=null)plan(u+qi+(s.dup||""),FC.rnd(2200,4200),()=>{const q=(s.ph==="fm2"?G.fm.qs2:G.fm.qs)[qi];fmAns(u,{qi,v:FC.botGuess(q,pl(u).diff,s.ph==="fm2"&&G.fm.a1[qi]?[G.fm.a1[qi].v]:[])})})}}
  Object.keys(B).forEach(k=>{const b=B[k];if(b.at&&now>=b.at){b.at=0;try{b.fn()}catch(e){console.error(e)}}})}

/* ================= CLIENT VIEWS ================= */
function view(h){if(!ROOT)return;const ui=ROOT.querySelector(".ff-ui");ui.innerHTML=h}
function boardHTML(){const s=st();if(!s.q)return"";const n=s.q.n,cells=[];for(let i=0;i<8;i++){if(i>=n){cells.push(`<div class="ff-tile off"></div>`);continue}const r=s.rev.find(x=>x.i===i);
    cells.push(r?`<div class="ff-tile on ${r.i===S.flash?"flip":""}"><span>${esc(r.n)}</span><b>${r.p}</b></div>`:`<div class="ff-tile"><em>${i+1}</em></div>`)}
  return `<div class="ff-board"><div class="ff-q">${esc(s.q.t)}</div><div class="ff-meta"><span>${[0,1,2].map(k=>`<i class="${k<s.strikes?"on":""}">X</i>`).join("")}</span><span>BANK <b>${s.bank||0}</b></span><span>${s.sudden?"SUDDEN DEATH":"ROUND "+s.round} · x${s.mult}</span></div><div class="ff-tiles">${cells.join("")}</div></div>`}
function scoreBar(){const s=st();return `<div class="ff-sb"><span style="background:${TCOL[0]}">${esc(s.tn[0])} <b>${s.sc[0]}</b></span><span class="mid">to ${TARGET}</span><span style="background:${TCOL[1]}">${esc(s.tn[1])} <b>${s.sc[1]}</b></span></div>`}
const tleft=()=>{const s=st();return s&&s.e?Math.max(0,(s.e-hnow())/1000):0};
function dock(){const s=st(),me=myId(),mine=pl(me),ph=s.ph,act0=s.active===me;
  const timer=`<div class="ff-tm"><div id="ff-bar"></div></div><div class="ff-tl" id="ff-tl"></div>`;
  const input=(lbl,type)=>`<form class="ff-in" data-form="${type||"ans"}"><input id="ff-ans" autocomplete="off" autocapitalize="off" maxlength="60" placeholder="${esc(lbl)}" aria-label="${esc(lbl)}"><button class="ff-btn">SEND</button></form>`;
  const msg=s.msg?`<p class="ff-msg">${esc(s.msg)}</p>`:"";
  if(ph==="intro")return `<div class="ff-vs"><b style="color:${TCOL[0]}">${esc(s.tn[0])} 0</b> · <b style="color:${TCOL[1]}">${esc(s.tn[1])} 0</b></div><p class="ff-dim">First to ${TARGET}</p><button class="ff-btn w sm" data-a="skip">Skip intro</button>`;
  if(ph==="banner")return `<div class="ff-big ${s.sudden?"red":""}">${esc(s.banner)}</div>`;
  if(ph==="walk")return `<p class="ff-msg">Face-off: <b style="color:${TCOL[0]}">${esc(nm(s.fo.p[0]))}</b> vs <b style="color:${TCOL[1]}">${esc(nm(s.fo.p[1]))}</b></p>`;
  if(ph==="buzz"){const mineFo=s.fo.p.includes(me),armed=hnow()>=s.armed;return mineFo?`<button class="ff-buzz" data-a="buzz" ${armed?"":"disabled"}>${armed?"BUZZ!":"GET READY"}</button>`:`<p class="ff-msg">${esc(nm(s.fo.p[0]))} and ${esc(nm(s.fo.p[1]))} race to the buzzer…</p>`}
  if(ph==="foans"||ph==="sdans")return msg+(act0?input("Your answer…")+timer:`<p class="ff-msg">${esc(nm(s.active))} is answering…</p>`+timer);
  if(ph==="choose")return msg+(s.chooser===me?`<div class="ff-row"><button class="ff-btn" data-a="play">PLAY</button><button class="ff-btn w" data-a="pass">PASS</button></div>`+timer:`<p class="ff-msg">${esc(nm(s.chooser))} decides: play or pass?</p>`);
  if(ph==="play")return msg+`<p class="ff-turn" style="background:${TCOL[s.ctrl]}">${act0?"YOUR TURN":esc(nm(s.active))+"'s turn"}</p>`+(act0?input("Type an answer…"):"")+timer;
  if(ph==="steal"){const inT=mine&&mine.team===s.stealT,cap=s.captain===me;
    if(!inT)return `<p class="ff-msg">${esc(s.tn[s.stealT])} is trying to steal…</p>`+timer;
    return `<p class="ff-turn" style="background:${TCOL[s.stealT]}">STEAL! ${cap?"You're the captain, send the final answer":"Suggest answers to "+esc(nm(s.captain))}</p>
     <div class="ff-chat">${(s.sugs||[]).map(x=>`<span>${esc(nm(x.u))}: <b>${esc(x.v)}</b></span>`).join("")||`<span class="ff-dim">Team ideas show here (only your team sees them)</span>`}</div>`+(cap?input("Final answer…"):input("Suggest…","sug"))+timer}
  if(ph==="reveal"||ph==="roundEnd")return msg+(s.won?`<p class="ff-turn" style="background:${TCOL[s.won.t]}">${esc(s.tn[s.won.t])} +${s.won.pts}</p>`:"");
  if(ph==="win")return `<div class="ff-big">${esc(s.tn[s.winner])} WINS!</div><p class="ff-dim">Next: Fast Money</p>`;
  if(ph==="fmpick"){if(s.fmPicker!==me)return `<p class="ff-msg">${esc(nm(s.fmPicker))} is picking the Fast Money players…</p>`+timer;
    return `<p class="ff-msg">Pick 2 players for Fast Money</p><div class="ff-pick">${team(s.winner).filter(p=>s.mode==="bots"||!p.bot).map(p=>`<label><input type="checkbox" value="${esc(p.u)}" data-fmp> ${esc(p.nm)}</label>`).join("")}</div><button class="ff-btn" data-a="fmgo">GO</button>`+timer}
  if(ph==="fmintro")return `<div class="ff-big">FAST MONEY</div><p class="ff-dim">${esc(nm(s.fmP[0]))}${s.solo?" plays both parts":" then "+esc(nm(s.fmP[1]))} · reach ${FMT} points</p>`;
  if(ph==="fm1"||ph==="fm2"){const who=s.fmP[ph==="fm2"?1:0],other=s.fmP[ph==="fm2"?0:1],me1=who===me,Q=ph==="fm2"?s.fmQ2:s.fmQ;
    if(!me1&&ph==="fm1"&&me===other&&!s.solo)return `<div class="ff-big">YOU'RE BACKSTAGE</div><p class="ff-dim">No peeking: you'll answer the same 5 questions next.</p>`+timer;
    if(!me1)return `<p class="ff-msg">${esc(nm(who))} is playing Fast Money… ${s.fmN}/5</p>`+timer;
    S.fmq=S.fmq==null?0:S.fmq;const left=[0,1,2,3,4].filter(i=>!(S.fmDone||{})[ph+i]);if(!left.includes(S.fmq))S.fmq=left[0];
    return left.length?`<p class="ff-q2">${S.fmq+1}/5 · ${esc(Q[S.fmq])}</p>`+input("Answer fast…","fm")+`<button class="ff-btn w sm" data-a="fmpass">Pass</button>`+timer:`<p class="ff-msg">Done! Waiting for the clock…</p>`+timer}
  if(ph==="fm1rev"||ph==="fm2rev")return fmBoard();
  if(ph==="end")return endHTML();
  if(ph==="wait")return msg;
  return msg}
function fmBoard(){const s=st(),A1=s.fmA1||[],A2=s.fmA2||[],tot=A1.reduce((a,b)=>a+b.p,0)+A2.reduce((a,b)=>a+b.p,0);
  return `<div class="ff-fm"><div class="ff-fmh">FAST MONEY · <b>${tot}</b> / ${FMT}</div>${[0,1,2,3,4].map(i=>`<div class="r"><span>${esc((A1[i]||{}).v||"—")}</span><b>${(A1[i]||{}).p||0}</b><span>${esc((A2[i]||{}).v||(s.ph==="fm2rev"?"—":""))}</span><b>${s.ph==="fm2rev"?(A2[i]||{}).p||0:""}</b></div>`).join("")}</div>${s.ph==="fm2rev"?`<div class="ff-big ${tot>=FMT?"":"red"}">${tot>=FMT?"GRAND PRIZE!":"So close!"}</div>`:""}`}
function endHTML(){const s=st(),r=s.res,me=myId(),c=r.coins[me];const nmOf=u=>esc(nm(u));const sts=Object.entries(r.stats);
  const best=(k,lo)=>{const L=sts.filter(([u,x])=>x[k]);if(!L.length)return null;L.sort((a,b)=>lo?a[1][k]-b[1][k]:b[1][k]-a[1][k]);return L[0]};
  const mo=best("ok"),tp=best("top"),fs=best("fast",1),sl=best("steal");
  if(c&&S.paid!==r.mid){S.paid=r.mid;const p=J.me,mp=pl(me);try{p.gs=p.gs||{};const g=p.gs.feud=p.gs.feud||{p:0,w:0};g.p++;if(mp&&mp.team===r.w)g.w++;p.xp=(p.xp||0)+20+(mp&&mp.team===r.w?25:0);J.save&&J.save()}catch(e){}
    setTimeout(()=>{const g=J.grant?J.grant("feud:"+r.mid,c.c):null;snd("coin");if(g&&J.coinCard)J.coinCard(g,"feud",()=>{})},1200)}
  return `<div class="ff-end"><div class="ff-big">${esc(s.tn[r.w])} WIN</div><div class="ff-vs"><b style="color:${TCOL[0]}">${esc(s.tn[0])} ${r.sc[0]}</b> · <b style="color:${TCOL[1]}">${esc(s.tn[1])} ${r.sc[1]}</b></div>
   <p class="ff-dim">Fast Money: ${r.fmTot} / ${FMT} ${r.fmWin?"· WON":""}</p>
   <div class="ff-aw">${r.mvp?`<span>MVP <b>${nmOf(r.mvp)}</b></span>`:""}${mo?`<span>Most correct <b>${nmOf(mo[0])} (${mo[1].ok})</b></span>`:""}${tp?`<span>Most No. 1s <b>${nmOf(tp[0])} (${tp[1].top})</b></span>`:""}${fs?`<span>Fastest <b>${nmOf(fs[0])} (${(fs[1].fast/1000).toFixed(1)}s)</b></span>`:""}${sl?`<span>Steals <b>${nmOf(sl[0])}</b></span>`:""}</div>
   ${c?`<p class="ff-coins">+${c.c} coins · ${c.why.map(esc).join(" · ")}</p>`:""}
   ${S.host?`<div class="ff-row"><button class="ff-btn" data-a="rematch">Rematch</button><button class="ff-btn w" data-a="tolobby">Change teams</button></div>`:`<p class="ff-dim">The host can start a rematch.</p>`}<button class="ff-btn w sm" data-a="menu">Return to Judos</button></div>`}
const HOSTCAM={hello:1,double:1,triple:1,sudden:1,win:1,fmintro:1,bye:1,read:1};const CROWDCAM={stole:1,sweep:1,fmwin:1};
function onShow(s){FS.music(FS.musicFor(s));const y=s.say;if(!y||y.n===S.sayN)return;S.sayN=y.n;
  if(Date.now()-(y.at||0)-S.off>9000)return;   /* old line seen by a late joiner */
  const txt=FS.lineOf(y);S.say={txt,until:Date.now()+Math.max(2600,txt.length*65)};S.talk=true;FS.speak(txt,()=>{S.talk=false});setTimeout(()=>{if(!FS.isMuted()||1)S.talk=false},Math.max(1800,txt.length*55));
  if(y.fx){FS.sting(y.fx);S.mood={k:y.fx,until:Date.now()+2600}}if(y.k==="fmwin"||y.k==="win")FS.sting("fanfare");
  if(HOSTCAM[y.k])S.cut={k:"host",until:Date.now()+(y.k==="read"?2200:2800)};else if(CROWDCAM[y.k])S.cut={k:"crowd",until:Date.now()+1900};
  clearTimeout(S.sayT);S.sayT=setTimeout(()=>{S.lastKey="";render()},S.say.until-Date.now()+50)}
function sayHTML(){const y=S.say;if(!y||Date.now()>y.until)return"";return `<div class="ff-say"><b>${esc(FS.HOST)}</b><span>${esc(y.txt)}</span></div>`}
function render(){if(!ROOT)return;const s=st();
  if(!R){return view(menuHTML())}
  if(!s){return view(`<div class="ff-mid"><h1>Looking for the host…</h1><button class="ff-btn w" data-a="menu">Back</button></div>`)}
  if(s.ph==="gone"){return view(`<div class="ff-mid"><h1>The host left</h1><p>This show is over.</p><button class="ff-btn" data-a="menu">Back</button></div>`)}
  if(s.ph==="lobby"){stop3D();const el=$(".ff-grid"),sy=el?el.scrollTop:0,fe=document.activeElement,fid=fe&&fe.dataset&&fe.dataset.tname;if(fid!=null)return;view(lobby());const g2=$(".ff-grid");if(g2)g2.scrollTop=sy;return}
  start3D();onShow(s);
  if(s.rev&&s.rev.length>S.lastRev){const r=s.rev[s.rev.length-1];S.flash=r.i;if(r.by)snd("ding");S.lastRev=s.rev.length}if(s.rev&&s.rev.length<S.lastRev)S.lastRev=s.rev.length;
  if(s.x&&s.x!==S.lastStr){S.lastStr=s.x;if(s.strikes>=3)snd("three");else snd("x");showX(s.strikes)}
  if(s.ph!==S.lastPh){if(s.ph==="banner"||s.ph==="intro")snd("round");if(s.ph==="steal")snd("steal");if(s.ph==="win"||(s.ph==="fm2rev"&&s.fmTot>=FMT))snd("win");if(s.ph==="buzz")setTimeout(()=>snd("arm"),Math.max(0,s.armed-hnow()));if(s.ph==="fm1"||s.ph==="fm2"){S.fmq=0;S.fmDone={}}S.lastPh=s.ph}
  if(s.dup&&s.dup!==S.lastDup){S.lastDup=s.dup;snd("dup");if(S.fmLastQ!=null&&S.fmDone){delete S.fmDone[s.ph+S.fmLastQ];S.fmq=S.fmLastQ;S.lastKey=""}}
  const focus=document.activeElement&&document.activeElement.id==="ff-ans",draft=focus?document.activeElement.value:"",tkKey=(S.say&&Date.now()<S.say.until?S.sayN:0)+":"+s.ph+":"+s.tk+":"+(s.fmN||0)+":"+(S.fmq||0)+":"+(s.msg||"")+":"+JSON.stringify(s.sugs||[]).length+":"+(s.rev||[]).length+":"+(s.strikes||0);
  if(focus&&S.lastKey===tkKey)return;S.lastKey=tkKey;
  const board=["fm1","fm2","fm1rev","fm2rev","fmintro","fmpick","end"].includes(s.ph)||s.ph==="intro"?"":boardHTML();
  view(`${s.ph==="end"?"":scoreBar()}${board}${sayHTML()}<div class="ff-dock">${dock()}</div>`);
  const inp=$("#ff-ans");if(inp){inp.value=draft;if(focus||s.active===myId()||s.ph.startsWith("fm"))setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},30)}renderTimer();upd3D()}
function renderTimer(){const s=st();if(!s||!ROOT)return;if(s.ph==="buzz"){const bz=$(".ff-buzz");if(bz&&bz.disabled&&S.buzzed!==s.tk&&hnow()>=s.armed){bz.disabled=false;bz.textContent="BUZZ!"}}const b=$("#ff-bar"),l=$("#ff-tl");if(!b)return;const tot={foans:10,sdans:10,play:15,steal:20,choose:10,fm1:20,fm2:25,fmpick:20,buzz:12}[s.ph]||10;const t=tleft();b.style.width=Math.min(100,t/tot*100)+"%";if(l)l.textContent=Math.ceil(t)+"s";
}
function showX(n){const o=document.createElement("div");o.className="ff-x";o.innerHTML="X".repeat(Math.max(1,Math.min(3,n))).split("").map(()=>"<i>X</i>").join("");ROOT.appendChild(o);setTimeout(()=>o.remove(),1500)}
function menuHTML(){return `<div class="ff-menu"><button class="ff-btn w sm ff-back" data-a="close">‹ Judos</button><div class="ff-logo">AAYLE AA <br>FARED MAYLE</div><p class="ff-dim">Two teams. One survey. Guess what most people said.</p>
  <div class="ff-card"><b>Friends Only</b><span>2-10 real players, no bots ever.</span><button class="ff-btn" data-a="cfr">Create room</button></div>
  <div class="ff-card"><b>Friends + Bots</b><span>Add bots to any team, pick Easy, Normal or Hard.</span><button class="ff-btn k" data-a="cbo">Create room</button></div>
  <form class="ff-in" data-form="join"><input id="ff-code" maxlength="4" placeholder="Room code" aria-label="Room code" autocapitalize="characters"><button class="ff-btn w">Join</button></form>
  <p class="ff-dim">Survey numbers are made up for the game.</p></div>`}

/* ================= EVENTS ================= */
function onClick(e){FS.unlock();const b=e.target.closest("[data-a],[data-pick],[data-jt],[data-ab],[data-mv],[data-rb],[data-df]");if(!b)return;snd("ui");const s=st(),a=b.dataset.a;
  if(b.dataset.pick){S.sel=b.dataset.pick;render();return}
  if(b.dataset.jt!=null){R.presence({team:+b.dataset.jt,rdy:false}).catch(()=>{});return}
  if(S.host&&b.dataset.ab!=null){const used=new Set((s.bots||[]).map(x=>x.nm)),nmB=BOTN.find(n=>!used.has(n))||"Bot";const taken=new Set(peers().map(p=>p.presence.ch).concat((s.bots||[]).map(x=>x.ch)));const ch=(CAST?CAST.CH.filter(c=>c.id!=="you3d"&&!taken.has(c.id)):[]).map(c=>c.id)[0]||null;
    hset({bots:(s.bots||[]).concat([{u:"bot"+Date.now().toString(36)+Math.random().toString(36).slice(2,4),nm:nmB,team:+b.dataset.ab,diff:"normal",ch}])});return}
  if(S.host&&b.dataset.rb){hset({bots:s.bots.filter(x=>x.u!==b.dataset.rb)});return}
  if(S.host&&b.dataset.df){hset({bots:s.bots.map(x=>x.u===b.dataset.df?Object.assign({},x,{diff:{easy:"normal",normal:"hard",hard:"easy"}[x.diff]}):x)});return}
  if(S.host&&b.dataset.mv){const u=b.dataset.mv;const bot=(s.bots||[]).find(x=>x.u===u);if(bot){hset({bots:s.bots.map(x=>x.u===u?Object.assign({},x,{team:1-x.team}):x)});return}
    const p=byU(u);if(p){S.hs.moves=Object.assign({},S.hs.moves||{},{[u]:{t:1-(p.presence.team||0),n:Date.now()}});hset({moves:S.hs.moves})}return}
  if(a==="mute"){FS.setMuted(!FS.isMuted());b.textContent=FS.isMuted()?"🔇":"🔊";return}
  if(a==="close"){close();return}
  if(a==="menu"){leave();render();return}
  if(a==="cfr"||a==="cbo"){const c=Array.from({length:4},()=>"abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random()*31)]).join("");enter(c,true,a==="cbo"?"bots":"friends");return}
  if(a==="mode"&&S.host){const m=s.mode==="bots"?"friends":"bots";hset({mode:m,bots:m==="friends"?[]:s.bots});return}
  if(a==="invite"){if(J.inviteFriend)return J.inviteFriend("feud",S.code);const url=location.href.split("#")[0]+"#feud="+S.code,t=`Join my Aayle aa Fared Mayle room! Code ${S.code.toUpperCase()}\n${url}`;try{if(navigator.share){navigator.share({text:t}).catch(()=>{});return}}catch(er){}try{navigator.clipboard.writeText(t);toast("Invite copied")}catch(er){toast("Code: "+S.code.toUpperCase())}return}
  if(a==="balance"&&S.host){const hs=humans();const order=hs.slice().sort(()=>Math.random()-.5);const mv={};order.forEach((p,i)=>mv[p.by]={t:i%2,n:Date.now()});const bots=(s.bots||[]).map((x,i)=>Object.assign({},x,{team:(order.length+i)%2}));hset({moves:mv,bots});return}
  if(a==="confirm"){if(!S.sel||(S.sel!=="you3d"&&takenBy(S.sel)))return;R.presence({ch:S.sel,cht:Date.now(),rdy:false}).catch(()=>{});return}
  if(a==="ready"){const me=meP();R.presence({rdy:!(me&&me.presence.rdy)}).catch(()=>{});return}
  if(a==="start"&&S.host){startShow();return}
  if(a==="skip"){act("skip");return}
  if(a==="buzz"){act("buzz");S.buzzed=st().tk;b.disabled=true;b.textContent="BUZZED";snd("buzz");return}
  if(a==="play"||a==="pass"){act("choose",a);return}
  if(a==="fmpass"){act("fm",{qi:S.fmq,pass:1});S.fmq=(S.fmq+1)%5;let n=0;while((S.fmDone||{})[st().ph+S.fmq]&&n++<5)S.fmq=(S.fmq+1)%5;S.lastKey="";render();return}
  if(a==="fmgo"){const L=[...ROOT.querySelectorAll("[data-fmp]:checked")].map(x=>x.value);act("fmpick",L);return}
  if(a==="rematch"&&S.host){G.used=new Set(G.used);G.bots={};G.done={};S.paid=0;startShow();return}
  if(a==="tolobby"&&S.host){hset({ph:"lobby",pl:null,res:null,tk:s.tk+1});peers().forEach(p=>{});return}}
function onSubmit(e){const f=e.target.closest("form[data-form]");if(!f)return;e.preventDefault();const k=f.dataset.form;
  if(k==="join"){const c=($("#ff-code").value||"").trim().toLowerCase();if(/^[a-z0-9]{4}$/.test(c))enter(c,false);else toast("Enter the 4-letter code");return}
  const i=$("#ff-ans"),v=(i&&i.value||"").trim();if(!v)return;i.value="";
  if(k==="ans")act("ans",v);else if(k==="sug")act("sug",v);
  else if(k==="fm"){act("fm",{qi:S.fmq,v});S.fmLastQ=S.fmq;S.fmDone=S.fmDone||{};S.fmDone[st().ph+S.fmq]=1;const left=[0,1,2,3,4].filter(j=>!S.fmDone[st().ph+j]);S.fmq=left.length?left[(left.indexOf(S.fmq)+1)%left.length]||left[0]:0;S.lastKey="";render()}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.tname!=null){clearTimeout(t._d);t._d=setTimeout(()=>{const n=t.value.trim().slice(0,16)||TNAME[+t.dataset.tname];if(S.host){const tn=st().tn.slice();tn[+t.dataset.tname]=n;hset({tn})}else R.presence({tname:{t:+t.dataset.tname,n,at:Date.now()}}).catch(()=>{})},500)}}
function toast(t){const d=document.createElement("div");d.className="ff-toast";d.textContent=t;ROOT.appendChild(d);setTimeout(()=>d.remove(),2200)}
/* host also applies team moves / team names that guests ask for */
setInterval(()=>{if(!S.host||!S.hs||S.hs.ph!=="lobby"||!R)return;const me=meP();const mv=S.hs.moves||{};if(me&&mv[me.by]&&me.presence.team!==mv[me.by].t){R.presence({team:mv[me.by].t,rdy:false}).catch(()=>{})}
  peers().forEach(p=>{const tn=p.presence.tname;if(tn&&p.presence.team===tn.t&&S.hs.tn[tn.t]!==tn.n&&(!G.tnAt||G.tnAt[p.by]!==tn.at)){G.tnAt=G.tnAt||{};G.tnAt[p.by]=tn.at;const a=S.hs.tn.slice();a[tn.t]=tn.n;hset({tn:a})}})},400);
/* guests follow moves the host makes */
setInterval(()=>{if(S.host||!R||!S.st||S.st.ph!=="lobby")return;const me=meP(),mv=(S.st.moves||{})[me&&me.by];if(me&&mv&&mv.n!==S.mvN){S.mvN=mv.n;R.presence({team:mv.t,rdy:false}).catch(()=>{})}},400);

/* ================= 3D STUDIO (Night lights) ================= */
async function start3D(){if(S3||S.loading3D)return;S.loading3D=true;try{THREE=THREE||await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");AV3=AV3||await import("./avatar3d.js?v=9");CAST=CAST||(await import("./bouta.js?v=60")).CAST}catch(e){S.loading3D=false;return}
  S.loading3D=false;if(!ROOT||!st()||st().ph==="lobby")return;const box=ROOT.querySelector(".ff-3d"),r=ownGL(THREE,new THREE.WebGLRenderer({antialias:true}));r.setPixelRatio(Math.min(devicePixelRatio||1,2));box.appendChild(r.domElement);
  const sc=new THREE.Scene();sc.background=new THREE.Color("#0b0820");const cam=new THREE.PerspectiveCamera(44,1,.1,100);
  sc.add(new THREE.HemisphereLight(0xb9a8ff,0x1a1240,1.4));const dl=new THREE.DirectionalLight(0xffffff,1.5);dl.position.set(2,8,7);sc.add(dl);
  const M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)}),B=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c)});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,30),M("#221a52"));floor.rotation.x=-Math.PI/2;sc.add(floor);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(40,16),B("#141033"));wall.position.set(0,8,-6);sc.add(wall);
  const beams=[];[-6,-2.5,2.5,6].forEach((x,i)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(1.4,9,20,1,true),new THREE.MeshBasicMaterial({color:0xF5C542,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));m.position.set(x,5,-3);m.rotation.z=(x<0?-1:1)*.35;sc.add(m);beams.push(m)});
  /* the answer board */
  const bc=document.createElement("canvas");bc.width=1024;bc.height=560;const bt=new THREE.CanvasTexture(bc);bt.colorSpace=THREE.SRGBColorSpace;
  const fr=new THREE.Mesh(new THREE.BoxGeometry(7.4,4.2,.3),M("#F5C542"));fr.position.set(0,4.4,-5.5);sc.add(fr);const bd=new THREE.Mesh(new THREE.PlaneGeometry(7,3.83),new THREE.MeshBasicMaterial({map:bt}));bd.position.set(0,4.4,-5.33);sc.add(bd);
  /* logo sign */
  const lc=document.createElement("canvas");lc.width=1024;lc.height=160;const lx=lc.getContext("2d");lx.fillStyle="#F5C542";lx.font="900 92px Unbounded, Arial Black, sans-serif";{const w=lx.measureText("AAYLE AA FARED MAYLE").width;if(w>960)lx.font=`900 ${Math.floor(92*960/w)}px Unbounded, Arial Black, sans-serif`}lx.textAlign="center";lx.fillText("AAYLE AA FARED MAYLE",512,118);const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
  const lg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.1),new THREE.MeshBasicMaterial({map:lt,transparent:true}));lg.position.set(0,7.1,-5.5);sc.add(lg);
  /* team podiums, face-off podium with two buzzers */
  const pod=(t,x)=>{const g=new THREE.Group();g.position.set(x,0,.6);g.rotation.y=t?-.35:.35;const b=new THREE.Mesh(new THREE.BoxGeometry(4.6,.58,1),M(TCOL[t]));b.position.y=.29;g.add(b);const tp=new THREE.Mesh(new THREE.BoxGeometry(4.8,.1,1.15),M("#141414"));tp.position.y=.62;g.add(tp);sc.add(g);return g};
  const pods=[pod(0,-5.2),pod(1,5.2)];
  const fo=new THREE.Group();fo.position.set(0,0,1.8);const fb=new THREE.Mesh(new THREE.BoxGeometry(2.4,.68,.9),M("#141414"));fb.position.y=.34;fo.add(fb);const buzz=[-.6,.6].map(x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.16,20),M("#E63946"));m.position.set(x,.76,0);fo.add(m);return m});sc.add(fo);
  /* contestants */
  const figs={};(st().pl||[]).forEach(p=>{let f=null;try{f=p.ch==="you3d"?AV3.buildAvatar(THREE,p.look,{q:.6}):CAST.figure(p.ch||"djeej")}catch(e){}if(!f){f=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.6,6,10),M(TCOL[p.team]))}
    if(p.ch==="you3d"){f.userData.av3=1;f.scale.setScalar(.62)}else{const bb=new THREE.Box3().setFromObject(f),h=Math.max(.2,bb.max.y-bb.min.y),k=1.25/h;f.scale.multiplyScalar(k)}
    const g=new THREE.Group();g.add(f);sc.add(g);figs[p.u]={g,f,home:null,ph:Math.random()*6}});
  const T=[team(0),team(1)];T.forEach((m,t)=>m.forEach((p,i)=>{const P=pods[t],n=m.length,lx=(n>1?(i/(n-1)-.5)*3.6:0);const v=new THREE.Vector3(lx,0,-1.15).applyAxisAngle(new THREE.Vector3(0,1,0),P.rotation.y).add(P.position);v.y=0;figs[p.u].home=v;figs[p.u].g.position.copy(v);figs[p.u].g.rotation.y=P.rotation.y}));
  const hemi=sc.children.find(o=>o.isHemisphereLight);
  const host=FS.buildHostess(THREE);host.scale.setScalar(.66);host.position.set(-2.35,0,2.1);host.rotation.y=.45;sc.add(host);
  const aud=FS.buildAudience(THREE,10);sc.add(aud);
  S3={r,sc,cam,bc,bt,figs,pods,fo,buzz,beams,box,raf:0,host,aud,hemi,camP:new THREE.Vector3(0,4.5,13),camL:new THREE.Vector3(0,3,-1),t0:performance.now()};
  const fit=()=>{if(!S3)return;const w=box.clientWidth||innerWidth,h=box.clientHeight||innerHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};S3.fit=fit;fit();addEventListener("resize",fit);
  drawBoard();loop3D()}
function stop3D(){if(!S3)return;cancelAnimationFrame(S3.raf);try{S3.r.release()}catch(e){console.error(e)}removeEventListener("resize",S3.fit);S3=null}
function drawBoard(){if(!S3)return;const s=st(),c=S3.bc.getContext("2d");c.fillStyle="#0E1C4D";c.fillRect(0,0,1024,560);if(!s||!s.q){S3.bt.needsUpdate=true;return}
  c.fillStyle="#fff";c.font="900 30px Nunito, sans-serif";c.textAlign="center";c.fillText(s.q.t.length>58?s.q.t.slice(0,56)+"…":s.q.t,512,48);
  for(let i=0;i<8;i++){const col=i>=4?1:0,row=i%4,x=30+col*492,y=76+row*118,on=s.rev.find(r=>r.i===i);
    c.fillStyle=i>=s.q.n?"#141033":on?"#F5C542":"#221a52";c.fillRect(x,y,472,104);c.strokeStyle="#F5C542";c.lineWidth=4;c.strokeRect(x,y,472,104);
    if(on){c.fillStyle="#141414";c.textAlign="left";c.font="900 40px Nunito, sans-serif";c.fillText(on.n.slice(0,18),x+20,y+66);c.textAlign="right";c.font="400 52px 'Lilita One', Arial Black, sans-serif";c.fillText(String(on.p),x+452,y+70)}
    else if(i<s.q.n){c.fillStyle="#F5C542";c.textAlign="center";c.font="400 56px 'Lilita One', Arial Black, sans-serif";c.fillText(String(i+1),x+236,y+72)}}
  S3.bt.needsUpdate=true}
function upd3D(){if(!S3)return;drawBoard()}
function introT(s){return s.ph==="intro"&&s.i0?(hnow()-s.i0)/1000:99}
function caption(s,it){const el=ROOT&&ROOT.querySelector(".ff-cap");if(!el)return;let k="",h="";
  if(s.ph==="intro"){const T=[team(0),team(1)];if(it>=3.2&&it<6.6){k="t0";h=`<div style="background:${TCOL[0]}">${esc(s.tn[0])}<small>${T[0].map(p=>esc(p.nm)).join(" · ")}</small></div>`}
    else if(it>=6.6&&it<10){k="t1";h=`<div style="background:${TCOL[1]}">${esc(s.tn[1])}<small>${T[1].map(p=>esc(p.nm)).join(" · ")}</small></div>`}
    else if(it>=10){k="ttl";h=`<div class="ttl">AAYLE AA<br>FARED MAYLE</div>`}}
  if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=h}}
function loop3D(){if(!S3)return;let lastT=performance.now();const V=(x,y,z)=>new THREE.Vector3(x,y,z),f=()=>{if(!S3)return;S3.raf=requestAnimationFrame(f);const pn=performance.now(),dt=Math.min(.25,(pn-lastT)/1000),t=(pn-S3.t0)/1000,s=st();lastT=pn;if(!s)return;const now=Date.now(),it=introT(s),E=k=>1-Math.pow(1-k,dt*60);
  const foP=s.fo&&["walk","buzz","foans","sdans","choose"].includes(s.ph)?s.fo.p:[];
  const mood=S.mood&&now<S.mood.until?S.mood.k:"";caption(s,it);
  Object.entries(S3.figs).forEach(([u,F])=>{const p=pl(u);if(!p||!F.home)return;let tgt=F.home,rot=S3.pods[p.team].rotation.y;
    /* opening: everyone waits in the wings, then walks to the podium when their team is introduced */
    if(s.ph==="intro"&&it<(p.team?6.8:3.4)){tgt=V(p.team?13:-13,0,F.home.z);rot=p.team?-Math.PI/2:Math.PI/2;if(it<.3)F.g.position.copy(tgt)}
    if(foP.includes(u)){tgt=V(p.team?.75:-.75,0,1.0);rot=p.team?-.5:.5}
    const spd=s.ph==="intro"?.035:.06;F.g.position.lerp(tgt,E(spd));const moving=F.g.position.distanceTo(tgt)>.05;
    if(moving&&s.ph==="intro"){const d=tgt.clone().sub(F.g.position);rot=Math.atan2(d.x,d.z)}
    F.g.rotation.y+=(rot-F.g.rotation.y)*.1;
    try{CAST.animFig(F.f,t,moving?1:0,F.ph)}catch(e){}
    let y=0,lean=0;const isA=s.active===u;if(isA)y=Math.abs(Math.sin(t*6))*.08;
    const last=s.last&&s.last.u===u&&now-(F.lastAt||0)<1;
    if(s.last&&s.last.u===u&&s.last!==F.seen){F.seen=s.last;F.react=s.last.ok?"yay":"sad";F.reactUntil=now+1800}
    if(F.reactUntil>now){if(F.react==="yay")y=Math.abs(Math.sin(t*10))*.25;else{lean=.35;y=-.04}}
    if(isA&&["foans","sdans"].includes(s.ph)&&s.fo&&s.fo.p.includes(u))lean=Math.max(lean,.18);   /* leaning on the buzzer */
    const teamWin=(s.ph==="reveal"&&s.won&&s.won.t===p.team)||((s.ph==="win"||s.ph==="end")&&s.winner===p.team)||(s.ph==="end"&&s.res&&s.res.w===p.team);
    const teamLose=(s.ph==="reveal"&&s.won&&s.won.t!==p.team&&s.won.stole)||(s.ph==="steal"&&s.ctrl===p.team);
    if(teamWin)y=Math.abs(Math.sin(t*9+F.ph))*.3;else if(teamLose)lean=Math.max(lean,.25);
    F.g.position.y=y;F.f.rotation.x+=(lean-F.f.rotation.x)*.12});
  /* host */
  const talk=!!S.talk;FS.animHostess(S3.host,t,talk,mood==="cheer"&&!talk?"cheer":"");FS.animAudience(S3.aud,t,mood);
  /* lights follow the moment */
  const LG=FS.lightFor(s.ph==="intro"&&it<10?{ph:"x"}:s);S3.beams.forEach((b,i)=>{b.material.opacity=LG.op+Math.sin(t*2+i)*.02;b.material.color.setHex(LG.beam);b.rotation.z=(i<2?-1:1)*(.35+Math.sin(t*.7+i)*(s.ph==="intro"||s.sudden||s.ph==="win"?.25:.06))});
  if(S3.hemi)S3.hemi.color.lerp(new THREE.Color(LG.amb),.05);
  /* ---- camera director ---- */
  const asp=S3.cam.aspect,por=asp<1;let pos=V(0,4.6,13.5),look=V(0,3,-1),k=.04;if(por){pos.set(0,5.2,20);look.set(0,3.2,-1)}
  const cut=S.cut&&now<S.cut.until?S.cut.k:"";const HP=S3.host.position;
  if(s.ph==="intro"){
    if(it<3.2){const a=it/3.2;pos=V(Math.sin(a*1.4-.7)*9,9-a*4,16-a*4);look=V(0,4.6,-5.5);k=.03}             /* crane over the audience to the logo */
    else if(it<6.6){const P=S3.pods[0].position;pos=V(P.x+2.2,3.1,P.z+(por?8.5:5.4));look=V(P.x+.3,.8,P.z-.6)}    /* red team walk-in */
    else if(it<10){const P=S3.pods[1].position;pos=V(P.x-2.2,3.1,P.z+(por?8.5:5.4));look=V(P.x-.3,.8,P.z-.6)}     /* blue team walk-in */
    else{pos=por?V(0,5,18):V(0,4.2,12);look=V(0,3.6,-2);k=.02}}
  else if(cut==="host"){const wide=!por&&(S3.box.clientWidth||innerWidth)>=700;pos=V(HP.x+.9,1.55,HP.z+(por?3.6:2.6));look=V(HP.x-(wide?.75:0),1.25,HP.z)}
  else if(cut==="crowd"){pos=V(0,2.8,2.5);look=V(0,.6,8.5);k=.07}
  else if(foP.length&&s.ph!=="choose"){pos=V(0,2.2,por?7.5:5.5);look=V(0,1.3,1)}
  else if(s.ph==="choose"&&s.chooser&&S3.figs[s.chooser]){const P=S3.pods[pl(s.chooser).team].position;pos=V(P.x*.55,2.5,P.z+(por?8:6));look=V(P.x*.8,1.1,P.z)}
  else if(s.ph==="steal"){const P=S3.pods[s.stealT].position,w=Math.min(1,(now-(S.stealAt||now))/4000);pos=V(P.x*.5,2.2+w*.4,P.z+(por?9:6.5)-w*2);look=V(P.x*.85,1.2,P.z)}   /* slow push-in on the stealers */
  else if(s.ph==="play"&&s.active&&S3.figs[s.active]){const F=S3.figs[s.active].g.position;pos=V(F.x*.6,2.4,F.z+(por?6:4.6));look=V(F.x*.8,1.2,F.z)}
  else if(s.ph==="reveal"||s.ph==="roundEnd"){pos=V(por?1.2:2.2,2.3,por?6:4.2);look=V(0,4.2,-5.5)}                  /* over the shoulder toward the board */
  else if(s.ph==="fm2rev"||s.ph==="fm1rev"){const w=Math.min(1,(now-(S.revAt||now))/6000);pos=V(0,4.4-w*.4,(por?18:12)-w*4);look=V(0,4.2,-5.5);k=.02}
  else if(s.ph==="win"||s.ph==="end"){const P=S3.pods[s.winner!=null?s.winner:(s.res?s.res.w:0)].position;pos=V(P.x*.6+Math.sin(t*.4)*1.5,2.6,P.z+(por?8.5:6));look=V(P.x*.8,1.3,P.z)}
  if(s.ph==="steal"&&S.lastCamPh!=="steal")S.stealAt=now;if((s.ph==="fm2rev"||s.ph==="fm1rev")&&S.lastCamPh!==s.ph)S.revAt=now;S.lastCamPh=s.ph;
  if(s.ph==="steal"&&S.camShake!==s.tk){S.camShake=s.tk;S.shakeUntil=now+500}
  if(S.shakeUntil>now)pos.add(V((Math.random()-.5)*.15,(Math.random()-.5)*.1,0));
  S3.camP.lerp(pos,E(k));S3.camL.lerp(look,E(k+.01));S3.cam.position.copy(S3.camP);S3.cam.lookAt(S3.camL);paint(THREE,S3.r,S3.sc,S3.cam,{name:"feud",reach:13,scale:1,ao:.6,kind:2,cartoon:1.05,vivid:1.08,bloom:.5,glowFrom:.95,air:.85,sunUp:1.35,mist:0,night:.6,sky:"#a99bff"})};f()}

/* ================= open / close ================= */
const CSS=`
#ff{position:fixed;inset:0;z-index:60;background:#0b0820;color:#fff;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
#ff .ff-3d{position:absolute;inset:0}#ff .ff-3d canvas{width:100%!important;height:100%!important;display:block}
#ff .ff-ui{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(10px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom));box-sizing:border-box;display:flex;flex-direction:column;gap:8px}
#ff .ff-btn{min-height:48px;border:0;border-radius:14px;background:#F5C542;color:#141414;font:900 15px Unbounded,sans-serif;padding:0 16px;cursor:pointer;box-shadow:0 4px 0 #a37d14}
#ff .ff-btn.w{background:#F4F1EA;box-shadow:0 4px 0 #9a927f}#ff .ff-btn.k{background:#6B4EF0;color:#fff;box-shadow:0 4px 0 #3f27b0}#ff .ff-btn.sm{min-height:40px;font-size:12px}#ff .ff-btn:disabled{opacity:.45}
#ff .ff-link{background:none;border:0;color:#F5C542;font:900 13px Nunito;text-decoration:underline;cursor:pointer;padding:9px 8px;margin:-6px 0}
#ff .ff-dim{color:#c9b8ea;font-size:13px;font-weight:700;text-align:center;margin:4px 0}
#ff .ff-mid,.ff-menu{margin:auto;text-align:center;max-width:420px;width:100%}#ff h1{font:900 22px Unbounded,sans-serif}
#ff .ff-logo{font:900 34px/1.05 Unbounded,sans-serif;color:#F5C542;text-shadow:0 4px 0 #6B4EF0;margin:8px 0}
@media (orientation:landscape) and (max-height:520px){#ff .ff-menu{max-width:760px;display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#ff .ff-menu>*{grid-column:1/-1}#ff .ff-menu .ff-card{grid-column:auto;margin:6px 0}#ff .ff-menu .ff-logo{font-size:28px;margin:0}#ff .ff-menu .ff-logo br{display:none}#ff .ff-menu .ff-in{max-width:420px;width:100%;margin:4px auto 0}}
#ff:has(.ff-menu) .ff-mute{top:calc(10px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));bottom:auto;transform:none}#ff .ff-back{position:absolute;left:12px;top:calc(10px + env(safe-area-inset-top))}
#ff .ff-card{background:#221a52;border:3px solid #F5C542;border-radius:18px;padding:12px;margin:10px 0;display:flex;flex-direction:column;gap:6px;text-align:left}#ff .ff-card span{color:#c9b8ea;font-weight:700;font-size:13px}
#ff .ff-in{display:flex;gap:8px}#ff .ff-in input{flex:1;min-width:0;min-height:50px;border-radius:14px;border:3px solid #141414;padding:0 12px;font:900 17px Nunito,sans-serif;color:#141414}
#ff .ff-lob{max-width:640px;margin:0 auto;width:100%;display:flex;flex-direction:column;gap:8px}#ff .ff-lob h3{font:20px "Lilita One",sans-serif;margin:6px 0 0}
#ff .ff-top{display:flex;align-items:center;gap:8px}#ff .ff-top b{flex:1;text-align:center;font:900 14px Unbounded;color:#F5C542}#ff .ff-code{font:22px "Lilita One";letter-spacing:4px}
#ff .ff-mode{text-align:center;font-weight:900;font-size:13px}
#ff .ff-teams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#ff .ff-team{background:var(--d);border:3px solid var(--c);border-radius:16px;padding:8px;display:flex;flex-direction:column;gap:6px}
#ff .ff-tn input,.ff-tn b{width:100%;box-sizing:border-box;background:var(--c);border:0;border-radius:10px;color:#fff;font:900 14px Unbounded;padding:8px;text-align:center;display:block}
#ff .ff-mem{display:flex;align-items:center;gap:4px;background:rgba(0,0,0,.25);border-radius:10px;padding:5px 6px;font-weight:900;font-size:13px}#ff .ff-mem .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ff .ff-mem i{font-style:normal;font-size:11px;color:#c9b8ea}#ff .ff-mem i.y{color:#5cf0a8}#ff .ff-mem button{min-width:32px;min-height:32px;border:0;border-radius:8px;background:#F4F1EA;font-weight:900;cursor:pointer}
#ff .ff-bt{font-size:9px;background:#F5C542;color:#141414;border-radius:6px;padding:1px 4px}
#ff .ff-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;max-height:210px;overflow-y:auto;padding:2px}
#ff .ff-ch{border:0;border-radius:12px;background:#221a52;color:#fff;padding:6px 2px 4px;min-height:44px;font:900 9px Nunito;cursor:pointer;text-align:center;overflow:hidden}
#ff .ff-ch img,.ff-ch .fav{display:block;width:72%;aspect-ratio:1/1;height:auto;margin:0 auto 2px}#ff .ff-ch .fav{display:grid;place-items:center;background:#6B4EF0;border-radius:50%;font-size:18px}
#ff .ff-ch span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ff .ff-ch.sel{outline:3px dashed #F5C542}#ff .ff-ch.mine{outline:3px solid #F5C542;background:#3a2a80}#ff .ff-ch.tk{opacity:.35}
#ff .ff-row{display:flex;gap:8px}#ff .ff-row .ff-btn{flex:1}
#ff .ff-sb{display:flex;align-items:center;gap:6px}#ff .ff-sb span{padding:6px 10px;border-radius:10px;font:900 12px Unbounded;flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ff .ff-sb .mid{flex:0 0 auto;background:none;color:#F5C542;font-size:10px}
#ff .ff-board{background:rgba(14,28,77,.92);border:4px solid #F5C542;border-radius:16px;padding:8px;max-width:620px;width:100%;margin:0 auto;box-sizing:border-box}
#ff .ff-q{text-align:center;font:900 15px/1.25 Nunito}#ff .ff-q small{display:block;font-size:13px;color:#c9b8ea;margin-top:2px}
#ff .ff-meta{display:flex;justify-content:space-between;align-items:center;font:900 11px Nunito;color:#F5C542;margin:6px 0}#ff .ff-meta i{font:900 16px Unbounded;color:#3a3a6a;font-style:normal;margin-right:4px}#ff .ff-meta i.on{color:#ff4d5e}
#ff .ff-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(4,auto);gap:5px}
#ff .ff-tile{min-height:34px;border:2px solid #F5C542;border-radius:7px;background:#221a52;display:flex;align-items:center;justify-content:center;font:18px "Lilita One";color:#F5C542}#ff .ff-tile em{font-style:normal}
#ff .ff-tile.on{background:#F5C542;color:#141414;justify-content:space-between;padding:0 8px;font:900 13px Nunito}#ff .ff-tile.on b{font:18px "Lilita One"}#ff .ff-tile.off{opacity:.25}
#ff .ff-tile.flip{animation:ffflip .5s}@keyframes ffflip{from{transform:rotateX(90deg)}to{transform:none}}
#ff .ff-dock{margin-top:auto;background:rgba(11,8,32,.85);border-radius:18px;padding:10px;max-width:620px;width:100%;margin-left:auto;margin-right:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:8px}
#ff .ff-msg{text-align:center;font-weight:900;margin:0}#ff .ff-turn{text-align:center;font:900 14px Unbounded;border-radius:12px;padding:8px;margin:0}
#ff .ff-big{text-align:center;font:900 30px/1.1 Unbounded;color:#F5C542;text-shadow:0 4px 0 #6B4EF0}#ff .ff-big.red{color:#ff4d5e}#ff .ff-vs{text-align:center;font:900 18px Unbounded}
#ff .ff-buzz{width:170px;height:170px;margin:0 auto;border-radius:50%;border:8px solid #141414;background:#E63946;color:#fff;font:900 26px Unbounded;box-shadow:0 10px 0 #8b1b24;cursor:pointer}#ff .ff-buzz:disabled{background:#6b2a33}
#ff .ff-tm{height:10px;background:#3a2a6a;border-radius:6px;overflow:hidden}#ff #ff-bar{height:100%;background:#F5C542;transition:width .25s linear}#ff .ff-tl{text-align:center;font-weight:900;font-size:12px;color:#c9b8ea}
#ff .ff-chat{display:flex;flex-direction:column;gap:3px;max-height:90px;overflow:auto;font-size:13px;background:rgba(0,0,0,.3);border-radius:10px;padding:6px}
#ff .ff-q2{text-align:center;font:900 17px Nunito;margin:0}#ff .ff-pick{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-weight:900}
#ff .ff-fm{background:#0E1C4D;border:4px solid #F5C542;border-radius:14px;padding:8px}#ff .ff-fmh{text-align:center;font:900 14px Unbounded;color:#F5C542;margin-bottom:6px}
#ff .ff-fm .r{display:grid;grid-template-columns:1fr 40px 1fr 40px;gap:4px;margin:3px 0;font-weight:900;font-size:13px}#ff .ff-fm .r span{background:#221a52;border-radius:6px;padding:6px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#ff .ff-fm .r b{background:#F5C542;color:#141414;border-radius:6px;text-align:center;padding:6px 0}
#ff .ff-end{display:flex;flex-direction:column;gap:8px;text-align:center}#ff .ff-aw{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}#ff .ff-aw span{background:#221a52;border-radius:10px;padding:6px 10px;font-size:12px;font-weight:700}#ff .ff-coins{font-weight:900;color:#F5C542}
#ff .ff-x{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:12px;pointer-events:none;z-index:5}#ff .ff-x i{font:900 140px Unbounded;color:#ff2d3d;font-style:normal;text-shadow:0 8px 0 #6b0010;animation:ffx 1.4s forwards}
@keyframes ffx{0%{transform:scale(2.2);opacity:0}15%{transform:scale(1);opacity:1}80%{opacity:1}100%{opacity:0}}
#ff .ff-toast{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);background:#F4F1EA;color:#141414;font-weight:900;padding:8px 14px;border-radius:12px;z-index:9;pointer-events:none}
@media (orientation:landscape) and (min-width:700px){#ff .ff-ui{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto 1fr;align-content:start}#ff .ff-sb{grid-column:1/-1}#ff .ff-board{grid-column:1;align-self:start}#ff .ff-dock{grid-column:2;align-self:end;margin-top:0}#ff .ff-lob,.ff-menu,.ff-mid,.ff-end{grid-column:1/-1}}
#ff .ff-say{display:flex;flex-direction:column;gap:2px;max-width:620px;width:100%;margin:0 auto;box-sizing:border-box;background:#F4F1EA;color:#141414;border-radius:16px 16px 16px 4px;padding:8px 12px;border-left:6px solid #6B4EF0;animation:ffsay .25s ease-out;pointer-events:none}
#ff .ff-say b{font:900 10px Unbounded,sans-serif;color:#6B4EF0;letter-spacing:.04em}#ff .ff-say span{font:800 14px/1.3 Nunito,sans-serif}
@keyframes ffsay{from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}}
#ff .ff-cap{position:absolute;left:0;right:0;top:27%;text-align:center;pointer-events:none;z-index:4}#ff .ff-cap div{display:inline-block;padding:10px 18px;border-radius:14px;font:900 20px Unbounded,sans-serif;color:#fff;box-shadow:0 6px 0 rgba(0,0,0,.35);animation:ffsay .35s ease-out}#ff .ff-cap small{display:block;font:800 13px Nunito,sans-serif;opacity:.9;margin-top:4px}
#ff .ff-cap .ttl{background:none;box-shadow:none;color:#F5C542;font-size:34px;line-height:1.05;text-shadow:0 5px 0 #6b4400,0 0 30px rgba(245,197,66,.6)}
#ff .ff-mute{position:absolute;right:calc(8px + env(safe-area-inset-right));top:46%;z-index:6;width:34px;height:34px;border-radius:50%;border:0;background:rgba(11,8,32,.7);font-size:17px;cursor:pointer}
@media (orientation:landscape) and (min-width:700px){#ff .ff-say{grid-column:2;grid-row:2;align-self:start}#ff .ff-cap{top:16%;right:50%}}
#ff.typing .ff-say,#ff.typing .ff-cap{display:none}#ff.typing .ff-ui{padding-bottom:0}
#ff.typing .ff-dock{position:sticky;bottom:calc(-1 * env(safe-area-inset-bottom));grid-column:1/-1;max-width:none;width:auto;margin:0 -12px;border-radius:14px 14px 0 0;z-index:30;padding:8px 12px;gap:6px;background:#0b0820;box-shadow:0 -6px 18px rgba(0,0,0,.6)}
#ff.typing .ff-dock>*:not(.ff-in):not(.ff-turn){display:none}#ff.typing .ff-dock .ff-turn{margin:0;padding:3px 10px;font-size:12px}#ff.typing .ff-in input{min-height:44px}
@media (prefers-reduced-motion:reduce){#ff .ff-say,#ff .ff-cap div{animation:none}#ff .ff-tile.flip,#ff .ff-x i{animation:none}}
.jcc.feud .cd{background:#141033;border:4px solid #F5C542;color:#fff;box-shadow:0 6px 0 #6B4EF0}.jcc.feud .ok{background:#F5C542;color:#141414;box-shadow:0 4px 0 #a37d14}.jcc.feud .am{color:#F5C542}
`;
function typing(on){if(!ROOT)return;clearTimeout(typing.t);if(on){if(innerWidth>innerHeight)ROOT.classList.add("typing")}else typing.t=setTimeout(()=>{if(!ROOT)return;const a=document.activeElement;if(!a||!/INPUT|TEXTAREA/.test(a.tagName)||!ROOT.contains(a))ROOT.classList.remove("typing")},250)}
function fit(){if(!ROOT)return;const v=window.visualViewport;ROOT.style.height=(v?v.height:innerHeight)+"px";ROOT.style.top=(v?v.offsetTop:0)+"px"}
export function close(){leave();if(J&&J.closeMe===close)J.closeMe=null;removeEventListener("resize",fit);if(window.visualViewport)visualViewport.removeEventListener("resize",fit);if(ROOT){ROOT.remove();ROOT=null}const c=document.getElementById("ff-css");if(c)c.remove();if(J&&J.onClose)J.onClose()}
export async function open(judos){J=judos;if(ROOT)close();J=judos;if(!document.getElementById("ff-css")){const s=document.createElement("style");s.id="ff-css";s.textContent=CSS;document.head.appendChild(s)}
  ROOT=document.createElement("div");ROOT.id="ff";ROOT.innerHTML=`<div class="ff-3d"></div><div class="ff-ui"></div><div class="ff-cap"></div><button class="ff-mute" data-a="mute" aria-label="Sound on or off">${FS.isMuted()?"🔇":"🔊"}</button>`;document.body.appendChild(ROOT);J.closeMe=close;
  ROOT.addEventListener("click",onClick);ROOT.addEventListener("submit",onSubmit);ROOT.addEventListener("input",onInput);ROOT.addEventListener("focusin",e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))typing(true)});ROOT.addEventListener("focusout",()=>typing(false));addEventListener("resize",fit);if(window.visualViewport)visualViewport.addEventListener("resize",fit);fit();
  try{CAST=CAST||(await import("./bouta.js?v=60")).CAST}catch(e){}
  const a=J.autoJoin&&J.autoJoin.g==="feud"?J.autoJoin:null;if(a){J.autoJoin=null;return enter(a.c,false)}
  render()}
export const _test={S,G,FC,get st(){return S.st},hset,onAct};
