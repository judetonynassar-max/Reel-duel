/* THE NIGHT GUARD · screens and controls. Solo, or two guards: one watches the cameras, one works the booth. */
import * as M from "./ngsim.js?v=1";
import * as A from "./ngart.js?v=1";
import * as X from "./ngsound.js?v=1";
import * as N from "./ngnet.js?v=1";
const {ROOMS,LINKS,NAMES,IDS,NIGHTS}=M;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const STORY=[["Maintenance card 14","Shutter motor west: replaced. The walrus was found leaning on it again. It was switched off."],["Staff photograph, June 1996","Four performers on the pavilion stage. Someone has scratched out the man holding the remote."],["Incident report 7","Night watch says the swan was in the Prize Booth at 2 AM and at his window at 2:01."],["Maintenance card 31","Do not leave the prize dispenser jammed. It has started jamming itself."],["Incident report 12","The aquarium suit was empty when we hung it up. It is heavier every week."],["Letter in the logbook","We never wired them to the mains. Whoever sits here next: they only want the booth lit, and you in it."]];
const RECORD=["Welcome to the pavilion. Your booth has two entrances. When you hear metal dragging, or a porcelain click, shut that side until it leaves. Everything you switch on drinks the charge.","Something lives in the workshop. It chews camera cables: pick the dead feed and hold Restore. Behind you, the rear blind locks for five seconds, then needs eight to reset.","The suit in the aquarium is awake. Do not check the same cameras in the same order. If you hear breathing, put the monitor down and shut that side.","The salt is in the wiring now. Feeds will fail on their own. Restore only what you need.","Closing night. Everyone is awake. Listen before you look.","Overtime. Nobody will come to relieve you."];
const BIO={brass:["Captain Brass","A heavy walrus in a rotting harbour uniform. A booth that hums with power draws him. Use less, or shut the side he drags toward."],pearl:["Pearl","A porcelain swan with a neck that keeps going. Long looks with the lamp call her over. Short flashes only show her crown."],patch:["Patch","A torn raccoon with a jammed prize dispenser. Chews cables, then comes from behind. Restore for news, lock the blind when the tokens rattle."],diver:["The Diver","A pressure suit with cracked glass. It learns your camera round. Change it."]};
const ACH=[["dawn","First Sunrise","Survive a shift"],["week","Closing Time","Finish Night 5"],["over","Overtime Pay","Finish Night 6"],["thrift","Lights Off","Win with 30% charge or more"],["close","Not Today","Block 12 visits in all"],["duo","Two Chairs","Survive a shift as a pair"],["read","Archivist","Find all six discoveries"]];
const TINTS=[["green","Harbour green",null,"none"],["amber","Amber monitor","dawn","hue-rotate(-85deg)"],["ice","Ice blue","thrift","hue-rotate(65deg)"],["red","Red alert","week","hue-rotate(-130deg)"]];
const PRESETS={"All asleep but one":[20,0,0,0],"Birds and bandits":[0,15,15,0],"Deep water":[5,5,5,20],"Full house":[20,20,20,20]};

