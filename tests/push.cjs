const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync(require.resolve("../firebase-messaging-sw.js"),"utf8");
let onBackgroundMessage,notificationClick,shown;
const client={url:"https://judetonynassar-max.github.io/Reel-duel/",navigate:async url=>{client.url=url},focus:async()=>{}};
const self={
  location:{href:"https://judetonynassar-max.github.io/Reel-duel/firebase-messaging-sw.js",origin:"https://judetonynassar-max.github.io"},
  registration:{showNotification:async(title,options)=>{shown={title,options}}},
  addEventListener(name,fn){if(name==="notificationclick")notificationClick=fn},
  clients:{
    async matchAll(){return[client]},
    async openWindow(){}
  }
};
vm.runInNewContext(source,{
  importScripts(){},
  firebase:{initializeApp(){},messaging(){return{onBackgroundMessage(fn){onBackgroundMessage=fn}}}},
  self,URL,Promise
});

(async()=>{
  await onBackgroundMessage({data:{kind:"invite",game:"kart",code:"a2bc",sender:"Alex",title:"Judos game invite",body:"Alex invited you"}});
  assert.equal(shown.title,"Judos game invite");
  assert.equal(shown.options.body,"Alex invited you");
  assert.equal(shown.options.data.url,"https://judetonynassar-max.github.io/Reel-duel/#kart=a2bc");
  let clickDone;
  notificationClick({
    notification:{data:shown.options.data,close(){}},
    waitUntil(promise){clickDone=promise}
  });
  await clickDone;
  assert.equal(client.url,"https://judetonynassar-max.github.io/Reel-duel/#kart=a2bc");

  await onBackgroundMessage({data:{kind:"reminder",title:"Judos time?",body:"You can play online now with friends"}});
  assert.equal(shown.options.data.url,"https://judetonynassar-max.github.io/Reel-duel/");
  await onBackgroundMessage({data:{kind:"invite",game:"unknown",code:"bad!",title:"Judos"}});
  assert.equal(shown.options.data.url,"https://judetonynassar-max.github.io/Reel-duel/");
  console.log("Background invites, reminder clicks, and invalid invite links passed");
})().catch(err=>{console.error(err);process.exitCode=1});
