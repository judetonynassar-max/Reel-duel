/* JOIN GAME. One place for every game: point the camera at a friend's QR code, or type the 4 letters.
   It stays inside the Judos that is open, so the player keeps the same avatar. Nothing is written anywhere: it only looks which game has a room with that code. */
const GAMES={jparty:["Party","party"],gnight:["Game Night","gn"],kart:["Yalla Kart"],bouta:["Bouta Charbouta"],ensan:["Ensan Hayawan Shay2"],race:["Apocalypse Run"],duel:["Duel"],brain:["Mind Melt"],draw:["Picass-Oh!"],meme:["Memesis"],feud:["Aayle aa Fared Mayle"],ouwad:["Ouwad Khalfiye"],floor:["The Floor"],sports:["Judos Sports"],inside:["Inside Job"],oddone:["Odd One Out"],shou:["Shou Alo?"],wedding:["Wedding Crashers"],golf:["Golf Gone Wild"],nightguard:["The Night Guard"],yaard:["Ya Ard Nsha2e"]};
const OLD=3*3600000,DIR=new URL("./",location.href).href;
export const linkOf=(g,c)=>g==="yaard"?"yaard.html?room="+c.toUpperCase():"#"+(GAMES[g][1]||g)+"="+c.toLowerCase();
/* a scanned text: the address inside Judos, or null. Other websites are never opened */
export function read(text,dir=DIR){let u;try{u=new URL(String(text).trim())}catch(e){const c=String(text).trim();return/^[a-z0-9]{4}$/i.test(c)?{code:c.toLowerCase()}:null}
  const d=new URL(dir);if(!/^https?:$/.test(u.protocol)||u.host!==d.host||!u.pathname.startsWith(d.pathname)&&u.pathname+"/"!==d.pathname)return null;
  if(u.pathname.endsWith("/login.html")){const to=u.searchParams.get("to");return to?read(new URL(to,dir).href,dir):null}
  return{url:dir+u.pathname.slice(d.pathname.length)+u.search+u.hash}}
export function go(url){const to=new URL(url,DIR),here=new URL(location.href);if(to.pathname===here.pathname.replace(/index\.html$/,"")||to.pathname===here.pathname){const same=to.search===here.search;location.href=to.href;/* only the part after # is different: the page does not open again by itself */if(same)location.reload()}else location.href=to.href}
const newest=v=>{let t=0;for(const k in v){const x=v[k];if(x&&typeof x==="object"&&x.t>t)t=+x.t}return t};
/* every game that has a living room with this code */
export async function find(code,db){const now=Date.now(),res=await Promise.all(Object.keys(GAMES).map(g=>Promise.race([db.ref("rooms/"+g+"-"+code).once("value").then(s=>{const v=s.val();if(!v||typeof v!=="object")return null;const t=newest(v);return t&&now-t>OLD?null:{g,t}}).catch(()=>"bad"),new Promise(r=>setTimeout(()=>r("bad"),8000))])));
  if(res.every(r=>r==="bad"))throw new Error("offline");return res.filter(r=>r&&r!=="bad").sort((a,b)=>b.t-a.t).map(r=>r.g)}

const CSS=`.jjn{position:fixed;inset:0;z-index:96000;background:#FFD93D;color:#141414;font:700 15px/1.35 Quicksand,sans-serif;overflow:auto;display:flex;padding:calc(14px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}
.jjn .in{width:100%;max-width:460px;margin:auto;display:grid;gap:14px}.jjn header{display:flex;align-items:center;justify-content:space-between}.jjn h2{font:400 30px/1.1 "Archivo Black",sans-serif;margin:0;color:#141414}
.jjn .cam{position:relative;border-radius:24px;background:#141414;color:#fff;overflow:hidden;height:min(42vh,320px);min-height:170px;display:grid;place-items:center;text-align:center;border:0;width:100%;padding:0;font:inherit}
.jjn .cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.jjn .cam svg{width:96px;height:96px;position:relative}.jjn .cam.on svg{width:min(58%,190px);height:auto}.jjn .cam.on .q{display:none}.jjn .cam b{display:block;font:400 17px "Archivo Black",sans-serif;margin-top:10px}.jjn .cam.on b{display:none}
.jjn .jtype{display:grid;gap:10px}.jjn input{width:100%;height:64px;border-radius:18px!important;border:3px solid #141414!important;background:#fff!important;color:#141414!important;text-align:center;text-transform:uppercase;font:400 30px "Archivo Black",sans-serif!important;letter-spacing:10px;padding:0 0 0 10px!important}.jjn input:focus{outline:none;border-color:#6B4EF0!important}
.jjn .st{min-height:20px;margin:0;text-align:center;font-weight:700}.jjn .x{min-width:46px;min-height:46px;border-radius:50%;background:#fff;font:400 20px "Archivo Black",sans-serif}.jjn .pick{display:grid;gap:8px}.jjn p{margin:0;text-align:center}
@media (orientation:landscape) and (max-height:520px){.jjn .in{max-width:820px;grid-template-columns:1fr 1fr;column-gap:20px;align-items:center}.jjn header{grid-column:1/-1}.jjn h2{font-size:24px}.jjn .cam{height:min(64vh,260px);min-height:150px;grid-row:2/span 2}}`;
const FRAME=`<svg viewBox="0 0 92 92" aria-hidden="true"><path d="M4 26V4h22M66 4h22v22M88 66v22H66M26 88H4V66" fill="none" stroke="#FFD93D" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path class="q" d="M26 26h15v15H26zM51 26h15v15H51zM26 51h15v15H26zM51 51h6v6h-6zM60 60h6v6h-6z" fill="#fff"/></svg>`;

