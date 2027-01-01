/* JUDOS GUARD. Runs before everything else and looks after the page itself:
   1 the page never zooms or slides behind a game (on iPhone that moved the buttons away from where they were drawn, until the phone was turned)
   2 errors are written down, so a problem on somebody's phone can be read later
   3 if the phone closes the page by itself, Judos knows where you were
   4 a small screen with numbers for the developer: open judos with #diag */
(function(){
const W=window,D=document,root=D.documentElement,ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}},ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){return null}},json=s=>{try{return JSON.parse(s)}catch(e){return null}};

/* ---------- 0. who is playing: the Judos login (login.html, judosjoin.js) ----------
   judos-login   the name this phone is logged in with
   judos-who     changes at every login and logout, so a page that was open before can not save the old player over the new one
   judos-asked   the first question (I play Judos / I'm new) was answered here
   judos-linked  the question for a room link was answered here */
const WHO=ls("judos-who")||"";let leaving=false;
W.JSTALE=()=>leaving||(ls("judos-who")||"")!==WHO;
const stillMe=()=>{if(!leaving&&W.JSTALE()){leaving=true;location.reload()}};W.addEventListener("storage",e=>{if(e.key==="judos-who")stillMe()});W.addEventListener("pageshow",e=>{if(e.persisted)stillMe()});
/* the player this phone already has, or null. Waits for the phone's own storage first: asking for a guest too early would log the player out */
W.JUSER=async auth=>{if(auth.currentUser)return auth.currentUser;if(!auth.onAuthStateChanged)return null;const late={},u=await Promise.race([new Promise(r=>{let off=null,done=false;off=auth.onAuthStateChanged(x=>{if(done)return;done=true;r(x||null);setTimeout(()=>off&&off(),0)},()=>r(null))}),new Promise(r=>setTimeout(()=>r(late),9000))]);
  if(u===late){if(ls("judos-login"))throw new Error("Judos could not read your login. Close it and open it again.");return null}
  if(ls("judos-login")&&(!u||u.isAnonymous)){ls("judos-login",null);ls("judos-asked-save",null)}return u};
(()=>{try{localStorage.setItem("judos-t","1");localStorage.removeItem("judos-t")}catch(e){return}
  const q=new URLSearchParams(location.search),pg=location.pathname.split("/").pop(),main=!pg||pg==="index.html",app=navigator.standalone===true||(W.matchMedia&&matchMedia("(display-mode: standalone)").matches);
  if(ls("judos-login")||ss("judos-live"))return;
  const link=!q.has("tv")&&(/^#(bouta|kart|ensan|feud|ouwad|floor|sports|inside|oddone|wedding|golf|nightguard|shou|brain|draw|meme|duel|race|party|gn)=[a-z0-9]{4}$/i.test(location.hash)||(!main&&/^[a-z0-9]{4}$/i.test(q.get("room")||"")));
  const go=to=>{leaving=true;location.replace("login.html"+(to?"?to="+encodeURIComponent(to):""))};
  if(link){if(!app&&!ls("judos-linked"))go((main?"":pg)+location.search+location.hash)}
  else if(main&&!location.search&&location.hash.length<2&&!ls("judos-asked")&&!ls("reelduel-profile"))go("")})();

/* ---------- 1. the page stays still under a game ---------- */
const GAMES=["avs","yk","bc","ehs","ff","rkw","ya","ow","tflr","spx","ij","ooo","wcx","ggw","ng","gnlive","yk-load","jrot"];
const st=D.createElement("style");st.textContent="html{touch-action:manipulation;-webkit-text-size-adjust:100%}html.jgame,html.jgame body{overflow:hidden!important;overscroll-behavior:none;touch-action:pan-x pan-y}html.jgame body{position:fixed;left:0;right:0;width:100%}";(D.head||root).appendChild(st);
let locked=false,keepY=0;
const where=()=>{for(const id of GAMES){const e=D.getElementById(id);if(e&&e.parentNode===D.body&&id!=="yk-load"&&id!=="jrot")return id}return D.querySelector("body>.gi")?"intro":"home"};
function unzoom(){const v=W.visualViewport;if(!v||!(v.scale>1.02))return;const m=D.querySelector("meta[name=viewport]");if(!m)return;const was=m.getAttribute("content");if(/maximum-scale/.test(was))return;m.setAttribute("content",was+", maximum-scale=1");setTimeout(()=>m.setAttribute("content",was),350)}
function lock(){const on=GAMES.some(id=>{const e=D.getElementById(id);return e&&e.parentNode===D.body});if(on===locked)return;locked=on;
  if(on){keepY=W.scrollY||0;root.classList.add("jgame");D.body.style.top=-keepY+"px";unzoom()}
  else{root.classList.remove("jgame");D.body.style.top="";W.scrollTo(0,keepY)}
  mark()}
const settle=()=>{if(!locked)return;if(W.scrollX||W.scrollY)W.scrollTo(0,0);unzoom()};
D.addEventListener("DOMContentLoaded",()=>{new MutationObserver(lock).observe(D.body,{childList:true});lock()});
/* two fingers belong to the game. On the normal pages people may still zoom to read */
for(const e of["gesturestart","gesturechange"])D.addEventListener(e,q=>{if(locked)q.preventDefault()},{passive:false});
/* the keyboard pushes the page up and iPhone often forgets to put it back */
D.addEventListener("focusout",()=>{setTimeout(()=>{const a=D.activeElement;if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))settle()},120)});
W.addEventListener("orientationchange",()=>{for(const t of[60,400,1000])setTimeout(settle,t)});

