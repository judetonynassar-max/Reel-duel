/* INSIDE JOB · version 2 · rooms, on the same Firebase project and in the same rooms/<name>/<seat> shape as every other Judos game.
   Judos has no match server, so the shared screen is the dealer. Everybody who knows the code can read a room, therefore nothing secret is ever written
   in clear: each phone and the screen agree on a key of their own (ECDH P-256, AES-GCM), and every envelope is padded to the same size and sent at the same
   moment, so neither the content, nor the length, nor the timing says who got what. */
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
const LET="ABCDEFGHJKLMNPRSTUVWXYZ",SLOW="The server is not answering. Try again.";let F=null,off=0;
export const now=()=>Date.now()+off;
const late=(p,ms,m)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error(m)),ms))]);
export async function init(){if(F)return F;const fb=globalThis.firebase;if(!fb)throw new Error("Couldn't load the online part. Check your internet and reload.");if(!globalThis.crypto||!crypto.subtle)throw new Error("This browser can't keep secrets. Open Judos with https, in Chrome or Safari.");if(!fb.apps.length)fb.initializeApp(CONFIG);
  const u=(globalThis.JUSER&&await globalThis.JUSER(fb.auth()))||fb.auth().currentUser||(await late(fb.auth().signInAnonymously(),12000,SLOW)).user,db=fb.database();await late(new Promise(r=>db.ref(".info/serverTimeOffset").on("value",s=>{off=+s.val()||0;r()})),8000,SLOW).catch(()=>{});return F={uid:u.uid,db,TS:fb.database.ServerValue.TIMESTAMP}}
export const cleanCode=s=>String(s||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4);
export const pidOf=uid=>{let h=5381;for(const c of String(uid))h=(h*33^c.charCodeAt(0))>>>0;return"u"+h.toString(36)};
/* ---------- secrets ---------- */
const S=()=>crypto.subtle,b64=b=>{let s="";for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),EC={name:"ECDH",namedCurve:"P-256"},PAD=1536;
/* the private key cannot be read by any script, not even by this one; it stays in this browser so that a reload finds the same seat */
const idb=(m,f)=>new Promise((res,rej)=>{const q=indexedDB.open("inside-job",1);q.onupgradeneeded=()=>q.result.createObjectStore("k");q.onerror=()=>rej(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction("k",m),r=f(t.objectStore("k"));t.oncomplete=()=>{res(r.result);d.close()};t.onerror=()=>{rej(t.error);d.close()}}});
const MEM={};
async function keep(name,make){if(MEM[name])return MEM[name];let k=null;try{k=await idb("readonly",s=>s.get(name))}catch(e){}if(!k){k=await make();try{await idb("readwrite",s=>s.put(k,name))}catch(e){}}return MEM[name]=k}
export async function myKeys(role){const k=await keep("ec-"+role,()=>S().generateKey(EC,false,["deriveKey"]));return{priv:k.privateKey,pub:b64(await S().exportKey("raw",k.publicKey))}}
export async function pair(keys,pub){const p=await S().importKey("raw",un(pub),EC,false,[]);return S().deriveKey({name:"ECDH",public:p},keys.priv,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
const pad=t=>{const b=new TextEncoder().encode(t),n=Math.ceil((b.length+4)/PAD)*PAD,o=new Uint8Array(n);new DataView(o.buffer).setUint32(0,b.length);o.set(b,4);return o};
export async function lock(key,obj,tag){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await S().encrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(tag)},key,pad(JSON.stringify(obj)));return b64(iv)+"."+b64(c)}
export async function open(key,s,tag){const [a,b]=String(s).split("."),p=new Uint8Array(await S().decrypt({name:"AES-GCM",iv:un(a),additionalData:new TextEncoder().encode(tag)},key,un(b)));return JSON.parse(new TextDecoder().decode(p.subarray(4,4+new DataView(p.buffer,p.byteOffset).getUint32(0))))}
/* the dealer's own notes, for a reload of the shared screen */
const boxKey=()=>keep("box",()=>S().generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]));
export async function stash(o){try{if(!o)return localStorage.removeItem("inside-tv");localStorage.setItem("inside-tv",await lock(await boxKey(),o,"box"))}catch(e){console.warn("inside: could not save the room",e)}}
export async function unstash(){try{const s=localStorage.getItem("inside-tv");return s?await open(await boxKey(),s,"box"):null}catch(e){return null}}
/* ---------- the room itself ---------- */
async function join(code,id,first,cb){const f=await init(),ref=f.db.ref("rooms/inside-"+code),R=k=>ref.child(id+k),own=new Map(),P=new Map();let alive=true,online=true,fails=0;
  const wr=(k,o)=>{if(!alive)return Promise.resolve();if(!own.has(k))R(k).onDisconnect().remove().catch(()=>{});own.set(k,o);return R(k).set({by:f.uid,p:typeof o==="string"?o:JSON.stringify(o),t:f.TS}).then(()=>{fails=0},e=>{console.error("inside room",e);if(alive&&++fails===3)cb.error&&cb.error("Your messages aren't reaching the room. Check your internet.")})};
  const read=s=>{const v=s.val(),m=/^([kt][a-z0-9]+)_([a-z]\d*)$/.exec(s.key);if(!alive||!v||typeof v.p!=="string"||!m||m[1]===id)return;let p=P.get(m[1]);if(!p)P.set(m[1],p={id:m[1],by:v.by,m:null,tv:m[1][0]==="t",pid:pidOf(v.by)});/* whoever took the seat first owns it */if(p.by!==v.by)return;
    if(m[2]==="m"){let o;try{o=JSON.parse(v.p)}catch(e){return}if(!o||typeof o!=="object")return;const fresh=!p.m;p.m=o;cb.meta&&cb.meta(p,fresh);if(fresh&&p.late){const L=p.late;p.late=null;for(const k in L)cb.data&&cb.data(p,k,L[k])}}else if(!p.m)(p.late=p.late||{})[m[2]]=v.p;else cb.data&&cb.data(p,m[2],v.p)};
  const gone=s=>{const m=/^([kt][a-z0-9]+)_m$/.exec(s.key);if(!m)return;const p=P.get(m[1]);if(p){P.delete(m[1]);cb.left&&cb.left(p)}};
  const con=f.db.ref(".info/connected"),onCon=s=>{const v=s.val()===true;if(!alive)return;if(v&&!online){/* the server cleared our records when the line dropped: write them all again */for(const [k,o] of own){R(k).onDisconnect().remove().catch(()=>{});R(k).set({by:f.uid,p:typeof o==="string"?o:JSON.stringify(o),t:f.TS}).catch(()=>{})}}if(v!==online){online=v;cb.online&&cb.online(v)}};
  await late(wr("_m",first),10000,SLOW);ref.on("child_added",read);ref.on("child_changed",read);ref.on("child_removed",gone);con.on("value",onCon);
  return{code,id,uid:f.uid,peers:P,wr,get online(){return online},leave(){if(!alive)return;alive=false;ref.off("child_added",read);ref.off("child_changed",read);ref.off("child_removed",gone);con.off("value",onCon);for(const k of [...own.keys()].filter(k=>k!=="_m").concat("_m")){R(k).onDisconnect().cancel().catch(()=>{});R(k).remove().catch(()=>{})}}}}
