/* THE JUDOS LOGIN (login.html). A name and 6 numbers.
   A player is an account of the Firebase project. "Create" adds the name and the numbers to the account this phone already has, so nothing has to be moved:
   same player, same avatar, coins, town and friends. "Log in" opens that account on another phone or in another browser.
   It is a page of its own and small, because the big page must not be open while the player changes.
   ?to=   the room link somebody came with      ?m=save  create a login      ?m=me  settings */
(function(){
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
const NAMES={bouta:"Bouta Charbouta",kart:"Yalla Kart",ensan:"Ensan Hayawan Shay2",feud:"Aayle aa Fared Mayle",ouwad:"Ouwad Khalfiye",floor:"The Floor",sports:"Judos Sports",inside:"Inside Job",oddone:"Odd One Out",wedding:"Wedding Crashers",golf:"Golf Gone Wild",nightguard:"The Night Guard",shou:"Shou Alo?",brain:"Mind Melt",draw:"Picass-Oh!",meme:"Memesis",duel:"Duel",race:"Apocalypse Run",party:"Party",gn:"Game Night",yaard:"Ya Ard Nsha2e"};
const $=i=>document.getElementById(i),ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}},esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const Q=new URLSearchParams(location.search),DIR=new URL("./",location.href).href;
/* only a page of Judos itself */
const TO=(()=>{try{const u=new URL(Q.get("to")||"",DIR);return u.href.startsWith(DIR)&&!/login\.html/.test(u.pathname)?u:new URL(DIR)}catch(e){return new URL(DIR)}})();
const room=(()=>{const h=/^#([a-z]+)=([a-z0-9]{4})$/i.exec(TO.hash);if(h)return{n:NAMES[h[1].toLowerCase()]||"a game",c:h[2].toUpperCase()};const c=TO.searchParams.get("room"),p=TO.pathname.split("/").pop().replace(".html","");return c&&/^[a-z0-9]{4}$/i.test(c)?{n:NAMES[{insidejob:"inside"}[p]||p]||"a game",c:c.toUpperCase()}:null})();
const leave=()=>location.replace(TO.href);
const me=()=>{try{const p=JSON.parse(ls("reelduel-profile"));return p&&typeof p==="object"?p:null}catch(e){return null}};
const real=p=>!!p&&(p.games>0||!!p.town||!!p.look||!!p.nick);
const tidy=s=>String(s||"").normalize("NFKC").replace(/\s+/g," ").trim();
/* any name in any language becomes an address on the project's own domain. Nothing is ever sent there */
async function mail(name){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("judos:"+tidy(name).toLowerCase()));return"p"+[...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,"0")).join("")+"@"+CONFIG.authDomain}
const word=pin=>"judos-"+pin;
const weak=p=>/^(\d)\1{5}$/.test(p)||"01234567890".includes(p)||"09876543210".includes(p)||/^(\d\d)\1\1$/.test(p)||/^(\d\d\d)\1$/.test(p);
const auth=(()=>{try{firebase.initializeApp(CONFIG);return firebase.auth()}catch(e){return null}})();
const ready=auth?new Promise(r=>{let off=null,d=false;off=auth.onAuthStateChanged(u=>{if(d)return;d=true;r(u);setTimeout(()=>off&&off(),0)},()=>r(null))}):Promise.resolve(null);
const say=e=>{const c=e&&e.code||"";
  if(/email-already-in-use|credential-already-in-use/.test(c))return"Somebody already has that name. Add something to it.";
  if(/wrong-password|user-not-found|invalid-credential|invalid-login/.test(c))return"The name or the numbers are not right. Try again.";
  if(/too-many-requests/.test(c))return"Too many tries. Wait a few minutes and try again.";
  if(/operation-not-allowed|password-login-disabled/.test(c))return"The login is not switched on yet. You can still play.";
  if(/network/.test(c))return"No internet. Check it and try again.";
  if(!auth)return"Judos could not load the login. Check your internet and open it again.";
  return"That did not work. Try again."};
