const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require.resolve("../ensan.js"), "utf8").replace(/^export /gm, "");
const words = require("../ensan-words.json");
const room = {host:{nm:"Host",host:true},guest:{nm:"Guest"}};

async function client(id) {
  const ui = {querySelectorAll:()=>[], querySelector:()=>null};
  const transport = {
    peers:()=>Object.entries(room).map(([by,presence])=>({by,sameTab:id===by,presence})),
    async presence(patch){Object.assign(room[id],JSON.parse(JSON.stringify(patch)))}
  };
  const game = vm.runInNewContext(source + `
    J={}; UI=ui; R=transport; S.host=id==="host";
    ({S,loadWords,judge,hcompute,htick,onPeers,onAct,lockNow})`, {
      ui, transport, id, fetch:async()=>({json:async()=>words}), setTimeout:()=>{}
    });
  await game.loadWords();
  return {...game,ui};
}

(async()=>{
  const h=await client("host"), g=await client("guest");
  for(const name of ["Beirut","Lebanon","U.A.E.","Trinidad & Tobago","France","St. Lucia"])
    assert.equal(h.judge("cities",name,name[0]).s,"ok",name);
  assert.equal(h.judge("cities","France","L").s,"letter");
  const order=Object.keys(room);
  h.S.hs=h.S.st={ph:"lock",gid:"new",rd:1,nr:1,L:"L",order,pl:room,tot:{host:0,guest:0},
    stats:Object.fromEntries(order.map(u=>[u,{u:0,d:0,v:0,x:0,rj:0,sp:[]}]))};
  g.S.st=h.S.st;
  h.S.ans={0:"Lemoria",4:"Lebanon"};
  g.S.ans={4:"London"};
  h.lockNow();g.lockNow();
  room.guest.vote={gid:"old",rd:1,v:{"host|0":0}};
  h.htick();h.htick();g.onPeers();
  assert.match(g.ui.innerHTML,/data-a="vote" data-id="host\|0"/);
  assert.doesNotMatch(h.ui.innerHTML,/data-a="vote"/);
  g.onAct({target:{closest:()=>({dataset:{a:"vote",id:"host|0",v:"1"},parentNode:{querySelectorAll:()=>[]}})}});
  h.htick();g.onPeers();
  assert.match(g.ui.innerHTML,/Voted in/);
  function advance(){h.S.hs.e=0;h.htick();g.onPeers()}
  for(let i=1;i<5;i++)advance();
  assert.match(g.ui.innerHTML,/London/);
  advance();
  assert.match(g.ui.innerHTML,/class="tot">20</);
  assert.match(g.ui.innerHTML,/class="tot">10</);
  advance();
  assert.match(g.ui.innerHTML,/Leaderboard/);
  advance();
  assert.match(g.ui.innerHTML,/Host wins/);
  console.log("Ensan guest round passed");
})().catch(err=>{console.error(err);process.exitCode=1});
