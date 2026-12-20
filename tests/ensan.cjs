const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require.resolve("../ensan.js"), "utf8").replace(/^export /gm, "");
const words = require("../ensan-words.json");
const room = {host:{nm:"Host",host:true},guest:{nm:"Guest"}};

async function client(id) {
  const ui = {querySelectorAll:()=>[], querySelector:()=>null};
  const transport = {
    peers:()=>Object.entries(room).map(([peer,presence])=>({peer,by:presence.uid||peer,sameTab:id===peer,presence})),
    async presence(patch){Object.assign(room[id],JSON.parse(JSON.stringify(patch)))}
  };
  const sessionStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
  const game = vm.runInNewContext(source + `
    J={gameNight:largeRoom?{rounds:1}:null}; UI=ui; R=transport; S.host=id==="host";
    ({S,loadWords,judge,hcompute,htick,onPeers,onAct,lockNow,clock,collect,hstart,myId,restoreDraft})`, {
      ui, transport, id, largeRoom:Number(process.argv[2])>10, sessionStorage, fetch:async()=>({json:async()=>words}), setTimeout:()=>{}
    });
  await game.loadWords();
  return {...game,ui};
}

(async()=>{
  const h=await client("host"), g=await client("guest");
  for(const name of ["Beirut","Lebanon","U.A.E.","Trinidad & Tobago","France","St. Lucia"])
    assert.equal(h.judge("cities",name,name[0]).s,"ok",name);
  assert.equal(h.judge("cities","France","L").s,"letter");
  const guests=[g];
  for(let i=2;i<Number(process.argv[2]||2);i++){
    const id="guest"+i;room[id]={nm:id};guests.push(await client(id));
  }
  const order=Object.keys(room);
  h.S.hs=h.S.st={ph:"lock",gid:"new",rd:1,nr:1,L:"L",order,pl:room,tot:Object.fromEntries(order.map(u=>[u,0])),
    stats:Object.fromEntries(order.map(u=>[u,{u:0,d:0,v:0,x:0,rj:0,sp:[]}]))};
  g.S.st=h.S.st;
  h.S.ans={0:"Lemoria",4:"Lebanon"};
  g.S.ans={4:"London"};
  h.lockNow();for(const guest of guests){guest.S.st=h.S.st;guest.lockNow()}
  room.guest.vote={gid:"old",rd:1,v:{"host|0":0}};
  h.htick();h.htick();g.onPeers();
  assert.match(g.ui.innerHTML,/data-a="vote" data-id="host\|0"/);
  assert.doesNotMatch(h.ui.innerHTML,/data-a="vote"/);
  for(const guest of guests){
    guest.onPeers();
    assert.match(guest.ui.innerHTML,/data-a="vote"/);
    guest.onAct({target:{closest:()=>({dataset:{a:"vote",id:"host|0",v:"1"},parentNode:{querySelectorAll:()=>[]}})}});
    h.htick();
  }
  assert.equal(h.S.st.res.cells.host[0].y,guests.length);
  // Leave a connected player on the previous screen past the old grace period.
  for(const guest of guests.slice(1))guest.onPeers();
  h.S.hs.t=Date.now()-30000;h.S.hs.e=Date.now()-20000;
  h.htick();
  assert.equal(h.S.hs.ci,0);
  assert.equal(h.S.hs.syncing,true);
  for(const guest of guests){guest.onPeers();assert.match(guest.ui.innerHTML,/Voted in/)}
  h.htick();
  assert.equal(h.S.hs.syncing,false);
  assert.ok(h.S.hs.e>Date.now());
  assert.equal(h.S.hs.ci,0);
  function advance(){h.S.hs.e=0;h.htick();for(const guest of guests)guest.onPeers()}
  for(let i=1;i<5;i++)advance();
  assert.match(g.ui.innerHTML,/London/);
  advance();
  const tableAck=room.guest.ack;
  room.guest.ack="stale";
  h.onAct({target:{closest:()=>({dataset:{a:"next"}})}});
  assert.equal(h.S.hs.ph,"table");
  room.guest.ack=tableAck;
  assert.match(g.ui.innerHTML,/class="tot">20</);
  assert.match(g.ui.innerHTML,/class="tot">10</);
  advance();
  assert.match(g.ui.innerHTML,/Leaderboard/);
  advance();
  assert.match(g.ui.innerHTML,/Host wins/);
  for(const guest of guests)assert.match(guest.ui.innerHTML,/Host wins/);
  // A lost initial packet and a disconnect after submission must not erase answers.
  const next={...h.S.hs,ph:"lock",gid:"retry",rd:2,e:Date.now()+10000,received:"",res:null};
  h.S.st=h.S.hs=next;
  for(const id of order)room[id].ans={gid:"retry",rd:2,a:["","","","",id==="host"?"Lebanon":""],t:null};
  delete room.guest.ans;
  g.S.st=next;g.S.ans={4:"London"};g.lockNow();
  g.S.ans={};g.restoreDraft(next);
  assert.equal(g.S.ans[4],"London");
  g.restoreDraft({...next,rd:3});assert.equal(g.S.ans[4],undefined);
  delete room.guest.ans;
  h.htick();
  assert.equal(h.S.st.ph,"lock");
  const host=room.host,guest=room.guest;
  h.S.hs.e=Date.now()-1000; // A delayed phone must not be scored as blank.
  delete room.host;delete room.guest;
  h.htick();assert.equal(h.S.st.ph,"lock");
  room.host={...host,ans:null};room.guest=guest;
  g.S.lastSend=0;g.clock();h.htick();
  assert.equal(h.S.st.ph,"rev");
  assert.equal(h.S.st.res.cells.host[4].a,"Lebanon");
  assert.equal(h.S.st.res.cells.guest[4].a,"London");
  assert.equal(h.S.st.res.rp.guest,10);
  // Multi-tab accounts must not overwrite each other.
  h.S.hs=h.S.st={ph:"lobby",cfg:{}};
  for(const id of order)room[id].rdy=true;
  room.host.uid=room.guest.uid="shared";
  h.ui.querySelector=()=>({addEventListener(){}});
  h.hstart();
  assert.equal(new Set(h.S.hs.order).size,order.length);
  g.S.st=room.host.st;
  assert.notEqual(g.myId(),h.myId());
  console.log("Ensan round passed for",order.length,"players");
})().catch(err=>{console.error(err);process.exitCode=1});