const st=(t,bad)=>{$("st").textContent=t||"";$("st").className=bad?"bad":""};
const FACE=`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="#6B4EF0"/><circle cx="21" cy="27" r="4.5" fill="#fff"/><circle cx="39" cy="27" r="4.5" fill="#fff"/><path d="M19 38q11 11 22 0" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/></svg>`,PLUS=`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="none" stroke="#141414" stroke-width="4" stroke-dasharray="8.5 7.8"/><path d="M30 19v22M19 30h22" stroke="#141414" stroke-width="5" stroke-linecap="round"/></svg>`;
const pic=()=>{const p=me();return p&&typeof p.pic==="string"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.pic)?`<img src="${p.pic}" alt="">`:FACE};
let keys=null;addEventListener("keydown",e=>{if(!keys||e.ctrlKey||e.metaKey)return;if(/^\d$/.test(e.key))keys(e.key);else if(e.key==="Backspace"){e.preventDefault();keys("<")}});
function page(a,b,on){keys=null;document.body.classList.remove("pin");st("");$("a").innerHTML=a;$("b").innerHTML=b;$("b").hidden=!b;for(const root of[$("a"),$("b")])root.onclick=e=>{const t=e.target.closest("[data-a]");if(t&&!t.disabled&&on[t.dataset.a])on[t.dataset.a](t)}}
const btn=(a,t,c="")=>`<button class="b ${c}" data-a="${a}">${t}</button>`;

/* ---------- the first question ---------- */
const asked=()=>{ls("judos-asked","1");if(room)ls("judos-linked","1")};
function start(){if(room)return linked();
  page(`<h1>Who's playing?</h1><p>Log in to get your avatar, coins and progress on this phone.</p>`,`<div class="doors"><button class="door" data-a="in">${FACE}I play Judos<span class="p">Log in</span></button><button class="door" data-a="new">${PLUS}I'm new here<span class="p o">Start</span></button></div>`,{in:()=>login(start),new:()=>{asked();leave()}})}
function linked(){const p=me(),n=real(p)?tidy(p.nick):"";
  page(`<h1>Already have Judos?</h1><p>You are joining ${esc(room.n)}.</p><div class="card"><small>Or open Judos on your phone, tap Join game and type</small><b>${esc(room.c)}</b></div>`,
    btn("in","Log in and join")+btn("new",real(p)?"Keep playing as "+(esc(n)||"this player"):"I'm new, let me play","o"),{in:()=>login(linked),new:()=>{asked();leave()}})}

/* ---------- name, then numbers ---------- */
function name(o){page(`<h1>${o.h}</h1><p>${o.p}</p>`,`<input id="nm" maxlength="16" value="${esc(o.v||"")}" placeholder="Your name" aria-label="Your login name" aria-describedby="st" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next">`+btn("ok","Next")+btn("back",o.skip||"Back","l"),{ok:()=>ok(),back:o.back});
  const i=$("nm"),ok=()=>{const n=tidy(i.value);if(n.length<2){st("Type a name with at least 2 letters",true);i.focus();return}i.blur();o.ok(n)};i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();ok()}};i.oninput=()=>st("")}
function pin(o){let v="",busy=false;page(`<div class="who">${o.pic||FACE}<div><h1>${o.h}</h1><p>${o.p}</p></div></div><div class="dots" role="img" aria-label="0 of 6 numbers typed">${"<i></i>".repeat(6)}</div>`,`<div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-a="k" data-n="${n}">${n}</button>`).join("")}<button class="e" data-a="back" style="font:700 16px Quicksand,sans-serif">Back</button><button data-a="k" data-n="0">0</button><button class="e" data-a="k" data-n="<" aria-label="Delete">⌫</button></div>`,{k:t=>press(t.dataset.n),back:()=>{if(!busy)o.back()}});
  document.body.classList.add("pin");const d=$("a").querySelector(".dots"),draw=()=>{[...d.children].forEach((x,i)=>x.classList.toggle("x",i<v.length));d.setAttribute("aria-label",v.length+" of 6 numbers typed")};
  const no=t=>{v="";busy=false;draw();st(t,true);d.classList.remove("no");void d.offsetWidth;d.classList.add("no")};
  async function press(k){if(busy)return;if(k==="<")v=v.slice(0,-1);else if(v.length<6)v+=k;st("");draw();if(v.length<6)return;busy=true;await new Promise(r=>setTimeout(r,140));try{const t=await o.ok(v,()=>st("One moment…"));if(t)no(t)}catch(e){console.error(e&&e.code||e);no(say(e))}}
  keys=press}
/* asks for new numbers twice */
const newPin=(o)=>{const first=()=>pin({h:o.h,p:"Pick 6 numbers you will remember",pic:o.pic,back:o.back,ok:async a=>{if(weak(a))return"Too easy to guess. Pick other numbers.";pin({h:"Once more",p:"Type the same 6 numbers",pic:o.pic,back:first,ok:async(b,wait)=>{if(a!==b){first();st("They were not the same. Pick them again.",true);return}wait();await o.ok(b)}})}});first()};

/* another player on this phone: everything of the old one leaves, and pages that are still open may not save it back */
function swap(nameNow){for(const k of["reelduel-profile","reelduel-profile-bak","reelduel-profile-bak-day","reelduel-synced-uid","jl_rk"])ls(k,null);try{for(const k of["judos-room","judos-here"])sessionStorage.removeItem(k)}catch(e){}ls("judos-login",nameNow||null);ls("judos-who",Date.now().toString(36)+Math.random().toString(36).slice(2,6))}
function login(back){const p=me(),u=ls("judos-login");
  const ask=()=>name({h:"Log in",p:"What is your Judos login name?",v:"",back,ok:n=>pin({h:"Hi "+esc(n),p:"Type your 6 numbers",back:ask,ok:async(x,wait)=>{wait();await ready;const c=await auth.signInWithEmailAndPassword(await mail(n),word(x));swap(c.user.displayName||n);ls("judos-asked-save","1");asked();done("Welcome back!")}})});
  if(!u&&real(p)&&(p.games>0||p.town))page(`<div class="who">${pic()}<div><h1>${esc(tidy(p.nick)||"A player")} is on this phone</h1></div></div><p>This player has no login yet. If you log in as somebody else, it leaves this phone and can't come back.</p>`,btn("save","Create a login for it first")+btn("go","Log in anyway","o")+btn("back","Back","l"),{save:()=>create(()=>login(back)),go:ask,back});else ask()}
