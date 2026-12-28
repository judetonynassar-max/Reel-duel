// Run the production Firebase room adapter with a deterministic clock and eight players.
const assert=require("node:assert/strict");
const vm=require("node:vm");
const Track=new Function(require("node:fs").readFileSync(require.resolve("../jnet.js"),"utf8").replace(/export /g,"")+";return Track")();
const fs=require("node:fs");
const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const adapter=html.slice(html.indexOf("function namedRoom("),html.indexOf("async function use(nm)"));
let now=0,serial=0,reads=0,notifications=0,receive;
const queue=new Map(),writes=[];
function advance(ms){
  const end=now+ms;
  while(queue.size){
    const [id,task]=[...queue].sort((a,b)=>a[1].at-b[1].at)[0];
    if(task.at>end)break;
    now=task.at;queue.delete(id);task.fn();
  }
  now=end;
}
const ref={
  child:()=>ref,onDisconnect:()=>({remove(){},cancel(){}}),
  set(data){writes.push({data,now});return Promise.resolve()},
  on(event,fn){receive=fn},off(){receive=null},remove:()=>Promise.resolve()
};
const room=vm.runInNewContext(adapter+';namedRoom(F,"race")',{
  F:{uid:"me",db:{ref:()=>ref}},PEER:"local",TS:()=>now,window:{},console,
  JSON:{stringify:JSON.stringify,parse(s){reads++;return JSON.parse(s)}},
  performance:{now:()=>now},clearTimeout:id=>queue.delete(id),
  setTimeout(fn,ms){queue.set(++serial,{fn,at:now+ms});return serial}
});
const data={};
function update(i,t){data[i]={by:"u"+i,t,p:JSON.stringify({nm:"P"+i,gi:"race",s:{[i]:[t,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,t]}})}}
function deliver(){receive({val:()=>JSON.parse(JSON.stringify(data))})}
room.onPeers(()=>notifications++);
advance(0);
for(let i=1;i<=7;i++)update(i,0);
deliver();
assert.equal(room.peers().length,8);
const first=room.peers()[0];
reads=0;
for(let t=1;t<=100;t++)for(let i=1;i<=7;i++){update(i,t);deliver()}
assert.equal(reads,700);
assert.notEqual(first,room.peers()[0]);
console.log("700 single-player changes:",reads,"remote packets decoded");
advance(100);
const before=notifications;
room.presence({nm:"Me"});room.presence({action:42});
advance(0);
assert.equal(notifications,before+1);
assert.equal(writes.at(-1).now,100);
assert.equal(JSON.parse(writes.at(-1).data.p).action,42);
data.local=writes.at(-1).data;deliver();
assert.equal(notifications,before+1);
room.presence({action:43});advance(79);
assert.equal(writes.length,2);advance(1);assert.equal(writes.length,3);

// Verify other drivers' updates do not reset the age of a kart's position.
const kart=fs.readFileSync(require.resolve("../kart.js"),"utf8");
const karts=Array.from({length:8},(_,i)=>({owner:String(i),remote:true}));
const apply=vm.runInNewContext(kart.slice(kart.indexOf("function kApply()"),kart.indexOf("function kPuppet("))+";kApply",{
  KN:{g:{id:"race"},applied:new WeakSet()},G:{karts},KFL:[],kSeats(){},
  performance:{now:()=>now},kPeers:()=>room.peers(),kNow:()=>now,Track,kRoad:null,clamp:(v,a,b)=>Math.max(a,Math.min(b,v))
});
apply();const packet=karts[1].net;
advance(10);update(2,200);deliver();apply();
assert.equal(karts[1].net,packet);
assert.equal(karts[2].trk.s.x,20);
delete data[1];deliver();assert.equal(room.peers().length,7);
update(1,300);deliver();apply();assert.equal(karts[1].trk.s.x,30);
room.presence({action:44});room.leave();advance(100);
assert.equal(writes.length,3);
console.log("Eight-player sync, local batching, movement timing and rejoin passed");

// Firebase removes room membership on disconnect. On reconnect, the same
// player must publish the locked answers again without any additional input.
let notifyStatus,registrations=0;
const network={on(_,fn){notifyStatus=fn},off(){notifyStatus=null}};
ref.onDisconnect=()=>({remove(){registrations++;return Promise.resolve()},cancel(){}});
const ensan=vm.runInNewContext(adapter+';namedRoom(F,"ensan-9wts")',{
  F:{uid:"me",db:{ref:path=>path===".info/connected"?network:ref}},
  PEER:"local",TS:()=>now,window:{},console,performance:{now:()=>now},
  clearTimeout:id=>queue.delete(id),setTimeout(fn,ms){queue.set(++serial,{fn,at:now+ms});return serial}
});
const changes=[];
ensan.onConnection(v=>changes.push(v));
notifyStatus({val:()=>true});
const ans={gid:"round",rd:1,a:["Lara","","","","London"]};
ensan.presence({nm:"Test",ans});advance(100);
const beforeDrop=writes.length;
notifyStatus({val:()=>false});advance(2000);notifyStatus({val:()=>true});
assert.deepEqual(changes,[false,true,false,true]);
assert.equal(writes.length,beforeDrop+1);
assert.deepEqual(JSON.parse(writes.at(-1).data.p).ans,ans);
assert.equal(registrations,3);
ensan.leave();assert.equal(notifyStatus,null);
console.log("Ensan membership and answer recovery passed");

// What changes many times a second travels alone, and a weak line never piles up old positions.
(async()=>{const tick=()=>new Promise(q=>setImmediate(q)),go=async ms=>{advance(ms);await tick()};let hold=false;const put=[],wait=[];const mk=name=>({child:k=>mk(name+"/"+k),onDisconnect:()=>({remove(){},cancel(){}}),on(){},off(){},remove:()=>Promise.resolve(),set(d){put.push([name.split("/").pop(),JSON.parse(d.p)]);return hold?new Promise(r=>wait.push(r)):Promise.resolve()}});
queue.clear();const r=vm.runInNewContext(adapter+';namedRoom(F,"kart-abcd")',{F:{uid:"me",db:{ref:n=>mk(n)}},PEER:"me1",TS:()=>now,window:{JOFF:250},console,performance:{now:()=>now},clearTimeout:id=>queue.delete(id),setTimeout(fn,ms){queue.set(++serial,{fn,at:now+(ms||0)});return serial}});
r.presence({nm:"Jude",look:{hat:"x".repeat(400)},g:{id:"r1"}});await go(200);put.length=0;
for(let i=0;i<20;i++){r.presence({s:{0:[i]},gi:"r1"});await go(100)}
assert(put.length>=18&&put.every(p=>p[0]==="me1_f"),"only the small record moves");assert(!JSON.stringify(put).includes("xxxx"));
r.presence({rdy:true});await go(100);assert.equal(put.at(-1)[0],"me1");assert.equal(put.at(-1)[1]._o,250);
r.presence({rdy:true});await go(200);const n0=put.length;hold=true;for(let i=0;i<60;i++){r.presence({s:{0:[100+i]}});await go(100)}
assert(put.length-n0<=10,"a stuck line gets at most ten, got "+(put.length-n0));
hold=false;wait.forEach(f=>f());await tick();await go(200);assert.equal(put.at(-1)[1].s[0][0],159);console.log("Small fast record, no pile-up on a weak line passed")})().catch(e=>{console.error(e);process.exit(1)});