/* ---------- 2. errors ---------- */
const LOG=json(ls("judos-log"))||[];let lastMsg="",same=0;
function note(kind,msg){msg=String(msg||"").slice(0,300);if(msg===lastMsg){if(++same>3)return}else{lastMsg=msg;same=0}LOG.push([Date.now(),kind,where(),msg]);while(LOG.length>40)LOG.shift();ls("judos-log",JSON.stringify(LOG));if(kind==="error"||kind==="promise"||kind==="game")try{W.JGUARD&&W.JGUARD.send&&W.JGUARD.send(kind,msg)}catch(e){}}
W.addEventListener("error",e=>{if(e.target&&e.target!==W&&e.target.tagName){note("file",e.target.src||e.target.href||e.target.tagName);return}note("error",(e.message||"")+" @"+String(e.filename||"").split("/").pop()+":"+(e.lineno||0)+" "+String(e.error&&e.error.stack||"").split("\n").slice(1,3).join(" "))},true);
W.addEventListener("unhandledrejection",e=>{const r=e.reason;note("promise",r&&(r.stack||r.message)||r)});

/* ---------- 3. was the page closed by the phone? ---------- */
const before=json(ss("judos-live")),died=!!(before&&!before.bye&&Date.now()-before.t<15*60000);
let falls=(json(ss("judos-falls"))||[]).filter(t=>Date.now()-t<4*60000);if(died){falls.push(Date.now());ss("judos-falls",JSON.stringify(falls));note("closed","the phone closed the page in "+before.w+" after "+Math.round((before.t-before.s)/1000)+" s")}
const born=Date.now(),mark=bye=>ss("judos-live",JSON.stringify({w:where(),t:Date.now(),s:born,bye:bye===true?1:0}));mark();setInterval(()=>{if(!D.hidden)mark()},4000);
W.addEventListener("pagehide",()=>mark(true));W.addEventListener("pageshow",()=>mark());D.addEventListener("visibilitychange",()=>mark(D.hidden));
/* rooms: the last one I was in, so an accident does not cost the match */
const ROOM={race:"Apocalypse Run",duel:"your duel",kart:"Yalla Kart",bouta:"Bouta Charbouta",ensan:"Ensan Hayawan Shay2",feud:"Aayle aa Fared Mayle",ouwad:"Ouwad Khalfiye",floor:"The Floor",sports:"Judos Sports",inside:"Inside Job",oddone:"Odd One Out",shou:"Shou Alo?",wedding:"Wedding Crashers",golf:"Golf Gone Wild",nightguard:"The Night Guard",yaard:"Ya Ard Nsha2e",brain:"Mind Melt",draw:"Picass-Oh!",meme:"Memesis",jparty:"your party",gnight:"Game Night"},HASH={jparty:"party",gnight:"gn"};
const parse=n=>{const m=/^([a-z]+)-([a-z0-9]{4})$/i.exec(n||"");return m&&ROOM[m[1]]?{g:m[1],c:m[2].toLowerCase()}:null};
W.JGUARD={died,falls:falls.length,before,note,log:LOG,where,settle,
  joined(n){if(parse(n))ss("judos-room",JSON.stringify({n,t:Date.now()}))},left(n){const r=json(ss("judos-room"));if(r&&r.n===n)ss("judos-room",null)},
  /* the place in Judosville to go back to, or null */
  town(){const q=json(ss("judos-here"));return q&&Date.now()-q.t<15*60000?q:null},
  askRoom(){const r=json(ss("judos-room"));ss("judos-room",null);const q=r&&Date.now()-r.t<30*60000&&parse(r.n);if(!q||location.hash.length>1)return false;const b=D.createElement("div");b.id="jback";b.setAttribute("role","dialog");b.style.cssText="position:fixed;z-index:9990;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));margin:auto;max-width:420px;padding:14px 16px;border-radius:18px;background:#141414;color:#fff;font:800 15px Nunito,system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 0 rgba(0,0,0,.35)";
    b.innerHTML='<span style="flex:1">You were in '+ROOM[q.g]+", room "+q.c.toUpperCase()+'</span><button style="min-height:44px;padding:0 16px;border-radius:12px;background:#FFD93D;color:#141414;font-weight:900">Go back</button><button aria-label="Close" style="min-width:44px;min-height:44px;border-radius:12px;background:#333;color:#fff;font-weight:900">×</button>';
    const [go,no]=b.querySelectorAll("button");go.onclick=()=>{if(q.g==="yaard"){location.href="yaard.html?room="+q.c.toUpperCase();return}location.hash="#"+(HASH[q.g]||q.g)+"="+q.c;location.reload()};no.onclick=()=>b.remove();setTimeout(()=>b.remove(),25000);D.body.appendChild(b);return true}};

