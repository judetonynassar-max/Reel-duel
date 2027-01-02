/* ODD ONE OUT · rooms, on the same Firebase project and with the same {by, p, t} records as every other Judos game. Three kinds of place:
     rooms/oddone-CODE            who is here (_m), what everybody may see (_s), a heartbeat (_p)
     rooms/oddoneh-CODE-PHONE     letters to one phone. Only that phone listens there, and they are locked with a key that only it and the referee have
     rooms/oddonea-CODE           what the phones want to do. Only the referee listens there, and these are locked too
   So a TV, a spectator or a friend with the developer tools open never even receives a role, a word or a vote that is not out yet.
   make() gives one independent connection, so a test can run a whole room inside one program. */
const CONFIG={apiKey:"AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",authDomain:"game-1f8fc.firebaseapp.com",databaseURL:"https://game-1f8fc-default-rtdb.firebaseio.com",projectId:"game-1f8fc",storageBucket:"game-1f8fc.firebasestorage.app",messagingSenderId:"158446356799",appId:"1:158446356799:web:daa9bf2821f2bd4d8eeb8a"};
const LET="ABCDEFGHJKLMNPRSTUVWXYZ",SLOW="The server is not answering. Try again.";
export const cleanCode=s=>String(s||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4);
export const pidOf=uid=>{let h=5381;for(const c of String(uid))h=(h*33^c.charCodeAt(0))>>>0;return"u"+h.toString(36)};
const late=(p,ms,m)=>{let h;return Promise.race([p,new Promise((_,j)=>{h=setTimeout(()=>j(new Error(m)),ms)})]).finally(()=>clearTimeout(h))},rid=()=>Math.random().toString(36).slice(2,9)+(Date.now()%1e7).toString(36);
/* ---------- letters: ECDH P-256 and AES-GCM, always filled up to the same size, so the length says nothing either ---------- */
const S=()=>crypto.subtle,b64=b=>{let s="";const a=new Uint8Array(b);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),EC={name:"ECDH",namedCurve:"P-256"},PAD=768;
const pad=t=>{const b=new TextEncoder().encode(t),n=Math.ceil((b.length+4)/PAD)*PAD,o=new Uint8Array(n);new DataView(o.buffer).setUint32(0,b.length);o.set(b,4);return o};
export async function lock(key,obj,tag){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await S().encrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(tag)},key,pad(JSON.stringify(obj)));return b64(iv)+"."+b64(c)}
export async function unlock(key,s,tag){const[a,b]=String(s).split("."),p=new Uint8Array(await S().decrypt({name:"AES-GCM",iv:un(a),additionalData:new TextEncoder().encode(tag)},key,un(b)));return JSON.parse(new TextDecoder().decode(p.subarray(4,4+new DataView(p.buffer,p.byteOffset).getUint32(0))))}
export function make(fbOf=()=>globalThis.firebase){let F=null,off=0;
  const now=()=>Date.now()+off;
  async function init(){if(F)return F;const fb=fbOf();if(!fb)throw new Error("Couldn't load the online part. Check your internet and reload.");if(!globalThis.crypto||!crypto.subtle)throw new Error("This browser can't keep secrets. Open Judos with https, in Chrome or Safari.");if(!fb.apps.length)fb.initializeApp(CONFIG);
    const u=(globalThis.JUSER&&await globalThis.JUSER(fb.auth()))||fb.auth().currentUser||(await late(fb.auth().signInAnonymously(),12000,SLOW)).user,db=fb.database();await late(new Promise(r=>db.ref(".info/serverTimeOffset").on("value",s=>{off=+s.val()||0;r()})),8000,SLOW).catch(()=>{});return F={uid:u.uid,db,TS:fb.database.ServerValue.TIMESTAMP}}
  /* code "" opens a new room. meta: what the others see of me. cb: peers(), state(p,o), hand(o), act(p,m), online(v), error(s). check(metas): a reason not to enter.
     ghost: my own record from before a reload, if it is still lying there */
  async function enter(code,meta,cb,{check,ghost}={}){const f=await init(),fresh=!code;let ref,first={};
    for(let i=0;i<9;i++){if(fresh)code=Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join("");ref=f.db.ref("rooms/oddone-"+code);first=(await late(ref.once("value"),10000,SLOW)).val()||{};if(!fresh||!Object.keys(first).length)break}
    const old=Object.entries(first).filter(([k,v])=>/^k[a-z0-9]+_m$/.test(k)&&v&&typeof v.p==="string").map(([k,v])=>{try{return{id:k.slice(0,-2),by:v.by,m:JSON.parse(v.p)}}catch(e){return null}}).filter(p=>p&&p.m&&typeof p.m==="object");
    const dead=old.filter(p=>p.by===f.uid&&ghost&&p.id===ghost),live=old.filter(p=>!dead.includes(p));for(const p of dead)for(const k of["_m","_s","_p"])ref.child(p.id+k).remove().catch(()=>{});
    if(!fresh){if(!live.length&&!dead.length)throw new Error("There is no room with the code "+code+".");const e=check&&check(live);if(e)throw new Error(e)}
    /* the seat belongs to the account. The same account in a second window sits on a second chair */
    let w=0;const base=pidOf(f.uid);if(!meta.tv)while(live.some(p=>p.by===f.uid&&!p.m.tv&&(p.m.w|0)===w))w++;const pid=base+(w?"x"+w:"");
    const pair=await S().generateKey(EC,false,["deriveKey"]),pub=b64(await S().exportKey("raw",pair.publicKey)),K=new Map(),keyFor=k=>{if(!K.has(k))K.set(k,(async()=>S().deriveKey({name:"ECDH",public:await S().importKey("raw",un(k),EC,false,[])},pair.privateKey,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]))());return K.get(k)};
    const id="k"+rid(),box=f.db.ref("rooms/oddoneh-"+code+"-"+id),acts=f.db.ref("rooms/oddonea-"+code),P=new Map(),own=new Map(),refOf=k=>k[0]==="_"?ref.child(id+k):k==="a"?acts.child(id):f.db.ref("rooms/oddoneh-"+code+"-"+k.slice(2)+"/"+id);
    let alive=true,online=true,fails=0,mine={...meta,w,k:pub,jt:Math.round(now())},reading=false;
    const rec=o=>({by:f.uid,p:typeof o==="string"?o:JSON.stringify(o),t:f.TS}),wr=(k,o)=>{if(!alive)return Promise.resolve();if(!own.has(k))refOf(k).onDisconnect().remove().catch(()=>{});own.set(k,o);return refOf(k).set(rec(o)).then(()=>{fails=0},e=>{console.error("odd one out: room",e);if(alive&&++fails===3)cb.error&&cb.error("Your messages aren't reaching the room. Check your internet.")})};
    const tell=()=>cb.peers&&cb.peers(),name=p=>{p.pid=p.m.tv?"tv"+p.id:pidOf(p.by)+((p.m.w|0)>0?"x"+(p.m.w|0):"")};
    /* those who were here before me are known from the first moment, so I never think that I am alone */for(const p of live){P.set(p.id,p);p.at=performance.now();name(p)}
    const read=s=>{const v=s.val(),m=/^(k[a-z0-9]+)_([msp])$/.exec(s.key);if(!alive||!v||typeof v.p!=="string"||!m||m[1]===id)return;let o;try{o=JSON.parse(v.p)}catch(e){return}if(!o||typeof o!=="object")return;let p=P.get(m[1]);if(!p){if(m[2]!=="m"){const L=wait.get(m[1])||[];L.push([m[2],o,v.by]);wait.set(m[1],L.slice(-4));return}P.set(m[1],p={id:m[1],by:v.by,m:null})}
      /* whoever wrote the seat first owns it */if(p.by!==v.by)return;p.at=performance.now();if(m[2]==="m"){const first=!p.m;p.m=o;name(p);tell();if(first&&wait.has(p.id)){const L=wait.get(p.id);wait.delete(p.id);for(const[k,x,by]of L)if(by===p.by)deal(p,k,x)}}else deal(p,m[2],o)},wait=new Map();
    const deal=(p,k,o)=>{if(p.m.tv)return;if(k==="s")cb.state&&cb.state(p,o);else cb.beat&&cb.beat(p,o)};
    const gone=s=>{const m=/^(k[a-z0-9]+)_m$/.exec(s.key);if(!m)return;const p=P.get(m[1]);if(p){P.delete(m[1]);cb.left&&cb.left(p);tell()}};
    /* a letter to me. Its envelope carries the sender's id, and the key proves that it is really that phone */
    let tail=Promise.resolve();const letter=s=>{const v=s.val(),from=s.key;if(!alive||!v||typeof v.p!=="string")return;tail=tail.then(async()=>{let p=P.get(from);for(let i=0;i<40&&!(p&&p.m);i++){await new Promise(r=>setTimeout(r,50));p=P.get(from)}if(!alive||!p||!p.m||p.by!==v.by)return;let o;try{o=await unlock(await keyFor(p.m.k),v.p,"h"+code)}catch(e){return}cb.hand&&cb.hand(p,o)}).catch(e=>console.error("odd one out: letter",e))};
    /* the referee reads what the phones want. Every message has a number, so a repeated one is seen once */
    const want=s=>{const v=s.val(),from=s.key;if(!alive||!v||typeof v.p!=="string")return;const p0=P.get(from);const go=async()=>{let p=P.get(from);for(let i=0;i<40&&!(p&&p.m);i++){await new Promise(r=>setTimeout(r,50));p=P.get(from)}if(!alive||!reading||!p||!p.m||p.m.tv||p.by!==v.by)return;let L;try{L=await unlock(await keyFor(p.m.k),v.p,"a"+code)}catch(e){return}if(Array.isArray(L)&&reading)cb.want&&cb.want(p,L)};const q=(p0&&p0.q||Promise.resolve()).then(go).catch(e=>console.error("odd one out: message",e));if(p0)p0.q=q};
    const con=f.db.ref(".info/connected"),onCon=s=>{const v=s.val()===true;if(!alive)return;if(v&&!online){/* the server cleared our records when the line dropped. I come back at the end of the line, so two phones never both think they are the referee */mine.jt=Math.round(now());own.set("_m",mine);own.delete("_s");own.delete("_p");for(const [k,o] of own){refOf(k).onDisconnect().remove().catch(()=>{});refOf(k).set(rec(o)).catch(()=>{})}}if(v!==online){online=v;cb.online&&cb.online(v)}};
    await late(wr("_m",mine),10000,SLOW);ref.on("child_added",read);ref.on("child_changed",read);ref.on("child_removed",gone);if(!meta.tv){box.on("child_added",letter);box.on("child_changed",letter)}con.on("value",onCon);
    ref.once("value").then(s=>{const v=s.val()||{};for(const p of live)if(alive&&P.get(p.id)===p&&!v[p.id+"_m"]){P.delete(p.id);cb.left&&cb.left(p);tell()}}).catch(()=>{});
    /* the state: at most one every 90 ms, always the newest */
    let sT=0,sW=0,sL=null;const api={code,id,pid,uid:f.uid,made:fresh,peers:P,get online(){return online},get mine(){return mine},
      /* people in the order in which they came. The first one is the host */men(){const l=[{id,pid,m:mine,me:1}];for(const p of P.values())if(p.m)l.push(p);return l.filter(p=>!p.m.tv).sort((a,b)=>a.m.jt-b.m.jt||(a.id<b.id?-1:1))},get tvs(){let n=0;for(const p of P.values())if(p.m&&p.m.tv)n++;return n},
      meta(o){Object.assign(mine,o);return wr("_m",mine)},state(o){sL=o;if(sW||!alive)return;const go=()=>{sW=0;sT=performance.now();wr("_s",sL)};performance.now()-sT>90?go():sW=setTimeout(go,90)},beat(o){wr("_p",o)},
      async hand(pid2,o){const p=[...P.values()].find(q=>q.id===pid2);if(!p||!p.m||!alive)return;const c=await lock(await keyFor(p.m.k),o,"h"+code);if(P.has(p.id))await wr("h:"+p.id,c)},
      async act(p,L){if(!p||!p.m||!alive)return;await wr("a",await lock(await keyFor(p.m.k),L,"a"+code))},
      listen(v){if(v===reading)return;reading=v;if(v){acts.on("child_added",want);acts.on("child_changed",want)}else{acts.off("child_added",want);acts.off("child_changed",want)}},
      /* I am not the referee any more */quiet(){for(const k of["_s","_p"])if(own.has(k)){own.delete(k);refOf(k).remove().catch(()=>{})}clearTimeout(sW);sW=0},
      leave(){if(!alive)return;clearTimeout(sW);ref.off("child_added",read);ref.off("child_changed",read);ref.off("child_removed",gone);box.off("child_added",letter);box.off("child_changed",letter);api.listen(false);con.off("value",onCon);alive=false;for(const k of[...own.keys()].filter(k=>k!=="_m").concat("_m")){refOf(k).onDisconnect().cancel().catch(()=>{});refOf(k).remove().catch(()=>{})}}};return api}
  return{init,now,enter}}
