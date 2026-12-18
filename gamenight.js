/* GAME NIGHT — Judos party show: lobby, 3D studio, 7 events in a row, finale for the top 2, ceremony.
   The games themselves are untouched: each one is opened in its own room through the Game Night switch (J.gameNight). */
let I=null;            // glue from index.html (window.GNI)
let G=null;            // the room I'm in
let CAST=null,THREE=null,AV3=null;
const PTS=[12,10,8,7,6,5,4,3,2,1];
const EVENTS=[
  {g:"sayyad",n:"SAYYAD!",sub:"2 rounds",need:1,rounds:2},
  {g:"run",n:"Apocalypse Run",sub:"5 races",need:5},
  {g:"draw",n:"Picass-Oh!",sub:"4 rounds",need:1},
  {g:"meme",n:"Memesis",sub:"4 rounds",need:1},
  {g:"brain",n:"Mind Melt",sub:"3 rounds",need:1},
  {g:"kart",n:"Yalla Kart",sub:"1 cup · 4 tracks",need:1,cup:1},
  {g:"ensan",n:"Ensan Hayawan Shay2",sub:"10 rounds",need:1,rounds:10}];
const FINALE=[{g:"run",n:"Final Apocalypse Run",sub:"1 race",need:1},{g:"kart",n:"Final Yalla Kart",sub:"1 track",need:1,track:1}];
const evAt=i=>i<7?EVENTS[i]:FINALE[i-7];
const COLS=["#FF5D8F","#29D3B5","#FFCF3A","#6B4EF0","#2FD46B","#FF7A3D","#4FB0FF","#B98CFF","#E8457A","#F2A516","#1E9E66","#8C6CF0"];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ord=n=>n+(n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th");
const MAXP=12,MINP=3,MYAV="you3d";
const $=id=>document.getElementById(id);

/* ---------------- styles ---------------- */
function css(){if($("gn-css"))return;const s=document.createElement("style");s.id="gn-css";s.textContent=`
#gamenight{padding:0 0 110px}
.gn{max-width:560px;margin:0 auto;padding:8px 16px;color:#141414;font-family:Nunito,system-ui,sans-serif}
.gn h2,.gn .lil{font-family:"Lilita One",sans-serif;font-weight:400;margin:0}
.gn .uni{font-family:Unbounded,"Archivo Black",sans-serif;font-weight:900;letter-spacing:-1px}
.gn-hero{position:relative;height:250px;border-radius:24px;background:#F4F1EA;border:4px solid #141414;box-shadow:0 6px 0 #141414;overflow:hidden;margin:8px 0 18px}
.gn-hero .bulbs{position:absolute;left:0;right:0;top:8px;display:flex;justify-content:space-around;padding:0 20px}
.gn-hero .bulbs i{width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px #141414;animation:gnb 1.6s infinite}
.gn-hero .bulbs i:nth-child(2n){animation-delay:.8s}
@keyframes gnb{50%{background:#FFD93D}}
@media (prefers-reduced-motion:reduce){.gn-hero .bulbs i{animation:none}}
.gn-hero h1{position:absolute;left:0;right:0;top:38px;text-align:center;font:900 34px/1.05 Unbounded,sans-serif;letter-spacing:-1px;margin:0}
.gn-hero p{position:absolute;left:0;right:0;top:128px;text-align:center;font-weight:900;font-size:14px;color:#6d6656;margin:0}
.gn-hero .row{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:6px;align-items:flex-end}
.gn-hero .row img{width:52px;height:52px}
.gn-btn{display:block;width:100%;min-height:58px;border:0;border-radius:20px;background:#6B4EF0;color:#fff;font:900 18px Unbounded,sans-serif;box-shadow:0 5px 0 #3f27b0;cursor:pointer;margin-top:12px}
.gn-btn.k{background:#141414;color:#FFD93D;box-shadow:none}
.gn-btn.w{background:#F4F1EA;color:#141414;box-shadow:0 4px 0 #c9c2b2;font-size:15px}
.gn-btn:disabled{opacity:.45;cursor:default}
.gn-btn.sm{min-height:44px;font-size:14px;width:auto;padding:0 14px;margin:0;border-radius:14px}
.gn-card{background:#F4F1EA;border-radius:18px;padding:12px 14px;margin-top:14px;font-size:14px;line-height:1.4}
.gn-top{display:flex;align-items:center;gap:8px;margin:4px 0 12px}
.gn-top .t{flex:1;text-align:center;font:900 17px Unbounded,sans-serif}
.gn-code{display:flex;align-items:center;gap:10px;background:#F4F1EA;border-radius:20px;padding:12px;box-shadow:0 5px 0 #141414}
.gn-code .c{flex:1}.gn-code small{font-size:12px;font-weight:900;color:#6d6656}
.gn-code b{display:block;font:30px "Lilita One",sans-serif;letter-spacing:6px}
.gn-h{font:20px "Lilita One",sans-serif;margin:16px 0 8px}
.gn-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:auto;align-items:start;gap:8px;max-height:330px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 2px}
.gn-ch{position:relative;display:block;width:100%;border:0;border-radius:16px;background:#F4F1EA;padding:8px 2px 5px;cursor:pointer;font:900 10px/1.2 Nunito,sans-serif;color:#141414;text-align:center;overflow:hidden}
.gn-ch img,.gn-ch .fav{display:block;width:72%;height:auto;aspect-ratio:1/1;margin:0 auto 3px;object-fit:contain}
.gn-ch span.n{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.gn-ch.sel{outline:3px dashed #6B4EF0;outline-offset:-3px}
.gn-ch.mine{outline:4px solid #6B4EF0;outline-offset:-4px;background:#fff}
.gn-ch.taken{opacity:.42;cursor:not-allowed}
.gn-ch.lock{opacity:.55}
.gn-ch .tg{position:absolute;top:4px;left:0;right:0;font-size:9px;color:#b3261e}
.gn-row2{display:flex;gap:8px;margin-top:10px}
.gn-row2 .gn-btn{margin:0;flex:1;min-height:48px;font-size:14px}
.gn-pl{display:flex;flex-direction:column;gap:6px}
.gn-p{display:flex;align-items:center;gap:10px;background:#F4F1EA;border-radius:14px;padding:7px 10px}
.gn-p .fc{width:34px;height:34px;border-radius:50%;background:#fff;border:3px solid #141414;object-fit:cover;flex:none}
.gn-p .fav{flex:none}
.gn-p .nm{flex:1;line-height:1.15;min-width:0}.gn-p .nm b{font-size:15px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gn-p .nm i{font-style:normal;font-size:12px;color:#6d6656}
.gn-p .net{font-size:12px;font-weight:900}.gn-p .net.s{color:#1b7a3f}.gn-p .net.w{color:#a35a00}.gn-p .net.l{color:#b3261e}
.gn-p .rd{min-width:64px;text-align:center;padding:4px 6px;border-radius:10px;font-size:12px;font-weight:900;background:#E7E1D4}
.gn-p .rd.y{background:#2FD46B}
.gn-msg{text-align:center;font-weight:900;color:#6d6656;font-size:14px;margin-top:10px}
.gn-sheet{position:fixed;inset:0;z-index:70;background:rgba(20,20,20,.5);display:flex;align-items:center;justify-content:center;padding:20px}
.gn-sheet>div{background:#FFD93D;border-radius:22px;padding:18px;width:100%;max-width:360px;border:4px solid #141414}
.gn-sheet input{width:100%;min-height:56px;border-radius:14px;border:3px solid #141414;background:#fff;color:#141414;font:400 28px "Archivo Black",sans-serif;letter-spacing:8px;text-align:center;text-transform:uppercase}
/* studio */
#gnst{position:fixed;inset:0;z-index:2147482000;background:#FFD93D;color:#141414;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
#gnst canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
#gnst .gnbar{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;pointer-events:none}
#gnst .gnbar b{font:900 14px Unbounded,sans-serif}#gnst .gnbar span{flex:1;font-size:12px;font-weight:900;color:#6d6656}
#gnst .gnbar button{pointer-events:auto;min-height:40px;border:0;border-radius:12px;background:#F4F1EA;font:900 13px Nunito,sans-serif;padding:0 12px;cursor:pointer}
#gnst .gnban{position:absolute;left:50%;top:calc(6px + env(safe-area-inset-top));transform:translateX(-50%);background:#F4F1EA;border:4px solid #141414;border-radius:18px;padding:4px 16px;text-align:center;box-shadow:0 4px 0 #141414;min-width:220px;max-width:58vw}
#gnst .gnban small{display:block;font-size:12px;font-weight:900;color:#6B4EF0;letter-spacing:.5px}
#gnst .gnban b{display:block;font:19px/1.15 "Lilita One",sans-serif}
#gnst .gnpan{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#F4F1EA;border:4px solid #141414;border-radius:22px;box-shadow:0 7px 0 #141414;padding:14px 18px;width:min(420px,92vw);max-height:80vh;overflow:auto}
#gnst .gnpan h2{font:26px "Lilita One",sans-serif;margin:0 0 6px;text-align:center}
#gnst .gnpan .gnr{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:2px solid #E7E1D4;font-weight:900}
#gnst .gnpan .gnr:last-child{border:0}#gnst .gnpan .gnr span{flex:1}#gnst .gnpan .gnr em{font-style:normal;color:#6B4EF0}
#gnst .gnpan .gnr i{display:inline-block;width:12px;height:12px;border-radius:50%}
#gnst .gnpod{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:8px 0}
#gnst .gnpod div{width:31%;text-align:center;font-weight:900;font-size:13px}
#gnst .gnpod div img{width:64px;height:64px;display:block;margin:0 auto -4px}
#gnst .gnpod div .gnst2{background:#6B4EF0;color:#FFD93D;border-radius:10px 10px 0 0;font:26px "Lilita One",sans-serif;display:flex;align-items:flex-start;justify-content:center;padding-top:4px}
#gnst .gnwatch{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#141414;color:#FFD93D;border-radius:12px;padding:6px 12px;font-weight:900;font-size:13px;white-space:nowrap}
`;document.head.appendChild(s)}

/* ---------------- cast ---------------- */
async function loadCast(){if(CAST)return CAST;const m=await import("./bouta.js?v=17");CAST=m.CAST;return CAST}
async function load3D(){if(THREE)return;AV3=await I.av3();THREE=I.three()}
const castList=()=>CAST?CAST.CH.filter(c=>c.id!==MYAV):[];
const chName=id=>id===MYAV?"Own avatar":((CAST&&CAST.CH.find(c=>c.id===id))||{n:"?"}).n;
const face=(id,cls)=>{try{return id&&id!==MYAV&&CAST?CAST.faceImg(id,cls||"fc"):`<span class="fav fc" style="display:inline-grid;place-items:center;background:#6B4EF0;color:#fff;font-weight:900">★</span>`}catch(e){return ""}};

/* ---------------- room ---------------- */
const peersAll=()=>G&&G.R?G.R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string"):[];
const meP=()=>peersAll().find(p=>p.sameTab);
const myPeer=()=>{const m=meP();return m?m.peer:null};
const hostP=()=>peersAll().filter(p=>p.presence.host).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0))[0];
const byPeer=k=>peersAll().find(p=>p.peer===k);
const stNow=()=>G?(G.host?G.st:((hostP()||{}).presence||{}).st)||null:null;
function pub(p){if(G&&G.R)G.R.presence(p).catch(()=>{})}
function hset(p){G.st=Object.assign({},G.st,p);pub({st:G.st});render()}

