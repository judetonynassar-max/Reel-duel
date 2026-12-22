const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const Module=require("node:module");
const originalLoad=Module._load;
const db={};
const topicCalls=[];
const sent=[];
let schedule;
const messaging={
  async subscribeToTopic(tokens,topic){topicCalls.push(["subscribe",tokens[0],topic])},
  async unsubscribeFromTopic(tokens,topic){topicCalls.push(["unsubscribe",tokens[0],topic])},
  async send(message){sent.push(message);return"message-id"}
};
const snapshot=value=>({val:()=>value});
const database={
  ref(path){
    return{
      async get(){return snapshot(db[path]||null)},
      async set(value){db[path]=value},
      async remove(){delete db[path]},
      async transaction(update){
        const next=update(db[path]);
        if(next===undefined)return{committed:false};
        db[path]=next;return{committed:true,snapshot:snapshot(next)}
      }
    };
  }
};
class HttpsError extends Error{constructor(code,message){super(message);this.code=code}}
Module._load=function(request,parent,isMain){
  if(request==="firebase-admin/app")return{initializeApp(){}};
  if(request==="firebase-admin/database")return{getDatabase:()=>database};
  if(request==="firebase-admin/messaging")return{getMessaging:()=>messaging};
  if(request==="firebase-functions/v2/https")return{onCall:fn=>fn,HttpsError};
  if(request==="firebase-functions/v2/scheduler")return{onSchedule:(value,fn)=>{schedule=value;return fn}};
  return originalLoad.call(this,request,parent,isMain);
};
const functions=require("../functions/index.js");
Module._load=originalLoad;

const userTopic=uid=>"judos_user_"+crypto.createHash("sha256").update(uid).digest("hex");
const token="test-push-token-abcdefghijklmnop";

(async()=>{
  await functions.registerPushToken({auth:{uid:"host"},data:{token}});
  assert.deepEqual(topicCalls.slice(0,2),[
    ["subscribe",token,userTopic("host")],
    ["subscribe",token,"judos_reminders"]
  ]);
  await functions.unregisterPushToken({auth:{uid:"host"},data:{token}});
  assert.deepEqual(topicCalls.slice(2),[
    ["unsubscribe",token,userTopic("host")],
    ["unsubscribe",token,"judos_reminders"]
  ]);

  db["players/host"]={j:JSON.stringify({nick:"Jude",fr:["friend"]})};
  db["players/friend"]={j:JSON.stringify({fr:["host"]})};
  const result=await functions.sendGameInvite({
    auth:{uid:"host"},data:{targetUid:"friend",game:"kart",code:"A2BC"}
  });
  assert.deepEqual(result,{sent:true});
  assert.equal(sent[0].topic,userTopic("friend"));
  assert.equal(sent[0].data.code,"a2bc");
  assert.match(sent[0].data.body,/Jude invited you to play Yalla Kart/);
  await assert.rejects(functions.sendGameInvite({
    auth:{uid:"host"},data:{targetUid:"friend",game:"kart",code:"a2bc"}
  }),error=>error.code==="resource-exhausted");

  assert.equal(schedule,"every 15 minutes");
  await functions.sendJudosReminders();
  assert.equal(sent[1].topic,"judos_reminders");
  assert.equal(sent[1].data.title,"Judos time?");
  assert.equal(sent[1].data.body,"You can play online now with friends");
  console.log("Push subscription, friend invite authorization, cooldown, and schedule passed");
})().catch(err=>{console.error(err);process.exitCode=1});