export async function start(el,opts={}){
  const J=opts.J||null;el.id="ng";
  const ls={get(){try{return JSON.parse(localStorage.getItem("ng-prog"))}catch(e){return null}},set(v){try{localStorage.setItem("ng-prog",JSON.stringify(v))}catch(e){}}};
  let own=J?null:ls.get()||{};
  const P=()=>{const m=J?J.me:own;if(!m.ng||typeof m.ng!=="object")m.ng={};const p=m.ng;p.night=p.night||1;p.found=p.found||[];p.a=p.a||{};p.c=p.c||{};p.seen=p.seen||[];p.solo=p.solo||{};p.duo=p.duo||{};p.set=Object.assign({master:80,scare:70,still:matchMedia("(prefers-reduced-motion: reduce)").matches,calm:false,subs:true,left:false,voice:true,tint:"green"},p.set);return p};
  const save=()=>{if(J)J.save();else ls.set(own)};
  const myName=()=>String(J&&J.me&&J.me.n||J&&J.me&&J.me.name||(P().name||"Guard")).slice(0,14);
  const myPid=(()=>{let v;try{v=localStorage.getItem("ng-pid");if(!v){v="u"+Math.random().toString(36).slice(2,9);localStorage.setItem("ng-pid",v)}}catch(e){v="u"+Math.random().toString(36).slice(2,9)}return v})();

  let alive=true,screen="",net=null,peer=null,lobby=null,g=null,match=null,raf=0,last=0,acc=0,pan=0,lastN=0,heldN=0,paused=false,ui={},subT=0,lastHour=0,keys=new Set();
  const offs=[],on=(t,e,f,o)=>{t.addEventListener(e,f,o);offs.push(()=>t.removeEventListener(e,f,o))};
  const apply=()=>{const s=P().set;X.vol.master=s.master/100;X.vol.scare=s.scare/100;X.set();el.classList.toggle("still",s.still);el.style.filter=(TINTS.find(t=>t[0]===s.tint)||TINTS[0])[3]};
  apply();
  const $=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)];
  const press=(node,f)=>{node&&node.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();X.wake();f(e)});node&&node.addEventListener("click",e=>{if(e.detail===0){X.wake();f(e)}})};
  /* page buttons wait for a real tap, so that scrolling a page never presses anything */
  const tap=(node,f)=>node&&node.addEventListener("click",()=>{X.wake();f()});
  function ask(text,yes){const d=document.createElement("div");d.className="page";d.style.cssText="z-index:10;background:#041009f2";d.innerHTML=`<h2>${esc(text)}</h2><div class="row"><button class="on" data-y>Yes</button><button data-x>No</button></div>`;el.append(d);tap(d.querySelector("[data-y]"),()=>{d.remove();yes()});tap(d.querySelector("[data-x]"),()=>d.remove())}
  function show(name,html){screen=name;el.innerHTML=html;ui={};const b=$("[data-home]");tap(b,title)}
  const page=(name,h,body)=>show(name,`<div class="page"><div class="row"><button data-home>Back</button></div><h2>${h}</h2>${body}</div>`);

  /* ---------- title ---------- */
  function title(){endMatch();const p=P(),cont=p.night>1||p.started;
    show("title",`<div class="bg"><canvas></canvas></div><div style="position:absolute;left:20px;top:max(34px,env(safe-area-inset-top))"><h1>THE NIGHT<br>GUARD</h1></div><div class="strip">${[["cont","Continue",cont?"Night "+Math.min(5,p.night):"Nothing saved yet"],["new","New game","Night 1"],["multi","Multiplayer","Two guards"],["nights","Night select",""],["custom","Custom night",p.night>5?"":"After Night 5"],["extras","Extras",""],["set","Settings",""],["out","Return to Judos",""]].map(([k,t,s],i)=>`<button class="ticket${(cont?k==="cont":k==="new")?" first":""}" data-k="${k}">${t}${s?`<small>${s}</small>`:""}</button>`).join("")}</div>`);
    const go={cont:()=>cont?brief(Math.min(5,p.night)):note("Nothing to continue. Start a new game."),new:()=>{const f=()=>{p.night=1;p.started=0;p.seen=[];save();brief(1)};cont?ask("Start again from Night 1? Unlocked nights will lock again.",f):f()},multi,nights,custom:()=>p.night>5?custom():note("Finish Night 5 to unlock Custom Night."),extras,set:settings,out:()=>quit()};
    all("[data-k]").forEach(b=>tap(b,()=>go[b.dataset.k]()))}
  function note(t){let n=$(".sub");if(!n){n=document.createElement("div");n.className="sub";el.append(n)}n.style.bottom="45%";n.innerHTML=`<span>${esc(t)}</span>`;clearTimeout(subT);subT=setTimeout(()=>n.remove(),2600)}
  function nights(){const p=P();page("nights","Night select",NIGHTS.map(([n],i)=>`<div class="row"><button data-n="${i+1}" ${i+1>p.night?"disabled":""} style="width:min(100%,420px);text-align:left">Night ${i+1} · ${n}<small>${i+1>p.night?"Survive Night "+i+" first":p.solo[i+1]?"Best charge left: "+p.solo[i+1]+"%":"Not survived yet"}</small></button></div>`).join(""));all("[data-n]").forEach(b=>tap(b,()=>brief(+b.dataset.n)))}
  function brief(n,cfg){const p=P(),go=()=>begin({night:n,seed:(Math.random()*4e9|1)>>>0,mid:Math.random().toString(36).slice(2,12),...cfg});
    if(cfg&&cfg.custom||p.seen.includes(n)&&!cfg)return go();
    show("brief",`<div class="page"><div class="row"><button data-home>Back</button></div><h2>Night ${n} · ${NIGHTS[n-1][0]}</h2><div class="card">▶ Maintenance recording<br>${RECORD[n-1]}</div><div class="card">Control check<br>Phone: drag to look around. Tap a shutter or gate. Hold a lamp. Tap Rear blind. Tap or swipe Monitor.<br>Keyboard: A/D look, Q/E barriers, hold Z/C lamps, R blind, Space monitor.</div><div class="row"><button data-play>Play recording</button><button class="on" data-go>Start the shift</button></div></div>`);
    tap($("[data-play]"),()=>X.say(RECORD[n-1]));tap($("[data-go]"),()=>{X.hush();if(!p.seen.includes(n)){p.seen.push(n);save()}go()})}

  function custom(){const c=P().cust||(P().cust={ag:[10,10,10,10],min:9});
    page("custom","Custom night",`${IDS.map((id,i)=>`<label>${NAMES[id]}<input type="range" min="0" max="20" value="${c.ag[i]}" data-a="${i}"><b>${c.ag[i]}</b></label>`).join("")}<label>Minutes<input type="range" min="3" max="15" value="${c.min}" data-min><b>${c.min}</b></label><div class="row">${[["unlimited","Unlimited power"],["cams","Four cameras off"],["noise","Extra interference"],["dark","Darkness"],["random","Random aggression"]].map(([k,t])=>`<button data-f="${k}" class="${c[k]?"on":""}" aria-pressed="${!!c[k]}">${t}</button>`).join("")}</div><div class="row">${Object.keys(PRESETS).map(k=>`<button data-p="${k}">${k}</button>`).join("")}</div><p>Custom nights do not count for records. Unlimited power and similar help are never ranked.</p><div class="row"><button class="on" data-go>Start</button></div>`);
    all("[data-a]").forEach(i=>i.oninput=()=>{c.ag[+i.dataset.a]=+i.value;i.nextElementSibling.textContent=i.value});$("[data-min]").oninput=e=>{c.min=+e.target.value;e.target.nextElementSibling.textContent=c.min};
    all("[data-f]").forEach(b=>tap(b,()=>{c[b.dataset.f]=!c[b.dataset.f];save();custom()}));all("[data-p]").forEach(b=>tap(b,()=>{c.ag=PRESETS[b.dataset.p].slice();save();custom()}));
    tap($("[data-go]"),()=>{if(!c.ag.some(Boolean))return note("Wake at least one of them.");save();brief(6,{custom:true,ag:c.ag,dur:c.min*60,unlimited:c.unlimited,off:c.cams?["03","09","11","14"]:[],noise:c.noise,dark:c.dark,random:c.random})})}

  function settings(){const s=P().set;page("set","Settings",`<label>Volume<input type="range" min="0" max="100" value="${s.master}" data-v="master"></label><label>Scare volume<input type="range" min="0" max="100" value="${s.scare}" data-v="scare"></label><div class="row">${[["still","Reduced movement"],["calm","Reduced flashing"],["subs","Subtitles with direction"],["left","Left-handed controls"]].map(([k,t])=>`<button data-t="${k}" class="${s[k]?"on":""}" aria-pressed="${!!s[k]}">${t}</button>`).join("")}</div>`);
    all("[data-v]").forEach(i=>i.oninput=()=>{s[i.dataset.v]=+i.value;apply();save()});all("[data-t]").forEach(b=>tap(b,()=>{s[b.dataset.t]=!s[b.dataset.t];apply();save();settings()}))}

  function extras(){const p=P(),c=p.c,got=k=>!!p.a[k];
    page("extras","Extras",`<div class="row">${IDS.map(id=>`<div class="card" style="max-width:270px"><div class="turn"><canvas data-c="${id}" width="150" height="150"></canvas></div><b>${BIO[id][0]}</b><br>${BIO[id][1]}<br><button data-pre="${id}">Preview warning</button></div>`).join("")}</div><h2>Discoveries ${p.found.length}/6</h2>${STORY.map((s,i)=>`<div class="card">${p.found.includes(i)?`<b>${s[0]}</b><br>${s[1]}`:`Locked. Survive Night ${i+1}.`}</div>`).join("")}<h2>The pavilion</h2><div class="card" style="height:260px">${chart(null)}</div><h2>Your record</h2><div class="card">Shifts ${c.g||0} · Sunrises ${c.w||0} · Visits blocked ${c.block||0}</div><h2>Badges</h2>${ACH.map(a=>`<div class="card">${got(a[0])?"●":"○"} <b>${a[1]}</b> · ${a[2]}</div>`).join("")}<h2>Monitor colour</h2><div class="row">${TINTS.map(t=>`<button data-tint="${t[0]}" class="${p.set.tint===t[0]?"on":""}" ${t[2]&&!got(t[2])?"disabled":""}>${t[1]}${t[2]&&!got(t[2])?`<small>Badge: ${ACH.find(a=>a[0]===t[2])[1]}</small>`:""}</button>`).join("")}</div><h2>Pairs board</h2><div class="card" data-board>Loading…</div>`);
    all("[data-tint]").forEach(b=>tap(b,()=>{p.set.tint=b.dataset.tint;apply();save();extras()}));all("[data-pre]").forEach(b=>tap(b,()=>{const id=b.dataset.pre;X.S.warn(id,id==="patch"?"R":"W");note({brass:"Dragging metal",pearl:"A ceramic click",patch:"Tokens rattling",diver:"Heavy breathing"}[id])}));
    board($("[data-board]"))}
  async function board(box){try{const l=await N.pairs();if(box.isConnected)box.innerHTML=l.length?l.map((r,i)=>`${i+1}. ${esc(r.names)} · Night ${r.night|0} · ${r.hour>=6?"survived, "+(r.power|0)+"% left":"reached "+((r.hour|0)||12)+" AM"}`).join("<br>"):"No pair has finished a shift yet."}catch(e){if(box.isConnected)box.textContent="The board needs the Judos site and internet."}}

  /* ---------- two guards ---------- */
  function multi(){endMatch();page("multi","Two guards",`<p>One watches the cameras and repairs them. The other works the booth. If the booth is breached you both lose. Playing with a group? Take turns in pairs and compare on the board.</p><label>Your name<input type="text" maxlength="12" data-name value="${esc(myName())}" style="font-size:18px;width:200px"></label><div class="row"><button class="on" data-make>Create room</button></div><div class="row"><input type="text" maxlength="4" data-code placeholder="CODE" aria-label="Room code" autocomplete="off"><button data-join>Join by code</button></div><div class="card" data-board>Loading the pairs board…</div>`);
    const name=()=>{const v=$("[data-name]").value.trim()||"Guard";if(!J){P().name=v;save()}return v};
    tap($("[data-make]"),()=>connect("",name()));tap($("[data-join]"),()=>{const c=$("[data-code]").value.toUpperCase().replace(/[^A-Z]/g,"");if(c.length!==4)return note("Type the four letters.");connect(c,name())});board($("[data-board]"));
    if(opts.room){const c=opts.room;opts.room=null;connect(c,name())}}
  async function connect(code,name){note("Connecting…");lobby={name,ready:false,peer:null,night:Math.min(5,P().night),seq:0,seen:0,role:null,roles:null,term:0,auth:false,inq:[]};
    try{net=await N.join(code,{pid:myPid,name,ready:false},{peer:onPeer,msg:onMsg,link:v=>note(v?"Back online":"Connection lost. Trying again…")})}catch(e){net=null;return note(e.message)}
    if(!alive){net.leave();return}lobby.auth=net.make;lobby.term=net.make?1:0;room()}
  function room(){const o=lobby.peer,me=lobby,ping=net.ping;
    show("room",`<div class="page"><div class="row"><button data-leave>Leave room</button></div><h2>Room ${net.code}</h2><div class="card">● ${esc(me.name)} (you) · ${net.make?"booth":"cameras"} · ${me.ready?"ready":"not ready"}</div><div class="card">${o?`● ${esc(o.name)} · ${net.make?"cameras":"booth"} · ${o.ready?"ready":"not ready"} · ${o.weak?"weak line":"connected"}`:"Waiting for the second guard. Give them the code."}</div>${net.make?`<div class="row">${NIGHTS.map((n,i)=>`<button data-n="${i+1}" class="${me.night===i+1?"on":""}" ${i+1>P().night?"disabled":""}>Night ${i+1}</button>`).join("")}</div>`:`<p>The room's creator picks the night.</p>`}<div class="row"><button class="${me.ready?"on":""}" data-ready>${me.ready?"Ready ✓":"I'm ready"}</button></div></div>`);
    tap($("[data-leave]"),()=>{leaveNet();multi()});all("[data-n]").forEach(b=>tap(b,()=>{lobby.night=+b.dataset.n;room()}));tap($("[data-ready]"),()=>{lobby.ready=!lobby.ready;net.meta({ready:lobby.ready});room();propose()})}
  function propose(){if(!net||!net.make||g||!lobby.ready||!lobby.peer||!lobby.peer.ready)return;lobby.prop={night:lobby.night,seed:(Math.random()*4e9|1)>>>0,mid:Math.random().toString(36).slice(2,12)};net.send("o",lobby.prop)}
  function countdown(cfg){if(!net||match&&match.mid===cfg.mid)return;let n=3;lobby.ready=false;net.meta({ready:false});begin(cfg,true);paused=true;const mine=match;const tick=()=>{if(!alive||match!==mine)return;let b=$("[data-count]");if(!b){b=document.createElement("div");b.className="sub";b.dataset.count="";b.style.bottom="50%";el.append(b)}if(n){b.innerHTML=`<span style="font-size:40px">${n--}</span>`;setTimeout(tick,1000)}else{b.remove();paused=false}};tick()}
  function onPeer(m,fresh){if(!lobby)return;
    if(!m){const was=lobby.peer;lobby.peer=null;if(!was)return;lobby.lostAt=Date.now();
      if(g&&!g.result){M.act(g,"lampW",false);M.act(g,"lampE",false);M.act(g,"repair",false);if(!lobby.auth){lobby.auth=true;lobby.term++;acc=0}note(was.name+" dropped out. You have every control. Their seat is kept.");layout()}else if(screen==="room")room();return}
    const back=!lobby.peer;lobby.peer={...m,weak:false};
    if(g){if(back){if(lobby.auth){sendState(true)}note(m.name+" is back.");layout()}}else if(screen==="room"){room();propose()}}
  function onMsg(k,o){if(!lobby)return;
    if(k==="o"&&!net.make){lobby.prop=o;net.send("a",{mid:o.mid})}
    else if(k==="a"&&net.make&&lobby.prop&&o.mid===lobby.prop.mid){const c=lobby.prop;net.send("c",c);countdown(c)}
    else if(k==="c"&&!net.make)countdown(o)
    else if(k==="s"&&o.g){if(o.term<lobby.term||lobby.auth&&o.term===lobby.term)return;if(!match||match.mid!==o.mid){begin({mid:o.mid,night:o.g.night,seed:1},true);paused=false;lastN=o.g.n}lobby.auth=false;lobby.term=o.term;const cam=g.cam;g=o.g;if(o.roles&&o.roles[myPid]&&o.roles[myPid]!==lobby.role){lobby.role=o.roles[myPid];lobby.roles=o.roles;layout()}else if(g.cam!==cam)layout()}
    else if(k==="i"&&lobby.auth&&g){for(const [seq,a,v] of o.q){if(seq<=lobby.seen)continue;lobby.seen=seq;if(allowed(lobby.peer&&lobby.peer.pid,a))M.act(g,a,v)}sendState(true)}
    else if(k==="p"){if(o.at!==lobby.lastPing){lobby.lastPing=o.at;X.S.ping();note((lobby.peer?lobby.peer.name:"Partner")+": "+o.t+"!")}}
    else if(k==="w"&&o.at!==lobby.lastSwap){lobby.lastSwap=o.at;if(o.ask){ask((lobby.peer?lobby.peer.name:"Your partner")+" wants to swap jobs. Agree?",()=>{if(!net||!lobby||!g)return;net.send("w",{ok:true,at:Date.now()});if(lobby.auth)swap()})}else if(o.ok&&lobby.auth)swap()}}
  const OBS=["cam","repair"],allowed=(pid,a)=>{const r=lobby.roles&&lobby.roles[pid];return r==="obs"?OBS.includes(a):!OBS.includes(a)&&a!=="monitor"};
  function swap(){for(const a of ["lampW","lampE","repair"])M.act(g,a,false);for(const k in lobby.roles)lobby.roles[k]=lobby.roles[k]==="obs"?"op":"obs";lobby.role=lobby.roles[myPid];sync();layout();sendState(true)}
  const sync=()=>{if(g&&lobby&&lobby.roles){g.monitor=!g.dead&&!!lobby.peer}};
  let sentAt=0;function sendState(force){if(!net||!g||!lobby.auth||!lobby.peer)return;const n=performance.now();if(!force&&n-sentAt<220)return;sentAt=n;net.send("s",{g,mid:match.mid,term:lobby.term,roles:lobby.roles})}
  const duo=()=>!!(net&&lobby&&lobby.peer);
  function leaveNet(){if(net){net.leave();net=null}lobby=null}

  /* ---------- the shift ---------- */
  function begin(cfg,two){endLoop();match={...cfg,two:!!two,paid:false,hadPair:!!two,names:two&&lobby.peer?[lobby.name,lobby.peer.name]:null,pids:two&&lobby.peer?[myPid,lobby.peer.pid]:null};
    if(opts.fast)cfg.dur=opts.fast;g=M.newGame(cfg);if(two){lobby.roles={[myPid]:net.make?"op":"obs"};if(lobby.peer)lobby.roles[lobby.peer.pid]=net.make?"obs":"op";lobby.role=lobby.roles[myPid];lobby.seen=0;lobby.inq=[];sync()}
    const p=P();p.started=1;save();lastN=0;lastHour=0;pan=0;paused=false;acc=0;last=performance.now();layout();if(ui.sub&&!(two&&lobby.role==="obs")){ui.sub.innerHTML="<span>Drag left and right to see both entrances</span>";const h=ui.sub;clearTimeout(subT);subT=setTimeout(()=>h.textContent="",4000)}raf=requestAnimationFrame(loop)}
  /* every press goes through here: on the referee's phone it happens, on the other it is sent */
  function doit(a,v){if(!g||g.result||paused)return;if(duo()){if(!allowed(myPid,a))return;if(!lobby.auth){lobby.inq.push([++lobby.seq+Date.now(),a,v]);if(lobby.inq.length>20)lobby.inq.shift();net.send("i",{q:lobby.inq});return}}M.act(g,a,v);if(duo())sendState(true);refresh()}
  const release=()=>{keys.clear();if(g&&!g.result){if(g.lampW)doit("lampW",false);if(g.lampE)doit("lampE",false);if(g.repair)doit("repair",false)}};
  const camsUp=()=>duo()?lobby.role==="obs":g.monitor;
  function layout(){if(!g)return;const two=duo(),role=two?lobby.role:null,up=camsUp(),left=P().set.left;
    let bar=[["west","Shutter W","Q"],["lampW","Lamp W","hold Z"],["rear","Rear blind","R"],["monitor",up?"Lower":"Monitor","Space"],["lampE","Lamp E","hold C"],["east","Gate E","E"]];if(left)bar.reverse();
    if(role==="obs")bar=[["ping:West","Ping West"],["ping:East","Ping East"],["ping:Rear","Ping Rear"],["ping:Clear","Ping Clear"],["swap","Swap jobs"],["leave","Leave"]];
    else if(role==="op"){bar=bar.filter(b=>b[0]!=="monitor");bar.push(["swap","Swap jobs"])}
    show("game",`<div class="view"><canvas data-booth style="${up?"display:none":""}"></canvas></div>${up?`<div class="cams"><div class="feed"><canvas data-feed></canvas><div class="tag"><span data-tag></span><span data-stat></span></div><button class="fix" data-fix hidden>Hold to restore</button></div><div class="chart">${chart(g.cam)}</div></div>`:""}<div class="hud"><div><b data-clock></b><span>Night ${g.custom?"custom":g.night}</span></div><div style="text-align:right"><b data-pow></b><span class="gauge" data-g></span></div></div>${two&&role==="op"?`<div class="pings">${["West","East","Rear","Clear"].map(t=>`<button data-b="ping:${t}">${t}</button>`).join("")}</div>`:""}<div class="sub" data-sub></div><div class="bar">${bar.map(([k,t,h])=>`<button data-b="${k}">${t}<small data-s="${k}">${h||""}</small></button>`).join("")}</div>${up&&role==="obs"?"":""}`);
    ui={booth:$("[data-booth]"),feed:$("[data-feed]"),clock:$("[data-clock]"),pow:$("[data-pow]"),g:$("[data-g]"),sub:$("[data-sub]"),tag:$("[data-tag]"),stat:$("[data-stat]"),fix:$("[data-fix]")};
    all("[data-b]").forEach(b=>{const k=b.dataset.b;
      if(k==="lampW"||k==="lampE"||k==="x")hold(b,k);
      else if(k==="monitor"){let y=null;b.addEventListener("pointerdown",e=>{y=e.clientY;b.setPointerCapture(e.pointerId);X.wake()});b.addEventListener("pointerup",e=>{if(y===null)return;const d=e.clientY-y;y=null;doit("monitor",d<-24?true:d>24?false:!g.monitor);layout()});b.addEventListener("pointercancel",()=>y=null);b.addEventListener("click",e=>{if(!e.detail){doit("monitor",!g.monitor);layout()}})}
      else press(b,()=>{if(k==="rear")doit("rear");else if(k==="west"||k==="east")doit(k,!g[k]);else if(k.startsWith("ping:")){const t=k.slice(5);if(net)net.send("p",{t,at:Date.now()});X.S.ping();note("You: "+t+"!")}else if(k==="swap"){net.send("w",{ask:true,at:Date.now()});note("Asked to swap jobs.")}else if(k==="leave"){ask("Leave the shift?",()=>{leaveNet();multi()})}})});
    if(ui.fix)hold(ui.fix,"repair");
    all("[data-room]").forEach(n=>press(n,()=>{doit("cam",n.dataset.room);if(g.cam===n.dataset.room)layout()}));
    let from=null,p0=0;const c=ui.booth;c.addEventListener("pointerdown",e=>{from=e.clientX;p0=pan;c.setPointerCapture(e.pointerId);X.wake()});c.addEventListener("pointermove",e=>{if(from!==null)pan=Math.max(-1,Math.min(1,p0-(e.clientX-from)/(c.clientWidth*.35)))});for(const n of ["pointerup","pointercancel","lostpointercapture"])c.addEventListener(n,()=>from=null);
    const hud=$(".hud"),q=document.createElement("button");q.textContent="Ⅱ";q.setAttribute("aria-label","Pause");q.style.pointerEvents="auto";hud.insertBefore(q,hud.lastElementChild);press(q,pauseMenu);
    refresh()}
  function hold(b,a){let id=null;const up=e=>{if(id===null||e.pointerId!==id)return;id=null;doit(a,false)};b.addEventListener("pointerdown",e=>{e.preventDefault();X.wake();id=e.pointerId;b.setPointerCapture(id);doit(a,true)});for(const n of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(n,up)}
  function pauseMenu(){if(!g||g.result)return;release();if(!duo())paused=true;const d=document.createElement("div");d.className="page";d.style.cssText="z-index:9;background:#041009f2";d.innerHTML=`<h2>${duo()?"The shift goes on":"Paused"}</h2><div class="row"><button class="on" data-r>Back to the shift</button><button data-q>Leave</button></div>`;el.append(d);tap(d.querySelector("[data-r]"),()=>{d.remove();paused=false;last=performance.now()});tap(d.querySelector("[data-q]"),()=>{leaveNet();title()})}
  function chart(sel){const p=k=>[ROOMS[k][1],ROOMS[k][2]],ap={W:[22,130],E:[320,130],R:[190,228]};
    return`<svg viewBox="0 0 340 240" role="img" aria-label="Camera chart">${LINKS.map(([a,b])=>{const x=ap[a]||p(a),y=ap[b]||p(b);return`<line x1="${x[0]}" y1="${x[1]}" x2="${y[0]}" y2="${y[1]}" stroke="#2c6b3e" stroke-width="2"/>`}).join("")}${Object.entries(ap).map(([k,[x,y]])=>`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="15" fill="#d8ffe0">${k}</text>`).join("")}${Object.keys(ROOMS).map(k=>{const [x,y]=p(k),on=k===sel,off=g&&sel&&g.off.includes(k);return`<g data-room="${k}" tabindex="0" role="button" aria-label="Camera ${k} ${ROOMS[k][0]}" opacity="${off?.3:1}"><circle cx="${x}" cy="${y}" r="19" fill="transparent"/>${on?`<rect x="${x-16}" y="${y-13}" width="32" height="26" fill="#6dff8a"/>`:`<rect x="${x-13}" y="${y-10}" width="26" height="20" fill="#06180e" stroke="#3f9a58"/>`}<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" fill="${on?"#06180e":"#b8ffc4"}" data-lab="${k}">${k}</text></g>`}).join("")}</svg>`}
  function refresh(){if(!g||screen!=="game"||!ui.clock)return;ui.clock.textContent=M.clockText(g);ui.pow.textContent=g.unlimited?"∞":Math.ceil(g.power)+"%";const n=M.gauge(g),gh=[0,1,2,3,4].map(i=>`<i class="${i<n?"f":""}"></i>`).join("");if(ui.g.innerHTML!==gh)ui.g.innerHTML=gh;
    for(const b of all("[data-b]")){const k=b.dataset.b,isOn=k==="monitor"?g.monitor:k==="rear"?g.rear>0:!!g[k]&&["west","east","lampW","lampE"].includes(k);b.classList.toggle("on",!!isOn);if(["west","east","lampW","lampE","rear"].includes(k))b.disabled=!!g.dead||!duo()&&g.monitor;
      const s=b.querySelector("small");if(k==="rear")s.textContent=g.rear>0?"locked "+Math.ceil(g.rear)+"s":g.rearReset>0?"reset "+Math.ceil(g.rearReset)+"s":"R";if(k==="west"||k==="east")s.textContent=g[k]?"shut":"open "+(k==="west"?"Q":"E")}
    if(ui.tag){ui.tag.textContent="CAM "+g.cam+" · "+ROOMS[g.cam][0];ui.stat.textContent=g.faults[g.cam]?"NO SIGNAL":"● "+M.clockText(g);ui.fix.hidden=!g.faults[g.cam];ui.fix.textContent=g.repair?"Restoring "+Math.round(g.repairT/2*100)+"%":g.faults[g.cam]+" · hold"}}
  const SUB={warn:(e)=>({brass:"[metal dragging, ",pearl:"[ceramic click, ",patch:"[tokens rattling, ",diver:"[heavy breathing, "}[e.who]+{W:"west",E:"east",R:"behind you"}[e.side]+"]"),retreat:e=>({pearl:"[feathers scraping away]",patch:"[tokens fading]",brass:"[steps going away]",diver:"[bubbles fading]"}[e.who]),clank:e=>"[a heavy clank, "+{W:"west",E:"east",R:"behind you"}[e.side]+"]",fault:e=>"[camera "+e.node+" failed]",blackout:()=>"[the power dies · the clock keeps going]",refuse:()=>"[the blind is still resetting]"};
  function events(){for(const e of g.ev){if(e.n<=lastN)continue;lastN=e.n;const f=X.S[e.k];if(f){if(e.k==="warn"||e.k==="clank")f(e.who,e.side);else f(e.who)}
      if(e.k==="warn")try{navigator.vibrate&&navigator.vibrate(60)}catch(x){}
      if(["blackout","fault","repaired"].includes(e.k)||e.k==="monitor"&&g.dead)layout();if(e.k==="switch")layout();
      if(SUB[e.k]&&P().set.subs&&ui.sub){ui.sub.innerHTML=`<span>${SUB[e.k](e)}</span>`;clearTimeout(subT);const s=ui.sub;subT=setTimeout(()=>s.textContent="",3200)}}
    const h=M.hourOf(g);if(h>lastHour){lastHour=h;h<6&&X.S.hour()}}
  let wasUp=false;
  function loop(n){if(!alive||!g)return;raf=requestAnimationFrame(loop);const dt=Math.min(.5,(n-last)/1000);last=n;
    if(keys.has("a"))pan=Math.max(-1,pan-dt*2);if(keys.has("d"))pan=Math.min(1,pan+dt*2);
    if(!paused&&(!duo()||lobby.auth)){if(duo())sync();acc+=dt;while(acc>=M.DT){M.step(g);acc-=M.DT}sendState()}
    if(duo()&&camsUp()!==wasUp)layout();wasUp=camsUp();events();refresh();draw(n/1000);if(g.result)finish()}
  let simT=0;
  /* the timer keeps the shift honest when the phone stops drawing (two guards only) */
  const beat=setInterval(()=>{if(g&&duo()&&lobby.auth&&!paused&&document.hidden){const n=performance.now();let dt=Math.min(3,(n-last)/1000);last=n;sync();acc+=dt;while(acc>=M.DT){M.step(g);acc-=M.DT}sendState();if(g.result)finish()}},500);
  function size(c){const d=Math.min(1.5,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return null;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=c.getContext("2d");x.setTransform(d,0,0,d,0,0);return[x,w,h]}
  let drawn=0;
  function draw(t){if(t-drawn<1/31)return;drawn=t;const s=P().set;if(ui.feed&&camsUp()){const q=size(ui.feed);q&&A.feed(q[0],q[1],q[2],g,t,{still:s.still,calm:s.calm});X.ambient(g.cam)}else{X.ambient(null);const q=ui.booth&&size(ui.booth);q&&A.booth(q[0],q[1],q[2],g,s.still?0:t,pan,s)}}

  function finish(){const r=g.result,m=match,gm=g;endLoop();release();g=null;X.hush();const two=!!(net&&lobby);if(two&&lobby.auth&&lobby.peer)net.send("s",{g:gm,mid:m.mid,term:lobby.term,roles:lobby.roles});
    const back=()=>results(gm,m);
    if(r.win){X.S.dawn();return back()}
    X.S.attack();show("boo",`<div class="bg"><canvas></canvas></div>`);const c=$("canvas"),t0=performance.now(),s=P().set;const f=()=>{if(screen!=="boo"||!alive)return;const k=Math.min(1,(performance.now()-t0)/1100),q=size(c);if(q){const [x,w,h]=q;x.fillStyle="#020a05";x.fillRect(0,0,w,h);const z=h/230*(s.still?1:.8+k*1.1);x.save();if(!s.calm&&!s.still)x.translate(Math.random()*14-7,Math.random()*14-7);A.creature(x,r.who,w/2,h*.55+160*z*.75,z,k*3,1);x.restore()}if(k<1)requestAnimationFrame(f);else setTimeout(()=>screen==="boo"&&alive&&back(),350)};f()}
  function results(gm,m){const r=gm.result,p=P(),hour=r.win?6:M.hourOf(gm),ranked=!gm.custom,power=Math.round(gm.power),got=[];let coins=0,next=null;
    if(!m.paid&&p.last!==m.mid){m.paid=true;p.last=m.mid;const c=p.c;c.g=(c.g||0)+1;c.block=(c.block||0)+gm.blocked;if(r.win)c.w=(c.w||0)+1;
      if(ranked){if(r.win){const rec=m.two?p.duo:p.solo;rec[gm.night]=Math.max(rec[gm.night]||0,Math.max(1,power));if(gm.night<=5&&p.night<gm.night+1)p.night=gm.night+1;if(!p.found.includes(gm.night-1))p.found.push(gm.night-1)}
        const give=(k,ok)=>{if(ok&&!p.a[k]){p.a[k]=1;got.push(ACH.find(a=>a[0]===k)[1])}};give("dawn",r.win);give("week",r.win&&gm.night===5);give("over",r.win&&gm.night===6);give("thrift",r.win&&power>=30);give("close",c.block>=12);give("duo",r.win&&m.two);give("read",p.found.length>=6);
        coins=(r.win?200+gm.night*100+(gm.night===5?500:0):20+hour*15)+got.length*150;
        if(J){const me=J.me;me.gs=me.gs||{};const s=me.gs.nightguard=me.gs.nightguard||{p:0,w:0,b:0,t:0};s.p++;if(r.win){s.w++;s.b=Math.max(s.b,gm.night)}if(!J.grant("nightguard:"+m.mid,coins))coins=0}else coins=0;
        if(m.two&&m.names){const ids=m.pids.slice().sort().join("_"),names=m.names.slice().sort().join(" & ");N.postPair(ids,{key:ids,names,night:gm.night,hour,power,score:gm.night*1000+hour*100+(r.win?power:0)}).catch(()=>{})}}
      save()}
    if(r.win&&ranked&&gm.night<6)next=gm.night+1;
    show("end",`<div class="page"><h1>${r.win?"6 AM":"THE BOOTH IS BREACHED"}</h1>${r.win?`<div class="card">Charge remaining: <b>${power}%</b><br>Closest call: ${gm.closest?NAMES[gm.closest.who]+" at the "+{W:"west",E:"east",R:"rear"}[gm.closest.side]:"nobody reached the booth"}<br>Visits blocked: ${gm.blocked}${coins?"<br>Judos coins: +"+coins:""}${got.length?"<br>New badges: "+got.join(", "):""}</div>${ranked&&p.found.includes(gm.night-1)?`<div class="card"><b>${STORY[gm.night-1][0]}</b><br>${STORY[gm.night-1][1]}</div>`:""}${gm.night===5&&ranked?"<p>The pavilion is quiet. Overtime and Custom Night are now open.</p>":""}`:`<div class="card"><b>${NAMES[r.who]}</b><br>What you missed: ${r.missed}<br>You reached ${M.clockText(gm)}.${coins?"<br>Judos coins: +"+coins:""}</div>`}
      ${m.two?`<p>Next pair's turn? Open Multiplayer on their phones.</p>`:""}<div class="row">${m.two?`<button class="on" data-again>Back to the room</button>`:`<button class="on" data-again>${r.win?"Replay":"Retry"}</button>`}${next&&!m.two?`<button data-next>Night ${next}</button>`:""}<button data-home>Leave</button></div></div>`);
    tap($("[data-home]"),()=>{leaveNet();title()});tap($("[data-again]"),()=>{if(m.two){if(net){match=null;room()}else multi()}else begin({...m,mid:Math.random().toString(36).slice(2,12),seed:(Math.random()*4e9|1)>>>0})});tap($("[data-next]"),()=>brief(next))}

  function endLoop(){cancelAnimationFrame(raf);raf=0}
  function endMatch(){endLoop();g=null;match=null;X.hush()}
  function stop(){if(!alive)return;alive=false;endMatch();leaveNet();clearInterval(beat);clearInterval(idle);offs.forEach(f=>f());save()}
  function quit(){stop();opts.onBack&&opts.onBack()}
  /* pictures for the title and the model turntables */
  const idle=setInterval(()=>{if(screen==="title"){const c=$(".bg canvas"),q=c&&size(c);q&&A.title(q[0],q[1],q[2],performance.now()/1000,P().set.still)}
    else if(screen==="extras"){const t=performance.now()/1000;for(const c of all("[data-c]")){const x=c.getContext("2d");x.clearRect(0,0,150,150);const k=P().set.still?1:Math.cos(t);x.save();x.translate(75,0);x.scale(Math.abs(k)<.12?.12:k,1);A.creature(x,c.dataset.c,0,142,.56,t,0);x.restore()}}},66);
  const K={q:"west",e:"east",r:"rear",z:"lampW",c:"lampE"};
  on(window,"keydown",e=>{if(screen!=="game"||!g||e.target.tagName==="INPUT")return;const k=e.key.toLowerCase();if(k==="a"||k==="d"){keys.add(k);return}if(e.repeat)return;if(k===" "){e.preventDefault();if(!duo()){doit("monitor",!g.monitor);layout()}return}
    const a=K[k];if(!a||!duo()&&g.monitor)return;if(a==="rear")doit("rear");else if(a[0]==="l")doit(a,true);else doit(a,!g[a])});
  on(window,"keyup",e=>{const k=e.key.toLowerCase();keys.delete(k);if((k==="z"||k==="c")&&g)doit(K[k],false)});
  on(window,"blur",release);on(document,"visibilitychange",()=>{if(document.hidden){release();if(g&&!duo()&&!paused&&screen==="game")pauseMenu()}else last=performance.now()});
  on(window,"pagehide",()=>{if(net)net.leave()});
  if(opts.room)multi();else title();
  if(opts.debug)window.__ng={get g(){return g},M,step:s=>{for(let i=0;i<s*10&&g;i++)M.step(g)}};
  return{stop}}

export async function open(J){if(document.getElementById("ng"))return;if(!document.getElementById("ng-css"))await new Promise(r=>{const l=document.createElement("link");l.id="ng-css";l.rel="stylesheet";l.href=new URL("./nightguard.css?v=1",import.meta.url);l.onload=l.onerror=r;document.head.append(l)});
  const el=document.createElement("div");el.id="ng";el.style.zIndex=9000;document.body.append(el);document.body.classList.add("yk-open");let g=null;const back=()=>{if(J.closeMe===close)J.closeMe=null;el.remove();document.body.classList.remove("yk-open");J.onClose&&J.onClose()},close=()=>{g&&g.stop();back()};J.closeMe=close;const aj=J.autoJoin&&J.autoJoin.g==="nightguard"?J.autoJoin.c:"";if(aj)J.autoJoin=null;
  try{g=await start(el,{J,room:aj&&aj.toUpperCase(),onBack:back})}catch(e){back();throw e}}
