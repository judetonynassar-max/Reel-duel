/* THE FLOOR · rooms, on the same Firebase project and in the same rooms/<name>/<phone> shape as every other Judos game.
   The phone that has been in the room longest is the referee: it alone runs the rules (flcore.js). The others send what they want to do, and
   Firebase stamps every message with its own time, so nobody can say that an answer was given earlier than it was.
   A TV joins the same code as a display: it is never a referee, never a contestant, and nothing it sends is read as an action. */
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
const LET="ABCDEFGHJKLMNPRSTUVWXYZ";let F=null,off=0;
export const now=()=>Date.now()+off;
const late=(p,ms,m)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error(m)),ms))]),SLOW="The server is not answering. Try again.";
async function init(){if(F)return F;const fb=window.firebase;if(!fb)throw new Error("Couldn't load the online part. Check your internet and reload.");if(!fb.apps.length)fb.initializeApp(CONFIG);
  const u=(globalThis.JUSER&&await globalThis.JUSER(fb.auth()))||fb.auth().currentUser||(await late(fb.auth().signInAnonymously(),12000,SLOW)).user,db=fb.database();await late(new Promise(r=>db.ref(".info/serverTimeOffset").on("value",s=>{off=+s.val()||0;r()})),8000,SLOW).catch(()=>{});return F={uid:u.uid,db,TS:fb.database.ServerValue.TIMESTAMP}}
export const cleanCode=s=>String(s||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4);
export const pidOf=uid=>{let h=5381;for(const c of String(uid))h=(h*33^c.charCodeAt(0))>>>0;return"u"+h.toString(36)};
export async function enter(code,meta,cb,check){const f=await init(),make=!code;let ref,first;
  for(let i=0;i<8;i++){if(make)code=Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join("");ref=f.db.ref("rooms/floor-"+code);first=(await late(ref.once("value"),10000,SLOW)).val()||{};if(!make||!Object.keys(first).length)break}
  const metas=Object.keys(first).filter(k=>k.endsWith("_m")).map(k=>{try{return JSON.parse(first[k].p)}catch(e){return null}}).filter(Boolean),pid=pidOf(f.uid);
  if(!make){const men=metas.filter(m=>!m.tv);if(!men.length)throw new Error("No room with the code "+code+". Check it with your friend.");if(check){const e=check(men.sort((a,b)=>a.jt-b.jt)[0],men,men.some(m=>m.pid===pid));if(e)throw new Error(e)}}
  /* the same person in a second window gets a second name, so two seats never share one */
  let my=pid;for(let k=2;metas.some(m=>m.pid===my);k++)my=pid+"x"+k;
  const id="k"+Math.random().toString(36).slice(2,9)+(Date.now()%1e7).toString(36),R=k=>ref.child(id+k),P=new Map(),own=new Set(["_m"]);let alive=true,online=true,mine={...meta,pid:my,jt:Math.round(now())},fails=0;
  const wr=(k,o)=>{if(!alive)return Promise.resolve();if(!own.has(k)){own.add(k);R(k).onDisconnect().remove().catch(()=>{})}return R(k).set({by:f.uid,p:JSON.stringify(o),t:f.TS})};
  const oops=e=>{console.error("floor room",e);if(alive&&++fails===3)cb.error&&cb.error("Your moves aren't reaching the room. Check your internet.")},fine=()=>{fails=0},hook=()=>{for(const k of own)R(k).onDisconnect().remove().catch(()=>{})},put=()=>wr("_m",mine).then(fine);
  const read=s=>{const v=s.val();if(!alive||!v||typeof v.p!=="string")return;const m=/^(k[a-z0-9]+)_([msah])$/.exec(s.key);if(!m||m[1]===id)return;let o;try{o=JSON.parse(v.p)}catch(e){return}if(!o||typeof o!=="object")return;let p=P.get(m[1]);if(!p)P.set(m[1],p={id:m[1],m:null,by:v.by});
    /* whoever wrote the seat first owns it: a message from another account in the same seat is not read */if(p.by!==v.by)return;if(m[2]==="m"){const fresh=!p.m;p.m=o;cb.meta&&cb.meta(p,fresh)}else if(m[2]==="s")cb.state&&cb.state(p,o);else if(m[2]==="h")p.h=o;else if(p.m&&!p.m.tv)cb.act&&cb.act(p,o,+v.t||now());else p.wait=[o,+v.t]};
  const gone=s=>{const m=/^(k[a-z0-9]+)_m$/.exec(s.key);if(!m)return;const p=P.get(m[1]);if(p){P.delete(m[1]);cb.left&&cb.left(p)}};
  const con=f.db.ref(".info/connected"),onCon=s=>{const v=s.val()===true;if(!alive)return;if(v&&!online){hook();mine.jt=Math.round(now());put().catch(oops)}if(v!==online){online=v;cb.online&&cb.online(v)}};
  hook();await late(put(),10000,SLOW);ref.on("child_added",read);ref.on("child_changed",read);ref.on("child_removed",gone);con.on("value",onCon);
  let sT=0,sW=0,sL=null;const api={code,id,pid:my,make,peers:P,get online(){return online},get mine(){return mine},
    /* contestants in the order they came. The first is the referee */
    men(){const l=[{id,m:mine,me:1}];for(const p of P.values())if(p.m&&!p.m.tv)l.push(p);return l.filter(p=>!p.m.tv).sort((a,b)=>a.m.jt-b.m.jt||(a.id<b.id?-1:1))},get tvs(){let n=0;for(const p of P.values())if(p.m&&p.m.tv)n++;return n},
    meta(o){Object.assign(mine,o);put().catch(oops)},act(o){wr("_a",o).then(fine).catch(oops)},hand(o){wr("_h",o).catch(oops)},
    state(S){sL=S;const n=performance.now();if(sW)return;const go=()=>{sW=0;sT=performance.now();wr("_s",sL).then(fine).catch(oops)};n-sT>45?go():sW=setTimeout(go,45)},
    quiet(){for(const k of["_s","_h","_a"])if(own.has(k)){R(k).remove().catch(()=>{});R(k).onDisconnect().cancel().catch(()=>{});own.delete(k)}},
    leave(){if(!alive)return;clearTimeout(sW);alive=false;ref.off("child_added",read);ref.off("child_changed",read);ref.off("child_removed",gone);con.off("value",onCon);for(const k of [...own].filter(k=>k!=="_m").concat("_m")){R(k).onDisconnect().cancel().catch(()=>{});R(k).remove().catch(()=>{})}}};return api}
/* somebody left before the end: the final result waits for them under the match's own name */
export async function saveResult(S){const f=await init();await f.db.ref("rooms/floorend-"+S.mid+"/r").set({by:f.uid,p:JSON.stringify(S),t:f.TS})}
export async function takeResult(mid){const f=await init(),v=(await late(f.db.ref("rooms/floorend-"+mid+"/r").once("value"),9000,SLOW)).val();if(!v)return null;try{return JSON.parse(v.p)}catch(e){return null}}