export function tab(glue){I=glue;window.GNRES=onResult;window.GNBACK=onBack;css();loadCast().then(()=>{if(!G)renderHome();else render()}).catch(()=>{});
  if(window.GN_AUTOJOIN&&!G){const c=window.GN_AUTOJOIN;window.GN_AUTOJOIN=null;return enter(c,false)}
  if(!G)renderHome();else render()}

function renderHome(){const el=$("gamenight");if(!el)return;el.dataset.h="";const cast=CAST?castList().slice(0,5):[];
  el.innerHTML=`<div class="gn"><div class="gn-hero"><div class="bulbs">${"<i></i>".repeat(6)}</div><h1>GAME<br>NIGHT</h1><p>7 games · 3 to 12 friends · 1 champion</p><div class="row">${cast.map(c=>face(c.id,"x")).join("")}</div></div>
  <button class="gn-btn" data-gn="create">CREATE ROOM</button><button class="gn-btn k" data-gn="join">JOIN WITH CODE</button>
  <div class="gn-card"><b>Tonight's games:</b> ${EVENTS.map(e=>esc(e.n)).join(" · ")} · then the Finale for the top 2.</div>
  <div class="gn-card">Everyone picks a Judos character. After each game you come back to the studio and the scoreboard updates. 1st place gets 12 points, then 10, 8, 7, 6 and down to 1.</div></div>`}

async function enter(code,host){const el=$("gamenight");css();
  if(!I.room()){I.toast("Can't reach the game server. Check your internet.");return}
  el.innerHTML=`<div class="gn"><p class="gn-msg" style="margin-top:30vh">${host?"Opening your Game Night…":"Joining Game Night "+esc(code.toUpperCase())+"…"}</p></div>`;
  let R;try{R=await I.joinT("gnight-"+code)}catch(e){el.innerHTML=`<div class="gn"><h2 style="margin-top:20vh;text-align:center">Couldn't open that room</h2><p class="gn-msg">Check the code and try again.</p><button class="gn-btn w" data-gn="home">Back</button></div>`;return}
  await loadCast().catch(()=>{});
  G={R,code,host,st:null,sel:null,launched:null,cur:null,res:{},seen:{},hb:0,closing:false,tick:null,studio:null,gone:{},lastBoard:""};
  if(host)G.st={gid:Date.now().toString(36)+Math.random().toString(36).slice(2,5),ph:"lobby",roster:[],board:{},wins:{},i:0};
  pub({nm:(I.nick()||"Player").slice(0,16),lv:I.level(),look:I.look(),host,jt:Date.now(),ch:null,cht:0,rdy:false,hb:Date.now(),res:{},st:host?G.st:null});
  R.onPeers(onPeers);G.tick=setInterval(tick,500);render()}

function leave(quiet){if(!G)return;if(G.cur)try{I.close(G.cur)}catch(e){}
  clearInterval(G.tick);try{G.R.leave()}catch(e){}creditsStop();studioStop(true);G=null;window.GN_ON=false;window.JUDOS&&(window.JUDOS.gameNight=null);
  if(!quiet){I.goTab("gamenight")}renderHome()}

function onPeers(){if(!G)return;const now=Date.now();
  peersAll().forEach(p=>{const s=G.seen[p.peer];if(!s||s.hb!==p.presence.hb)G.seen[p.peer]={hb:p.presence.hb,t:now}});
  if(G.host)resolvePicks();
  render()}
const netOf=k=>{const p=byPeer(k);if(!p)return"l";if(p.sameTab)return"s";const s=G.seen[k];const a=s?Date.now()-s.t:99999;return a<9000?"s":a<16000?"w":"l"};

/* character claims: first to confirm keeps it */
function claimOk(p,all){const c=p.presence.ch;if(!c||c===MYAV)return true;return !all.some(q=>q.peer!==p.peer&&q.presence.ch===c&&((q.presence.cht||0)<(p.presence.cht||0)||((q.presence.cht||0)===(p.presence.cht||0)&&q.peer<p.peer)))}
function resolvePicks(){}
function takenBy(id){const all=peersAll();const q=all.find(p=>!p.sameTab&&p.presence.ch===id&&claimOk(p,all));return q||null}

function tick(){if(!G)return;const now=Date.now();
  if(now-G.hb>3000){G.hb=now;pub({hb:now})}
  const me=meP(),all=peersAll();
  if(me&&me.presence.ch&&!claimOk(me,all)){const t=me.presence.ch;pub({ch:null,cht:0,rdy:false});G.sel=null;I.toast(`Someone grabbed ${chName(t)} first. Pick again!`)}
  if(G.host)hostTick(now);
  follow(now);
  if(G.studio)studioUi()}

/* ---------------- host: runs the night ---------------- */
function hostTick(now){const st=G.st;if(!st)return;
  if(st.ph==="lobby")return;
  if(st.ph==="credits"){if(now>=st.e)hset({ph:"studio",e:now+10000});return}
  if(st.ph==="studio"||st.ph==="finale"){if(now>=st.e)startEvent(st.i);return}
  if(st.ph==="event"){const ev=st.ev;let all=true,any=false;
    ev.pl.forEach(k=>{const r=repOf(k,ev.key);const p=byPeer(k);
      if(!p){G.gone[k]=G.gone[k]||now}else delete G.gone[k];
      const done=(r&&r.length>=ev.need)||(p&&p.presence.quit===ev.key)||(G.gone[k]&&now-G.gone[k]>20000);
      if(r&&r.length>=ev.need)any=true;if(!done)all=false});
    if(any&&!ev.fd){ev.fd=now;hset({ev:{...ev}})}
    const lim=ev.g==="run"?240000:150000;
    if(all||(ev.fd&&now-ev.fd>lim)||now-ev.t0>40*60000)finishEvent();return}
  if(st.ph==="results"&&now>=st.e){const i=st.i;
    if(i<6)return hset({ph:"studio",i:i+1,e:now+9000,last:null});
    if(i===6){const fin=standings().slice(0,2).map(r=>r.p);return hset({ph:"finale",i:7,fin,wins:{[fin[0]]:0,[fin[1]]:0},e:now+12000,last:null})}
    if(i===7)return hset({ph:"studio",i:8,e:now+8000,last:null});
    const f=st.fin,w=st.wins||{},champ=(w[f[1]]||0)>(w[f[0]]||0)?f[1]:f[0],sec=champ===f[0]?f[1]:f[0],third=standings().map(r=>r.p).filter(p=>p!==champ&&p!==sec)[0]||null;
    return hset({ph:"cer",top:[champ,sec,third].filter(Boolean),last:null})}}
