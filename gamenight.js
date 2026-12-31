/* GAME NIGHT, live. The TV (host) runs the show and is the only one that decides anything. It publishes one small state; every phone works out
   the same episode from it and sends back only its own score, vote or answer. Rules: gnflow.js. Screens: gnscreens.js. Studio: gnstage.js. */
import * as SH from "./gnshow.js?v=6";
import {createStage,portraits,LOOKS} from "./gnstage.js?v=12";
import {episode} from "./gnflow.js?v=4";
import {tv,phone,organizer,LINES,LOGO,esc} from "./gnscreens.js?v=7";
import {lebanonQuiz} from "./gnquiz.js?v=1";
import {ADS,length as adsLength} from "./gnadlist.js?v=1";
import * as AD from "./gnads.js?v=1";
import * as SO from "./gnsolo.js?v=1";
import {cupPicture} from "./gncup.js?v=3";
import {look as lookTurn,warmLook,tabView,lobbyView,poser} from "./gnlooks.js?v=3";
import qrcode from "./qrcode.mjs";
export const MAXP=10,MINP=2,PRIZE=[1000000,500000,100000,25000],QSEC=15,PUNSECS=120;
let I=null,G=null,THREE=null,AV3=null,pic=null,pose=null,TV=null;
const $=id=>document.getElementById(id),now=()=>Date.now();
const ns=k=>(I&&I.ns||"")+k,/* a rehearsal keeps its own notes */store={get(k){try{return JSON.parse(localStorage.getItem(ns(k)))}catch(e){return null}},set(k,v){try{localStorage.setItem(ns(k),JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(ns(k))}catch(e){}}};
/* ---------- pure helpers (tested) ---------- */
export function gameNightJoinUrl(code,href=location.href){const c=String(code||"").toLowerCase();if(!/^[a-z0-9]{4}$/.test(c))throw new Error("Invalid Game Night room code");const u=new URL(href);if(!/^https?:$/.test(u.protocol))throw new Error("Game Night QR joining requires the hosted Judos URL");u.hash="gn="+c;return u.href}
export const eligible=s=>s.tpl==="judge"?s.judges:s.tpl==="scores"?s.who:s.tpl==="vote"||s.tpl==="fvote"?s.voters:s.tpl==="race"?s.fin:null;
export function valid(s,v){const n=Number.isInteger(v);return s.tpl==="judge"?n&&v>=1&&v<=10:s.tpl==="scores"?n&&v>=0&&v<=9999:s.tpl==="race"?n&&v>=0&&v<=3:(s.two||[]).includes(v)}
export const prizeFor=(s,me)=>me===s.win?PRIZE[0]:me===s.second?PRIZE[1]:me===s.out[s.out.length-1]?PRIZE[2]:PRIZE[3];
/* ---------- room ---------- */
const peers=()=>G?G.R.peers().filter(p=>p.presence&&typeof p.presence.nm==="string"):[];
const hostPeer=()=>peers().filter(p=>p.presence.host&&p.presence.st).sort((a,b)=>(b.presence.jt||0)-(a.presence.jt||0))[0];
const pub=p=>{if(G)G.R.presence(p).catch(()=>{})};
const seatPeers=()=>{const m=new Map();peers().filter(p=>!p.presence.host&&p.presence.seat).sort((a,b)=>(a.presence.jt||0)-(b.presence.jt||0)).forEach(p=>{const s=p.presence.seat,o=m.get(s);if(!o||(p.presence.hb||0)>=(o.presence.hb||0))m.set(s,p)});return m};
async function loadArt(){if(!THREE){AV3=await I.av3();THREE=I.three();pic=portraits({THREE,AV3});pose=poser({THREE,AV3})}}
let CSSOK=null;/* the tab waits for its styles, so nobody sees a half-dressed page */
function css(){return CSSOK||(CSSOK=Promise.all([["gn-css","./gnscreens.css?v=5"],["gl-css","./gnlooks.css?v=2"]].map(([id,f])=>new Promise(ok=>{const l=document.createElement("link");l.id=id;l.rel="stylesheet";l.onload=l.onerror=ok;setTimeout(ok,4000);l.href=new URL(f,import.meta.url).href;document.head.appendChild(l)}))))}
export const warm=()=>{css();warmLook()};
let lock=null;const awake=async()=>{try{if(G&&navigator.wakeLock&&!document.hidden)lock=await navigator.wakeLock.request("screen")}catch(e){}};
/* ---------- landing ---------- */
export async function tab(glue){I=glue;window.GNBACK=()=>{if(G)leaveAsk()};await css();
  // Keep Regular deep links and the dedicated rehearsal on their original route.
  const url=new URL(location.href),schoolLink=window.GN_AUTOJOIN&&url.searchParams.get("school")==="1";
  if(!G&&!I.ns&&(!window.GN_AUTOJOIN||schoolLink)){
    try{
      const editions=await import("./gnschool-school.js?v=29");
      if(schoolLink){
        const auto=window.GN_AUTOJOIN;window.GN_AUTOJOIN=null;
        url.searchParams.delete("school");history.replaceState(null,"",url);
        return editions.school(I,{auto});
      }
      return editions.hub(I,()=>home());
    }catch(e){console.warn("Edition selector unavailable",e);if(schoolLink){window.GN_AUTOJOIN=null;I.toast("School could not load. Please retry.")}}
  }
  if(window.GN_AUTOJOIN&&!G){const c=window.GN_AUTOJOIN;window.GN_AUTOJOIN=null;return join(c)}if(G)draw(true);else home()}
function home(msg=""){const el=$("gamenight");if(!el)return;const h=store.get("gn-host"),ok=h&&now()-h.t<21600000&&h.S&&h.S.ph==="show",cups=store.get("gn-cups")||0,old=$("gncode")&&$("gncode").value||"";
  TV=tabView(el,{msg,code:old,cups:cups?`You hold ${cups===1?"the Judos Cup":cups+" Judos Cups"}!`:"",resume:ok?h.code.toUpperCase():"",/* your own avatar arrives a moment later; without 3D the tab still works */own:(p,f)=>loadArt().then(()=>pose(I.look(),p,1,f)).catch(e=>console.error("Game Night tab picture",e))});
  if(I.test&&!$("gntest")){const b=document.createElement("button");b.id="gntest";b.type="button";b.textContent=I.solo?"Test":"Test Game Night";b.style.cssText=(I.solo?"left:calc(50% + 66px)":"left:50%;transform:translateX(-50%)")+";position:fixed;bottom:calc(74px + env(safe-area-inset-bottom));min-height:44px;padding:0 20px;border:0;border-radius:99px;background:#141414;color:#FFD23F;font:900 16px Nunito,sans-serif;cursor:pointer;z-index:5";b.onclick=e=>{e.stopPropagation();I.test()};el.append(b)}
  if(I.solo&&!$("gntvonly")){const b=document.createElement("button");b.id="gntvonly";b.type="button";b.dataset.h="solo";b.textContent="TV only, no phones";b.style.cssText="position:fixed;right:calc(50% - 56px);bottom:calc(74px + env(safe-area-inset-bottom));min-height:44px;padding:0 18px;border:0;border-radius:99px;background:#141414;color:#FFD23F;font:900 16px Nunito,sans-serif;cursor:pointer;z-index:5;white-space:nowrap";el.append(b)}
  el.onclick=e=>{const b=e.target.closest("[data-h]");if(!b)return;const a=b.dataset.h;if(a==="host")host();else if(a==="solo")soloSetup();else if(a==="resume")host(store.get("gn-host"));else{const c=TV.code.trim().toLowerCase();if(!/^[a-z0-9]{4}$/.test(c)){TV.err("Type the 4-letter code from the TV");$("gncode").focus();return}join(c)}}}
const busy=t=>{const el=$("gamenight");if(el&&(!TV||!el.querySelector(".gl")))home();if(TV)TV.busy(t)};
async function open(code){if(!I.room())throw new Error("Can't reach the game server. Check your internet.");return I.joinT("gnight-"+code)}
function shell(cls){let o=$("gnlive");if(o)o.remove();o=document.createElement("div");o.id="gnlive";o.innerHTML=cls==="tv"?`<div class="gtv dk" id="gntv"><div id="gnbg" aria-hidden="true"><img alt="" referrerpolicy="no-referrer"></div><div class="ui" id="gnui"></div><div id="hc"></div></div>`:`<div class="gph dk" id="gnph"></div>`;document.body.appendChild(o);return o}
/* ---------- host: create or resume ---------- */
/* ---------- TV only: one screen, the host types everything ---------- */
const NOROOM={peers:()=>[],presence:async()=>{},onPeers(){},leave(){}};
async function soloSetup(){SH.audioUnlock();if(I.breaks){AD.unlock();AD.saveAll()}try{await loadArt()}catch(e){console.error("TV only",e);return I.toast("Couldn't load the avatars. Check your internet and try again.")}const g=G,own=I.look(),kept=store.get("gn-solo"),from=g?g.S.roster:kept&&kept.length?kept:I.people||[{nm:I.nick()||"",look:own}].concat(SO.PICKS.slice(0,7).map(look=>({nm:"",look})));
  SO.setup({players:from,face:l=>pic(l),own,min:MINP,max:MAXP,status:()=>{const q=AD.status();return!I.breaks||!q.ok?"":q.done<q.all?`Saving commercials on this TV: ${q.done} of ${q.all}`:"Commercials saved on this TV"},onStart(list){store.set("gn-solo",list.map(({nm,look})=>({nm,look})));SH.audioUnlock();if(g&&G===g){const S=G.S;S.roster=list;S.solo=true;S.remote=null;startShow()}else host(null,list)}})}
function soloPanel(){const S=G.S,L=G.L,root=$("gntv");if(!S.solo||S.ph!=="show"||L.confirm||L.cut)return G.spk=null,SO.hide(root);const s=step(),el=eligible(s),spin=["wheel","loser"].includes(s.tpl)&&!L.spin,q=s.tpl==="race"?S.q:null,on=spin||el&&el.length&&!L.closed&&(s.tpl!=="race"||q&&q.o&&q.ph===0&&!L.paused);if(!on)return G.spk=null,SO.hide(root);
  const key=akey(S,s)+(q?":"+L.hold+":"+L.subs.size:"");if(G.spk===key)return;G.spk=key;const P=G.H.pend;if(s.two&&s.tpl.includes("vote")&&G.H.hk!==key){G.H.hk=key;G.H.hands=s.two.map(p=>el.filter(v=>P[v]===p).length)}
  SO.panel(root,s,el||[],{nm:nameOf,face:p=>pic(rosterOf(p).look),get:p=>P[p],set(p,v){if(v==null){delete P[p];L.subs.delete(p)}else{P[p]=v;L.subs.add(p)}save()},hands:G.H.hands,save,spin:()=>ORG.spin(),
    done(){if(s.tpl.includes("vote")){const o=s.two.flatMap((p,i)=>Array(G.H.hands[i]).fill(p));el.forEach((v,i)=>{if(o[i]){P[v]=o[i];L.subs.add(v)}else{delete P[v];L.subs.delete(v)}})}close();next()},
    race:q&&{hold:L.hold,q,note:L.note,out:p=>L.subs.has(p),pick(p){L.hold=p;draw()},none(){L.hold=null;lockQ();draw()},ans(j){const p=L.hold;if(!p||S.q.ph)return;P[p]=j;L.subs.add(p);L.order.push(p);L.hold=null;if(j===q.a||s.fin.every(f=>L.subs.has(f)))lockQ();else{fx("ooh");L.note=nameOf(p)+" got it wrong. Anyone else?";L.left=Math.max(L.left||0,8)}draw()}}})}
async function host(saved,solo){SH.audioUnlock();if(I.breaks)AD.unlock();busy(saved?"Resuming your show":"Opening your room");const code=saved?saved.code:I.newCode();let R;const nor=!!(solo||saved&&saved.S.nor);try{R=nor?NOROOM:await open(code);await loadArt()}catch(e){console.error("Game Night host",e);return home("Couldn't open a room. Check your internet and try again.")}
  G={tv:true,R,code,S:saved?saved.S:{gid:now().toString(36)+Math.random().toString(36).slice(2,5),ph:"lobby",roster:[],inp:{},remote:null,lk:lookTurn()},H:saved?saved.H:{pend:{},qs:null},T:[],sig:"",ui:null,hc:"",cmd:{},cache:{},stage:null,acts:{}};
  if(solo)Object.assign(G.S,{roster:solo,solo:true,nor:true});G.jt=now();G.L=fresh();shell("tv");R.presence({nm:"Game Night TV",host:true,tv:true,jt:G.jt,hb:now(),st:pubState()}).catch(()=>{});R.onPeers(()=>{collect();draw()});G.beat=setInterval(()=>{pub({hb:now()});G.sig="";draw()},4000);G.sec=setInterval(()=>{if(!G)return;const was=!!G.held;holdCheck();if(was!==!!G.held)draw()},1000);
  try{const q=qrcode(0,"M");q.addData(gameNightJoinUrl(code),"Byte");q.make();G.qr=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){console.error("Game Night QR",e);G.qr=null}
  if(I.breaks||G.S.inp.ads)try{G.ads=AD.player($("gntv"),{logo:LOGO,muted:SH.isMuted})}catch(e){console.error("Game Night commercials",e)}
  if(G.ads){const c=document.createElement("div");c.id="gnsave";c.setAttribute("role","status");c.style.cssText="position:absolute;left:12px;bottom:12px;z-index:30;background:#000c;color:#F6EEDC;border-radius:99px;padding:7px 14px;font:900 14px Nunito,sans-serif;pointer-events:none";$("gnlive").appendChild(c);const say=()=>{const q=AD.status();c.hidden=!G||G.S.ph!=="lobby"||!q.ok;c.style.display=c.hidden?"none":"";c.textContent=q.done<q.all?`Saving commercials on this TV: ${q.done} of ${q.all}`:"Commercials saved on this TV"};G.offSave=AD.onSave(say);G.saySave=say;say()}
  bind();awake();if(!SH.isMuted())SH.bedStart();if(saved){startStage();enter(G.S.sid,G.S.k||0,true)}else if(solo)startShow();else{if(I.solo){const b=document.createElement("button");b.id="gnlobtv";b.dataset.o="solo";b.textContent="TV only, no phones";b.style.cssText="position:absolute;right:12px;bottom:12px;z-index:30;min-height:44px;border:0;border-radius:99px;background:#141414;color:#FFD23F;padding:0 18px;font:900 15px Nunito,sans-serif;cursor:pointer";$("gnlive").appendChild(b)}draw(true)}}
const fresh=()=>({subs:new Set(),closed:false,landed:false,front:false,full:false,lit:false,spin:null,beat:0,counted:false,talk:false,cut:false,confirm:null,timer:null,race:[],paused:false});
const ids=()=>G.S.roster.map(r=>r.id);
/* the episode is a pure function of who plays and what was sent, so TV and phones always agree */
function eps(S=G.S){const key=JSON.stringify([S.roster.map(r=>r.id),S.inp]);if(G.epKey!==key){G.epKey=key;G.ep=episode(S.roster.map(r=>r.id),S.inp,true)}return G.ep}
const at=(S=G.S)=>{const e=eps(S),i=e.findIndex(s=>s.id===S.sid);return i<0?0:i},step=(S=G.S)=>eps(S)[at(S)];
const later=(f,ms)=>G.T.push(setTimeout(()=>{if(G){f();draw()}},ms)),every=(f,ms)=>G.T.push(setInterval(()=>{if(G){f();draw()}},ms)),clearT=()=>{G.T.forEach(t=>{clearTimeout(t);clearInterval(t)});G.T=[]};
const fx=k=>SH.fx(k),akey=(S,s)=>S.gid+":"+s.id+(s.tpl==="race"?":"+(S.q?S.q.i:0):"");
function save(){store.set("gn-host",{t:now(),code:G.code,S:G.S,H:G.H})}
function pubState(){const S=G.S,L=G.L,t=L.timer;return{gid:S.gid,ph:S.ph,solo:S.solo?1:0,ad:S.ad||null,lk:S.lk||null,roster:S.roster,inp:S.inp,remote:S.remote,sid:S.sid||null,k:S.k||0,end:S.end||null,q:S.q?{i:S.q.i,ph:S.q.ph,c:S.q.c,q:S.q.q,o:S.q.o,a:S.q.ph>=2?S.q.a:null,p:S.q.ph>=2?S.q.p:null}:null,ps:L.paused?1:0,sb:[...L.subs],cl:L.closed?1:0,ld:L.landed?1:0,fr:L.front?1:0,fu:L.full?1:0,sp:L.spin?1:0,cu:L.cut?1:0,tm:t?[t.left,t.run?1:0,t.started?1:0,t.done?1:0]:null,cf:L.confirm?{t:L.confirm.t,x:L.confirm.x,y:L.confirm.y}:null,off:offline()}}
/* gone = out of the room, or silent for 15 seconds (a phone says hello every 5). Once the champion is crowned nobody is waited for */
const offline=()=>{if(G.S.ph!=="show"||G.S.solo||["champ","closing","ended"].includes(step().tpl))return[];const m=seatPeers();return ids().filter(p=>{const x=m.get(p);return!x||Date.now()-(x.updatedAt||0)>15000})};
/* ---------- the show waits for a missing player: clocks, commercials, buttons and automatic moves all stop ---------- */
function holdCheck(){if(!G||!G.tv)return;const off=offline(),held=off.length>0,was=!!G.held;G.held=held;
  if(was!==held){const a=G.S.ad,playing=G.ads&&step().tpl==="ads"&&a&&a.ph==="play"&&!G.L.paused;if(held){SH.hush();G.L.talk=false;if(playing){G.ads.pause();G.adHeld=true}}else{if(G.adHeld&&playing)G.ads.resume();G.adHeld=false;fx("cheer")}}
  holdCard(off)}
function holdCard(off){let el=$("gnhold");if(!off.length||G.L.confirm){if(el){el.remove();G.holdSig=""}return}const root=$("gnlive");if(!root)return;const names=off.map(nameOf),sig=names.join()+G.S.nor;if(el&&sig===G.holdSig)return;G.holdSig=sig;
  if(!el){el=document.createElement("section");el.id="gnhold";el.setAttribute("role","alert");el.style.cssText="position:absolute;inset:0;z-index:40;background:#0D0B12F5;color:#F6EEDC;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;text-align:center;overflow:auto;font:900 clamp(14px,2vw,28px)/1.3 Nunito,sans-serif";root.appendChild(el)}
  const bt="min-height:44px;padding:0 18px;border:2px solid #4A455A;border-radius:99px;background:#24212F;color:#F6EEDC;font:900 14px Nunito,sans-serif;cursor:pointer";
  el.innerHTML=`<div style="font:400 clamp(24px,4.5vw,64px)/1.05 'Lilita One',sans-serif;color:#FFD23F">Show paused</div><div>Waiting for ${names.map(esc).join(", ")} to come back</div>${G.qr?`<div style="width:min(34vw,30vh,220px);min-width:110px;background:#fff;border-radius:12px;line-height:0;padding:6px">${G.qr.replace("<svg ",'<svg style="width:100%;height:auto" ')}</div>`:""}<div>Scan, or open Game Night and type <b style="color:#FFD23F">${esc(G.code.toUpperCase())}</b></div><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${G.S.nor?"":`<button data-o="solo" style="${bt}">Phone dead? Switch to TV only</button>`}<button data-o="end" style="${bt}">End the show</button></div>`}
/* an automatic move waits until everyone is back */
const whenBack=f=>{holdCheck();G.held?later(()=>whenBack(f),1000):f()};
/* ---------- host: what the phones sent ---------- */
function collect(){if(!G||!G.tv||G.S.solo)return;const S=G.S,L=G.L,m=seatPeers();
  if(S.ph==="lobby"){const list=[...m.values()].slice(0,MAXP);S.roster=list.map(p=>({id:p.presence.seat,nm:String(p.presence.nm).slice(0,14),lv:p.presence.lv||1,look:p.presence.look||null}));G.ready=new Set(list.filter(p=>p.presence.rdy).map(p=>p.presence.seat));if(S.remote&&!m.has(S.remote))S.remote=null}
  else{const s=step(),el=eligible(s),key=akey(S,s);if(el&&!L.closed)el.forEach(id=>{const p=m.get(id),a=p&&p.presence.act;if(!a||a.key!==key||!valid(s,a.v))return;if(s.tpl==="race"){if(!S.q||S.q.ph!==0||L.subs.has(id))return}G.H.pend[id]=a.v;if(!L.subs.has(id)){L.subs.add(id);if(L.order)L.order.push(id);fx("tick");save();if(s.tpl==="race"&&s.fin.every(f=>L.subs.has(f)))lockQ()}})}
  if(S.ph==="show"){const s=step();if(s.tpl==="loser"&&!L.spin){const p=m.get(s.lose),a=p&&p.presence.act;if(a&&a.v==="spin"&&a.key===akey(S,s))ORG.spin()}}
  const r=S.remote&&m.get(S.remote),c=r&&r.presence.cmd;if(c&&c.n&&c.n!==G.cmd.n){const first=G.cmd.n===undefined&&now()-c.n>8000;G.cmd.n=c.n;if(!first&&c.sid===(S.sid||null)&&ORG[c.a]&&!["closeRoom","quit","sound","full","solo"].includes(c.a))ORG[c.a](c.v)}}
/* ---------- host: moving through the show ---------- */
function startShow(){const S=G.S;if(S.roster.length<MINP)return;const go=()=>{S.ph="show";const lb=$("gnlobtv");if(lb)lb.remove();if(G.saySave)G.saySave();S.inp=G.ads?{ads:1}:{};window.GN_ON=true;startStage();enter("title",0)};if(S.solo)return go();const wait=S.roster.filter(r=>!G.ready.has(r.id)),q=AD.status();if(G.ads&&q.ok&&q.done<q.all&&!G.early)return ask("The commercials are still being saved",`${q.done} of ${q.all} are on this TV. Wait for all of them, or start now and the rest keep saving.`,"Start now",()=>{G.early=true;setTimeout(()=>G&&startShow(),0)});
  wait.length?ask(wait.length===1?"One player isn't ready":wait.length+" players aren't ready",wait.map(r=>r.nm).join(", ")+". Nobody can join after the show starts.","Start anyway",go):go()}
function startStage(){window.GN_ON=true;if(G.stage)return;try{G.stage=createStage({THREE,AV3,SH,el:$("gntv"),people:G.S.roster.map(r=>({id:r.id,nm:r.nm,look:r.look||{}}))});G.stage.snap=true;G.stage.play()}catch(e){console.error("Game Night stage",e);I.toast("This screen can't show the 3D studio. The show still works.")}}
function talk(line){if(!line)return;const L=G.L;L.talk=true;SH.speak(LINES[line].en,()=>{if(G&&G.L===L){L.talk=false;draw()}})}
function enter(sid,k=0,resumed){clearT();SH.hush();if(G.ads){G.ads.stop();if(G.stage)G.stage.play()}const S=G.S;S.sid=sid;S.k=k;const L=G.L=fresh();if(!resumed)G.H.pend={};let s=step();
  if(s.tpl==="draw"&&k===0&&!resumed){const o=ids();for(let a=o.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[o[a],o[b]]=[o[b],o[a]]}S.inp=Object.assign({},S.inp,{order:o});s=step()}
  Object.keys(G.H.pend).forEach(p=>L.subs.add(p));
  if(s.line&&!resumed){if(!s.hold){L.cut=true;later(()=>{L.cut=false;L.talk=false;SH.hush()},5600)}talk(s.line)}
  if(s.secs)L.timer=resumed&&G.H.tm?G.H.tm:{left:s.secs,run:false,started:false,done:false};
  if(s.tpl==="prep"||s.scn&&s.tpl==="play"){L.timer.run=!resumed;L.timer.started=true;runTimer()}else if(L.timer&&resumed){L.timer.run=false;runTimer()}
  if(["play","prep","duel"].includes(s.tpl)||SH.isMuted())SH.bedStop();else SH.bedStart();
  if(s.tpl==="suspense"){every(()=>L.beat++,4000);every(()=>fx("heart"),1300);later(()=>whenBack(next),60000)}
  if(s.tpl==="award")later(()=>{L.counted=true;fx("ding")},1100);
  if(G.ads){const n=eps().slice(at()).find(x=>x.tpl==="ads");if(n)AD.first(n.vids)}
  if(s.tpl==="ads")startAds(s,resumed);else if(!resumed)G.S.ad=null;if(s.tpl==="race")startRace(resumed);cueFx(s);collect();save();draw(true)}
function runTimer(){const L=G.L,t=L.timer;every(()=>{if(!t.run||G.held)return;t.left=Math.max(0,t.left-1);G.H.tm=t;if(t.left%10===0)save();if(t.left<=10&&t.left)fx("tick");if(!t.left){t.run=false;t.done=true;fx("drum");if(step().tpl==="prep")later(()=>whenBack(next),500)}},1000)}
function cueFx(s){const L=G.L;if(s.tpl==="draw")return drawTeams(s);if(s.tpl==="intro"){L.lit=false;return later(()=>{L.lit=true;fx("lamp");fx("cheer")},1100)}
  if(["judgeReveal","reveal"].includes(s.tpl)){[0,620,1240].forEach(t=>later(()=>fx("heart"),t));later(()=>fx("ding"),1950)}else if(["studio","judgeTotal","champ","finaleIntro"].includes(s.tpl))fx("cheer");else if(s.tpl==="title"||s.tpl==="teams")fx("drum");else if(s.tpl==="result")later(()=>fx("ooh"),2200)}
function drawTeams(s){const L=G.L,left=s.teams.slice(G.S.k).flatMap(t=>t.m);L.landed=L.front=false;let t=0,d=95,last="";while(t<3300){later(()=>{let a,b,n=0;do{a=left[Math.floor(Math.random()*left.length)];b=left[Math.floor(Math.random()*left.length)]}while(left.length>2&&(a===b||a+b===last)&&n++<20);last=a+b;L.race=[a,b];fx("tick")},t);t+=d;d*=1.1}later(()=>{L.landed=true;fx("lamp")},t+150);later(()=>{L.front=true;fx("cheer")},t+1500)}
function next(){const s=step(),S=G.S;G.L.confirm=null;if(s.n>1&&S.k+1<s.n){clearT();S.k++;cueFx(s);save();return draw()}const e=eps(),n=e[at()+1];if(n&&n.tpl!=="ended")enter(n.id,0)}
/* ---------- commercial break: studio, Malek, 3-2-1, the videos in order, welcome back ---------- */
const adTime=(s,i)=>adsLength(s.vids.slice(i)),onAir=L=>()=>G&&G.L===L;
function startAds(s,resumed){const S=G.S,L=G.L,ok=onAir(L),i=resumed&&S.ad&&S.ad.sid===s.id&&S.ad.ph!=="back"?S.ad.i:0;L.timer={left:adTime(s,i),run:false,started:true,done:false};if(!G.ads)return later(()=>whenBack(next),1500);
  G.ads.prepare(s.vids[i]);if(resumed&&S.ad&&S.ad.sid===s.id&&["play","back"].includes(S.ad.ph))return S.ad.ph==="back"?adBack(s):playAd(s,i);
  S.ad={sid:s.id,i:0,ph:"wide"};fx("cheer");later(()=>{S.ad={sid:s.id,i:0,ph:"say"};L.talk=true;let went=0;const go=()=>{if(went++||!ok()||S.ad.ph!=="say")return;L.talk=false;whenBack(()=>adCount(s))};SH.speak(LINES["ad"+s.slot].en,()=>setTimeout(go,500));later(go,17000)},2000)}
function adCount(s){clearT();SH.hush();SH.bedStop();const S=G.S,L=G.L,say=(t,ms)=>later(()=>{if(t.length>1)SH.speak(t);else{G.ads.number(t);fx("tick");SH.speak({3:"Three",2:"Two",1:"One"}[t])}},ms);S.ad={sid:s.id,i:0,ph:"count"};G.ads.count();fx("drum");say("Commercial break in",150);say("3",1900);say("2",2900);say("1",3900);later(()=>playAd(s,0),4900);draw()}
function playAd(s,i){clearT();SH.hush();SH.bedStop();const S=G.S,L=G.L,ok=onAir(L);L.paused=L.talk=false;S.ad={sid:s.id,i,ph:"play"};L.timer.run=true;L.timer.left=adTime(s,i);G.ads.play(s.vids[i],s.vids[i+1],why=>{if(!ok())return;if(why!=="ok")console.warn("Commercial "+s.vids[i]+" skipped: "+why);i+1<s.vids.length?playAd(s,i+1):adBack(s)});later(()=>{if(G.stage)G.stage.stop()},900);if(G.held){G.ads.pause();G.adHeld=true}
  every(()=>{const l=G.ads.left();if(l!=null)L.timer.left=Math.round(l)+adTime(s,i+1)},1000);save();draw()}
function adBack(s){clearT();SH.hush();const S=G.S,L=G.L,ok=onAir(L);L.paused=false;L.timer.run=false;L.timer.left=0;S.ad={sid:s.id,i:s.vids.length-1,ph:"back"};if(G.stage)G.stage.play();G.ads.back();SH.audioUnlock();fx("drum");save();
  later(()=>{G.ads.off();fx("cheer")},900);later(()=>{G.ads.open();if(!SH.isMuted())SH.bedStart();S.ad=Object.assign({},S.ad,{sub:1});L.talk=true;let went=0;const go=()=>{if(went++||!ok())return;L.talk=false;whenBack(next)};SH.speak(LINES["back"+s.slot%3].en,()=>setTimeout(go,900));later(go,13000)},3000);draw()}
function put(key,val){G.S.inp=Object.assign({},G.S.inp,{[key]:val})}
/* closing a form is the moment the values count */
function close(){const s=step(),L=G.L,o={};(eligible(s)||[]).forEach(p=>{if(L.subs.has(p)&&valid(s,G.H.pend[p]))o[p]=G.H.pend[p]});put(s.key,o);L.closed=true;save()}
/* ---------- races: comeback (first to 10) and finale (30 questions), one car step per correct answer ---------- */
async function bank(){const d=await(await fetch(new URL("./questions.json",import.meta.url))).json();return d.topics.lebanon?d.topics.lebanon.q:[]}
async function startRace(resumed){const g=G,s=step();if(!g.H.qs||g.H.qid!==s.id){try{const b=await bank();if(G!==g||step().id!==s.id)return;g.H.used=g.H.used||[];g.H.qs=lebanonQuiz(b,30,g.H.used);g.H.qid=s.id;g.H.used=g.H.used.concat(g.H.qs.map(q=>q.q))}catch(e){console.error("Game Night questions",e);g.L.paused=true;return I.toast("Couldn't load the questions. Check the internet, then press Resume the race.")}}if(!resumed||!g.S.q)g.S.q={i:0,c:s.fin.map(()=>0)};ask1()}
function ask1(){const S=G.S,s=step(),q=G.H.qs[S.q.i];G.L.subs=new Set();G.L.order=[];G.L.hold=G.L.note=null;G.H.pend={};S.q={i:S.q.i,c:S.q.c,ph:0,q:q.q,o:q.o,a:q.a,p:s.fin.map(()=>null)};G.L.left=QSEC;clearT();every(()=>{if(G.held||G.L.paused||G.L.hold||S.q.ph)return;if(--G.L.left<=0)lockQ();else if(G.L.left<=3)fx("tick")},1000);save();draw()}
function lockQ(){const S=G.S;if(!S.q||S.q.ph)return;const s=step(),p=s.fin.map(f=>G.H.pend[f]??null);S.q.ph=1;S.q.p=p;G.L.left=null;clearT();later(()=>{S.q.ph=2;fx("ding")},900);later(()=>{S.q.c=S.q.c.map((c,i)=>c+(p[i]===S.q.a?1:0));S.q.ph=3;if(p.includes(S.q.a))fx("cheer");save()},3000);later(moveOn,5200)}
/* who crossed first: the most correct, and if several cross on the same question, the fastest right answer */
export function raceWinner(fin,c,order=[]){const top=Math.max(...c),t=fin.filter((p,i)=>c[i]===top);return t.length<2?t[0]:order.find(p=>t.includes(p))||t[0]}
function moveOn(){const S=G.S,s=step();holdCheck();if(G.held||G.L.paused)return later(moveOn,500);const won=s.goal&&Math.max(...S.q.c)>=s.goal;if(!won&&S.q.i+1<G.H.qs.length){S.q={i:S.q.i+1,c:S.q.c};return ask1()}if(s.goal)put("cb",{w:raceWinner(s.fin,S.q.c,G.L.order),c:S.q.c});else put("race",S.q.c);enter(eps()[at()+1].id)}
/* ---------- host controls: the TV itself, or the phone that holds the remote ---------- */
const ask=(t,x,y,f)=>{G.L.confirm={t,x,y,f};draw()};
const ORG={start:()=>startShow(),next(){const s=step(),L=G.L,T=L.timer;if(L.cut||s.tpl==="ads"||s.tpl==="race"||s.tpl==="suspense"&&false)return;if(s.tpl==="draw"&&!L.front||["wheel","loser"].includes(s.tpl)&&!L.full||["play","duel"].includes(s.tpl)&&T&&!T.done||eligible(s)&&eligible(s).length&&!L.closed)return;next()},
  skipstep(){const n=eps()[at()+1];if(n)enter(n.id)},skipcut(){G.L.cut=false;G.L.talk=false;SH.hush();draw()},
  name(v){const s=step();if(!s.nk)return;put("names",Object.assign({},G.S.inp.names,{[s.nk]:String(v||"").trim().slice(0,22)}));save();draw()},
  tstart(v){if(typeof v==="string")ORG.name(v);const t=G.L.timer;if(!t||t.started)return;t.started=t.run=true;SH.bedStop();runTimer();draw()},tpause(){const t=G.L.timer;if(t&&!t.done){t.run=!t.run;save();draw()}},
  tstop(){if(step().scn||!G.L.timer)return;ask("Stop the timer?","The countdown ends now for everyone.","Stop the timer",()=>{const t=G.L.timer;t.run=false;t.done=true;fx("drum")})},tadd(){G.L.timer={left:1800,run:false,started:false,done:false};draw()},
  close(){const s=step(),L=G.L,m=(eligible(s)||[]).filter(p=>!L.subs.has(p));m.length?ask(m.length===1?"One player hasn't sent yet":m.length+" players haven't sent yet",m.map(nameOf).join(", ")+". "+(s.tpl==="judge"?"They'll count as the average of the other judges.":s.tpl==="scores"?"They'll get 0 for this chapter.":"Their vote won't count."),"Close anyway",close):(close(),draw())},
  reopen(){G.L.closed=false;draw()},rpause(){G.L.paused=!G.L.paused;if(G.H.qid!==step().id){G.L.paused=false;startRace()}draw()},
  adpause(){const L=G.L,s=step();if(s.tpl!=="ads"||!G.ads||G.S.ad.ph!=="play")return;L.paused=!L.paused;L.timer.run=!L.paused;L.paused?G.ads.pause():G.ads.resume();draw()},
  adskip(){const s=step(),a=G.S.ad;if(s.tpl!=="ads"||!G.ads||a.ph==="back")return;a.ph!=="play"?playAd(s,0):a.i+1<s.vids.length?playAd(s,a.i+1):adBack(s)},adskipall(){const s=step();if(s.tpl==="ads"&&G.ads&&G.S.ad.ph!=="back")adBack(s)},adresume(){if(step().tpl==="ads")next()},
  spin(){const L=G.L,s=step();if(L.spin||!["wheel","loser"].includes(s.tpl))return;if(s.tpl==="loser")put("pun",Object.assign({},G.S.inp.pun,{[s.pkey]:s.pool[Math.floor(Math.random()*s.pool.length)]}));if(s.tpl==="wheel")put("scn",Object.assign({},G.S.inp.scn,{[s.ti]:s.pool[Math.floor(Math.random()*s.pool.length)]}));L.spin="s"+now();fx("drum");later(()=>{L.landed=true;fx("ooh")},4700);later(()=>{L.full=true;if(s.tpl==="loser"){L.timer={left:PUNSECS,run:true,started:true,done:false};G.H.tm=L.timer;runTimer()}},6700);save();draw()},
  end(){ask("End the show?","Everyone stops here, nobody is champion and no coins are given.","End the show",()=>{G.S.end=G.S.sid;setTimeout(()=>G&&enter("ended"),0)})},
  yes(){const c=G.L.confirm;if(!c)return;G.L.confirm=null;c.f();draw()},no(){G.L.confirm=null;draw()},
  sound(){SH.setMuted(!SH.isMuted());if(SH.isMuted()){SH.hush();SH.bedStop()}else{SH.audioUnlock();if(!G.S.ad||G.S.ad.ph!=="play")SH.bedStart()}if(G.ads)G.ads.mute(SH.isMuted());G.hc="";draw()},full(){const d=document;if(d.fullscreenElement)d.exitFullscreen();else $("gnlive").requestFullscreen?.().catch(()=>{})},
  solo(){const S=G.S;if(S.ph==="lobby")return soloSetup();if(S.nor)return;if(S.solo){S.solo=false;G.hc="";collect();return draw(true)}ask("Switch to TV only?","Phones stop counting. You type every score on this screen. All scores and eliminations stay.","Switch",()=>{S.solo=true;S.remote=null;G.hc="";save()})},
  quit(){leaveAsk()}};
/* while someone is missing only these still work, from the TV or the remote */
for(const k of Object.keys(ORG)){const f=ORG[k];if(!["sound","full","solo","end","yes","no","quit"].includes(k))ORG[k]=(...a)=>{holdCheck();if(!G.held)return f(...a)}}
/* "Close the room" ends it for everyone, so only the TV can press it */
ORG.closeRoom=()=>leave();
const nameOf=p=>{const r=(G.S||{roster:[]}).roster.find(x=>x.id===p);return r?r.nm:"Player"},rosterOf=p=>G.S.roster.find(x=>x.id===p)||{};
function facts(R,S){R.name=nameOf;R.face=p=>pic?pic(rosterOf(p).look):"";R.color=p=>LOOKS.colors.player(Math.max(0,S.roster.findIndex(r=>r.id===p)));R.level=p=>rosterOf(p).lv||1;R.code=G.code.toUpperCase();R.remote=S.remote;R.gname=S.ph==="show"&&S.sid?((S.inp.names||{})[step(S).nk]||""):"";return R}
/* the live race dresses the sample race screens with the real question */
function raceView(s,q,R){if(s.tpl!=="race")return{s,k:null};const z=s.fin.map(()=>0);if(!q||!q.o||q.c.length!==s.fin.length)return{s:Object.assign({},s,{c0:z,c1:z,ok:[],pick:[]}),k:0};R.question={q:q.q,o:q.o,a:q.a};R.qn=q.i+1;return{s:Object.assign({},s,{c0:q.c,c1:q.c,ok:(q.p||[]).map(x=>x!=null&&x===q.a),pick:q.p||[]}),k:q.ph||0}}
/* ---------- drawing ---------- */
function draw(force){if(!G)return;if(G.tv){holdCheck();drawTv(force)}else drawPhone(force)}
function drawTv(force){const S=G.S,L=G.L,R=facts(Object.assign({},L),S);R.qr=G.qr;R.ready=G.ready||new Set();R.offline=offline();R.ad=S.ad;R.left=L.left;let s=S.ph==="lobby"?{tpl:"lobby",active:ids(),out:[],tot:{},n:1,name:"Lobby",group:"",live:true}:step(),k=S.k||0;R.question=R.question||{q:"Getting the questions ready",o:["","","",""],a:-1};
  if(s.tpl==="ended"&&S.end){const e=eps().find(x=>x.id===S.end);R.endTot=e?e.tot:s.tot}
  if(S.ph==="lobby"){if(!G.lob)G.lob=lobbyView($("gnlive"),{k:S.lk||lookTurn(),code:G.code.toUpperCase(),poses:pose,joined:()=>fx(S.lk==="hole"?"ooh":"ding")});G.lob.draw({players:S.roster.map(r=>({id:r.id,nm:r.nm,look:r.look||{},rdy:R.ready.has(r.id),remote:S.remote===r.id})),qr:G.qr,sound:!SH.isMuted(),min:MINP,ask:L.confirm});return publish()}
  if(G.lob){G.lob.stop();G.lob=null}
  R.eligible=eligible(s);const rv=raceView(s,S.q,R);s=rv.s;if(rv.k!=null)k=rv.k;const v=tv(s,k,R);
  if(S.solo){v.html=v.html.replace("Answer on your phones","Shout your name to answer");const d=v.view.led;if(d&&d.sub&&/on your phone/.test(d.sub))d.sub=s.tpl==="judge"?"Say your score out loud, 1 to 10":"Tell the host your score"}
  if(v.html!==G.ui||force){G.ui=v.html;$("gnui").innerHTML=v.html}if(v.bg!==G.bg){G.bg=v.bg;const b=$("gnbg"),m=b.firstChild;b.className=v.bg?"on":"";m.className="";if(v.bg){m.onload=()=>m.className="in";m.src=v.bg}else m.removeAttribute("src")}if(G.stage){v.view.snap=G.stage.snap;G.stage.snap=false;G.stage.apply(v.view)}
  let c;{const t=document.createElement("template");t.innerHTML=organizer(s,k,R);const o=t.content.querySelector(".cf")||t.content.querySelector(".obs");o.classList.remove("cf");o.classList.add("obs");if(!L.confirm)o.insertAdjacentHTML("beforeend",`<button class="w" data-o="sound">${SH.isMuted()?"Sound off":"Sound on"}</button><button class="w" data-o="full">Full screen</button>${["closing","ended"].includes(s.tpl)||S.nor||!I.solo&&!S.solo?"":`<button class="w" data-o="solo">${S.solo?"Use phones again":"TV only"}</button>`}${["closing","ended"].includes(s.tpl)?"":`<button class="w" data-o="end">End</button>`}`);c=o.outerHTML}
  const typing=document.activeElement&&document.activeElement.id==="gname"&&$("hc").contains(document.activeElement);if(c!==G.hc&&!typing){G.hc=c;$("hc").innerHTML=c;if($("gname"))$("gname").value=R.gname}
  soloPanel();publish()}
function publish(){const st=pubState(),sig=JSON.stringify(Object.assign({},st,{tm:st.tm&&st.tm.slice(1)}));if(sig!==G.sig){G.sig=sig;pub({st})}}
/* ---------- phone ---------- */
async function join(code){busy("Joining "+code.toUpperCase());let R;try{R=await open(code);await loadArt()}catch(e){console.error("Game Night join",e);return home("Couldn't join. Check the code and your internet.")}
  /* a refresh keeps the seat (tab memory), and so does reopening Judos on the same phone (saved memory) */
  let tabSeat=null;try{tabSeat=sessionStorage.getItem("gn-seat-"+code)}catch(e){}const seat=tabSeat||store.get("gn-seat-"+code)||"s"+Math.random().toString(36).slice(2,10);G={tv:false,R,code,seat,me:{},ph:null,mode:0,t0:now(),S:null,mine:null,mkey:"",tmAt:0,paid:null,sure:!!tabSeat};if(!store.get("gn-seat-"+code))store.set("gn-seat-"+code,seat);keepSeat();const look=I.look();
  pub({nm:(I.nick()||"Player").slice(0,14),lv:I.level(),look:slim(look),seat,jt:now(),hb:now(),rdy:false});shell("ph");R.onPeers(onHost);G.beat=setInterval(()=>{if(!G)return;pub({hb:now()});onHost()},5000);G.sec=setInterval(()=>draw(),1000);bind();awake();draw(true)}
const keepSeat=()=>{try{sessionStorage.setItem("gn-seat-"+G.code,G.seat)}catch(e){}};
/* send only what differs from the default avatar */
function slim(l){const o={};if(l&&AV3)Object.keys(AV3.clean(l)).forEach(k=>{if(l[k]!=null&&l[k]!==AV3.DEF[k])o[k]=l[k]});return o}
function onHost(){if(!G||G.tv)return;const h=hostPeer();
  /* two open tabs with one saved seat: the later one takes a new seat */
  const twin=peers().find(p=>!p.sameTab&&p.presence.seat===G.seat&&(p.presence.jt||0)<(mePres().jt||0)&&now()-(p.updatedAt||0)<9000);if(twin&&!G.sure&&!(h&&h.presence.st.ph==="show")){G.seat="s"+Math.random().toString(36).slice(2,10);pub({seat:G.seat});keepSeat();G.sure=true}
  if(h){G.seen=now();G.S=h.presence.st;reclaim(G.S);const t=G.S.tm,sig=JSON.stringify(t);if(sig!==G.tmSig){G.tmSig=sig;G.tmAt=now()}window.GN_ON=G.S.ph==="show"}pay();draw()}
function reclaim(S){if(S.ph!=="show"||S.roster.some(r=>r.id===G.seat))return;const nm=String(mePres().nm||"").trim().toLowerCase(),r=nm&&nm!=="player"&&S.roster.filter(r=>(S.off||[]).includes(r.id)&&r.nm.trim().toLowerCase()===nm);if(!r||r.length!==1)return;G.seat=r[0].id;G.sure=true;keepSeat();store.set("gn-seat-"+G.code,G.seat);pub({seat:G.seat})}
const mePres=()=>{const m=G.R.peers().find(p=>p.sameTab);return m?m.presence:{}};
function drawPhone(force){const S=G.S,h=hostPeer(),el=$("gnph");if(!el)return;let o,remote=false;const R=facts(fresh(),S||{roster:[],inp:{}});R.ready=new Set(peers().filter(p=>p.presence.rdy).map(p=>p.presence.seat));
  if(S&&S.ph==="show"&&["champ","closing"].includes(step(S).tpl)&&THREE)try{R.cup=cupPicture(THREE,AV3)}catch(e){console.error("Game Night cup",e)}
  const wrap=(t,x)=>({tone:"",html:`<header>${LOGO}</header><main><div class="big"><h2>${t}</h2><p>${x}</p></div><button class="pb w" data-a="go">Back to Judos</button></main>`});
  const lost=!h&&(!G.seen||now()-G.seen>6000);
  if(!S)o=now()-G.t0<6000?{tone:"",html:`<header>${LOGO}</header><main><div class="big"><div class="spin"></div><h2>Joining</h2></div></main>`}:wrap("No show here","No TV is open with the code "+esc(G.code.toUpperCase())+". Check it and try again.");
  else if(lost)o={tone:"",html:`<header>${LOGO}</header><main><div class="big"><div class="spin"></div><h2>Waiting for the TV</h2><p>Your seat and score are saved. Keep this screen open.</p></div></main>`};
  else if(S.solo&&S.ph==="show"&&!["champ","closing","ended"].includes(step(S).tpl))o={tone:"",html:`<header>${LOGO}</header><main><div class="big"><h2>TV only now</h2><p>The host types everything on the TV, so just play. Keep this screen open to get your coins at the end.</p></div></main>`};
  else if(S.ph==="lobby"){const inn=S.roster.some(r=>r.id===G.seat);o=inn||S.roster.length<MAXP?phone({tpl:"lobby",active:S.roster.map(r=>r.id),out:[],n:1},0,G.seat,Object.assign(R,inn?{}:{name:()=>mePres().nm||"Player",face:()=>pic(mePres().look)})):wrap("This room is full","Game Night has room for 10 players.")}
  else if(S.ph==="show"&&(S.off||[]).length&&S.roster.some(r=>r.id===G.seat)&&!(S.remote===G.seat&&G.mode))o={tone:"",html:`<header>${LOGO}</header><main><div class="big"><div class="spin" aria-hidden="true"></div><h2>Show paused</h2><p>Waiting for ${S.off.map(p=>esc(p===G.seat?"you":R.name(p))).join(", ")}. Keep this screen open.</p></div></main>`};
  else if(!S.roster.some(r=>r.id===G.seat))o=wrap("The show already started","Ask the host to open a new room for the next one.");
  else{let s=step(S),k=S.k||0;const key=akey(S,s);if(G.mkey!==key){G.mkey=key;G.mine=null;G.sent=null}const t=S.tm;Object.assign(R,{ad:S.ad,subs:new Set(S.sb||[]),closed:!!S.cl,landed:!!S.ld,front:!!S.fr,full:!!S.fu,spin:S.sp?"x":null,cut:!!S.cu,confirm:S.cf,paused:!!S.ps,offline:S.off||[],eligible:eligible(s),mine:G.sent!=null?G.sent:G.mine,timer:t?{left:t[1]?Math.max(0,t[0]-Math.floor((now()-G.tmAt)/1000)):t[0],run:!!t[1],started:!!t[2],done:!!t[3]}:null});
    if(G.sent!=null)R.subs.add(G.seat);R.question={q:"Get ready",o:["","","",""],a:-1};const rv=raceView(s,S.q,R);s=rv.s;if(rv.k!=null)k=rv.k;
    remote=S.remote===G.seat;o=remote&&G.mode?{tone:"org",html:organizer(s,k,R).replace('data-o="closeRoom" >Close the room','disabled>Close the room on the TV')}:phone(s,k,G.seat,R);if(s.tpl==="race"&&k===0&&!(S.q&&S.q.o)&&!(remote&&G.mode))o=phone(Object.assign({},s,{tpl:"finaleIntro"}),0,G.seat,R)}
  const bar=`<div class="bar2">${remote?`<button class="on" data-m="1">${G.mode?"Back to my phone":"Open the host remote"}</button>`:"<span></span>"}<button data-m="leave">Leave</button></div>`,html=o.html.replace("</header>","</header>"+bar),sig=o.tone+html;
  if(sig!==G.ph||force){const a=document.activeElement,typing=a&&el.contains(a)&&a.tagName==="INPUT",keep=typing?{id:a.id,v:a.value}:null,ps=$("pscore")&&$("pscore").value;if(keep&&keep.id==="gname"&&html.includes('id="gname"')&&!force)return;G.ph=sig;el.className="gph dk "+o.tone+(S&&S.ph==="lobby"&&S.lk&&!o.tone?" gp gp-"+S.lk:"");el.innerHTML=html;if($("pscore")&&ps&&G.skey===G.mkey)$("pscore").value=ps;G.skey=G.mkey;if($("gname"))$("gname").value=R.gname;if(keep&&$(keep.id))$(keep.id).focus()}}
/* coins: once per phone, only when a champion was really crowned */
function pay(){const S=G.S;if(!S||S.ph!=="show"||G.paid===S.gid||!S.roster.some(r=>r.id===G.seat))return;const s=step(S);if(!["champ","closing"].includes(s.tpl))return;G.paid=S.gid;if(s.win===G.seat&&store.get("gn-cup-last")!==S.gid){store.set("gn-cup-last",S.gid);store.set("gn-cups",(store.get("gn-cups")||0)+1)}try{I.grant("gamenight:"+S.gid,prizeFor(s,G.seat))}catch(e){console.error("Game Night coins",e)}}
const err=t=>{const e=$("gnph")&&$("gnph").querySelector(".err");if(e)e.textContent=t};
const PH={go(){leave()},ready(){pub({rdy:!mePres().rdy});setTimeout(()=>draw(),30)},minus(){bump(-1)},plus(){bump(1)},spin(){pub({act:{key:akey(G.S,step(G.S)),v:"spin"}})},
  submit(){const S=G.S,s=step(S);let v=G.mine;if(s.tpl==="scores"){const x=$("pscore").value.trim();if(!/^\d{1,4}$/.test(x))return err("Enter a whole number from 0 to 9999");v=Number(x)}if(v==null)return err("Pick one first");if(!valid(s,v))return err("Pick one first");G.sent=v;pub({act:{key:akey(S,s),v}});draw()}};
const bump=d=>{const e=$("pscore");e.value=Math.max(0,Math.min(9999,(parseInt(e.value,10)||0)+d));err("")};
/* ---------- input ---------- */
function bind(){const o=$("gnlive");if(G.tv){const t=$("gntv");let h;const wake=()=>{t.classList.add("awake");clearTimeout(h);h=setTimeout(()=>t.classList.remove("awake"),3500)};["pointermove","pointerdown"].forEach(k=>t.addEventListener(k,wake));addEventListener("keydown",keys);
    o.addEventListener("click",e=>{if(!G)return;const b=e.target.closest("[data-o]");if(b&&!b.disabled){const a=b.dataset.o,n=$("gname");return ORG[a]&&ORG[a](a==="tstart"&&n?n.value:undefined)}const r=e.target.closest("[data-seat]");if(r&&G.S.ph==="lobby"){G.S.remote=G.S.remote===r.dataset.seat?null:r.dataset.seat;draw()}});o.addEventListener("change",e=>{if(e.target.id==="gname")ORG.name(e.target.value)})}
  else{o.addEventListener("click",e=>{if(!G)return;const b=e.target.closest("button");if(!b||b.disabled)return;const d=b.dataset;if(d.m==="leave")return leaveAsk();if(d.m){G.mode=G.mode?0:1;return draw()}if(d.o){const n=$("gname");return pub({cmd:{n:now(),a:d.o,sid:G.S.sid||null,v:d.o==="tstart"&&n?n.value:null}})}if(d.a)return PH[d.a]&&PH[d.a]();if(d.pick!=null){G.mine=/^\d+$/.test(d.pick)?Number(d.pick):d.pick;draw()}});
    o.addEventListener("input",()=>err(""));o.addEventListener("change",e=>{if(e.target.id==="gname")pub({cmd:{n:now(),a:"name",sid:G.S.sid||null,v:e.target.value}})})}}
const keys=e=>{if(!G||!G.tv||e.target.matches("input"))return;if(e.key==="m")ORG.sound();if(e.key==="f")ORG.full()};
document.addEventListener("visibilitychange",awake);
function leaveAsk(){const live=G.S&&G.S.ph==="show"&&!["closing","ended"].includes((step(G.S)||{}).tpl);if(live&&!confirm(G.tv?"Close the show on this TV? You can resume it from the Game Night tab for 6 hours.":"Leave the show? You can come back with the same code on this phone."))return;leave()}
function leave(){if(!G)return;const g=G;if(g.tv&&(g.S.ph==="lobby"||["closing","ended"].includes(step().tpl)))store.del("gn-host");G.T&&clearT();clearInterval(g.beat);clearInterval(g.sec);removeEventListener("keydown",keys);if(g.offSave)g.offSave();if(g.ads)g.ads.destroy();if(g.stage)g.stage.destroy();if(g.lob)g.lob.stop();if(g.tv)lookTurn(true);SH.hush();SH.bedStop();try{g.R.leave()}catch(e){}try{lock&&lock.release()}catch(e){}G=null;window.GN_ON=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});const o=$("gnlive");if(o)o.remove();I.goTab("gamenight");if(I.ns)home()}
export const _test={get G(){return G},ORG,draw,enter,step,eps,put,start:startShow};