/* ---------- 5. a player is never left in front of a black screen ----------
   The picture can disappear on one phone while the others go on: the phone takes the graphics away (low memory, a call, a long pause), or a match could not be built.
   recover() brings that phone back into the same room by itself, with a lighter picture. After two tries it stops and says so, with buttons. */
const page=()=>location.pathname.split("/").pop(),home=()=>!page()||page()==="index.html";
function roomNow(){const r=json(ss("judos-room")),q=r&&Date.now()-r.t<4*3600000&&parse(r.n);return q||null}
function sheet(id,text,btns){let b=D.getElementById(id);if(b)b.remove();b=D.createElement("div");b.id=id;b.setAttribute("role","alertdialog");b.style.cssText="position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(20,20,20,.86);padding:20px;touch-action:manipulation";
  const c=D.createElement("div");c.style.cssText="max-width:360px;text-align:center;color:#fff;font:800 18px/1.35 Nunito,system-ui,sans-serif";const p=D.createElement("p");p.style.margin="0 0 14px";p.textContent=text;c.appendChild(p);
  for(const [t,f,main] of btns||[]){const x=D.createElement("button");x.textContent=t;x.style.cssText="display:block;width:100%;min-height:50px;margin:8px 0 0;border:0;border-radius:14px;font:900 17px Nunito,system-ui,sans-serif;color:"+(main?"#141414;background:#FFD93D":"#fff;background:#3a3a3a");x.onclick=f;c.appendChild(x)}
  b.appendChild(c);(D.body||root).appendChild(b);return b}
const again=()=>{const q=roomNow(),room=new URLSearchParams(location.search).get("room");ss("judos-live",JSON.stringify({w:where(),t:Date.now(),s:born,bye:1}));
  if(!home()){/* a page of its own. A room link opens the same room again */if(q&&!room){location.href=q.g==="yaard"?"yaard.html?room="+q.c.toUpperCase():"./#"+(HASH[q.g]||q.g)+"="+q.c;return}location.reload();return}
  if(q&&q.g==="yaard"){location.href="yaard.html?back=1&room="+q.c.toUpperCase();return}
  if(q){const g=HASH[q.g]||q.g;try{history.replaceState(null,"",location.pathname+location.search+"#"+g+"="+q.c)}catch(e){location.hash=g+"="+q.c}}location.reload()};
let going=false;
function recover(why,text){if(going)return;going=true;note("recover",why);send("recover",why);
  const l=(json(ss("judos-again"))||[]).filter(t=>Date.now()-t<5*60000),q=roomNow();try{ss("judos-lite","1")}catch(e){}
  const out=()=>{ss("judos-room",null);location.href="./"};
  if(l.length<2){l.push(Date.now());ss("judos-again",JSON.stringify(l));sheet("jpic",(text||"The picture was lost on this phone.")+(q?" Taking you back to room "+q.c.toUpperCase()+"…":" Starting again…"));setTimeout(again,1400)}
  else sheet("jpic","This phone keeps losing the picture. Close other apps and tabs, then try again. Your friends can go on playing.",[["Try again",()=>{ss("judos-again",null);again()},1],["Back to Judos",out]])}
