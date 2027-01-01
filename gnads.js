/* The TV's commercial player: two video elements take turns, so the next one is ready before the last one ends. Nothing here can get stuck:
   a video that fails or stops moving is tried once more, then skipped. Only the TV loads this. */
import {ADS,BREAKS} from "./gnadlist.js?v=2";
const url=f=>new URL("./"+f,import.meta.url).href,CSS=`#gnads{position:absolute;inset:0;z-index:10;pointer-events:none;overflow:hidden}#gnads video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;visibility:hidden}#gnads video.on{visibility:visible;z-index:1}#gnads video.top{z-index:2}
#gnads .bmp{position:absolute;inset:0;z-index:4;background:#08070B;color:#F6EEDC;display:grid;place-items:center;text-align:center;clip-path:circle(0 at 50% 50%);transition:clip-path .7s cubic-bezier(.7,0,.2,1)}#gnads .bmp.in{clip-path:circle(75% at 50% 50%)}
#gnads .ray{position:absolute;left:50%;top:50%;width:160cqw;height:160cqw;margin:-80cqw;background:repeating-conic-gradient(#6B4EF0 0 9deg,#0000 9deg 30deg,#E63946 30deg 39deg,#0000 39deg 60deg,#1D9BFF 60deg 69deg,#0000 69deg 90deg,#2FD46B 90deg 99deg,#0000 99deg 120deg);opacity:.32;-webkit-mask:radial-gradient(#000 10%,#0000 62%);mask:radial-gradient(#000 10%,#0000 62%);animation:gnray 16s linear infinite}@keyframes gnray{to{transform:rotate(360deg)}}
#gnads .bx{position:relative;display:flex;flex-direction:column;align-items:center;gap:1.6cqw}#gnads .bx .jw{font-size:6cqw}#gnads .bx h2{font:400 5.4cqw/1 "Lilita One",sans-serif;margin:0;color:#FFD23F}#gnads .bx p{font-size:2.2cqw;font-weight:900;margin:0}
#gnads .eye{width:21cqw;height:21cqw;border-radius:50%;background:#FFD23F;display:grid;place-items:center}#gnads .eye b{width:14.5cqw;height:14.5cqw;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font:400 10.5cqw/1 "Lilita One",sans-serif;animation:gnpop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes gnpop{from{transform:scale(.2)}}
#gnads .tap{position:absolute;z-index:5;left:50%;bottom:5cqw;transform:translateX(-50%);border:0;border-radius:9cqw;background:#FFD23F;color:#141414;font:900 max(15px,2.2cqw) Nunito,sans-serif;padding:max(12px,1.4cqw) max(22px,3cqw);pointer-events:auto;cursor:pointer}@media(prefers-reduced-motion:reduce){#gnads .ray,#gnads .eye b{animation:none}}`;
let V=null;
/* phones and browsers only let a video play with sound after a tap, so the tap that opens the room wakes both players */
export function unlock(){if(V)return;V=[0,1].map(()=>{const v=document.createElement("video");v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.disablePictureInPicture=true;v.src=url("img/ads/unlock.mp4");const p=v.play();if(p)p.catch(()=>{});return v})}
/* every commercial is saved on this device first and plays from there, so a slow connection can't make it lag. It stays saved for next time */
const BOX="gn-ads-2",ALL=[...new Set(Object.values(BREAKS).flat())],saved=new Set(),subs=new Set(),hope=typeof caches!=="undefined";let Q=null,work=0;
const told=()=>subs.forEach(f=>{try{f()}catch(e){}});
export const status=()=>({done:saved.size,all:ALL.length,ok:hope}),onSave=f=>{subs.add(f);return()=>subs.delete(f)};
export async function saveAll(){if(!hope||Q)return;Q=ALL.slice();try{caches.delete("gn-ads-1");if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});const c=await caches.open(BOX),h=new Set((await c.keys()).map(r=>r.url));ALL.forEach(n=>{if(h.has(url(ADS[n].f)))saved.add(n)});Q=Q.filter(n=>!saved.has(n));told();pump();pump()}catch(e){console.error("Saving commercials",e)}}
export function first(list){if(Q)Q=list.filter(n=>Q.includes(n)).concat(Q.filter(n=>!list.includes(n)))}
async function pump(){if(work>1||!Q.length)return;work++;const n=Q.shift();let ok=false;try{const c=await caches.open(BOX),u=url(ADS[n].f),r=await fetch(u);if(r.status===200){await c.put(u,r);saved.add(n);ok=true}}catch(e){}work--;told();if(ok)pump();else{Q.push(n);setTimeout(pump,4000)}}
const have=(n,ms)=>saved.has(n)||!hope||!Q?Promise.resolve():new Promise(r=>{const off=onSave(()=>{if(saved.has(n)){off();clearTimeout(t);r()}}),t=setTimeout(()=>{off();r()},ms);first([n])});
async function source(n,ms){const u=url(ADS[n].f);await have(n,ms);try{if(hope){const r=await(await caches.open(BOX)).match(u);if(r)return URL.createObjectURL(await r.blob())}}catch(e){}return u}
export function player(el,{logo,muted}){unlock();saveAll();if(!document.getElementById("gnads-css")){const s=document.createElement("style");s.id="gnads-css";s.textContent=CSS;document.head.appendChild(s)}
  const box=document.createElement("div");box.id="gnads";const b=document.createElement("div");b.className="bmp";b.innerHTML='<div class="ray"></div><div class="bx"></div>';box.append(...V,b);el.appendChild(box);
  let cur=0,tok=0,iv=0,paused=false,job=null;
  const load=async(v,n,ms=600000)=>{const id=v._id=(v._id||0)+1;v._n=n;const u=await source(n,ms);if(v._id!==id){if(u.startsWith("blob:"))URL.revokeObjectURL(u);return}if(v._u)URL.revokeObjectURL(v._u);v._u=u.startsWith("blob:")?u:null;v.src=u;v._ok=n;v.load()};
  const clear=v=>{v._id=(v._id||0)+1;v._n=v._ok=null;v.pause();v.className="";v.removeAttribute("src");if(v._u){URL.revokeObjectURL(v._u);v._u=null}v.load()};
  const tapOff=()=>{const t=box.querySelector(".tap");if(t)t.remove()},tap=(text,f)=>{tapOff();const t=document.createElement("button");t.className="tap";t.textContent=text;t.onclick=e=>{e.stopPropagation();tapOff();f()};box.appendChild(t)};
  const start=v=>{v.muted=muted();const p=v.play();if(p)p.catch(e=>{if(!job||job.v!==v||paused||e.name!=="NotAllowedError")return;v.muted=true;v.play().then(()=>{if(!muted())tap("Tap for sound",()=>{v.muted=false;v.play().catch(()=>{})})}).catch(()=>{if(!job||job.v!==v)return;job.wait=60;tap("Tap to play the commercials",()=>{v.muted=muted();v.play().catch(()=>{})})})})};
  const api={box,
    prepare(n){const v=V[1-cur];if(n&&v._n!==n)load(v,n)},
    play(n,next,done){const my=++tok;clearInterval(iv);tapOff();paused=false;const old=V[cur],v=V[cur=1-cur];let last=-1,still=0,all=0,buf=0,tries=0;job={v,wait:10};const slow=setTimeout(()=>{if(my===tok)api.bumper(`${logo}<h2>COMMERCIAL BREAK</h2><p>Getting the next one ready</p>`)},1500);
      const end=why=>{clearTimeout(slow);if(my!==tok)return;tok++;clearInterval(iv);job=null;tapOff();done(why)},again=()=>{if(my!==tok)return;if(tries++)return end("failed");still=0;const at=v.currentTime||0;console.warn("Commercial "+n+": trying again");v._id++;v.src=url(ADS[n].f)+"?retry="+Date.now();v.load();v.addEventListener("loadedmetadata",()=>{if(at>1&&my===tok)v.currentTime=at},{once:true});start(v)};
      v.className="top";old.className=old.classList.contains("on")?"on":"";v.onplaying=()=>{if(my!==tok)return;clearTimeout(slow);api.open();v.className="on top";setTimeout(()=>{if(my!==tok)return;old.className="";old.pause();if(next)load(old,next);else clear(old)},250)};
      v.onended=()=>end("ok");v.onerror=()=>{if(my===tok&&v.getAttribute("src"))again()};
      const go=()=>{if(my!==tok)return;if(v.readyState>0&&v.currentTime>.05)v.currentTime=0;start(v)};if(v._n===n&&v.src&&v._ok===n)v.error?again():go();else load(v,n,45000).then(()=>{last=-1;still=all=0;go()});
      iv=setInterval(()=>{if(my!==tok||paused||document.hidden||v._ok!==n)return;if(v.ended)return end("ok");const t=v.currentTime;if(t!==last){last=t;still=all=0;return}still++;all++;const q=v.buffered.length?v.buffered.end(v.buffered.length-1):0;if(q>buf){buf=q;if(all<45)still=0}if(v.paused&&v.readyState>2&&job.wait<60)start(v);if(still>=job.wait)again()},1000)},
    left(){const v=job&&job.v;return v&&v.duration?Math.max(0,v.duration-v.currentTime):null},
    pause(){paused=true;if(job)job.v.pause()},resume(){paused=false;if(job)start(job.v)},mute(m){if(job)job.v.muted=m},
    bumper(html){b.lastChild.innerHTML=html;b.classList.add("in")},number(n){const e=b.querySelector(".eye");if(e)e.innerHTML=`<b>${n}</b>`},open(){b.classList.remove("in")},
    count:()=>api.bumper(`${logo}<h2>COMMERCIAL BREAK</h2><div class="eye"><b></b></div>`),back:()=>api.bumper(`<h2>WELCOME BACK TO</h2>${logo}<h2>GAME NIGHT</h2>`),
    off(){tok++;clearInterval(iv);job=null;tapOff();V.forEach(clear)},stop(){api.off();b.classList.remove("in")},destroy(){api.stop();box.remove();V=null}};
  return api}