const peek=async code=>{const f=await init();return(await late(f.db.ref("rooms/inside-"+code).once("value"),10000,SLOW)).val()||{}};
/* a record longer than one piece travels as several: "version|piece|pieces|text" */
const CH=7000,big=(room,k,n,str)=>{const v=(big.v=(big.v||0)+1)%1e6,N=Math.ceil(str.length/CH)||1;return Promise.all(Array.from({length:N},(_,j)=>room.wr(k+(n*10+j),v+"|"+j+"|"+N+"|"+str.slice(j*CH,(j+1)*CH))))},glue=()=>{const B={};return(k,s)=>{const m=/^(\d+)\|(\d+)\|(\d+)\|/.exec(s);if(!m)return null;const id=k[0]+(+k.slice(1)/10|0),b=B[id]&&B[id].v===m[1]?B[id]:B[id]={v:m[1],p:[]};b.p[+m[2]]=s.slice(m[0].length);for(let j=0;j<+m[3];j++)if(b.p[j]==null)return null;const t=b.p.slice(0,+m[3]).join("");delete B[id];return t}};
const rid=()=>Math.random().toString(36).slice(2,9)+(Date.now()%1e7).toString(36);
/* the shared screen. again: {code,id} after a reload */
export async function hostRoom(again,cb,extra={}){const keys=await myKeys("tv");let code=again&&again.code;if(!code)for(let i=0;i<9;i++){code=Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join("");if(!Object.keys(await peek(code)).length)break}
  const K=new Map(),acks={};let sT=0,sW=0,sL=null,hB=0,hN=null;
  const room=await join(code,again&&again.id||"t"+rid(),{tv:1,...extra,k:keys.pub,jt:Math.round(now())},{...cb,
    async meta(p,fresh){if(p.tv||!p.m.k)return;if(p.kk!==p.m.k){p.kk=p.m.k;try{p.key=await pair(keys,p.m.k)}catch(e){p.key=null}}if(fresh)p.ack=Math.max(p.ack||0,acks[p.m.k]||0);cb.meta&&cb.meta(p,fresh)},
    async data(p,k,s){if(k==="p"&&!p.tv){try{cb.walk&&cb.walk(p,JSON.parse(s))}catch(e){}return}if(k!=="a"||p.tv)return;p.q=(p.q||Promise.resolve()).then(async()=>{for(let i=0;i<30&&!p.key;i++)await new Promise(r=>setTimeout(r,60));let L;try{L=await open(p.key,s,"a"+code)}catch(e){return}if(!Array.isArray(L))return;for(const [n,m] of L)if(n>(p.ack||0)){p.ack=acks[p.m.k]=n;cb.act&&cb.act(p,m,n)}cb.acked&&cb.acked(p)}).catch(e=>console.error("inside: a message could not be handled",e))}});
  const send=async()=>{if(hB)return;hB=1;while(hN){const L=hN;hN=null;/* every envelope is as long as the longest one */const J=L.map(([p,o])=>JSON.stringify({...o,ack:p.ack||0}).length),mx=Math.max(0,...J);const E=await Promise.all(L.map(async([p,o],i)=>p.key?[i,p.id,await lock(p.key,{...o,ack:p.ack||0,_:"x".repeat(mx-J[i])},"h"+code)]:null));await Promise.all(E.filter(Boolean).map(([i,id,c])=>big(room,"_h",i,id+"|"+c)))}hB=0};
  return Object.assign(room,{pub:keys.pub,state(o){sL=o;if(sW)return;const go=()=>{sW=0;sT=performance.now();big(room,"_s",0,JSON.stringify(sL))};performance.now()-sT>90?go():sW=setTimeout(go,90)},table(o){big(room,"_d",0,JSON.stringify(o))},bots(o){room.wr("_b",o)},/* one envelope for everybody, all at once */hands(L){hN=L;send()}})}
