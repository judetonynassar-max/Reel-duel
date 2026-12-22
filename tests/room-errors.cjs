const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const adapter=html.slice(html.indexOf("function namedRoom("),html.indexOf("async function use(nm)"));
let now=0,serial=0,failWrites=false;
const timers=new Map(),errors=[];
const ref={
  child:()=>ref,onDisconnect:()=>({remove(){},cancel(){}}),on(){},off(){},
  set(){return failWrites?Promise.reject(new Error("write denied")):Promise.resolve()},
  remove(){return Promise.resolve()}
};
const room=vm.runInNewContext(adapter+';namedRoom(F,"errors")',{
  F:{uid:"me",db:{ref:()=>ref}},PEER:"local",TS:()=>now,window:{},
  console:{error:(...args)=>errors.push(args)},performance:{now:()=>now},
  clearTimeout:id=>timers.delete(id),
  setTimeout(fn,ms){timers.set(++serial,{fn,at:now+ms});return serial}
});

(async()=>{
  await Promise.resolve();
  failWrites=true;
  room.presence({action:"test"});
  const end=now+80;
  while(timers.size&&Math.min(...[...timers.values()].map(timer=>timer.at))<=end){
    const [id,timer]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
    timers.delete(id);now=timer.at;timer.fn();
  }
  now=end;
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(errors.length,1);
  assert.equal(errors[0][0],"room write");
  assert.match(errors[0][1].message,/write denied/);
  await room.leave();
  console.log("Rejected room writes are reported when no handler is registered");
})().catch(err=>{console.error(err);process.exitCode=1});
