/* JUDOS GUARD. Runs before everything else and looks after the page itself:
   1 the page never zooms or slides behind a game (on iPhone that moved the buttons away from where they were drawn, until the phone was turned)
   2 errors are written down, so a problem on somebody's phone can be read later
   3 if the phone closes the page by itself, Judos knows where you were
   4 a small screen with numbers for the developer: open judos with #diag */
(function(){
const W=window,D=document,root=D.documentElement,ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}},ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){return null}},json=s=>{try{return JSON.parse(s)}catch(e){return null}};

/* ---------- 1. the page stays still under a game ---------- */
const GAMES=["avs","yk","bc","ehs","ff","rkw","ya","ow","tflr","spx","ij","ooo","wcx","ggw","gnlive","yk-load","jrot"];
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
function note(kind,msg){msg=String(msg||"").slice(0,300);if(msg===lastMsg){if(++same>3)return}else{lastMsg=msg;same=0}LOG.push([Date.now(),kind,where(),msg]);while(LOG.length>40)LOG.shift();ls("judos-log",JSON.stringify(LOG))}
W.addEventListener("error",e=>{if(e.target&&e.target!==W&&e.target.tagName){note("file",e.target.src||e.target.href||e.target.tagName);return}note("error",(e.message||"")+" @"+String(e.filename||"").split("/").pop()+":"+(e.lineno||0)+" "+String(e.error&&e.error.stack||"").split("\n").slice(1,3).join(" "))},true);
W.addEventListener("unhandledrejection",e=>{const r=e.reason;note("promise",r&&(r.stack||r.message)||r)});

/* ---------- 3. was the page closed by the phone? ---------- */
const before=json(ss("judos-live")),died=!!(before&&!before.bye&&Date.now()-before.t<15*60000);
let falls=(json(ss("judos-falls"))||[]).filter(t=>Date.now()-t<4*60000);if(died){falls.push(Date.now());ss("judos-falls",JSON.stringify(falls));note("closed","the phone closed the page in "+before.w+" after "+Math.round((before.t-before.s)/1000)+" s")}
const born=Date.now(),mark=bye=>ss("judos-live",JSON.stringify({w:where(),t:Date.now(),s:born,bye:bye===true?1:0}));mark();setInterval(()=>{if(!D.hidden)mark()},4000);
W.addEventListener("pagehide",()=>mark(true));W.addEventListener("pageshow",()=>mark());D.addEventListener("visibilitychange",()=>mark(D.hidden));
/* rooms: the last one I was in, so an accident does not cost the match */
const ROOM={race:"Apocalypse Run",duel:"your duel",kart:"Yalla Kart",bouta:"Bouta Charbouta",ensan:"Ensan Hayawan Shay2",feud:"Aayle aa Fared Mayle",ouwad:"Ouwad Khalfiye",floor:"The Floor",sports:"Judos Sports",inside:"Inside Job",oddone:"Odd One Out",wedding:"Wedding Crashers",golf:"Golf Gone Wild",brain:"Mind Melt",draw:"Picass-Oh!",meme:"Memesis",jparty:"your party",gnight:"Game Night"},HASH={jparty:"party",gnight:"gn"};
const parse=n=>{const m=/^([a-z]+)-([a-z0-9]{4})$/i.exec(n||"");return m&&ROOM[m[1]]?{g:m[1],c:m[2].toLowerCase()}:null};
W.JGUARD={died,falls:falls.length,before,note,log:LOG,where,settle,
  joined(n){if(parse(n))ss("judos-room",JSON.stringify({n,t:Date.now()}))},left(n){const r=json(ss("judos-room"));if(r&&r.n===n)ss("judos-room",null)},
  /* the place in Judosville to go back to, or null */
  town(){const q=json(ss("judos-here"));return q&&Date.now()-q.t<15*60000?q:null},
  askRoom(){const r=json(ss("judos-room"));ss("judos-room",null);const q=r&&Date.now()-r.t<30*60000&&parse(r.n);if(!q||location.hash.length>1)return false;const b=D.createElement("div");b.id="jback";b.setAttribute("role","dialog");b.style.cssText="position:fixed;z-index:9990;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));margin:auto;max-width:420px;padding:14px 16px;border-radius:18px;background:#141414;color:#fff;font:800 15px Nunito,system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 0 rgba(0,0,0,.35)";
    b.innerHTML='<span style="flex:1">You were in '+ROOM[q.g]+", room "+q.c.toUpperCase()+'</span><button style="min-height:44px;padding:0 16px;border-radius:12px;background:#FFD93D;color:#141414;font-weight:900">Go back</button><button aria-label="Close" style="min-width:44px;min-height:44px;border-radius:12px;background:#333;color:#fff;font-weight:900">×</button>';
    const [go,no]=b.querySelectorAll("button");go.onclick=()=>{location.hash="#"+(HASH[q.g]||q.g)+"="+q.c;location.reload()};no.onclick=()=>b.remove();setTimeout(()=>b.remove(),25000);D.body.appendChild(b);return true}};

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