/* which game is this room playing? */
export async function kindOf(code){const all=await peek(cleanCode(code)),k=Object.keys(all).find(k=>/^t[a-z0-9]+_m$/.test(k));try{return JSON.parse(all[k].p).v===3?"new":"old"}catch(e){return"full"}}
/* a phone */
export async function joinRoom(code,meta,cb){code=cleanCode(code);const all=await peek(code),tk=Object.keys(all).find(k=>/^t[a-z0-9]+_m$/.test(k));if(!tk)throw new Error("No open investigation with the code "+code+". Check the shared screen.");
  const keys=await myKeys("phone");const G=glue();let tv=null,key=null,n=0,L=[],tm=0,room=null;const id="k"+rid();const flush=async()=>{if(!key||!L.length||!room)return;room.wr("_a",await lock(key,L,"a"+code))};
  room=await join(code,id,{...meta,k:keys.pub,jt:Math.round(now())},{...cb,
    async meta(p){if(!p.tv)return;/* the first screen we meet is the only one we ever trust in this room */if(tv&&tv.by!==p.by)return;const back=!!tv;tv=p;if(p.kk!==p.m.k){p.kk=p.m.k;key=await pair(keys,p.m.k)}cb.screen&&cb.screen(true,back);flush()},
    async data(p,k,s){if(k==="p"&&!p.tv){try{cb.walk&&cb.walk(p,JSON.parse(s))}catch(e){}return}if(!tv||p.id!==tv.id)return;if(k==="b"){try{cb.bots&&cb.bots(JSON.parse(s))}catch(e){}return}s=G(k,s);if(s==null)return;if(k[0]==="s"||k[0]==="d"){try{const o=JSON.parse(s);k[0]==="s"?cb.state&&cb.state(o):cb.table&&cb.table(o)}catch(e){console.error(e)}}else if(k[0]==="h"){const i=s.indexOf("|");if(s.slice(0,i)!==id)return;for(let j=0;j<30&&!key;j++)await new Promise(r=>setTimeout(r,60));let o;try{o=await open(key,s.slice(i+1),"h"+code)}catch(e){return}if(o.ack)L=L.filter(x=>x[0]>o.ack);cb.hand&&cb.hand(o)}},
    left(p){if(tv&&p.id===tv.id)cb.screen&&cb.screen(false)}});
  tm=setInterval(()=>{if(L.length)flush()},2500);const leave=room.leave,mine={...meta,k:keys.pub,jt:Math.round(now())};
  return Object.assign(room,{act(m){n=Math.max(n+1,Math.round(now()));L.push([n,m]);if(L.length>8)L.shift();flush()},meta(o){Object.assign(mine,o);room.wr("_m",mine)},walk(o){room.wr("_p",o)},leave(){clearInterval(tm);leave()}})}

/* no network: the shared screen and one phone on the same page, for the test alone and for the preview */
export function localRoom(){const A={},peer={id:"klocal",pid:"ulocal",by:"local",tv:false,m:{k:"x",jt:1}},cp=o=>JSON.parse(JSON.stringify(o));let P=null,last={};const soon=f=>setTimeout(f,0);
  const host=async(cb)=>{A.cb=cb;return A.room={code:"TEST",online:true,peers:new Map(),state(o){last.s=cp(o);soon(()=>P&&P.state&&P.state(last.s))},table(o){last.d=cp(o);soon(()=>P&&P.table&&P.table(last.d))},bots(o){soon(()=>P&&P.bots&&P.bots(o))},hands(L){const m=L.find(([p])=>p===peer);if(m){last.h=cp(m[1]);soon(()=>P&&P.hand&&P.hand(last.h))}},wr(){return Promise.resolve()},leave(){}}};
  const join=async(meta,cb)=>{P=cb;peer.m={...peer.m,...meta};A.room.peers.set(peer.id,peer);soon(()=>{cb.screen&&cb.screen(true);A.cb.meta(peer,true)});return{code:"TEST",uid:"local",me:"ulocal",online:true,act(m){soon(()=>A.cb.act(peer,m))},meta(o){Object.assign(peer.m,o);soon(()=>A.cb.meta(peer,false))},walk(o){A.cb.walk&&A.cb.walk(peer,o)},leave(){}}};return{host,join}}
