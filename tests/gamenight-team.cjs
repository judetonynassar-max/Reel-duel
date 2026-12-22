const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const source=fs.readFileSync(require.resolve("../gamenight.js"),"utf8")
  .replace(/^import .*$/gm,"")
  .replace(/^export /gm,"");
const panels={
  "gn-ban":{innerHTML:""},
  "gn-pan":{innerHTML:"",dataset:{}},
  "gn-watch":{innerHTML:""}
};
const context={
  document:{addEventListener(){},getElementById(id){return panels[id]||null}},
  window:{},
  SH:{director:()=>({beats:[],dur:0})}
};
vm.runInNewContext(source+";globalThis.testApi={teamOutcome,startTeamChapter,hostTick,studioUi,setG(v){G=v},getG(){return G}}",context);
const {teamOutcome,startTeamChapter,hostTick,studioUi,setG,getG}=context.testApi;
const fractions=teamOutcome([
  {p:"a1",team:"A"},{p:"a2",team:"A"},
  {p:"b1",team:"B"},{p:"b2",team:"B"},{p:"b3",team:"B"},{p:"b4",team:"B"}
],{a1:true,b1:true,b2:true,b3:true});
assert.equal(fractions.winner,"B");
assert.equal(teamOutcome([{p:"a1",team:"A"},{p:"a2",team:"A"},{p:"b1",team:"B"},{p:"b2",team:"B"},{p:"b3",team:"B"},{p:"b4",team:"B"}],{a1:true,b1:true,b2:true}).winner,null);

const ids=["p1","p2","p3","p4"];
const peers=ids.map(peer=>({peer,presence:{nm:peer},sameTab:false}));
peers[0].sameTab=true;
const players=ids.map((p,ix)=>({p,nm:p,team:ix%2?"B":"A",c:"#000",ch:"you3d"}));
setG({
  st:{
    gid:"team-test",ph:"results",stage:"round",rnd:1,gi:0,list:["run"],
    roster:players,alive:ids.slice(),outs:[],board:Object.fromEntries(ids.map(p=>[p,0])),
    tot:Object.fromEntries(ids.map(p=>[p,0])),lastPts:{},hist:[]
  },
  R:{peers:()=>peers,presence:()=>Promise.resolve()}
});

startTeamChapter();
let G=getG();
assert.equal(G.st.ph,"team");
assert.equal(G.st.team.players.length,4);
assert.match(G.st.team.task.prompt,/socks|towel|seated|paper/i);
const key=G.st.team.key;
G.host=true;
G.studio=true;
studioUi(true);
assert.match(panels["gn-pan"].innerHTML,/data-team-done/);
assert.match(panels["gn-pan"].innerHTML,/No camera or uploads/);
peers[0].presence.teamDone={key,at:1};
studioUi(true);
assert.doesNotMatch(panels["gn-pan"].innerHTML,/data-team-done/);
assert.match(panels["gn-pan"].innerHTML,/You're marked done/);
peers[1].presence.teamDone={key,at:2};
peers[3].presence.teamDone={key,at:3};

hostTick(G.st.e);
G=getG();
assert.equal(G.st.ph,"teamResult");
assert.equal(G.st.teamResult.winner,"B");
assert.equal(G.st.board.p1,0);
assert.equal(G.st.board.p2,2);
assert.equal(G.st.board.p4,2);
assert.equal(G.st.tot.p2,2);
assert.equal(G.st.tot.p4,2);

hostTick(G.st.e);
G=getG();
assert.equal(G.st.ph,"nom");
assert.deepEqual(Array.from(G.st.noms),["p1","p3"]);
hostTick(G.st.e);
G=getG();
assert.equal(G.st.ph,"vote");

G.st=Object.assign({},G.st,{ph:"results",stage:"round",rnd:2,board:Object.fromEntries(ids.map(p=>[p,0])),tot:Object.fromEntries(ids.map(p=>[p,0])),lastPts:{},team:null,teamResult:null});
startTeamChapter();
G=getG();
const nextKey=G.st.team.key;
peers.forEach((peer,ix)=>{peer.presence.teamDone={key:nextKey,at:ix+1}});
hostTick(Date.now());
G=getG();
assert.equal(G.st.ph,"teamResult");
assert.equal(G.st.teamResult.winner,null);
assert.deepEqual(JSON.parse(JSON.stringify(G.st.board)),{p1:0,p2:0,p3:0,p4:0});
console.log("Game Night team chapter timing, scoring and vote integration passed");