const repOf=(k,key)=>{const p=byPeer(k);if(p&&p.sameTab)return G.res[key];const r=p&&p.presence.res;return r&&Array.isArray(r[key])?r[key]:G.lastRes&&G.lastRes[k]&&G.lastRes[k][key]||null};
function startEvent(i){const st=G.st,E=evAt(i),now=Date.now();
  const alive=st.roster.map(r=>r.p).filter(k=>byPeer(k));
  const pl=i<7?alive:st.fin.filter(k=>byPeer(k));
  if(i>=7&&pl.length<2){/* a finalist left: the other one wins the rest */const w={...st.wins};pl.forEach(k=>w[k]=(w[k]||0)+1);G.st.wins=w;G.st.ph="results";G.st.e=now+3000;G.st.last={key:"skip"+i,rows:pl.map(k=>({p:k,place:1,pts:0}))};pub({st:G.st});return}
  const gh=i<7?(pl.includes(myPeer())?myPeer():pl[0]):pl[0];
  const ev={key:st.gid+":"+i,i,g:E.g,code:I.newCode(),gh,pl,need:E.need,t0:now,fd:0};
  if(E.rounds)ev.rounds=E.rounds;if(E.cup)ev.cup=Math.floor(Math.random()*8);if(E.track)ev.tracks=[Math.floor(Math.random()*32)];
  hset({ph:"event",ev})}
function finishEvent(){const st=G.st,ev=st.ev,now=Date.now();
  const rows=ev.pl.map(k=>{const r=repOf(k,ev.key)||[];let sc=null;if(r.length){sc=ev.g==="run"?r.reduce((a,b)=>a+b,0)+(ev.need-r.length)*(ev.pl.length+1):r[r.length-1]}return{p:k,sc}});
  const ok=rows.filter(r=>r.sc!=null).sort((a,b)=>a.sc-b.sc),out=rows.filter(r=>r.sc==null);
  let place=0,prev=null;ok.forEach((r,ix)=>{if(r.sc!==prev){place=ix+1;prev=r.sc}r.place=place});
  const board={...st.board},wins={...(st.wins||{})},lastPts={...(st.lastPts||{})};
  ok.forEach(r=>{if(ev.i<7){r.pts=PTS[r.place-1]||1;board[r.p]=(board[r.p]||0)+r.pts;lastPts[r.p]=r.pts}else{r.pts=r.place===1?1:0;wins[r.p]=(wins[r.p]||0)+r.pts}});
  out.forEach(r=>{r.place=0;r.pts=0;if(ev.i<7)lastPts[r.p]=0});
  const hist=(st.hist||[]).concat([{i:ev.i,rows:ok.concat(out).map(r=>[r.p,r.place,r.pts])}]);
  G.st=Object.assign({},st,{ph:"results",e:now+10000,board,wins,lastPts,hist,last:{key:ev.key,i:ev.i,rows:ok.concat(out)},ev:null});pub({st:G.st});render()}
function standings(){const st=stNow();if(!st)return[];const b=st.board||{},lp=st.lastPts||{};
  const firsts={};(st.hist||[]).forEach(h=>h.rows.forEach(([p,pl])=>{if(pl===1&&h.i<7)firsts[p]=(firsts[p]||0)+1}));
  return st.roster.map((r,ix)=>({...r,pts:b[r.p]||0,ix})).sort((a,c)=>c.pts-a.pts||(firsts[c.p]||0)-(firsts[a.p]||0)||(lp[c.p]||0)-(lp[a.p]||0)||a.ix-c.ix)}

function startNight(){const all=peersAll().filter(p=>p.presence.ch&&claimOk(p,peersAll())).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)).slice(0,MAXP);
  if(all.length<MINP)return I.toast(`You need at least ${MINP} players with characters`);
  const roster=all.map((p,ix)=>({p:p.peer,nm:String(p.presence.nm).slice(0,16),lv:p.presence.lv||1,ch:p.presence.ch,look:p.presence.ch===MYAV?p.presence.look||null:null,c:COLS[ix%COLS.length]}));
  const board={};roster.forEach(r=>board[r.p]=0);
  window.GN_ON=true;const cn=Date.now();hset({ph:"credits",roster,board,wins:{},i:0,cs:cn,e:cn+crTimes(roster.length).total,hist:[],lastPts:{}})}

/* ---------------- everyone: follow the host ---------------- */
function follow(now){const st=stNow(),k=myPeer();
  if(!st){if(G.R&&!hostP()&&!G.host&&Date.now()-(G.t0||(G.t0=Date.now()))>6000&&!G.hostGone){G.hostGone=1;render()}return}
  if(st.ph!=="lobby"&&!st.roster.some(r=>r.p===k)){if(!G.notIn){G.notIn=1;render()}return}
  if(st.ph!=="lobby"&&st.ph!=="cer")window.GN_ON=true;
  /* clean old result keys */
  if(st.ev&&st.ev.pl.includes(k)&&st.ph==="event"){const ev=st.ev,mine=(G.res[ev.key]||[]).length;
    if(G.launched!==ev.key&&mine<ev.need){G.launched=ev.key;G.cur=ev.g;G.curKey=ev.key;studioStop();
      I.launch({g:ev.g,code:ev.code,host:ev.gh===k,n:ev.pl.filter(x=>byPeer(x)).length,rounds:ev.rounds,cup:ev.cup,tracks:ev.tracks})}}
  if(G.cur&&(st.ph!=="event"||!st.ev||st.ev.key!==G.curKey))backToStudio();
  if(st.ph==="credits"){if(!G.cur&&!CR)creditsStart()}else{if(CR)creditsStop();if(!G.cur&&st.ph!=="lobby"&&!G.studio)studioStart()}
  if(st.ph==="cer"&&!G.paid){G.paid=1;payOut(st)}}
function onResult(place,n){if(!G||!G.cur)return;const st=stNow(),key=G.curKey,ev=st&&st.ev&&st.ev.key===key?st.ev:null;
  const a=(G.res[key]||[]).concat([place]);G.res={[key]:a};pub({res:G.res});
  const need=ev?ev.need:1;
  if(a.length>=need)setTimeout(()=>{if(G&&G.curKey===key)backToStudio()},6500);
  else if(ev&&ev.g==="run"&&ev.gh===myPeer())setTimeout(()=>{if(G&&G.curKey===key)I.runNext()},10000)}
function backToStudio(){if(!G||!G.cur)return;const g=G.cur;G.cur=null;G.closing=true;try{I.close(g)}catch(e){console.error(e)}G.closing=false;I.show("gamenight");studioStart();render()}
function onBack(){if(!G){window.GN_ON=false;return}if(G.closing)return;
  /* the player closed the game themselves */
  if(G.cur){const key=G.curKey;G.cur=null;const st=stNow();if(st&&st.ev&&st.ev.key===key&&(G.res[key]||[]).length<st.ev.need)pub({quit:key});I.show("gamenight");studioStart();render()}}
function payOut(st){window.GN_ON=false;const k=myPeer(),ix=st.top.indexOf(k),amt=ix===0?300:ix===1?200:ix===2?150:75;
  setTimeout(()=>{const r=I.grant("gamenight:"+st.gid,amt);if(r)I.coinCard(r,()=>{});else I.toast("Coins for this Game Night were already added")},4200)}