/* the graphics of one game. Most phones give them back in a moment, and then the game simply goes on */
function picture(ren){const c=ren.domElement;if(!c||!c.addEventListener)return;let t=0,lost=false,n=0;const live=()=>c.isConnected&&c.clientWidth>120&&c.clientHeight>90;
  c.addEventListener("webglcontextlost",e=>{if(ren.jgone)return;e.preventDefault();if(!live())return;lost=true;n=0;note("picture","graphics lost");send("picture","graphics lost");clearInterval(t);
    t=setInterval(()=>{if(!lost||ren.jgone||!c.isConnected){clearInterval(t);const s=D.getElementById("jwait");if(s)s.remove();return}/* a phone in a pocket has time */if(D.hidden)return;n++;if(n===2)sheet("jwait","Getting the picture back…");if(n>=10){clearInterval(t);const s=D.getElementById("jwait");if(s)s.remove();recover("graphics did not come back")}},500)});
  c.addEventListener("webglcontextrestored",()=>{lost=false;clearInterval(t);const s=D.getElementById("jwait");if(s)s.remove();note("picture","graphics back")})}

/* ---------- 6. problems reach the developer without anybody describing them ----------
   Only the game, the room, what went wrong and what kind of phone it is. No names. Read it at judos/#log */
let sent=0;const lately={};const phone=()=>{const u=navigator.userAgent,o=/iPhone|iPad/.exec(u)||/Android [\d.]+/.exec(u)||/Windows|Mac OS X|Linux/.exec(u),v=/OS (\d+_\d+)/.exec(u),b=/CriOS|FxiOS|EdgiOS|SamsungBrowser|Edg|Chrome|Firefox|Safari/.exec(u);return(o?o[0]:"?")+(v?" "+v[1].replace("_","."):"")+" "+(b?b[0]:"")+" "+innerWidth+"x"+innerHeight+"@"+devicePixelRatio+" "+(navigator.deviceMemory||"?")+"GB"};
function send(kind,msg){const k=kind+String(msg).slice(0,60);if(sent>=25||lately[k]&&Date.now()-lately[k]<60000)return;lately[k]=Date.now();sent++;
  try{const F=W.firebase,u=F&&F.apps&&F.apps.length&&F.auth().currentUser;if(!u)return;const q=roomNow(),id="e"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    F.database().ref("rooms/log-"+new Date().toISOString().slice(0,10)+"/"+id).set({by:u.uid,p:JSON.stringify({k:kind,m:String(msg||"").slice(0,300),w:where(),r:q?q.g+"-"+q.c:"",d:phone(),v:W.JVER||"",s:Math.round((Date.now()-born)/1000)}),t:F.database.ServerValue.TIMESTAMP}).catch(()=>{})}catch(e){}}
Object.assign(W.JGUARD,{recover,picture,send,sheet,room:roomNow,lite:()=>ss("judos-lite")==="1",
  /* a game could not open at all: take away what is left of it */
  failed(id,e){note("open",(e&&(e.stack||e.message))||e);send("open",id+" "+(e&&e.message||e));const x=D.getElementById(id);if(x)x.remove();D.body.classList.remove("yk-open")}});

/* ---------- 7. everybody on the same version ----------
   A phone can keep an old Judos for minutes after an update, and old and new phones do not understand each other in a room. Asked on opening and on coming back, never during a game */
async function fresh(){if(!W.JVER||where()!=="home"&&home()||roomNow()&&locked)return;try{const v=(await(await fetch("version.json?t="+Date.now(),{cache:"no-store"})).json()).v;if(!v||v===W.JVER||ss("judos-newer")===v)return;if(where()!=="home"&&home())return;ss("judos-newer",v);note("version",W.JVER+" to "+v);mark(true);location.reload()}catch(e){}}
D.addEventListener("DOMContentLoaded",()=>setTimeout(fresh,50));D.addEventListener("visibilitychange",()=>{if(!D.hidden&&home())fresh()});

