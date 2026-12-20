/* Judos · things you can do inside a house, and kisses / relationships.
   Tap a prop: bubbles pop up (Watch TV, Sleep, Wash hands, Use toilet, Bake a cake, Eat from the fridge...).
   Tap another avatar: Kiss, then Acquaintances > Friends > Best friends or Lovers > Married.
   Relationships are kept on both players' accounts: me.rel = {playerOrCharacterId: {s: stage 0..5, k: kisses, t: last kiss}}.
   Requests between real players travel as small notes at db path rel/<receiver>/<time>_<rand>. Pure cosmetics: nothing here changes any game. */
const o='stroke="#1a0f3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const w=p=>`<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">${p}</svg>`;
export const ICO={
  tv:w(`<rect x="6" y="9" width="36" height="25" rx="4" fill="#4fb6ff" ${o}/><path d="M15 42h18M24 34v8" fill="none" ${o}/><path d="M20 15l10 6-10 6z" fill="#fff" ${o}/>`),
  pad:w(`<rect x="5" y="14" width="38" height="22" rx="10" fill="#b79cff" ${o}/><path d="M15 21v10M10 26h10" fill="none" ${o}/><circle cx="31" cy="24" r="2.6" fill="#ffd23f" ${o}/><circle cx="37" cy="29" r="2.6" fill="#ff5d73" ${o}/>`),
  bed:w(`<path d="M5 40V10M5 30h38v10M43 30v-6a6 6 0 00-6-6H21v12" fill="#ffd23f" ${o}/><rect x="9" y="19" width="10" height="8" rx="3" fill="#fff" ${o}/>`),
  wash:w(`<path d="M24 5c7 10 11 15 11 21a11 11 0 01-22 0c0-6 4-11 11-21z" fill="#7fd3ff" ${o}/><path d="M18 28a6 6 0 006 6" fill="none" ${o}/>`),
  toilet:w(`<path d="M13 5h20v14H13z" fill="#fff" ${o}/><path d="M7 21h34c0 11-7 17-17 17S7 32 7 21z" fill="#e8f1ff" ${o}/><path d="M18 40l-2 4h16l-2-4" fill="none" ${o}/>`),
  cake:w(`<path d="M7 26h34v14H7z" fill="#ff8fc3" ${o}/><path d="M7 26c4 6 9-5 13 0s8-5 12 0 6 3 9 0" fill="#fff" ${o}/><path d="M24 13v7" fill="none" ${o}/><path d="M24 5c4 3 4 6 0 8-4-2-4-5 0-8z" fill="#ffd23f" ${o}/>`),
  eat:w(`<rect x="11" y="4" width="26" height="40" rx="5" fill="#eef3f8" ${o}/><path d="M11 20h26M17 9v7M17 25v9" fill="none" ${o}/>`),
  sit:w(`<path d="M13 5h18l-2 20H15z" fill="#ffd23f" ${o}/><path d="M12 25h26v6H12z" fill="#ff9a3c" ${o}/><path d="M15 31l-3 13M35 31l3 13M18 31v9M32 31v9" fill="none" ${o}/>`),
  shower:w(`<path d="M10 40V14a8 8 0 018-8h10M28 6v6" fill="none" ${o}/><path d="M20 14h16l-3 6H23z" fill="#9aa6b2" ${o}/><path d="M24 26v4M30 26v6M36 26v4M27 36v4M33 36v4" fill="none" ${o}/>`),
  coffee:w(`<path d="M9 18h26v14a8 8 0 01-8 8H17a8 8 0 01-8-8z" fill="#fff" ${o}/><path d="M35 22h3a4 4 0 010 9h-3" fill="none" ${o}/><path d="M16 6c-2 3 2 5 0 8M24 6c-2 3 2 5 0 8" fill="none" ${o}/>`),
  heart:w(`<path d="M24 41C10 31 5 24 5 16a9 9 0 0117-4l2 3 2-3a9 9 0 0117 4c0 8-5 15-19 25z" fill="#ff5d8f" ${o}/>`),
  star:w(`<path d="M24 5l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 20l14-2z" fill="#ffd23f" ${o}/>`),
  ring:w(`<circle cx="24" cy="30" r="12" fill="none" stroke="#ffd23f" stroke-width="7"/><circle cx="24" cy="30" r="12" fill="none" ${o}/><path d="M17 12l7-7 7 7-7 9z" fill="#7fe3ff" ${o}/>`),
  hand:w(`<path d="M16 26V14a3 3 0 016 0v8M22 22V10a3 3 0 016 0v12M28 22V12a3 3 0 016 0v14c0 8-6 13-14 13-6 0-10-3-13-8l-5-8a3 3 0 015-3l4 5" fill="#ffd23f" ${o}/>`),
  stop:w(`<path d="M9 9l30 30M39 9L9 39" fill="none" stroke="#1a0f3a" stroke-width="7" stroke-linecap="round"/><path d="M9 9l30 30M39 9L9 39" fill="none" stroke="#ff5d73" stroke-width="3.6" stroke-linecap="round"/>`)
};
/* what each prop lets you do. p = stand ON the prop (local x,z), d = stand this far in front, mode = animation, ms = how long (0 = until you walk away), yo = height of the seat or bed */
const A=(k,l,ic,x)=>Object.assign({k,l,ic},x||{});
const TV=[A("tv","Watch TV","tv",{d:1.5})],PLAY=[A("play","Play a game","pad",{d:1.2})];
const SLEEP=y=>[A("sleep","Sleep","bed",{p:[0,.85],mode:8,yo:y,ms:0,say:"Zzz..."})];
const SIT=y=>[A("sit","Sit down","sit",{p:[0,.05],mode:5,yo:y,ms:0})];
const WASH=[A("wash","Wash hands","wash",{d:.55,mode:9,ms:4200,say:"Squeaky clean!"})];
const SHOWER=[A("shower","Take a shower","shower",{d:.6,mode:9,ms:4500,say:"Splash!"})];
const BAKE=[A("bake","Bake a cake","cake",{d:.55,mode:9,ms:6500,say:"Baking...",end:"cake"})];
const FRIDGE=[A("eat","Eat from the fridge","eat",{d:.6,mode:9,ms:3800,say:"Yum yum!"})];
const COFFEE=[A("coffee","Make coffee","coffee",{d:.55,mode:9,ms:3500,say:"Coffee time!"})];
const MAP={tv:TV,el_tv:TV,el_cinema:TV,arcade:PLAY,el_console:PLAY,el_gpc:PLAY,el_laptop:PLAY,
  bed:SLEEP(.62),carbed:SLEEP(.7),bd_single:SLEEP(.6),bd_double:SLEEP(.62),bd_bunk:SLEEP(.45),
  bt_sink:WASH,kt_sink:WASH,bt_toilet:[A("toilet","Use toilet","toilet",{p:[0,.05],mode:5,yo:.3,ms:5000,say:"Ahh...",end:"flush"})],
  bt_shower:SHOWER,bt_tub:SHOWER,kt_stove:BAKE,kitchen:BAKE,kt_island:BAKE,kt_coffee:COFFEE,
  fridge:FRIDGE,kt_fridge2:FRIDGE,
  sofa:SIT(.4),lv_lsofa:SIT(.4),armchair:SIT(.4),chair:SIT(.42),lv_bench:SIT(.4),bd_desk:SIT(.42)};
