/* THE NIGHT GUARD · two-player rooms, on the same Firebase project and the same rooms/<name>/<key> {by,p,t} shape as the other Judos games. Two seats, no third. */
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
const LET="ABCDEFGHJKLMNPRSTUVWXYZ";let F=null;
const late=(p,ms=12000)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("The server is not answering. Try again.")),ms))]);
export const online=()=>!!window.firebase;
async function init(){if(F)return F;const fb=window.firebase;if(!fb)throw new Error("Two-player needs the Judos site and internet. Solo works here.");if(!fb.apps.length)fb.initializeApp(CONFIG);
  const u=(globalThis.JUSER&&await globalThis.JUSER(fb.auth()))||fb.auth().currentUser||(await late(fb.auth().signInAnonymously())).user,db=fb.database();let off=0;await late(new Promise(r=>db.ref(".info/serverTimeOffset").on("value",s=>{off=+s.val()||0;r()})),8000).catch(()=>{});
  return F={uid:u.uid,db,TS:fb.database.ServerValue.TIMESTAMP,now:()=>Date.now()+off}}
const parse=v=>{try{return JSON.parse(v.p)}catch(e){return null}};
/* cb: peer(meta|null), msg(kind,obj), link(bool). Voice (owvoice.js) talks through signal(), which lands as kind v */
export async function join(code,me,cb){
  const f=await init(),make=!code;let ref,first;
  for(let i=0;i<8;i++){if(make)code=Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join("");ref=f.db.ref("rooms/nightguard-"+code);first=(await late(ref.once("value"))).val()||{};if(!make||!Object.keys(first).length)break}
  const seats=Object.keys(first).filter(k=>k.endsWith("_m")).map(k=>({k,m:parse(first[k]),t:+first[k].t||0})).filter(s=>s.m&&f.now()-s.t<30000);
  if(!make){if(!seats.length)throw new Error("No room with the code "+code+". Check it with your friend.");if(seats.filter(s=>s.m.pid!==me.pid).length>=2)throw new Error("That booth already has two guards. It only fits two. Ask for another code, or create your own room.")}
  const id="k"+Math.random().toString(36).slice(2,10),own=new Set(["_m"]);let alive=true,peerId=null,seen=0,mine={...me,host:make,jt:f.now()},linked=true;
  const R=k=>ref.child(id+k),wr=(k,o)=>{if(!own.has(k)){own.add(k);R(k).onDisconnect().remove().catch(()=>{})}return R(k).set({by:f.uid,p:JSON.stringify(o),t:f.TS}).catch(e=>console.error("nightguard room",e))};
  R("_m").onDisconnect().remove().catch(()=>{});await late(wr("_m",mine));
  const read=s=>{const m=/^(k[a-z0-9]+)_([a-z])$/.exec(s.key),v=s.val();if(!alive||!m||m[1]===id||!v)return;const o=parse(v);if(!o)return;
    if(m[2]==="m"){if(o.pid===mine.pid||f.now()-(+v.t||0)>30000)return;if(peerId&&peerId!==m[1]&&f.now()-seen<9000)return;const fresh=peerId!==m[1];peerId=m[1];seen=f.now();cb.peer(o,fresh);return}
    if(m[1]===peerId){seen=f.now();cb.msg(m[2],o,m[1])}};
  const gone=s=>{if(peerId&&s.key===peerId+"_m"){peerId=null;cb.peer(null)}};
  ref.on("child_added",read);ref.on("child_changed",read);ref.on("child_removed",gone);
  const con=f.db.ref(".info/connected"),onCon=s=>{const v=s.val()===true;if(!alive||v===linked)return;linked=v;if(v){for(const k of own)R(k).onDisconnect().remove().catch(()=>{});wr("_m",mine)}cb.link&&cb.link(v)};con.on("value",onCon);
  const beat=setInterval(()=>{wr("_m",mine);if(peerId&&f.now()-seen>9000){peerId=null;cb.peer(null)}},2500);
  return{code,make,id,get peerId(){return peerId},signal(to,o){if(alive)wr("_v",o)},get ping(){return peerId?Math.max(0,f.now()-seen):null},
    meta(o){Object.assign(mine,o);wr("_m",mine)},get mine(){return mine},send(kind,o){if(alive)wr("_"+kind,o)},
    leave(){if(!alive)return;alive=false;clearInterval(beat);ref.off("child_added",read);ref.off("child_changed",read);ref.off("child_removed",gone);con.off("value",onCon);for(const k of own){R(k).onDisconnect().cancel().catch(()=>{});R(k).remove().catch(()=>{})}}}}
/* the pairs' board: solo and duo apart, one line per guard or pair */
export async function postScore(kind,key,row){const f=await init(),k=(key+"-"+f.uid.slice(0,6)).replace(/[.#$\[\]\/]/g,"_"),r=f.db.ref("rooms/nightguard-board-"+kind+"/"+k),old=parse((await r.once("value")).val()||{p:"null"});if(!old||row.score>old.score)await r.set({by:f.uid,p:JSON.stringify(row),t:f.TS})}
export async function board(kind){const f=await init(),v=(await late(f.db.ref("rooms/nightguard-board-"+kind).once("value"))).val()||{},best=new Map();for(const k in v){const o=parse(v[k]);if(o&&o.names&&(!best.has(o.key)||best.get(o.key).score<o.score))best.set(o.key,o)}return[...best.values()].sort((a,b)=>b.score-a.score).slice(0,20)}