function done(t){page(`<h1>${t}</h1><p>${room?"Opening room "+esc(room.c)+"…":"Opening Judos…"}</p>`,"",{});setTimeout(leave,650)}

function create(back){const p=me();const ask=(v,err)=>{name({h:"Keep your avatar everywhere",p:"Pick a login name. Nobody else can use it.",v,back,skip:"Not now",ok:n=>newPin({h:esc(n),pic:pic(),back:()=>ask(n),ok:async x=>{let u=await ready;u=auth.currentUser||u||(await auth.signInAnonymously()).user;
      if(!u.isAnonymous){ls("judos-login",u.displayName||n);settings();return}
      try{await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(await mail(n),word(x)))}catch(e){if(/already-in-use/.test(e.code||"")){ask(n,say(e));return}throw e}
      try{await auth.currentUser.updateProfile({displayName:n})}catch(e){}
      ls("judos-login",n);ls("judos-asked-save","1");asked();
      page(`<div class="who">${pic()}<div><h1>Done, ${esc(n)}!</h1></div></div><p>On any phone, tap “I play Judos” and type your name and your 6 numbers.</p>`,`<div class="card"><small>Remember your 6 numbers. They can't be sent to you again.</small></div>`+btn("go",room?"Join the room":"Back to Judos"),{go:leave})}})});if(err)st(err,true)};
  ask(tidy(p&&p.nick))}

/* ---------- settings ---------- */
function settings(){const n=ls("judos-login")||"";
  page(`<div class="who">${pic()}<div><h1>${esc(n)}</h1><p>This is your login name</p></div></div>`,btn("pin","Change my 6 numbers")+btn("out","Log out on this phone","o")+btn("go","Back to Judos","l"),{go:leave,
    pin:()=>pin({h:"Your numbers now",p:"Type the old 6 numbers",pic:pic(),back:settings,ok:async(x,wait)=>{wait();const u=await ready;await (auth.currentUser||u).reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential((auth.currentUser||u).email,word(x)));newPin({h:"New numbers",pic:pic(),back:settings,ok:async y=>{await auth.currentUser.updatePassword(word(y));settings();st("Your 6 numbers are changed")}})}}),
    out:()=>page(`<h1>Log out ${esc(n)}?</h1><p>Your avatar, coins and progress stay safe in your login. You need your name and 6 numbers to come back.</p>`,btn("yes","Log out")+btn("no","Stay","o"),{no:settings,yes:async t=>{t.disabled=true;st("One moment…");try{await ready;await auth.signOut();swap("");ls("judos-asked",null);ls("judos-linked",null);location.replace("login.html")}catch(e){t.disabled=false;st(say(e),true)}}})})}

const m=Q.get("m");ready.then(u=>{if(u&&!u.isAnonymous){if(!ls("judos-login"))ls("judos-login",u.displayName||"Player");if(m==="save"||m==="me")settings();else if(!m){/* already in: nothing to ask */asked();leave()}}else if(m==="me"){ls("judos-login",null);create(leave)}});
if(m==="save")create(leave);else if(m==="me")page("<h1>One moment…</h1>","",{});else start();
if(!auth)st(say(),true);
})();