export function open({toast}={}){
  if(document.querySelector(".jjn"))return;if(!document.getElementById("jjn-css")){const s=document.createElement("style");s.id="jjn-css";s.textContent=CSS;document.head.appendChild(s)}
  const ov=document.createElement("div");ov.className="jjn";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Join game");
  ov.innerHTML=`<div class="in"><header><h2>Join game</h2><button class="x" data-x aria-label="Close">×</button></header><button class="cam" data-cam><span>${FRAME}<b>Scan the QR code</b></span></button><div class="jtype"><p>or type the room code</p><input maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Room code" aria-describedby="jjn-st"><button class="bbtn p" data-go>Join</button></div><div><p class="st" id="jjn-st" aria-live="polite"></p><div class="pick"></div></div></div>`;
  document.body.appendChild(ov);
  const $=s=>ov.querySelector(s),inp=$("input"),st=t=>{$(".st").textContent=t||""},cam=$(".cam");let stream=null,alive=true,busy=false,lastBad="";
  const stop=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;const v=cam.querySelector("video");if(v)v.remove();cam.classList.remove("on")};
  const close=()=>{alive=false;stop();removeEventListener("keydown",key);document.removeEventListener("visibilitychange",hide);ov.remove()};
  const key=e=>{if(e.key==="Escape")close()},hide=()=>{if(document.hidden)stop()};addEventListener("keydown",key);document.addEventListener("visibilitychange",hide);
  const enter=g=>{const c=inp.value.trim().toLowerCase();st("Opening "+GAMES[g][0]+"…");stop();go(linkOf(g,c))};
  async function byCode(){const c=inp.value.trim().toLowerCase();$(".pick").innerHTML="";if(!/^[a-z0-9]{4}$/.test(c)){st("The code has 4 letters or numbers");inp.focus();return}if(busy)return;busy=true;inp.blur();st("Looking for room "+c.toUpperCase()+"…");
    try{if(!window.firebase||!firebase.apps.length)throw new Error("offline");if(window.JUSER&&!(await window.JUSER(firebase.auth())))await firebase.auth().signInAnonymously();const l=await find(c,firebase.database());if(!alive)return;
      if(!l.length)st("No open room has the code "+c.toUpperCase()+". Check it with your friend.");else if(l.length===1)enter(l[0]);
      else{st("Two games use this code. Which one?");for(const g of l){const b=document.createElement("button");b.className="bbtn w";b.textContent=GAMES[g][0];b.onclick=()=>enter(g);$(".pick").appendChild(b)}}}
    catch(e){if(alive)st("Can't reach the game server. Check your internet.")}busy=false}
  function found(text){const r=read(text);if(!r){if(text!==lastBad){lastBad=text;st("That QR code is not from Judos")}return false}try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}stop();if(r.code){inp.value=r.code.toUpperCase();byCode()}else{st("Got it! Opening…");go(r.url)}return true}
  async function scan(){if(stream||busy)return;st("");if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){st("This phone can't use the camera here. Type the code instead.");return}busy=true;let s;
    try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"environment",width:{ideal:1280},height:{ideal:720}}})}catch(e){busy=false;if(alive)st(e&&e.name==="NotAllowedError"?"The camera is not allowed for Judos. Type the code instead.":"The camera did not open. Type the code instead.");return}
    busy=false;if(!alive){s.getTracks().forEach(t=>t.stop());return}stream=s;const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.srcObject=s;cam.prepend(v);cam.classList.add("on");try{await v.play()}catch(e){}
    let det=null;try{if(window.BarcodeDetector&&(await BarcodeDetector.getSupportedFormats()).includes("qr_code"))det=new BarcodeDetector({formats:["qr_code"]})}catch(e){}
    if(!det&&!window.jsQR)await new Promise((r,j)=>{const x=document.createElement("script");x.src="./jsqr.js?v=1";x.onload=r;x.onerror=j;document.head.appendChild(x)}).catch(()=>{if(alive){stop();st("Couldn't load the scanner. Type the code instead.")}});
    const c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});
    while(alive&&stream===s){if(v.videoWidth){let text="";try{if(det){const l=await det.detect(v);text=l[0]?l[0].rawValue:""}else if(window.jsQR){const k=Math.min(1,640/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k|0;c.height=v.videoHeight*k|0;g.drawImage(v,0,0,c.width,c.height);const q=window.jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);text=q?q.data:""}}catch(e){if(det)det=null}
      if(text&&alive&&stream===s&&found(text))return}await new Promise(r=>setTimeout(r,140))}}
  ov.addEventListener("click",e=>{if(e.target.closest("[data-x]"))close();else if(e.target.closest("[data-go]"))byCode();else if(e.target.closest("[data-cam]"))scan()});
  inp.addEventListener("input",()=>{inp.value=inp.value.replace(/[^a-z0-9]/gi,"").toUpperCase();st("");$(".pick").innerHTML="";if(inp.value.length===4)byCode()});inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();byCode()}});
  return{close}}