/* ---------- 8. judos/#log : what went wrong, on whose kind of phone, in the last three days ---------- */
if(/(^|[#&])log\b/.test(location.hash))D.addEventListener("DOMContentLoaded",()=>{const el=D.createElement("div");el.id="jlog";el.style.cssText="position:fixed;inset:0;z-index:2147483600;overflow:auto;background:#111;color:#eee;padding:14px;font:13px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;-webkit-user-select:text;user-select:text";el.textContent="Reading the problem log…";D.body.appendChild(el);let n=0;
  const read=async()=>{const F=W.firebase,u=F&&F.apps&&F.apps.length&&F.auth().currentUser;if(!u){if(n++<40)return setTimeout(read,500);el.textContent="Can't reach the server.";return}
    const out=[];try{for(let d=0;d<3;d++){const v=(await F.database().ref("rooms/log-"+new Date(Date.now()-d*864e5).toISOString().slice(0,10)).once("value")).val()||{};for(const k in v){const p=json(v[k].p);if(p)out.push([+v[k].t||0,p])}}}catch(e){el.textContent="The server refused: "+e.message;return}
    out.sort((a,b)=>b[0]-a[0]);el.textContent="JUDOS PROBLEM LOG · version "+W.JVER+" · "+out.length+" in three days\n\n"+(out.map(([t,p])=>new Date(t).toLocaleString()+"  "+p.k.toUpperCase()+"  "+(p.r||p.w)+"\n   "+p.m+"\n   "+p.d+" · Judos "+p.v+" · open for "+p.s+" s").join("\n\n")||"Nothing went wrong.")};read()});

/* ---------- sound: quiet while Judos is in the background, and back after a call, an alarm or a locked screen ---------- */
const AC=W.AudioContext||W.webkitAudioContext;if(AC){let all=[];const live=()=>all=all.map(r=>r[0].deref&&r[0].deref()?r:null).filter(r=>r&&r[0].deref().state!=="closed");
  const Mine=class extends AC{constructor(...a){super(...a);if(typeof WeakRef!=="undefined"){all.push([new WeakRef(this),false]);live()}}};
  try{W.AudioContext=Mine;if(W.webkitAudioContext)W.webkitAudioContext=Mine}catch(e){}
  const quiet=()=>{for(const r of live()){const c=r[0].deref();if(c.state==="running"){r[1]=true;c.suspend().catch(()=>{})}}try{W.speechSynthesis&&W.speechSynthesis.cancel()}catch(e){}};
  /* iPhone calls it "interrupted" after a phone call. It may only wake up during a touch, so every touch tries again */
  const wake=()=>{for(const r of live()){const c=r[0].deref();if(r[1]||c.state==="interrupted"){const p=c.resume();p&&p.then(()=>{if(c.state==="running")r[1]=false}).catch(()=>{})}}};
  D.addEventListener("visibilitychange",()=>D.hidden?quiet():setTimeout(wake,150));W.addEventListener("pageshow",()=>setTimeout(wake,150));for(const e of["pointerdown","touchend"])D.addEventListener(e,wake,{capture:true,passive:true});
  W.JGUARD.sounds=()=>live().map(r=>r[0].deref().state)}

/* ---------- 4. numbers for the developer ---------- */
if(/(^|[#&])diag\b/.test(location.hash))ls("judos-diag","1");if(/(^|[#&])nodiag\b/.test(location.hash))ls("judos-diag",null);
if(ls("judos-diag")==="1")D.addEventListener("DOMContentLoaded",()=>{const el=D.createElement("pre");el.id="jdiag";el.style.cssText="position:fixed;z-index:2147483600;left:4px;bottom:4px;margin:0;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.72);color:#9dff9d;font:11px/1.35 ui-monospace,Menlo,monospace;pointer-events:none;max-width:70vw;white-space:pre-wrap";D.body.appendChild(el);
  let n=0,t0=performance.now(),worst=0,last=t0,ping="-";const f=now=>{requestAnimationFrame(f);n++;worst=Math.max(worst,now-last);last=now};requestAnimationFrame(f);
  setInterval(()=>{const now=performance.now(),fps=n*1000/(now-t0),w=worst;n=0;t0=now;worst=0;let dc=0,tri=0,geo=0,tex=0,prog=0,c=0;(W.JUDOS_GL||[]).forEach(r=>{c++;const i=r.info;dc+=i.render.calls;tri+=i.render.triangles;geo+=i.memory.geometries;tex+=i.memory.textures;prog+=(i.programs||[]).length});const m=performance.memory;
    try{const F=W.firebase&&W.firebase.apps.length&&W.firebase.database();if(F&&!el.net){el.net=1;F.ref(".info/connected").on("value",s=>{ping=s.val()?"online":"offline"})}}catch(e){}
    el.textContent=`${fps.toFixed(0)} fps, slowest frame ${w.toFixed(0)} ms · ${where()}\nlast pass: ${dc} draws, ${tri>1000?(tri/1000|0)+"k":tri} faces\nin memory: ${geo} shapes, ${tex} pictures, ${prog} shaders, ${c} contexts${m?", "+(m.usedJSHeapSize/1e6|0)+" MB":""}\nserver: ${ping} · ${innerWidth}x${innerHeight} @${devicePixelRatio}${W.visualViewport?" zoom "+visualViewport.scale.toFixed(2):""}\n${LOG.slice(-3).map(x=>x[1]+" ["+x[2]+"] "+x[3].slice(0,90)).join("\n")}`},1000)});
})();
