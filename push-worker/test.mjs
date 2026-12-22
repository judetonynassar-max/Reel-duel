import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {createECDH,randomBytes} from "node:crypto";
import {readFileSync} from "node:fs";
import worker from "./index.mjs";

const db=new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("schema.sql",import.meta.url),"utf8"));
const key=createECDH("prime256v1");
const env={
  PUBLIC_KEY:key.generateKeys().toString("base64url"),PRIVATE_KEY:key.getPrivateKey().toString("base64url"),
  DB:{prepare(sql){return {bind(...args){
    const stmt=db.prepare(sql);
    return {run:()=>({meta:stmt.run(...args)}),all:()=>({results:stmt.all(...args)})};
  }}}}
};
const origin="https://judetonynassar-max.github.io";
const device={
  endpoint:"https://fcm.googleapis.com/fcm/send/example",
  keys:{p256dh:createECDH("prime256v1").generateKeys().toString("base64url"),auth:randomBytes(16).toString("base64url")}
};
const players={alex:{nick:"Alex",fr:["jo"]},jo:{fr:["alex"]},sam:{fr:["jo"]}};
let deliveries=0,expired=false;
globalThis.fetch=async (url,options)=>{
  if(url.startsWith("https://identitytoolkit.googleapis.com/")){
    const id=JSON.parse(options.body).idToken;
    return Response.json({users:players[id]?[{localId:id}]:[]});
  }
  if(url.includes("firebaseio.com/players/"))return Response.json(JSON.stringify(players[url.split("/")[4]]));
  assert.equal(url,device.endpoint);
  assert.equal(options.headers["content-encoding"],"aes128gcm");
  assert.match(options.headers.authorization,/^vapid /);
  assert.equal(options.redirect,"error");
  assert.equal(options.body.byteLength,4096);
  deliveries++;
  return new Response("",{status:expired?410:201});
};
const call=async (id,path,data,site=origin)=>(await worker.fetch(new Request("https://example.invalid/"+path,{
  method:"POST",headers:{Origin:site,Authorization:"Bearer "+id},body:JSON.stringify(data)
}),env)).status;
const invite={targetUid:"jo",game:"kart",code:"a12b"};
assert.equal(await call("bad","enable",device),401);
assert.equal(await call("jo","enable",device,"https://invalid.example"),403);
assert.equal(await call("jo","enable",{...device,endpoint:"https://example.org/fake"}),400);
assert.equal(await call("jo","enable",device),200);
assert.equal(await call("sam","invite",invite),403);
assert.equal(await call("alex","invite",{...invite,game:"fake"}),400);
assert.equal(await call("alex","invite",invite),200);
assert.equal(await call("alex","invite",invite),429);
assert.equal(await call("alex","disable",device),200);
const start=Date.now();
const run=min=>worker.scheduled({scheduledTime:start+min*60000},env);
await run(14);
assert.equal(deliveries,1);
await run(15);await run(15);
assert.equal(deliveries,2);
await run(30);
assert.equal(deliveries,3);
assert.equal(await call("jo","disable",device),200);
await run(45);
assert.equal(deliveries,3);
await call("jo","enable",device);
expired=true;await run(60);await run(75);
assert.equal(deliveries,4);
console.log("Worker passed auth, subscription ownership, friendship, delivery, cooldown, reminders, opt-out and expiry tests");