/* ---------------- lobby & tab ---------------- */
function render(){if(!G)return renderHome();const el=$("gamenight");if(!el)return;const st=stNow();if(!(st&&st.ph==="lobby")&&!(!st&&!G.hostGone&&!G.notIn))el.dataset.h="";
  if(G.hostGone&&!hostP())return el.innerHTML=`<div class="gn"><h2 style="margin-top:20vh;text-align:center">The host left</h2><p class="gn-msg">This Game Night is over.</p><button class="gn-btn w" data-gn="leave">Back</button></div>`;
  if(G.notIn)return el.innerHTML=`<div class="gn"><h2 style="margin-top:20vh;text-align:center">This Game Night already started</h2><p class="gn-msg">Ask the host to make a new room for the next one.</p><button class="gn-btn w" data-gn="leave">Back</button></div>`;
  if(st&&st.ph!=="lobby"){el.innerHTML=`<div class="gn"><h2 style="margin-top:20vh;text-align:center">Game Night is on!</h2><button class="gn-btn" data-gn="studio">Back to the studio</button><button class="gn-btn w" data-gn="leave">Leave Game Night</button></div>`;if(G.studio)studioUi(true);return}
  lobby(el)}
function lobby(el){const gs=el.querySelector(".gn-grid"),sy=gs?gs.scrollTop:0;lobby0(el);const g2=el.querySelector(".gn-grid");if(g2)g2.scrollTop=sy}
function lobby0(el){const all=peersAll(),me=meP(),lv=I.level();const ord=all.slice().sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0));
  const myIx=ord.findIndex(p=>p.sameTab);if(myIx>=MAXP&&!G.host){el.innerHTML=`<div class="gn"><h2 style="margin-top:20vh;text-align:center">This room is full</h2><p class="gn-msg">Game Night fits 12 players.</p><button class="gn-btn w" data-gn="leave">Back</button></div>`;return}
  const mine=me&&me.presence.ch,sel=G.sel||mine,ps=ord.slice(0,MAXP),readyAll=ps.length>=MINP&&ps.every(p=>p.presence.ch&&claimOk(p,all)&&(p.presence.rdy||p.presence.host));
  const tile=(id,n,img,extra)=>{const tk=id!==MYAV&&takenBy(id);const cls=["gn-ch",mine===id?"mine":"",sel===id&&mine!==id?"sel":"",tk?"taken":"",extra||""].join(" ");
    return `<button class="${cls}" data-pick="${esc(id)}" aria-label="${esc(n)}${tk?" (taken)":""}" ${tk?"disabled":""}>${tk?`<span class="tg">TAKEN</span>`:""}${img}<span class="n">${esc(n)}</span></button>`};
  const own=lv>=60?tile(MYAV,"My avatar",`<span class="fav" style="display:grid;place-items:center;background:#6B4EF0;color:#fff;border-radius:50%;width:70%;aspect-ratio:1;font-weight:900">★</span>`):`<button class="gn-ch lock" disabled aria-label="Own avatar unlocks at level 60"><span class="tg" style="color:#6d6656">LV 60</span><span class="fav" style="display:grid;place-items:center;background:#c9c2b2;color:#fff;border-radius:50%;width:70%;aspect-ratio:1;font-weight:900">★</span><span class="n">My avatar</span></button>`;
  const grid=own+(CAST?castList().map(c=>tile(c.id,c.n,face(c.id,"x"))).join(""):"");
  const prow=p=>{const P=p.presence,cOk=P.ch&&claimOk(p,all),net=netOf(p.peer);
    return `<div class="gn-p">${cOk?face(P.ch):`<span class="fc" style="display:inline-block;background:#E7E1D4"></span>`}<span class="nm"><b>${esc(P.nm)}${p.sameTab?" (you)":""}</b><i>Lv ${P.lv||1} · ${cOk?esc(chName(P.ch)):"picking…"}${P.host?" · Host":""}</i></span><span class="net ${net}">${net==="s"?"Strong":net==="w"?"Weak":"Lost"}</span><span class="rd ${P.rdy||P.host&&cOk?"y":""}">${P.rdy||P.host&&cOk?"Ready":cOk?"Not ready":"Picking"}</span></div>`};
  const iRdy=me&&me.presence.rdy;
  const html=`<div class="gn"><div class="gn-top"><button class="gn-btn w sm" data-gn="leave">Leave</button><div class="t">GAME NIGHT</div><span style="width:62px"></span></div>
   <div class="gn-code"><div class="c"><small>ROOM CODE</small><b>${esc(G.code.toUpperCase())}</b></div><button class="gn-btn sm" data-gn="invite">Send invite link</button></div>
   <div class="gn-h">Pick your contestant</div><div class="gn-grid">${grid}</div>
   <div class="gn-row2"><button class="gn-btn k" data-gn="confirm" ${sel&&sel!==mine?"":"disabled"}>${sel&&sel!==mine?"Confirm "+esc(chName(sel)):mine?"Locked in: "+esc(chName(mine)):"Tap a character"}</button>
   ${G.host?"":`<button class="gn-btn w" data-gn="ready" ${mine?"":"disabled"}>${iRdy?"Ready! (undo)":"I'm ready"}</button>`}</div>
   <div class="gn-h">${ps.length} of ${MAXP} in · need ${MINP}+</div><div class="gn-pl">${ps.map(prow).join("")}</div>
   ${G.host?`<button class="gn-btn" data-gn="start" ${readyAll?"":"disabled"}>START GAME NIGHT</button><p class="gn-msg">${ps.length<MINP?`Waiting for at least ${MINP} players…`:readyAll?"Everyone's ready!":"Waiting for everyone to pick and tap Ready…"}</p>`:`<p class="gn-msg">${hostP()?"The host starts the show when everyone's ready.":"Looking for the host…"}</p>`}</div>`;if(el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}}

document.addEventListener("click",e=>{const b=e.target.closest("[data-gn],[data-pick]");if(!b||!b.closest("#gamenight,.gn-sheet,#gnst"))return;
  if(b.dataset.pick){if(!G)return;const id=b.dataset.pick;if(id!==MYAV&&takenBy(id))return;G.sel=id;render();return}
  const a=b.dataset.gn;
  if(a==="create")return enter(I.newCode(),true);
  if(a==="join")return joinSheet();
  if(a==="home"){renderHome();return}
  if(a==="leave"){if(G&&stNow()&&stNow().ph!=="lobby"&&!confirm("Leave Game Night? You can't come back in."))return;leave(true);return}
  if(!G)return;
  if(a==="invite"){const url=location.href.split("#")[0]+"#gn="+G.code,txt=`Join my Judos Game Night! Code ${G.code.toUpperCase()}\n${url}`;try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(er){}try{navigator.clipboard.writeText(txt);I.toast("Invite copied")}catch(er){I.toast("Code: "+G.code.toUpperCase())}return}
  if(a==="confirm"){if(G.sel===MYAV&&I.level()<60){G.sel=null;render();return}if(!G.sel||(G.sel!==MYAV&&takenBy(G.sel)))return;if(G.sel===MYAV&&I.level()<60)return;pub({ch:G.sel,cht:Date.now(),rdy:false,look:I.look()});setTimeout(render,60);return}
  if(a==="ready"){const me=meP();pub({rdy:!(me&&me.presence.rdy)});setTimeout(render,60);return}
  if(a==="start"&&G.host)return startNight();
  if(a==="skipcr"){const s=stNow();if(G.host&&s&&s.ph==="credits")hset({ph:"studio",e:Date.now()+10000});return}
  if(a==="studio"){studioStart();return}});
function joinSheet(){const ov=document.createElement("div");ov.className="gn-sheet";ov.innerHTML=`<div><h2 class="lil" style="font:24px 'Lilita One',sans-serif;margin:0 0 6px">Join Game Night</h2><p style="margin:0 0 10px;font-weight:700">Type the 4-letter code from your friend.</p><input maxlength="4" autocapitalize="characters" autocomplete="off" aria-label="Room code" placeholder="CODE"><div style="display:flex;gap:8px;margin-top:12px"><button class="gn-btn w" data-c style="margin:0;flex:1">Cancel</button><button class="gn-btn" data-j style="margin:0;flex:1">Join</button></div></div>`;
  document.body.appendChild(ov);const i=ov.querySelector("input");setTimeout(()=>i.focus(),50);
  const go=()=>{const c=i.value.trim().toLowerCase();if(!/^[a-z0-9]{4}$/.test(c)){I.toast("Enter the 4-letter code");return}ov.remove();enter(c,false)};
  i.addEventListener("keydown",e=>{if(e.key==="Enter")go()});
  ov.addEventListener("click",e=>{if(e.target===ov||e.target.closest("[data-c]"))ov.remove();else if(e.target.closest("[data-j]"))go()})}

