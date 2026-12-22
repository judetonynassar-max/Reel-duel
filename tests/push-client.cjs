const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require.resolve("../index.html"),"utf8");
const source=html.slice(html.indexOf("  async function pushRequest"),html.indexOf("  init().then(refreshPushToken)"));
const values=new Map(),requests=[];
const storage={setItem:(key,v)=>values.set(key,v),getItem:key=>values.get(key),removeItem:key=>values.delete(key)};
let sub,allowed=true;
const reg={pushManager:{
  async getSubscription(){return sub},
  async subscribe(options){
    assert(options.userVisibleOnly);
    assert.equal(options.applicationServerKey.length,65);
    sub={options,endpoint:"https://web.push.apple.com/test",
      async unsubscribe(){sub=null},toJSON(){return{endpoint:this.endpoint}}};
    return sub;
  }
}};
const window={Notification:{permission:"granted",requestPermission:async()=>"granted"},PushManager:{},
  firebase:{auth:()=>({currentUser:{getIdToken:async()=>"test-token"}})}};
const ctx={window,Notification:window.Notification,localStorage:storage,init:async()=>true,
  navigator:{serviceWorker:{register:async()=>reg,ready:Promise.resolve(reg),getRegistration:async()=>reg}},
  PUSH_WORKER:"https://example.invalid",PUSH_VAPID_KEY:html.match(/PUSH_VAPID_KEY="([^"]+)"/)[1],
  atob:s=>Buffer.from(s,"base64").toString("binary"),
  async fetch(url,options){
    assert.equal(options.headers.Authorization,"Bearer test-token");
    requests.push([url,JSON.parse(options.body)]);
    return {ok:allowed,json:async()=>allowed?{}:{error:"denied"}};
  }};
require("node:vm").runInNewContext(source,ctx);
(async()=>{
  const push=window.JUDOS_PUSH;
  await ctx.refreshPushToken();assert.equal(requests.length,0);
  await push.enable();assert(push.isEnabled());assert(sub);
  await push.inviteFriend("friend","kart","AB12");
  assert.equal(requests.at(-1)[1].code,"ab12");
  await push.disable();assert(!push.isEnabled());assert.equal(sub,null);
  allowed=false;await assert.rejects(push.enable(),/denied/);
  assert(!push.isEnabled());assert.equal(sub,null);
  console.log("Client opt-in, invitation, opt-out and failed registration passed");
})().catch(e=>{console.error(e);process.exitCode=1});
