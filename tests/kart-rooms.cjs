const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const source=fs.readFileSync(require.resolve("../kart.js"),"utf8");
const logic=source.slice(source.indexOf("function kGo()"),source.indexOf("function kNetEv("));
for(const count of [2,8,12]){
  const peers=Array.from({length:count},(_,i)=>({peer:"p"+i,presence:{nm:"Driver "+i,ch:"a",veh:"v",gear:{ride:"r"+i}}}));
  let packet;
  function client(index){
    const KN={host:index===0,cfg:{cls:1,items:"normal"},pick:{},R:{async presence({g}){if(g)packet=JSON.parse(JSON.stringify(g))}}};
    const context={KN,J:{},cleanGear:x=>x||null,G:null,HUD:null,RUN:null,window:{},console,stopLoop(){},UI:{classList:{remove(){}}},toast(){},kPeers:()=>peers,kMe:()=>peers[index],CUPS:[{}],
      TRACKS:[0,1,2,3].map(i=>({i,cup:0})),CHARS:[{id:"a"}],VEH:[{id:"v"}],
      kNow:()=>Date.now(),clearInterval(){},setInterval(){},kSend(){},goRace(){},KP:()=>({set:{}}),
      setupRace({racers}){context.G={karts:racers.map(()=>({})),player:{}}}};
    vm.runInNewContext(logic,vm.createContext(context));
    return context;
  }
  const host=client(0),guest=client(1);
  for(let race=0;race<4;race++){
    if(race)host.KN.next={race,cup:0,sid:packet.sid};
    host.kGo();
    assert.equal(packet.race,race);
    assert.deepEqual(packet.bots,[]);
    guest.kStart({...packet,bots:[{ch:"a",veh:"v"}]}); // Older hosts could send bots.
    for(const c of [host,guest]){
      assert.deepEqual(Array.from(c.RUN.roster,r=>r.owner),peers.map(p=>p.peer));
      assert.ok(c.RUN.roster.every(r=>r.human));
      assert.deepEqual(Array.from(c.RUN.roster,r=>r.gear&&r.gear.ride),peers.map(p=>p.presence.gear.ride)); // everybody sees the same shop cars
      assert.equal(c.G.karts.filter(k=>k.remote).length,count-1);
    }
  }
  console.log(count+" players, four online races, no bots");
}