/* ---------------- Phase 2: sitcom opening credits ---------------- */
let CR=null;
const crTimes=n=>{const intro=2200,outro=2200,sh=Math.max(1800,Math.min(3000,Math.floor((30000-intro-outro)/Math.max(1,n))));return{intro,outro,sh,total:intro+outro+sh*n}};
function crCss(){if($("gn-cr-css"))return;const s=document.createElement("style");s.id="gn-cr-css";s.textContent=`
#gncr{position:fixed;inset:0;z-index:2147482500;background:#FFD93D;color:#141414;font-family:Nunito,system-ui,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none}
#gncr .crl{position:absolute;display:flex;align-items:center;font:900 var(--ls,34px)/1 Unbounded,"Archivo Black",sans-serif;letter-spacing:-.04em;color:#141414}
#gncr .crl span{display:inline-block}#gncr .crl .eye{width:.78em;height:.78em;border-radius:50%;background:#FFE600;box-shadow:0 0 0 .07em #141414;margin:0 .03em;position:relative}
#gncr .crl .eye:after{content:"";position:absolute;left:34%;top:30%;width:34%;height:34%;border-radius:50%;background:#141414}
#gncr .crt{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:5vmin}
#gncr .crt.on{display:flex}
#gncr .crt .crl{position:static;--ls:min(17vw,16vh,92px);animation:crIn .6s cubic-bezier(.3,1.6,.5,1) both}
#gncr .crt h1{font:400 min(13vw,15vh,84px)/1 "Lilita One",sans-serif;margin:3vmin 0 0;color:#6B4EF0;text-shadow:0 .06em 0 #141414;animation:crIn .6s .15s cubic-bezier(.3,1.6,.5,1) both}
#gncr .crt p{font:900 min(4.2vw,4.6vh,22px)/1.1 Unbounded,sans-serif;margin:2.4vmin 0 0;letter-spacing:.02em;animation:crIn .6s .3s cubic-bezier(.3,1.6,.5,1) both}
#gncr .crt.o{background:#6B4EF0;color:#F4F1EA}#gncr .crt.o .crl{color:#F4F1EA}#gncr .crt.o .crl .eye{box-shadow:0 0 0 .07em #F4F1EA}#gncr .crt.o h1{color:#FFD93D;text-shadow:0 .06em 0 #141414}
#gncr .crs{position:absolute;inset:0;display:none}#gncr .crs.on{display:block}
#gncr .pan{position:absolute;background:#6B4EF0;color:#F4F1EA;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box}
#gncr .pan .st{font:900 min(3.4vw,3.2vh,16px)/1 Unbounded,sans-serif;letter-spacing:.28em;color:#FFD93D}
#gncr .pan .nm{font:400 80px/1 "Lilita One",sans-serif;white-space:nowrap;overflow:hidden;margin:1.4vmin 0;text-shadow:0 .05em 0 #141414;padding-bottom:.08em}
#gncr .pan .lv{align-self:flex-start;background:#FFD93D;color:#141414;border-radius:99px;padding:.5em 1.1em;font:900 min(4.4vw,4vh,20px)/1 Unbounded,sans-serif;box-shadow:0 .2em 0 #141414}
#gncr .pan .ct{position:absolute;font:900 11px Unbounded,sans-serif;opacity:.75;letter-spacing:.1em}
#gncr .card{position:absolute;background:#F4F1EA;border:4px solid #141414;border-radius:20px;box-shadow:7px 7px 0 #141414;overflow:hidden;box-sizing:border-box}
#gncr .card canvas,#gncr .card img{position:absolute;inset:0;width:100%;height:100%;display:block}
#gncr .card img{object-fit:contain;padding:8%;box-sizing:border-box}
#gncr .crs.pop .card{animation:crPop .5s cubic-bezier(.3,1.5,.5,1) both}
#gncr .crs.pop .pan{animation:crSlide .4s cubic-bezier(.3,1.2,.5,1) both}
#gncr .crs.pop .pan .nm,#gncr .crs.pop .pan .lv{animation:crIn .45s .12s cubic-bezier(.3,1.6,.5,1) both}
#gncr .wipe{position:absolute;top:0;bottom:0;left:-30%;width:30%;background:#141414;transform:skewX(-14deg);pointer-events:none;opacity:0}
#gncr .wipe.go{animation:crWipe .45s ease-in both}
#gncr .crb{position:absolute;z-index:5;border:0;border-radius:99px;background:#141414;color:#FFD93D;font:900 12px Unbounded,sans-serif;padding:11px 16px;min-height:44px;cursor:pointer}
@keyframes crIn{from{opacity:0;transform:translateY(5vh) scale(.5)}to{opacity:1;transform:none}}
@keyframes crSlide{from{transform:translateX(-30%)}to{transform:none}}
@keyframes crWipe{0%{left:-30%;opacity:1}100%{left:130%;opacity:1}}
@media (orientation:landscape){
 #gncr .pan{left:0;top:0;bottom:0;width:60%;clip-path:polygon(0 0,100% 0,84% 100%,0 100%);padding:0 18% 0 max(5vw,env(safe-area-inset-left))}
 #gncr .card{right:max(5vw,env(safe-area-inset-right));top:55%;height:min(74vh,60vw);width:min(34vw,68vh);margin-top:calc(min(74vh,60vw)/-2);transform:rotate(-5deg)}
 #gncr .crb.sk{right:auto!important;left:calc(max(10px,env(safe-area-inset-left)) + 86px)!important}
 #gncr .crs .crl{right:max(5vw,env(safe-area-inset-right));top:2.2vh;--ls:min(6vh,30px)}
 #gncr .pan .ct{left:max(5vw,env(safe-area-inset-left));bottom:3vh}
 @keyframes crPop{from{transform:translateX(60vw) rotate(25deg) scale(.6)}to{transform:rotate(-5deg)}}
}
@media (orientation:portrait){
 #gncr .pan{left:0;right:0;bottom:0;height:40%;clip-path:polygon(0 12%,100% 0,100% 100%,0 100%);padding:9vh max(7vw,env(safe-area-inset-right)) 3vh max(7vw,env(safe-area-inset-left))}
 #gncr .card{left:50%;top:max(7vh,env(safe-area-inset-top));height:50%;width:min(80vw,46vh);margin-left:calc(min(80vw,46vh)/-2);transform:rotate(-4deg)}
 #gncr .crs .crl{left:50%;top:1.2vh;transform:translateX(-50%);--ls:min(4.4vh,26px)}
 #gncr .pan .ct{right:7vw;bottom:2vh}
 @keyframes crPop{from{transform:translateY(-60vh) rotate(20deg) scale(.6)}to{transform:rotate(-4deg)}}
}`;document.head.appendChild(s)}
const crLogo=()=>`<div class="crl"><span>J</span><span>U</span><span>D</span><span class="eye"></span><span>S</span></div>`;
async function crFigure(ro){await load3D();await loadCast();let f=null;try{f=ro.ch===MYAV?AV3.buildAvatar(THREE,ro.look):CAST.figure(ro.ch)}catch(e){console.error(e)}return f}
/* frame the WHOLE head: its bounding sphere, centred, never cropped for any aspect ratio */
function crFit(f,cam,w,h){f.updateMatrixWorld(true);const ud=f.userData||{},hd=(ud.P&&ud.P.head)||ud.head;let box=new THREE.Box3();
  if(hd)box.setFromObject(hd);if(!hd||box.isEmpty()||!isFinite(box.min.y)){box.setFromObject(f);const hh=box.max.y-box.min.y;box.min.y=box.max.y-hh*.42}
  const sz=box.getSize(new THREE.Vector3()),ct=box.getCenter(new THREE.Vector3()),vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*(w/h)),M=1.1,rx=(Math.max(sz.x,.05)*.5+Math.max(sz.z,.05)*.22)*M,ry=Math.max(sz.y,.05)*.5*M,d=Math.max(ry/Math.tan(vf/2),rx/Math.tan(hf/2))+sz.z*.5;
  cam.aspect=w/h;cam.near=Math.max(.01,d*.05);cam.far=d*20+50;cam.position.set(ct.x,ct.y,ct.z+d);cam.lookAt(ct);cam.updateProjectionMatrix()}
