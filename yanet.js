/* Ya Ard Nsha2e · rooms. Each phone moves its own player and shares it about 11 times a second. Platforms and beams follow the server clock,
   so they need no messages at all. The person who has been in the room longest is the host, and the host's phone is the referee.
   Uses the same Firebase project and the same rooms/<name>/<phone> shape as every other Judos game. */
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
export const MAXP=10;
const LET="ABCDEFGHJKLMNPRSTUVWXYZ";
let F=null,off=0;
export const now=()=>Date.now()+off;
/* one shared clock in seconds. It starts again every 10 hours, which keeps the numbers small and exact */
export const clock=()=>now()/1000%36000;
const late=(p,ms,m)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error(m)),ms))]);
async function init(){if(F)return F;const fb=window.firebase;if(!fb)throw new Error("Couldn't load the online part. Check your internet and reload.");
  if(!fb.apps.length)fb.initializeApp(CONFIG);
  const u=(globalThis.JUSER&&await globalThis.JUSER(fb.auth()))||fb.auth().currentUser||(await late(fb.auth().signInAnonymously(),12000,"The server is not answering. Try again.")).user,db=fb.database();
  await late(new Promise(r=>db.ref(".info/serverTimeOffset").on("value",s=>{off=+s.val()||0;r()})),8000,"The server is not answering. Try again.").catch(()=>{});
  return F={uid:u.uid,db,TS:fb.database.ServerValue.TIMESTAMP}}
export const cleanCode=s=>String(s||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4);
export async function enter(code,meta,cb){const f=await init(),make=!code;let ref,first;
  for(let i=0;i<6;i++){if(make)code=Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join("");ref=f.db.ref("rooms/yaard-"+code);first=(await late(ref.once("value"),10000,"The server is not answering. Try again.")).val()||{};if(!make||!Object.keys(first).length)break}
  const here=Object.keys(first).filter(k=>k.endsWith("_m"));
  if(!make&&!here.length)throw new Error("No room with the code "+code+". Check it with your friend.");
  if(here.length>=MAXP)throw new Error("That room is full (10 players).");
  const id="k"+Math.random().toString(36).slice(2,9)+(Date.now()%1e7).toString(36),sR=ref.child(id),mR=ref.child(id+"_m"),bR=ref.child(id+"_b"),P=new Map();
  let alive=true,online=true,mine={...meta,jt:Math.round(now())},wait=null,lastS=0,lastB=0,lastTxt="",pend=null,fails=0;
  const wr=(r,o)=>r.set({by:f.uid,p:JSON.stringify(o),t:f.TS});
  const oops=e=>{console.error("yaard room",e);if(alive&&++fails===3)cb.error&&cb.error("Your moves aren't reaching the room. Check your internet.")};
  const hook=()=>{sR.onDisconnect().remove().catch(()=>{});mR.onDisconnect().remove().catch(()=>{});bR.onDisconnect().remove().catch(()=>{})};
  const put=()=>wr(mR,mine).then(()=>{fails=0});
  const host=()=>{let b=[mine.jt,id];for(const p of P.values())if(p.m&&(p.m.jt<b[0]||p.m.jt===b[0]&&p.id<b[1]))b=[p.m.jt,p.id];return b[1]};
  const read=s=>{const k=s.key,v=s.val();if(!alive||!v||typeof v.p!=="string")return;const isM=k.endsWith("_m"),isB=k.endsWith("_b"),pid=isM||isB?k.slice(0,-2):k;if(pid===id)return;let o;try{o=JSON.parse(v.p)}catch(e){return}
    let p=P.get(pid);if(!p)P.set(pid,p={id:pid,m:null});if(isB){if(Array.isArray(o))cb.crowd&&cb.crowd(p,o)}else if(isM){const fresh=!p.m;p.m=o;cb.meta&&cb.meta(p,fresh)}else if(Array.isArray(o)&&o.every(n=>n===null||typeof n==="string"||Number.isFinite(n)))cb.state&&cb.state(p,o)};
  const gone=s=>{const k=s.key,pid=k.slice(0,-2),p=P.get(pid);if(p&&k.endsWith("_m")){P.delete(pid);cb.left&&cb.left(p)}};
  const con=f.db.ref(".info/connected"),onCon=s=>{const v=s.val()===true;if(!alive)return;if(v&&!online){flying=0;hook();put().catch(oops);lastTxt=""}if(v!==online){online=v;cb.online&&cb.online(v)}};
  hook();await late(put(),10000,"The server is not answering. Try again.");
  ref.on("child_added",read);ref.on("child_changed",read);ref.on("child_removed",gone);con.on("value",onCon);
  let flying=0;const flush=()=>{wait=null;if(!alive||!pend)return;/* a weak line: do not pile up old places, wait and send only the newest */if(online&&flying>=10){wait=setTimeout(flush,60);return}const t=JSON.stringify(pend.slice(1));/* standing still costs almost nothing */if(t===lastTxt&&performance.now()-lastS<1000)return;lastTxt=t;lastS=performance.now();flying++;wr(sR,pend).then(()=>{fails=0;flying--},e=>{flying--;oops(e)});pend=null};
  return {code,id,uid:f.uid,seat:make?0:here.length,peers:P,get host(){return host()},get online(){return online},
    send(a){pend=a;if(!wait)wait=setTimeout(flush,Math.max(0,88-(performance.now()-lastS)))},
    crowd(a){if(performance.now()-lastB<195)return;lastB=performance.now();wr(bR,a).catch(oops)},noCrowd(){bR.remove().catch(()=>{})},
    meta(o){Object.assign(mine,o);put().catch(oops)},get mine(){return mine},
    leave(){if(!alive)return;alive=false;clearTimeout(wait);ref.off("child_added",read);ref.off("child_changed",read);ref.off("child_removed",gone);con.off("value",onCon);sR.onDisconnect().cancel().catch(()=>{});mR.onDisconnect().cancel().catch(()=>{});sR.remove().catch(()=>{});bR.remove().catch(()=>{});mR.remove().catch(()=>{})}}}
