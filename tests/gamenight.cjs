const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const source=fs.readFileSync(require.resolve("../gamenight.js"),"utf8")
  .replace(/^import .*$/gm,"")
  .replace(/^export /gm,"");
const context={document:{addEventListener(){}},window:{}};
vm.runInNewContext(source+";globalThis.testApi={MAXP,MINP,contestants,readyToStart,GAMES,DEFLIST,quizWinner,voteTally,orderScores,balanceTeams,chapterSequence,dangerZone,GAME_NIGHT_CONFIG}",context);
const {MAXP,MINP,contestants,readyToStart,GAMES,DEFLIST,quizWinner,voteTally,orderScores,balanceTeams,chapterSequence,dangerZone,GAME_NIGHT_CONFIG}=context.testApi;
const player=(id,extra={})=>({peer:id,presence:{nm:id,ch:"you3d",rdy:true,...extra}});
const tv=player("tv",{tv:true,host:true,ch:null,rdy:false});
const first=player("first"),second=player("second");

assert.equal(MAXP,10);
assert.equal(MINP,2);
assert.equal(contestants([tv,first,second]).length,2);
assert.equal(readyToStart([tv,first]),false);
assert.equal(readyToStart([tv,first,second]),true);
assert.equal(readyToStart([first,second,{...player("third"),presence:{...player("third").presence,rdy:false}}]),false);
assert.equal(readyToStart(Array.from({length:10},(_,i)=>player(`p${i}`))),true);
assert.equal(readyToStart(Array.from({length:11},(_,i)=>player(`p${i}`))),false);
assert.equal(readyToStart([tv,first],true),true);
assert.equal(Object.hasOwn(GAMES,"brain"),false);
assert.deepEqual(JSON.parse(JSON.stringify(DEFLIST)),["flashpoint","wordbridge","memoryvault"]);
assert.equal(GAMES.run.n,"Apocalypse Run");
for(const old of ["draw","meme","kart","bouta","ensan"])assert.equal(Object.hasOwn(GAMES,old),false);
for(const id of DEFLIST)for(const q of GAMES[id].questions){assert.ok(q.options.length>=2);assert.ok(q.answer>=0&&q.answer<q.options.length)}
assert.deepEqual(JSON.parse(JSON.stringify(orderScores([{p:"slow",sc:800},{p:"fast",sc:1200}],true).map(r=>r.p))),["fast","slow"]);
assert.equal(quizWinner(["first","second"],[{p:"second",place:1},{p:"first",place:2}],{}),"second");
assert.equal(quizWinner(["first","second"],[{p:"first",place:1},{p:"second",place:1}],{second:20,first:12}),"second");
const weighted=voteTally(["first","second"],{a:"first",b:"first",c:"first",d:"second"},{first:40,second:60});
assert.deepEqual(JSON.parse(JSON.stringify(weighted)),{
  tally:{first:3,second:1},
  voteShare:{first:0.75,second:0.25},
  scoreShare:{first:0.4,second:0.6},
  finalPct:{first:0.575,second:0.425},
  loser:"second",
  tie:false
});
const noVotes=voteTally(["first","second"],{},{first:10,second:30});
assert.equal(noVotes.voteShare.first,0.5);
assert.equal(noVotes.finalPct.first,0.375);
assert.equal(noVotes.loser,"first");
const exactTie=voteTally(["first","second"],{first:"second",watcher:"first"},{first:0,second:0});
assert.deepEqual(JSON.parse(JSON.stringify(exactTie)),{
  tally:{first:1,second:0},
  voteShare:{first:1,second:0},
  scoreShare:{first:0.5,second:0.5},
  finalPct:{first:0.75,second:0.25},
  loser:"second",
  tie:false
});
const nomineeVoteIgnored=voteTally(["first","second"],{first:"second",watcher:"first"},{first:0,second:0});
assert.equal(nomineeVoteIgnored.tally.second,0);
assert.equal(voteTally(["first","second"],{},{}).tie,true);
assert.deepEqual(JSON.parse(JSON.stringify(balanceTeams(["a","b","c","d"]))),{A:["a","c"],B:["b","d"]});
assert.deepEqual(JSON.parse(JSON.stringify(chapterSequence(2))),[]);
assert.equal(chapterSequence(4).filter(ch=>ch.elimination).length,3);
assert.deepEqual(JSON.parse(JSON.stringify(dangerZone(["first","second","third"],{first:90,second:20,third:40},{first:10,second:5,third:8}))),["second","third"]);
assert.equal(GAME_NIGHT_CONFIG.actItOut.timerSeconds,300);
assert.equal(GAME_NIGHT_CONFIG.finale.quizQuestions,30);
assert.deepEqual(JSON.parse(JSON.stringify(GAME_NIGHT_CONFIG.actItOut.scenarios)),[]);

const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
const sched=html.match(/const FINAL_QUIZ_SCHED=(\[[^\n]*\]);/);
assert.ok(sched,"Game Night finale race schedule exists");
const finalSchedule=vm.runInNewContext(sched[1]);
assert.equal(finalSchedule.length,30);
assert.equal(finalSchedule.includes("mg"),false);
assert.match(html,/RMAX=30/);
console.log("Game Night lobby, finale and race integration passed");