function crTune(cs,total){let ctx;try{ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
  try{ctx.resume&&ctx.resume()}catch(e){}
  const mg=ctx.createGain();mg.gain.value=.5;mg.connect(ctx.destination);const off=(Date.now()-cs)/1000,T=total/1000,now=ctx.currentTime,bpm=108,st=60/bpm/4;
  const at=s=>now+Math.max(0,s-off),ok=(s,l)=>s+l>off&&s<T;
  const tone=(s,l,f,type,v,fl)=>{if(!ok(s,l))return;const o=ctx.createOscillator(),g=ctx.createGain(),t0=at(s),t1=t0+l;o.type=type;o.frequency.value=f;let n=o;
    if(fl){const q=ctx.createBiquadFilter();q.type="lowpass";q.frequency.setValueAtTime(fl,t0);q.frequency.exponentialRampToValueAtTime(Math.max(120,fl*.3),t1);o.connect(q);n=q}
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t1);n.connect(g);g.connect(mg);o.start(t0);o.stop(t1+.05)};
  const noi=(s,l,v,hp)=>{if(!ok(s,l))return;const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*l),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const src=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createBiquadFilter(),t0=at(s);src.buffer=b;q.type="highpass";q.frequency.value=hp;g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+l);src.connect(q);q.connect(g);g.connect(mg);src.start(t0)};
  const kick=s=>{if(!ok(s,.2))return;const o=ctx.createOscillator(),g=ctx.createGain(),t0=at(s);o.frequency.setValueAtTime(150,t0);o.frequency.exponentialRampToValueAtTime(45,t0+.14);g.gain.setValueAtTime(.9,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.2);o.connect(g);g.connect(mg);o.start(t0);o.stop(t0+.22)};
  const E=82.41,G2=98,A=110,B=123.47,D=146.83,Fs=92.5;
  const bassA=[E,0,0,E,0,G2,0,E,0,0,A,0,B,0,A,G2],bassB=[A,0,0,A,0,B,0,A,0,0,D,0,B,0,G2,Fs];
  const bars=Math.ceil(T/(st*16))+1;
  for(let b=0;b<bars;b++){const s0=b*st*16,bs=(b%4<2?bassA:bassB);
    for(let i=0;i<16;i++){const s=s0+i*st;if(s>T-1.2)continue;
      if(bs[i])tone(s,st*1.9,bs[i],"sawtooth",.34,900);
      if(i===0||i===6||i===10)kick(s);if(i===4||i===12)noi(s,.14,.5,1500);if(i%2===0)noi(s,i===14?.12:.04,.16,7000)}
    if(b>=1){const m=b%2?[[659,0,2],[784,2,2],[880,4,3],[988,8,2],[880,10,2],[784,12,4]]:[[659,0,2],[659,2,2],[784,4,2],[880,6,2],[988,8,4],[1175,12,4]];
      m.forEach(([f,p,l])=>{const s=s0+p*st,len=l*st*.95;if(s>T-1.2||!ok(s,len))return;const o=ctx.createOscillator(),lf=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain(),t0=at(s);o.type="sine";o.frequency.value=f;lf.frequency.value=6;lg.gain.value=f*.012;lf.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.2,t0+.04);g.gain.setValueAtTime(.2,t0+len*.7);g.gain.linearRampToValueAtTime(0,t0+len);o.connect(g);g.connect(mg);o.start(t0);lf.start(t0);o.stop(t0+len+.05);lf.stop(t0+len+.05)})}}
  const sx=T-1.1;[E*2,E*3,E*4,E*6].forEach(f=>tone(sx,1,f,"square",.12,2500));kick(sx);noi(sx,.3,.4,2000);
  mg.gain.setValueAtTime(.5,now+Math.max(0,T-.35-off));mg.gain.linearRampToValueAtTime(0,now+Math.max(.05,T-off));
  return{ctx,mg}}
function creditsStart(){const st=stNow();if(!G||!st||st.ph!=="credits")return;if(CR&&CR.gid===st.gid)return;creditsStop();crCss();
  const n=st.roster.length,tm=crTimes(n),o=document.createElement("div");o.id="gncr";
  o.innerHTML=`<div class="crt on" data-t="i">${crLogo()}<h1>GAME NIGHT</h1><p>Tonight, live from the studio!</p></div><div class="crs"><div class="pan"><div class="st">STARRING</div><div class="nm"></div><div class="lv"></div><div class="ct"></div></div><div class="card"></div>${crLogo()}</div><div class="crt o" data-t="o">${crLogo()}<h1>LET'S PLAY!</h1><p>${n} players. Seven events. One champion.</p></div><div class="wipe"></div><button class="crb" data-gn="leave" type="button" style="left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom))">Leave</button>${G.host?`<button class="crb sk" data-gn="skipcr" type="button" style="right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom))">Skip credits</button>`:""}`;
  o.querySelectorAll(".crt:not(.on)").forEach(e=>e.classList.remove("on"));o.querySelector('[data-t="o"]').classList.remove("on");
  document.body.appendChild(o);
  CR={gid:st.gid,cs:st.cs,tm,n,o,shot:-2,raf:0,r:null,cur:null,figs:{},sc:null,cam:null,dead:false,tune:crTune(st.cs,tm.total)};
  crLoop();crPrep(st).catch(e=>console.error("credits",e))}
async function crPrep(st){await load3D();await loadCast();if(!CR||CR.dead)return;const card=CR.o.querySelector(".card"),r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));card.appendChild(r.domElement);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xd9cfa8,2.3));const dl=new THREE.DirectionalLight(0xffffff,1.7);dl.position.set(2,4,6);sc.add(dl);
  CR.r=r;CR.sc=sc;CR.cam=new THREE.PerspectiveCamera(30,1,.1,100);CR.shot=-2;
  for(const ro of st.roster){if(!CR||CR.dead)return;const f=await crFigure(ro).catch(()=>null);if(CR)CR.figs[ro.p]=f;await new Promise(z=>setTimeout(z,0))}}
function crShow(i,st){const sc=CR.o.querySelector(".crs"),pan=sc.querySelector(".pan"),ro=st.roster[i];if(!ro)return;
  const nm=pan.querySelector(".nm");nm.textContent=ro.nm;pan.querySelector(".lv").textContent="LV "+(ro.lv||1);pan.querySelector(".ct").textContent=(i+1)+" / "+CR.n;
  sc.classList.remove("pop");void sc.offsetWidth;sc.classList.add("pop");const wp=CR.o.querySelector(".wipe");wp.classList.remove("go");void wp.offsetWidth;wp.classList.add("go");
  let px=Math.min(innerWidth*.14,innerHeight*.2,96);nm.style.fontSize=px+"px";const tries=40;let k=0;while(nm.scrollWidth>nm.clientWidth+1&&px>16&&k++<tries){px-=3;nm.style.fontSize=px+"px"}
  CR.cur=ro.p;CR.curRo=ro;CR.imgOnly=null;crFrame()}
function crFrame(){if(!CR||!CR.r||!CR.cur)return;const card=CR.o.querySelector(".card"),w=card.clientWidth,h=card.clientHeight;if(!w||!h)return;
  const old=CR.sc.children.filter(c=>c.userData&&c.userData.crfig);old.forEach(c=>CR.sc.remove(c));
  let f=CR.figs[CR.cur];const im=card.querySelector("img");if(im)im.remove();
  if(!f){/* the 3D figure is not ready yet: show the 2D face for now (full portrait, never cropped) */
    if(!CR.curRo._tried){CR.curRo._tried=1}try{const h=CAST&&CAST.faceImg&&CR.curRo.ch!==MYAV?CAST.faceImg(CR.curRo.ch,"crf"):"";if(h)card.insertAdjacentHTML("beforeend",h)}catch(e){}
    CR.r.domElement.style.visibility=card.querySelector("img")?"hidden":"visible";CR.fig=null;return}
  CR.r.domElement.style.visibility="visible";f.userData.crfig=1;f.rotation.set(0,0,0);if(f.parent&&f.parent!==CR.sc)f.parent.remove(f);CR.sc.add(f);
  CR.r.setSize(w,h,false);crFit(f,CR.cam,w,h);CR.fig=f;CR.fw=w;CR.fh=h}
function crLoop(){if(!CR||CR.dead)return;CR.raf=requestAnimationFrame(crLoop);const st=stNow();if(!st||st.ph!=="credits")return;
  const t=Date.now()-CR.cs,tm=CR.tm,o=CR.o,ti=o.querySelector('[data-t="i"]'),to=o.querySelector('[data-t="o"]'),sc=o.querySelector(".crs");
  let idx=t<tm.intro?-1:t>=tm.intro+tm.sh*CR.n?CR.n:Math.floor((t-tm.intro)/tm.sh);
  if(idx!==CR.shot){CR.shot=idx;ti.classList.toggle("on",idx===-1);to.classList.toggle("on",idx===CR.n);sc.classList.toggle("on",idx>=0&&idx<CR.n);if(idx>=0&&idx<CR.n)crShow(idx,st)}
  if(idx>=0&&idx<CR.n&&CR.r){const card=o.querySelector(".card"),w=card.clientWidth,h=card.clientHeight;
    if(CR.cur!==st.roster[idx].p||(CR.figs[CR.cur]&&CR.fig!==CR.figs[CR.cur])||w!==CR.fw||h!==CR.fh)crFrame();
    if(CR.fig){const tt=performance.now()/1000;CR.fig.rotation.y=Math.sin(tt*1.7)*.22;try{CAST.animFig(CR.fig,tt,0,0)}catch(e){}CR.r.render(CR.sc,CR.cam)}}}