export const actsFor=id=>MAP[id]||null;
export const GAMES=[["kart","Yalla Kart","#1565D8"],["brain","Mind Melt","#4a3aa8"],["bouta","Bouta Charbouta","#2e9e5b"],["ensan","Ensan Hayawan Shay2","#F5A83B"],["feud","Aayle aa Fared Mayle","#9b3bd0"],["run","Apocalypse Run","#E0402A"],["draw","Picass-Oh!","#F07A2B"],["meme","Memesis","#E8457A"]];
export function tvOverlay(host,title,onPick){const o=document.createElement("div");o.className="avs-modal wii pr-tv";
  o.innerHTML=`<div class="pr-tvb"><p class="wt">${title}</p><div class="pr-scr">${GAMES.map(g=>`<button data-g="${g[0]}" style="--c:${g[2]}"><b>${g[1]}</b></button>`).join("")}</div><button class="wb" data-g="x">Turn off</button></div>`;
  host.appendChild(o);o.onclick=e=>{const b=e.target.closest("[data-g]");if(!b){if(e.target===o)o.remove();return}o.remove();if(b.dataset.g!=="x")onPick(b.dataset.g)}}

/* ---------------- relationships ---------------- */
export const STAGES=["Strangers","Acquaintances","Friends","Best friends","Lovers","Married"];
export const relOf=(J,id)=>{const m=(J.me&&J.me.rel)||{};const r=m[id];return r&&typeof r==="object"?{s:r.s|0,k:r.k|0,t:r.t|0}:{s:0,k:0,t:0}};
export const stageName=(J,id)=>{const s=relOf(J,id).s;return s?STAGES[s]:""};
/* what can I offer this person right now */
export function loveActs(J,id){const s=relOf(J,id).s,a=[A("kiss","Kiss","heart")];
  if(s===2){a.push(A("bf","Best friends","star"),A("lv","Lovers","heart"))}
  if(s===4)a.push(A("wed","Propose","ring"));return a}
/* apply an agreed kiss / question to my own record; returns what changed */
export function applyRel(J,id,kind){const me=J.me;if(!me.rel||typeof me.rel!=="object")me.rel={};const r=me.rel[id]=me.rel[id]&&typeof me.rel[id]==="object"?me.rel[id]:{s:0,k:0,t:0},s0=r.s|0;
  if(kind==="kiss"){r.k=(r.k|0)+1;r.t=Date.now();if(!r.s)r.s=1;else if(r.s===1&&r.k>=3)r.s=2}
  else if(kind==="bf"&&r.s===2)r.s=3;else if(kind==="lv"&&r.s===2)r.s=4;else if(kind==="wed"&&r.s===4)r.s=5;
  J.save&&J.save();return{from:s0,to:r.s|0,changed:(r.s|0)!==s0}}
