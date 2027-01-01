/* WEDDING CRASHERS · rooms, on the same Firebase project and in the same rooms/<name>/<phone> shape as every other Judos game.
   Each phone moves its own person and says where it is. The person who has been in the room longest is the host, and the host's phone is the referee.
   Everything the referee knows is shared, so when the host leaves, the next phone carries on with the same match. */
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
export const MAXP=16,TVS=2;const LET="ABCDEFGHJKLMNPRSTUVWXYZ",OPEN="rooms/wedding-open";let F=null,off=0;
export const now=()=>Date.now()+off;
export const clock=()=>now()/1000%36000;
export const since=(a,b=clock())=>{let d=b-a;if(d<-18000)d+=36000;if(d>18000)d-=36000;return d};
/* private letters and the referee's own notes are not readable at a glance for somebody who watches the line. This is a curtain, not a lock: Judos has no server of its own */
const KEY="wc-confetti-7";const mixs=s=>{let r="";for(let i=0;i<s.length;i++)r+=String.fromCharCode(s.charCodeAt(i)^KEY.charCodeAt(i%KEY.length)&31);return r},seal=o=>btoa(mixs(unescape(encodeURIComponent(JSON.stringify(o))))),open=s=>{try{return JSON.parse(decodeURIComponent(escape(mixs(atob(s)))))}catch(e){return null}};
const late=(p,ms,m)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error(m)),ms))]),SLOW="The server is not answering. Try again.";
async function init(){if(F)return F;const fb=window.firebase;if(!fb)throw new Error("Couldn't load the online part. Check your internet and reload.");if(!fb.apps.length)fb.initializeApp(CONFIG);
  const u=(globalThis.JUSER&&await globalThis.JUSER(fb.auth()))||fb.auth().currentUser||(await late(fb.auth().signInAnonymously(),12000,SLOW)).user,db=fb.database();await late(new Promise(r=>db.ref(".info/serverTimeOffset").on("value",s=>{off=+s.val()||0;r()})),8000,SLOW).catch(()=>{});return F={uid:u.uid,db,TS:fb.database.ServerValue.TIMESTAMP}}