function creditsStop(){if(!CR)return;CR.dead=true;cancelAnimationFrame(CR.raf);if(CR.tune){const{ctx,mg}=CR.tune;try{mg.gain.cancelScheduledValues(ctx.currentTime);mg.gain.setValueAtTime(mg.gain.value,ctx.currentTime);mg.gain.linearRampToValueAtTime(0,ctx.currentTime+.25);setTimeout(()=>{try{ctx.close()}catch(e){}},400)}catch(e){}}
  try{CR.r&&CR.r.dispose()}catch(e){}CR.o.remove();CR=null}

/* ---------------- 3D studio ---------------- */
let S3=null;
function studioStart(){if(!G)return;let o=$("gnst");if(!o){o=document.createElement("div");o.id="gnst";o.innerHTML=`<div class="gnbar"><b>GAME NIGHT</b><span id="gn-code"></span><button data-gn="leave" type="button">Leave</button></div><div id="gn-watch"></div><div id="gn-pan"></div><div class="gnban" id="gn-ban"><small></small><b>Loading the studio…</b></div>`;document.body.appendChild(o)}
  o.style.display="block";G.studio=true;$("gn-code").textContent="Code "+G.code.toUpperCase();studioUi(true);
  build3D().catch(e=>console.error("studio",e))}
function studioStop(remove){if(G)G.studio=false;const o=$("gnst");if(S3){cancelAnimationFrame(S3.raf);S3.raf=0}if(o){if(remove){o.remove();if(S3){try{S3.r.dispose()}catch(e){}S3=null}}else o.style.display="none"}}
async function build3D(){await load3D();await loadCast();if(!G||!G.studio)return;const st=stNow();if(!st)return;
  const sig=st.gid+":"+st.roster.map(r=>r.p+r.ch).join(",");
  if(S3&&S3.sig===sig){if(!S3.raf)loop();return}
  if(S3){cancelAnimationFrame(S3.raf);try{S3.r.dispose()}catch(e){}S3.r.domElement.remove()}
  const o=$("gnst"),r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));o.insertBefore(r.domElement,o.firstChild);
  const sc=new THREE.Scene();sc.background=new THREE.Color("#FFD93D");
  const cam=new THREE.PerspectiveCamera(42,1,.1,200);
  sc.add(new THREE.HemisphereLight(0xffffff,0xd9cfa8,2.2));const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(3,9,8);sc.add(dl);
  const mat=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)});
  const N=st.roster.length,W=Math.max(9.5,N*1.75+2);
  // set: wall, floor, black stripe, bulbs
  const bmat=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c)});const wall=new THREE.Mesh(new THREE.PlaneGeometry(W*3,20),bmat("#FFD93D"));wall.position.set(0,10,-7);sc.add(wall);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(W*3,40),bmat("#F4F1EA"));floor.rotation.x=-Math.PI/2;floor.position.z=10;sc.add(floor);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1,48),bmat("#E7E1D4"));rug.rotation.x=-Math.PI/2;rug.scale.set(W*.55,3.2,1);rug.position.set(0,.01,-.6);sc.add(rug);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(W*3,.25,.25),bmat("#141414"));stripe.position.set(0,.12,-6.9);sc.add(stripe);
  const bulbs=[];for(let i=0;i<14;i++){const x=(i-6.5)*W/13.5;const b=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),new THREE.MeshBasicMaterial({color:0xffffff}));b.position.set(x,8.05,-6.8);sc.add(b);bulbs.push(b);const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.05,6,16),mat("#141414"));ring.position.copy(b.position);sc.add(ring)}
  // big screen
  const sw=9.6,sh=4.56,frame=new THREE.Mesh(new THREE.BoxGeometry(sw+.4,sh+.4,.3),mat("#141414"));frame.position.set(0,5.05,-6.3);sc.add(frame);
  const scv=document.createElement("canvas");scv.width=1024;scv.height=486;const stx=new THREE.CanvasTexture(scv);stx.colorSpace=THREE.SRGBColorSpace;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),new THREE.MeshBasicMaterial({map:stx}));scr.position.set(0,5.05,-6.13);sc.add(scr);
  // podiums
  const pods=st.roster.map((ro,ix)=>{const t=N>1?ix/(N-1):.5,x=(ix-(N-1)/2)*1.75,z=.2-Math.sin(Math.PI*t)*1.0;
    const g=new THREE.Group();g.position.set(x,0,z);sc.add(g);
    const body=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.1,1),mat("#6B4EF0"));body.position.y=.55;g.add(body);
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.5,.14,1.05),mat("#141414"));base.position.y=.07;g.add(base);
    const lc=document.createElement("canvas");lc.width=256;lc.height=180;const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.914),new THREE.MeshBasicMaterial({map:lt,transparent:true}));lab.position.set(0,.6,.505);g.add(lab);
    let fig=null;try{fig=ro.ch===MYAV?AV3.buildAvatar(THREE,ro.look):CAST.figure(ro.ch)}catch(e){console.error(e)}
    if(!fig){fig=new THREE.Mesh(new THREE.CapsuleGeometry(.35,.7,6,12),mat(ro.c))}
    if(ro.ch===MYAV){fig.scale.setScalar(.9);fig.position.y=1.1}else{const box=new THREE.Box3().setFromObject(fig),hgt=Math.max(.2,box.max.y-box.min.y),k=1.55/hgt;fig.scale.multiplyScalar(k);fig.position.y=1.1-box.min.y*k}
    const holder=new THREE.Group();holder.position.y=0;holder.add(fig);g.add(holder);
    return{p:ro.p,g,fig,holder,lc,lt,ph:ix*.7,ro,sig:""}});
  S3={r,sc,cam,scv,stx,pods,bulbs,sig,raf:0,W,t0:performance.now(),screenSig:""};
  const fit=()=>{if(!S3)return;const w=o.clientWidth||innerWidth,h=o.clientHeight||innerHeight;r.setSize(w,h,false);cam.aspect=w/h;
    const vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*cam.aspect),needW=W*.5+.6,dW=needW/Math.tan(hf/2),dH=4.6/Math.tan(vf/2);const d=Math.max(dW,dH,8);
    cam.position.set(0,3.4+d*.06,d-.5);cam.lookAt(0,3.5,-3);cam.updateProjectionMatrix()};
  S3.fit=fit;fit();if(!S3.rs){S3.rs=1;addEventListener("resize",()=>S3&&S3.fit&&S3.fit())}
  drawScreen(true);loop()}
