import {buildPushPayload} from "@block65/webcrypto-web-push";
const API_KEY="AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA";
const GAME_NAMES = {
  brain: "Brain Off",
  bouta: "Bouta Charbouta",
  duel: "Reel Duel",
  draw: "Picass-Oh!",
  ensan: "Ensan Hayawan Shay2",
  feud: "Aayle aa Fared Mayle",
  floor: "The Floor",
  kart: "Yalla Kart",
  meme: "Memesis",
  ouwad: "Ouwad Khalfiye",
  party: "Judos Party",
  race: "Reel Duel Race",
  rkod: "Rkod Wle"
};
const REMINDER = {
  title: "Judos time?",
  body: "You can play online now with friends"
};
const origin="https://judetonynassar-max.github.io";
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization,content-type",
  "Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
const reply=(status,body)=>Response.json(body,{status,headers});
const interval=15*60*1000;
const validId=id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(id);

function validEndpoint(value){
  if(typeof value!=="string"||value.length>2048)return false;
  try{
    const u=new URL(value);
    return u.protocol==="https:"&&!u.port&&!u.username&&!u.password&&!u.hash&&(
      (u.hostname==="fcm.googleapis.com"&&u.pathname.startsWith("/fcm/send/"))||
      (u.hostname==="web.push.apple.com"&&u.pathname.startsWith("/"))||
      (u.hostname==="updates.push.services.mozilla.com"&&u.pathname.startsWith("/wpush/"))||
      u.hostname.endsWith(".notify.windows.com"));
  }catch{return false}
}
async function account(token){
  if(!token||token.length>8192)return;
  const result=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+API_KEY,{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:token})
  });
  if(!result.ok)return;
  const user=(await result.json()).users?.[0];
  if(user&&!user.disabled&&validId(user.localId))return user.localId;
}
async function profile(id,token){
  const res=await fetch("https://game-1f8fc-default-rtdb.firebaseio.com/players/"+id+"/j.json?auth="+encodeURIComponent(token));
  if(!res.ok)return null;
  try{return JSON.parse(await res.json())}catch{return null}
}

async function deliver(env,row,data){
  const sub=JSON.parse(row.subscription);
  if(!validEndpoint(sub.endpoint))return false;
  const payload=await buildPushPayload({data,options:{ttl:180}},sub,{
    subject:origin+"/Reel-duel/",publicKey:env.PUBLIC_KEY,privateKey:env.PRIVATE_KEY
  });
  const res=await fetch(sub.endpoint,{...payload,redirect:"error"});
  if([404,410].includes(res.status)){
    await env.DB.prepare("DELETE FROM devices WHERE subscription=?").bind(row.subscription).run();
  }
  return res.ok;
}

async function handle(req,env){
  if(req.headers.get("Origin")!==origin)return reply(403,{error:"Invalid origin."});
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return reply(405,{error:"POST required."});
  const token=req.headers.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
  const uid=await account(token);
  if(!uid)return reply(401,{error:"Sign in again to use alerts."});
  const body=await req.json().catch(()=>null);
  const bad=()=>reply(400,{error:"Invalid notification request."});
  if(!body)return bad();
  const path=new URL(req.url).pathname,db=env.DB;
  if(path==="/disable"){
    if(!validEndpoint(body.endpoint))return bad();
    await db.prepare("DELETE FROM devices WHERE uid=? AND endpoint=?").bind(uid,body.endpoint).run();
    return reply(200,{enabled:false});
  }
  if(path==="/enable"){
    const {endpoint,keys}=body;
    if(!validEndpoint(endpoint)||!/^[\w-]{87}$/.test(keys?.p256dh||"")||!/^[\w-]{22}$/.test(keys?.auth||""))return bad();
    const sub=JSON.stringify({endpoint,keys:{p256dh:keys.p256dh,auth:keys.auth}});
    await db.prepare(`INSERT INTO devices VALUES(?,?,?,?) ON CONFLICT(endpoint)
      DO UPDATE SET uid=excluded.uid,subscription=excluded.subscription`).bind(endpoint,uid,sub,Date.now()+interval).run();
    return reply(200,{enabled:true});
  }
  if(path!=="/invite")return bad();
  const {targetUid,game,code}=body;
  if(!validId(targetUid)||uid===targetUid||typeof game!=="string"||!Object.hasOwn(GAME_NAMES,game)||
    typeof code!=="string"||!/^[a-z0-9]{4}$/.test(code))return bad();
  const [a,b]=await Promise.all([profile(uid,token),profile(targetUid,token)]);
  if(!Array.isArray(a?.fr)||!a.fr.includes(targetUid)||!Array.isArray(b?.fr)||!b.fr.includes(uid))
    return reply(403,{error:"You can only invite a Judos friend."});
  const {results}=await db.prepare("SELECT subscription FROM devices WHERE uid=? LIMIT 5").bind(targetUid).all();
  if(!results.length)return reply(409,{error:"Your friend has alerts off. Share the room link instead."});
  const lock=await db.prepare(`INSERT INTO cooldown VALUES(?,?,?) ON CONFLICT(sender,recipient)
    DO UPDATE SET sent=excluded.sent WHERE sent<=excluded.sent-60000`).bind(uid,targetUid,Date.now()).run();
  if(!lock.meta.changes)return reply(429,{error:"Wait a minute before inviting this friend again."});
  const name=String(a.nick||"A Judos friend").trim().slice(0,24);
  const sent=await Promise.allSettled(results.map(row=>deliver(env,row,{
    kind:"invite",title:"Judos game invite",game,code,body:name+" invited you to play "+GAME_NAMES[game]+"."
  })));
  return sent.some(r=>r.value)?reply(200,{sent:true}):reply(502,{error:"Could not deliver. Share the room link instead."});
}
export default {
  async fetch(req,env){
    try{return await handle(req,env)}catch{return reply(503,{error:"Notifications temporarily unavailable."})}
  },
  async scheduled(event,env){
    const now=event.scheduledTime;
    // Atomically claim due devices so overlapping invocations cannot double-send.
    const {results}=await env.DB.prepare(`UPDATE devices SET due=? WHERE endpoint IN
      (SELECT endpoint FROM devices WHERE due<=? ORDER BY due LIMIT 16) RETURNING subscription`)
      .bind(now+interval,now).all();
    if(now%3600000===0)await env.DB.prepare("DELETE FROM cooldown WHERE sent<?").bind(now-86400000).run();
    await Promise.allSettled(results.map(row=>deliver(env,row,{kind:"reminder",...REMINDER})));
  }
};