export const cleanCode=s=>String(s||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4);
export const pidOf=uid=>{let h=5381;for(const c of String(uid))h=(h*33^c.charCodeAt(0))>>>0;return"u"+h.toString(36)};
/* rooms that anybody may join */
export async function findOpen(friends){const f=await init(),v=(await late(f.db.ref(OPEN).once("value"),10000,SLOW)).val()||{},l=[];for(const k in v){try{const o=JSON.parse(v[k].p);if(cleanCode(k)===k&&k.length===4&&o.n<o.cap&&!o.play&&now()-(+v[k].t||0)<50000)l.push({code:k,...o})}catch(e){}}return l.sort((a,b)=>b.n-a.n)}
export async function enter(code,meta,cb,check){const f=await init(),make=!code;let ref,first;
  for(let i=0;i<8;i++){if(make)code=Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join("");ref=f.db.ref("rooms/wedding-"+code);first=(await late(ref.once("value"),10000,SLOW)).val()||{};if(!make||!Object.keys(first).length)break}
  const metas=Object.keys(first).filter(k=>k.endsWith("_m")).map(k=>{try{return JSON.parse(first[k].p)}catch(e){return null}}).filter(Boolean),pid=pidOf(f.uid);
  if(!make){if(!metas.length)throw new Error("No room with the code "+code+". Check it with your friend.");const ppl=metas.filter(m=>!m.tv),h=ppl.sort((a,b)=>a.jt-b.jt)[0]||metas[0],mine=metas.some(m=>m.pid===pid),cap=h.set&&h.set.cap||MAXP;if(!meta.tv&&ppl.length>=cap&&!mine)throw new Error("That room is full ("+cap+" players).");if(check){const e=check(h,mine);if(e)throw new Error(e)}}
  let my=pid;for(let k=2;metas.some(m=>m.pid===my)&&Object.keys(first).some(q=>{try{return q.endsWith("_m")&&JSON.parse(first[q].p).pid===my&&now()-(+first[q].t||0)<4e3}catch(e){return false}});k++)my=pid+"x"+k;
  const id="k"+Math.random().toString(36).slice(2,9)+(Date.now()%1e7).toString(36),R=k=>ref.child(id+k),P=new Map(),own=new Set(["","_m"]);
  let keep=null,alive=true,online=true,mine={...meta,pid:my,jt:Math.round(now())},wait=null,lastS=0,lastTxt="",pend=null,fails=0;const T={};
  const wr=(k,o)=>{if(!own.has(k)){own.add(k);R(k).onDisconnect().remove().catch(()=>{})}return R(k).set({by:f.uid,p:JSON.stringify(o),t:f.TS})};
  const oops=e=>{console.error("wedding room",e);if(alive&&++fails===3)cb.error&&cb.error("Your moves aren't reaching the room. Check your internet.")},fine=()=>{fails=0};
  const hook=()=>{for(const k of own)R(k).onDisconnect().remove().catch(()=>{})},put=()=>wr("_m",mine).then(fine);
  /* a TV never referees while there is a phone */const host=()=>{let b=mine.tv?[9e15,"~"]:[mine.jt,id];for(const p of P.values())if(p.m&&!p.m.tv&&(p.m.jt<b[0]||p.m.jt===b[0]&&p.id<b[1]))b=[p.m.jt,p.id];return b[1]==="~"?id:b[1]};
  const read=s=>{const v=s.val();if(!alive||!v||typeof v.p!=="string")return;const m=/^(k[a-z0-9]+?)(?:_([mbwvxs])(k[a-z0-9]+)?)?$/.exec(s.key);if(!m||m[1]===id)return;let o;try{o=JSON.parse(v.p)}catch(e){return}const pid=m[1],k=m[2];if(k==="v"){if(m[3]===id)cb.signal&&cb.signal(pid,o);return}if(k==="x"){if(m[3]===id)cb.note&&cb.note(pid,open(o));return}if(k==="s"){keep=o;return}
    let p=P.get(pid);if(!p)P.set(pid,p={id:pid,m:null});if(k==="m"){if(typeof o!=="object"||!o)return;const fresh=!p.m;p.m=o;cb.meta&&cb.meta(p,fresh)}else if(k==="b"){Array.isArray(o)&&cb.crowd&&cb.crowd(p,o)}else if(k==="w"){o&&cb.world&&cb.world(p,o)}else if(Array.isArray(o))cb.state&&cb.state(p,o)};
  const gone=s=>{const m=/^(k[a-z0-9]+)_m$/.exec(s.key);if(!m)return;const p=P.get(m[1]);if(p){P.delete(m[1]);cb.left&&cb.left(p)}};
  const con=f.db.ref(".info/connected"),onCon=s=>{const v=s.val()===true;if(!alive)return;if(v&&!online){flying=0;hook();put().catch(oops);lastTxt=""}if(v!==online){online=v;cb.online&&cb.online(v)}};
  hook();await late(put(),10000,SLOW);ref.on("child_added",read);ref.on("child_changed",read);ref.on("child_removed",gone);con.on("value",onCon);
  let flying=0;const flush=()=>{wait=null;if(!alive||!pend)return;/* a weak line: do not pile up old places, wait and send only the newest */if(online&&flying>=10){wait=setTimeout(flush,60);return}const t=JSON.stringify(pend.slice(1));if(t===lastTxt&&performance.now()-lastS<1000)return;lastTxt=t;lastS=performance.now();flying++;wr("",pend).then(()=>{fine();flying--},e=>{flying--;oops(e)});pend=null};
  let adv=null,advT=0;const api={code,id,pid:my,uid:f.uid,make,peers:P,get host(){return host()},get isHost(){return host()===id},get online(){return online},
    send(a,ms=110){pend=a;if(!wait)wait=setTimeout(flush,Math.max(0,ms-(performance.now()-lastS)))},
    /* the referee's two messages: people it moves (often) and the state of the world (when it changes) */
    fast(a,ms=150){const n=performance.now();if(n-(T.b||0)<ms)return;T.b=n;wr("_b",a).catch(oops)},
    world(o,force){const n=performance.now();if(!force&&n-(T.w||0)<170)return false;T.w=n;wr("_w",o).then(fine).catch(oops);return true},
    quiet(){for(const k of ["_b","_w","_s",...[...own].filter(k=>k.startsWith("_x"))])if(own.has(k)){R(k).remove().catch(()=>{});own.delete(k)}},
    /* the referee tells one phone something the others must not show */note(to,o){wr("_x"+to,seal(o)).catch(oops)},
    backup(o){wr("_s",seal(o)).catch(oops)},get kept(){return keep&&open(keep)},signal(to,o){wr("_v"+to,o).catch(oops)},meta(o){Object.assign(mine,o);put().catch(oops)},get mine(){return mine},
    /* the public list */
    advertise(o){const r=f.db.ref(OPEN+"/"+code);if(!o){if(adv){adv=null;r.onDisconnect().cancel().catch(()=>{});r.remove().catch(()=>{})}return}const t=JSON.stringify(o);if(t===adv&&performance.now()-advT<15000)return;if(!adv)r.onDisconnect().remove().catch(()=>{});adv=t;advT=performance.now();r.set({by:f.uid,p:t,t:f.TS}).catch(oops)},
    leave(){if(!alive)return;api.advertise(null);alive=false;clearTimeout(wait);ref.off("child_added",read);ref.off("child_changed",read);ref.off("child_removed",gone);con.off("value",onCon);for(const k of [...own].filter(k=>k!=="_m").concat("_m")){R(k).onDisconnect().cancel().catch(()=>{});R(k).remove().catch(()=>{})}}};
  return api}