function loop(){if(!S3)return;cancelAnimationFrame(S3.raf);const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f=()=>{if(!S3||!G||!G.studio){if(S3)S3.raf=0;return}S3.raf=requestAnimationFrame(f);const t=(performance.now()-S3.t0)/1000;const st=stNow();
    const champ=st&&st.ph==="cer"?st.top[0]:null,fin=st&&st.fin&&st.i>=7?st.fin:null;
    S3.pods.forEach(P=>{if(!rm){try{CAST.animFig(P.fig,t,0,P.ph)}catch(e){}P.holder.position.y=P.p===champ?Math.abs(Math.sin(t*5))*.5:0;P.holder.rotation.y=P.p===champ?t*2:0}
      const out=fin&&!fin.includes(P.p);P.g.position.y=out?-.05:0});
    if(!rm)S3.bulbs.forEach((b,i)=>b.material.color.set(((i+Math.floor(t*2))%2)?0xffffff:0xFFE680));
    S3.r.render(S3.sc,S3.cam)};S3.raf=requestAnimationFrame(f)}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawScreen(force){if(!S3)return;const st=stNow();if(!st)return;const rows=standings(),fin=st.fin||[];
  const sig=JSON.stringify([st.ph,st.i,st.board,st.wins,fin,st.top]);if(!force&&sig===S3.screenSig)return;S3.screenSig=sig;
  const c=S3.scv.getContext("2d"),W=S3.scv.width,H=S3.scv.height;c.fillStyle="#F4F1EA";c.fillRect(0,0,W,H);
  const F=(s,w,f)=>`${w||900} ${s}px ${f||"Nunito, sans-serif"}`;
  if(st.ph==="cer"){const ch=st.roster.find(r=>r.p===st.top[0]);c.fillStyle="#6B4EF0";c.font=F(44,900,"Unbounded, sans-serif");c.textAlign="center";c.fillText("CHAMPION",W/2,120);c.fillStyle="#141414";c.font=F(110,400,"'Lilita One', sans-serif");c.fillText(ch?ch.nm:"",W/2,260);
    c.font=F(36,800);c.fillStyle="#6d6656";const two=st.roster.find(r=>r.p===st.top[1]),thr=st.roster.find(r=>r.p===st.top[2]);c.fillText(`2nd ${two?two.nm:""}${thr?"   ·   3rd "+thr.nm:""}`,W/2,360);S3.stx.needsUpdate=true;return}
  if(st.i>=7&&fin.length===2&&st.ph!=="results"||st.ph==="finale"){const a=st.roster.find(r=>r.p===fin[0]),b=st.roster.find(r=>r.p===fin[1]),w=st.wins||{};
    c.textAlign="center";c.fillStyle="#6B4EF0";c.font=F(44,900,"Unbounded, sans-serif");c.fillText("THE FINALE",W/2,80);c.fillStyle="#141414";c.font=F(72,400,"'Lilita One', sans-serif");
    c.fillText(a?a.nm:"",W*.25,210);c.fillText(b?b.nm:"",W*.75,210);c.font=F(120,400,"'Lilita One', sans-serif");c.fillStyle="#6B4EF0";c.fillText(`${w[fin[0]]||0} - ${w[fin[1]]||0}`,W/2,360);
    c.font=F(24,800);c.fillStyle="#6d6656";c.fillText("Run, then Kart · 1 point per win · 1-1: higher board place wins",W/2,450);S3.stx.needsUpdate=true;return}
  c.textAlign="left";c.fillStyle="#6B4EF0";c.font=F(30,900,"Unbounded, sans-serif");c.fillText("TONIGHT",28,44);c.fillText("SCORES",600,44);
  const cur=st.i;
  EVENTS.concat([{n:"FINALE · top 2",sub:"Run + Kart"}]).forEach((e,ix)=>{const y=58+ix*52,done=ix<cur||(ix===cur&&st.ph==="results");
    if(ix===cur&&!done){c.fillStyle="#6B4EF0";rr(c,18,y,560,48,12);c.fill()}
    c.fillStyle=ix===cur&&!done?"#fff":done?"#6d6656":"#141414";c.font=F(30,900);c.fillText(e.n.length>19?e.n.slice(0,18)+"…":e.n,30,y+34);c.textAlign="right";c.font=F(22,800);c.fillText(done?"done":e.sub,566,y+33);c.textAlign="left"});
  rows.slice(0,8).forEach((r,ix)=>{const y=58+ix*52;c.fillStyle="#6d6656";c.font=F(28,900);c.fillText(String(ix+1),600,y+34);c.fillStyle=r.c;c.beginPath();c.arc(644,y+24,11,0,7);c.fill();
    c.fillStyle="#141414";c.font=F(32,900);c.fillText(r.nm.slice(0,11),664,y+35);c.textAlign="right";c.fillStyle="#6B4EF0";c.fillText(String(r.pts),1000,y+35);c.textAlign="left"});
  if(rows.length>8){c.fillStyle="#6d6656";c.font=F(22,800);c.fillText(`+${rows.length-8} more on stage`,600,476)}
  S3.stx.needsUpdate=true}
function drawLabels(){if(!S3)return;const st=stNow();if(!st)return;const b=st.board||{},fin=st.fin&&st.i>=7?st.fin:null,w=st.wins||{};
  S3.pods.forEach(P=>{const out=fin&&!fin.includes(P.p),gone=!byPeer(P.p),txt=fin&&!out?`${w[P.p]||0} WIN${(w[P.p]||0)===1?"":"S"}`:String(b[P.p]||0),sig=[txt,out,gone].join();if(sig===P.sig)return;P.sig=sig;
    const c=P.lc.getContext("2d");c.clearRect(0,0,256,180);c.fillStyle=out?"#8d84b5":"#6B4EF0";c.fillRect(0,0,256,180);
    c.fillStyle="#fff";c.textAlign="center";c.font="900 34px Nunito, sans-serif";c.fillText(P.ro.nm.slice(0,11),128,52);
    c.fillStyle=out?"#E7E1D4":"#FFD93D";c.font=(fin&&!out?"400 54px ":"400 76px ")+"'Lilita One', sans-serif";c.fillText(out?"OUT":txt,128,138);
    if(gone){c.fillStyle="#141414";c.font="900 22px Nunito, sans-serif";c.fillText("LEFT",128,172)}P.lt.needsUpdate=true})}
function studioUi(force){if(!G||!G.studio)return;const st=stNow();if(!st)return;const now=Date.now(),k=myPeer();
  if(S3&&S3.sig!==st.gid+":"+st.roster.map(r=>r.p+r.ch).join(","))build3D();
  drawScreen(force);drawLabels();
  const ban=$("gn-ban"),pan=$("gn-pan"),wt=$("gn-watch");if(!ban)return;
  const secs=Math.max(0,Math.ceil(((st.e||0)-now)/1000)),nm=p=>{const r=st.roster.find(x=>x.p===p);return r?esc(r.nm):"?"};
  let sm="",bg="",ph="";
  if(st.ph==="studio"){const E=evAt(st.i);sm=st.i>=7?"FINALE":`EVENT ${st.i+1} OF 7`;bg=`Next up: ${esc(E.n)} in ${secs}`;}
  else if(st.ph==="finale"){sm="THE FINALE";bg=`${nm(st.fin[0])} vs ${nm(st.fin[1])}`;ph=`<h2>Only the top 2 play on!</h2><p style="text-align:center;font-weight:800;margin:0">Everyone else stays on stage and watches. First up: Final Apocalypse Run, then 1 Yalla Kart track. A tie at 1-1 goes to the higher board place.</p>`}
  else if(st.ph==="event"){const E=evAt(st.i),inIt=st.ev&&st.ev.pl.includes(k),done=st.ev&&(G.res[st.ev.key]||[]).length>=st.ev.need;sm=E.n.toUpperCase();
    bg=inIt?(done?"Waiting for the others to finish…":"Get ready…"):`${esc(E.n)} is on. Watching from the stage`;
    if(st.ev){const fin=st.ev.pl.filter(p=>{const r=repOf(p,st.ev.key);return r&&r.length>=st.ev.need}).length;sm+=` · ${fin}/${st.ev.pl.length} done`}}
  else if(st.ph==="results"&&st.last){const E=evAt(st.last.i);sm="RESULTS";bg=esc(E.n);
    ph=`<h2>${esc(E.n)}</h2>${st.last.rows.map(r=>{const ro=st.roster.find(x=>x.p===r.p);return `<div class="gnr"><b style="width:44px">${r.place?ord(r.place):"–"}</b><i style="background:${ro?ro.c:"#999"}"></i><span>${ro?esc(ro.nm):"?"}${r.p===k?" (you)":""}</span><em>${st.last.i<7?"+"+r.pts:r.pts?"WIN":""}</em></div>`}).join("")}`}
  else if(st.ph==="cer"){const tp=st.top.map(p=>st.roster.find(r=>r.p===p));sm="CHAMPION";bg=tp[0]?esc(tp[0].nm)+" wins Game Night!":"";
    const col=(r,h,n)=>r?`<div>${face(r.ch,"x")}<b>${esc(r.nm)}</b><div class="gnst2" style="height:${h}px">${n}</div></div>`:"<div></div>";
    ph=`<h2>Game Night champions</h2><div class="gnpod">${col(tp[1],70,2)}${col(tp[0],100,1)}${col(tp[2],50,3)}</div><p style="text-align:center;font-weight:800;margin:6px 0">Coins: 1st 300 · 2nd 200 · 3rd 150 · everyone else 75</p><button class="gn-btn" data-gn="leave">Finish</button>`}
  ban.innerHTML=`<small>${sm}</small><b>${bg}</b>`;
  if(pan.dataset.h!==ph){pan.dataset.h=ph;pan.innerHTML=ph?`<div class="gnpan">${ph}</div>`:""}
  const out=st.fin&&st.i>=7&&!st.fin.includes(k)&&st.ph!=="cer";wt.innerHTML=out?`<div class="gnwatch">You're out, but stay and watch the finale!</div>`:""}
export const _test={creditsStart,creditsStop,crTimes,get CR(){return CR},get G(){return G},get S3(){return S3},stNow,standings,EVENTS,FINALE};