export const stageMsg=(nm,to)=>to===1?`You and ${nm} are now acquaintances`:to===2?`You and ${nm} are friends now!`:to===3?`You and ${nm} are best friends!`:to===4?`You and ${nm} are lovers!`:to===5?`You and ${nm} got married!`:"";
const ASKS={kiss:["wants to kiss you","Accept"],bf:["wants to be your best friend","Yes!"],lv:["wants to be your lover","Yes!"],wed:["is asking you to marry them!","I do!"]};
export function makeLove(X){const J=X.J,my=()=>J.myId?J.myId():null;let unsub=null,t0=Date.now()-90000,seen=new Set(),pend=null;
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function send(to,kind,extra){const db=X.db();if(!db||!to)return false;const t=Date.now();try{db.doc("rel/"+to+"/"+t+"_"+Math.random().toString(36).slice(2,6)).set(Object.assign({f:my(),n:(J.name?J.name():"Player").slice(0,16),k:kind,t},extra||{}));return true}catch(e){return false}}
  function start(){const db=X.db();if(!db||unsub||!my())return;try{unsub=db.collection("rel/"+my()).onSnapshot(s=>{s.docs.forEach(d=>{let m;try{m=d.data()}catch(e){return}if(!m||!m.k||!m.t||m.t<t0||!m.f)return;const key=m.t+":"+m.f+":"+m.k;if(seen.has(key))return;seen.add(key);handle(m)})},()=>{})}catch(e){}}
  function handle(m){if(m.k==="kick"){X.onKick(m.f,m.n);return}if(m.k==="inv"){invite(m);return}if(ASKS[m.k]){ask(m);return}
    if(m.k==="yes"||m.k==="no"){if(pend&&pend.to===m.f&&pend.k===m.a){clearTimeout(pend.tm);pend=null}X.onReply(m.f,m.n,m.a,m.k==="yes")}}
  function ask(m){const q=ASKS[m.k];const o=document.createElement("div");o.className="avs-modal wii";
    o.innerHTML=`<div><p class="wt">${esc(m.n||"Someone")} ${q[0]}</p><button class="wb big" data-a="y">${q[1]}</button><button class="wb" data-a="n">No thanks</button></div>`;X.host.appendChild(o);
    const tm=setTimeout(()=>o.remove(),45000);o.onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;clearTimeout(tm);o.remove();const yes=b.dataset.a==="y";send(m.f,yes?"yes":"no",{a:m.k});if(yes)X.onAccepted(m.f,m.n,m.k)}}
  function invite(m){const o=document.createElement("div");o.className="avs-modal wii";o.innerHTML=`<div><p class="wt">${esc(m.n||"A friend")} invites you to their house</p><button class="wb big" data-a="y">Go there</button><button class="wb" data-a="n">Not now</button></div>`;X.host.appendChild(o);
    const tm=setTimeout(()=>o.remove(),60000);o.onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;clearTimeout(tm);o.remove();if(b.dataset.a==="y")X.onInvite(m.f,m.p)}}
  function request(to,nm,kind){if(!send(to,kind)){X.toast("Couldn't reach "+nm+" right now");return false}
    if(pend)clearTimeout(pend.tm);pend={to,k:kind,tm:setTimeout(()=>{pend=null;X.toast(nm+" didn't answer")},40000)};X.toast("Asking "+nm+"...");return true}
  return{start,request,send,dispose(){if(unsub)try{unsub()}catch(e){}unsub=null;if(pend)clearTimeout(pend.tm)}}}
export const PROPS_CSS=`#avs .pr-tv>div{background:#1a1030!important;border:4px solid #3a2a6e;border-radius:26px!important;padding:10px 14px 12px!important;width:min(94vw,520px)!important;max-height:94vh;overflow:auto}
#avs .pr-tv .wt{color:#fff!important;margin:0 0 6px!important}.pr-scr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px;padding:10px;border-radius:14px;background:#0a0618;box-shadow:inset 0 0 22px #4fb6ff66;border:3px solid #000}
#avs .pr-scr button{min-height:50px;border-radius:12px!important;border:3px solid #fff!important;background:var(--c)!important;color:#fff!important;font:400 15px/1.1 "Lilita One","Nunito",sans-serif!important;padding:6px!important;text-shadow:0 2px 0 rgba(0,0,0,.4);box-shadow:none!important}#avs .pr-scr button:active{transform:scale(.96)}
@media (orientation:landscape){.pr-scr{grid-template-columns:repeat(4,1fr)}}
.pz-heart{position:absolute;z-index:6;pointer-events:none;width:26px;height:26px;margin:-13px 0 0 -13px;animation:pzheart 1.8s ease-out forwards}@keyframes pzheart{0%{opacity:0;transform:translateY(0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translateY(-90px) scale(1.2)}}`;
